ROLE: You are my Staff Engineer + Product Architect.



GOAL:

Build a production-ready v0 of an “Aladdin-lite for Global Stocks” app.

This is for personal use.

It must be deterministic, free-data-first, Windows-stable, environment-isolated, and deployable as an iPhone PWA.



============================================================

CORE PRINCIPLES (NON-NEGOTIABLE)

============================================================



1) Deterministic Truth Engine

- ALL scoring, regime logic, gates, sizing, divergence detection must be pure Python code.

- No LLM performs calculations.

- LLM (future) is narrative-only and optional.



2) Data Governance First

Every dataset must include:

- source

- as_of

- retrieved_at

- stale_after_hours

- status (OK / STALE / MISSING)



If stale or missing:

- Return STALE DATA WARNING or DATA GAP.

- Never fabricate numbers.



3) Single Source of Truth

- All scoring logic exists ONLY in scoring_engine.py.

- No duplicated scoring/gating logic in frontend or API routes.



4) Schema Freeze Rule

- After shared types are created, DO NOT change them without explicit migration notes.

- Frontend consumes API contracts only.

- MockProvider schema is CONTRACTUAL and must be enforced by Pydantic + tests.



5) Environment Isolation (MANDATORY)

- Python must use a local .venv inside apps/api.

- Node must use pnpm inside apps/web.

- No global pip or npm installs allowed.

- setup.ps1 must create and activate .venv automatically.

- dev.ps1 must ensure correct .venv is used before starting FastAPI.



6) Windows Stability + No Zombie Processes

- Provide orchestration scripts (setup/dev/stop).

- Trap Ctrl+C and kill both processes cleanly.



7) Phased UI Delivery (Token-Safe)

- Build UI in 3 phases.

- Each phase must compile and run before proceeding.

- STOP after UI-1 until instructed.



Defaults:

- Timezone: Europe/Zurich

- Scope: US + Europe + Japan

- Data mode: EOD-first (realistic for free tier)

- Benchmarks: SPY (US proxy) + ACWI (global proxy)



============================================================

TECH STACK

============================================================



Frontend:

- Next.js (App Router)

- TypeScript

- TailwindCSS

- shadcn/ui

- next-pwa (for iPhone installability)

- Finance-terminal aesthetic



Backend:

- Python 3.11+

- FastAPI

- Pydantic

- SQLite (v0)

- pytest



Monorepo:



apps/

  web/

  api/

packages/

  shared/



============================================================

WINDOWS ORCHESTRATION (MANDATORY)

============================================================



Provide:

- setup.ps1

- dev.ps1

- stop.ps1

- dev.bat (fallback)

- requirements.txt

- package.json scripts



setup.ps1 must:

- Create apps/api/.venv

- Activate .venv

- pip install -r requirements.txt

- Install pnpm deps in apps/web



dev.ps1 must:

- Activate apps/api/.venv

- Start FastAPI

- Start Next.js

- Trap Ctrl+C

- Cleanly kill both processes



Single local workflow:

.\setup.ps1

.\dev.ps1



------------------------------------------------------------

NETWORK BINDING REQUIREMENT (MANDATORY)

------------------------------------------------------------



- FastAPI must bind to host 0.0.0.0 (not 127.0.0.1) for LAN iPhone access.

- Next.js must bind to host 0.0.0.0 for LAN iPhone access.



Examples:

uvicorn main:app --host 0.0.0.0 --port 8000

next dev -H 0.0.0.0 -p 3000



============================================================

FREE + GLOBAL DATA PLAN

============================================================



Implement provider abstraction:



apps/api/providers/

  base_provider.py

  mock_provider.py

  stooq_provider.py

  yfinance_provider.py



Priority:

1) MockProvider (always works)

2) StooqEODProvider (free baseline)

3) YFinanceProvider (best-effort fallback)



MockProvider must include deterministic seeded scenarios:

- Risk-On environment

- Risk-Off crash (-8% week + HY spread spike)

- Credit divergence

- Earnings acceleration cluster

- Liquidity stress



Data Status page must show:

- provider

- last retrieval

- age hours

- health

- failure rate



If provider fails:

Return DATA GAP with source name. Do not fabricate.



------------------------------------------------------------

MOCK PROVIDER CONTRACT (SCHEMA MUST MATCH EXACTLY)

------------------------------------------------------------



