# POLTERGEIST Backend API Contract

This document defines the HTTP API that the Python/FastAPI backend must implement. The frontend will call these endpoints when `VITE_USE_MOCKS=false` and `VITE_API_BASE_URL` is set to the backend server.

## CORS Requirement

The backend must enable CORS for the frontend origin `http://localhost:5173` during development. In production, configure CORS to allow the deployed frontend domain.

## Endpoints

### POST /analyze

Upload a network log file for analysis.

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Form field: `file` (required) — a CSV or JSON log file, max 10 MB

**Response (200 OK):**
```json
{
  "scenario": "upload",
  "fileName": "access.log.csv",
  "generatedAt": "2026-11-26T10:45:00Z",
  "summary": {
    "totalEvents": 2431,
    "flaggedEvents": 412,
    "uniqueIps": 6,
    "severity": {
      "high": 1,
      "medium": 1,
      "low": 1
    },
    "startTime": "2026-11-26T02:14:00Z",
    "endTime": "2026-11-26T02:35:00Z"
  },
  "findings": [ /* See Finding schema below */ ],
  "graph": { "nodes": [ /* ... */ ], "edges": [ /* ... */ ] },
  "timeline": [ /* ... */ ],
  "activity": [ /* ... */ ]
}
```

**Error Response (400 / 422):**
```json
{
  "detail": "File must be CSV or JSON format"
}
```

**Error Response (5xx):**
Any server error. Frontend will display a generic error message.

---

### GET /demo/{name}

Retrieve a pre-computed demo scenario.

**Request:**
- Method: `GET`
- URL param: `name` — one of `port_scan`, `brute_force`, `data_exfiltration`

**Response (200 OK):**
Same `AnalysisResult` structure as `/analyze`, with `scenario` matching the `name` parameter.

**Error Response (404):**
If the demo scenario is not recognized.

---

## Response Schema: AnalysisResult

```typescript
interface AnalysisResult {
  scenario: "upload" | "port_scan" | "brute_force" | "data_exfiltration"
  fileName?: string                    // present if scenario === "upload"
  generatedAt: string                  // ISO 8601 timestamp (UTC)
  summary: AnalysisSummary
  findings: Finding[]
  graph: {
    nodes: GraphNode[]
    edges: GraphEdge[]
  }
  timeline: TimelineEvent[]
  activity: ActivityBucket[]
}
```

### AnalysisSummary

```typescript
interface AnalysisSummary {
  totalEvents: number                  // total log records processed
  flaggedEvents: number                // records involved in findings
  uniqueIps: number                    // count of unique IP addresses
  severity: {
    high: number
    medium: number
    low: number
  }
  startTime: string                    // ISO 8601 (earliest timestamp in log)
  endTime: string                      // ISO 8601 (latest timestamp in log)
}
```

### Finding

```typescript
interface Finding {
  id: string                           // unique identifier (e.g., "finding_001")
  rule: RuleId                         // "port_scan" | "brute_force" | "data_exfiltration" | "connection_burst" | "unusual_hour"
  severity: "high" | "medium" | "low"
  ips: string[]                        // affected IP addresses
  observed: number                     // actual observed value
  threshold: number                    // threshold that triggered the flag
  timeRange: [string, string]          // [start, end] ISO 8601 timestamps
  reason: string                       // one-line explanation (e.g., "412 unique ports contacted in 5 min")
  narrative: string                    // 2-4 sentence plain-language story of what happened
  evidence: EvidenceRow[]              // first N rows (e.g., 10) of matching records
  evidenceTotal: number                // total matching records in full dataset
}
```

### GraphNode

```typescript
interface GraphNode {
  id: string                           // IP address or identifier
  flagged: boolean                     // true if involved in a high/medium finding
  firstSeen: string                    // ISO 8601 timestamp
}
```

### GraphEdge

```typescript
interface GraphEdge {
  id: string                           // unique identifier
  source: string                       // IP address (must reference an existing node)
  target: string                       // IP address (must reference an existing node)
  count: number                        // number of connections
  flagged: boolean                     // true if part of a finding
  firstSeen: string                    // ISO 8601 timestamp
}
```

