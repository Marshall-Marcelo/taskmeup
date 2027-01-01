# TaskMeUp

TaskMeUp brings tasks, announcements, and group chat together in shared workspaces. The **Assigned Tasks** page collects your work across projects so you can see what’s due without switching workspaces.

I built TaskMeUp as a personal full-stack project for local development and portfolio demos.

[Run locally](#run-locally) · [Try a two-account demo](#two-account-demo) · [Development commands](#development-commands) · [Troubleshooting](#troubleshooting)

## Features

- **Workspaces** — Registration creates a personal workspace. Create a shared workspace to invite teammates by email or user ID and manage their roles.
- **Tasks** — Assign multiple people, set priorities and due dates, and track work through review. Completing a task moves it into the completed group while preserving its priority.
- **Notices** — Keep announcements visible outside the chat, including in your personal workspace.
- **Messaging** — Chat in a workspace or start a direct conversation. Recipients can accept, decline, or revisit a declined request.
- **Notifications** — Receive live updates about invitations, task assignments, and message request decisions.

### Shared workspace permissions

| Action | Member | Moderator | Owner |
| --- | :---: | :---: | :---: |
| View notices and participate in group chat | ✓ | ✓ | ✓ |
| Create, edit, and complete tasks | ✓ | ✓ | ✓ |
| Delete tasks and post notices | — | ✓ | ✓ |
| Send and cancel pending invitations | — | ✓ | ✓ |
| Manage member roles and remove members | — | — | ✓ |
| Rename or delete the shared workspace | — | — | ✓ |

## How it works

TaskMeUp uses a pnpm monorepo. The browser calls the Express API for data and uses Socket.IO for live messages and notifications. PostgreSQL stores the application data.

| Workspace | Responsibilities | Main tools |
| --- | --- | --- |
| [Web](apps/web) | Pages, forms, routing, and client-side caching | React, TypeScript, Vite, Tailwind CSS, TanStack Router, Query, and Form |
| [API](apps/api) | Authentication, workspace permissions, database operations, and real-time events | Express, PostgreSQL, Socket.IO, bcrypt, JWT |
| [Shared](packages/shared) | Validation schemas, domain types, API responses, and socket event signatures | TypeScript, Zod |

Both apps import `@taskmeup/shared`. Its build produces JavaScript for runtime validation and TypeScript declarations for type checking. Edit [the shared source](packages/shared/src) and export new contracts from [index.ts](packages/shared/src/index.ts). The root development command builds shared first, then watches for changes alongside the API and web app.

To follow a task from the browser to PostgreSQL, start with the [task hooks](apps/web/src/features/task/hooks/useTask.ts), then follow the [web service](apps/web/src/features/task/service/task.ts) into the [API routes](apps/api/src/route/task.route.ts), [controller](apps/api/src/controller/task.controller.ts), [service](apps/api/src/service/task.service.ts), and [repository](apps/api/src/repository/task.repository.ts).

## Run locally

Use **Node.js 22.x**, **pnpm 12.21.0**, and **Docker with Docker Compose** for the PostgreSQL 18 setup below. Run all commands from the repository root.

> [!IMPORTANT]
> You also need `apps/api/database/taskmeup.sql` to initialize an empty database. If your checkout is missing this schema snapshot, obtain a copy from the project maintainer before starting. Docker Compose creates the database but does not create the application tables.

### 1. Install dependencies

```sh
pnpm install --frozen-lockfile
```

### 2. Configure the environment

Create the following three local files. Replace the placeholder values and keep the files out of Git. Use the same database password in the Compose and API settings. A hexadecimal password avoids URL encoding issues.

**`apps/api/docker/.env`**

```dotenv
POSTGRES_USER=admin
POSTGRES_PASSWORD=replace_with_local_database_password
POSTGRES_DB=taskmeup
PGADMIN_EMAIL=admin@example.com
PGADMIN_PASSWORD=replace_with_local_pgadmin_password
```

**`apps/api/.env`**

```dotenv
PORT=5000
ENVIRONMENT=dev
CLIENT_URL=http://localhost:5173
COOKIE_SAME_SITE=lax
DATABASE_URL=postgresql://admin:replace_with_local_database_password@localhost:5432/taskmeup
JWT_SECRET_ACCESS=replace_with_access_secret
JWT_SECRET_REFRESH=replace_with_refresh_secret
```

Generate a separate value for each JWT secret by running this command twice.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

**`apps/web/.env`**

```dotenv
VITE_API_URL=http://localhost:5000
```

Use the exact browser origin for `CLIENT_URL`, including the port and no
path. Express and Socket.IO share this setting. Set `VITE_API_URL` to the
API origin before starting Vite or building the web app.

| Setup | `ENVIRONMENT` | `COOKIE_SAME_SITE` | Secure cookies |
| --- | --- | --- | --- |
| Local HTTP on localhost | `dev` | `lax` (default) | No |
| HTTPS on the same site, including sibling subdomains | `production` | `lax` (default) | Yes |
| HTTPS on different sites | `production` | `none` | Yes |

Production requires an HTTPS frontend and API. Use `none` only for
cross-site hosting. In that mode, write requests must include an `Origin`
header matching `CLIENT_URL`. Browsers that block third-party cookies may
still prevent cross-site sign-in. Restart the API after changing its settings.

### 3. Initialize PostgreSQL

The snapshot assigns table ownership to the `admin` role created by the [Compose configuration](apps/api/docker/compose.yaml) above. Start PostgreSQL and wait for it to accept connections.

```sh
docker compose --env-file apps/api/docker/.env -f apps/api/docker/compose.yaml up -d postgres
docker exec taskmeup_db pg_isready -U admin -d taskmeup
```

Once PostgreSQL reports that it is accepting connections, import the schema **once into an empty database**.

```sh
docker cp apps/api/database/taskmeup.sql taskmeup_db:/tmp/taskmeup.sql
docker exec taskmeup_db psql -X -v ON_ERROR_STOP=1 -U admin -d taskmeup -f /tmp/taskmeup.sql
```

The database persists in a Docker volume. On later runs, use `docker start taskmeup_db` if the container is stopped, then skip the import.

### 4. Start the application

```sh
pnpm dev
```

Open [TaskMeUp](http://localhost:5173) and register an account. Check [API health](http://localhost:5000/health) if the frontend cannot reach the server.

## Two-account demo

1. Register two accounts in separate browser profiles so each keeps its own session.
2. As the first user, create a workspace called **Website launch**. Open **Members** and invite the second user by email.
3. As the second user, open **Invites** and accept. As the owner, post a notice and assign **Review the homepage** to the new member.
4. As the member, open **Assigned Tasks** and mark the task complete. Open the workspace’s **Tasks** tab and find it under **Completed Tasks**.
5. Open the group conversation in both profiles and send a message. Watch it appear in the other profile without reloading.
6. As the owner, open the completed task in the workspace and try the delete action. Cancel to keep the example, or confirm to remove it for everyone.

## Development commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the web app, API, and shared package watcher |
| `pnpm dev:web` | Run the web app and shared watcher |
| `pnpm dev:api` | Run the API and shared watcher |
| `pnpm dev:shared` | Watch and compile the shared package only |
| `pnpm build:shared` | Compile shared JavaScript and declarations |
| `pnpm build:api` | Build the shared package and API |
| `pnpm build:web` | Build the shared package, type-check the web app, and bundle it |
| `pnpm build` | Build all workspaces in dependency order |
| `pnpm start:api` | Run the compiled API after building it |
| `pnpm --filter web lint` | Run ESLint on the web app |

Stop the development servers with `Ctrl+C` before running the compiled API on the same port.

## Verify changes

Run both checks from the repository root, especially after changing shared types or schemas.

```sh
pnpm build
pnpm --filter web lint
```

There is no automated test script yet. Use the [two-account demo](#two-account-demo) to check permissions and live updates. To check the compiled API, keep PostgreSQL running, run `pnpm start:api` after the build, and open [the health endpoint](http://localhost:5000/health).

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| The API reports `EADDRINUSE` on port 5000 | Check for an earlier TaskMeUp session. Stop it in its original terminal before starting another API process. |
| Vite switches to port 5174 | Free port 5173 or update `CLIENT_URL` to match the new browser origin and restart the API. |
| Shared types or validation rules look stale | Check the shared watcher for errors. A failed compilation leaves the previous output in place. Fix the errors and run `pnpm build:shared` if the watcher is stopped. |
| PostgreSQL reports a missing table | Check that `DATABASE_URL` points to the database where you imported the schema. The health endpoint alone does not verify the tables. |