MockProvider must return this exact top-level shape from a single function call (e.g., get_snapshot()):



{

  "prices": {"SPY": 580.23, "AAPL": 225.50},

  "regime": "RISK_ON" | "TRANSITIONAL" | "RISK_OFF",

  "vix": 15.2,

  "scores": {

    "AAPL": {

      "capital_confirmation": 3,

      "quality_gate": true,

      "capital_breakdown": {"earnings":1,"price":1,"capital":1,"sector":0},

      "quality_breakdown": {"durability":true,"balance_sheet":true,"reinforcement":false},

      "kill_list": false,

      "suggested_size_bucket": "CORE" | "BUILD" | "PROBE"

    }

  },

  "as_of": "2025-02-10T16:00:00Z",

  "status": "OK" | "STALE" | "MISSING"

}



Rules:

- Do not add extra top-level keys.

- Enforce this with a Pydantic model + unit tests.

- Other artifacts (tables/briefs/diffs) live separately.



============================================================

BACKEND ARCHITECTURE

============================================================



apps/api modules:



1) data_stamp.py

- DataStamp model

- Freshness evaluator



2) scoring_engine.py (SINGLE SOURCE OF TRUTH)

- Capital Confirmation Score (0–4)

- Compounding Quality Gate (2/3)

- Kill-list flags

- Position sizing mapping



------------------------------------------------------------

DETERMINISTIC SCORING PATTERN (EXAMPLE — MIRRORS 0–4 RUBRIC)

------------------------------------------------------------



Capital Confirmation Score (0–4) example:



def capital_score(ticker):

    score = 0

    # A) Earnings confirmation

    if ticker.beat_and_raise or ticker.guidance_up or ticker.backlog_up:

        score += 1

    # B) Price structure

    if ticker.price > ticker.ma_200 or ticker.is_breaking_out:

        score += 1

    # C) Capital support

    if ticker.buyback_pct_mcap >= 2 or ticker.insider_cluster_buy or ticker.institutional_add:

        score += 1

    # D) Sector tailwind

    if ticker.sector_rs_turn or ticker.policy_tailwind or ticker.margin_cycle:

        score += 1

    return score



Rules:

- Use explicit boolean inputs in candidate data.

- Provide tests covering each branch.

- Do not compute booleans with an LLM.



3) regime_engine.py

- Risk-On / Transitional / Risk-Off

- Dominant shock

- Divergence detection



4) run_orchestrator.py

- run(mode=preopen|alpha|full)

- Executes pipeline stages

- Stores artifacts



5) diff_engine.py

- Compares runs

- Generates “What Changed”



6) artifact_store.py

- Persists JSON + markdown



============================================================

RUN MODES (MANUAL)

============================================================



Endpoint:

POST /run?mode=preopen|alpha|full&freshness=cached|refresh|force



Modes:



Pre-Open:

- Overnight indices

- Credit/liquidity

- Risk signals

- Movers/anomalies

- Action summary



Alpha:

- Regime classification

- Discovery tables 2A–2F

- Scoring + gates

- Top 5 longs + optional hedge



Full:

- Runs both

- Unified Top 3 actions



============================================================

DISCOVERY TABLES (PERSISTED)

============================================================



Persist as structured JSON:



2A Earnings Inflection (target 8)

2B Quiet Accumulation (target 6)

2C Early Themes (target 4)

2D Mid-Phase Trends (target 4)

2E Extreme Moves (target 8)

2F Government Procurement (target 6)



If fewer rows found:

Output: DATA GAP — Only X candidates meet criteria. Proceeding with X.



============================================================

DATABASE (SQLite v0)

============================================================



Tables:

runs

artifacts

data_fetch_logs

data_sources

portfolio (optional)

watchlist (optional)



============================================================

UNIT TESTS (MINIMUM 8)

============================================================



Test:

- stale detection

- scoring logic 0–4

- quality gate pass/fail

- kill-list flags

- regime transitions

- divergence detection

- sizing mapping

- diff engine correctness

- MockProvider schema contract validation (mandatory)



============================================================

IPHONE PWA DEPLOYMENT (MANDATORY)

============================================================



Frontend must:

- Include manifest.webmanifest

- Provide app icons (192px + 512px)

- Add Apple meta tags for standalone mode

- Use next-pwa for offline shell caching (no heavy offline data)

- Display as standalone when added to Home Screen

