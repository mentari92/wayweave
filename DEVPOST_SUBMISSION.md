# Devpost Submission Package: WayWeave

**Project Name:** WayWeave  
**Tagline:** Check your visa. Negotiate direct. Travel local on the Open Agentic Web.  
**Live Hub URL:** https://wayweave.mentarich.com/  
**Live Peer 1 (VisaDesk):** https://visadesk.mentarich.com/  
**Live Peer 2 (LocalStay):** https://localstay.mentarich.com/  
**Live Peer 3 (LocalTours):** https://localtours.mentarich.com/  

---

## Inspiration
Travel planning today is split between centralized OTA platforms that take 15% to 25% commissions from small local stays and guides, and fragmented government visa portals that travelers have to cross check manually. Most AI travel tools just wrap another centralized server around those same silos.

WayWeave was built to prove the thesis of the **Open Agentic Web (WWAW MVP Profile 0.3)**: independent local websites can publish lightweight agent definitions and origin-isolated action bridges over standard HTTPS and CORS, letting a visitor's own browser coordinate compliance and direct negotiation with zero central server.

## What It Does
WayWeave is a **4 origin Open Agentic Web ecosystem** running completely in the browser:

1. **WayWeave Hub (`wayweave.mentarich.com`):** The traveler's coordinator. Pick from **197 world passports and 197 destinations**, set nights, travelers, and stay budget, and watch your browser orchestrate three independent HTTPS origins in parallel via isolated `action-bridge.html` `MessageChannel` bridges alongside three free live public APIs (real capital city metadata via jsDelivr `world-countries`, live USD to local currency FX rates via `open.er-api.com`, and live weather at the geocoded capital via `Open-Meteo`).
2. **VisaDesk (`visadesk.mentarich.com`):** Public entry compliance reference peer across 197 countries. Evaluates indicative visa status, maximum stay limits (flagging `STAY EXCEEDS LIMIT`), lead times, government fees, and document checklists using only ISO-2 country codes (`sly_data` zero PII boundary; travelers are prompted to verify with embassies).
3. **LocalStay (`localstay.mentarich.com`):** Simulated independent boutique stay cooperative covering flagship curated stays plus global cooperative quotes. Runs budget-aware direct rate negotiation eliminating simulated OTA commissions and includes an indicative visa booking confirmation letter.
4. **LocalTours (`localtours.mentarich.com`):** Simulated independent local guides and private airport transfer cooperative offering direct bundle pricing worldwide.
5. **Reusable Building Block (`packages/wayweave-validator`):** A zero dependency ES module (Node 18+ and browser) that audits any public URL against WWAW MVP Profile 0.3 manifest rules, CORS headers, Neuro SAN network definitions, runtime availability, and action bridges. Available live in the **Protocol Inspector** tab.

## How We Built It
- **True Origin Isolation (WWAW MVP Profile 0.3):** Every peer executes inside its own HTTPS origin via Cognizant's `ActionBridgeClient` (`bridge/action-bridge.html` sandboxed iframe + `MessageChannel`). WayWeave Hub never imports executable JavaScript from peer origins, keeping Hub storage and BYOK API keys isolated under `script-src 'self'` CSP headers.
- **Privacy Boundary:** In Direct Trip mode, zero personal identity data leaves the browser (only ISO-2 country codes). In BYOK Agent Chat mode, chat prompts are sent directly from the visitor's browser to the visitor's chosen LLM provider (Mozilla Otari, OpenRouter free tier, OpenAI, Anthropic, or local Ollama).
- **WebMCP (W3C Community Group Draft) Readiness:** Alongside WWAW MVP 0.3, WayWeave registers coordination tools via `navigator.modelContext` when available.
- **Browser Native Payload Digests:** Each peer's quote or compliance verdict is hashed in the browser with **Web Crypto API (`SHA-256`)** exactly as received over its bridge, before any display enrichment, so the same peer answer always yields the same digest on screen and in the 1-page printable A4 Visa Dossier PDF. Digests are unsigned integrity receipts, not peer signatures.
- **Zero Cost Static Hosting:** Deployed across 4 independent Cloudflare Pages origins with hardened HTTP security headers (`HSTS`, `CSP`, `X-Frame-Options`, `Permissions-Policy`, `nosniff`) and open CORS headers (`_headers`).

