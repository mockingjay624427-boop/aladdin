# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Aladdin is a full-stack scoring engine application with a Next.js 14 frontend and FastAPI backend. The MockProvider produces deterministic scores using SHA-256 hash seeding — identical inputs always yield identical outputs.

## Architecture

```
frontend/   → Next.js 14 (App Router), TypeScript, Tailwind, shadcn/ui, PWA
backend/    → FastAPI, Pydantic models, MockProvider scoring engine
```

**Frontend** proxies `/api/v1/*` to the backend via Next.js rewrites (see `next.config.ts`). No direct `localhost:8000` calls from client code.

**Backend** routing: all endpoints live under `/api/v1`. Scoring logic flows through `ScoringEngine → MockProvider`. New providers are registered in `ScoringEngine._providers`.

**Deterministic scoring**: `MockProvider` hashes `entity_id:entity_name:category` with SHA-256, extracts 4 bytes as a seed, and maps it to a 0–100 score. The overall score is a weighted sum across 5 risk categories.

## Commands

### Frontend (from `frontend/`)
```bash
pnpm install          # install dependencies
pnpm dev              # dev server at localhost:3000
pnpm build            # production build
pnpm lint             # ESLint
pnpm type-check       # TypeScript check (tsc --noEmit)
```

### Backend (from `backend/`)
```bash
pip install -r requirements.txt        # install deps
uvicorn app.main:app --reload          # dev server at localhost:8000
pytest                                 # run all tests
pytest tests/test_scoring.py -v        # run a single test file
pytest -k test_score_is_deterministic  # run a single test by name
ruff check .                           # lint
ruff format .                          # format
```

## Key Files

| File | Purpose |
|------|---------|
| `backend/app/services/mock_provider.py` | Deterministic scoring logic |
| `backend/app/services/scoring_engine.py` | Provider orchestration |
| `backend/app/api/routes/scoring.py` | POST /score, GET /providers |
| `backend/app/models/scoring.py` | Pydantic request/response schemas |
| `backend/app/core/config.py` | Settings (env prefix: `ALADDIN_`) |
| `frontend/src/lib/api.ts` | Typed API client |
| `frontend/src/components/score-card.tsx` | Score visualization component |
| `frontend/next.config.ts` | API rewrite rules, security headers |

## Adding a New Scoring Provider

1. Create a class in `backend/app/services/` with `NAME`, `VERSION`, `DESCRIPTION`, and a `score()` classmethod matching `MockProvider`'s signature.
2. Register it in `ScoringEngine._providers`.
3. Add corresponding tests in `backend/tests/`.

## shadcn/ui

Components are in `frontend/src/components/ui/` and were added manually (not via CLI). The `components.json` config is present if you want to use `npx shadcn@latest add <component>`.

## Environment Variables

Backend settings use the `ALADDIN_` prefix (e.g., `ALADDIN_DEBUG=true`, `ALADDIN_CORS_ORIGINS='["http://localhost:3000"]'`). See `backend/app/core/config.py`.
