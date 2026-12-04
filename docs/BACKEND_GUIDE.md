# Poltergeist – Backend Guide

## Stack
- **Python 3.13** (globally installed)
- **FastAPI 0.162** + **Uvicorn 0.54** + **python-multipart 0.0.33**
- No database — stateless per-request pipeline

---

## Quick start

```powershell
cd backend
python -m uvicorn main:app --reload --port 8000
# or just:
.\start.ps1
```

Swagger UI: http://localhost:8000/docs  
ReDoc:       http://localhost:8000/redoc

---

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Returns `{"status":"ok"}` |
| GET | `/demo/{name}` | Returns a canned `AnalysisResult` fixture |
| POST | `/analyze` | Upload a log file → returns live `AnalysisResult` |

### `GET /demo/{name}`
`name` must be one of: `port_scan`, `brute_force`, `data_exfiltration`

Returns the matching JSON from `backend/echoes/`.

### `POST /analyze`
- Field name: `file`
- Accepted formats: `.csv`, `.json`
- Max size: 10 MB

**CSV columns** (order flexible):
```
timestamp, src_ip, dst_ip, dst_port, protocol, status, bytes
```

**JSON**: array of objects with the same fields.

**Errors** return HTTP 422 with `{"detail": "..."}`.

---

## Pipeline

```
upload → parser.py → rules.py → builder.py → AnalysisResult JSON
```

### parser.py
Validates file size, extension, column presence, ISO 8601 timestamps,
port range 1-65535, and status values (`ok` / `failed` / `blocked`).

### rules.py – detection thresholds

| Rule | Trigger |
|------|---------|
| `port_scan` | ≥ 100 unique destination ports from one source in 5 min |
| `brute_force` | ≥ 50 failed attempts on one (src, dst, port) in 15 min |
| `data_exfiltration` | ≥ 1 MB transferred from one source to one dest in 10 min |
| `connection_burst` | ≥ 100 connections from one source in 5 min |
| `unusual_hour` | Any activity between 00:00–06:00 UTC |

### builder.py
- **Graph**: every unique IP is a node; every unique (src, dst) pair is an edge. `flagged=true` if the IP appears in any finding.
- **Timeline**: one event per finding, sorted chronologically.
- **Activity**: 1-minute buckets, rows split into `normal` vs `flagged` by whether the source IP triggered any rule.
- **Summary**: totals, severity counts, time range.

---

## File layout

```
backend/
  main.py              FastAPI app + CORS
  routers/
    demo.py            GET /demo/{name}
    analyze.py         POST /analyze
  pipeline/
    parser.py          CSV / JSON log parser
    rules.py           Five detection rules
    builder.py         Graph, timeline, activity, summary builders
  echoes/              Fixture JSONs (copied from app/echoes/)
  sample_logs/         Sample CSVs for manual testing
  start.ps1            One-command server start
```

---

## CORS
Allowed origin is read from the `ALLOWED_ORIGIN` env var (default: `http://localhost:5173`).

To connect the frontend, set in `.env` or export before starting:
```powershell
$env:ALLOWED_ORIGIN = "http://localhost:5173"
```

---

## Step 8 (next) – switch /demo to run real pipeline
Once all detection rules are verified against the sample logs, change
`routers/demo.py` to call `parse_logs` on the matching sample CSV instead
of returning the static fixture JSON.


---

## Stellar endpoints (new)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/analyze/stellar` | Analyse a Stellar account via Horizon → `AnalysisResult` |
| GET | `/demo/stellar_demo` | Returns the canned Stellar demo fixture |

### `POST /analyze/stellar`
- Body: `{"account": "G...", "network": "testnet" | "mainnet"}` (network optional, default testnet)
- Read-only, public blockchain data, no keys anywhere.
- Horizon source: `GET /accounts/{id}/operations`, paged newest-first, `include_failed=true`, cap at 5 pages (1,000 operations).
- Address validation server-side (strkey checksum). 422 with friendly `detail` on a bad address; 404 → also `INVALID_INPUT` for the frontend; 429/502/503/504 → `UPSTREAM` (frontend shows a retry button).

**Horizon operation mapping:**

| Horizon operation | Becomes |
|-------------------|---------|
| payment | from → to, action `payment`, asset + amount |
| create_account | funder → account, action `create_account`, XLM starting balance |
| path_payment_* | from → to, action `path_payment` |
| failed ops | same, `status: "failed"` |
| other types (v1) | counted in `scannedOperations`, not graphed |

Time from `created_at`, txHash from the transaction hash. `firstSeen` for nodes/edges = first appearance time (replay works unchanged).

**New rules** (thresholds are defaults to tune):

| Rule | Default | Severity |
|------|---------|----------|
| payment_burst | ≥ 30 payments in 5 min | medium |
| dusting | ≥ 20 distinct recipients in 1 h | high |
| account_fanout | ≥ 10 create_account in 1 h | high |
| round_trip | ≥ 5 round trips in 1 h | low |
| large_transfer | > 10× median and above a minimum | medium |

**Result shape additions:** `EvidenceRow.port` optional; new optional `action`, `asset`, `amount` (string), `txHash`; new optional `AnalysisResult.source` (`kind: "log" | "stellar"`, `network`, `account`, `scannedOperations`, `truncated`); new scenario values `stellar_account`, `stellar_demo`; new RuleIds above. See `docs/API_CONTRACT.md` for the full schema.

Narratives must stay hedged ("pattern consistent with dusting", never "attacker"). Never label a real account as malicious. Cap nodes at ~60, set timeouts and a small cache.
