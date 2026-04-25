# Nuclear Insights

Nuclear Insights is a small educational full-stack app for exploring public nuclear-policy data. It includes:

- a FastAPI backend that serves local datasets and a lightweight educational chat endpoint
- a React + Vite frontend with a dashboard, explainer, timeline, and quiz
- local dataset and model-config scaffolding for a future RAG workflow

## Project structure

- `backend/` FastAPI API, chat logic, and data-loading helpers
- `frontend/` React client built with Vite and Tailwind CSS
- `datasets/` CSV/JSON content for dashboard metrics, timeline events, quiz questions, and RAG seed docs
- `models/` model, embedding, and safety-policy configuration

## Local development

### 1. Backend

From `backend/`:

```powershell
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000` and the healthcheck is `GET /api/health`.

### 2. Frontend

From `frontend/`:

```powershell
copy .env.example .env
npm install
npm run dev
```

The Vite app will run on `http://localhost:5173`.

## Environment variables

### Backend

- `PORT` server port for local/dev or cloud deployment
- `FRONTEND_ORIGINS` comma-separated allowed frontend origins for CORS

### Frontend

- `VITE_API_BASE_URL` base URL for the deployed or local backend API

## API endpoints

- `GET /api/health` backend healthcheck
- `GET /api/data/dashboard` metrics, map points, and arsenal trend data
- `GET /api/data/timeline` historical events
- `GET /api/data/quiz` quiz questions
- `GET /api/data/treaties` treaty reference data
- `POST /api/chat` educational explainer endpoint

Example chat request:

```json
{
  "message": "Explain the NPT"
}
```

## Deployment

This repo includes `render.yaml` for a two-service Render deployment:

- `nuclear-insights-api` as a Python web service
- `nuclear-insights-web` as a static frontend site

Deployment flow:

1. Push this repository to GitHub.
2. In Render, create a new Blueprint and point it at the repo.
3. Render will create both services from `render.yaml`.
4. After the backend URL is assigned, set `VITE_API_BASE_URL` on the frontend service to that backend URL if you need to override the default from the blueprint.

## GitHub checklist

Before uploading:

1. Make sure `backend/venv`, `frontend/node_modules`, `.env`, and build output folders are not tracked.
2. Run backend and frontend locally once.
3. Commit the code, `README.md`, `render.yaml`, and `.env.example` files.

Suggested commands:

```powershell
git init
git add .
git commit -m "Prepare Nuclear Insights for deployment"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```

## Notes

- The chat endpoint is educational and retrieval-assisted, but still intentionally lightweight.
- The project uses public, non-sensitive content only.
- `frontend/src/App.css` is leftover template code and is currently unused.
