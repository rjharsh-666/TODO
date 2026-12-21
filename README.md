# Daylist

A simple task tracker with a Django JSON API, a React/Vite frontend, and a local SQLite database.

## Requirements

- Python 3.10+
- Node.js 18+

## Run locally

In one terminal:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

In another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite. Its development server proxies `/api` requests to Django at `127.0.0.1:8000`. SQLite data is stored in `backend/db.sqlite3`.

## Run the API with Docker

From the repository root, build and run the Django API:

```powershell
docker build -t daylist-api .
docker run --rm -p 8000:8000 daylist-api
```

The container applies database migrations on startup. The SQLite database lives in the container, so its data is removed when the container is removed. Run the frontend locally as described above; its Vite proxy can connect to the API at `127.0.0.1:8000`.

## API

- `GET /api/todos/` — list tasks
- `POST /api/todos/` — create a task with `{"title":"..."}`
- `PATCH /api/todos/<id>/` — update `title` and/or `completed`
- `DELETE /api/todos/<id>/` — delete a task

Run backend tests from `backend` with `python manage.py test`.
