<div align="center">
  <img src="./assets/images/wayweave-logo.png" alt="WayWeave Logo" width="84" />
  <h1>WayWeave</h1>
  <p><strong>Check your visa. Negotiate direct. Travel local on the Open Agentic Web.</strong></p>
  <p>
    <a href="https://wayweave.mentarich.com/"><strong>Live Hub Demo</strong></a> &nbsp;·&nbsp;
    <a href="https://youtu.be/UZK8r5_tzf8"><strong>Watch 1:50 Demo Video</strong></a> &nbsp;·&nbsp;
    <a href="https://visadesk.mentarich.com/">VisaDesk</a> &nbsp;·&nbsp;
    <a href="https://localstay.mentarich.com/">LocalStay</a> &nbsp;·&nbsp;
    <a href="https://localtours.mentarich.com/">LocalTours</a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/WWAW_MVP_Profile-0.3-3F6212?style=flat-square" alt="WWAW MVP Profile 0.3" />
    <img src="https://img.shields.io/badge/Origins-4_Isolated_HTTPS-C2410C?style=flat-square" alt="4 Isolated HTTPS Origins" />
    <img src="https://img.shields.io/badge/Coverage-197_Countries-9A4A0A?style=flat-square" alt="197 Countries" />
    <img src="https://img.shields.io/badge/Validator-4%2F4_PASS-3F6212?style=flat-square" alt="4/4 PASS" />
    <img src="https://img.shields.io/badge/License-MIT-1E1610?style=flat-square" alt="MIT License" />
  </p>
</div>

<br />

<p align="center">
  <a href="https://wayweave.mentarich.com/">
    <img src="./devpost-screenshots/01-hero-direct-trip.png" alt="WayWeave Direct Trip Hero" width="100%" />
  </a>
</p>

**WayWeave** is a browser-native, four-origin **Open Agentic Web (WWAW MVP Profile 0.3 + WebMCP W3C Community Group draft)** ecosystem built for the **Cognizant Open Agentic Web Challenge**, running completely in the browser with **zero central server**.

In **Direct Trip** mode, zero personal identity data (PII) leaves the visitor's browser (only ISO-2 country codes are exchanged). In **BYOK Agent Chat** mode, prompts go directly from the browser to the visitor's chosen LLM provider (Mozilla Otari, OpenRouter free tier, OpenAI, Anthropic, or local Ollama).

---

## Live 4-Origin Architecture

```mermaid
flowchart LR
    U["Visitor Browser<br/>wayweave.mentarich.com"] -->|action-bridge.html<br/>MessageChannel| V["VisaDesk<br/>visadesk.mentarich.com<br/>197-Country Entry Rules"]
    U -->|action-bridge.html<br/>MessageChannel| S["LocalStay<br/>localstay.mentarich.com<br/>Budget-Aware Stay Simulation"]
    U -->|action-bridge.html<br/>MessageChannel| T["LocalTours<br/>localtours.mentarich.com<br/>Local Guide & Transfer Bundles"]
    U -->|Zero-Key CORS Fetch| API["Live Public APIs ($0)<br/>World Countries · open.er-api.com · Open-Meteo"]
```

| Site | Live HTTPS URL | Role |
|---|---|---|
| **WayWeave Hub** | https://wayweave.mentarich.com/ | Main Coordinator UI (197 passports, 197 destinations), Cross-Origin Action-Bridge Weave, Live Public APIs (FX, Weather, Capitals), Official MVP 0.3 BYOK Runtime, and Protocol Inspector |
| **Peer 1: VisaDesk** | https://visadesk.mentarich.com/ | Independent Entry & Visa Reference Peer across 197 countries (`sly_data` zero PII boundary; indicative rules, verify with embassy) |
| **Peer 2: LocalStay** | https://localstay.mentarich.com/ | Simulated Independent Boutique Stay Cooperative (flagship curated stays + global cooperative quotes, budget-aware direct rate negotiation, live FX) |
| **Peer 3: LocalTours** | https://localtours.mentarich.com/ | Simulated Independent Local Guides & Airport Transfers Cooperative (flagship curated tours + global cooperative bundles, live FX) |

---

## Visual Walkthrough

<table>
  <tr>
    <td width="50%">
      <strong>Budget-Aware Direct Stay &amp; Live FX</strong><br />
      <img src="./devpost-screenshots/02-visa-stay-direct.png" alt="Budget-aware direct stay and live FX" width="100%" />
    </td>
    <td width="50%">
      <strong>3-Origin Constellation &amp; SHA-256 Digests</strong><br />
      <img src="./devpost-screenshots/03-protocol-drawer-constellation.png" alt="Live 3-origin constellation and wire trace" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%">
      <strong>Protocol Inspector (4/4 Origins PASS)</strong><br />
      <img src="./devpost-screenshots/04-protocol-inspector-pass.png" alt="Protocol Inspector 4/4 PASS" width="100%" />
    </td>
    <td width="50%">
      <strong>Editorial Direct Trip Hub &amp; 1-Page A4 PDF</strong><br />
      <img src="./devpost-screenshots/01-hero-direct-trip.png" alt="WayWeave Direct Trip Hero" width="100%" />
    </td>
  </tr>
</table>

---

## Key Technical Highlights

- **True Cross-Origin Execution Isolation:** WayWeave Hub never imports executable JavaScript from peer origins. Every peer query runs inside the peer's own HTTPS origin via `bridge/action-bridge.html` (`ActionBridgeClient` sandboxed iframe + `MessageChannel`), keeping Hub storage and BYOK API keys isolated under `script-src 'self'` CSP headers.
- **Passes `wayweave-validator` (WWAW MVP Profile 0.3):** All 4 origins publish `agent-manifest.json`, resolved Neuro SAN `<network>.network.json`, `links.json`, `.well-known/nsdeploy*.json`, Cognizant's official `runtime/`, `site-actions.js`, `bridge/action-bridge.html`, and hardened Cloudflare Pages `_headers` (`HSTS`, `CSP`, `X-Frame-Options`, `Permissions-Policy`, `nosniff`, and open CORS `*`).
- **Live Zero-Key Public APIs ($0):** Real capital cities and currencies via `world-countries` (jsDelivr CDN), live USD to local currency FX rates via `open.er-api.com`, and live weather at the destination capital via `Open-Meteo` (capital geocoded with Open-Meteo Geocoding; labelled "country centre" if geocoding fails).
- **Browser-Native Payload Integrity:** Each peer's response is hashed exactly as received over its action bridge, before any display enrichment, with **Web Crypto API (`SHA-256`)**. The same peer answer always yields the same digest, shown on screen and in the 1-page printable A4 Visa Dossier PDF. Digests are unsigned: they show what the Hub received, not who produced it.
- **WebMCP (W3C CG Draft) Readiness:** Registers coordination tools with `navigator.modelContext` alongside WWAW MVP 0.3.
- **Reusable Community Building Block:** [`packages/wayweave-validator`](./packages/wayweave-validator) is an MIT-licensed, zero-dependency ES module (Browser + Node 18+) for auditing any public Open Agentic Website URL.

## Documentation

- [PRD.md](./PRD.md)
- [ARCHITECTURE.md](./ARCHITECTURE.md)
- [DESIGN.md](./DESIGN.md)
- [DEPLOY.md](./DEPLOY.md)
- [DEVPOST_SUBMISSION.md](./DEVPOST_SUBMISSION.md)
- [LICENSE](./LICENSE) (MIT)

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
