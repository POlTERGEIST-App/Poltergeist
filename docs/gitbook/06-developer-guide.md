# Developer Guide

Build with Poltergeist, integrate with the detection engine, and contribute to the project.

---

## Project Architecture

```
User → Poltergeist Frontend (React/Vercel)
         ↓
     Mock Mode or Backend (FastAPI)
         ↓
     Detection Rules (Log & Stellar)
         ↓
     Results (AnalysisResult JSON)
```

---

## Local Setup

### Prerequisites

- **Node.js** 18+, **npm** 9+
- **Git**
- (Optional) **stellar-cli** 28+ for contract work
- (Optional) **Python** 3.11+ for backend development

### Clone & Install

```bash
git clone https://github.com/Poltergeist-Team/poltergeist.git
cd poltergeist
npm install
```

### Environment Variables

Create `.env.local`:

```bash
# Mock mode (default): Uses local fixtures, no backend needed
VITE_USE_MOCKS=true

# Live backend mode: Set to false and configure API URL
# VITE_USE_MOCKS=false
# VITE_API_BASE_URL=http://localhost:8000

# Stellar network configuration
VITE_STELLAR_NETWORK=testnet
VITE_STELLAR_RPC_URL=https://soroban-testnet.stellar.org

# Poltergeist contract (deployed on testnet)
VITE_POLTERGEIST_CONTRACT_ID=CA4KQZEIMYEUXLSA25C27KX7ROVZKK5BSWXY6UYFJ7KQOFQKBC7MBK6R
```

### Run Dev Server

```bash
npm run dev
```

App runs at **http://localhost:5173**

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 18, TypeScript (strict), Vite |
| **Styling** | Tailwind CSS v3.4 |
| **Visualization** | React Flow, Recharts |
| **State** | React Context (AnalysisProvider) |
| **Router** | React Router |
| **Testing** | Vitest, React Testing Library |
| **Backend** | FastAPI (Python) — separate repo |
| **Smart Contract** | Soroban (Rust) — separate repo |

---

## Project Structure

```
poltergeist/
  app/
    bridge/           # Data access layer (client.ts)
    contract.ts       # TypeScript types
    echoes/           # Mock fixtures
    hooks/            # React hooks
    parts/            # UI components
      dashboard/      # KPI, findings list
      investigation/  # Graph, replay, details
      upload/         # Upload, demo cards
      shared/         # Reusable components
    rooms/            # Page screens
      Landing.tsx
      Dashboard.tsx
      Investigation.tsx
      Report.tsx
    session/          # Global state (AnalysisProvider)
    styles/           # CSS, design tokens
  docs/
    gitbook/          # Documentation
    API_CONTRACT.md   # API spec
    BACKEND_GUIDE.md  # Backend setup
  tests/              # Component tests
  public/             # Static assets
```

---

## Running Tests

```bash
npm test                  # Run all tests
npm run test:watch       # Watch mode
npm run test:coverage    # Coverage report
npm run type-check       # TypeScript validation
```

**Current coverage**: 142 tests passing

---

## TypeScript Contract Types

Located in `app/contract.ts`:

```typescript
export interface AnalysisResult {
  summary: Summary;
  findings: Finding[];
  graph: Graph;
  source?: AnalysisSource;  // Only for Stellar queries
}

export interface Finding {
  id: string;
  rule: RuleId;
  severity: Severity;
  confidence: number;
  timestamp: string;
  narrative: string;
  evidence: EvidenceRow[];
}

export interface EvidenceRow {
  timestamp: string;
  source: string;           // IP or Stellar address
  destination: string;      // IP or Stellar address
  port?: number;            // Log-only
  status: string;           // success or failed
  action?: string;          // Stellar-only (payment, create_account)
  asset?: string;           // Stellar-only (XLM, USDC)
  amount?: string;          // Stellar-only
  txHash?: string;          // Stellar-only
}
```

---

## Data Layer: `app/bridge/client.ts`

The data access layer handles mock vs. backend mode:

```typescript
export async function analyzeLogs(file: File, signal?: AbortSignal): Promise<AnalysisResult> {
  if (import.meta.env.VITE_USE_MOCKS) {
    // Mock mode: return fixture after delay
    return mockAnalyzeLogs(file);
  } else {
    // Backend mode: POST to /analyze/logs
    return analyzeLogsBackend(file, signal);
  }
}

export async function analyzeStellarAccount(
  account: string,
  network: 'testnet' | 'mainnet',
  signal?: AbortSignal
): Promise<AnalysisResult> {
  if (import.meta.env.VITE_USE_MOCKS) {
    // Mock mode: return stellar_demo fixture
    return mockAnalyzeStellarAccount(account, network);
  } else {
    // Backend mode: POST to /analyze/stellar
    return analyzeStellarAccountBackend(account, network, signal);
  }
}
```

**Toggle between mock and backend** by changing `VITE_USE_MOCKS` in `.env.local`.

---

## Global State: AnalysisProvider

Located in `app/session/AnalysisProvider.tsx`:

```typescript
interface AnalysisContextType {
  result: AnalysisResult | null;
  selectedFindingId: string | null;
  replayTime: number | null;
  isLoading: boolean;
  error: string | null;
  
  actions: {
    runFile: (file: File) => Promise<void>;
    runDemo: (scenario: ScenarioName) => Promise<void>;
    runStellar: (account: string, network: 'testnet' | 'mainnet') => Promise<void>;
    selectFinding: (findingId: string | null) => void;
    setReplayTime: (time: number | null) => void;
    reset: () => void;
  };
}
```

**Usage in components**:

```typescript
const { result, selectedFindingId, actions } = useAnalysis();

const handleRunDemo = async () => {
  await actions.runDemo('port_scan');
};
```

---

## Component Patterns

### Smart vs. Dumb Components

**Smart components** (use context, hooks):
- `app/rooms/*.tsx` — Page-level screens
- `app/parts/investigation/GhostGraph.tsx` — Complex logic

**Dumb components** (pure, props-based):
- `app/parts/shared/SeverityBadge.tsx` — Badge UI
- `app/parts/shared/LabelMono.tsx` — Mono label

### Design Tokens

Never use raw hex colors. Use CSS variables:

```tsx
// ❌ Wrong
<div className="text-[#FF9F6B]">...</div>

// ✅ Correct
<div className="text-[var(--accent)]">...</div>
```

**Available tokens** (in `app/styles/globals.css`):
- `--bg` = Background
- `--text` = Primary text
- `--text-dim` = Dimmer text
- `--accent` = Orange accent (suspicious items)
- `--glass` = Glassmorphism background

---

## Adding a Detection Rule

To add a new detection rule (e.g., "rapid_trustline_changes"):

1. **Update types** (`app/contract.ts`):
   ```typescript
   export type RuleId = '...' | 'rapid_trustline_changes';
   ```

2. **Mock fixture** (`app/echoes/{scenario}.json`):
   ```json
   {
     "findings": [
       {
         "rule": "rapid_trustline_changes",
         "severity": "medium",
         ...
       }
     ]
   }
   ```

3. **Backend endpoint** (`/analyze/stellar` or `/analyze/logs`):
   - Implement detection logic
   - Return finding with rule, severity, narrative, evidence

4. **Test** (`app/bridge/guards.test.ts`):
   ```typescript
   it('parses rapid_trustline_changes findings', () => {
     const result = parseAnalysisResult(mockResult);
     const finding = result.findings.find(f => f.rule === 'rapid_trustline_changes');
     expect(finding.severity).toBe('medium');
   });
   ```

---

## Backend Integration

### Mock Mode (Default)

No backend required. Run offline:

```bash
npm run dev
```

Fixtures load from `app/echoes/`:
- `port_scan.json`
- `brute_force.json`
- `data_exfiltration.json`
- `stellar_demo.json`

### Live Backend Mode

Point to FastAPI server:

```bash
# .env.local
VITE_USE_MOCKS=false
VITE_API_BASE_URL=http://localhost:8000
```

