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

WayWeave was built to prove the thesis of the **Open Agentic Web (WWAW MVP Profile 0.3)**: independent local websites can publish lightweight, data only agent definitions over standard HTTPS and CORS, letting a visitor's own browser coordinate compliance and direct negotiation with zero central server and zero personal identity data leaving the device.

## What It Does
WayWeave is a **4 origin Open Agentic Web ecosystem** running completely in the browser:

1. **WayWeave Hub (`wayweave.mentarich.com`):** The traveler's coordinator. Pick from **197 world passports and 197 destinations**, set nights, travelers, and stay budget, and watch your browser orchestrate three independent websites in parallel alongside live public APIs (real capital city metadata, live USD to local currency FX rates via `open.er-api.com`, and live capital weather via Open-Meteo).
2. **VisaDesk (`visadesk.mentarich.com`):** Public entry compliance peer. Evaluates visa status, maximum stay limits, lead times, government fees, and document checklists across 197 countries using only ISO 2 country codes (`sly_data` zero PII boundary).
3. **LocalStay (`localstay.mentarich.com`):** Independent boutique stay cooperative covering flagship curated stays plus dynamic direct cooperative quotes worldwide. Runs a visible 3 round direct rate negotiation eliminating platform commissions and includes a visa booking confirmation letter.
4. **LocalTours (`localtours.mentarich.com`):** Independent local guides and private airport transfer cooperative offering direct bundle pricing worldwide.
5. **Reusable Building Block (`packages/wayweave-validator`):** A zero dependency ES module (Node and browser) that audits any public URL against WWAW MVP Profile 0.3, CORS, Neuro SAN network definitions, runtime availability, and action bridges. Available live in the **Protocol Inspector** tab.

## How We Built It
- **WWAW MVP Profile 0.3 Compliance:** Every one of the 4 origins publishes `agent-manifest.json`, resolved Neuro SAN `<network>.network.json`, `links.json`, `.well-known/nsdeploy*.json`, Cognizant's official `runtime/`, `site-actions.js`, and `bridge/action-bridge.html`.
- **Dual Standard Readiness:** Alongside WWAW MVP 0.3, WayWeave registers coordination tools via **W3C WebMCP (`navigator.modelContext`)** with graceful fallback.
- **Browser Native Cryptography:** Quotes and compliance verdicts are signed and verified in the browser with **Web Crypto API (ECDSA P-256 / SHA-256)**, displaying verifiable fingerprints on each offer.
- **Zero Cost Static Hosting:** Deployed across 4 independent Cloudflare Pages origins with open CORS headers (`_headers`) and Bring Your Own Key (BYOK) LLM support (Mozilla Otari, OpenRouter free tier, OpenAI, Anthropic, or local Ollama).

## Challenges We Ran Into
- Coordinating true cross origin discovery across 4 separate HTTPS origins required strict CORS configuration (`_headers`) and parallelized `Promise.all` manifest audits so the experience loads in under a second.
- Designing a calm editorial travel interface that avoids overwhelming travelers with protocol internals while still giving technical judges instant access to the live constellation graph, 3 round negotiation transcript, ECDSA proofs, and raw wire traces.

## Accomplishments That We Are Proud Of
- All 4 independent HTTPS origins pass automated MVP Profile 0.3 conformance checks with **0 failures and 0 warnings**.
- Works immediately with zero API key in the main Direct Trip tab, while supporting full live LLM multi site orchestration with explicit visitor consent cards in the BYOK Agent Chat tab.
- Ships a clean, zero dependency open source conformance auditor (`packages/wayweave-validator`) that any Open Agentic Web builder can reuse.

## What Is Next for WayWeave
- Expanding `LocalStay` and `LocalTours` so real independent guesthouses and local guides can generate their own static `agent-manifest.json` bundle in 60 seconds.
- Adding direct calendar availability webhooks and signed direct booking confirmation PDFs.

---

## 2.5 Minute Demo Video Script (Timed Shot List)

- **0:00 to 0:20 (The Problem & Hook):**
  - *Screen:* Open `https://wayweave.mentarich.com/` (desktop 1440x900).
  - *Narration:* "Small boutique hotels and local guides lose up to 20% to centralized booking platforms, while travelers still juggle visa rules manually. WayWeave solves both using the Open Agentic Web: four independent static websites communicating directly inside your browser with zero central server."
- **0:20 to 1:05 (Live Parallel Cross Origin Weave):**
  - *Screen:* Select a passport (e.g. Indonesia or US) and destination (e.g. Japan or Bali), set nights & budget, click **Plan Direct Trip**. Scroll smoothly through VisaDesk entry compliance, LocalStay direct rate & savings, LocalTours bundle, Total Ledger, and **Print or Save PDF**.
  - *Narration:* "In under a second, my browser audits and queries three separate domains in parallel: VisaDesk checks entry rules without ever seeing my name or passport number, LocalStay negotiates a direct rate below typical platform pricing, and LocalTours quotes a local guide and airport transfer bundle."
- **1:05 to 1:40 (Under the Hood: Constellation, 3 Round Negotiation & ECDSA):**
  - *Screen:* Click **Inspect Protocol +** at the bottom. Show the live 3 origin constellation, the 3 round negotiation log, ECDSA P-256 verified fingerprints, and cross origin wire trace.
  - *Narration:* "Opening the protocol drawer shows the live cross origin constellation, the 3 round direct negotiation transcript, and browser native ECDSA P-256 verification on every peer quote."
- **1:40 to 2:10 (Official MVP 0.3 BYOK Agent Chat):**
  - *Screen:* Click **BYOK Agent Chat** tab. Show `Connect with OpenRouter` / `Connect with Otari`, send a natural language trip request, and approve a cross origin peer consent card.
  - *Narration:* "In BYOK Agent Chat, Cognizant's official MVP 0.3 runtime lets any visitor connect Mozilla Otari or OpenRouter's free model to orchestrate the same three peer websites with explicit consent."
- **2:10 to 2:30 (Reusable Building Block & 3 Independent Peer Sites):**
  - *Screen:* Click **Protocol Inspector**, click **Run MVP 0.3 Audit** (showing `PASS, 0 warn, 0 fail`), then flash `visadesk.mentarich.com`, `localstay.mentarich.com`, and `localtours.mentarich.com`.
  - *Narration:* "Finally, our open source `wayweave-validator` audits any public Open Agentic Website for MVP 0.3 conformance and CORS right in the browser. Zero backend, zero platform fees, built for the Open Agentic Web."
