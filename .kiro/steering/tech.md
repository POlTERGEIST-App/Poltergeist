---
inclusion: always
---

# Tech and conventions

React 18 + TypeScript (strict, no `any`) + Vite, Tailwind CSS v3.4 (tailwind.config.ts), React Router, Recharts, React Flow (@xyflow/react), Framer Motion, lucide-react. Self-hosted fonts via @fontsource packages (instrument-serif, geist, geist-mono variable weights). No UI kit.

- Folder layout: app/{bridge,echoes,hooks,parts/{frame,shared,upload,dashboard,investigation,report},rooms,session,styles,contract.ts}
- Components are small, typed, and use design tokens, never raw hex values in components.
- **Backend integration:** app/bridge/client.ts is the data access layer. It reads VITE_USE_MOCKS (true for local dev with fixtures, false for backend). Set VITE_API_BASE_URL to point backend at the FastAPI server when ready.
- Global state in one React context (AnalysisProvider): current analysis result, selected finding id, replay time.
- Heavy visual scenes (the particle hero) are isolated, lazy-loaded components so the rest of the app never depends on them.
- Never use localStorage for core flow.
- Safety: this app never performs network scanning; it only visualises uploaded or mock data.
- Path alias: @/ maps to app/ in tsconfig, vite, and vitest configs. Use @/ for imports that climb out of their folder.

## Assets

- **Imported images and icons:** Live in app/assets/ (images/, icons/, textures/ subfolders); imported into components and bundled.
- **Videos:** Live in public/media/ and referenced by URL only (never imported), served as-is without bundling.
- **Formats:** Prefer WebP/AVIF for photos, SVG for line art; PNG only when transparency or quality demands it.
- **Size limits:** Keep any single image ≤300KB, any video ≤5MB (short loops, H.264 MP4 + WebM if possible). Every video must have a poster frame.
- **Components:** Always use `ImageAsset` / `VideoAsset` from @/parts/shared/Media.tsx; never raw `<img>` or `<video>` in screens.
- **Credits:** Every non-original asset gets a row in app/assets/CREDITS.md (file, source, licence, modified?).
- **Source files:** Exclude raw/unoptimised sources (.psd, .ai, raw/) from git via .gitignore.
