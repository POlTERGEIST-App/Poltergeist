# POLTERGEIST: Backend Guide

For the backend maintainer. Read this once, top to bottom, before writing code.
It explains what the backend does, how the frontend talks to it, and what will break the frontend if it changes.

> **Source of truth:** if this file and `app/contract.ts` ever disagree, `app/contract.ts` wins.
> The three sample responses in `app/echoes/` (`port_scan.json`, `brute_force.json`, `data_exfiltration.json`) are known-good examples. Match them.
> `docs/API_CONTRACT.md` is the shorter endpoint reference. This guide adds the rules, examples and "do not break" list.

---

## 1. What POLTERGEIST is

A defensive tool for investigating network logs. A user uploads a CSV/JSON log (or picks a demo). The app shows:

- a **dashboard** (counts, severity ring, activity chart, findings list),
- an **investigation graph** (IPs as nodes, suspicious ones as glowing "ghosts"),
- a **haunting replay** (the attack plays back over time),
- a **plain-language story** per finding,
- a printable **incident report**.

**Division of work**

| | Frontend (React) | Backend (Python / FastAPI) |
|---|---|---|
| Owns | Everything the user sees | Everything that turns a log into results |
| Does | Upload UI, charts, graph, replay, report | Parse, detect, build graph, write narratives |
| Does NOT | Detect anything, parse logs, write findings | Render, format for display, decide colours |

**The frontend never does detection.** It only displays what the backend returns. If the backend returns a wrong number, the frontend will show a wrong number.

**Wording rule:** the tool reports *indicators*, never proof. Use "suspicious pattern", "possible port scan", "potentially unusual". Never write "attacker confirmed" or similar certainty anywhere in the responses.

---

## 2. How the pieces connect

```
 Browser (React app)                         Backend (FastAPI)
 ───────────────────                         ─────────────────
 Landing page
   upload file  ───── POST /analyze ───────►  parse → detect → build result
   click demo   ───── GET  /demo/{name} ───►  same pipeline on a sample log
        ▲                                          │
        └───────────── AnalysisResult JSON ◄───────┘
 parseAnalysisResult() validates it
   ok      → dashboard / investigation / report
   invalid → "INVALID_RESPONSE" error card
```

All network access in the frontend goes through **one file: `app/bridge/client.ts`**. Nothing else in the frontend knows whether the data is real or mocked.

### Mock mode vs real mode

Controlled by two environment variables in the frontend (`.env`):

| Variable | Meaning |
|---|---|
| `VITE_USE_MOCKS=true` | Frontend uses built-in fixtures, backend not needed (default while building) |
| `VITE_USE_MOCKS=false` | Frontend calls the real backend |
| `VITE_API_BASE_URL=http://localhost:8000` | Where the backend lives |

Switching to the real backend therefore needs **no frontend code change**, only these variables.

---

## 3. Endpoints

### `POST /analyze`

- Request: `multipart/form-data`, one field named **`file`** (`.csv` or `.json`, max **10 MB**).
- Success: `200` with an `AnalysisResult` (section 4).
- Errors: JSON body `{ "detail": "human-readable message" }`.

### `GET /demo/{name}`

- `name` is one of: `port_scan`, `brute_force`, `data_exfiltration`.
- Success: `200` with an `AnalysisResult` whose `scenario` equals `name`.
- Unknown name: `404` with `{ "detail": "..." }`.
- Recommended: store three sample log files in the backend and run them through the **same pipeline** as uploads, so the demo proves the real code works. (Copying the JSON fixtures also works as a fallback.)

### Status codes the frontend understands

| Status | Frontend treats it as | Shown to the user |
|---|---|---|
| network failure / no response | `NETWORK` | "Could not reach the server" + Try again |
| no response within 20 s | `TIMEOUT` | Timeout message + Try again |
| `400` or `422` | `INVALID_FILE` | **The `detail` text from your body** |
| `5xx` | `SERVER` | Generic server error + Try again |
| `200` but wrong shape | `INVALID_RESPONSE` | "Unexpected response" |

So: **use `422` (or `400`) for every "the user's file is bad" case**, including wrong extension, too large, empty file, unreadable columns. Write the `detail` as a sentence a non-technical user can act on, e.g. `"The file is missing the required column: dst_port."`. Do not use `413` or other codes for these; the frontend will not show your message for them.

### CORS

Allow these origins (no wildcard needed):

- `http://localhost:5173` (frontend dev server)
- the deployed frontend URL (add it as soon as it exists)

Allow methods `GET, POST, OPTIONS` and the `Content-Type` header.

