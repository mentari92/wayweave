# Product Requirements Document (PRD) — WayWeave

**Product Name:** WayWeave  
**Tagline:** *Visa-Ready Direct Travel on the Open Agentic Web*  
**Version:** 1.0 (Competition Release)  
**Target Competition:** Cognizant Open Agentic Web Challenge (Deadline: January 11, 2027 · 8:00 AM PST)  
**Spec Target:** Worldwide Agentic Web (WWAW) MVP Profile 0.3 + W3C WebMCP (`navigator.modelContext`)  
**Repository Root:** `/Users/mentarirahman/Documents/WayWeave`

---

## 1. Executive Summary & Competition Alignment

WayWeave is a browser-native, multi-origin Open Agentic Web ecosystem that lets travelers plan, verify entry compliance, and negotiate direct local stays and experiences across **four independent static websites** — with **zero central travel platform, zero backend servers, and zero personal identity data (PII) leaving the browser**.

### Mapping Directly to the 4 Official Judging Criteria (25% Each)

| Judging Criterion (25%) | How WayWeave Wins |
|---|---|
| **1. Technological Implementation** | 100% WWAW MVP Profile 0.3 compliant across 4 independent origins (`agent-manifest.json`, resolved Neuro SAN `.network.json`, `links.json`, `.well-known/`, official `runtime/`, cross-origin `action-bridge.html`, CORS `*`) + **Web Crypto ECDSA P-256** quote signing + **3-round live negotiation** + **W3C WebMCP** dual-standard registration. |
| **2. Design** | Editorial luxury travel dossier & boarding-pass interface (Kinfolk/Monocle warmth + Swiss timetable precision), bespoke golden-hour travel photography, animated Cross-Origin Mesh Constellation, tactile Visa Stamp & Printable Dossier PDF, zero generic AI-slop templates. |
| **3. Potential Impact** | Solves a universal real-world economic friction (15–25% OTA commission hurting local hospitality/guides + fragmented visa checks) AND ships **`packages/wayweave-validator`**, a zero-dependency open-source MVP 0.3 & CORS conformance auditor reusable by the entire community. |
| **4. Quality of the Idea** | Moves far beyond single-site chatbots by weaving **regulatory compliance (VisaDesk)** + **commercial direct negotiation (LocalStay)** + **local cooperative bundling (LocalTours)** in a single browser session without a central intermediary. |

---

## 2. Problem Statement

1. **Platform Silos & Commission Drain:** Small local ryokans, boutique villas, and independent local guides lose 15–25% of every booking to centralized OTA platforms and have no way for AI agents to negotiate direct rates with them.
2. **Fragmented Entry Compliance:** Travelers must manually cross-check visa rules, lead times, and required booking confirmation letters across separate government portals before committing to stays.
3. **Privacy Exposure:** Centralized AI travel planners require users to upload sensitive travel details to proprietary servers.

**Why Open Agentic Web Is Essential Here:**  
No single centralized server owns the relationship. Each local business or compliance authority publishes a static, $0-cost Open Agentic Website (`agent-manifest.json` + `.network.json` + `action-bridge.html`). The visitor's browser acts as the sovereign orchestrator.

---

## 3. System Architecture (4 Independent Static Origins)

| Origin (Local Dev) | Site Folder | Role | Exposed Agent Tools |
|---|---|---|---|
| `http://localhost:8090/` | `sites/wayweave-hub` | **Coordinator Hub:** Traveler UI, Live Mesh Constellation, Multi-Round Negotiator, Official MVP 0.3 BYOK Chat, Protocol Inspector & External Peer Plug-in | `get_trip_preferences`, `list_connected_peers` |
| `http://localhost:8091/` | `sites/visa-desk` | **Peer 1 — VisaDesk:** Deterministic passport-to-destination visa rules, document checklists, lead times, government fees (`sly_data` zero-PII boundary) | `list_supported_corridors`, `check_visa_readiness` |
| `http://localhost:8092/` | `sites/local-stay` | **Peer 2 — LocalStay:** Boutique accommodation catalog, multi-round direct-rate negotiation, visa-ready confirmation letter & hold code | `search_direct_stays`, `negotiate_direct_quote` |
| `http://localhost:8093/` | `sites/local-tours` | **Peer 3 — LocalTours:** Independent local guides & airport transfers with direct cooperative bundle discounts | `list_local_experiences`, `quote_direct_bundle` |

