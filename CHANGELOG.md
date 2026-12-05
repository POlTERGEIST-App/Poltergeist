# Changelog

All notable changes to Poltergeist are documented here.

## [0.1.0] - 2026-12-04

### 🎉 Initial Release

**Poltergeist** launches as a defensive network forensics tool for Stellar transaction analysis and historical logs.

#### Added

- **Core Features**
  - Upload CSV/JSON network logs for analysis
  - Query Stellar accounts directly via Horizon (read-only)
  - 10 AI-powered detection rules (port scans, brute force, data exfiltration, payment bursts, dusting, account fanout, round-trip transactions, large transfers)
  - Interactive "ghost graph" visualization showing suspicious IPs/accounts and their connections
  - Timeline replay showing attack progression chronologically with AI narration
  - Printable incident reports with findings summary
  - Full client-side processing in mock mode (no data leaves your browser)

- **Stellar Integration**
  - On-chain report anchoring via Soroban smart contract (testnet)
  - SHA-256 hash + metadata stored immutably on Stellar
  - Analyst reputation tracking (analyst address → report count)
  - Contract ID: `CA4KQZEIMYEUXLSA25C27KX7ROVZKK5BSWXY6UYFJ7KQOFQKBC7MBK6R` (testnet)

- **UI & Design**
  - Spectral Editorial design system (premium, quiet, anti-hype aesthetic)
  - Responsive mobile-first interface
  - Grayscale + orange accent (orange = suspicious/flagged items only)
  - Instrument Serif typography for headers, Geist for body, Geist Mono for data
  - Smooth animations (heavy easing, 400–900ms)
  - Film-grain overlay + radar ring backgrounds
  - Full keyboard navigation and WCAG 4.5:1 contrast ratios

- **Developer Experience**
  - React 18 + TypeScript strict mode (no `any`)
  - Vite for fast bundling
  - Tailwind CSS v3.4 with design tokens
  - React Router for navigation
  - Recharts for activity charts, React Flow for graph visualization
  - Framer Motion for animations
  - Vitest + comprehensive test suite (all detection logic tested)
  - Mock data system for offline development
  - Easy backend integration via VITE_USE_MOCKS toggle

- **Documentation**
  - 7-page GitBook documentation suite
    - Introduction & quick start
    - Protocol mechanics (10 detection rules, severity framework)
    - Smart contract API reference
    - User guides (CSV/JSON logs, Stellar accounts)
    - Developer guide (architecture, local setup, environment config)
    - Contributing guide (PR workflow, code of conduct, development patterns)
  - README with badges, architecture diagram, quick start
  - CONTRIBUTING.md with detailed PR process
  - SECURITY.md with reporting procedures

#### Technical Specifications

- **Frontend**
  - React 18, TypeScript, Vite
  - Tailwind CSS v3.4
  - React Router, Recharts, React Flow, Framer Motion
  - Responsive design (mobile-first)
  - Zero external dependencies in mock mode

- **Contract** (Stellar Soroban)
  - Rust 2021, soroban-sdk 22.0.0
  - Functions: `anchor()`, `get_report()`, `get_analyst_count()`
  - Storage: Persistent (1-year TTL) for reports, Instance (1-year TTL) for analyst counts
  - 12/12 tests passing
  - Deployed to testnet

- **Build**
  - Frontend: ~940 kB production bundle (gzipped: 267 kB)
  - Contract: 3,995 bytes WASM
  - Build time: ~20 seconds (Vite)

#### Known Limitations

- **Frontend-only MVP**: Backend detection engine not included (separate repo, maintained separately)
- **Testnet only**: Contract deployed to Stellar testnet; mainnet deployment pending
- **Mock mode default**: Demo fixtures used for local development (no backend required)
- **Defensive tool**: Identifies suspicious patterns, not confirmed threats; never performs active scanning
- **No authentication**: Current version is demo/educational; production version will include user accounts

#### Breaking Changes

None — this is the initial release.

---

## Planned for Future Releases

- **Phase 2 (v0.2.0)**
  - FastAPI backend with live detection engine
  - Database persistence for analysis history
  - User authentication & session management
  - API rate limiting & analytics

- **Phase 3 (v0.3.0)**
  - Stellar mainnet contract deployment
  - Advanced rule configuration (custom severity thresholds)
  - Rule learning from user feedback
  - Integration with external threat intelligence feeds

- **Phase 4 (v0.4.0)**
  - Multi-chain support (Ethereum, Solana)
  - Machine learning anomaly detection
  - Collaborative investigation workspace

- **Phase 5 (v1.0.0)**
  - Production-grade security hardening
  - SLA monitoring & compliance reporting
  - Commercial hosting option
  - Enterprise support

---

## References

- **GitHub**: https://github.com/Poltergeist-Team/poltergeist
- **Contract Repo**: https://github.com/Poltergeist-Team/poltergeist-contract
- **Deployed Contract**: https://stellar.expert/explorer/testnet/contract/CA4KQZEIMYEUXLSA25C27KX7ROVZKK5BSWXY6UYFJ7KQOFQKBC7MBK6R
- **Live Demo**: https://poltergeist-core.vercel.app (when deployed)
- **Documentation**: See `/docs/gitbook/` for full GitBook suite

---

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for how to report bugs, request features, and submit pull requests.

## Security

Found a security issue? See [SECURITY.md](./SECURITY.md) for responsible disclosure procedures.

## License

Apache 2.0 — See [LICENSE](./LICENSE) file.
