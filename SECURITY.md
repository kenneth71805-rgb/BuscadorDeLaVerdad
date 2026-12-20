# Security Policy

## Supported versions

The main branch is the supported code line. Other branches and older releases are not guaranteed to receive security fixes. Security fixes should also be validated against the deployed production release.

## Reporting a vulnerability

Please report vulnerabilities privately. Do not open a public issue with exploit details or personal data.

- Preferred: contact the repository owner through the GitHub private vulnerability-reporting feature for this repository.
- If private reporting is unavailable, contact the publication administrator through a verified private channel and ask for a security contact.
- Include affected URL/component, reproduction steps, impact, logs/screenshots with secrets removed, and suggested remediation.
- Do not access accounts/data belonging to others, modify records, or remain on a live system longer than necessary for a safe proof of concept.

## Audit checklist

### Secrets and configuration
- [ ] Real `.env` files and key material are excluded from Git.
- [ ] `.env.example` contains placeholders/comments only.
- [ ] No `VITE_`/`REACT_APP_` variable contains a secret.
- [ ] Production uses `APP_ENV=production`, `APP_DEBUG=false`, HTTPS, and a unique `APP_KEY`.
- [ ] Production source maps are disabled or not deployed.
- [ ] Need manual check: history can contain obfuscated/binary or previously removed secrets.

### Staff login and admin
- [ ] Passwords use Laravel's strong password hashing.
- [ ] Login reset/2FA flows and lockout behavior are deployment-tested.
- [ ] Staff session cookie flags and logout invalidation are verified.
- [ ] CSRF middleware is verified on every web state-changing request.
- [ ] Server-side role/policy/object authorization is tested for every staff route.
- [ ] 2FA recovery and account recovery policies are documented.
- [ ] Staff login URL visibility is a privacy/product decision; route protection is server-side.

### Input handling and injection
- [ ] Server-side request validation is present for public forms/search.
- [ ] Raw SQL is reviewed and parameterized.
- [ ] Public HTML is sanitized/allowed and never rendered with raw HTML sinks.
- [ ] URL schemes and open redirects are validated.
- [ ] Contact spam controls need deployment review.

### File uploads
- [ ] Real-content, size, dimension, and type checks are enforced.
- [ ] Random names, private storage, and staff-only authorization are verified.
- [ ] Image metadata stripping/re-encoding and PDF screening limitations are documented.

### Helper chatbot
- [ ] Provider keys, if introduced, remain server-only.
- [ ] Helper input/output, throttles, budgets, and staff/draft-data access are reviewed.
- [ ] Personal data is minimized and retention is enforced.

### HTTP security
- [ ] HTTPS/HSTS and HTTP redirect are verified in production.
- [ ] CSP report-only/enforce, nosniff, referrer policy, permissions policy, and frame protection are configured.
- [ ] CORS origins and credentials are deployment-tested.
- [ ] Third-party scripts/fonts and SRI needs are reviewed.

### API and rate limiting
- [ ] Public/staff endpoints have authentication, authorization, throttle, and pagination controls.
- [ ] Generic production errors and IDOR coverage are tested.

### Dependencies and supply chain
- [ ] Lockfiles are committed and dependency audits are run.
- [ ] CI least privilege, action pinning, and Dependabot/secret scanning are configured.

### Privacy
- [ ] Publishing consent and public profile/photo opt-in are documented.
- [ ] Public API responses exclude unnecessary personal/internal fields.
- [ ] Privacy/terms match actual collection and retention.
- [ ] Removal and retention procedures are defined.

### Operations
- [ ] Login/admin changes are logged without secrets or full personal chat contents.
- [ ] Off-host encrypted backups exist and restores are tested.
- [ ] Monitoring scrubs personal data.

### GitHub
- [ ] Secret scanning and push protection are enabled.
- [ ] Branch protection is enabled for `main`.
- [ ] Maintainers use 2FA.
- [ ] CI runs lint/type-check/tests/audit.

## Incident-response checklist

1. **Contain:** take affected endpoints/accounts offline or restrict access; preserve logs and evidence.
2. **Rotate:** revoke and rotate exposed keys, APP_KEY where appropriate, database credentials, SMTP/AWS credentials, GitHub tokens, sessions, and third-party secrets.
3. **Sessions:** invalidate staff sessions and require password/TOTP revalidation as appropriate.
4. **Assess:** determine affected systems, records, users, timeframe, and whether personal data was exposed.
5. **Restore:** restore from known-good, scanned backups if integrity or system compromise requires it.
6. **Notify:** involve the publication/school privacy officer and affected people/regulators when required under applicable law and policy.
7. **Remediate:** patch dependencies/configuration/code, review audit logs, and test the fix.
8. **Monitor:** watch authentication, uploads, provider spend, logs, DNS/TLS, and abuse indicators.
9. **Document:** record timeline, decisions, evidence, owners, and follow-up actions; avoid including secrets in the report.