---

## 4. The response: `AnalysisResult`

Every field below is required unless marked optional. Times are **ISO 8601 UTC strings**, e.g. `"2026-11-26T02:14:07Z"`. The frontend displays all times as UTC; never send local time.

```jsonc
{
  "scenario": "port_scan",            // "port_scan" | "brute_force" | "data_exfiltration" | "upload"
  "fileName": "capture.csv",          // optional; set for uploads
  "generatedAt": "2026-11-26T02:35:10Z",

  "summary": {
    "totalEvents": 2431,
    "flaggedEvents": 412,
    "uniqueIps": 6,
    "severity": { "high": 1, "medium": 1, "low": 1 },
    "startTime": "2026-11-26T02:14:00Z",
    "endTime":   "2026-11-26T02:35:00Z"
  },

  "findings": [
    {
      "id": "f1",
      "rule": "port_scan",             // see rule list below
      "severity": "high",              // "high" | "medium" | "low"
      "ips": ["10.0.0.5"],
      "observed": 412,
      "threshold": 100,
      "timeRange": ["2026-11-26T02:14:00Z", "2026-11-26T02:19:00Z"],
      "reason": "Single source contacted 412 unique destination ports in 5 minutes",
      "narrative": "At 02:14, 10.0.0.5 began attempting connections to many different destination ports...",
      "evidence": [
        { "time": "2026-11-26T02:14:00Z", "src": "10.0.0.5", "dst": "192.168.1.1", "port": 22, "status": "blocked" }
        // 6-10 rows only
      ],
      "evidenceTotal": 412
    }
  ],

  "graph": {
    "nodes": [ { "id": "10.0.0.5", "flagged": true, "firstSeen": "2026-11-26T02:14:00Z" } ],
    "edges": [ { "id": "e1", "source": "10.0.0.5", "target": "192.168.1.1", "count": 412, "flagged": true, "firstSeen": "2026-11-26T02:14:00Z" } ]
  },

  "timeline": [ { "t": "2026-11-26T02:14:00Z", "ip": "10.0.0.5", "findingId": "f1" } ],

  "activity": [ { "t": "2026-11-26T02:14:00Z", "normal": 120, "flagged": 4 } ]
}
```

### Type details

| Type | Allowed values / shape |
|---|---|
| `rule` | `port_scan`, `brute_force`, `data_exfiltration`, `connection_burst`, `unusual_hour` |
| `severity` | `high`, `medium`, `low` |
| evidence `status` | `ok`, `failed`, `blocked` |
| evidence `bytes` | optional number |
| `timeRange` | exactly two ISO strings `[start, end]`, `start <= end` |

### Rules the data MUST follow (the frontend relies on these)

1. **Edges reference real nodes.** Every `edge.source` and `edge.target` must be a `node.id`. (The validator rejects the whole response otherwise.)
2. **Every IP in `finding.ips` should exist as a node**, and flagged IPs must have `"flagged": true`.
3. **`firstSeen` on every node and edge must lie within `[summary.startTime, summary.endTime]`.** The replay feature hides and shows nodes using it. Wrong or missing values make the replay look broken.
4. **`timeline` is sorted by `t`**, ascending. Include one entry for each flagged node's first appearance and one for each finding's start. Each `findingId` must match a finding `id`.
5. **`activity` uses 1-minute buckets** covering the whole range, in order, with no gaps (send zeros for empty minutes). The finding should be visible as a spike.
6. **`summary` must agree with the rest:** `severity` counts equal the number of findings of each severity; `uniqueIps` equals the number of nodes; `totalEvents` equals the number of log rows parsed.
7. **Unique IDs:** finding ids, edge ids unique within the response.
8. **`evidence` has only the first 6-10 rows**; `evidenceTotal` is the full count (>= `evidence.length`). Never send thousands of rows.
9. **`narrative` is plain text** (no markdown, no HTML), 2-4 sentences, and only states facts present in that finding's evidence (see section 6).
10. **Graph size:** the frontend is designed and tested for about 50 nodes. If a log has more IPs, keep **all flagged nodes, their direct neighbours, and the busiest remaining nodes** up to roughly 60 total, and keep `summary.uniqueIps` as the true count. (Tell the frontend owner if you do this so the UI can say so.)
11. **Empty result is valid:** no findings is fine (`findings: []`, `timeline: []`, all severity counts 0). The frontend shows an "All quiet" state.
12. **Send arrays, never `null`.** Optional fields are either present or omitted.

If any structural rule above is broken, the frontend's validator (`parseAnalysisResult` in `app/bridge/guards.ts`) rejects the whole response and the user sees an error instead of their results.

