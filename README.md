# ProjectReplay

[![Tests](https://github.com/akashakula327/project-replay/actions/workflows/tests.yml/badge.svg)](https://github.com/akashakula327/project-replay/actions/workflows/tests.yml)

ProjectReplay helps you pick up a coding project after a break. Import a public GitHub repository, track tasks and record work sessions. When you return, **Replay** brings together your last session notes, pending tasks and recent repository activity. You can also download the briefing as `CONTEXT.md`.

The frontend uses React and Vite. The Express API stores your workspace in MongoDB through Mongoose. GitHub activity can include other contributors’ work.

## Run locally

You'll need Git, Node.js 24 with npm (the version used in CI), and a running MongoDB instance. You can use a local MongoDB server or MongoDB Atlas. Importing and syncing repositories requires internet access. A GitHub token is optional.

### 1. Clone and install

```sh
git clone https://github.com/akashakula327/project-replay.git
cd project-replay
npm ci --prefix backend
npm ci --prefix frontend
```

Run the remaining commands from the `project-replay` directory. Each app has its own package file and lockfile.

### 2. Configure the database

Create `backend/.env` using [backend/.env.example](backend/.env.example) as a template. For a local MongoDB server on its default port, use these values.

```dotenv
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/project_replay
CLIENT_URL=http://localhost:5173
GITHUB_TOKEN=
```

If you use Atlas, replace `MONGO_URI` with your cluster connection string, include a database name and allow your current IP in Atlas. Keep credentials in `backend/.env`, which Git ignores. Never put a database password or GitHub token in the frontend.

The frontend defaults to `http://localhost:5000/api`. If you change the API port, create `frontend/.env` using [frontend/.env.example](frontend/.env.example) and update `VITE_API_URL`. Keep the `/api` suffix.

### 3. Start both apps

In **terminal 1**, start the API.

```sh
npm --prefix backend run dev
```

Wait for `MongoDB connected successfully`. Open [the health endpoint](http://localhost:5000/api/health) and check that it returns `"success": true`.

In **terminal 2**, start the frontend from the same repository root.

```sh
npm --prefix frontend run dev
```

Open **[http://localhost:5173](http://localhost:5173)**. An empty workspace is expected on the first run. Keep both terminals open while using the app. Press Ctrl+C in each terminal to stop it.

## Try your first replay

1. Open **Projects → Import repository**. Paste a public repository URL such as `https://github.com/octocat/Hello-World` and select **Save**.
2. Open the project and select **Sync GitHub**. Check the **Activity** tab for repository events.
3. Go to **Tasks → New task**. Choose the project, enter a title and save. Use **Move** to advance the task on the board.
4. Go to **Sessions → Start session**. Choose the same project and give the session a title. When finished, select **Stop session** in the history table, add notes and save.
5. Open **Replay**, select the project and check that your notes and unfinished tasks appear. Select **Export context** to download `CONTEXT.md`.

The app currently uses a shared workspace without sign-in. Keep the API local and use a separate development database when trying it out.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| `MONGO_URI is missing` | Confirm the file is named `backend/.env` and contains a nonempty connection string. Restart the API. |
| The API never starts listening | The API waits for MongoDB. Check the local database service or your Atlas connection string and IP access list. |
| The dashboard cannot load | Check the health endpoint first. If Vite chose another port, set `CLIENT_URL` to the exact browser origin and restart the API. |
| GitHub import or sync fails | Use the public repository root URL. If GitHub reports a rate limit, wait for it to reset or set `GITHUB_TOKEN` in `backend/.env` and restart the API. |

## Tests and production build

After installing dependencies, you can run these checks without a running database or a GitHub token.

```sh
npm --prefix backend test
npm --prefix frontend test
npm --prefix frontend run lint -- --deny-warnings
npm --prefix frontend run build
```

The frontend build goes to `frontend/dist/`. [GitHub Actions](.github/workflows/tests.yml) runs the same checks on pushes and pull requests. To run them before each local commit, enable the [pre-commit hook](.githooks/pre-commit) once per clone.

```sh
git config --local core.hooksPath .githooks
```

See [open issues](https://github.com/akashakula327/project-replay/issues) for known limitations and planned improvements.
