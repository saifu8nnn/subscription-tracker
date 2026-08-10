# Subscription Tracker

A small SaaS subscription tracker with a renewal dashboard, built with FastAPI, SQLite, and React.

## Project overview

This repository implements a backend-driven subscription management dashboard.
Users can create subscriptions, toggle active/paused status, and view burn rate plus upcoming renewal alerts.

## Features

- Create subscriptions with service name, currency, cost, billing cycle, and next renewal date
- List stored subscriptions in a table
- Toggle subscription active/paused status without deleting data
- Dashboard metrics for monthly burn and renewal alerts
- Renewing Soon badge when renewal is within 7 days
- Backend calculations and validation with Pydantic and SQLAlchemy

## Tech stack

- Python 3.12
- FastAPI
- SQLAlchemy
- SQLite
- Pydantic
- React + Vite
- Docker / Docker Compose

## Architecture

- Backend: `backend/app`
  - `main.py` boots FastAPI and creates tables on startup
  - `database.py` configures SQLite engine and session
  - `models.py` defines the `Subscription` ORM model
  - `schemas.py` defines Pydantic request/response schemas
  - `services.py` contains business logic and dashboard calculations
  - `routes.py` exposes four API endpoints
- Frontend: `frontend/src`
  - `App.jsx` renders dashboard, form, and table
  - `api.js` calls backend endpoints
  - `styles.css` contains the UI styling

## Actual project structure

```
subscription-tracker/
├── backend/
│   ├── app/
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── routes.py
│   │   ├── schemas.py
│   │   └── services.py
│   ├── requirements.txt
│   └── tests/
│       ├── conftest.py
│       ├── test_api.py
│       └── test_business.py
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── api.js
│       ├── main.jsx
│       └── styles.css
├── Dockerfile
├── docker-compose.yml
└── README.md
```

## Backend API endpoints

- `POST /api/subscriptions`
  - Creates a subscription
- `GET /api/subscriptions`
  - Returns all subscriptions with computed fields
- `PATCH /api/subscriptions/{id}/status`
  - Updates subscription active/paused status
- `GET /api/dashboard`
  - Returns `total_monthly_burn_rate` and `upcoming_renewals_alert_count`

## Subscription business logic

- `monthly_cost` is computed as:
  - `cost` for monthly plans
  - `cost / 12` for yearly plans
- Paused subscriptions are excluded from monthly burn rate
- `renewing_soon` is true when `0 <= days_until_renewal <= 7`
- All calculations happen in backend service code

## Active / Paused behavior

- Pausing a subscription updates the `is_active` field
- Paused subscriptions are still stored in SQLite
- Paused rows are shown greyed out in the frontend
- Paused subscriptions do not contribute to burn rate

## Testing

- Backend tests are located in `backend/tests`
- Tests cover business logic and API behavior
- Actual pytest result: `8 passed`

## Docker architecture

- `Dockerfile` builds the backend image
- `docker-compose.yml` runs two services:
  - `backend`: FastAPI app with SQLite persisted under `/app/data`
  - `frontend`: Vite dev server
- SQLite persistence is handled with named volume `subscription-tracker-backend-data`

## Local setup instructions

1. Navigate to project root:
   ```bash
   cd subscription-tracker
   ```
2. Start backend dependencies locally in the existing env if needed:
   ```bash
   .\venv\Scripts\python.exe -m pip install -r backend\requirements.txt
   ```
3. Run backend manually:
   ```bash
   cd backend
   .\venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000
   ```
4. Run frontend manually:
   ```bash
   cd frontend
   npm install
   npm run dev -- --host 0.0.0.0 --port 5173
   ```

## Docker Compose setup instructions

1. Build and start services:
   ```bash
   docker compose up --build
   ```
2. Or run detached:
   ```bash
   docker compose up --build -d
   ```

## Accessing the application

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:8000/api`

## Example API requests

### Create subscription

```bash
curl -X POST http://localhost:8000/api/subscriptions \
  -H "Content-Type: application/json" \
  -d '{
    "service_name": "Example SaaS",
    "currency": "USD",
    "cost": "24.00",
    "billing_cycle": "monthly",
    "next_renewal_date": "2026-09-01",
    "is_active": true
  }'
```

### List subscriptions

```bash
curl http://localhost:8000/api/subscriptions
```

### Update status

```bash
curl -X PATCH http://localhost:8000/api/subscriptions/1/status \
  -H "Content-Type: application/json" \
  -d '{"is_active": false}'
```

## Future improvements

- Add backend validation errors display in the frontend
- Add subscription deletion or editing
- Support currency formatting and totals by currency
- Add pagination or search for larger subscription lists