---

## 5. What the backend does, step by step

### 5.1 Accept and validate the upload

- Extension must be `.csv` or `.json`. Size <= 10 MB. Not empty.
- Otherwise respond `422` with a clear `detail`.

### 5.2 Expected log format

CSV with a header row, or JSON array of objects, same field names:

| Column | Type | Notes |
|---|---|---|
| `timestamp` | ISO 8601 | required |
| `src_ip` | string | required |
| `dst_ip` | string | required |
| `dst_port` | integer | required |
| `protocol` | string | `tcp`, `udp`, ... (optional is fine) |
| `status` | `ok` / `failed` / `blocked` | required |
| `bytes` | integer | optional |

```csv
timestamp,src_ip,dst_ip,dst_port,protocol,status,bytes
2026-11-26T02:14:00Z,10.0.0.5,192.168.1.1,22,tcp,blocked,60
```

Reject the file with a helpful message if a required column is missing. Skip (and count) individual malformed rows rather than failing the whole file, unless more than half are bad.

Keep this in sync with `LOG_SCHEMA_DOC` in `app/contract.ts`, which the frontend shows to users in the "View expected format" drawer.

### 5.3 Detection rules (rule-based; no machine learning)

Thresholds below are **suggested defaults** matching the sample data. Keep them as named constants in one config so they are easy to tune.

| Rule | Idea | Suggested default | Suggested severity |
|---|---|---|---|
| `port_scan` | One source contacts many distinct destination ports in a short window | >= 100 distinct ports within 5 min | high |
| `brute_force` | Many failed attempts from one source against one service/port | >= 50 failed events to the same dst/port within 15 min | high |
| `data_exfiltration` | Unusually large outbound bytes from an internal host to an external address | total bytes far above that host's normal (or above a fixed limit) in 15 min | high |
| `connection_burst` | Sudden spike in connection count from one host | >= 100 connections within 5 min | medium |
| `unusual_hour` | Activity at times outside the normal pattern | any activity in an off-hours window (e.g. 00:00-05:00) | low |

For each finding record `observed` (the measured value) and `threshold` (the limit it crossed). The UI shows them as `observed / threshold`.

### 5.4 Build the graph

- One node per IP (apply the size rule in section 4.10).
- One edge per (source, target) pair, `count` = number of connections, `flagged` if either end is flagged by a finding involving that connection.
- Set `firstSeen` for each node and edge = earliest timestamp it appears.

### 5.5 Build `timeline` and `activity`

- `timeline`: the replay uses this for its tick marks and "ghost appears" moments (section 4.4).
- `activity`: counts per minute of normal vs flagged events (flagged = event belongs to any finding).

### 5.6 Write the narratives

See next section.

---

## 6. Narrative rules

Each finding needs a `narrative`: a short, plain-language story for non-experts.

- 2-4 sentences, past tense, calm tone.
- **Only facts that appear in that finding's own evidence/measurements** (times, IPs, counts, ports). No invented context, no guessing intent.
- Hedge conclusions: "pattern consistent with a port scan", "could indicate...". Never "the attacker", never "confirmed".
- Use `HH:MM` times in UTC.

Templates are the safest approach (an LLM is optional and risks inventing facts). Example for `port_scan`:

> "At {start_hhmm}, {ip} began attempting connections to many different destination ports. Within {minutes} minutes it had contacted {observed} distinct ports. This pattern is consistent with a port scan probing for open services."

The UI labels it "Generated from the evidence", so it must be true to the evidence.

---

## 7. Starter skeleton (FastAPI)

```python
# main.py (sketch, adapt freely)
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],   # add the deployed frontend URL
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

MAX_BYTES = 10 * 1024 * 1024
DEMOS = {"port_scan", "brute_force", "data_exfiltration"}

@app.post("/analyze")
async def analyze(file: UploadFile = File(...)):
    name = (file.filename or "").lower()
    if not name.endswith((".csv", ".json")):
        raise HTTPException(422, "Only .csv and .json files are supported.")
    data = await file.read()
    if len(data) > MAX_BYTES:
        raise HTTPException(422, "The file is larger than 10 MB.")
    if not data.strip():
        raise HTTPException(422, "The file is empty.")
    events = parse_log(name, data)          # raises ValueError with a friendly message
    return build_result(events, scenario="upload", file_name=file.filename)

@app.get("/demo/{name}")
def demo(name: str):
    if name not in DEMOS:
        raise HTTPException(404, "Unknown demo scenario.")
    return build_result(parse_sample(name), scenario=name)

# Turn ValueError from parsing into HTTP 422 with the message as `detail`.
```

