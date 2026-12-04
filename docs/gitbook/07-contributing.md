# Contributing to Poltergeist

Poltergeist is built by the community for the community. Whether you're fixing a bug, adding a detection rule, improving the UI, or documenting a feature, your contribution strengthens the tool for everyone.

---

## How to Contribute

### Report a Bug

Found something broken? Open an issue on GitHub:

1. Go to [Poltergeist Issues](https://github.com/Poltergeist-Team/poltergeist/issues)
2. Click **New Issue**
3. Use the **Bug Report** template
4. Include:
   - What you were doing
   - What happened
   - What you expected
   - Logs or screenshots if relevant

### Suggest a Feature

Have an idea for a new detection rule, UI improvement, or Stellar integration? Start a discussion:

1. Go to [GitHub Discussions](https://github.com/Poltergeist-Team/poltergeist/discussions)
2. Click **New Discussion**
3. Describe your idea clearly and explain why it matters for network forensics

### Submit a Pull Request

Ready to code? Follow this workflow:

#### 1. Fork & Clone

```bash
git clone https://github.com/YOUR_USERNAME/poltergeist.git
cd poltergeist
git remote add upstream https://github.com/Poltergeist-Team/poltergeist.git
```

#### 2. Create a Feature Branch

```bash
git checkout -b feat/your-feature-name
# or for bugfixes:
git checkout -b fix/issue-name
```

Branch naming conventions:
- `feat/` — New feature or detection rule
- `fix/` — Bug fix
- `docs/` — Documentation update
- `refactor/` — Code cleanup without behavior change
- `test/` — Test coverage improvements
- `perf/` — Performance optimization

#### 3. Make Your Changes

**For frontend changes** (`/app`):
- Follow React 18 + TypeScript strict mode (no `any`)
- Use Tailwind CSS v3.4 with design tokens (never raw hex values)
- Keep components small and typed
- Run tests before committing: `npm run test`
- Lint: `npm run lint`

**For detection rules** (in backend or mock data):
- Ensure each rule follows the `Finding` schema
- Document the detection logic and severity rationale
- Add test cases for the rule
- Update the protocol mechanics documentation if adding a new attack category

**For Stellar integration**:
- Reference the [Stellar developer docs](https://developers.stellar.org/)
- Use `stellar-sdk` for transaction parsing
- Test against testnet before mainnet
- Document the Stellar-specific logic

#### 4. Run Tests & Linting

```bash
# Run all tests
npm run test

# Run tests in watch mode (optional during dev)
npm run test:watch

# Lint code
npm run lint

# Format code
npm run format
```

Ensure all tests pass and linting passes before pushing.

#### 5. Commit with Clear Messages

```bash
git commit -m "feat: add DNS exfiltration detection rule

- Detects anomalous DNS queries to known sinkhole domains
- Severity: Medium, based on query frequency + domain reputation
- Tested against demo scenario"
```

Commit message format:
```
<type>: <subject>

<body (optional)>

Fixes #<issue_number> (if applicable)
```

Types: `feat`, `fix`, `docs`, `refactor`, `test`, `perf`, `chore`

#### 6. Keep Your Branch Updated

```bash
git fetch upstream
git rebase upstream/main
```

#### 7. Push & Open a Pull Request

```bash
git push origin feat/your-feature-name
```

Then go to GitHub and click **New Pull Request**. In the PR description:

```markdown
## What does this PR do?
Explain the change and why it matters.

## How was this tested?
Describe your testing approach.

## Screenshots (if UI changes)
Attach before/after if relevant.

## Checklist
- [ ] Tests pass locally
- [ ] Linting passes
- [ ] Documentation updated (if needed)
- [ ] No breaking changes (or clearly documented)
```

---

## Code of Conduct

We're committed to providing a welcoming, inclusive environment. All contributors agree to:

- Be respectful and constructive in discussions
- Welcome diverse perspectives and experiences
- Report harassment or unethical behavior to the maintainers
- Focus on the problem, not the person

---

## Development Workflow

### Project Structure

```
poltergeist/
├── app/                      # React frontend
│   ├── parts/               # UI components (dashboard, investigation, report)
│   ├── bridge/              # Data layer (mocks + backend integration)
│   ├── hooks/               # Custom React hooks
│   ├── echoes/              # Mock scenario data
│   └── styles/              # Global styles, design tokens
├── docs/gitbook/            # Documentation (this file)
├── public/media/            # Videos, images served as-is
└── package.json
```

### Key Technologies

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS v3.4
- **Routing**: React Router
- **Data Viz**: Recharts (charts), React Flow (IP graph)
- **Motion**: Framer Motion
- **Icons**: lucide-react
- **Fonts**: @fontsource (Instrument Serif, Geist, Geist Mono)
- **Backend** (when live): FastAPI, Python 3.11+
- **Smart Contract**: Stellar Soroban (Rust), testnet deployment

### Environment Setup

#### Frontend Development

```bash
# Install dependencies
npm install

# Start local dev server
npm run dev

# Browser opens to http://localhost:5173
```

#### Backend Development (Optional)

The backend is maintained separately. When ready to integrate:

1. Clone [poltergeist-backend](https://github.com/Poltergeist-Team/poltergeist-backend)
2. Follow its setup instructions
3. Set in frontend `.env.local`:
   ```bash
   VITE_USE_MOCKS=false
   VITE_API_BASE_URL=http://localhost:8000
   ```

### Common Tasks

#### Add a New Detection Rule

1. **Define the rule** in backend detection logic (or mock data if frontend-only)
   ```typescript
   // Example: app/echoes/my_new_rule.json
   {
     "rule_id": "my_new_rule",
     "severity": "HIGH",
     "category": "ExfiltrationType",
     "findings": [ ... ]
   }
   ```

2. **Update types** if needed in `app/contract.ts`

3. **Add test** in `app/bridge/client.test.ts`

4. **Update docs** in GitBook pages relevant to the rule

#### Add a UI Component

1. **Create in** `app/parts/<section>/YourComponent.tsx`
2. **Style with** design tokens (CSS variables, Tailwind classes)
3. **Add types** inline or in `app/contract.ts`
4. **Test** with `npm run test`
5. **Document** if it's a reusable pattern

#### Update Documentation

1. Edit the relevant `.md` file in `docs/gitbook/`
2. Keep tone consistent: direct, technical, no hype
3. Use examples from the codebase
4. Test links and code snippets

---

## Review Process

All pull requests are reviewed by maintainers. We look for:

- **Correctness**: Does the code do what it claims?
- **Quality**: Is it readable, maintainable, and tested?
- **Style**: Does it follow the project's conventions?
- **Safety**: Does it handle errors and edge cases?
- **Performance**: Does it introduce inefficiencies?

Feedback is constructive and collaborative. We may ask for changes — this is normal and helps the project stay strong.

---

## Release Process

Maintainers cut releases when:
- Significant bugs are fixed
- New features are merged
- Dependencies are updated
- Security patches are needed

Release tags follow [Semantic Versioning](https://semver.org/):
- `v0.x.0` — Beta (pre-1.0)
- `v1.0.0` — First stable release
- `v1.1.0` — New features (backward compatible)
- `v1.1.1` — Patch (bug fixes)

Release notes include:
- Summary of changes
- Known issues or limitations
- Upgrade path (if any)
- Contract deployment address (for contract updates)

---

## Support & Questions

- **Questions about contributing?** Open a [GitHub Discussion](https://github.com/Poltergeist-Team/poltergeist/discussions)
- **Found a security issue?** See [SECURITY.md](../SECURITY.md)
- **Need help with Stellar?** Check [Stellar Developer Docs](https://developers.stellar.org/)
- **Having fun?** Tell us — we'd love to hear how you're using Poltergeist

---

## Thank You

Every contribution — from a typo fix to a major feature — matters. Thank you for helping us build a stronger forensics tool for the network security community.

Happy hacking. 👻
