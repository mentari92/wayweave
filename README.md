<div align="center">
  <img src="./assets/images/wayweave-logo.png" alt="WayWeave Logo" width="84" />
  <h1>WayWeave</h1>
  <p><strong>Verify entry rules directly. Zero middlemen. Zero PII.</strong></p>
  <p>
    <a href="https://wayweave.mentarich.com/"><strong>Live Hub Demo</strong></a> &nbsp;·&nbsp;
    <a href="https://wayweave.mentarich.com/verify.html"><strong>Receipt Verifier</strong></a> &nbsp;·&nbsp;
    <a href="https://youtu.be/9MhEEtvJTcc"><strong>Watch 1:58 Demo Video</strong></a> &nbsp;·&nbsp;
    <a href="https://www.npmjs.com/package/wayweave-validator"><strong>npm: wayweave-validator</strong></a> &nbsp;·&nbsp;
    <a href="https://github.com/cognizant-ai-labs/agentic-web/pull/311"><strong>Official Cognizant Listing (PR #311 Merged)</strong></a> &nbsp;·&nbsp;
    <a href="https://visadesk.mentarich.com/">VisaDesk</a> &nbsp;·&nbsp;
    <a href="https://localstay.mentarich.com/">LocalStay</a> &nbsp;·&nbsp;
    <a href="https://localtours.mentarich.com/">LocalTours</a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/WWAW_MVP_Profile-0.3-3F6212?style=flat-square" alt="WWAW MVP Profile 0.3" />
    <img src="https://img.shields.io/badge/Origins-4_Isolated_HTTPS-C2410C?style=flat-square" alt="4 Isolated HTTPS Origins" />
    <img src="https://img.shields.io/badge/Coverage-197_Countries-9A4A0A?style=flat-square" alt="197 Countries" />
    <img src="https://img.shields.io/badge/Consent_Gate-Section_8_MUST-3F6212?style=flat-square" alt="Consent Before Contact" />
    <img src="https://img.shields.io/badge/License-MIT-1E1610?style=flat-square" alt="MIT License" />
  </p>
</div>

<br />

<p align="center">
  <a href="https://wayweave.mentarich.com/">
    <img src="./devpost-screenshots/01-hero-direct-trip.png" alt="WayWeave Sovereign Entry Compliance Hub" width="100%" />
  </a>
</p>

**WayWeave** is a browser-native, four-origin **Open Agentic Web (WWAW MVP Profile 0.3 + WebMCP W3C Community Group draft)** ecosystem built for the **Cognizant Open Agentic Web Challenge**, running completely in the browser with **zero central server**.

### Why Entry Compliance Demands the Open Agentic Web
Travel entry and visa rules are published independently by **197 sovereign authorities**, change frequently, and carry real legal consequences (denied boarding or refused entry). Centralized aggregators go stale and ask travelers for sensitive passport details. WayWeave proves that a traveler's own browser should query each independent origin directly **after explicit user consent**, exchanging only ISO-2 country codes (`0 PII`), and assemble a **verifiable 64-hex SHA-256 Visa Dossier PDF** alongside sample direct local stay and guide providers plugged into the same open protocol.

In **Direct Trip** mode, zero third-party manifests or iframes load before user consent, and zero personal identity data leaves the browser. In **BYOK Agent Chat** mode, prompts go directly from the browser to the visitor's chosen LLM provider (Mozilla Otari, OpenRouter free tier, OpenAI, Anthropic, or local Ollama).

---

## Live 4-Origin Architecture

```mermaid
flowchart LR
    U["Visitor Browser<br/>wayweave.mentarich.com<br/>(Consent-Before-Contact Gate)"] -->|action-bridge.html<br/>MessageChannel| V["VisaDesk (Core Authority Peer)<br/>visadesk.mentarich.com<br/>197-Country Entry Rules & Max-Stay Checks"]
    U -->|action-bridge.html<br/>MessageChannel| S["LocalStay (Sample Local Provider)<br/>localstay.mentarich.com<br/>Simulated Direct Stay Inventory"]
    U -->|action-bridge.html<br/>MessageChannel| T["LocalTours (Sample Local Provider)<br/>localtours.mentarich.com<br/>Simulated Local Guide & Transfer Bundles"]
    U -->|Zero-Key CORS Fetch| API["Live Public APIs ($0)<br/>World Countries · open.er-api.com · Open-Meteo"]
```

| Site | Live HTTPS URL | Role |
|---|---|---|
| **WayWeave Hub** | https://wayweave.mentarich.com/ | Main Coordinator UI (197 passports, 197 destinations), WWAW §8 Consent-Before-Contact Gate, Cross-Origin Action-Bridge Weave, Verifiable SHA-256 Receipts (`verify.html`), Live Public APIs, Official MVP 0.3 BYOK Runtime, and Protocol Inspector |
| **Peer 1: VisaDesk (Core)** | https://visadesk.mentarich.com/ | Independent Entry & Visa Compliance Reference Peer across 197 countries (`sly_data` zero PII boundary, max-stay duration arithmetic flagging `STAY EXCEEDS LIMIT`, lead times, fees, document checklists; verify with embassy) |
| **Peer 2: LocalStay (Sample Provider)** | https://localstay.mentarich.com/ | Sample Independent Boutique Stay Cooperative demonstrating how local accommodation providers plug into the same open agentic protocol (simulated inventory, budget-aware rate lookup, live FX) |
| **Peer 3: LocalTours (Sample Provider)** | https://localtours.mentarich.com/ | Sample Independent Local Guides & Airport Transfers Cooperative demonstrating direct local bundle quotes over the same protocol (simulated inventory, live FX) |

---

## Visual Walkthrough

<table>
  <tr>
    <td width="50%">
      <strong>Entry Compliance &amp; Sample Local Stay + Live FX</strong><br />
      <img src="./devpost-screenshots/02-visa-stay-direct.png" alt="Entry compliance and sample local stay with live FX" width="100%" />
    </td>
    <td width="50%">
      <strong>3-Origin Constellation &amp; Verifiable SHA-256 Receipts</strong><br />
      <img src="./devpost-screenshots/03-protocol-drawer-constellation.png" alt="Live 3-origin constellation and wire trace" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%">
      <strong>Protocol Inspector (4/4 Origins PASS)</strong><br />
      <img src="./devpost-screenshots/04-protocol-inspector-pass.png" alt="Protocol Inspector 4/4 PASS" width="100%" />
    </td>
    <td width="50%">
      <strong>Editorial Entry Hub &amp; 1-Page A4 Visa Dossier PDF</strong><br />
      <img src="./devpost-screenshots/01-hero-direct-trip.png" alt="WayWeave Hub Hero" width="100%" />
    </td>
  </tr>
</table>

---

## Key Technical Highlights

- **WWAW MVP 0.3 §8 Consent-Before-Contact Gate:** Zero peer manifests or bridge iframes load on page load. Before any third-party origin is contacted, visitors see an explicit consent card naming each origin, exact action names, and the zero-PII ISO-2 boundary, with per-origin toggles and session revocation. Consent approvals are logged in the wire trace and printable PDF.
- **True Cross-Origin Execution Isolation:** WayWeave Hub never imports executable JavaScript from peer origins. Every peer query runs inside the peer's own HTTPS origin via `bridge/action-bridge.html` (`ActionBridgeClient` sandboxed iframe + `MessageChannel`), keeping Hub storage and BYOK API keys isolated under `script-src 'self'` CSP headers across all 4 origins.
- **Multi-Agent Neuro SAN Hierarchies (§6 Compliance):** All 4 origins publish hierarchical multi-agent Neuro SAN networks — a 4-agent Hub coordinator (`wayweave_concierge` → `compliance_verifier`, `direct_booking_broker`, `receipt_auditor`) and 2-agent specialist peers (`visa_desk_assistant` + `document_checklist_specialist`, `local_stay_assistant` + `rate_negotiation_specialist`, `local_tours_assistant` + `itinerary_bundler_specialist`).
- **Verifiable 64-Hex SHA-256 Receipts + Receipt Chain Root + ECDSA P-256 + 1-Byte Tamper Demo (`verify.html`):** Each raw peer bridge JSON response is hashed in the browser with Web Crypto `SHA-256`, bound with consent metadata and ECDSA P-256 origin attestations into a tamper-evident `chainRootSha256`, and paired with an interactive **Simulate 1-Byte Tamper** button on `verify.html` proving fail-closed detection. `visadesk.mentarich.com` also ships a zero-cost Cloudflare Pages Function (`/api/sign-quote`) for live edge per-response ECDSA P-256 quote signing.
- **Open External Peer Discovery & Live Third-Party Ecosystem Presets:** In the **Protocol Inspector** tab, visitors can audit any public Open Agentic Website URL — including 1-click presets for live third-party sites from Cognizant's official directory (**Agent Customs**, **AgentGuard**, **Pricing Beacon**, **Deadline Desk**) — approve explicit per-origin consent, discover their live action catalog via `MessageChannel`, and invoke actions with verifiable SHA-256 + Chain Root receipts.
- **Reusable Community Building Blocks (`<wayweave-trust-badge>`, CLI & GitHub Action):** Ships [`packages/wayweave-validator`](./packages/wayweave-validator) (zero-dependency ES module + CLI), a 1-line drop-in [`<wayweave-trust-badge>`](./sites/wayweave-hub/embed/wayweave-trust-badge.js) Web Component for live browser-side MVP 0.3 + ECDSA P-256 verification, and a reusable composite GitHub Action ([`action.yml`](./action.yml), `uses: mentari92/wayweave@main`).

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
