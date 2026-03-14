# PlayPal Backend (Django)

Django REST API that powers authentication and user endpoints for PlayPal.

## Prerequisites
- Python 3.11+
- Pip
- Optional: Docker Desktop

## Run with Docker (recommended)
```
docker compose up --build -d
```
- API runs at `http://localhost:8000/`

## Run Locally without Docker
```
cd playpal-backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 0.0.0.0:8000
```

## Key Endpoints
- `POST /api/auth/register/` — create a user
- `POST /api/auth/login-email/` — login with email/password, returns JWT `access` and `refresh`
- `GET  /api/auth/me/` — current user profile (requires `Authorization: Bearer <access>`)

## CORS
`playpal-backend/playpal/settings.py` includes `CORS_ALLOWED_ORIGINS` entries for:
- `http://localhost:5173`
- `http://127.0.0.1:5173`
- `http://localhost:5174`
- `http://127.0.0.1:5174`

Add your frontend origin(s) if using a different port or host.

## Logs & Diagnostics
- Container logs: `docker logs playpal-backend -n 200`
- Compose logs: `docker compose logs -f backend`