// language: JavaScript (ES Module), file: sites/visa-desk/site.js, runtime: Browser
import { PASSPORTS, DESTINATIONS, checkVisaReadiness } from "./js/visa-data.js?v=20261212";

const pSel = document.getElementById("passport");
const dSel = document.getElementById("destination");
const daysEl = document.getElementById("days");
const outEl = document.getElementById("visa-out");

for (const p of PASSPORTS) {
  const opt = document.createElement("option");
  opt.value = p.code;
  opt.textContent = `${p.name} (${p.code})`;
  pSel.appendChild(opt);
}
for (const d of DESTINATIONS) {
  const opt = document.createElement("option");
  opt.value = d.code;
  opt.textContent = `${d.name} (${d.code})`;
  dSel.appendChild(opt);
}
pSel.value = "ID";
dSel.value = "JP";

function renderCheck() {
  const r = checkVisaReadiness({
    passportCode: pSel.value,
    destinationCode: dSel.value,
    stayDays: Number(daysEl.value) || 5,
  });
  outEl.hidden = false;
  if (!r.ok) {
    outEl.textContent = r.reason;
    return;
  }
  outEl.innerHTML = `
    <strong>${r.visaStatus}</strong><br/>
    Max stay: ${r.maxStayDays} days · Processing: ${r.estimatedProcessingDays}d · Gov Fee: $${r.governmentFeeUsd}<br/>
    <em>${r.leadTimeWarning}</em>
    <ul>${r.requiredDocuments.map((doc) => `<li>${doc}</li>`).join("")}</ul>
  `;
}

document.getElementById("check-btn").addEventListener("click", () => {
  renderCheck();
  document.getElementById("visa-out")?.scrollIntoView({ behavior: "smooth", block: "center" });
});
renderCheck();

async function bootRuntime() {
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
      ? "Runtime active (MVP 0.3). Add your BYOK API key below to chat directly, or query this peer from WayWeave Hub."
      : "VisaDesk agent connected.";
  } catch (err) {
    status.textContent = "Manual checker active (runtime unavailable in this context).";
    console.error("VisaDesk runtime error:", err);
  }
}

bootRuntime();