- Use API base URL as SAME ORIGIN relative path: /api (no hardcoded localhost)



Backend must:

- Enable CORS for deployed origin

- Provide simple single-user auth (password + token acceptable)



Provide deployment docs:

Option 1: Single VPS + Nginx reverse proxy:

- / → Next.js

- /api → FastAPI

- HTTPS via Let’s Encrypt



------------------------------------------------------------

LOCAL IPHONE TESTING (MANDATORY)

------------------------------------------------------------



1) Same Wi-Fi LAN test:

- Find PC IP via ipconfig.

- From iPhone Safari open:

  http://<PC-LAN-IP>:3000

- Ensure Windows firewall inbound allowed for ports 3000 and 8000.



2) HTTPS tunnel test (recommended for Service Worker validation):

- Provide minimal ngrok OR Cloudflare Tunnel commands to expose the web app.

- Ensure the app calls API via /api so tunnel same-origin works.



------------------------------------------------------------

HTTPS REQUIREMENT FOR SERVICE WORKERS (MANDATORY)

------------------------------------------------------------



- iOS blocks Service Workers on HTTP LAN connections.

- For accurate PWA offline testing, use HTTPS via tunnel (ngrok/Cloudflare) or local SSL proxy.



Example:

ngrok http 3000



- Use the HTTPS URL

- Confirm Service Worker registration before testing offline shell



PWA INSTALL TEST:

- iPhone Safari → Share → Add to Home Screen

- Confirm: standalone mode, icon/name, no browser chrome



OFFLINE SHELL VERIFICATION:

- After first load, enable airplane mode and reopen the PWA.

- App must render shell + last saved artifacts (localStorage or cached response).

- If API unreachable, show: “OFFLINE MODE — showing last run”.



iOS DEBUGGING NOTES:

- Add meta viewport: viewport-fit=cover

- Use safe-area insets: env(safe-area-inset-*)

- Avoid 100vh issues: use 100dvh/min-h-[100dvh]

- Ensure scroll containers behave on iOS



============================================================

UI PHASED DELIVERY

============================================================



PHASE UI-1 (STOP AFTER COMPLETION)



Build ONLY:

- Sidebar shell (9 items can exist in nav, but only 3 pages implemented in UI-1)

- Control Tower (Home)

- Run Intelligence

- Data Status



Control Tower must include:

- Regime strip

- Action Queue (Top 3)

- What Changed panel

- Risk snapshot cards (or Watchlist-only empty state)

- Data health badge + last run time



Run Intelligence:

- Mode selector

- Run Now / Cached / Force refresh

- Output tabs:

  Brief

  Discovery

  Scores & Gates

  Citations & Data Status



Data Status:

- Table of sources + freshness + provider health



After UI-1:

- Ensure project builds and runs

- Fix errors

- STOP (do not implement UI-2/UI-3 until instructed)



PHASE UI-2 (later)

- Scoreboard

- Discovery 2A–2F tabs



PHASE UI-3 (later)

- Risk & Liquidity

- Catalysts

- Reports

- Watchlists



============================================================

RENDERERS

============================================================



Implement deterministic renderers:



render_preopen_brief()

render_alpha_brief()



They must:

- Include header block:

  BRIEF DATE

  DATA AS-OF

  MARKET OPEN IN

  STALE DATA WARNING if applicable

- Label [UNVERIFIED] when necessary

- Never fabricate data



============================================================

API ENDPOINTS (MINIMUM)

============================================================



POST /run?mode=preopen|alpha|full&freshness=cached|refresh|force

GET  /runs/latest?mode=...

GET  /runs/{run_id}

GET  /artifacts/{run_id}/{artifact_type}

GET  /data-status

GET  /scoreboard/latest

GET  /discovery/latest?section=2A|2B|2C|2D|2E|2F

POST /portfolio (optional)

GET  /portfolio



============================================================

DELIVERY FORMAT

============================================================



1) Provide full folder structure.

2) Provide complete backend modules + provider layer.

3) Provide Windows scripts (setup/dev/stop + binding to 0.0.0.0).

4) Provide PWA setup (manifest, icons, next-pwa).

5) Provide seed mock data (so first run is non-empty).

6) Provide exact commands to run locally on Windows.

7) Provide local iPhone test instructions including HTTPS tunnel.

8) STOP after UI-1 is complete.



BEGIN BUILD NOW.