# Offbook

Run (Python 3.7+, no packages needed):

    python server.py            # http://127.0.0.1:8000

Opening the HTML files directly no longer works: login, progress and teacher stats go through the backend.

**First run** creates `data/offbook.db` (SQLite), teacher **dru** (password `1234567890` — change it now: `python server.py passwd dru`) and 12 demo students; their random passwords are in `data/initial_credentials.txt`.

## Backend (`server.py`)
- Serves the site + JSON API. Only whitelisted file types are served; `data/` and `*.py` are never exposed.
- **Passwords** are never stored or shipped to the browser: scrypt hash with a per-user salt. Sessions are random tokens in an HttpOnly, SameSite=Strict cookie (only a SHA-256 of the token is stored), 12 h lifetime. Login is rate-limited (5 failures / 5 min per user+IP). State-changing requests need an `X-Requested-With` header and a same-origin check. Set `OFFBOOK_SECURE=1` and serve over HTTPS in production (also use `OFFBOOK_HOST=0.0.0.0` to listen publicly, ideally behind a reverse proxy).
- **SQLite** (`data/offbook.db`): users, progress, user_data (full app state), sessions.
- **XML** (`data/students.xml`) is rebuilt from the database whenever student data changes. Per student: `fullName`, `grade`, `school`, `portalUsername`, `skillsLearned` (skills with progress > 0) and `<skill id= name= progress=>` per skill. Teachers read it via `GET /api/students.xml` (teacher login required); the dashboard builds all its stats from it.
- Users: teachers can add students on the dashboard, or `python server.py adduser | passwd <user> | deluser <user> | list`.

## Front end
`index.html` home (menu pinned open) · `about.html` · `newsletter.html` · `blog/` (index + one .html per article) · `login.html` · `skills.html` · `dashboard.html` · `skill/*.html` · `css/` · `js/` (data.js API + storage, common.js shell/theme picker, book.js login, app.js student pages, teacher.js teacher dashboard, theme-*.js/css skins).

Themes: Light, Dark, Space, Black hole — pick from the button at the top right.

Tutorials / activities: add content in `js/data.js` (`LECTURES` / `ACTIVITIES`).
