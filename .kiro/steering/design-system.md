---
inclusion: always
---
# Design system: "Spectral Editorial"
Feel: premium editorial / art-direction site that happens to be a forensic tool. Quiet supernatural atmosphere. NOT a generic AI/SaaS dashboard: no cyan/teal glow, no purple-blue gradients, no neon, no card-soup, no cobwebs, no Halloween clip-art, no emoji in UI.

## Colour tokens (CSS variables, exposed in Tailwind theme)
Dark app theme: --bg #08080A | --glass rgba(255,255,255,0.04) + backdrop-blur 18px | --hairline rgba(255,255,255,0.12) | --text #F2EFE9 | --text-dim #8C8992 (functional text) | --text-ghost #6E6B72 (large decorative text only) | --accent #FF9F6B | --accent-hot #FF6A3D
Paper theme (Report page only): --paper #F4F1EA | --ink #121214 | --paper-hairline rgba(18,18,20,0.14) | --paper-dim #5E5B55
RULE: everything is grayscale. Orange appears ONLY on flagged/suspicious things and primary actions, so orange always means "look here".

## Typography
Display: "Instrument Serif" (regular + italic), tight tracking, clamp(56px, 9vw, 132px) on landing hero; italic for the emphasised line.
UI/body: "Geist". Data (IPs, ports, timestamps, labels): "Geist Mono".
Micro-labels: Geist Mono 11px, UPPERCASE, letter-spacing 0.12em, --text-dim, numbered with asterisks, e.g. "001 / FINDINGS*".
Headline pattern: most words --text-ghost, the key word --text.

## Shape and texture
1px hairline rules and frames instead of heavy cards. Radius: 2px for data blocks, 20px only for floating glass cards, full pill for buttons. Faint film-grain overlay on the whole app (SVG feTurbulence, 4-6% opacity). Concentric hairline "radar rings" as a recurring background motif. Primary button = warm-white pill with black text; secondary = hairline outline pill.
Annotation pattern (use often): small orange dot + hairline leader line + mono caption, e.g. "10.0.0.5 · PORT_SCAN* · 412/100".

## Severity (never colour alone)
HIGH = filled orange disc + "HIGH" | MED = half-filled disc + "MED" | LOW = hollow ring + "LOW". Always shape + label + colour.

## Motion
Slow, heavy, confident easing cubic-bezier(.2,.7,.1,1), 400-900ms. Nothing bouncy. Motion must carry meaning. Respect prefers-reduced-motion: disable fog, grain animation, typewriter, pulses and the intro; show static states.

## Accessibility (mandatory)
Text contrast >= 4.5:1 (large decorative text >= 3:1). Visible 2px focus rings in --accent. Full keyboard navigation. Real <button>/<a>/<label>. aria-labels on icon-only buttons and graph controls. The graph must have a list/table alternative with the same findings.
