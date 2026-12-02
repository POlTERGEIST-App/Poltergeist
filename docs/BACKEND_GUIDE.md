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
