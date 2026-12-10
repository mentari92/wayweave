# WayWeave — System & Protocol Architecture

WayWeave implements **Worldwide Agentic Web (WWAW) MVP Profile 0.3** alongside **W3C WebMCP (`navigator.modelContext`)** across **four independent static origins** with zero backend servers and zero personal identity data (PII) leaving the visitor's browser.

---

## 1. Multi-Origin Topology

```mermaid
flowchart LR
  User["Visitor Browser (Sovereign Runtime)"] --> Hub["WayWeave Hub (:8090 / hub.pages.dev)\nCoordinator · BYOK · Constellation · Inspector"]

  Hub -- "1. GET agent-manifest.json + CORS *\nZero-PII sly_data (ISO-2 + days)" --> Visa["Peer 1: VisaDesk (:8091)\nEntry Compliance & Doc Checklist"]
  Hub -- "2. 3-Round Direct Negotiation\nECDSA P-256 Signed Quote" --> Stay["Peer 2: LocalStay (:8092)\nDirect Boutique Stays"]
  Hub -- "3. Direct Co-op Bundle\nECDSA P-256 Signed Quote" --> Tours["Peer 3: LocalTours (:8093)\nLocal Guides & Transfers"]
  Hub -. "4. Dynamic Plug-in Audit\n(wayweave-validator)" .-> Ext["Any 4th External Open Agentic Site\n(e.g. Tidewhistle Guesthouse)"]
```

---

## 2. Three-Round Cross-Origin Negotiation & Cryptographic Trust

```mermaid
sequenceDiagram
  participant B as Browser (WayWeave Hub)
  participant V as VisaDesk (:8091)
  participant S as LocalStay (:8092)
  participant T as LocalTours (:8093)

  B->>V: GET /agent-manifest.json (CORS *) + checkVisaReadiness(ID->JP, 6d)
  V-->>B: Visa Waiver verdict + 4 required docs + ECDSA P-256 signature

  B->>S: Round 1 — Intent (JP, 6 nights, 2 pax, target $720)
  S-->>B: Round 2 — Direct Counter-Offer ($735, -15% vs OTA)
  B->>S: Round 3 — 6-night commitment + LocalTours bundle + Visa letter needed
  S-->>B: Accepted Floor Direct Rate ($708, Save $172) + Hold Code + ECDSA P-256 signature

  B->>T: Direct Co-op Bundle (JP, 2 pax, tour + KIX transfer)
  T-->>B: 12% Bundle Quote ($184, Save $46) + Hold Code + ECDSA P-256 signature

  B->>B: Verify all 3 ECDSA P-256 signatures via window.crypto.subtle -> Render Printable Dossier
```

---

## 3. Privacy & Security Boundaries

1. **`sly_data` Deny-by-Default Boundary:** Only non-identifying trip parameters (`passportCode`, `destinationCode`, `nights`, `guests`, `targetBudgetUsd`) cross origin boundaries. Full names, passport numbers, dates of birth, and email addresses are never requested or transmitted.
2. **Browser-Native Cryptography (`Web Crypto API`):** Each peer quote is canonicalized and signed with an ephemeral **ECDSA P-256 (SHA-256)** keypair and verified inside the Hub via `crypto.subtle.verify()`, proving tamper-evident cross-origin offer integrity with zero server infrastructure.
3. **Dual-Standard Interoperability:**
   - **WWAW MVP Profile 0.3:** Every site publishes `agent-manifest.json`, resolved Neuro SAN `<network>.network.json`, `links.json`, `.well-known/nsdeploy*.json`, `runtime/index.js`, `site-actions.js`, and `bridge/action-bridge.html`.
   - **W3C WebMCP (`navigator.modelContext`):** WayWeave Hub registers its high-level coordination tools (`weave_direct_trip`, `audit_agentic_site`) with `navigator.modelContext.registerTool` when supported by the browser, exposing a graceful status indicator when running in standard browsers.

---

## 4. Reusable Building Block (`packages/wayweave-validator`)

`packages/wayweave-validator/index.js` is a zero-dependency ES module usable in both Node.js (`npm run verify`) and the browser (Tab 3: Protocol Inspector). It validates:
- `agent-manifest.json` required fields (`brand`, `networks[]`, `front_man`, `hocon`, `llm_router`, `peer_policy`, `linking`, `deployment`, `actions`)
- Resolved Neuro SAN network JSON (`metadata`, `tools[]`, unique agent names, `front_man` resolution, cross-domain peer URLs)
- Live HTTP `Access-Control-Allow-Origin` CORS headers
- Presence of `runtime/index.js`, `links.json`, `.well-known/nsdeploy-agent.json`, and `bridge/action-bridge.html`