Backend endpoints required:
- `POST /analyze/logs` — Analyze uploaded CSV/JSON
- `POST /analyze/stellar` — Query Stellar account
- `GET /demo/{scenario}` — Return fixture

See `docs/POLTERGEIST_CORE_BACKEND_INTEGRATION.md` for spec.

---

## Smart Contract Integration

### Calling the Contract (Frontend)

The "Anchor Report" button calls the Soroban contract via Freighter:

```typescript
import { Address, nativeToScVal } from '@stellar/stellar-sdk';

async function anchorReport(reportHash: string) {
  const userAddress = await freighter.getAddress();
  
  const hash = Buffer.from(reportHash, 'hex');
  
  const result = await invokeContract(
    contractId,
    'anchor',
    [
      new Address(userAddress).toScVal(),
      nativeToScVal(hash, 'bytes32'),
      nativeToScVal(3, 'u32'),  // severity
      nativeToScVal(42, 'u32'), // findings count
      nativeToScVal('port_scan', 'symbol'),
    ]
  );
  
  return result.transactionHash;
}
```

### Reading from Contract

Verify an anchored report:

```typescript
async function getReport(reportHash: string) {
  const result = await readContract(
    contractId,
    'get_report',
    [nativeToScVal(Buffer.from(reportHash, 'hex'), 'bytes32')]
  );
  
  return result;  // ReportRecord
}
```

Contract ID: `CA4KQZEIMYEUXLSA25C27KX7ROVZKK5BSWXY6UYFJ7KQOFQKBC7MBK6R` (testnet)

---

## Contributing

### Getting Started

1. Read [CONTRIBUTING.md](https://github.com/Poltergeist-Team/poltergeist/blob/main/CONTRIBUTING.md)
2. Fork repo → Create branch → Make changes → Open PR
3. All PRs require passing tests + maintainer approval

### Code Standards

- **TypeScript strict mode** — No `any` types
- **Components**: Small, typed, design-token-aware
- **Tests**: 100% coverage for utils, ≥80% for components
- **Commits**: Conventional format (`feat(scope): description`)

### Drips Wave Contributors

Earn rewards for merged PRs:

1. Browse [open issues](https://github.com/Poltergeist-Team/poltergeist/issues?q=is%3Aopen+label%3Adrips-wave)
2. Apply through Drips Wave platform
3. Wait for assignment
4. Work on issue → Open PR → Earn rewards

---

## Debugging

### Browser DevTools

```javascript
// In console:
// Check current analysis result
window.__POLTERGEIST_DEBUG__ = true;
localStorage.setItem('DEBUG', 'poltergeist:*');
```

### React DevTools

Install [React DevTools browser extension](https://react-devtools-tutorial.vercel.app/)

### Network Tab

Check API calls to backend:

```
POST /analyze/logs → 200 OK
POST /analyze/stellar → 200 OK
GET /demo/port_scan → 200 OK
```

---

## Performance Tips

- **Lazy load graph** (React.lazy) — Don't bundle React Flow on every page
- **Memoize components** (React.memo) — Prevent unnecessary re-renders
- **Virtual lists** — For large findings lists (1000+ items)
- **Code split** — Separate bundle for visualization heavy pages

---

## Resources

- **Stellar Docs**: https://developers.stellar.org
- **Soroban**: https://soroban.stellar.org
- **Horizon API**: https://developers.stellar.org/api/introduction
- **React Flow**: https://reactflow.dev
- **Tailwind CSS**: https://tailwindcss.com

---

## Support

- **GitHub Issues**: [poltergeist/issues](https://github.com/Poltergeist-Team/poltergeist/issues)
- **GitHub Discussions**: [poltergeist/discussions](https://github.com/Poltergeist-Team/poltergeist/discussions)
- **Maintainer**: [@k-deejah](https://github.com/k-deejah) (Telegram: @kdeejah)

---

## Next Steps

👉 [Contract Reference →](03-contract-reference.md)  
👉 [Contributing →](07-contributing.md)
