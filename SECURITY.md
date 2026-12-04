# Security Policy

## Supported Versions

Poltergeist is currently in active development. Security updates are provided for the latest `main` branch and tagged releases.

| Version | Supported          |
| ------- | ------------------ |
| main    | :white_check_mark: |
| v0.1.x  | :white_check_mark: |
| < 0.1   | :x:                |

---

## Scope

Poltergeist is a **defensive network forensics tool** for analyzing transaction logs and Stellar account histories. It does not:

- **Store or transmit user data** (in mock mode; backend mode depends on separate backend implementation)
- **Handle private keys or seed phrases** (read-only Horizon API queries only)
- **Execute transactions** (analysis tool, not a wallet)
- **Perform active network scanning** (passive analysis of uploaded/queried data)

### In-Scope Security Concerns

- **Frontend vulnerabilities**: XSS, CSRF, prototype pollution, dependency vulnerabilities
- **Data validation**: CSV/JSON parsing, Stellar address validation, input sanitization
- **API security**: Backend endpoint authentication, rate limiting, input validation (see backend repo)
- **Smart contract security**: Soroban contract vulnerabilities (see [poltergeist-contract](https://github.com/Poltergeist-Team/poltergeist-contract) repo)
- **Dependency vulnerabilities**: npm packages with known CVEs

### Out-of-Scope

- **Physical security**: Hardware, infrastructure, hosting platforms
- **Social engineering**: Phishing, impersonation (not under our control)
- **Findings accuracy**: False positives/negatives in detection rules (not a security issue, but a product improvement)
- **Third-party services**: Horizon API, Stellar network, Drips platform (report to respective maintainers)

---

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues.**

### Responsible Disclosure Process

1. **Email**: Send a detailed report to **[your-email@example.com]** (replace with actual email)
   - Or **Telegram**: @kdeejah (for urgent/sensitive issues)

2. **Include**:
   - **Description**: What is the vulnerability?
   - **Impact**: What can an attacker do with it?
   - **Steps to reproduce**: Detailed instructions
   - **Affected versions**: Which releases are vulnerable?
   - **Suggested fix**: (Optional) How to mitigate or patch it

3. **Response timeline**:
   - **24-48 hours**: Acknowledgment of your report
   - **7 days**: Initial assessment and severity classification
   - **30 days**: Patch development and testing (critical issues prioritized)
   - **Disclosure**: Coordinated disclosure after patch is released

### Severity Classification

| Severity | Description | Response Time |
|----------|-------------|---------------|
| **Critical** | Remote code execution, private key exposure, data breach | 24-48 hours |
| **High** | Authentication bypass, XSS with data exfiltration, SQL injection | 7 days |
| **Medium** | CSRF, open redirect, rate limit bypass | 14 days |
| **Low** | Information disclosure, missing security headers | 30 days |

---

## Security Best Practices (For Contributors)

### Frontend (React/TypeScript)

- **Input sanitization**: Always validate user inputs (file uploads, Stellar addresses, search queries)
- **XSS prevention**: Use React's default JSX escaping; avoid `dangerouslySetInnerHTML`
- **CSRF protection**: Backend must implement CSRF tokens for state-changing operations
- **Dependency audits**: Run `npm audit` before every PR; fix high/critical issues

### Backend (FastAPI)

- **Input validation**: Use Pydantic models for all request bodies
- **Rate limiting**: Implement per-IP rate limiting on all public endpoints
- **CORS**: Configure strict CORS policies (no `*` wildcards in production)
- **Secrets management**: Never commit API keys, tokens, or credentials (use environment variables)

### Smart Contracts (Soroban/Rust)

- **No `unwrap()` in production**: Use `Result` types and proper error handling
- **Auth checks**: Call `require_auth()` before any state-changing operation
- **Reentrancy guards**: Review cross-contract calls for reentrancy risks
- **Audit before mainnet**: Critical: get a professional audit before deploying to mainnet

---

## Known Issues

### Unaudited Smart Contract

**Status**: ⚠️ The Poltergeist contract has **not been audited** by a third-party security firm.

**Recommendation**: Do not use the contract on mainnet with significant funds until an audit is complete.

**Tracking**: [Issue #XXX](https://github.com/Poltergeist-Team/poltergeist-contract/issues/XXX)

### Mock Mode Security

**Status**: ✅ In mock mode (`VITE_USE_MOCKS=true`), no data leaves the browser.

**Live Backend**: When `VITE_USE_MOCKS=false`, uploaded files and Stellar queries are sent to the backend. Review the backend's privacy policy before uploading sensitive data.

---

## Security Updates

Security patches will be announced via:

- **GitHub Security Advisories**: [Advisories](https://github.com/Poltergeist-Team/poltergeist/security/advisories)
- **GitHub Releases**: Tagged with `security` label
- **README.md**: Security notice section (for critical issues)

### Staying Informed

- **Watch this repo**: Click "Watch" → "Custom" → "Security alerts"
- **Enable Dependabot**: Automatically opens PRs for vulnerable dependencies
- **Join discussions**: [GitHub Discussions](https://github.com/Poltergeist-Team/poltergeist/discussions)

---

## Security Hall of Fame

We recognize security researchers who responsibly disclose vulnerabilities:

| Researcher | Vulnerability | Date | Severity |
|------------|---------------|------|----------|
| *(None yet)* | - | - | - |

If you report a valid security issue, we'll credit you here (with your permission).

---

## Legal

By reporting a vulnerability, you agree to:

- **Act in good faith**: No exploiting vulnerabilities for personal gain or malicious purposes
- **Provide reasonable time**: Allow us to patch before public disclosure (coordinated disclosure)
- **Respect privacy**: Do not access or modify user data beyond what's needed to demonstrate the issue

We commit to:

- **No legal action**: We will not pursue legal action against researchers who follow this policy
- **Acknowledgment**: Credit you publicly (if you wish) after the issue is resolved
- **Transparency**: Publish security advisories for all patched vulnerabilities

---

## Questions?

- **General security questions**: [GitHub Discussions](https://github.com/Poltergeist-Team/poltergeist/discussions)
- **Sensitive disclosures**: Email **[your-email@example.com]** or Telegram @kdeejah

---

Thank you for helping keep Poltergeist secure! 🔒
