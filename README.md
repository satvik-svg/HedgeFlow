# HedgeFlow Correlation Arbitrage Agent

HedgeFlow is a multi-service correlation arbitrage system that detects pair divergence, generates AI-backed trade decisions, submits intents on-chain, and exposes a live dashboard for operations and auditability.

## Core Components

- `agent/signal_monitor.py`
  - Pulls market data from PRISM
  - Computes rolling correlation divergence and z-score signals
  - Applies hardening gates and writes `PENDING` trades
- `executor/trade_watcher.js`
  - Reads pending trades
  - Builds and signs EIP-712 intents
  - Submits intents and validation artifacts
  - Moves trades to `SUBMITTED` or `FAILED`
- `executor/trade_settler.js`
  - Tracks submitted trades
  - Applies settlement logic and local PnL updates
  - Updates runtime reputation telemetry
- `dashboard/backend/main.py`
  - FastAPI backend for dashboard data and runtime logs
- `dashboard/frontend`
  - React + Vite dashboard UI with route-based pages

## Repository Layout

```text
corr-arb-agent/
  agent/
  config/
  data/
  dashboard/
    backend/
    frontend/
  executor/
  logs/
  scripts/
```

## Prerequisites

- Python 3.13+
- Node.js 20+
- npm
- Access to required API and chain credentials

## Environment Variables

Minimum required for live execution:

- `PRISM_API_KEY`
- `ANTHROPIC_API_KEY`
- `AGENT_NFT_ID`
- `AGENT_WALLET_ADDRESS`
- `AGENT_PRIVATE_KEY`
- `RPC_URL`

Common optional variables:

- `ANTHROPIC_BASE_URL`
- `LLM_MODEL`
- `ASSETS`, `LIVE_ASSETS`
- `LOOKBACK_DAYS`, `ZSCORE_THRESHOLD`
- `MIN_SIGNAL_CONFIDENCE`, `MIN_LLM_CONFIDENCE`
- `MAX_POSITION_USD`
- `RISK_ROUTER_ADDRESS`, `VALIDATION_REGISTRY_ADDRESS`, `REPUTATION_REGISTRY_ADDRESS`
- `CIRCUIT_BREAKER_MAX_CONSECUTIVE_LOSSES`, `CIRCUIT_BREAKER_PAUSE_SECONDS`

## Local Setup

```bash
cd corr-arb-agent

python3 -m venv venv
source venv/bin/activate

pip install -r requirements.txt
pip install -r dashboard/backend/requirements.txt

cd executor
npm install
cd ..
```

## Run Services

Run all three runtime agents:

```bash
cd corr-arb-agent
./scripts/start_agents.sh
```

Run dashboard backend:

```bash
cd corr-arb-agent
uvicorn main:app --app-dir dashboard/backend --host 0.0.0.0 --port 8000
```

Run dashboard frontend:

```bash
cd corr-arb-agent/dashboard/frontend
npm install
npm run dev -- --host 0.0.0.0 --port 5173
```

## API Endpoints

- `GET /health`
- `GET /api/agent`
- `GET /api/correlations`
- `GET /api/trades`
- `GET /api/trades/{trade_id}`
- `GET /api/performance`
- `GET /api/logs`

## Logs and Runtime State

Agent logs:

- `logs/agents/monitor.log`
- `logs/agents/watcher.log`
- `logs/agents/settler.log`

File-based runtime state:

- `data/pending_trades.json`
- `data/reputation_state.json`
- `data/price_cache.json`

## Deployment Notes

Current deployment mode supports running API and all three agents in a single service instance so they can share file-based state.

For Render + Vercel:

- Backend can be hosted on Render
- Frontend can be hosted on Vercel
- Frontend includes backend warm-up polling to handle Render cold starts

Limitations of file-based mode:

- Requires single instance for shared local files
- Not durable across restarts/redeploys/sleep cycles
- For multi-service and durable operation, migrate state to shared infrastructure (for example Postgres + Redis)

## Contract Context

Network: Sepolia (11155111)

- AgentRegistry: `0x97b07dDc405B0c28B17559aFFE63BdB3632d0ca3`
- HackathonVault: `0x0E7CD8ef9743FEcf94f9103033a044caBD45fC90`
- RiskRouter: `0xd6A6952545FF6E6E6681c2d15C59f9EB8F40FdBC`
- ReputationRegistry: `0x423a9904e39537a9997fbaF0f220d79D7d545763`
- ValidationRegistry: `0x92bF63E5C7Ac6980f237a7164Ab413BE226187F1`
