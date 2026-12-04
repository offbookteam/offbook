# Offbook
Open `index.html` in a browser (no server needed).

Login: **dru** / **1234567890**

- `index.html` home · `login.html` book + login · `skills.html` skill picker · `dashboard.html` dashboard · `about.html`
- `skill/*.html` one page per skill (unique background + colours, generated from `js/data.js`)
- `css/` style.css (base + book/login), app.css (skills/dashboard/skill pages)
- `js/` data.js (users, skills, progress) · common.js (shared frame) · book.js (login page) · app.js (logged-in pages)

**Tutorials / activities:** `tutorials.html?skill=<slug>` (video player + lecture list) and `activities.html?skill=<slug>` (embedded activity + list) are shared pages. Add content in `js/data.js` (`LECTURES` / `ACTIVITIES`); while empty they show "No tutorials available" / "No activities embedded".

**Features (all stored in the browser via `localStorage`, key `ob_data`):**
- Skills picker: search box + All / In progress / Not started / Completed filter.
- Skill page: tick each grade level as done (a checklist) and a *Reset progress* button (asks to confirm, keeps your notes).
- Tutorials / activities: *Mark as complete*, Previous / Next, reopens the last lecture you were on, and a notes box per skill. Progress % of a skill = completed items ÷ (grade levels + lectures + activities).
- Dashboard: daily streak (Mon–Sun strip), weekly goal (adjustable, counts items completed this week), recent activity feed, badges (a toast pops up when one unlocks), and the skill web chart.
- Until you complete something yourself, the starter progress numbers in `js/data.js` are shown as placeholders.

