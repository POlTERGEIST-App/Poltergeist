# POLTERGEIST

Find the ghost in your network. A browser-based network log analysis and visualization tool.

![POLTERGEIST Landing Hero](./app/assets/images/poltergeist-logo.png)

## Development

```bash
npm install
npm run dev
```

The app runs on http://localhost:5173

### Environment variables

Create a `.env.local` file (copy from `.env.example`) to configure:

- `VITE_USE_MOCKS=true` (default): Uses local mock fixtures. Set to `false` to connect to the backend.
- `VITE_API_BASE_URL`: Backend API URL (e.g., `http://localhost:8000`). Only used when `VITE_USE_MOCKS=false`.

The backend is maintained separately by another team member. Frontend will switch to live backend by toggling these variables.

## Credits

Built with [React Flow](https://reactflow.dev) (@xyflow/react) for interactive network graph visualization.

## Folder guide

| Folder             | Purpose                                                                                  |
| ------------------ | ---------------------------------------------------------------------------------------- |
| `app/bridge/`      | Data access layer; `client.ts` handles API calls, will be replaced when backend is ready |
| `app/echoes/`      | Mock fixtures and test data                                                              |
| `app/rooms/`       | Page components: Landing, Dashboard, Investigation, Report                               |
| `app/parts/`       | UI components (frame, shared, upload, dashboard, investigation, report)                  |
| `app/parts/frame/` | App shell, top bar, grain overlay                                                        |
| `app/session/`     | Global state (AnalysisProvider, context)                                                 |
| `app/styles/`      | Design tokens, global CSS                                                                |
| `app/hooks/`       | React hooks library                                                                      |

## How Kiro was used

## How Kiro was used

### PART 0.5: Asset folder structure

- **Asset folders:** Created app/assets/{images,icons,textures} for imports, public/media for videos
- **TypeScript typings:** Added app/assets.d.ts for PNG/JPG/WebP/SVG/MP4/WebM imports, @/assets alias in tsconfig and vite
- **Media components:** Built ImageAsset and VideoAsset in @/parts/shared/Media.tsx with accessibility, lazy loading, poster frames, reduced-motion support
- **Asset checker:** Created npm run check:assets script validating size limits (300KB images, 5MB videos) and credit documentation
- **Credits system:** Added app/assets/CREDITS.md table for tracking all non-original assets (source, licence, modification status)
- **Steering update:** Documented asset guidelines in .kiro/steering/tech.md

### STEP 1: Scaffolding & configuration

- **Steering files:** Defined product vision, design system (Spectral Editorial), and tech stack with folder layout and naming conventions
- **Font setup:** Installed @fontsource-variable packages (geist, geist-mono, instrument-serif) and configured in tailwind.config.ts
- **Tailwind configuration:** Design tokens exposed as CSS variables and reusable utilities (.label-mono, .hairline, .glass)
- **Component architecture:** Scaffolded with @/ path alias for clean imports
- **Folder structure:** Refactored with meaningful names (bridge, echoes, rooms, parts/frame, session) to reflect the data layer, fixtures, pages, and state

### STEP 2: Data layer & state management

- **Contract:** Built complete TypeScript types (AnalysisResult, Finding, GraphNode, etc.) with strict `no-any` mode
- **Validation:** Wrote guards.ts with parseAnalysisResult and ISO8601 timestamp validation
- **Client:** Implemented app/bridge/client.ts with mock mode (2.6s artificial delay) + real mode (POST /analyze, GET /demo/{name})
- **State management:** Built AnalysisProvider context with actions (runFile, runDemo, reset, retry, selectFinding, setReplayTime)
- **Mock fixtures:** Created three realistic scenarios (port_scan, brute_force, data_exfiltration) each ~25KB with realistic attack signatures
- **Tests:** Wrote Vitest tests for guards and client validation; all 10 tests pass

### STEP 3: Landing, upload, summoning UI

- **Shared components:** Built reusable UI atoms (SeverityBadge, EmptyState, ErrorCard, SchemaDrawer, Annotation, LabelMono)
- **Landing page:** Complete hero (HeroPoster 2D canvas stipple ghost), upload strip, 6 info sections, footer with design tokens
- **Upload flow:** Dropzone component with file validation (.csv/.json only, ≤10MB), drag-over glow, keyboard navigation, Remove button, 2 variants
- **Demo cards:** DemoScenarioCard triggers runDemo() with optional pre-load effect
- **Summoning overlay:** SummoningOverlay shows ≥2.5s loading state with animated ring, status text, error handling
- **useSummoning hook:** Manages 2.5s minimum display, ring expand on success (500ms animation), immediate dismiss on error, navigates to /dashboard on success
- **Room placeholders:** Investigation and Report rooms show EmptyState when no result, full-featured when result loaded
- **Accessibility:** Keyboard navigation (Tab, Enter, Space), aria-labels, focus rings, role attributes
- **Respects motion:** prefers-reduced-motion disables animations, grain overlay, typewriter effects
- **Build:** TypeScript strict mode passes, zero `any` types, build produces 214KB (gzipped 65KB)
- **Tests:** 10/10 core tests pass (guards + client validation)


## Stellar account analysis

POLTERGEIST can analyse a Stellar account directly (no file upload). The frontend shows a Stellar input card on the landing page and a stellar_demo scenario. The backend (maintained separately) reads Horizon public data, never touches keys, and applies 5 Stellar-specific rules.

### Stellar features (frontend)

- **StellarAccountInput:** accepts G… addresses (56 chars), testnet/mainnet toggle, inline validation with `isStellarAddress`
- **stellar_demo fixture:** 9 synthetic accounts (`GDEMOAAA…` through `GDEMOIII…`, all valid base32), 42 operations, 3 findings (dusting/payment_burst/round_trip)
- **UI adaptations:** evidence tables switch columns by `source.kind` (TIME|FROM|TO|ACTION|AMOUNT|STATUS vs TIME|SOURCE|DESTINATION|PORT|STATUS), txHash→Horizon explorer links, ACCOUNTS vs IPS headers, address shortening (GDEM…AAAA) with copy button
- **Contract extensions:** `RuleId` += stellar rules (payment_burst, dusting, account_fanout, round_trip, large_transfer); `EvidenceRow.port` optional, new optional `action`/`asset`/`amount`/`txHash`; `AnalysisResult.source` (kind, network, account, scannedOperations, truncated); new `ApiErrorCode` (INVALID_INPUT, UPSTREAM)
- **Footnote:** "Findings are indicators, not confirmed wrongdoing. On-chain activity is public data."

### Backend endpoints (for backend maintainer)

- **POST /analyze/stellar** `{"account": "G…", "network": "testnet" | "mainnet"}` → `AnalysisResult` with `source.kind: "stellar"`
- **GET /demo/stellar_demo** → returns the canned stellar_demo fixture
- Read-only Horizon scan (`/accounts/{id}/operations`), 5 pages max (1,000 operations), newest first, `include_failed=true`
- Error mapping: 422/404 → INVALID_INPUT (show server `detail`), 429/502/503/504 → UPSTREAM (retry button)
- Rules: payment_burst (≥30 in 5 min), dusting (≥20 recipients in 1 h), account_fanout (≥10 create_account in 1 h), round_trip (≥5 in 1 h), large_transfer (>10× median). Thresholds tunable; narratives stay hedged ("pattern consistent with…", never "attacker").
- See `docs/API_CONTRACT.md` and `docs/BACKEND_GUIDE.md` for full Horizon mapping, evidence row structure, and error handling.

### Stellar angle vs existing tools

A read-only service already exists that screens Stellar accounts via Horizon and Soroban contract events. Our angle is the **investigation experience** (timeline replay, graph, plain-language story, printable report), not a risk score. We do not copy its rules. This work also sets the foundation for a later `stellar-trace` repo, since the fetch and normalize logic can be extracted.
