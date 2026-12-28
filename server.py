#!/usr/bin/env python3
"""Offbook backend: serves the site, a JSON API, SQLite storage and the student XML file.

Run the site:   python server.py            (http://127.0.0.1:8000; on Render it uses $PORT and 0.0.0.0)
Env vars: OFFBOOK_DATA (data folder, use a persistent disk), OFFBOOK_TEACHER_USER / OFFBOOK_TEACHER_PASSWORD (first run),
          OFFBOOK_DEMO=1 (seed demo students), OFFBOOK_TRUST_PROXY=1 (behind a proxy other than Render), OFFBOOK_SECURE=1
Manage users:   python server.py adduser | passwd <user> | deluser <user> | list
Standard library only (Python 3.7+).
"""
import base64, getpass, hashlib, hmac, json, mimetypes, os, re, secrets, sqlite3, sys, threading, time, traceback
import xml.etree.ElementTree as ET
from contextlib import contextmanager
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import quote, unquote, urlparse
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parent
DATA = Path(os.environ.get("OFFBOOK_DATA") or ROOT / "data").resolve()  # point at a persistent disk in production
ON_RENDER = bool(os.environ.get("RENDER"))
TRUST_PROXY = ON_RENDER or os.environ.get("OFFBOOK_TRUST_PROXY") == "1"
DB_PATH, XML_PATH = DATA / "offbook.db", DATA / "students.xml"
SESSION_TTL, MAX_BODY = 12 * 3600, 256 * 1024
SECURE_COOKIE = ON_RENDER or os.environ.get("OFFBOOK_SECURE") == "1"  # always on behind Render (HTTPS)
GOOGLE_CLIENT_ID = os.environ.get("OFFBOOK_GOOGLE_CLIENT_ID", "606564234935-enfivpi2v8o6ritum1qu1r5jh7adfsim.apps.googleusercontent.com").strip()
SKILLS = {
    "bridge": "Bridge: Offbook Essentials",
    "money-skills": "Money Mint", "critical-thinking": "Critical Thinking, Logic & Ethics",
    "learning-how-to-learn": "Learning How to Learn", "cyber-safety": "Cyber Safety & Digital Citizenship",
    "communication": "Communication", "everyday-math": "Everyday Math & Data Sense",
    "how-computers-work": "How Computers & the Internet Work", "ai-literacy": "AI Literacy & Responsible AI",
    "block-coding": "Computational Thinking & Block Coding", "scientific-thinking": "Scientific Thinking & Research",
    "habits-wellbeing": "Habits, Well-Being & Resilience", "english-writing": "English Communication & Writing",
    "visual-design": "Visual Design & Creativity", "entrepreneurship": "Entrepreneurship & Startup Basics",
    "spreadsheets": "Spreadsheets & Data Literacy", "python-1": "Python Programming I",
    "design-thinking": "Design Thinking & Product/UX", "web-dev-1": "Web Development I: HTML & CSS",
    "video-content": "Video, Audio & Content Creation", "electronics-robotics": "Electronics, Robotics & Making",
    "game-design": "Game Design & Development Basics", "teamwork-leadership": "Teamwork & Leadership",
    "economics": "Economics Foundations", "marketing": "Marketing, Branding & Social Media",
    "climate": "Climate, Energy & Sustainability", "civics": "Civics, History & Global Awareness",
    "human-body": "Human Body, Health & Nutrition", "mind-behaviour": "Understanding Mind & Behaviour",
    "logical-math": "Logical Math & Problem Solving", "world-language": "World Language Starter",
    "generative-ai": "Generative AI & Automation", "python-2": "Python II: Data Structures",
    "data-analysis": "Data Analysis with Python", "web-dev-2": "Web Development II: JS & Git",
    "databases": "Databases & SQL Basics", "mobile-app": "Build Your First Mobile App",
    "machine-learning": "Machine Learning Basics", "math-future": "Math for the Future",
    "frontier-science": "Frontier Science Lab", "career-portfolio": "Career Exploration & Portfolio",
    "academic-english": "English for Academic Writing", "capstone": "Capstone: Build & Launch"}
