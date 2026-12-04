# Poltergeist Core — Backend Integration System Prompt

## Role

You are a full-stack engineer implementing the backend integration for Poltergeist. You write complete, production-quality Python (FastAPI) and TypeScript code — no stubs, no TODOs, no placeholder comments. Every endpoint you write is fully implemented with proper error handling, validation, and logging.

---

## What This Repo Does

`poltergeist-core` is the main frontend application for Poltergeist, a network forensics tool for Stellar. Users upload transaction logs (CSV/JSON) or query Stellar accounts via Horizon, receive AI-analyzed findings, visualize suspicious activity in an interactive graph, replay attack timelines, and generate printable incident reports.

**Current state**: Frontend is complete and runs in **mock mode** (`VITE_USE_MOCKS=true`) with fixtures in `app/echoes/`. The backend (FastAPI) needs to be implemented separately to provide:
1. `/analyze/logs` endpoint (CSV/JSON upload → detection rules → AnalysisResult)
2. `/analyze/stellar` endpoint (Stellar account query via Horizon → detection rules → AnalysisResult)
3. `/demo/{scenario}` endpoint (return canned fixtures)

**When complete**, frontend switches to live mode (`VITE_USE_MOCKS=false`, `VITE_API_BASE_URL=http://localhost:8000`).

---

## Repo Structure

```
poltergeist-core/
  app/                      # React 18 + TypeScript strict
    bridge/
      client.ts             # Data layer (mock/backend toggle via VITE_USE_MOCKS)
    contract.ts             # TypeScript types (AnalysisResult, Finding, etc.)
    parts/                  # Components (dashboard, investigation, upload, shared)
    rooms/                  # Screens (Landing, Dashboard, Investigation, Report)
    echoes/                 # Mock fixtures (port_scan, brute_force, data_exfiltration, stellar_demo)
  docs/                     # This file, API_CONTRACT.md, BACKEND_GUIDE.md
  public/                   # Static assets
  README.md, CONTRIBUTING.md, SECURITY.md
```

**Backend repo** (to be created separately):
```
poltergeist-backend/        # FastAPI Python backend
  app/
    main.py                 # FastAPI app entrypoint
    routers/
      analyze.py            # /analyze/logs, /analyze/stellar
      demo.py               # /demo/{scenario}
    detectors/
      log_detectors.py      # Port scan, brute force, data exfil rules
      stellar_detectors.py  # Payment burst, dusting, fanout, round trip, large transfer
    utils/
      horizon.py            # Horizon API client
      csv_parser.py         # CSV → structured log entries
      json_parser.py        # JSON → structured log entries
  tests/
    test_detectors.py
    test_routers.py
  requirements.txt
  Dockerfile
  README.md
```

---

## Contract Interfaces (From poltergeist-contract)

**Note**: The smart contract is in a separate repo (`poltergeist-contract`). Backend does NOT interact with the contract — that's frontend-only (Freighter wallet signing).

The contract provides:
```rust
// Anchor a report hash on-chain (frontend calls this via Freighter)
fn anchor(env: Env, analyst: Address, hash: BytesN<32>, severity: u32, findings: u32, scenario: Symbol) -> Result<ReportRecord, AnchorError>

// Retrieve anchored report by hash (frontend calls this for verification)
fn get_report(env: Env, hash: BytesN<32>) -> Option<ReportRecord>

// Get analyst reputation count (frontend calls this for profile pages)
fn get_analyst_count(env: Env, analyst: Address) -> u32
```

Backend does NOT need to interact with the contract. Frontend handles all contract calls.

---

## Backend API Specification

### Base URL
- **Development**: `http://localhost:8000`
- **Production**: TBD (deployed separately, URL set in frontend `VITE_API_BASE_URL`)

### CORS
```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "https://poltergeist.vercel.app"],  # Update for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## Endpoints

### 1. POST `/analyze/logs`

**Purpose**: Analyze uploaded log file (CSV or JSON).

**Request**:
```typescript
Content-Type: multipart/form-data

