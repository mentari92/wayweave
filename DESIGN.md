# WayWeave — DESIGN.md

## 1. Identity & Character
- **Product:** WayWeave — Visa-Ready Direct Travel on the Open Agentic Web (MVP Profile 0.3).
- **Visual Metaphor:** **Editorial Travel Dossier meets Modern Boarding Pass** (Monocle / Kinfolk print warmth + Swiss timetable precision).
- **Anti-Slop Stance:** Zero generic dark SaaS headers, zero decorative pill-badge stacks, zero copy-paste 3-column feature cards, zero neon/blue-purple AI gradients, zero lucide/emoji clutter.
- **Liveliness Dials:** ENERGY 2 · RHYTHM 3 (asymmetric editorial flow) · MOTION 1 (crisp, purposeful transitions only).

## 2. BaZi-Aligned Color System (Yi Wood in Winter -> Fire + Warm Earth + Sunlit Wood)
Capped to 3 core roles + 1 primary Fire accent:
- **Canvas Ground (Warm Paper / Earth):** `#F7F2E8`
- **Elevated Paper (Card / Dossier Sheet):** `#FFFDF8`
- **Primary Ink (Deep Roasted Espresso-Earth):** `#1F1611`
- **Secondary Ink (Warm Umber):** `#6B584B`
- **Hairline Rule (Fine Sand Border):** `#DDD2C0`
- **Primary Accent (Fire — Action & Decision Moment ONLY):** `#C2410C` (hover `#9A3412`)
- **Semantic Peer Identifiers (restrained, hairline/label only — never loud fills):**
  - Peer 1 · VisaDesk (Sunlit Olive Wood): `#3F6212`
  - Peer 2 · LocalStay (Warm Ochre Earth): `#B45309`
  - Peer 3 · LocalTours (Warm Ruby Fire): `#BE123C`
- **Dark Protocol Ledger (Trace / Live Wireframe Strip ONLY):** `#1E1510` with `#F5EBE0` text and `#FB923C` active signal.

## 3. Typography
- **Display / Editorial Headlines:** `Instrument Serif` or `Newsreader` (serif with real print character, tight tracking `-0.02em`).
- **UI Body & Controls:** `Plus Jakarta Sans` or `DM Sans` (clean geometric humanist, high legibility).
- **Protocol / Hold Codes / Origins / Figures:** `JetBrains Mono` (tabular numerals, crisp timetable feel).

## 4. Layout & Rhythm (Asymmetric, Not Template)
1. **Top Masthead (Light, Open, Editorial — NOT a heavy dark banner):**
   - Left: Wordmark `WayWeave` in serif + crisp 1-line descriptor.
   - Right: Subtle hairline navigation tabs (`Weave`, `BYOK Agent`, `Inspector`) + subtle manifest link. Separated by a single `1px solid #DDD2C0` rule.
2. **Hero Workspace (Split Asymmetric 12-col):**
   - **Left 4 cols (Boarding-Pass Trip Brief):** Clean paper form with hairline underlines/inputs, Passport → Destination route display (`ID → JP`), nights/guests/budget, single terracotta Fire CTA (`Weave 3 Peer Sites`), and compact `sly_data` zero-PII seal.
   - **Right 8 cols (Live Dossier & Cross-Origin Route Strip):**
     - Top: **Horizontal Editorial Route Ribbon** (minimalist schematic connecting `Hub :8090` → `VisaDesk :8091`, `LocalStay :8092`, `LocalTours :8093` with real-time status dots — NOT a dark chunky box).
     - Middle: **Editorial Ledger Summary** (large serif figures for Total Direct Cost & Direct Savings + Visa Verdict — separated by vertical hairlines, no boxy stat cards).
     - Below: **Asymmetric Peer Dossier Stack** — **VisaDesk** gets a full-width top compliance strip (because entry compliance gates the whole trip), followed by a 2-column split for **LocalStay** (direct negotiation) and **LocalTours** (guide & transfer bundle).
     - Bottom: Collapsible/compact **Protocol Wire Trace** in deep warm espresso (`#1E1510`) showing live cross-origin manifest & CORS audit lines.