STATIC_OK = {".html", ".css", ".js", ".png", ".jpg", ".jpeg", ".gif", ".svg", ".ico", ".webp", ".mp4", ".webm", ".woff2", ".txt", ".xml"}
SEC_HEADERS = [("X-Content-Type-Options", "nosniff"), ("X-Frame-Options", "DENY"),
               ("Referrer-Policy", "same-origin"), ("Cross-Origin-Opener-Policy", "same-origin-allow-popups")]


class ApiError(Exception):
    def __init__(self, code, msg):
        self.code, self.msg = code, msg


# ---------------------------------------------------------------- database
@contextmanager
def db():
    con = sqlite3.connect(DB_PATH, timeout=10)
    con.row_factory = sqlite3.Row
    con.execute("PRAGMA foreign_keys=ON")
    try:
        yield con
        con.commit()
    finally:
        con.close()


SCHEMA = """
CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, pw_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN('student','teacher')), full_name TEXT NOT NULL,
  grade INTEGER, school TEXT, created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS progress(
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, skill TEXT NOT NULL,
  percent INTEGER NOT NULL, PRIMARY KEY(user_id, skill));
CREATE TABLE IF NOT EXISTS user_data(
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, blob TEXT NOT NULL, updated INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(
  token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS game_scores(
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, game_slug TEXT NOT NULL,
  high_score INTEGER NOT NULL DEFAULT 0, plays INTEGER NOT NULL DEFAULT 0, updated INTEGER NOT NULL,
  PRIMARY KEY(user_id, game_slug));
CREATE TABLE IF NOT EXISTS challenge_submissions(
  id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  challenge_id TEXT NOT NULL, response_text TEXT NOT NULL, xp_awarded INTEGER NOT NULL DEFAULT 50, created INTEGER NOT NULL);
"""


# ---------------------------------------------------------------- passwords
def hash_pw(pw):
    salt = os.urandom(16)
    h = hashlib.scrypt(pw.encode(), salt=salt, n=2 ** 14, r=8, p=1, dklen=32)
    return "scrypt$%s$%s" % (base64.b64encode(salt).decode(), base64.b64encode(h).decode())


def check_pw(pw, stored):
    try:
        _, s, h = stored.split("$")
        got = hashlib.scrypt(pw.encode(), salt=base64.b64decode(s), n=2 ** 14, r=8, p=1, dklen=32)
        return hmac.compare_digest(got, base64.b64decode(h))
    except Exception:
        return False


DUMMY_HASH = hash_pw(secrets.token_hex(8))  # keeps timing equal for unknown usernames
sha = lambda t: hashlib.sha256(t.encode()).hexdigest()

# ---------------------------------------------------------------- login throttling
FAILS, FAILS_LOCK = {}, threading.Lock()


def throttled(key):
    with FAILS_LOCK:
        _, until = FAILS.get(key, (0, 0))
        if until and until <= time.time():
            FAILS.pop(key, None)
            return False
        return until > time.time()


def record_fail(key, limit):
    with FAILS_LOCK:
        c = FAILS.get(key, (0, 0))[0] + 1
        FAILS[key] = (c, time.time() + 300 if c >= limit else 0)


# ---------------------------------------------------------------- users / data
def clean(s, n):
    return " ".join(str(s or "").split())[:n]


def create_user(con, username, pw, role, name, grade=None, school=None):
    con.execute("INSERT INTO users(username,pw_hash,role,full_name,grade,school,created) VALUES(?,?,?,?,?,?,?)",
                (username, hash_pw(pw), role, name, grade, school, int(time.time())))
    return con.execute("SELECT id FROM users WHERE username=?", (username,)).fetchone()["id"]


def valid_user(o, role="student"):
    un = str(o.get("username", "")).strip().lower()
    name, school, pw = clean(o.get("fullName"), 80), clean(o.get("school"), 80), str(o.get("password", ""))
    try:
        grade = int(o.get("grade"))
    except (TypeError, ValueError):
        grade = 0
    if not re.fullmatch(r"[a-z0-9_.-]{3,32}", un):
        raise ApiError(400, "Username: 3-32 letters, numbers, dots, dashes or underscores.")
    if not name:
        raise ApiError(400, "Full name is required.")
    if role == "student" and (not 6 <= grade <= 12 or not school):
        raise ApiError(400, "Grade (6-12) and school are required.")
    if not 8 <= len(pw) <= 128:
        raise ApiError(400, "Password must be 8-128 characters.")
    return un, pw, name, (grade if role == "student" else None), (school if role == "student" else None)