### Shared Packages
- **`packages/runtime`:** Official Cognizant WWAW MVP 0.3 in-browser runtime (synced to all 4 sites via `npm run sync`).
- **`packages/wayweave-validator`:** Zero-dependency ES module (Browser + Node 18+) auditing any public URL for MVP Profile 0.3 conformance, CORS headers, resolved Neuro SAN network JSON, `links.json`, `runtime/index.js`, and `bridge/action-bridge.html`.

---

## 4. Functional Requirements

### F1 — Interactive Live Cross-Origin Mesh Constellation
- Visually maps `WayWeave Hub (:8090)` connected to `VisaDesk (:8091)`, `LocalStay (:8092)`, `LocalTours (:8093)`, and any plugged-in 4th external peer.
- Animates live signal pulses along curved paths during discovery and negotiation, displaying real HTTP round-trip latency (`ms`), CORS verification status, and clickable raw JSON payload inspection.

### F2 — 3-Round Live Autonomous Negotiation Engine
- Replaces single-shot static pricing with a visible 3-round cross-origin negotiation transcript:
  - **Round 1 (Discovery & Intent):** Coordinator fetches peer manifest, verifies CORS & MVP 0.3 compliance, and submits traveler's nights, guests, and target stay budget.
  - **Round 2 (Direct Counter-Offer):** LocalStay evaluates stay length and responds with a direct counter-offer + direct perks (eliminating platform markup).
  - **Round 3 (Bundle Leverage & Acceptance):** Coordinator combines stay duration + LocalTours transfer bundle + visa confirmation requirement to unlock the peer's floor direct rate and hold code.

### F3 — Zero-PII Visa & Entry Compliance (`sly_data` Boundary)
- Supports 7 passports (`ID`, `US`, `GB`, `SG`, `AU`, `DE`, `IN`) across 5 corridors (`JP`, `ID`, `SG`, `PT`, `KR`).
- Enforces `sly_data` deny-by-default: only ISO-2 country codes, nights, guests, and target budget cross origins. Zero names, passport numbers, dates of birth, or emails are collected or transmitted.

### F4 — Browser-Native Cryptographic Quote Verification (Web Crypto API)
- Generates an ephemeral ECDSA P-256 keypair per peer session via `window.crypto.subtle`, signs the negotiated quote/compliance payload, and verifies the cryptographic signature inside `WayWeave Hub`.
- Displays a verifiable **`ECDSA P-256 Verified`** badge and truncated signature fingerprint on each accepted peer offer.

### F5 — Tactile Boarding-Pass Dossier, Day-by-Day Timeline & Print/PDF Export
- Renders the final woven output as a cohesive editorial travel dossier:
  - Animated ink stamp (`VISA WAIVER CLEARED` / `e-VOA READY` / `VISA REQUIRED`)
  - Perforated boarding-pass summary strip (`ID → JP`, Total Direct Cost, Total Saved vs OTA, Hold Codes)
  - Visual Day-by-Day Itinerary combining Arrival Transfer, Boutique Stay, and Local Cultural Experience with bespoke editorial photography
  - One-click **Print / Save Visa-Ready Dossier PDF** (`window.print()` with dedicated clean `@media print` stylesheet).

### F6 — Official Cognizant MVP 0.3 Live BYOK Agent Chat
- Dedicated tab mounting Cognizant's official `runtime/index.js` so judges with a Mozilla Otari, OpenRouter, or OpenAI-compatible API key can chat directly with `wayweave_concierge` and approve live cross-origin peer consent cards.

