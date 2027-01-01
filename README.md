# Eclat International LMS (prototype)

A working prototype of a Learning Management System for Eclat International's CMA USA and CMA India courses.

Main flow: log in, open a course, submit an assignment, the teacher grades it, then view the student analysis page and its AI summary.

## Features

| Role | What they can do |
|------|------------------|
| Admin | Manage users, courses and batches, bulk upload students (CSV), export reports, send announcements, view the activity log, change settings |
| Teacher | Upload PDF notes and YouTube videos, create and grade assignments, schedule live classes (Zoom / Google Meet), record exam marks, follow their students' progress |
| Student | Open enrolled courses, download notes, watch videos, submit assignments, mark lessons complete, see marks, feedback and their own analysis |

Everyone can jump to their courses from the top bar, change their password and switch to dark mode from the menu under their name.

## Requirements

- **Node.js 22.13 or newer.** The database uses Node's built-in `node:sqlite`, which Node 20 does not have.
- npm

No database server or Docker is needed.

### Error: `No such built-in module: node:sqlite`

The app is running on an older Node version, such as Node 20. Stop the server (Ctrl+C), then switch to Node 22 in the same terminal. With [nvm](https://github.com/nvm-sh/nvm):

```bash
nvm install 22     # only needed if Node 22 is not installed yet
nvm use 22
node -v            # should print v22.13 or newer
npm run dev        # run this in frontend/
```

`nvm use` applies only to that terminal. To make new terminals use Node 22 too, run `nvm alias default 22` once. This changes the default for all your projects.

## Run it

```bash
cd frontend
npm install
cp .env.example .env.local    # Windows: copy .env.example .env.local
npm run dev
```

Set `SESSION_SECRET` in `.env.local` to a long random value before you log in. You can generate one with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Then open http://localhost:3000. The database is created and filled with demo data on first use.

## Demo logins

Fake users, for the prototype only.

| Role    | Email                  | Password    |
|---------|------------------------|-------------|
| Admin   | admin@eclat-demo.com   | Admin@123   |
| Teacher | teacher@eclat-demo.com | Teacher@123 |
| Student | student@eclat-demo.com | Student@123 |

## Optional settings

Set these in `frontend/.env.local`.

| Variable | Purpose |
|----------|---------|
| `AI_API_KEY`, `AI_MODEL` | Turn on the AI summary on the analysis page. Any OpenAI-compatible service works. |
| `AI_API_BASE_URL` | Use a service other than OpenAI. |
| `LMS_DATA_DIR` | Keep the database and uploads in another folder (use this for testing). |

Only recorded figures, course titles and section titles are sent to the AI service: no names, emails or ids.

## Commands

Run these in `frontend/`.

| Command | What it does |
|---------|--------------|
| `npm run dev` | Start the development server |
| `npm run build` | Make a production build |
| `npm start` | Run the production build |
| `npm run lint` | Check the code, including the module boundaries |
| `npm run seed:demo` | Add labelled demo students for the analysis page (start the app and log in once first) |
| `npm run seed:demo:remove` | Remove only those demo items |

## Project layout

```
docs/                 logos
frontend/             Next.js + TypeScript + Tailwind app
  src/app/            routes: check access, then load a module
  src/modules/        shared, admin, teacher and student code
  src/data/           the only place that touches the database and files
  data/               database and uploads (created on first run, not in git)
```

All data access stays in `src/data`, so that Moodle can be added later without changing pages or components.

## More

- [frontend/README.md](frontend/README.md): how each feature behaves, including access rules and limits
- [CLAUDE.md](CLAUDE.md): code structure and development rules