## Challenges We Ran Into
- Enforcing real cross-origin execution isolation across 4 separate HTTPS origins without leaking Hub `localStorage` privileges required routing all Direct Trip peer queries through each peer's `bridge/action-bridge.html` `MessageChannel` bridge instead of cross-origin ES module imports.
- Keeping the experience responsive on slow networks required racing external public APIs against a strict timeout and retrying failed CDN fetches cleanly.
- Designing a calm editorial travel interface and 1-page A4 printable PDF dossier while still giving technical judges instant access to the live constellation graph, bridge wire trace, SHA-256 digests, and Protocol Inspector.

## Accomplishments That We Are Proud Of
- All 4 independent HTTPS origins pass `wayweave-validator` automated MVP Profile 0.3 conformance checks with **0 failures and 0 warnings**.
- Works immediately with zero API key in the main Direct Trip tab, while supporting full live LLM multi-site orchestration with explicit visitor consent cards in the BYOK Agent Chat tab.
- Ships a clean, MIT-licensed, zero dependency conformance auditor (`packages/wayweave-validator`) that any Open Agentic Web builder can reuse.

## What Is Next for WayWeave
- Replacing the simulated LocalStay and LocalTours cooperative catalogs with a 60-second static `agent-manifest.json` generator for real independent guesthouses and local guides.
- Publishing offline-signed JWK public keys in peer manifests for verifiable cross-origin cryptographic signatures on static inventory.

---

## Demo Video Draft Shot List (the published cut is 1:50 and follows Indonesia to Japan)

- **0:00 to 0:20 (The Problem & Hook):**
  - *Screen:* Open `https://wayweave.mentarich.com/` (desktop 1440x900).
  - *Narration:* "Travel planning today has two broken halves. Independent guesthouses and local guides lose up to twenty percent of their revenue to centralized booking platforms, while travelers still cross check visa rules across fragmented portals. WayWeave fixes both using the Open Agentic Web. It is a four origin ecosystem running completely inside your browser, with zero central server and zero personal identity data leaving your device."
- **0:20 to 0:55 (Live Parallel Cross-Origin Weave & 3 Live APIs):**
  - *Screen:* Click preset `ID to Egypt (6d)`. Scroll smoothly through VisaDesk, LocalStay (Cairo Heritage Guesthouse + live EGP conversion), LocalTours, and Total Ledger (live Cairo weather).
  - *Narration:* "Let me run a live trip from Indonesia to Egypt for six nights and two travelers. In under a second, my browser queries three independent HTTPS domains in parallel through isolated action bridges. VisaDesk evaluates entry rules across one hundred ninety seven countries using only ISO country codes. LocalStay runs a budget aware direct rate negotiation, LocalTours bundles a local guide and airport transfer, and three free live public APIs add real capital metadata, live currency conversion to Egyptian pounds, and current weather in Cairo."
- **0:55 to 1:15 (Stay Exceeds Limit & 1-Page A4 PDF Dossier):**
  - *Screen:* Switch to Indonesia -> Japan, 20 nights -> show red `STAY EXCEEDS LIMIT` stamp. Then show 1-page A4 PDF print preview.
- **1:15 to 1:40 (Under the Hood: Isolated Bridges & SHA-256 Digests):**
  - *Screen:* Click **Inspect Protocol +**. Show the 3-origin constellation with real bridge timings, negotiation log, SHA-256 digests, and `postMessage` wire trace.
- **1:40 to 2:05 (Official MVP 0.3 BYOK Agent Chat & Protocol Inspector):**
  - *Screen:* Click **BYOK Agent Chat** tab, show OpenRouter free tier + Consent Card. Then click **Protocol Inspector** tab and show all 4 origins passing `wayweave-validator` with 0 warnings and 0 failures.
- **2:05 to 2:15 (Closing):**
  - *Screen:* Return to Hero `wayweave.mentarich.com`.