### EvidenceRow

```typescript
interface EvidenceRow {
  time: string                         // ISO 8601 timestamp
  src: string                          // source IP
  dst: string                          // destination IP
  port: number                         // destination port
  status: "ok" | "failed" | "blocked"
  bytes?: number                       // optional data transfer size
}
```

### TimelineEvent

```typescript
interface TimelineEvent {
  t: string                            // ISO 8601 timestamp
  ip: string                           // IP address
  findingId: string                    // Finding that this event triggered
}
```

### ActivityBucket

```typescript
interface ActivityBucket {
  t: string                            // ISO 8601 timestamp (1-minute bucket start)
  normal: number                       // normal events in this bucket
  flagged: number                      // flagged/suspicious events in this bucket
}
```

---

## Validation Rules

The frontend will validate the response using `parseAnalysisResult()`:

1. All required fields must be present (no null/undefined for mandatory fields)
2. All timestamps must be valid ISO 8601 format with 'Z' suffix
3. Graph edges must only reference nodes that exist in `graph.nodes`
4. `severity` must be one of: "high", "medium", "low"
5. `rule` must be one of: "port_scan", "brute_force", "data_exfiltration", "connection_burst", "unusual_hour"
6. `status` in evidence must be one of: "ok", "failed", "blocked"
7. Time range tuples must have exactly 2 ISO 8601 strings

If validation fails, the frontend will display: "Response validation failed: [list of errors]"

---

## Example Response

```json
{
  "scenario": "port_scan",
  "generatedAt": "2026-11-26T02:35:00Z",
  "summary": {
    "totalEvents": 2431,
    "flaggedEvents": 412,
    "uniqueIps": 6,
    "severity": {
      "high": 1,
      "medium": 1,
      "low": 1
    },
    "startTime": "2026-11-26T02:14:00Z",
    "endTime": "2026-11-26T02:35:00Z"
  },
  "findings": [
    {
      "id": "finding_001",
      "rule": "port_scan",
      "severity": "high",
      "ips": ["10.0.0.5"],
      "observed": 412,
      "threshold": 100,
      "timeRange": ["2026-11-26T02:14:00Z", "2026-11-26T02:19:00Z"],
      "reason": "Single source contacted 412 unique destination ports in 5 minutes",
      "narrative": "At 02:14, 10.0.0.5 began rapidly attempting connections to many different destination ports. Within 5 minutes, it had made contact attempts on 412 distinct ports across the range 1-65535. This pattern is characteristic of a port-scanning attack probing for open services.",
      "evidence": [
        { "time": "2026-11-26T02:14:00Z", "src": "10.0.0.5", "dst": "192.168.1.1", "port": 22, "status": "blocked" },
        { "time": "2026-11-26T02:14:12Z", "src": "10.0.0.5", "dst": "192.168.1.1", "port": 80, "status": "blocked" },
        { "time": "2026-11-26T02:14:24Z", "src": "10.0.0.5", "dst": "192.168.1.1", "port": 443, "status": "blocked" }
      ],
      "evidenceTotal": 412
    }
  ],
  "graph": {
    "nodes": [
      { "id": "10.0.0.5", "flagged": true, "firstSeen": "2026-11-26T02:14:00Z" },
      { "id": "192.168.1.1", "flagged": false, "firstSeen": "2026-11-26T02:14:00Z" }
    ],
    "edges": [
      { "id": "edge_001", "source": "10.0.0.5", "target": "192.168.1.1", "count": 412, "flagged": true, "firstSeen": "2026-11-26T02:14:00Z" }
    ]
  },
  "timeline": [
    { "t": "2026-11-26T02:14:00Z", "ip": "10.0.0.5", "findingId": "finding_001" }
  ],
  "activity": [
    { "t": "2026-11-26T02:14:00Z", "normal": 50, "flagged": 400 },
    { "t": "2026-11-26T02:15:00Z", "normal": 60, "flagged": 390 }
  ]
}
```


---

## Stellar account analysis (new)

POLTERGEIST can analyse a Stellar account directly (no file upload). The frontend calls these endpoints; both return the same `AnalysisResult` shape as `POST /analyze`.

