# WayWeave

**Check your visa. Negotiate direct. Travel local on the Open Agentic Web.**

WayWeave is a browser-native, multi-origin **Open Agentic Web (WWAW MVP Profile 0.3 + W3C WebMCP)** ecosystem across **four independent static websites** with zero central server and zero personal identity data (PII) leaving the visitor's browser.

## Live Deployed Origins (4 Independent HTTPS Subdomains)

| Site | Live HTTPS URL | Role |
|---|---|---|
| **WayWeave Hub** | https://wayweave.mentarich.com/ | Main Coordinator UI (40 passports, 18 destinations), Live Parallel Weave, Official MVP 0.3 BYOK Runtime, and Built-in Protocol Inspector |
| **Peer 1: VisaDesk** | https://visadesk.mentarich.com/ | Independent Entry & Visa Compliance Peer (`sly_data` zero PII boundary) |
| **Peer 2: LocalStay** | https://localstay.mentarich.com/ | Independent Boutique Stay Cooperative (19 stays, 3 round direct rate negotiation, visa booking letters) |
| **Peer 3: LocalTours** | https://localtours.mentarich.com/ | Independent Local Guides & Airport Transfers Peer (24 experiences, direct bundle pricing) |

## Key Technical Highlights
- **100% WWAW MVP Profile 0.3 Compliant:** All 4 origins publish `agent-manifest.json`, resolved Neuro SAN `<network>.network.json`, `links.json`, `.well-known/nsdeploy*.json`, Cognizant's official `runtime/`, `site-actions.js`, `bridge/action-bridge.html`, and open CORS headers (`_headers`).
- **Browser Native Cryptography:** Quotes and compliance verdicts are signed and verified in the browser with **Web Crypto API (ECDSA P-256 / SHA-256)**.
- **Dual Standard Interoperability:** Registers coordination tools with **W3C WebMCP (`navigator.modelContext`)** alongside WWAW MVP 0.3.
- **Reusable Community Building Block:** [`packages/wayweave-validator`](./packages/wayweave-validator) is a zero dependency ES module (Browser + Node 18+) for auditing any public Open Agentic Website URL.

## Documentation
- [PRD.md](./PRD.md)
- [ARCHITECTURE.md](./ARCHITECTURE.md)
- [DESIGN.md](./DESIGN.md)
- [DEPLOY.md](./DEPLOY.md)
- [DEVPOST_SUBMISSION.md](./DEVPOST_SUBMISSION.md)

## Local 4-Origin Development

```bash
node scripts/configure-origins.mjs --local
npm run verify
npm run dev
```

Open `http://localhost:8090/` in your browser. To switch back to production origins:

```bash
node scripts/configure-origins.mjs \
  --visa https://visadesk.mentarich.com \
  --stay https://localstay.mentarich.com \
  --tours https://localtours.mentarich.com
```
