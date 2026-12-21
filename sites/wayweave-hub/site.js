// language: JavaScript (ES Module), file: sites/wayweave-hub/site.js, runtime: Browser
import { auditAgenticSite } from "./js/validator.js?v=20261212i";
import { PEER_ORIGINS } from "./js/config.js";
import { computeOfferDigest, computeReceiptChainRoot, fetchAndVerifyOriginAttestation } from "./js/crypto-trust.js?v=20261222a";
import { registerWebMcpTools } from "./js/webmcp.js?v=20261221a";
import { fetchLiveDestinationContext, formatLocalPrice } from "./js/live-data.js?v=20261213a";
import { PASSPORTS, DESTINATIONS } from "./js/countries-iso.js";
import { ActionBridgeClient } from "./runtime/action-transport.js";

const PEERS = { ...PEER_ORIGINS };
const CONSENT_STORAGE_KEY = "wayweave_consent_v1";
const RECEIPT_STORAGE_KEY = "wayweave_last_receipt";
const connectedExternalPeers = [];
let weaveRunId = 0;
let lastReceiptJson = "";

function esc(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// Consent-Before-Contact state (WWAW MVP 0.3 Section 8 MUST)
function getConsent() {
  try {
    const raw = sessionStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.approvedAt || !parsed?.origins) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveConsent(origins) {
  const state = {
    approvedAt: new Date().toISOString(),
    origins,
    approvedOrigins: Object.entries(origins)
      .filter(([, allowed]) => Boolean(allowed))
      .map(([k]) => PEERS[k]),
  };
  sessionStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(state));
  syncConsentUi(state);
  return state;
}

function revokeConsent() {
  sessionStorage.removeItem(CONSENT_STORAGE_KEY);
  for (const [, entry] of bridgeClients.entries()) {
    try { entry.client.dispose(); } catch {}
  }
  bridgeClients.clear();
  bridgeQueues.clear();
  syncConsentUi(null);
  const meshStatus = document.getElementById("mesh-status");
  if (meshStatus) meshStatus.textContent = "Consent revoked · 0 active peer bridges";
  const outExt = document.getElementById("out-ext");
  if (outExt) {
    outExt.textContent = connectedExternalPeers.length > 0
      ? `0 Active Bridges + ${connectedExternalPeers.length} Audited`
      : "0 Active Bridges";
  }
}

function syncConsentUi(state) {
  const gate = document.getElementById("consent-gate");
  const bar = document.getElementById("consent-bar");
  const barText = document.getElementById("consent-bar-text");
  if (!gate || !bar) return;
  if (state && state.approvedOrigins?.length > 0) {
    gate.hidden = true;
    bar.hidden = false;
    if (barText) {
      barText.textContent = `Consent approved (${state.approvedOrigins.length}/3 origins) at ${new Date(state.approvedAt).toLocaleTimeString([], { hour12: false })} · Zero PII`;
    }
  } else {
    gate.hidden = false;
    bar.hidden = true;
  }
}

// Persistent cross-origin ActionBridgeClient pool (iframe + MessageChannel per peer origin).
// Zero peer JavaScript executes in the Hub origin, and zero iframes load before user consent.
const bridgeClients = new Map();
const bridgeQueues = new Map();

function getBridgeClient(peerBase, brand) {
  let entry = bridgeClients.get(peerBase);
  if (!entry) {
    const client = new ActionBridgeClient(`${peerBase}bridge/action-bridge.html`, brand);
    const ready = client.connect(false).then(() => client).catch((err) => {
      bridgeClients.delete(peerBase);
      client.dispose();
      throw err;
    });
    entry = { client, ready };
    bridgeClients.set(peerBase, entry);
  }
  return entry.ready;
}

function callPeerAction(peerBase, brand, actionName, args = {}) {
  const prev = bridgeQueues.get(peerBase) || Promise.resolve();
  const next = prev.catch(() => {}).then(async () => {
    const client = await getBridgeClient(peerBase, brand);
    const requestId = `ww-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    try {
      return await client.request("execute", { name: actionName, args, requestId });
    } catch (err) {
      bridgeClients.delete(peerBase);
      client.dispose();
      throw err;
    }
  });
  bridgeQueues.set(peerBase, next);
  return next;
}

window.__WAYWEAVE_PEERS__ = [
  { role: "Visa & Entry-Docs", url: PEERS.visa },
  { role: "Direct Local Stay", url: PEERS.stay },
  { role: "Local Guides & Transfers", url: PEERS.tours },
];

// Tabs
for (const btn of document.querySelectorAll(".tab-btn")) {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`tab-${btn.dataset.tab}`)?.classList.add("active");
  });
}

const traceBox = document.getElementById("trace-box");
function logTrace(text, level = "ok") {
  const div = document.createElement("div");
  div.className = `trace-line trace-${level}`;
  const ts = new Date().toLocaleTimeString([], { hour12: false });
  div.textContent = `[${ts}] ${text}`;
  traceBox.appendChild(div);
  traceBox.scrollTop = traceBox.scrollHeight;
}

const pause = (ms) => new Promise((r) => setTimeout(r, ms));

function setBusyUi(busy) {
  const btn = document.getElementById("weave-btn");
  if (btn) btn.disabled = busy;
  for (const p of document.querySelectorAll(".trip-preset-btn")) {
    p.disabled = busy;
  }
}

function setPulse(active) {
  for (const id of ["pulse-visa", "pulse-stay", "pulse-tours"]) {
    document.getElementById(id)?.classList.toggle("running", active);
  }
}

function resetConstellation() {
  for (const id of ["path-visa", "path-stay", "path-tours", "path-out1", "path-out2", "path-out3"]) {
    document.getElementById(id)?.classList.remove("active");
  }
  for (const [boxId, latId] of [["box-visa", "lat-visa"], ["box-stay", "lat-stay"], ["box-tours", "lat-tours"]]) {
    document.getElementById(boxId)?.setAttribute("stroke", "#4e3426");
    const el = document.getElementById(latId);
    if (el) el.textContent = "Awaiting consent...";
  }
}

async function weaveTrip(overrideArgs = null) {
  const consent = getConsent();
  if (!consent || !consent.approvedOrigins?.length) {
    const gate = document.getElementById("consent-gate");
    if (gate) {
      gate.hidden = false;
      gate.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    const meshStatus = document.getElementById("mesh-status");
    if (meshStatus) meshStatus.textContent = "Approve consent below before contacting peer origins";
    return { ok: false, consentRequired: true };
  }

  const runId = ++weaveRunId;
  const meshStatus = document.getElementById("mesh-status");

  const passportCode = overrideArgs?.passportCode || document.getElementById("ww-passport").value || "ID";
  const destinationCode = overrideArgs?.destinationCode || document.getElementById("ww-destination").value || "JP";
  const nights = Math.max(1, Number(overrideArgs?.nights || document.getElementById("ww-nights").value) || 6);
  const guests = Math.max(1, Number(overrideArgs?.guests || document.getElementById("ww-guests").value) || 2);
  const targetBudgetUsd = Math.max(0, Number(overrideArgs?.targetBudgetUsd ?? document.getElementById("ww-budget").value) || 720);

  setBusyUi(true);
  traceBox.innerHTML = `<div class="t-head">LIVE CROSS-ORIGIN ACTION-BRIDGE TRACE (WWAW MVP 0.3)</div>`;
  resetConstellation();
  setPulse(true);
  meshStatus.textContent = `Contacting ${consent.approvedOrigins.length} approved origin(s)...`;

  logTrace(`Consent verified (${consent.approvedAt}): ${consent.approvedOrigins.join(", ")}`);
  logTrace(`Initiating weave: ${passportCode} -> ${destinationCode} (${nights}n, ${guests} pax, target $${targetBudgetUsd}) [sly_data: 0 PII]`);

  try {
    const [visaPack, stayPack, toursPack, liveCtx] = await Promise.all([
      consent.origins.visa
        ? (async () => {
            const t = performance.now();
            const [audit, visaRes] = await Promise.all([
              auditAgenticSite(PEERS.visa),
              callPeerAction(PEERS.visa, "VisaDesk", "check_visa_readiness", {
                passportCode,
                destinationCode,
                stayDays: nights,
              }),
            ]);
            return { allowed: true, audit, visaRes, ms: Math.max(1, Math.round(performance.now() - t)) };
          })()
        : Promise.resolve({ allowed: false, audit: { ok: true }, visaRes: { ok: false, reason: "Skipped (not approved in consent)." }, ms: 0 }),
      consent.origins.stay
        ? (async () => {
            const t = performance.now();
            const [audit, staySearch] = await Promise.all([
              auditAgenticSite(PEERS.stay),
              callPeerAction(PEERS.stay, "LocalStay", "search_direct_stays", {
                destinationCode,
                guests,
              }),
            ]);
            return { allowed: true, audit, staySearch, ms: Math.max(1, Math.round(performance.now() - t)) };
          })()
        : Promise.resolve({ allowed: false, audit: { ok: true }, staySearch: { stays: [] }, ms: 0 }),
      consent.origins.tours
        ? (async () => {
            const t = performance.now();
            const [audit, toursRes] = await Promise.all([
              auditAgenticSite(PEERS.tours),
              callPeerAction(PEERS.tours, "LocalTours", "quote_direct_bundle", {
                destinationCode,
                guests,
                includeTransfer: true,
              }),
            ]);
            return { allowed: true, audit, toursRes, ms: Math.max(1, Math.round(performance.now() - t)) };
          })()
        : Promise.resolve({ allowed: false, audit: { ok: true }, toursRes: { ok: false, reason: "Skipped (not approved in consent)." }, ms: 0 }),
      Promise.race([fetchLiveDestinationContext(destinationCode), pause(2400).then(() => null)]),
    ]);

    if (runId !== weaveRunId) return { ok: false, stale: true };

    const { audit: visaAudit, visaRes, ms: visaMs } = visaPack;
    const { audit: stayAudit, staySearch, ms: staySearchMs } = stayPack;
    const { audit: toursAudit, toursRes, ms: toursMs } = toursPack;

    if (visaPack.allowed && !visaAudit.ok) throw new Error("VisaDesk failed MVP 0.3 audit.");
    if (stayPack.allowed && !stayAudit.ok) throw new Error("LocalStay failed MVP 0.3 audit.");
    if (toursPack.allowed && !toursAudit.ok) throw new Error("LocalTours failed MVP 0.3 audit.");

    if (visaPack.allowed) logTrace(`postMessage -> ${PEERS.visa}bridge/action-bridge.html [check_visa_readiness] (${visaMs}ms)`);
    if (stayPack.allowed) logTrace(`postMessage -> ${PEERS.stay}bridge/action-bridge.html [search_direct_stays] (${staySearchMs}ms)`);
    if (toursPack.allowed) logTrace(`postMessage -> ${PEERS.tours}bridge/action-bridge.html [quote_direct_bundle] (${toursMs}ms)`);

    // Negotiate direct quote on LocalStay origin (only if approved)
    const candidates = staySearch?.stays || [];
    let chosenStay = candidates[0];
    let stayRes = { ok: false, reason: stayPack.allowed ? "No matching direct stays found." : "Skipped (not approved in consent)." };
    let stayNegMs = 0;

    if (stayPack.allowed && candidates.length > 0) {
      const tNeg = performance.now();
      const quotes = [];
      for (const s of candidates) {
        const q = await callPeerAction(PEERS.stay, "LocalStay", "negotiate_direct_quote", {
          stayId: s.id,
          nights,
          guests,
          targetBudgetUsd,
        });
        if (q?.ok) quotes.push({ stay: s, quote: q });
      }
      if (runId !== weaveRunId) return { ok: false, stale: true };
      stayNegMs = Math.max(1, Math.round(performance.now() - tNeg));

      const withinBudget = quotes.filter((x) => targetBudgetUsd > 0 && x.quote.directNegotiatedTotalUsd <= targetBudgetUsd);
      if (withinBudget.length > 0) {
        withinBudget.sort((a, b) => b.quote.directNegotiatedTotalUsd - a.quote.directNegotiatedTotalUsd);
        chosenStay = withinBudget[0].stay;
        stayRes = withinBudget[0].quote;
      } else if (quotes.length > 0) {
        quotes.sort((a, b) => a.quote.directNegotiatedTotalUsd - b.quote.directNegotiatedTotalUsd);
        chosenStay = quotes[0].stay;
        stayRes = quotes[0].quote;
      }
      logTrace(`postMessage -> ${PEERS.stay}bridge/action-bridge.html [negotiate_direct_quote] (${stayNegMs}ms)`);
    }

    const stayMs = staySearchMs + stayNegMs;

    // Update constellation SVG
    if (visaPack.allowed) {
      document.getElementById("path-visa")?.classList.add("active");
      document.getElementById("path-out1")?.classList.add("active");
      document.getElementById("box-visa")?.setAttribute("stroke", "#bef264");
      document.getElementById("lat-visa").textContent = `Bridge OK · ${visaMs}ms`;
    } else {
      document.getElementById("lat-visa").textContent = "Not approved";
    }
    if (stayPack.allowed) {
      document.getElementById("path-stay")?.classList.add("active");
      document.getElementById("path-out2")?.classList.add("active");
      document.getElementById("box-stay")?.setAttribute("stroke", "#fcd34d");
      document.getElementById("lat-stay").textContent = `Bridge OK · ${stayMs}ms`;
    } else {
      document.getElementById("lat-stay").textContent = "Not approved";
    }
    if (toursPack.allowed) {
      document.getElementById("path-tours")?.classList.add("active");
      document.getElementById("path-out3")?.classList.add("active");
      document.getElementById("box-tours")?.setAttribute("stroke", "#fda4af");
      document.getElementById("lat-tours").textContent = `Bridge OK · ${toursMs}ms`;
    } else {
      document.getElementById("lat-tours").textContent = "Not approved";
    }

    // Compute verifiable SHA-256 digests on exact raw peer payloads BEFORE any hub display enrichment
    // and verify each consented peer's build-time ECDSA P-256 origin attestation via Web Crypto
    const [visaDigest, stayDigest, toursDigest, visaAtt, stayAtt, toursAtt] = await Promise.all([
      visaPack.allowed ? computeOfferDigest(PEERS.visa, "check_visa_readiness", visaRes) : Promise.resolve({ ok: false, fullHex: "", fingerprint: "skipped", rawJson: "" }),
      stayPack.allowed ? computeOfferDigest(PEERS.stay, "negotiate_direct_quote", stayRes) : Promise.resolve({ ok: false, fullHex: "", fingerprint: "skipped", rawJson: "" }),
      toursPack.allowed ? computeOfferDigest(PEERS.tours, "quote_direct_bundle", toursRes) : Promise.resolve({ ok: false, fullHex: "", fingerprint: "skipped", rawJson: "" }),
      visaPack.allowed ? fetchAndVerifyOriginAttestation(PEERS.visa) : Promise.resolve({ ok: false, available: false }),
      stayPack.allowed ? fetchAndVerifyOriginAttestation(PEERS.stay) : Promise.resolve({ ok: false, available: false }),
      toursPack.allowed ? fetchAndVerifyOriginAttestation(PEERS.tours) : Promise.resolve({ ok: false, available: false }),
    ]);
    if (runId !== weaveRunId) return { ok: false, stale: true };

    const attestations = [];
    for (const att of [visaAtt, stayAtt, toursAtt]) {
      if (att.available && att.ok) {
        logTrace(`WebCrypto ECDSA P-256 VERIFIED (${att.keyId}) -> ${att.peerOrigin}`);
        attestations.push({
          peerOrigin: att.peerOrigin,
          keyId: att.keyId,
          algorithm: att.algorithm,
          jwk: att.jwk,
          attestation: att.attestation,
        });
      }
    }

    // Build and persist verifiable Receipt JSON bundle for Copy & verify.html
    const receiptList = [];
    if (visaPack.allowed && visaDigest.ok) receiptList.push({ peerOrigin: PEERS.visa, action: "check_visa_readiness", sha256: visaDigest.fullHex, rawJson: visaDigest.rawJson });
    if (stayPack.allowed && stayDigest.ok) receiptList.push({ peerOrigin: PEERS.stay, action: "negotiate_direct_quote", sha256: stayDigest.fullHex, rawJson: stayDigest.rawJson });
    if (toursPack.allowed && toursDigest.ok) receiptList.push({ peerOrigin: PEERS.tours, action: "quote_direct_bundle", sha256: toursDigest.fullHex, rawJson: toursDigest.rawJson });
    const consentObj = { approvedAt: consent.approvedAt, approvedOrigins: consent.approvedOrigins };
    const chainRootSha256 = await computeReceiptChainRoot({ consent: consentObj, receipts: receiptList, attestations });
    lastReceiptJson = JSON.stringify({
      schema: "wayweave-receipt-v1",
      generatedAt: new Date().toISOString(),
      chainRootSha256,
      route: { passportCode, destinationCode, nights, guests, targetBudgetUsd },
      consent: consentObj,
      attestations,
      receipts: receiptList,
    }, null, 2);
    sessionStorage.setItem(RECEIPT_STORAGE_KEY, lastReceiptJson);

    // Enrich generic cooperative fallback names with live capital city for display
    if (stayRes.ok && liveCtx?.capital && String(stayRes.stayId || "").startsWith("coop-")) {
      stayRes.city = liveCtx.capital;
      stayRes.stayName = `${liveCtx.capital} Heritage Guesthouse`;
    }
    if (toursRes.ok && liveCtx?.capital && Array.isArray(toursRes.selectedItems)) {
      toursRes.selectedItems = toursRes.selectedItems.map((item) => ({
        ...item,
        title: item.title
          .replace(`Independent ${destinationCode} `, `Independent ${liveCtx.capital} `)
          .replace(`(${destinationCode})`, `(${liveCtx.capital})`),
      }));
    }

    // Hero caption
    const heroLoc = document.getElementById("hero-location");
    if (heroLoc) {
      const destLabel = visaRes.ok ? visaRes.destination : destinationCode;
      const weatherStr = liveCtx?.weather
        ? ` · ${liveCtx.weather.tempC}°C ${liveCtx.weather.condition}${liveCtx.weather.source === "centroid" ? " (country centre)" : ""}`
        : "";
      const cityLabel = liveCtx?.capital ? `${liveCtx.capital}, ${destLabel}` : destLabel;
      heroLoc.textContent = `${cityLabel.toUpperCase()}${weatherStr}`;
    }

    // Render 3-Step Direct Negotiation Log
    const negCard = document.getElementById("neg-card");
    const negRounds = document.getElementById("neg-rounds");
    negCard.hidden = false;
    negRounds.innerHTML = "";
    if (chosenStay && stayRes.ok) {
      const otaTotal = chosenStay.otaTypicalNightlyUsd * nights;
      const addRound = (label, text, accepted = false) => {
        const el = document.createElement("div");
        el.className = `neg-step${accepted ? " accepted" : ""}`;
        el.innerHTML = `<div class="r-head">${esc(label)}</div><div>${esc(text)}</div>`;
        negRounds.appendChild(el);
      };
      addRound(
        "STEP 1: HUB -> LOCALSTAY BRIDGE (DISCOVERY)",
        `Queried ${candidates.length} direct stay option(s) via cross-origin action-bridge.html for ${nights} nights, ${guests} travelers, target budget $${targetBudgetUsd}.`
      );
      addRound(
        "STEP 2: LOCALSTAY BRIDGE (DIRECT QUOTE)",
        `Selected ${stayRes.stayName} (${stayRes.city}). Typical OTA rate is $${otaTotal}; LocalStay negotiated direct rate $${stayRes.directNegotiatedTotalUsd} (saving $${stayRes.estimatedSavingsVsPlatformUsd}).`
      );
      addRound(
        "STEP 3: QUOTE RECEIPT (UNSIGNED PEER PAYLOAD DIGEST)",
        `${stayRes.negotiationNote} Bonus: ${stayRes.includedBonus}. Hold: ${stayRes.holdCode} · SHA-256 ${stayDigest.fullHex}.`,
        true
      );
    }

    // Render VisaDesk Banner + Stamp
    const stampEl = document.getElementById("visa-stamp");
    if (visaRes.ok) {
      const upperStatus = (visaRes.visaStatus || "").toUpperCase();
      if (visaRes.durationCompliant === false) {
        stampEl.textContent = "STAY EXCEEDS LIMIT";
        stampEl.style.color = "#c2410c";
        stampEl.style.borderColor = "#c2410c";
      } else {
        stampEl.style.color = "";
        stampEl.style.borderColor = "";
        stampEl.textContent = upperStatus.includes("WAIVER") || upperStatus.includes("FREE") || upperStatus.includes("DOMESTIC")
          ? "ENTRY CLEARED"
          : upperStatus.includes("VOA")
            ? "eVOA READY"
            : "VISA REQUIRED";
      }
      document.getElementById("visa-title").textContent = `${visaRes.visaStatus} (${visaRes.passport} to ${visaRes.destination})`;
      document.getElementById("visa-meta").textContent = `Max stay: ${visaRes.maxStayDays}d · Lead time: ${visaRes.estimatedProcessingDays}d · Gov fee: $${visaRes.governmentFeeUsd}/pax · ${visaRes.leadTimeWarning} · Source: Reference Visa Rules (Verify with Embassy) · SHA-256 ${visaDigest.fullHex}`;
      document.getElementById("visa-docs").innerHTML = (visaRes.requiredDocuments || [])
        .map((d, idx) => `<li><span class="doc-num">0${idx + 1}</span><span>${esc(d)}</span></li>`)
        .join("");
    } else {
      stampEl.textContent = visaPack.allowed ? "UNAVAILABLE" : "SKIPPED";
      stampEl.style.color = "#786452";
      stampEl.style.borderColor = "#786452";
      document.getElementById("visa-title").textContent = visaPack.allowed
        ? `Visa lookup unavailable (${passportCode} to ${destinationCode})`
        : "VisaDesk skipped (consent not granted)";
      document.getElementById("visa-meta").textContent = visaRes.reason || "VisaDesk was not queried.";
      document.getElementById("visa-docs").innerHTML = "";
    }

    // Render LocalStay Editorial Spread
    const stayLocal = formatLocalPrice(stayRes.directNegotiatedTotalUsd, liveCtx);
    document.getElementById("stay-body").innerHTML = stayRes.ok
      ? `
        <span class="section-label earth">02 / Direct Boutique Stay · localstay.mentarich.com</span>
        <h2 class="editorial-h2">${esc(stayRes.stayName)}, ${esc(stayRes.city)}</h2>
        <div class="price-editorial">
          <span class="price-big">$${Number(stayRes.directNegotiatedTotalUsd)}</span>
          <span class="quiet-meta" style="margin:0;">for ${Number(stayRes.nights)} nights ${stayLocal ? `(${esc(stayLocal)})` : ""}</span>
          <span class="savings-note">Save $${Number(stayRes.estimatedSavingsVsPlatformUsd)} vs OTA</span>
        </div>
        <p class="quiet-meta">${esc(stayRes.negotiationNote)} Direct bonus: ${esc(stayRes.includedBonus)}. Official visa booking letter included.</p>
        <div class="hold-line">
          <span>HOLD ${esc(stayRes.holdCode)}</span>
          <span>RAW PAYLOAD SHA-256</span>
        </div>
        <div class="full-hash">${esc(stayDigest.fullHex)}</div>
        <div class="provenance-note">Source: Direct Cooperative Simulation${stayLocal ? " · Live FX open.er-api.com" : ""}${liveCtx?.capital ? " · World Countries CDN" : ""}</div>
      `
      : `<span class="section-label earth">02 / Direct Boutique Stay</span><p>${esc(stayRes.reason)}</p>`;

    // Render LocalTours Editorial Spread
    const tourLocal = formatLocalPrice(toursRes.directBundleTotalUsd, liveCtx);
    document.getElementById("tours-body").innerHTML = toursRes.ok
      ? `
        <span class="section-label ruby">03 / Local Guides &amp; Transfers · localtours.mentarich.com</span>
        <h2 class="editorial-h2">${esc(toursRes.selectedItems[0]?.title || "Local Experience Bundle")}</h2>
        <div class="price-editorial">
          <span class="price-big">$${Number(toursRes.directBundleTotalUsd)}</span>
          <span class="quiet-meta" style="margin:0;">for ${Number(toursRes.guests)} travelers ${tourLocal ? `(${esc(tourLocal)})` : ""}</span>
          <span class="savings-note">Save $${Number(toursRes.estimatedSavingsVsPlatformUsd)} bundle</span>
        </div>
        <p class="quiet-meta">${esc(toursRes.bundleNote)} Includes: ${toursRes.selectedItems.map((i) => esc(i.title)).join(" and ")}.</p>
        <div class="hold-line">
          <span>HOLD ${esc(toursRes.holdCode)}</span>
          <span>RAW PAYLOAD SHA-256</span>
        </div>
        <div class="full-hash">${esc(toursDigest.fullHex)}</div>
        <div class="provenance-note">Source: Direct Guide Simulation${tourLocal ? " · Live FX open.er-api.com" : ""}${liveCtx?.capital ? " · World Countries CDN" : ""}</div>
      `
      : `<span class="section-label ruby">03 / Local Guides &amp; Transfers</span><p>${esc(toursRes.reason)}</p>`;

    // Render Editorial Trip Schedule
    const timelineCard = document.getElementById("timeline-card");
    const timelineList = document.getElementById("timeline-list");
    timelineCard.hidden = false;
    timelineList.innerHTML = `
      <div class="schedule-step">
        <div class="d-num">PRE-DEPARTURE</div>
        <strong>${visaRes.ok && visaRes.estimatedProcessingDays > 0 ? `${Number(visaRes.estimatedProcessingDays)}-Day Lead Check` : "Ready to Fly"}</strong>
        <div class="quiet-meta" style="margin:0;">${esc(visaRes.ok ? visaRes.leadTimeWarning : "Verify embassy entry requirements before booking.")}</div>
      </div>
      <div class="schedule-step">
        <div class="d-num">DAY 1, ARRIVAL</div>
        <strong>Direct Pickup &amp; Check-In</strong>
        <div class="quiet-meta" style="margin:0;">${esc(stayRes.ok ? stayRes.stayName : "Local Stay")} + ${esc(toursRes.ok ? (toursRes.selectedItems.find((i) => i.kind === "transfer")?.title || "Local Welcome") : "Transfer")}</div>
      </div>
      <div class="schedule-step">
        <div class="d-num">DAYS 2 TO ${Number(nights)}, LOCAL</div>
        <strong>Local Experience &amp; Stay</strong>
        <div class="quiet-meta" style="margin:0;">${esc(toursRes.ok ? toursRes.selectedItems[0]?.title : "Local Guide")}. ${esc(stayRes.ok ? stayRes.includedBonus : "")}</div>
      </div>
    `;

    // Totals & Ledger
    const visaTotal = visaRes.ok ? visaRes.governmentFeeUsd * guests : 0;
    const stayTotal = stayRes.ok ? stayRes.directNegotiatedTotalUsd : 0;
    const toursTotal = toursRes.ok ? toursRes.directBundleTotalUsd : 0;
    const totalDirect = visaTotal + stayTotal + toursTotal;
    const totalSavings =
      (stayRes.ok ? stayRes.estimatedSavingsVsPlatformUsd : 0) +
      (toursRes.ok ? toursRes.estimatedSavingsVsPlatformUsd : 0);
    const otaBaseline = totalDirect + totalSavings;
    const pctSaved = otaBaseline > 0 ? Math.round((totalSavings / otaBaseline) * 100) : 0;

    const totalLocal = formatLocalPrice(totalDirect, liveCtx);
    document.getElementById("sum-total").textContent = `$${totalDirect.toLocaleString()}`;
    document.getElementById("sum-savings").textContent = `-$${totalSavings.toLocaleString()}`;
    document.getElementById("ledger-breakdown").textContent = `Stay $${stayTotal} + Tours $${toursTotal} + Visa $${visaTotal}${totalLocal ? ` (${totalLocal})` : ""}`;
    const weatherPlace = liveCtx?.weather?.place || liveCtx?.capital || "";
    document.getElementById("ledger-pct").textContent = `${pctSaved}% platform commission eliminated${liveCtx?.weather ? ` · ${weatherPlace} now: ${liveCtx.weather.tempC}°C ${liveCtx.weather.condition} (Live Open-Meteo)` : ""}`;

    const psVisa = document.getElementById("ps-visa");
    if (psVisa) psVisa.innerHTML = visaRes.ok
      ? `Bridge replied in ${visaMs}ms: <strong>${esc(visaRes.visaStatus)}</strong> ($${Number(visaRes.governmentFeeUsd)} gov fee).`
      : esc(visaRes.reason || "Could not reach VisaDesk.");

    const psStay = document.getElementById("ps-stay");
    if (psStay) psStay.innerHTML = stayRes.ok
      ? `Bridge replied in ${stayMs}ms: <strong>$${Number(stayRes.directNegotiatedTotalUsd)} direct</strong> (saved $${Number(stayRes.estimatedSavingsVsPlatformUsd)} vs OTA).`
      : esc(stayRes.reason || "No matching direct stay.");

    const psTours = document.getElementById("ps-tours");
    if (psTours) psTours.innerHTML = toursRes.ok
      ? `Bridge replied in ${toursMs}ms: <strong>$${Number(toursRes.directBundleTotalUsd)} bundle</strong> (saved $${Number(toursRes.estimatedSavingsVsPlatformUsd)}).`
      : esc(toursRes.reason || "No matching local bundle.");

    const printRoute = document.getElementById("print-route");
    const printMeta = document.getElementById("print-meta");
    if (printRoute) {
      const pName = visaRes.ok ? visaRes.passport : passportCode;
      const dName = visaRes.ok ? visaRes.destination : destinationCode;
      printRoute.textContent = `${pName} (${passportCode}) to ${dName} · ${nights} Nights · ${guests} Travelers · Consent Approved (${consent.approvedOrigins.length}/3 origins)`;
    }
    if (printMeta) {
      printMeta.textContent = `Generated ${new Date().toLocaleDateString()} · Direct Total $${totalDirect.toLocaleString()} (Saved $${totalSavings.toLocaleString()})`;
    }

    const activeCount = consent.approvedOrigins.length;
    const ecdsaLabel = attestations.length > 0 ? ` · ${attestations.length} ECDSA P-256 Verified` : "";
    meshStatus.textContent = `${activeCount}/${activeCount} Approved Bridges Active${ecdsaLabel}`;
    document.getElementById("out-crypto").textContent = attestations.length > 0
      ? `${receiptList.length} SHA-256 + ${attestations.length} ECDSA`
      : `${receiptList.length}/${activeCount} SHA-256 Receipts`;
    document.getElementById("out-ext").textContent = connectedExternalPeers.length > 0
      ? `${activeCount} Active Bridges + ${connectedExternalPeers.length} Audited`
      : `${activeCount} Active Bridges`;

    return { ok: true, totalDirect, totalSavings, visaRes, stayRes, toursRes };
  } catch (err) {
    if (runId !== weaveRunId) return { ok: false, stale: true };
    meshStatus.textContent = "Peer bridge unreachable";
    logTrace(`Error: ${err.message}. Verify peer HTTPS origins and action-bridge availability.`, "err");
    return { ok: false, error: err.message };
  } finally {
    if (runId === weaveRunId) {
      setPulse(false);
      setBusyUi(false);
    }
  }
}

document.getElementById("consent-approve-btn")?.addEventListener("click", async () => {
  const origins = {
    visa: Boolean(document.getElementById("consent-visa")?.checked),
    stay: Boolean(document.getElementById("consent-stay")?.checked),
    tours: Boolean(document.getElementById("consent-tours")?.checked),
  };
  if (!origins.visa && !origins.stay && !origins.tours) {
    document.getElementById("mesh-status").textContent = "Select at least one peer origin to approve";
    return;
  }
  saveConsent(origins);
  await weaveTrip();
});

document.getElementById("consent-revoke-btn")?.addEventListener("click", revokeConsent);

document.getElementById("weave-btn").addEventListener("click", async () => {
  const res = await weaveTrip();
  if (res?.ok) {
    document.querySelector(".peer-strip")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
});

document.getElementById("print-btn").addEventListener("click", () => window.print());

document.getElementById("copy-receipt-btn")?.addEventListener("click", async () => {
  const btn = document.getElementById("copy-receipt-btn");
  if (!lastReceiptJson) {
    btn.textContent = "Run Direct Trip first";
    setTimeout(() => { btn.textContent = "Copy Receipt JSON"; }, 1800);
    return;
  }
  try {
    await navigator.clipboard.writeText(lastReceiptJson);
    btn.textContent = "Receipt Copied";
    setTimeout(() => { btn.textContent = "Copy Receipt JSON"; }, 2000);
  } catch {
    btn.textContent = "Open Verify Receipt";
  }
});

// Protocol Inspector & Open External Peer Action-Bridge Caller (Tab 3)
let extBridgeState = {
  siteUrl: "",
  bridgeUrl: "",
  brand: "",
  catalog: [],
  client: null,
  attestation: null,
  lastReceipt: "",
};

function defaultArgsForSchema(schema) {
  const props = schema?.properties || {};
  const sample = {};
  for (const [k, def] of Object.entries(props)) {
    if (def.enum?.length) sample[k] = def.enum[0];
    else if (k === "passportCode") sample[k] = "ID";
    else if (k === "destinationCode") sample[k] = "JP";
    else if (def.type === "integer" || def.type === "number") sample[k] = def.minimum ?? 1;
    else if (def.type === "boolean") sample[k] = true;
    else if (def.type === "string") sample[k] = "";
  }
  return JSON.stringify(sample, null, 2);
}

function renderExtActionSelection() {
  const sel = document.getElementById("ext-action-select");
  const meta = document.getElementById("ext-action-meta");
  const argsInput = document.getElementById("ext-args-input");
  if (!sel || !meta || !argsInput) return;
  const chosen = extBridgeState.catalog.find((a) => a.name === sel.value) || extBridgeState.catalog[0];
  if (!chosen) return;
  meta.textContent = `${chosen.description || "Action"} · Effect: ${chosen.effect || "read"}`;
  argsInput.value = defaultArgsForSchema(chosen.inputSchema);
}

function resetExternalBridgePanel() {
  try { extBridgeState.client?.dispose(); } catch {}
  extBridgeState = { siteUrl: "", bridgeUrl: "", brand: "", catalog: [], client: null, attestation: null, lastReceipt: "" };
  const panel = document.getElementById("ext-bridge-panel");
  const body = document.getElementById("ext-caller-body");
  const out = document.getElementById("ext-output");
  const copyBtn = document.getElementById("ext-copy-btn");
  if (panel) panel.hidden = true;
  if (body) body.hidden = true;
  if (out) { out.hidden = true; out.textContent = ""; }
  if (copyBtn) copyBtn.hidden = true;
}

async function runInspector(targetUrl) {
  const summary = document.getElementById("inspect-summary");
  const list = document.getElementById("inspect-checks");
  summary.textContent = `Auditing ${targetUrl}...`;
  summary.style.color = "";
  list.innerHTML = "";
  resetExternalBridgePanel();
  try {
    const [report, att] = await Promise.all([
      auditAgenticSite(targetUrl),
      fetchAndVerifyOriginAttestation(targetUrl),
    ]);
    const checks = [...report.checks];
    if (att.available) {
      checks.push({
        id: "ecdsa_origin_attestation",
        status: att.ok ? "pass" : "fail",
        message: att.ok
          ? `ECDSA P-256 origin attestation verified (${att.keyId}, signed ${att.signedAt})`
          : `ECDSA P-256 attestation failed: ${att.reason}`,
      });
    }
    const passCount = checks.filter((c) => c.status === "pass").length;
    const failCount = checks.filter((c) => c.status === "fail").length;

    if (report.ok) {
      const isBuiltIn = [PEERS.visa, PEERS.stay, PEERS.tours, window.location.origin + "/"].includes(report.siteUrl);
      if (!isBuiltIn && !connectedExternalPeers.includes(report.siteUrl)) {
        connectedExternalPeers.push(report.siteUrl);
        window.__WAYWEAVE_PEERS__.push({ role: report.manifest?.brand || "Audited Peer", url: report.siteUrl });
        const activeCount = getConsent()?.approvedOrigins?.length ?? 0;
        document.getElementById("out-ext").textContent = `${activeCount} Active Bridges + ${connectedExternalPeers.length} Audited`;
      }
      summary.textContent = `PASS: ${report.siteUrl} passed wayweave-validator (${passCount} checks passed)`;
      summary.style.color = "#3f6212";

      if (report.manifest?.actions?.bridge) {
        const bridgeUrl = new URL(report.manifest.actions.bridge, report.siteUrl).href;
        extBridgeState.siteUrl = report.siteUrl;
        extBridgeState.bridgeUrl = bridgeUrl;
        extBridgeState.brand = report.manifest.brand || new URL(report.siteUrl).host;
        extBridgeState.attestation = att.available && att.ok ? att : null;
        const panel = document.getElementById("ext-bridge-panel");
        const title = document.getElementById("ext-peer-title");
        const meta = document.getElementById("ext-peer-meta");
        if (title) title.textContent = `${extBridgeState.brand} (${new URL(report.siteUrl).host})`;
        if (meta) {
          meta.textContent = `Bridge: ${bridgeUrl}${att.ok ? ` · ECDSA P-256 verified (${att.keyId})` : ""} · Zero bridge iframe loads until you approve.`;
        }
        if (panel) panel.hidden = false;
      }
    } else {
      summary.textContent = `FAIL: ${report.siteUrl} has ${failCount} blocking issue(s)`;
      summary.style.color = "#be123c";
    }

    list.innerHTML = checks
      .map((c) => `<li><span class="badge-${esc(c.status)}">[${esc(String(c.status || "").toUpperCase())}]</span> <span><strong>${esc(c.id)}</strong>: ${esc(c.message)}</span></li>`)
      .join("");
    return report;
  } catch (err) {
    summary.textContent = `FAIL: Could not audit ${targetUrl} (${err.message})`;
    summary.style.color = "#be123c";
    return { ok: false, error: err.message };
  }
}

document.getElementById("ext-connect-btn")?.addEventListener("click", async () => {
  if (!extBridgeState.bridgeUrl) return;
  const meta = document.getElementById("ext-peer-meta");
  const body = document.getElementById("ext-caller-body");
  const sel = document.getElementById("ext-action-select");
  if (meta) meta.textContent = `Connecting to ${extBridgeState.bridgeUrl} via MessageChannel...`;
  try {
    try { extBridgeState.client?.dispose(); } catch {}
    const client = new ActionBridgeClient(extBridgeState.bridgeUrl, extBridgeState.brand);
    await client.connect(false);
    const catalog = await client.request("catalog");
    if (!Array.isArray(catalog) || catalog.length === 0) {
      client.dispose();
      if (meta) meta.textContent = "Connected, but this peer exposed 0 actions to our caller origin.";
      return;
    }
    extBridgeState.client = client;
    extBridgeState.catalog = catalog;
    if (sel) {
      sel.innerHTML = catalog.map((a) => `<option value="${esc(a.name)}">${esc(a.name)} (${esc(a.effect || "read")})</option>`).join("");
    }
    renderExtActionSelection();
    if (body) body.hidden = false;
    if (meta) meta.textContent = `Consent approved · Discovered ${catalog.length} live action(s) from ${extBridgeState.siteUrl}.`;
  } catch (err) {
    if (meta) meta.textContent = `Bridge connection failed: ${err.message}`;
  }
});

document.getElementById("ext-action-select")?.addEventListener("change", renderExtActionSelection);

document.getElementById("ext-invoke-btn")?.addEventListener("click", async () => {
  const sel = document.getElementById("ext-action-select");
  const argsInput = document.getElementById("ext-args-input");
  const out = document.getElementById("ext-output");
  const copyBtn = document.getElementById("ext-copy-btn");
  if (!sel || !argsInput || !out || !extBridgeState.client) return;
  const action = extBridgeState.catalog.find((a) => a.name === sel.value);
  if (!action) return;

  let args = {};
  try {
    args = JSON.parse(argsInput.value.trim() || "{}");
  } catch (err) {
    out.hidden = false;
    out.textContent = `Invalid JSON arguments: ${err.message}`;
    return;
  }

  out.hidden = false;
  out.textContent = `Invoking ${action.name} across origin ${extBridgeState.siteUrl}...`;
  try {
    const requestId = `ww-ext-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const result = await extBridgeState.client.request("execute", { name: action.name, args, requestId });
    const digest = await computeOfferDigest(extBridgeState.siteUrl, action.name, result);
    const extConsent = { approvedAt: new Date().toISOString(), approvedOrigins: [extBridgeState.siteUrl] };
    const extAtts = extBridgeState.attestation
      ? [{
          peerOrigin: extBridgeState.attestation.peerOrigin,
          keyId: extBridgeState.attestation.keyId,
          algorithm: extBridgeState.attestation.algorithm,
          jwk: extBridgeState.attestation.jwk,
          attestation: extBridgeState.attestation.attestation,
        }]
      : [];
    const extReceipts = [{ peerOrigin: extBridgeState.siteUrl, action: action.name, sha256: digest.fullHex, rawJson: digest.rawJson }];
    const chainRootSha256 = await computeReceiptChainRoot({ consent: extConsent, receipts: extReceipts, attestations: extAtts });
    const receiptBundle = {
      schema: "wayweave-receipt-v1",
      generatedAt: new Date().toISOString(),
      chainRootSha256,
      consent: extConsent,
      attestations: extAtts,
      receipts: extReceipts,
    };
    extBridgeState.lastReceipt = JSON.stringify(receiptBundle, null, 2);
    sessionStorage.setItem(RECEIPT_STORAGE_KEY, extBridgeState.lastReceipt);
    if (copyBtn) copyBtn.hidden = false;
    out.textContent = `SHA-256: ${digest.fullHex}\n\n${JSON.stringify(result, null, 2)}`;
  } catch (err) {
    out.textContent = `Action execution failed: ${err.message}`;
  }
});

document.getElementById("ext-copy-btn")?.addEventListener("click", async () => {
  const btn = document.getElementById("ext-copy-btn");
  if (!extBridgeState.lastReceipt || !btn) return;
  try {
    await navigator.clipboard.writeText(extBridgeState.lastReceipt);
    btn.textContent = "Receipt Copied";
    setTimeout(() => { btn.textContent = "Copy Receipt JSON"; }, 2000);
  } catch {}
});

document.getElementById("inspect-btn").addEventListener("click", () => {
  const url = document.getElementById("inspect-url").value.trim();
  if (url) runInspector(url);
});
for (const pbtn of document.querySelectorAll(".preset-btn")) {
  pbtn.addEventListener("click", () => {
    const u = pbtn.dataset.url;
    document.getElementById("inspect-url").value = u;
    runInspector(u);
  });
}

// Register WebMCP (W3C Community Group draft) tools
const mcpState = registerWebMcpTools({ onWeave: weaveTrip, onAudit: runInspector });
document.getElementById("webmcp-status").textContent = mcpState.label;

// Boot Official Cognizant MVP 0.3 Runtime (Tab 2)
async function bootOfficialRuntime() {
  const status = document.getElementById("assistant-status");
  const siteBase = new URL("./", import.meta.url).href;
  try {
    const { boot } = await import("./runtime/index.js");
    const booted = await boot("#agent-app", {
      originUrl: siteBase,
      sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
    });
    const needsKey = !booted.engine.mockLLM && (!booted.engine.byokKey || booted.engine.byokKey === "demo");
    status.textContent = needsKey
      ? "Official MVP 0.3 runtime ready. Add your Otari / OpenRouter / OpenAI key in Settings below for live LLM peer orchestration."
      : "WayWeave Coordinator live BYOK runtime connected.";
  } catch (err) {
    status.textContent = "Official runtime unavailable in this context. Check the browser console.";
    console.error("WayWeave Hub runtime error:", err);
  }
}

// Hydrate all 197 countries locally — zero third-party requests before consent
function hydrateLocalCorridors() {
  const pSel = document.getElementById("ww-passport");
  const dSel = document.getElementById("ww-destination");
  if (pSel && Array.isArray(PASSPORTS)) {
    const curP = pSel.value || "ID";
    pSel.innerHTML = PASSPORTS.map((p) => `<option value="${esc(p.code)}">${esc(p.name)} (${esc(p.code)})</option>`).join("");
    pSel.value = PASSPORTS.some((p) => p.code === curP) ? curP : "ID";
  }
  if (dSel && Array.isArray(DESTINATIONS)) {
    const curD = dSel.value || "JP";
    dSel.innerHTML = DESTINATIONS.map((d) => `<option value="${esc(d.code)}">${esc(d.name)}</option>`).join("");
    dSel.value = DESTINATIONS.some((d) => d.code === curD) ? curD : "JP";
  }
}

for (const tbtn of document.querySelectorAll(".trip-preset-btn[data-p]")) {
  tbtn.addEventListener("click", async () => {
    const pSel = document.getElementById("ww-passport");
    const dSel = document.getElementById("ww-destination");
    const nInp = document.getElementById("ww-nights");
    const gInp = document.getElementById("ww-guests");
    const bInp = document.getElementById("ww-budget");
    if (pSel && Array.from(pSel.options).some((o) => o.value === tbtn.dataset.p)) pSel.value = tbtn.dataset.p;
    if (dSel && Array.from(dSel.options).some((o) => o.value === tbtn.dataset.d)) dSel.value = tbtn.dataset.d;
    if (nInp) nInp.value = tbtn.dataset.n;
    if (gInp) gInp.value = tbtn.dataset.g;
    if (bInp) bInp.value = tbtn.dataset.b;
    const res = await weaveTrip({
      passportCode: tbtn.dataset.p,
      destinationCode: tbtn.dataset.d,
      nights: Number(tbtn.dataset.n),
      guests: Number(tbtn.dataset.g),
      targetBudgetUsd: Number(tbtn.dataset.b),
    });
    if (res?.ok) {
      document.querySelector(".peer-strip")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
}

hydrateLocalCorridors();
bootOfficialRuntime();
const existingConsent = getConsent();
syncConsentUi(existingConsent);
if (existingConsent && existingConsent.approvedOrigins?.length > 0) {
  weaveTrip();
}
