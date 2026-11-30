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
