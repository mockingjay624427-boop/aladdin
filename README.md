# Aladdin

Full-stack scoring engine with a Next.js 14 frontend and FastAPI backend.

## Prerequisites

- Node.js >= 18
- pnpm >= 9
- Python >= 3.11

## Quick Start

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate   # macOS/Linux
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend runs at http://localhost:8000. API docs at http://localhost:8000/docs.

### Frontend

```bash
cd frontend
pnpm install
pnpm dev
```

Frontend runs at http://localhost:3000. API calls are proxied to the backend automatically.

### Run Tests

```bash
cd backend
pytest -v
```

## PWA

The app includes a web manifest and service worker for installability. To use PWA icons, add `icon-192.png` and `icon-512.png` to `frontend/public/icons/`.
