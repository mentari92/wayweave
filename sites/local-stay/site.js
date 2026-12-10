// language: JavaScript (ES Module), file: sites/local-stay/site.js, runtime: Browser
import { STAYS } from "./js/stay-data.js";

const list = document.getElementById("stay-list");
list.innerHTML = STAYS.map((s) => `
  <div class="stay-item">
    <strong>${s.name}</strong> <span style="font-size:12px;color:#6b5742">(${s.city})</span><br/>
    <span class="price">$${s.baseNightlyUsd}/night direct</span>
    <span class="strike">$${s.otaTypicalNightlyUsd} typical platform</span><br/>
    <span style="font-size:13px;color:#6b5742">${s.perks.join(" · ")}</span>
  </div>
`).join("");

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
      ? "Runtime active (MVP 0.3). Add your BYOK API key below, or negotiate directly via WayWeave Hub."
      : "LocalStay agent connected.";
  } catch (err) {
    status.textContent = "Catalog active (runtime unavailable in this context).";
    console.error("LocalStay runtime error:", err);
  }
}

bootRuntime();