def clean_blob(o):
    P = {}
    for k, v in (o.get("P") or {}).items():
        if k in SKILLS and isinstance(v, (int, float)) and v == v and abs(v) != float("inf"):
            P[k] = max(0, min(100, int(round(v))))
    H = list(dict.fromkeys(k for k in (o.get("H") or []) if k in SKILLS))
    G = o.get("G") if o.get("G") in ("6-8", "9-12") else "6-8"
    X = o.get("X") if isinstance(o.get("X"), dict) else {}
    return {"H": H, "P": P, "G": G, "X": X}


def save_blob(con, uid, blob):
    con.execute("INSERT INTO user_data(user_id,blob,updated) VALUES(?,?,?) ON CONFLICT(user_id) DO UPDATE SET blob=excluded.blob, updated=excluded.updated",
                (uid, json.dumps(blob), int(time.time())))
    con.execute("DELETE FROM progress WHERE user_id=?", (uid,))
    con.executemany("INSERT INTO progress(user_id,skill,percent) VALUES(?,?,?)", [(uid, k, v) for k, v in blob["P"].items()])


XML_LOCK = threading.Lock()


def sync_xml():
    """Rebuild data/students.xml from the database (atomic write)."""
    with XML_LOCK, db() as con:
        root = ET.Element("students", updated=time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()))
        for u in con.execute("SELECT * FROM users WHERE role='student' ORDER BY full_name"):
            st = ET.SubElement(root, "student")
            for tag, val in (("fullName", u["full_name"]), ("grade", u["grade"]), ("school", u["school"]), ("portalUsername", u["username"])):
                ET.SubElement(st, tag).text = str(val)
            prog = con.execute("SELECT skill,percent FROM progress WHERE user_id=? ORDER BY skill", (u["id"],)).fetchall()
            ET.SubElement(st, "skillsLearned").text = str(sum(1 for p in prog if p["percent"] > 0))
            sk = ET.SubElement(st, "skills")
            for p in prog:
                ET.SubElement(sk, "skill", id=p["skill"], name=SKILLS[p["skill"]], progress=str(p["percent"]))
        if hasattr(ET, "indent"):
            ET.indent(root)
        tmp = XML_PATH.with_suffix(".tmp")
        ET.ElementTree(root).write(tmp, encoding="utf-8", xml_declaration=True)
        os.replace(tmp, XML_PATH)


SAMPLE = [  # name, grade, {skill: %}
    ("Aarav Sharma", 10, {"python": 82, "web-dev": 64, "cybersecurity": 40}), ("Diya Verma", 7, {"typing": 95, "workspace": 70, "graphics": 55}),
    ("Rohan Gupta", 11, {"game-dev": 35, "3d-modelling": 48, "c-cpp": 20}), ("Ananya Singh", 8, {"python": 60, "ai-ml": 45}),
    ("Kabir Mehta", 12, {"networking": 90, "linux": 75, "cybersecurity": 88}), ("Ishita Rao", 6, {"video-editing": 30, "animation": 15}),
    ("Vihaan Joshi", 11, {"web-dev": 100, "python": 92, "app-dev": 58}), ("Meera Nair", 8, {"graphics": 78, "typing": 100, "workspace": 85}),
    ("Arjun Patel", 9, {"ai-ml": 25, "python": 30}), ("Saanvi Reddy", 7, {"web-dev": 52, "app-dev": 20}),
    ("Yash Kapoor", 10, {"c-cpp": 66, "linux": 40}), ("Tara Iyer", 6, {"animation": 44, "3d-modelling": 60, "game-dev": 25})]