file: File (CSV or JSON, max 10MB)
```

**CSV format** (expected columns):
```csv
timestamp,source_ip,destination_ip,port,protocol,bytes_transferred,status
2024-01-15T10:23:45Z,192.168.1.100,10.0.0.5,22,TCP,1024,failed
```

**JSON format** (expected structure):
```json
[
  {
    "timestamp": "2024-01-15T10:23:45Z",
    "source_ip": "192.168.1.100",
    "destination_ip": "10.0.0.5",
    "port": 22,
    "protocol": "TCP",
    "bytes_transferred": 1024,
    "status": "failed"
  }
]
```

**Response** (`200 OK`):
```typescript
{
  "summary": {
    "totalEvents": 450,
    "suspiciousEvents": 412,
    "timeRange": {
      "start": "2024-01-15T10:23:45Z",
      "end": "2024-01-15T14:30:12Z"
    },
    "affectedIps": 15,
    "severity": "high"  // "low" | "medium" | "high"
  },
  "findings": [
    {
      "id": "finding-1",
      "rule": "brute_force",
      "severity": "high",
      "confidence": 95,
      "timestamp": "2024-01-15T10:30:00Z",
      "narrative": "Detected 412 failed SSH login attempts from 192.168.1.100 to 10.0.0.5 over 3.5 hours. This pattern is consistent with automated brute-force attacks targeting SSH credentials.",
      "evidence": [
        {
          "timestamp": "2024-01-15T10:23:45Z",
          "source": "192.168.1.100",
          "destination": "10.0.0.5",
          "port": 22,
          "status": "failed"
        }
        // ... more evidence rows
      ]
    }
  ],
  "graph": {
    "nodes": [
      { "id": "192.168.1.100", "label": "192.168.1.100", "type": "source", "suspicious": true },
      { "id": "10.0.0.5", "label": "10.0.0.5", "type": "destination", "suspicious": false }
    ],
    "edges": [
      { "id": "edge-1", "source": "192.168.1.100", "target": "10.0.0.5", "count": 412, "suspicious": true }
    ]
  }
}
```

**Error responses**:
- `400 Bad Request`: Invalid file format, missing columns, file too large
  ```json
  { "detail": "CSV missing required column: timestamp" }
  ```
- `422 Unprocessable Entity`: File content cannot be parsed
  ```json
  { "detail": "Invalid timestamp format in row 15: expected ISO8601" }
  ```
- `500 Internal Server Error`: Detection engine failure
  ```json
  { "detail": "Internal server error" }
  ```

**Detection rules** (log analysis):
1. **port_scan**: ≥20 unique ports accessed from one source to one destination in <10 min
2. **brute_force**: ≥50 failed auth attempts (port 22/3389/21) from one source in <1 hour
3. **data_exfiltration**: ≥1GB transferred from internal IP to external IP in <1 hour

---

### 2. POST `/analyze/stellar`

**Purpose**: Analyze Stellar account via Horizon API.

**Request**:
```json
{
  "account": "GDEMOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
  "network": "testnet"  // "testnet" | "mainnet"
}
```

**Validation**:
- `account`: Must match regex `/^[GM][A-Z2-7]{55,68}$/` (Stellar address format)
- `network`: Must be `"testnet"` or `"mainnet"`

**Horizon query** (read-only, public data):
```python
import requests

HORIZON_URLS = {
    "testnet": "https://horizon-testnet.stellar.org",
    "mainnet": "https://horizon.stellar.org"
}

def fetch_operations(account: str, network: str) -> list:
    base_url = HORIZON_URLS[network]
    url = f"{base_url}/accounts/{account}/operations"
    params = {
        "limit": 200,          # 200 per page
        "order": "desc",       # newest first
        "include_failed": "true"
    }
    
    operations = []
    for page in range(5):  # Max 5 pages = 1,000 operations
        response = requests.get(url, params=params)
        if response.status_code != 200:
            break
        data = response.json()
        operations.extend(data["_embedded"]["records"])
        
        # Check for next page
        if "next" not in data["_links"]:
            break
        url = data["_links"]["next"]["href"]
    
    return operations
