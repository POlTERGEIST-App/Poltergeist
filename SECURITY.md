# Security Policy

## Scope

This policy covers the **Poltergeist** React frontend application and its integration layer.

**In-Scope**:
- Frontend data handling and state management
- API communication (backend integration)
- User input validation and sanitization
- Report generation and export

**Out-of-Scope**:
- Backend API security (see poltergeist-astral repo)
- Soroban contract security (see poltergeist-ledger repo)
- Stellar network security

## Reporting a Vulnerability

**Please do NOT open a public GitHub issue for security vulnerabilities.**

### Responsible Disclosure

1. **Email**: [@k-deejah](https://github.com/k-deejah) (Telegram: @kdeejah)
2. **GitHub Private Security Advisory**: 
   - Visit https://github.com/Poltergeist-Team/poltergeist/security/advisories
   - Click "Report a vulnerability" (private to maintainers only)

### What to Include

- **Title**: Brief description of the vulnerability
- **Description**: What was discovered and how to reproduce it
- **Impact**: Potential consequences (data exposure, XSS, CSRF, etc.)
- **Steps to Reproduce**: Clear reproduction steps
- **Suggested Fix**: If you have one (optional)

### Response Timeline

- **Response**: Within 72 hours
- **Patch**: Within 2 weeks (depends on severity)
- **Disclosure**: After patch is released and verified

## Security Considerations

### Input Validation

- All file uploads are validated (CSV/JSON format, max 10MB)
- Stellar addresses are validated against regex (`^[GM][A-Z2-7]{55,68}$`)
- Sensitive data (seed phrases, private keys) is explicitly rejected

### Data Privacy

- **Mock Mode** (default): All data stays in browser memory (no network calls)
- **Backend Mode**: API URLs can be configured; no credentials are stored locally
- **Reports**: Generated in browser; not automatically uploaded anywhere

### Client-Side Security

- No sensitive data in localStorage (session state only)
- CORS configured for API backend
- CSP headers recommended for deployment
- No inline scripts; all code is bundled

### Dependencies

- Production dependencies: Keep npm packages up-to-date
- Run `npm audit` regularly for vulnerability scanning
- Review new dependencies before adding to production

## Audit Status

**Current Status**: ⚠️ **FRONTEND REVIEW PENDING** (v0.1.0)

- Frontend code has been reviewed by core team
- No known vulnerabilities
- Deployment pending (Vercel)
- Full security audit recommended before production use

## Testing

- Unit tests cover sensitive paths (input validation, state management)
- Integration tests verify API communication
- Manual testing for XSS, CSRF, and input validation

## Known Limitations

| Item | Status | Mitigation |
|------|--------|-----------|
| Backend validation | Depends on backend | Frontend validates redundantly |
| Network requests | CORS-dependent | Only call configured API URLs |
| File uploads | 10MB limit | Prevents DoS via large files |
| Sensitive keys | Rejected | Input validation and user warnings |

## Deployment Security

When deploying to Vercel or another host:

1. **Environment Variables**:
   - `VITE_API_BASE_URL`: Backend API URL (not exposed in client bundle)
   - `VITE_STELLAR_NETWORK`: testnet or mainnet
   - No secrets in .env files committed to git

2. **HTTP Headers**:
   - `Strict-Transport-Security`: HTTPS only
   - `X-Content-Type-Options`: nosniff
   - `X-Frame-Options`: DENY (prevent clickjacking)
   - `Content-Security-Policy`: Restrict scripts, styles, forms

3. **CORS**:
   - Backend should restrict origins to your domain
   - Frontend only calls allowed API endpoints

## Responsible Disclosure Policy

- Researchers who report issues privately receive public credit (if desired)
- Good-faith security researchers are welcomed
- Reward consideration for critical vulnerabilities (case-by-case basis)

## Questions About Security?

Contact: [@k-deejah](https://github.com/k-deejah) on Telegram @kdeejah

---

**Last Updated**: December 2025
**Status**: v0.1.0 (Testnet Frontend, Review Pending)
