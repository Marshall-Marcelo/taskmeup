# TaskMeUp

TaskMeUp is a personal full-stack project for organizing team projects. Each workspace brings together tasks, notices, and a group chat. The **Assigned Tasks** page gives each person a view of their own work across workspaces.

Built for local development and portfolio demonstrations.

## Features

- **Workspaces** — Start with a personal workspace, create shared workspaces, invite teammates, and manage owner, moderator, and member roles.
- **Tasks** — Assign multiple people, set priorities and due dates, and track work from to-do through review and completion. Owners and moderators can delete tasks.
- **Notices** — Post workspace announcements that teammates can revisit outside the chat.
- **Messaging** — Chat in a workspace or start a direct conversation. Recipients can accept, decline, or revisit a declined request.
- **Notifications** — Receive live updates about invitations, task assignments, and message request decisions.

## How it works

TaskMeUp uses a pnpm monorepo. The browser calls the Express API for data and uses Socket.IO for live messages and notifications. PostgreSQL stores the application data.

| Workspace | Responsibilities | Main tools |
| --- | --- | --- |
| [Web](apps/web) | Pages, forms, routing, and client-side caching | React, TypeScript, Vite, Tailwind CSS, TanStack Router, Query, and Form |
| [API](apps/api) | Authentication, workspace permissions, database operations, and real-time events | Express, PostgreSQL, Socket.IO, bcrypt, JWT |
| [Shared](packages/shared) | Validation schemas, domain types, API responses, and socket event signatures | TypeScript, Zod |

Both apps import `@taskmeup/shared`. Its build produces JavaScript for runtime validation and TypeScript declarations for type checking. The root development command builds it once, then watches for changes alongside the API and web app.

## Run locally

Use **Node.js 22.x**, **pnpm 12.21.0**, and **Docker with Docker Compose** for the PostgreSQL 18 setup below. Run all commands from the repository root.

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

### 3. Initialize PostgreSQL

The setup requires the schema snapshot at `apps/api/database/taskmeup.sql`. Check that you have this file before continuing. The snapshot assigns table ownership to the `admin` role created by the Compose configuration above.

```sh
docker compose --env-file apps/api/docker/.env -f apps/api/docker/compose.yaml up -d postgres
docker exec taskmeup_db pg_isready -U admin -d taskmeup
```

Once PostgreSQL reports that it is accepting connections, import the schema **once into an empty database**.

```sh
docker cp apps/api/database/taskmeup.sql taskmeup_db:/tmp/taskmeup.sql
docker exec taskmeup_db psql -X -v ON_ERROR_STOP=1 -U admin -d taskmeup -f /tmp/taskmeup.sql
```

The database persists in a Docker volume. On later runs, start the container and skip the import.

### 4. Start the application

```sh
pnpm dev
```

Open [TaskMeUp](http://localhost:5173) and register an account. Check [API health](http://localhost:5000/health) if the frontend cannot reach the server.

If Vite selects a different port, free port `5173` or update `CLIENT_URL` to match the browser origin and restart the API.

## Try the collaboration flow

1. Register two accounts in separate browser profiles so each keeps its own session.
2. Create a shared workspace with the first account and invite the second by email. Invitations are available in non-primary workspaces.
3. Accept the invitation with the second account. Assign it a task from the first account.
4. Open **Assigned Tasks** in the second account, complete the task, and check the completed group in the workspace.
5. Open the workspace chat in both profiles and send a message to see real-time delivery.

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
