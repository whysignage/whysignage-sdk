# Security Policy — WhySignage Plugin SDK

## Supported Versions

| Version | Supported |
| :--- | :--- |
| `v2.x` (`main`) | Yes |

## Reporting a Vulnerability

**Do NOT open a public GitHub issue for security vulnerabilities.**

Report vulnerabilities privately via:

1. **GitHub Private Vulnerability Reporting** (**Security → Advisories → Report a vulnerability**)
2. **Email:** **[security@whysignage.com](mailto:security@whysignage.com)**

### Scope of Particular Interest

- XSS or origin validation bypass in `WhySignageBridge` / `postMessage`
- Allowlist bypass on `whysignage://` deeplinks or `network.http` proxy calls
- Wazero WASM guest ABI boundary / memory safety issues
- Ed25519 plugin registry signature verification flaws

We acknowledge reports within **48 hours** and coordinate disclosure up to **90 days**.

The release operator keeps production signing material in a protected,
encrypted local vault with a separately controlled encrypted backup. Keep
signing isolated from the build, CI, repository and artifact storage. Verify
the approved commit, publisher ID and both public fingerprints before signing.
Release tags and changes to the public trust anchor require independent review.
Only public keys and verification receipts may leave the signing environment.