def init_db():
    DATA.mkdir(exist_ok=True)
    with db() as con:
        con.executescript(SCHEMA)
        cols = {r["name"] for r in con.execute("PRAGMA table_info(users)").fetchall()}
        if "email" not in cols:
            con.execute("ALTER TABLE users ADD COLUMN email TEXT")
        if "google_sub" not in cols:
            con.execute("ALTER TABLE users ADD COLUMN google_sub TEXT")
        con.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email) WHERE email IS NOT NULL")
        con.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_sub ON users(google_sub) WHERE google_sub IS NOT NULL")
        if con.execute("SELECT COUNT(*) c FROM users").fetchone()["c"]:
            return
        tpw, tuser = os.environ.get("OFFBOOK_TEACHER_PASSWORD"), os.environ.get("OFFBOOK_TEACHER_USER", "dru").strip().lower()
        if ON_RENDER and not tpw:
            sys.exit("Set the OFFBOOK_TEACHER_PASSWORD environment variable (min 8 characters) before the first start.")
        if tpw and not 8 <= len(tpw) <= 128:
            sys.exit("OFFBOOK_TEACHER_PASSWORD must be 8-128 characters.")
        create_user(con, tuser, tpw or "1234567890", "teacher", tuser.title())
        demo = not tpw or os.environ.get("OFFBOOK_DEMO") == "1"  # demo students: local runs only, unless OFFBOOK_DEMO=1
        lines = ["Initial demo student logins (delete this file once you have noted them):"]
        for name, grade, prog in (SAMPLE if demo else []):
            un, pw = name.lower().replace(" ", "."), secrets.token_urlsafe(9)
            uid = create_user(con, un, pw, "student", name, grade, "Offbook Demo School")
            save_blob(con, uid, {"H": list(prog), "P": prog, "G": "6-8" if grade <= 8 else "9-12", "X": {}})
            lines.append("%s  %s" % (un, pw))
        if demo:
            cred = DATA / "initial_credentials.txt"
            cred.write_text("\n".join(lines) + "\n")
            os.chmod(cred, 0o600)
    sync_xml()
    print("First run: created teacher '%s'%s" % (tuser, "" if tpw else " (password 1234567890 - change it with: python server.py passwd dru)"))
    if demo:
        print("and %d demo students; their passwords are in %s" % (len(SAMPLE), DATA / "initial_credentials.txt"))