Define response models (for example with Pydantic) that mirror section 4 so FastAPI rejects malformed output before it leaves the server.

---

## 8. What will break the frontend (read this twice)

| If you... | ...this happens |
|---|---|
| rename or remove a field, or change a type | The response is rejected (`INVALID_RESPONSE`); the user sees an error |
| send a local time or a non-ISO timestamp | Wrong times on screen, or rejection |
| put an edge endpoint that is not a node id | Whole response rejected |
| omit or misplace `firstSeen` | Replay shows nodes at the wrong time, or all at once |
| send an unsorted `timeline` | Replay ticks and "follow story" fire in the wrong order |
| leave gaps in `activity` | The chart draws a misleading line |
| send an unknown `rule` or `severity` string | Rejected |
| send `null` instead of an empty array | Rejected or crashes a list |
| return thousands of evidence rows or hundreds of nodes | Slow UI, cramped graph |
| respond with `413` / `500` for a bad upload | The user does not see your helpful message |
| forget CORS for a new frontend URL | Browser blocks every request ("Failed to fetch") |
| take longer than 20 s | Frontend shows a timeout |
| write certain language ("attacker confirmed") | Breaks the product's wording rule |

### Adding a new field or rule

1. Tell the frontend owner first.
2. Frontend adds it to `app/contract.ts` and the validator, **then** backend ships it. New optional fields are safe; changing or removing existing ones is not.
3. Update the fixtures in `app/echoes/` and `docs/API_CONTRACT.md` in the same change.

---

## 9. How to test your work

1. **Run it:** `uvicorn main:app --reload --port 8000`
2. **Curl the endpoints:**
   ```bash
   curl http://localhost:8000/demo/port_scan
   curl -F "file=@sample.csv" http://localhost:8000/analyze
   curl -F "file=@notes.pdf" http://localhost:8000/analyze    # expect 422 + {"detail": "..."}
   ```
3. **Compare with the fixtures:** your `/demo/port_scan` output should have the same fields and similar shape as `app/echoes/port_scan.json`.
4. **Automated check (recommended):** a test that runs all three demos and asserts section 4's rules (edges reference nodes, `firstSeen` in range, timeline sorted, summary counts consistent).
5. **End to end:** in the frontend `.env` set `VITE_USE_MOCKS=false` and `VITE_API_BASE_URL=http://localhost:8000`, restart `npm run dev`, then walk: landing -> demo card -> dashboard -> Investigate -> Play replay -> Report. Try an upload and a bad file too.

---

## 10. Integration checklist

Backend owner ticks these before announcing "ready":

- [ ] `POST /analyze` works for a valid `.csv` and a valid `.json`
- [ ] Bad files return `422` + friendly `detail` (wrong type, empty, missing column, too large)
- [ ] `GET /demo/{name}` works for all three names; unknown name returns 404
- [ ] Responses match section 4 exactly (types, required fields, no `null` arrays)
- [ ] `firstSeen`, `timeline`, `activity` rules (4.3 to 4.5) verified on all three demos
- [ ] `summary` numbers agree with findings and graph
- [ ] Narratives use hedged wording and only evidence facts
- [ ] CORS allows `http://localhost:5173` and the deployed frontend URL
- [ ] Responds in well under 20 s for a 10 MB file
- [ ] Deployed at a public URL; URL sent to the frontend owner
- [ ] Frontend owner ran the end-to-end walk with `VITE_USE_MOCKS=false`

---

## 11. Working agreement

- Contract changes go through the frontend owner first (section 8).
- Do not edit files under `app/` (frontend) without telling the frontend owner; the frontend owner does not edit the backend.
- Keep backend code in its own folder or repo, with its own README for how to run it.
- If something in this guide is unclear or impossible, say so early. The frontend can adapt a field now; it cannot adapt on the last night.

### Suggested dates (hackathon deadline: **4 Dec, 2:00 PM PT / 11:00 PM Lagos**)

| When | What |
|---|---|
| Now | Agree the contract; confirm you can produce `firstSeen`, `evidenceTotal`, `narrative`, `timeline` |
| 3 Dec, midday | `/demo/*` endpoints return valid data for all three scenarios |
| 3 Dec, evening | Deployed; frontend switches to the real backend and tests end to end |
| 3 Dec, night | Feature freeze: only bug fixes |
| 4 Dec, morning | Final checks; submit well before the deadline |

If the backend is not ready in time, the frontend keeps working in mock mode, so there is always a working demo.
