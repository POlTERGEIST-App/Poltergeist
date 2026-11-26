---
inclusion: always
---
# Tech and conventions
React 18 + TypeScript (strict, no `any`) + Vite, Tailwind CSS v3.4 (tailwind.config.ts), React Router, Recharts, React Flow (@xyflow/react), Framer Motion, lucide-react. Self-hosted fonts via @fontsource packages (instrument-serif, geist variable, geist-mono variable). No UI kit.
- Folder layout: src/{api,components/{layout,shared,upload,dashboard,investigation,report},hooks,mocks,pages,styles,types.ts}
- Components are small, typed, and use design tokens, never raw hex values in components.
- No data inside components. Everything comes from src/api/client.ts.
- Global state in one React context (AnalysisProvider): current analysis result, selected finding id, replay time.
- Heavy visual scenes (the particle hero) are isolated, lazy-loaded components so the rest of the app never depends on them.
- Never use localStorage for core flow.
- Safety: this app never performs network scanning; it only visualises uploaded or mock data.