### POST /analyze/stellar

Analyse a Stellar account's recent operations via Horizon (read-only, public data).

**Request:**
- Method: `POST`
- Content-Type: `application/json`

```json
{ "account": "GXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX", "network": "testnet" }
```

- `account` (required) — Stellar account address (G…, 56 chars).
- `network` (optional, default `"testnet"`) — `"testnet"` or `"mainnet"`.

**Response (200 OK):** an `AnalysisResult` with the new optional `source` object:

```json
{
  "scenario": "stellar_account",
  "generatedAt": "2026-11-26T14:00:00Z",
  "source": {
    "kind": "stellar",
    "network": "testnet",
    "account": "GXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
    "scannedOperations": 1000,
    "truncated": true
  },
  "summary": { "..." : "same as before" },
  "findings": [ "..." ],
  "graph": { "..." : "same as before" },
  "timeline": [ "..." ],
  "activity": [ "..." ]
}
```

`source` is **absent** for log-file results (backward compatible: absent = log source).

### GET /demo/stellar_demo

Returns a canned `AnalysisResult` for the synthetic Stellar demo scenario. The fixture uses obviously synthetic addresses (`GDEMO…`) that are not real accounts.

---

## Contract changes for Stellar

### New RuleIds
`payment_burst` | `dusting` | `account_fanout` | `round_trip` | `large_transfer`

Suggested defaults (tunable):

| Rule | Idea | Default | Severity |
|------|------|---------|----------|
| payment_burst | many payments from one account quickly | ≥ 30 in 5 min | medium |
| dusting | many tiny payments to many accounts | ≥ 20 distinct recipients in 1 h | high |
| account_fanout | one funder creating many accounts | ≥ 10 create_account in 1 h | high |
| round_trip | A→B then B→A repeatedly | ≥ 5 round trips in 1 h | low |
| large_transfer | one payment far above the account's norm | > 10× median and above a minimum | medium |

### New scenario values
`stellar_account` | `stellar_demo` (in addition to `brute_force`, `port_scan`, `data_exfiltration`, `upload`).

### EvidenceRow changes
- `port` is now **optional** (absent for Stellar evidence).
- New optional fields: `action` (e.g. `"payment"`, `"create_account"`, `"path_payment"`), `asset` (e.g. `"XLM"`), `amount` (string, to avoid float precision issues), `txHash` (Stellar transaction hash).

### New AnalysisResult.source (optional)
```ts
source?: {
  kind: 'log' | 'stellar';
  network?: 'testnet' | 'mainnet';
  account?: string;
  scannedOperations?: number;
  truncated?: boolean;
}
```

### New ApiErrorCodes
- `INVALID_INPUT` — bad address (422) or account not found (404). The frontend shows the server's `detail`.
- `UPSTREAM` — Horizon problems (429 / 502 / 503 / 504). The frontend shows a retry button.

### Error mapping
| HTTP | ApiErrorCode | Frontend behaviour |
|------|--------------|--------------------|
| 422 (bad address) | INVALID_INPUT | show server `detail` |
| 404 (account not found) | INVALID_INPUT | show server `detail` |
| 429 / 502 / 503 / 504 | UPSTREAM | retry button |
| other 5xx | SERVER | generic message |

---

## Horizon operation mapping (for the backend)

| Horizon operation | Becomes |
|-------------------|---------|
| payment | from → to, action `payment`, asset and amount |
| create_account | funder → account, action `create_account`, XLM starting balance |
| path_payment_* | from → to, action `path_payment` |
| failed ops (`include_failed=true`) | same, `status: "failed"` |
| other types (v1) | counted in `scannedOperations`, not graphed |

Time comes from `created_at`; `txHash` from the transaction hash. Node and edge `firstSeen` is the first time that account or pair appears.

Paging: Horizon returns at most 200 records per page (default 10). Page newest-first and cap the scan at 5 pages (1,000 operations); set `truncated: true` when the cap is hit. Validate the address server-side (checksum), cap nodes at ~60, set timeouts and a small cache.

Narratives must stay hedged: "pattern consistent with dusting", never "attacker" or "scam". Never name or label a real account as malicious.
