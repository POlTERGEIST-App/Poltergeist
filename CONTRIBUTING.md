# Contributing to Poltergeist

Thank you for your interest in contributing to Poltergeist! This project is part of the Drips Network Stellar Wave program.

## Setup

```bash
git clone https://github.com/Poltergeist-Team/poltergeist.git
cd poltergeist
npm install
npm run dev
```

App runs at `http://localhost:5173`

## Development Workflow

1. **Fork & Branch**: Create a new branch from `main`
   ```bash
   git checkout -b feat/your-feature
   ```

2. **Commit**: One commit per logical unit (one component, one hook, one test block)
   ```bash
   git add src/app/parts/YourComponent.tsx
   git commit -m "feat(parts): add new analysis component"
   git push origin feat/your-feature
   ```

3. **Conventional Commits**: Use this format:
   ```
   type(scope): description
   
   - type: feat, fix, test, docs, ci, chore, refactor
   - scope: parts, rooms, bridge, session, hooks, echoes
   - description: lowercase, no period
   
   Example: feat(parts): add timeline replay component
   ```

4. **PR & Review**: Open a PR against `main`
   - CI must pass (tests, linting, type checks)
   - Requires 1 approval before merge
   - Push immediately after each commit

5. **Merge**: Rebase or squash (team preference)

## Code Standards (Non-Negotiable)

- ✅ TypeScript strict mode (no `any` without justification)
- ✅ No console.log() in production code (use logging service)
- ✅ All public components have tests
- ✅ Proper error handling (no silent failures)
- ✅ Accessibility: ARIA labels, semantic HTML, keyboard nav
- ✅ No clippy-equivalent warnings
- ✅ Responsive design (mobile-first)

## Testing Requirements

```bash
npm test                    # Run all tests
npm run test:watch          # Watch mode
npm run test:coverage       # Coverage report
npm run type-check          # TypeScript validation
npm run lint                # ESLint
```

**All tests must pass before opening a PR.**

## Drips Wave Contribution

This repo participates in [Drips Network Stellar Wave](https://www.drips.network/wave/stellar).

- Look for issues labeled `drips-wave`
- Submit your application via the GitHub issue interface
- Merge requirements: Same as above, plus the reviewer will verify Wave labeling
- Rewards: Paid directly to your Stellar address after merge

## Documentation

- Write doc comments for all public components and hooks
- Keep README.md up to date
- Update CHANGELOG.md for feature additions
- Add JSDoc types to complex functions

## Component Guidelines

- Use React functional components (hooks only)
- Keep components under 300 lines (split if larger)
- Use Tailwind CSS for styling (no inline styles)
- Prop drilling should not exceed 3 levels (use Context if deeper)
- Memoize expensive computations with `useMemo`

## State Management

- Use React Context for app-wide state (AnalysisProvider)
- Use `useState` for local component state
- Keep state as close to usage as possible
- Avoid prop drilling; use Context if passing through 2+ levels

## Questions?

Open an issue, or reach out on Telegram: @kdeejah

---

Made with ❤️ for the Stellar ecosystem.
