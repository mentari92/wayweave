# Devpost Submission Package: WayWeave

**Project Name:** WayWeave  
**Tagline:** Verify entry rules directly across 197 countries with zero middlemen, zero PII, explicit consent before contact, and verifiable SHA-256 Visa Dossier receipts.  
**Live Hub URL:** https://wayweave.mentarich.com/  
**Live Receipt Verifier:** https://wayweave.mentarich.com/verify.html  
**Demo Video:** https://youtu.be/Zvlib_SVFsA  
**Official `cognizant-ai-labs/agentic-web` Directory PR:** https://github.com/cognizant-ai-labs/agentic-web/pull/311  
**Live Peer 1 (VisaDesk — Core Entry Compliance):** https://visadesk.mentarich.com/  
**Live Peer 2 (LocalStay — Sample Local Provider):** https://localstay.mentarich.com/  
**Live Peer 3 (LocalTours — Sample Local Provider):** https://localtours.mentarich.com/  

---

## Inspiration
Entry and visa rules are the one piece of travel data that is published independently by **197 sovereign authorities**, changes constantly, and carries real legal consequences if wrong (denied boarding or refused entry). Centralized travel aggregators frequently display stale requirements while collecting sensitive passport and identity details on central servers.

WayWeave was built to prove why **the Open Agentic Web (WWAW MVP Profile 0.3)** is an architectural necessity for sovereign entry compliance: a traveler's own browser should ask each independent origin directly after explicit user consent, exchange only ISO-2 country codes (`0 PII`), and assemble a verifiable Visa Dossier without a central middleman.

## What It Does
WayWeave is a **4-origin Open Agentic Web ecosystem** running completely in the browser:

1. **WayWeave Hub (`wayweave.mentarich.com`):** The traveler's browser-native coordinator across **197 passports and 197 destinations**. Enforces a **WWAW MVP 0.3 §8 Consent-Before-Contact Gate** (zero peer manifests or iframes load before approval, with per-origin toggles and session revocation), queries approved origins in parallel via isolated `action-bridge.html` `MessageChannel` bridges, enriches the brief with three free live public APIs (real capital metadata via jsDelivr `world-countries`, live FX via `open.er-api.com`, and live capital weather via Open-Meteo geocoding + forecast), and exports a **1-page A4 printable Visa Dossier PDF** plus **verifiable 64-hex SHA-256 Receipt JSON** (`verify.html`).
2. **VisaDesk (`visadesk.mentarich.com` — Core Authority Peer):** Evaluates indicative entry rules across 197 countries using only ISO-2 country codes (`sly_data` zero PII boundary): visa status, max-stay duration arithmetic (flagging `STAY EXCEEDS LIMIT` when planned nights exceed the legal waiver cap), processing lead times, government fees, and required document checklists (travelers are prompted to verify with embassies).
3. **LocalStay (`localstay.mentarich.com` — Sample Local Provider):** Supporting simulated boutique stay cooperative demonstrating how independent local accommodations plug into the same open protocol with budget-aware rate lookup and indicative visa booking letters.
4. **LocalTours (`localtours.mentarich.com` — Sample Local Provider):** Supporting simulated local guides and airport transfer cooperative demonstrating direct local bundle quotes over the same protocol.
5. **Open External Peer Caller & Reusable CLI (`packages/wayweave-validator`):** An MIT-licensed, zero-dependency ES module and CLI (`node packages/wayweave-validator/cli.mjs <url> [--json]`) that audits any public Open Agentic Website URL against WWAW MVP Profile 0.3. Inside the **Protocol Inspector** tab, visitors can audit any external WWAW URL, approve explicit per-origin consent, discover its live action catalog via `action-bridge.html`, and invoke actions with verifiable SHA-256 receipts.

## How We Built It
- **Consent Before Contact (WWAW MVP 0.3 §8):** No third-party manifest or bridge iframe loads on page open. The consent card lists each peer origin, exact action names, and the zero-PII ISO-2 data boundary before any outbound call, and records the approval in the wire trace and PDF.
- **True Origin Isolation:** Every peer executes inside its own HTTPS origin via Cognizant's `ActionBridgeClient` (`bridge/action-bridge.html` sandboxed iframe + `MessageChannel`). WayWeave Hub never imports executable JavaScript from peer origins, keeping Hub storage and BYOK API keys isolated under `script-src 'self'` CSP headers across all 4 origins.
- **Verifiable Raw-Payload SHA-256 Receipts + Build-Time ECDSA P-256 Origin Attestations (`verify.html`):** Each peer's raw JSON response string is hashed in the browser with Web Crypto `SHA-256` before hub display enrichment, and each peer origin publishes an offline-signed ECDSA P-256 attestation (`/.well-known/wayweave-attestation.json`) paired with its public JWK (`/.well-known/wayweave-jwk.json`, private keys never shipped to browsers). Both payload SHA-256 hashes and ECDSA P-256 origin signatures are verified live in the browser and independently at `https://wayweave.mentarich.com/verify.html`.
- **Privacy Boundary:** In Direct Trip mode, zero personal identity data leaves the browser (only ISO-2 country codes). In BYOK Agent Chat mode, chat prompts go directly from the visitor's browser to the visitor's chosen LLM provider (Mozilla Otari, OpenRouter free tier, OpenAI, Anthropic, or local Ollama).
- **Zero-Cost Static Hosting:** Deployed across 4 independent Cloudflare Pages origins with hardened HTTP security headers (`HSTS`, `CSP`, `X-Frame-Options`, `Permissions-Policy`, `nosniff`, `/runtime/sandbox-worker.js` CSP, and open CORS `*`).

## Challenges We Ran Into
- Enforcing strict Consent-Before-Contact meant hydrating all 197 country dropdowns locally (`countries-iso.js`) so the page requires zero third-party network requests until the visitor clicks Approve.
- Enforcing real cross-origin execution isolation required routing all Direct Trip peer queries through each peer's `bridge/action-bridge.html` `MessageChannel` bridge instead of cross-origin ES module imports.
- Making SHA-256 receipts genuinely verifiable by judges required hashing the exact raw bridge JSON before hub enrichment and shipping a standalone verifier (`verify.html`) to recompute the 64-hex hash.

## Accomplishments That We Are Proud Of
- All 4 independent HTTPS origins pass Cognizant's official Stage 1 conformance checker (`node conformance/check_site.mjs`, published files + live headless Chrome page check) AND `wayweave-validator` MVP Profile 0.3 checks with **0 failures and 0 warnings**, running Cognizant's official unmodified `runtime/`.
- Registered all 4 origins upstream in `cognizant-ai-labs/agentic-web` (`docs/agentic_websites.md`, PR #311).
- Enforces explicit Consent-Before-Contact, true origin isolation, and independently verifiable 64-hex SHA-256 receipts with zero central server and $0 infrastructure cost.
- Ships an MIT-licensed, zero-dependency conformance auditor (`packages/wayweave-validator`) for the Open Agentic Web community.

## What Is Next for WayWeave
- Connecting `VisaDesk` directly to official government/embassy open-data feeds as authorities adopt WWAW manifests.
- Publishing `wayweave-validator` to npm and as a reusable GitHub Action for automated WWAW MVP 0.3 CI checks.
- Contributing a remote deployed-site checker and `/bridge/*` CSP hardening spec delta upstream to `cognizant-ai-labs/agentic-web`.