### F7 — Protocol Inspector & "Plug a 4th External Agent URL" + W3C WebMCP
- Powered by `packages/wayweave-validator`: judges can paste **any** Open Agentic Website URL (including Cognizant's Tidewhistle Guesthouse or their own site) to run a live MVP 0.3 + CORS audit AND attach it dynamically as a 4th node on the Constellation Graph.
- Registers WayWeave tools via `navigator.modelContext` (W3C WebMCP) when supported by the browser, with a clean runtime indicator.

---

## 5. Visual Design & Brand Direction

Detailed visual tokens live in [DESIGN.md](file:///Users/mentarirahman/Documents/WayWeave/DESIGN.md) and the 4-screen visual blueprint in [wayweave.pen](file:///Users/mentarirahman/Documents/WayWeave/wayweave.pen).

- **Palette (BaZi-Aligned: Yi Wood in Winter → Fire + Warm Earth + Sunlit Wood):**
  - Warm Paper Canvas `#F7F2E8` · Elevated Ivory `#FFFDF8` · Deep Espresso Ink `#1F1611` · Fine Sand Rule `#DDD2C0`
  - Primary Action (**Fire**): `#C2410C` / `#EA580C`
  - Peer 1 VisaDesk (**Sunlit Olive Wood**): `#3F6212`
  - Peer 2 LocalStay (**Warm Ochre Earth**): `#B45309`
  - Peer 3 LocalTours (**Warm Ruby Fire**): `#BE123C`
- **Typography:** `Newsreader` (editorial serif display), `Plus Jakarta Sans` (UI controls), `JetBrains Mono` (origins, hold codes, wire traces, ECDSA fingerprints).
- **Photography:** 4 bespoke cohesive warm golden-hour editorial photographs stored locally in `/assets/images/` (zero external CDN dependency).

---

## 6. Non-Functional Requirements & Stage One Gate

- **Stage One Pass/Fail Compliance:** Every site must pass `npm run verify` with **0 failures and 0 warnings** (`agent-manifest.json`, `<network>.network.json`, `links.json`, `.well-known/nsdeploy-agent.json`, `runtime/index.js`, `bridge/action-bridge.html`, and `Access-Control-Allow-Origin: *`).
- **Zero-Cost Static Deployment:** Deployable for `$0` across 4 separate Cloudflare Pages projects (using included `_headers` files) or GitHub Pages.
- **Zero-Key Instant Experience:** Judges must be able to experience the full live cross-origin mesh, 3-round negotiation, ECDSA verification, and printable dossier in **under 5 seconds** without needing to paste an API key first, while still offering full live BYOK LLM orchestration in Tab 2.
- **Responsive & Accessible:** Clean reflow down to 375px mobile, AA contrast ratios, keyboard-navigable tabs and controls.

---

## 7. Post-Hackathon Business Reuse (GetDocuTrip)

- WayWeave ships as a 100% independent, newly built open-source project for the hackathon (zero overlap or conflict with `flights.getdocutrip.com`).
- Post-competition, the Visa & Trip Readiness Dossier can be deployed as a $0-server lead magnet on `getdocutrip.com` with a direct CTA funnel to `flights.getdocutrip.com` for flight price comparison.

---

## 8. Execution & Submission Milestones

1. **M1 — Spec & Scaffold (Done):** Official runtime synced, 4 origins verified (`18/18`, `17/17`, `17/17`, `17/17` PASS), 4 editorial photos + 4-screen Pen.dev mockup complete.
2. **M2 — Flagship UI & Tech Upgrade (Next):** Implement full editorial design, 4 bespoke photos, animated Constellation Graph, 3-round negotiation engine, Web Crypto ECDSA P-256 verification, WebMCP registration, printable Visa Dossier PDF, and dynamic 4th-peer plug-in across all 4 sites.
3. **M3 — Production Multi-Origin Deploy:** Deploy all 4 sites to 4 live HTTPS Cloudflare Pages origins (`wayweave-hub`, `wayweave-visa`, `wayweave-stay`, `wayweave-tours`) with live CORS verification.
4. **M4 — Demo Video & Devpost Submission (Before Jan 11, 2027):** Record tight 2.5-minute walkthrough video and submit with public repo, live URLs, and reusable `wayweave-validator` documentation.
