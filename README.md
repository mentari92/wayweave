# WayWeave

**Check your visa. Negotiate direct. Travel local on the Open Agentic Web.**

WayWeave is a browser-native, multi-origin **Open Agentic Web (WWAW MVP Profile 0.3 + WebMCP W3C Community Group draft)** ecosystem across **four independent static websites** with zero central server. In Direct Trip mode, zero personal identity data (PII) leaves the visitor's browser (only ISO-2 country codes are exchanged). In BYOK Agent Chat mode, chat prompts are sent directly from the browser to the visitor's chosen LLM provider (Mozilla Otari, OpenRouter, OpenAI, Anthropic, or local Ollama).

## Live Deployed Origins (4 Independent HTTPS Subdomains)

| Site | Live HTTPS URL | Role |
|---|---|---|
| **WayWeave Hub** | https://wayweave.mentarich.com/ | Main Coordinator UI (197 passports, 197 destinations), Cross-Origin Action-Bridge Weave, Live Public APIs (FX, Weather, Capitals), Official MVP 0.3 BYOK Runtime, and Protocol Inspector |
| **Peer 1: VisaDesk** | https://visadesk.mentarich.com/ | Independent Entry & Visa Reference Peer across 197 countries (`sly_data` zero PII boundary; indicative rules, verify with embassy) |
| **Peer 2: LocalStay** | https://localstay.mentarich.com/ | Simulated Independent Boutique Stay Cooperative (flagship curated stays + global cooperative quotes, budget-aware direct rate negotiation, live FX) |
| **Peer 3: LocalTours** | https://localtours.mentarich.com/ | Simulated Independent Local Guides & Airport Transfers Cooperative (flagship curated tours + global cooperative bundles, live FX) |

## Key Technical Highlights
- **True Cross-Origin Execution Isolation:** WayWeave Hub never imports executable JavaScript from peer origins. Every peer query runs inside the peer's own HTTPS origin via `bridge/action-bridge.html` (`ActionBridgeClient` sandboxed iframe + `MessageChannel`), keeping Hub storage and BYOK API keys isolated, backed by `script-src 'self'` CSP headers.
- **Passes `wayweave-validator` (WWAW MVP Profile 0.3):** All 4 origins publish `agent-manifest.json`, resolved Neuro SAN `<network>.network.json`, `links.json`, `.well-known/nsdeploy*.json`, Cognizant's official `runtime/`, `site-actions.js`, `bridge/action-bridge.html`, and open CORS headers (`_headers`).
- **Live Zero Key Public APIs:** Real capital cities and currencies via `world-countries` (jsDelivr CDN), live USD to local currency FX rates via `open.er-api.com`, and live destination weather via `Open-Meteo`.
- **Browser Native Payload Integrity:** Final assembled peer offers are hashed in the browser with **Web Crypto API (`SHA-256`)** to produce deterministic quote digests on screen and in the 1-page printable A4 Visa Dossier PDF.
- **WebMCP (W3C CG Draft) Readiness:** Registers coordination tools with `navigator.modelContext` alongside WWAW MVP 0.3.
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
