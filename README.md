# Daylist

A simple task tracker with a Django JSON API, a React/Vite frontend, and a local SQLite database.

## Run locally (without Docker)

Requirements: Python 3.10+ and Node.js 18+.

1. Start the Django API in a terminal:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 127.0.0.1:8000
```

2. In a second terminal, start the frontend:

```powershell
cd frontend
npm install
npm run dev
```

3. Open the local URL printed by Vite. It proxies `/api` requests to Django at `127.0.0.1:8000`. SQLite data is stored in `backend/db.sqlite3`.

## Run with Docker

The Dockerfile runs the Django API; run the Vite frontend locally alongside it.

1. Make sure Docker Desktop is running. From the repository root, build and start the API:

```powershell
docker build -t daylist-api .
docker run --rm -p 8000:8000 daylist-api
```

The container applies database migrations on startup and serves the API at `http://127.0.0.1:8000`. Its SQLite database is stored inside the container and is removed when the container is removed.

2. In a second terminal, start the frontend locally:

```powershell
cd frontend
npm install
npm run dev
```

3. Open the local URL printed by Vite. Its `/api` proxy connects to the Docker API through port 8000.

## API

- `GET /api/todos/` — list tasks
- `POST /api/todos/` — create a task with `{"title":"..."}`
- `PATCH /api/todos/<id>/` — update `title` and/or `completed`
- `DELETE /api/todos/<id>/` — delete a task

Run backend tests from `backend` with `python manage.py test`.