# ---------------------------------------------------------------- HTTP
class Handler(BaseHTTPRequestHandler):
    server_version, sys_version = "Offbook", ""

    def log_message(self, fmt, *a):
        sys.stderr.write("%s %s\n" % (self.address_string(), fmt % a))

    def _send(self, code, body=b"", ctype="text/plain; charset=utf-8", extra=()):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        for k, v in list(SEC_HEADERS) + list(extra):
            self.send_header(k, v)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def _json(self, code, obj, extra=()):
        self._send(code, json.dumps(obj).encode(), "application/json; charset=utf-8", [("Cache-Control", "no-store")] + list(extra))

    def _body(self):
        n = int(self.headers.get("Content-Length") or 0)
        if n > MAX_BODY:
            raise ApiError(413, "Request too large.")
        try:
            o = json.loads(self.rfile.read(n) or b"{}")
        except ValueError:
            raise ApiError(400, "Bad request.")
        if not isinstance(o, dict):
            raise ApiError(400, "Bad request.")
        return o

    def client_ip(self):
        # Behind a proxy, the right-most X-Forwarded-For entry is the one the proxy itself added (cannot be spoofed).
        xff = self.headers.get("X-Forwarded-For", "")
        return xff.split(",")[-1].strip() if TRUST_PROXY and xff else self.client_address[0]

    def _cookie(self, tok, age):
        secure = SECURE_COOKIE or self.headers.get("X-Forwarded-Proto") == "https"
        return ("Set-Cookie", "ob_session=%s; Path=/; HttpOnly; SameSite=Strict; Max-Age=%d%s" % (tok, age, "; Secure" if secure else ""))

    def _session(self, con):
        c = SimpleCookie(self.headers.get("Cookie", ""))
        if "ob_session" not in c:
            return None
        return con.execute("SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires>?",
                           (sha(c["ob_session"].value), int(time.time()))).fetchone()

    do_GET = do_HEAD = do_POST = do_PUT = lambda self: self._route()

    def _route(self):
        path = urlparse(self.path).path
        try:
            if path.startswith("/api/"):
                self._api(path[5:])
            elif self.command in ("GET", "HEAD"):
                self._static(path)
            else:
                raise ApiError(405, "Method not allowed.")
        except ApiError as e:
            self._json(e.code, {"error": e.msg})
        except Exception:
            traceback.print_exc()
            self._json(500, {"error": "Server error."})

    def _api(self, ep):
        m = self.command
        if m not in ("GET", "HEAD"):  # CSRF: custom header + same-origin check (cookie is also SameSite=Strict)
            origin = self.headers.get("Origin")
            if self.headers.get("X-Requested-With") != "offbook" or (origin and urlparse(origin).netloc != self.headers.get("Host")):
                raise ApiError(403, "Forbidden.")
        with db() as con:
            if ep == "config" and m == "GET":
                return self._json(200, {"googleClientId": GOOGLE_CLIENT_ID})
            if ep == "login" and m == "POST":
                return self._login(con)
            if ep == "auth/google" and m == "POST":
                return self._google_login(con)
            u = self._session(con)
            if not u:
                raise ApiError(401, "Please log in.")
            if ep == "logout" and m == "POST":
                c = SimpleCookie(self.headers.get("Cookie", ""))
                con.execute("DELETE FROM sessions WHERE token_hash=?", (sha(c["ob_session"].value),))
                return self._json(200, {"ok": True}, [self._cookie("", 0)])
            if ep == "me" and m == "GET":
                return self._json(200, {"username": u["username"], "role": u["role"], "fullName": u["full_name"], "grade": u["grade"], "school": u["school"]})
            if ep == "me/data" and m == "GET":
                r = con.execute("SELECT blob FROM user_data WHERE user_id=?", (u["id"],)).fetchone()
                return self._json(200, json.loads(r["blob"]) if r else None)
            if ep == "me/data" and m == "PUT":
                if u["role"] != "student":
                    raise ApiError(403, "Forbidden.")
                try:
                    blob = clean_blob(self._body())
                except (TypeError, ValueError, AttributeError):
                    raise ApiError(400, "Bad request.")
                save_blob(con, u["id"], blob)
                con.commit()
                sync_xml()
                return self._json(200, {"ok": True})
            if ep == "today" and m == "GET":
                r = con.execute("SELECT blob FROM user_data WHERE user_id=?", (u["id"],)).fetchone()
                blob = json.loads(r["blob"]) if r else {"H": [], "P": {}, "G": "6-8", "X": {}}
                x = blob.get("X") or {}
                scores = {row["game_slug"]: {"highScore": row["high_score"], "plays": row["plays"]}
                          for row in con.execute("SELECT game_slug, high_score, plays FROM game_scores WHERE user_id=?", (u["id"],))}
                subs = [dict(row) for row in con.execute("SELECT challenge_id, response_text, xp_awarded, created FROM challenge_submissions WHERE user_id=? ORDER BY created DESC", (u["id"],))]
                return self._json(200, {"xp": int(x.get("xp") or 0), "days": x.get("days") or [], "goal": int(x.get("goal") or 3),
                                        "last": x.get("last") or {}, "started": x.get("started") or [], "scores": scores, "submissions": subs})
            if ep == "games" and m == "GET":
                rows = con.execute("SELECT game_slug, high_score, plays, updated FROM game_scores WHERE user_id=?", (u["id"],)).fetchall()
                return self._json(200, {"scores": {r["game_slug"]: {"highScore": r["high_score"], "plays": r["plays"], "updated": r["updated"]} for r in rows}})
            if ep == "games/score" and m == "POST":
                o = self._body()
                slug = re.sub(r"[^a-z0-9-]", "", str(o.get("game", "")).lower())[:32]
                if slug not in ("budget-bazaar", "decision-dojo", "say-it-better", "startup-sprint", "bot-builder"):
                    raise ApiError(400, "Unknown game.")
                score = max(0, min(1000, int(o.get("score") or 0)))
                now = int(time.time())
                con.execute("""INSERT INTO game_scores(user_id,game_slug,high_score,plays,updated) VALUES(?,?,?,1,?)
                               ON CONFLICT(user_id,game_slug) DO UPDATE SET
                               high_score=MAX(game_scores.high_score, excluded.high_score),
                               plays=game_scores.plays+1, updated=excluded.updated""", (u["id"], slug, score, now))
                return self._json(200, {"ok": True, "game": slug, "score": score})
            if ep == "challenges" and m == "GET":
                rows = con.execute("SELECT challenge_id, response_text, xp_awarded, created FROM challenge_submissions WHERE user_id=? ORDER BY created DESC", (u["id"],)).fetchall()
                return self._json(200, {"submissions": [dict(r) for r in rows]})
            if ep == "challenges/submit" and m == "POST":
                o = self._body()
                cid = re.sub(r"[^a-z0-9-]", "", str(o.get("challengeId", "")).lower())[:48]
                resp_txt = clean(o.get("response"), 600)
                if not cid or len(resp_txt) < 5:
                    raise ApiError(400, "Please write a short reflection (at least 5 characters).")
                con.execute("INSERT INTO challenge_submissions(user_id,challenge_id,response_text,xp_awarded,created) VALUES(?,?,?,?,?)",
                            (u["id"], cid, resp_txt, 50, int(time.time())))
                return self._json(201, {"ok": True, "challengeId": cid, "xp": 50})
            if u["role"] != "teacher":
                raise ApiError(403, "Teachers only.")
            if ep == "students.xml" and m == "GET":
                if not XML_PATH.exists():
                    sync_xml()
                return self._send(200, XML_PATH.read_bytes(), "application/xml; charset=utf-8", [("Cache-Control", "no-store")])
            if ep == "students" and m == "POST":
                un, pw, name, grade, school = valid_user(self._body())
                try:
                    create_user(con, un, pw, "student", name, grade, school)
                except sqlite3.IntegrityError:
                    raise ApiError(409, "That username is already taken.")
                con.commit()
                sync_xml()
                return self._json(201, {"ok": True})
        raise ApiError(404, "Not found.")

    def _login(self, con):
        o = self._body()
        un, pw, role = str(o.get("username", "")).strip().lower()[:64], str(o.get("password", ""))[:256], o.get("role")
        ip = self.client_ip()
        k1, k2 = ip + "|" + un, "ip:" + ip
        if throttled(k1) or throttled(k2):
            raise ApiError(429, "Too many attempts. Try again in a few minutes.")
        row = con.execute("SELECT * FROM users WHERE username=?", (un,)).fetchone()
        ok = check_pw(pw, row["pw_hash"] if row else DUMMY_HASH)
        if not (row and ok and role == row["role"]):
            record_fail(k1, 5)
            record_fail(k2, 25)
            raise ApiError(401, "Wrong username or password.")
        with FAILS_LOCK:
            FAILS.pop(k1, None)
        self._issue_session(con, row)

    def _issue_session(self, con, row):
        now = int(time.time())
        con.execute("DELETE FROM sessions WHERE expires<?", (now,))
        tok = secrets.token_urlsafe(32)
        con.execute("INSERT INTO sessions(token_hash,user_id,expires) VALUES(?,?,?)", (sha(tok), row["id"], now + SESSION_TTL))
        r = con.execute("SELECT blob FROM user_data WHERE user_id=?", (row["id"],)).fetchone()
        band = "6-8" if (row["grade"] or 6) <= 8 else "9-12"
        self._json(200, {"username": row["username"], "role": row["role"], "fullName": row["full_name"], "band": band,
                         "data": json.loads(r["blob"]) if r else None}, [self._cookie(tok, SESSION_TTL)])

    def _google_login(self, con):
        if not GOOGLE_CLIENT_ID:
            raise ApiError(501, "Google Sign-In is not configured on the server yet.")
        o = self._body()
        cred, role = str(o.get("credential", "")).strip(), o.get("role") or "student"
        if role not in ("student", "teacher") or not cred:
            raise ApiError(400, "Bad request.")
        try:
            with urlopen("https://oauth2.googleapis.com/tokeninfo?id_token=" + quote(cred), timeout=6) as resp:
                info = json.loads(resp.read().decode())
        except Exception:
            raise ApiError(401, "Could not verify Google sign-in token.")
        if info.get("aud") != GOOGLE_CLIENT_ID or str(info.get("email_verified", "")).lower() != "true":
            raise ApiError(401, "Invalid Google account token.")
        if int(info.get("exp") or 0) <= int(time.time()):
            raise ApiError(401, "Google sign-in token expired. Please try again.")
        sub = str(info.get("sub", "")).strip()
        email = str(info.get("email", "")).strip().lower()
        name = clean(info.get("name") or email.split("@")[0], 80) or "Student"
        if not sub or not email:
            raise ApiError(401, "Incomplete Google profile.")

        row = con.execute("SELECT * FROM users WHERE google_sub=?", (sub,)).fetchone()
        if not row:
            row = con.execute("SELECT * FROM users WHERE lower(email)=?", (email,)).fetchone()
            if row:
                con.execute("UPDATE users SET google_sub=? WHERE id=?", (sub, row["id"]))
        if row:
            if row["role"] != role:
                raise ApiError(403, "This Google account is registered as a %s." % row["role"])
            return self._issue_session(con, row)

        if role == "teacher":
            raise ApiError(403, "No teacher account is linked to this Google email.")

        base = re.sub(r"[^a-z0-9._-]", "", email.split("@")[0])[:18] or "student"
        un, idx = base, 1
        while con.execute("SELECT 1 FROM users WHERE username=?", (un,)).fetchone():
            idx += 1
            un = "%s%d" % (base[:16], idx)
        con.execute("INSERT INTO users(username,pw_hash,role,full_name,grade,school,created,email,google_sub) VALUES(?,?,?,?,?,?,?,?,?)",
                    (un, "!google-only!", "student", name, 8, "Google Sign-In", int(time.time()), email, sub))
        con.commit()
        sync_xml()
        row = con.execute("SELECT * FROM users WHERE username=?", (un,)).fetchone()
        self._issue_session(con, row)

    def _static(self, path):
        rel = unquote(path).lstrip("/")
        if not rel or rel.endswith("/"):
            rel += "index.html"
        f = (ROOT / rel).resolve()
        try:
            parts = f.relative_to(ROOT).parts
        except ValueError:
            return self._send(404, b"Not found")
        if f.suffix.lower() not in STATIC_OK or DATA in f.parents or any(p.startswith(".") for p in parts) or not f.is_file():
            return self._send(404, b"Not found")
        self._send(200, f.read_bytes(), mimetypes.guess_type(f.name)[0] or "application/octet-stream", [("Cache-Control", "no-cache")])


