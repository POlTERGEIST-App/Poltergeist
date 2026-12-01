# Implementation Plan: Build the Dashboard Room

## Investigation Summary

**Current State:**
- `app/rooms/Dashboard.tsx` exists as a 569-byte stub showing only scenario name + file name
- App.tsx correctly routes /dashboard to Dashboard component (wrapped in AppShell)
- AnalysisProvider context provides all needed data: result, status, findingsBySeverity, selectedFindingId, selectFinding, etc.
- Three mock scenarios exist with realistic data: port_scan, brute_force, data_exfiltration (app/echoes/*.json)
- Shared components exist: SeverityBadge, EmptyState, LabelMono, ErrorCard
- Design tokens are properly configured in tokens.css and tailwind.config.ts (CSS variables for colors, fonts)
- Build/test infrastructure working: npm run build, npm run lint, npm test all pass

**Root Cause of Previous Failure:**
The Dashboard room was never implemented—it's just a stub. The investigation, landing, and report rooms were also stubs at first (confirmed in git history). The user's reports of "no changes" were accurate: the stub Dashboard had not been replaced with the full implementation.

**Key Design Decisions:**
1. **Layout pattern:** Mirror Landing's Container approach (max-w-7xl, px-6) with py-10 section spacing and hairline dividers instead of cards
2. **Data source:** All data comes from useAnalysis() context—never import fixtures directly
3. **Severity ring:** Build from ~60 small dots arranged in a circle, split proportionally by severity (high/medium/low)
4. **Activity chart:** Recharts line/area chart with CSS variable colors, SVG pattern fill for flagged series, custom tooltip
5. **Finding rows:** Expandable with animated height, separate buttons for expand/collapse and "Open →" (no nested interactive elements)
6. **Responsive:** Grid layouts that stack on mobile, findings rows collapse to 2-line format below 768px
7. **Accessibility:** Full keyboard navigation, aria-labels, aria-pressed on filters, aria-expanded on row toggles, visible focus rings
8. **Motion:** Respect prefers-reduced-motion: disable animations and show static final states
9. **No `any` types:** All components TypeScript strict mode

**Files to Create:**
- app/hooks/useCountUp.ts — count-up animation hook
- app/parts/dashboard/ruleLabels.ts — RULE_LABELS mapping
- app/parts/dashboard/ScenarioStrip.tsx — scenario info + investigate button
- app/parts/dashboard/KpiRow.tsx — KPI cards with count-up animation
- app/parts/dashboard/SeverityRing.tsx — dots arranged in circle, proportionally split
- app/parts/dashboard/ActivityChart.tsx — Recharts chart with custom styling
- app/parts/dashboard/FindingsList.tsx — findings header, filters, expandable rows
- app/parts/dashboard/StippleEdge.tsx — reuse HeroPoster drawing logic, dim terrain at bottom
- app/rooms/Dashboard.tsx — replace stub with full implementation
- Tests: app/parts/dashboard/*.test.tsx, app/hooks/useCountUp.test.ts

**File Structure:**
```
app/
├── hooks/
│   └── useCountUp.ts (new)
├── parts/
│   └── dashboard/ (new folder)
│       ├── ScenarioStrip.tsx
│       ├── KpiRow.tsx
│       ├── SeverityRing.tsx
│       ├── ActivityChart.tsx
│       ├── FindingsList.tsx
│       ├── StippleEdge.tsx
│       ├── ruleLabels.ts
│       ├── SeverityRing.test.tsx
│       ├── ActivityChart.test.tsx
│       └── FindingsList.test.tsx
└── rooms/
    └── Dashboard.tsx (replace stub)
```

---

# Implementation Steps

- [ ] 1. Create useCountUp hook in app/hooks/useCountUp.ts
      Implement count-up animation from 0 to target over 900ms with custom easing, respecting prefers-reduced-motion.
      Exports: `useCountUp(target: number, options?: { duration: number, respectedReducedMotion: boolean }): number`
      Files: app/hooks/useCountUp.ts, app/hooks/useCountUp.test.ts
      Verify: `npm test -- app/hooks/useCountUp.test.ts` — animation counts correctly, reduced-motion shows final value immediately

- [ ] 2. Create ruleLabels.ts mapping in app/parts/dashboard/ruleLabels.ts
      Define RULE_LABELS constant mapping RuleId → human-readable string.
      Mapping: port_scan → "Possible port scan", brute_force → "Brute-force login attempts", data_exfiltration → "Large outbound transfer", connection_burst → "Connection burst", unusual_hour → "Unusual-hour activity"
      Files: app/parts/dashboard/ruleLabels.ts
      Verify: Import in a test and confirm all 5 labels are present and correct

- [ ] 3. Create StippleEdge component in app/parts/dashboard/StippleEdge.tsx
      Extract the stipple/noise drawing code from HeroPoster, render at bottom of viewport, opacity ≤6%, no animation, pointer-events none, hidden in print.
      Reusable component: `<StippleEdge />` renders a fixed-position or absolutely-positioned canvas-based terrain effect.
      Files: app/parts/dashboard/StippleEdge.tsx
      Verify: Visual inspection in dashboard (component renders without breaking layout); `npm run lint` passes

- [ ] 4. Create SeverityRing component in app/parts/dashboard/SeverityRing.tsx
      Build ~60 small circles arranged in a ring, split proportionally by high/medium/low counts.
      Props: `high: number, medium: number, low: number, total: number`
      Render: Center label showing total (large Instrument Serif numeral), legend beside showing SeverityBadge + count for each level.
      Accessibility: aria-label describing "X high, Y medium, Z low findings"
      Files: app/parts/dashboard/SeverityRing.tsx, app/parts/dashboard/SeverityRing.test.tsx
      Verify: `npm test -- app/parts/dashboard/SeverityRing.test.tsx` — ring renders, proportions are correct, aria-label present

- [ ] 5. Create ActivityChart component in app/parts/dashboard/ActivityChart.tsx
      Build Recharts line/area chart from activity buckets.
      Features: 
      - Two series: "normal" (warm grey, solid line) and "flagged" (orange, dotted pattern fill via SVG <pattern>)
      - X-axis: mono 10px labels, max 6 ticks
      - Y-axis: hidden except 2 ticks
      - Custom tooltip (hairline frame, mono styling)
      - Thin shaded band marks time range of currently selected finding (use context)
      - Use CSS variables for all colors: `style={{stroke: 'var(--accent)'}}`
      - Responsive: min-height 260px (200px mobile)
      Accessibility: Below chart a visually hidden <table> with same data buckets; wrap in role="img" with aria-label summarizing peak
      Props: `data: ActivityBucket[], selectedTimeRange?: [number, number]` (timestamps)
      Files: app/parts/dashboard/ActivityChart.tsx, app/parts/dashboard/ActivityChart.test.tsx
      Verify: `npm test -- app/parts/dashboard/ActivityChart.test.tsx` — chart renders, tooltip appears, visually hidden table present with aria-label

- [ ] 6. Create ScenarioStrip component in app/parts/dashboard/ScenarioStrip.tsx
      Single-line strip showing: "SCENARIO" label (mono 11px) + scenario name (uppercase, with asterisk) + event count/time range (--text-dim) + "Investigate →" button on right.
      For uploads, show fileName instead of scenario name.
      "Investigate →" button: selects highest-severity finding if none selected, then navigates to /investigate.
      Props: `scenario: string, fileName?: string, totalEvents: number, startTime: string, endTime: string, onInvestigate: () => void`
      Uses Container (max-w-7xl) for horizontal alignment with the rest of dashboard.
      Files: app/parts/dashboard/ScenarioStrip.tsx
      Verify: `npm run lint` passes; button click handler exists and is called

- [ ] 7. Create KpiRow component in app/parts/dashboard/KpiRow.tsx
      Four equal-width columns with vertical hairline dividers: EVENTS, FLAGGED EVENTS*, HIGH SEVERITY*, IPS INVOLVED*.
      Each column: large serif number (clamp(48px, 6vw, 72px), tabular-nums) + mono 11px label beneath.
      Numbers animate from 0 to target on first mount (900ms, easing cubic-bezier(.2,.7,.1,1)), respecting prefers-reduced-motion.
      Mobile: 2x2 grid layout.
      Uses useCountUp hook for animations.
      Props: `events: number, flaggedEvents: number, highSeverity: number, uniqueIps: number`
      Files: app/parts/dashboard/KpiRow.tsx, app/parts/dashboard/KpiRow.test.tsx
      Verify: `npm test -- app/parts/dashboard/KpiRow.test.tsx` — numbers render, animate on mount, final values correct, reduced-motion shows static values

- [ ] 8. Create FindingsList component in app/parts/dashboard/FindingsList.tsx
      Header row: "003 / FINDINGS*" on left, filter buttons on right: ALL / HIGH / MED / LOW (real toggle buttons with aria-pressed).
      Filter state: local useState, updates visible findings list (use findingsBySeverity from context, filtered by selected severity).
      Each finding row (hairline-divided grid):
        - SeverityBadge (left)
        - Rule name (Instrument Serif italic 20px, human label from ruleLabels map)
        - IPs (mono; first 2 + "+N" if more than 2)
        - "observed / threshold" (mono, --text-dim)
        - "Open →" button (right)
      
      Row expansion (animated height, 300ms, instant under reduced-motion):
        - Real <button aria-expanded> on row (toggled by Enter/Space or click elsewhere on row)
        - Separate "Open →" button (focusable, calls selectFinding + navigate /investigate)
        - No nested interactive elements
        - Expanded panel (4-column grid): WHAT (reason), WHICH IPS (full list), WHEN (time range), EVIDENCE (first 3 rows + "N rows in total")
        - Below grid: finding's narrative (Instrument Serif italic 17px, curly quotes) + label "GENERATED FROM THE EVIDENCE*"
      
      Zero findings state: calm message "All quiet. No suspicious patterns found." with hairline frame + ghost SVG
      
      Props: `findings: Finding[], selectedFindingId: string | null, onSelectFinding: (id: string) => void, onNavigate: () => void`
      Files: app/parts/dashboard/FindingsList.tsx, app/parts/dashboard/FindingsList.test.tsx
      Verify: `npm test -- app/parts/dashboard/FindingsList.test.tsx` — filter buttons work, rows expand, Open button calls handler, empty state shows, keyboard navigation works

- [ ] 9. Create Dashboard room component in app/rooms/Dashboard.tsx
      Replace the stub with full implementation.
      Layout (Container, same left edge as Landing; section rhythm py-10; hairline dividers between sections):
      1. ScenarioStrip (no py-10 above, hairline below)
      2. KpiRow (py-10 above and below, hairline below)
      3. Two-column row (12-col grid, 4/8 split, stacks on mobile, equal height):
         - SeverityRing (4 cols)
         - ActivityChart (8 cols)
      4. FindingsList (py-10 above and below)
      5. Footer note (mono 11px, --text-dim): "Findings are indicators, not confirmed attacks."
      6. StippleEdge (absolute bottom, low opacity)
      
      Context usage:
        - On mount, if no selectedFindingId, provider's default (highest-severity) is used
        - Render EmptyState if status !== 'ready' or result is null
        - Pass all data from result.summary and result.findings to child components
        - Handle selectFinding and navigate to /investigate
      
      Responsive: tested at 1440/1280/1024/768/390; no horizontal scroll
      Files: app/rooms/Dashboard.tsx
      Verify: `npm run build` succeeds, `npm run lint` passes, `npm test` passes; demo flow works (landing → demo → summoning → dashboard shows real data)

- [ ] 10. Create Dashboard tests in app/parts/dashboard/ and app/hooks/
      **useCountUp.test.ts:**
        - Renders in component with target, animates to target over 900ms (or 0ms in mock/vitest environment)
        - Under prefers-reduced-motion, shows final value immediately without animation
      
      **SeverityRing.test.tsx:**
        - Renders ring with correct proportions
        - Displays legend with SeverityBadge + count for each level
        - Center shows total as large numeral
        - aria-label describes "X high, Y medium, Z low findings"
      
      **ActivityChart.test.tsx:**
        - Chart renders with normal and flagged series
        - Custom tooltip appears on hover
        - Visually hidden <table> exists with aria-label
        - Selected finding's time range shows as shaded band (if data present)
      
      **FindingsList.test.tsx:**
        - Filter buttons render with correct aria-pressed state
        - Clicking filter changes visible rows (high/medium/low)
        - Rows expand/collapse on button click or Enter/Space
        - Expanded row shows reason, IPs, time range, evidence count
        - "Open →" button calls selectFinding + onNavigate
        - Empty state renders when findings array empty
        - Keyboard navigation: Tab reaches filters, row buttons, Open buttons in order
      
      **Dashboard.test.tsx:**
        - EmptyState renders when result is null or status !== 'ready'
        - All sections render when result ready: ScenarioStrip, KpiRow, SeverityRing, ActivityChart, FindingsList, footer note
        - KPI numbers match fixture data
        - Demo flow test: load demo → check data appears (port_scan scenario with 2431 events, 412 flagged, 1 high severity)
        - Count-up animation works or shows static values under reduced-motion
      
      Files: app/parts/dashboard/*.test.tsx, app/hooks/useCountUp.test.ts
      Verify: `npm test -- app/parts/dashboard/` and `npm test -- app/hooks/useCountUp.test.ts` — all tests pass, no console errors

- [ ] 11. Final verification: build, lint, test, keyboard/accessibility, responsive, no raw hex, no `any`
      Run:
        - `npm run build` → succeeds, output builds to dist/
        - `npm run lint` → passes, no TypeScript errors
        - `npm test` → all tests pass (new + existing)
        - `npm run dev` → start dev server, manually test demo flow: landing → demo card → summoning → dashboard (verify all sections render, KPIs count up, findings list shows)
        - Keyboard test: Tab through sections, reach filters, row buttons, Open buttons; Enter/Space toggles row expansion
        - Screen reader: test aria-labels on filters, severity badge descriptions, findings count, activity chart summary
        - Responsive: test at 1280 and 390 viewports (findings rows collapse to 2-line format on mobile)
      
      Code review checklist:
        - All colors use CSS variables (var(--text), var(--accent)), never raw hex
        - All TypeScript strict mode (no `any`)
        - All semantic HTML (<button>, <table>, <nav>, etc.)
        - All aria-labels/aria-pressed/aria-expanded present
        - SeverityBadge uses shape+label+color (never color alone)
        - prefers-reduced-motion respected everywhere
      
      Files: Dashboard + all 6 components + hooks + tests
      Verify: Final screenshot at 1280 and 390 (if Playwright available); all criteria met

---

## Notes

- **Data flow:** AnalysisProvider context → useAnalysis() hook → Dashboard reads result, selectedFindingId, findingsBySeverity → passes to child components
- **Route:** App.tsx already routes /dashboard correctly, TopBar already highlights "Workspace" on /dashboard (confirmed in TopBar.tsx)
- **Styling:** Use design tokens (Tailwind theme extends CSS variables); verify no raw hex in final code
- **Component isolation:** Each component in app/parts/dashboard/ is focused and reusable; can be tested independently
- **Empty state:** Shared component app/parts/shared/EmptyState.tsx used when result null
- **Responsive:** Tailwind's breakpoints (md, lg, etc.) plus explicit mobile-first approach in component CSS
- **Performance:** Lazy-load heavy canvas (StippleEdge) if needed, but after testing, may not be required since it's small static SVG
- **Accessibility:** WCAG 2.1 AA compliance target (4.5:1 contrast, keyboard navigation, semantic HTML, aria attributes)
