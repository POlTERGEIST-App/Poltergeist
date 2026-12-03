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
