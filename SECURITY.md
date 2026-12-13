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

The live catalog signing secrets belong only to the
`sdk-production-signing` GitHub Actions environment. Restrict its deployment
refs to release tags; do not duplicate them as repository-level secrets.
An older tag or an ordinary pull request that does not name this environment
must not have access to signing credentials. Protect tag access and the
public-pin file through the normal repository review process.
