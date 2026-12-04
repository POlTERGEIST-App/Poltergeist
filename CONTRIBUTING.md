# Contributing to Poltergeist

Thank you for your interest in contributing to Poltergeist! This document provides guidelines for contributing to the project.

---

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Pull Request Process](#pull-request-process)
- [Coding Standards](#coding-standards)
- [Testing Requirements](#testing-requirements)
- [Drips Wave Contributors](#drips-wave-contributors)
- [Issue Labels](#issue-labels)
- [Questions?](#questions)

---

## Code of Conduct

This project adheres to a code of conduct that all contributors are expected to follow:

- **Be respectful**: Treat everyone with respect. Harassment, trolling, or discriminatory behavior will not be tolerated.
- **Be constructive**: Provide helpful feedback. Critique ideas, not people.
- **Be collaborative**: Work together towards shared goals. Help others when you can.
- **Be patient**: Remember that people have varying levels of experience.

Violations of the code of conduct can be reported to the maintainers via Telegram (@kdeejah) or GitHub private messages.

---

## Getting Started

### Prerequisites

- **Node.js 18+** and **npm 9+**
- **Git** installed and configured
- A **GitHub account**
- (For contract work) **Rust** and **stellar-cli**

### Fork and Clone

1. Fork the repository to your GitHub account
2. Clone your fork:
   ```bash
   git clone https://github.com/YOUR_USERNAME/poltergeist.git
   cd poltergeist
   ```
3. Add upstream remote:
   ```bash
   git remote add upstream https://github.com/Poltergeist-Team/poltergeist.git
   ```
4. Install dependencies:
   ```bash
   npm install
   ```

### Run Locally

```bash
npm run dev  # Starts dev server on http://localhost:5173
```

### Run Tests

```bash
npm test              # Run all tests
npm run test:watch    # Watch mode
npm run type-check    # TypeScript validation
```

---

## Development Workflow

### 1. Pick an Issue

- Browse [open issues](https://github.com/Poltergeist-Team/poltergeist/issues)
- Look for issues labeled `good-first-issue`, `frontend`, `backend`, `smart-contract`
- **Drips Wave contributors**: Apply through the Drips platform and wait for maintainer assignment before starting work

### 2. Create a Branch

```bash
git checkout main
git pull upstream main
git checkout -b feature/your-feature-name
```

Branch naming conventions:
- `feature/description` — New features
- `fix/description` — Bug fixes
- `docs/description` — Documentation updates
- `refactor/description` — Code refactoring
- `test/description` — Test additions/fixes

### 3. Make Changes

- Write clean, readable code
- Follow the [Coding Standards](#coding-standards) below
- Add tests for new functionality
- Update documentation if needed
- Keep commits focused and atomic

### 4. Commit Your Changes

Use [Conventional Commits](https://www.conventionalcommits.org/):

```bash
git commit -m "feat(dashboard): add severity filter dropdown"
git commit -m "fix(upload): handle CSV files with BOM"
git commit -m "docs(readme): update Stellar section"
```

Format: `type(scope): description`

**Types**: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

**Scopes**: `dashboard`, `investigation`, `upload`, `bridge`, `contract`, `docs`, `config`

### 5. Push and Open PR

```bash
git push origin feature/your-feature-name
```

Open a Pull Request on GitHub with:
- **Clear title**: `feat(dashboard): add severity filter dropdown`
- **Description**: What problem does this solve? How does it work?
- **Linked issue**: `Closes #123` (if applicable)
- **Screenshots**: For UI changes, include before/after screenshots
- **Test evidence**: Confirm tests pass locally

---

## Pull Request Process

### Before Submitting

- [ ] All tests pass (`npm test`)
- [ ] TypeScript compiles without errors (`npm run type-check`)
- [ ] Code follows project conventions
- [ ] New features have tests
- [ ] Documentation updated (if needed)
- [ ] Commits follow Conventional Commits format

### Review Process

1. **Automated checks**: CI runs tests, linting, and type-checking
2. **Maintainer review**: A maintainer will review your PR within 2-3 days
3. **Requested changes**: Address feedback, push updates to the same branch
4. **Approval**: Once approved, a maintainer will merge your PR

### Merge Requirements

- ✅ At least 1 approving review from a maintainer
- ✅ All CI checks passing
- ✅ No merge conflicts with `main`
- ✅ Branch up-to-date with `main`

---

## Coding Standards

### TypeScript

- **Strict mode**: No `any` types (except in test mocks where explicitly needed)
- **Type imports**: Use `import type` for type-only imports
- **Naming**:
  - Components: `PascalCase`
  - Functions/variables: `camelCase`
  - Constants: `SCREAMING_SNAKE_CASE`
  - File names: Match export (`SeverityBadge.tsx`, `useReplay.ts`)

### React

- **Functional components** with hooks (no class components)
- **Props interfaces**: Define explicit interfaces for all component props
- **Hooks order**: Follow Rules of Hooks (no conditional hooks)
- **Accessibility**: Include `aria-label`, `role`, keyboard navigation where applicable

### Styling

- **Tailwind classes**: Use design tokens from `tailwind.config.ts`
- **No inline hex colors**: Use CSS variables (`--accent`, `--text`, `--bg`)
- **Responsive**: Mobile-first approach (default → `md:` → `lg:`)
- **Motion**: Respect `prefers-reduced-motion`

### File Organization

- **Path alias**: Use `@/` for imports that leave their folder (`import { client } from '@/bridge/client'`)
- **Relative imports**: For same-folder imports (`import { helper } from './helper'`)
- **Index files**: Avoid; prefer explicit file names

---

## Testing Requirements

### Unit Tests (Vitest)

- All **utility functions** must have tests (`format.ts`, `guards.ts`)
- All **hooks** must have tests (`useSummoning.ts`, `useReplay.ts`)
- **Components**: Test user interactions, state changes, accessibility

### Test Structure

```typescript
import { describe, it, expect } from 'vitest';

describe('formatAddress', () => {
  it('shortens Stellar addresses to first 4 and last 4 chars', () => {
    const address = 'GDEMOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
    expect(formatAddress(address)).toBe('GDEM…AAAA');
  });

  it('returns input unchanged if not a Stellar address', () => {
    expect(formatAddress('10.0.0.5')).toBe('10.0.0.5');
  });
});
```

### Coverage Expectations

- **Utility functions**: 100% coverage
- **Components**: Focus on critical paths, not trivial rendering
- **Integration**: Test real user flows (upload → summoning → dashboard)

---

## Drips Wave Contributors

This repo participates in the **Drips Network Stellar Wave Program**. Contributors can earn rewards for merged PRs.

### How to Participate

1. **Browse issues** labeled `stellar-wave`
2. **Apply through Drips**: Click "Apply" on the issue in the Drips platform
3. **Wait for assignment**: Maintainers will assign the issue if you're approved
4. **Work on the issue**: Follow the development workflow above
5. **Submit PR**: Link the issue with `Closes #<issue-number>`
6. **Earn rewards**: Once merged, rewards are distributed via Drips

### Important Notes

- **Wait for assignment**: Do not start work before being assigned
- **Follow acceptance criteria**: Each issue has specific requirements
- **Communicate**: Ask questions on the issue if anything is unclear
- **Respect deadlines**: Issues have due dates; request extensions if needed

---

## Issue Labels

| Label | Description |
|-------|-------------|
| `good-first-issue` | Great for newcomers |
| `frontend` | React/TypeScript work |
| `backend` | FastAPI/Python work (see backend repo) |
| `smart-contract` | Soroban/Rust work (see contract repo) |
| `bug` | Something isn't working |
| `enhancement` | New feature or improvement |
| `documentation` | Docs updates |
| `stellar-wave` | Eligible for Drips Wave rewards |
| `help-wanted` | Extra attention needed |
| `blocked` | Waiting on another issue/decision |

---

## Questions?

- **GitHub Discussions**: [Ask a question](https://github.com/Poltergeist-Team/poltergeist/discussions)
- **Issue tracker**: [Report a bug](https://github.com/Poltergeist-Team/poltergeist/issues/new)
- **Maintainer**: Telegram @kdeejah
- **Drips Wave**: [Program FAQ](https://www.drips.network/wave/stellar)

---

Thank you for contributing to Poltergeist! 🎉