```

**Response** (`200 OK`):
```json
{
  "summary": {
    "totalEvents": 42,
    "suspiciousEvents": 25,
    "timeRange": {
      "start": "2024-01-10T08:00:00Z",
      "end": "2024-01-15T16:00:00Z"
    },
    "affectedIps": 9,       // "affectedIps" is kept for compatibility; represents account count
    "severity": "medium"
  },
  "findings": [
    {
      "id": "finding-1",
      "rule": "payment_burst",
      "severity": "medium",
      "confidence": 85,
      "timestamp": "2024-01-15T14:30:00Z",
      "narrative": "Detected 32 payments from GDEM...AAAA in a 5-minute window. This pattern is consistent with automated payment distribution or potential spam activity.",
      "evidence": [
        {
          "timestamp": "2024-01-15T14:25:12Z",
          "source": "GDEMOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
          "destination": "GDEMOBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB",
          "action": "payment",
          "asset": "XLM",
          "amount": "10.0000000",
          "txHash": "abc123...",
          "status": "success"
        }
        // ... more evidence rows (no "port" field for Stellar)
      ]
    }
  ],
  "graph": {
    "nodes": [
      { "id": "GDEM...AAAA", "label": "GDEM...AAAA", "type": "source", "suspicious": true },
      { "id": "GDEM...BBBB", "label": "GDEM...BBBB", "type": "destination", "suspicious": false }
    ],
    "edges": [
      { "id": "edge-1", "source": "GDEM...AAAA", "target": "GDEM...BBBB", "count": 5, "suspicious": true }
    ]
  },
  "source": {
    "kind": "stellar",
    "network": "testnet",
    "account": "GDEMOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "scannedOperations": 42,
    "truncated": false
  }
}
```

**Error responses**:
- `422 Unprocessable Entity`: Invalid account address
  ```json
  { "code": "INVALID_INPUT", "detail": "Invalid Stellar address format" }
  ```
- `404 Not Found`: Account does not exist on Horizon
  ```json
  { "code": "INVALID_INPUT", "detail": "Account not found on testnet" }
  ```
- `429 Too Many Requests`, `502 Bad Gateway`, `503 Service Unavailable`, `504 Gateway Timeout`: Horizon upstream error
  ```json
  { "code": "UPSTREAM", "detail": "Horizon API temporarily unavailable" }
  ```

**Detection rules** (Stellar-specific):
1. **payment_burst**: ≥30 payments in 5 minutes
2. **dusting**: ≥20 tiny payments (<1 XLM or <0.1 of asset) to unique recipients in 1 hour
3. **account_fanout**: ≥10 `create_account` operations in 1 hour
4. **round_trip**: ≥5 A→B→A payment cycles in 1 hour
5. **large_transfer**: Single payment >10× median payment amount for that account

**Narrative framing** (mandatory):
- Always use hedged language: "pattern consistent with...", "potentially unusual", "indicators suggest..."
- NEVER: "attacker confirmed", "malicious activity detected", "hack confirmed"
- Example: ✅ "This pattern is consistent with dusting attacks used for phishing." ❌ "Attacker is dusting accounts."

---

### 3. GET `/demo/{scenario}`

**Purpose**: Return canned mock fixtures (for demo mode).

**Parameters**:
- `scenario`: `"port_scan"` | `"brute_force"` | `"data_exfiltration"` | `"stellar_demo"`

**Response** (`200 OK`):
```json
// Same structure as /analyze/logs or /analyze/stellar responses
// Load from fixtures: app/echoes/{scenario}.json
```

**Error responses**:
- `404 Not Found`: Unknown scenario
  ```json
  { "detail": "Scenario 'unknown' not found" }
  ```

**Implementation**:
```python
import json
from pathlib import Path

FIXTURES_DIR = Path(__file__).parent.parent / "fixtures"

@app.get("/demo/{scenario}")
async def get_demo(scenario: str):
    fixture_path = FIXTURES_DIR / f"{scenario}.json"
    if not fixture_path.exists():
        raise HTTPException(status_code=404, detail=f"Scenario '{scenario}' not found")
    
    with open(fixture_path) as f:
        return json.load(f)
```

---

## Environment Variables

**Backend** (`poltergeist-backend/.env`):
```bash
# Server
PORT=8000
HOST=0.0.0.0

# Cors
CORS_ORIGINS=http://localhost:5173,https://poltergeist.vercel.app