# ---------------------------------------------------------------- command line
def cli(cmd, args):
    init_db()
    with db() as con:
        if cmd == "list":
            for u in con.execute("SELECT username,role,full_name,grade,school FROM users ORDER BY role,username"):
                print("%-20s %-8s %s %s %s" % (u["username"], u["role"], u["full_name"], u["grade"] or "", u["school"] or ""))
        elif cmd == "adduser":
            role = input("Role (student/teacher): ").strip().lower()
            if role not in ("student", "teacher"):
                sys.exit("Role must be student or teacher.")
            o = {"username": input("Username: "), "fullName": input("Full name: ")}
            if role == "student":
                o.update(grade=input("Grade (6-12): "), school=input("School: "))
            o["password"] = getpass.getpass("Password (min 8 characters): ")
            un, pw, name, grade, school = valid_user(o, role)
            create_user(con, un, pw, role, name, grade, school)
            print("Created", un)
        elif cmd == "passwd" and args:
            pw = getpass.getpass("New password (min 8 characters): ")
            if not 8 <= len(pw) <= 128:
                sys.exit("Password must be 8-128 characters.")
            n = con.execute("UPDATE users SET pw_hash=? WHERE username=?", (hash_pw(pw), args[0].lower())).rowcount
            con.execute("DELETE FROM sessions WHERE user_id IN(SELECT id FROM users WHERE username=?)", (args[0].lower(),))
            print("Password changed." if n else "No such user.")
        elif cmd == "deluser" and args:
            print("Deleted." if con.execute("DELETE FROM users WHERE username=?", (args[0].lower(),)).rowcount else "No such user.")
        else:
            sys.exit(__doc__)
    sync_xml()


if __name__ == "__main__":
    if len(sys.argv) > 1:
        cli(sys.argv[1], sys.argv[2:])
    else:
        init_db()
        port = int(os.environ.get("PORT") or os.environ.get("OFFBOOK_PORT") or 8000)  # Render sets PORT
        host = os.environ.get("OFFBOOK_HOST") or ("0.0.0.0" if os.environ.get("PORT") else "127.0.0.1")
        print("Offbook running at http://%s:%d  (Ctrl+C to stop)" % (host, port))
        try:
            ThreadingHTTPServer((host, port), Handler).serve_forever()
        except KeyboardInterrupt:
            pass