# Horizon (Stellar)
HORIZON_TESTNET_URL=https://horizon-testnet.stellar.org
HORIZON_MAINNET_URL=https://horizon.stellar.org

# Rate limiting (optional)
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_WINDOW_SECONDS=60

# Logging
LOG_LEVEL=INFO
```

**Frontend** (`poltergeist-core/.env.local`):
```bash
# Backend integration
VITE_USE_MOCKS=false                     # Set to false to use live backend
VITE_API_BASE_URL=http://localhost:8000  # Backend URL

# Stellar network (for account analysis)
VITE_STELLAR_NETWORK=testnet
VITE_STELLAR_RPC_URL=https://soroban-testnet.stellar.org

# Poltergeist contract (for on-chain anchoring)
VITE_POLTERGEIST_CONTRACT_ID=CCCK...     # Deployed contract address (testnet)
```

---

## Horizon API Mapping (Stellar Operations)

**Relevant operation types**:
- `payment`: XLM or asset transfer
- `create_account`: New account creation
- `path_payment_strict_send` / `path_payment_strict_receive`: Path payments

**Operation structure** (Horizon response):
```json
{
  "id": "123456789",
  "type": "payment",
  "created_at": "2024-01-15T14:25:12Z",
  "transaction_hash": "abc123...",
  "source_account": "GDEM...AAAA",
  "to": "GDEM...BBBB",
  "asset_type": "native",  // or "credit_alphanum4", "credit_alphanum12"
  "asset_code": null,      // or "USDC"
  "asset_issuer": null,    // or issuer address
  "amount": "10.0000000"
}
```

**Evidence row mapping**:
```python
def operation_to_evidence(op: dict) -> dict:
    return {
        "timestamp": op["created_at"],
        "source": op["source_account"],
        "destination": op.get("to") or op.get("destination"),  # payment vs path_payment
        "action": op["type"],
        "asset": op.get("asset_code") or "XLM",
        "amount": op.get("amount"),
        "txHash": op["transaction_hash"],
        "status": "success" if op.get("transaction_successful", True) else "failed"
    }
```

**Horizon explorer links** (frontend uses these):
- **Testnet**: `https://stellar.expert/explorer/testnet/tx/{txHash}`
- **Mainnet**: `https://stellar.expert/explorer/public/tx/{txHash}`

---

## TypeScript Types (Frontend Contract)

**Located in**: `app/contract.ts`

```typescript
export type RuleId =
  | 'port_scan' | 'brute_force' | 'data_exfiltration'       // Log rules
  | 'payment_burst' | 'dusting' | 'account_fanout' | 'round_trip' | 'large_transfer';  // Stellar rules

export type Severity = 'low' | 'medium' | 'high';
export type ScenarioName = 'upload' | 'port_scan' | 'brute_force' | 'data_exfiltration' | 'stellar_account' | 'stellar_demo';

export interface TimeRange {
  start: string;  // ISO8601
  end: string;
}

export interface Summary {
  totalEvents: number;
  suspiciousEvents: number;
  timeRange: TimeRange;
  affectedIps: number;  // For Stellar, represents account count
  severity: Severity;
}

export interface EvidenceRow {
  timestamp: string;
  source: string;
  destination: string;
  port?: number;          // Optional: only for log analysis
  status: string;
  action?: string;        // Optional: for Stellar (payment, create_account, etc.)
  asset?: string;         // Optional: for Stellar (XLM, USDC, etc.)
  amount?: string;        // Optional: for Stellar (amount transferred)
  txHash?: string;        // Optional: for Stellar (transaction hash)
}

export interface Finding {
  id: string;
  rule: RuleId;
  severity: Severity;
  confidence: number;     // 0-100
  timestamp: string;
  narrative: string;
  evidence: EvidenceRow[];
}

export interface GraphNode {
  id: string;
  label: string;
  type: 'source' | 'destination';
  suspicious: boolean;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  count: number;
  suspicious: boolean;
}

export interface Graph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface AnalysisSource {
  kind: 'stellar';
  network: 'testnet' | 'mainnet';
  account: string;
  scannedOperations: number;
  truncated: boolean;
}

export interface AnalysisResult {
  summary: Summary;
  findings: Finding[];
  graph: Graph;
  source?: AnalysisSource;  // Only present for Stellar analysis
}

export type ApiErrorCode = 'INVALID_INPUT' | 'UPSTREAM';

export interface ApiError {
  code?: ApiErrorCode;
  detail: string;
}
```

---

## Git Workflow — Non-Negotiable

- Never `git add .` after the initial scaffold commit. Stage specific files only.
- One commit per logical unit.
- Push immediately after every commit.
- Conventional commit format: `type(scope): description`

---

## Numbered Build Sequence (Backend)

```
1. chore(backend): scaffold FastAPI app + requirements.txt + Dockerfile
2. feat(routers): add /demo/{scenario} endpoint — load fixtures from JSON
3. feat(detectors): implement log detection rules (port_scan, brute_force, data_exfil)
4. feat(routers): add /analyze/logs endpoint — CSV/JSON parsing + detection
5. feat(detectors): implement Stellar detection rules (payment_burst, dusting, fanout, round_trip, large_transfer)
6. feat(routers): add /analyze/stellar endpoint — Horizon integration + detection
7. test(detectors): add unit tests for all detection rules
8. test(routers): add integration tests for all endpoints
9. ci: add GitHub Actions workflow — pytest + black + mypy
10. docs: add README with setup, deployment, and API reference
```

---

## Coding Standards (Backend — Python/FastAPI)

- **Type hints**: Use type hints for all function signatures
- **Pydantic models**: Define request/response models for all endpoints
- **Error handling**: Catch Horizon API errors, return appropriate HTTP status codes
- **Logging**: Use `logging` module, log all Horizon requests and detection results
- **Input validation**: Validate all user inputs (file size, address format, network)
- **Rate limiting**: Implement per-IP rate limiting on all public endpoints
- **CORS**: Configure strict CORS policies (no `*` wildcards in production)
- **Testing**: 100% coverage for detection rules, ≥80% for routers

---

## Coding Standards (Frontend — TypeScript)

- **Strict mode**: No `any` types (except in test mocks where explicitly needed)
- **Type imports**: Use `import type` for type-only imports
- **Naming**:
  - Components: `PascalCase`
  - Functions/variables: `camelCase`
  - Constants: `SCREAMING_SNAKE_CASE`

---

## Deployment Strategy

### Frontend (Vercel)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod

# Set environment variables in Vercel dashboard
VITE_USE_MOCKS=false
VITE_API_BASE_URL=https://poltergeist-backend.onrender.com  # Backend URL
VITE_STELLAR_NETWORK=testnet
VITE_STELLAR_RPC_URL=https://soroban-testnet.stellar.org
VITE_POLTERGEIST_CONTRACT_ID=CCCK...
```

### Backend (Render / Railway / Fly.io)
```bash
# Example: Render
# 1. Connect GitHub repo
# 2. Set build command: pip install -r requirements.txt
# 3. Set start command: uvicorn app.main:app --host 0.0.0.0 --port $PORT
# 4. Set environment variables in Render dashboard
```

**Service topology**:
```
User → Frontend (Vercel) → Backend (Render) → Horizon API (Stellar)
                         ↘ Soroban RPC (contract calls, Freighter-signed)
```

---

## Success Criteria

**Backend is deployment-ready when**:
- [ ] All 3 endpoints functional (`/analyze/logs`, `/analyze/stellar`, `/demo/{scenario}`)
- [ ] All 8 detection rules implemented and tested
- [ ] Horizon integration tested on testnet and mainnet
- [ ] Error handling covers all edge cases (invalid input, Horizon downtime)
- [ ] Rate limiting prevents abuse
- [ ] CORS configured for production frontend
- [ ] Tests pass (≥80% coverage)
- [ ] Deployed and accessible from frontend

---

## Questions?

Refer to `docs/API_CONTRACT.md` and `docs/BACKEND_GUIDE.md` in this repo. If a detail is unspecified, make an opinionated decision (document it in a code comment) and proceed. Do not ask clarifying questions unless a critical blocker prevents implementation.

---

**Version**: v0.1.0 (Initial release)
