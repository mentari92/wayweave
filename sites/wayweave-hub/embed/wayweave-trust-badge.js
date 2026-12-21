// language: JavaScript (ES Module), file: sites/wayweave-hub/embed/wayweave-trust-badge.js, runtime: Browser
// Zero-dependency drop-in <wayweave-trust-badge> Web Component for any Open Agentic Website.
// Usage:
//   <script type="module" src="https://wayweave.mentarich.com/embed/wayweave-trust-badge.js"></script>
//   <wayweave-trust-badge site="https://visadesk.mentarich.com/"></wayweave-trust-badge>

function base64UrlToBytes(str) {
  const pad = "=".repeat((4 - (str.length % 4)) % 4);
  const b64 = (str + pad).replaceAll("-", "+").replaceAll("_", "/");
  const raw = atob(b64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

async function verifyEcdsaAttestation(baseUrl) {
  try {
    const [jwkRes, attRes] = await Promise.all([
      fetch(`${baseUrl}.well-known/wayweave-jwk.json`, { cache: "no-store" }),
      fetch(`${baseUrl}.well-known/wayweave-attestation.json`, { cache: "no-store" }),
    ]);
    if (!jwkRes.ok || !attRes.ok) {
      return { available: false, ok: false, label: "No ECDSA attestation" };
    }
    const [jwk, att] = await Promise.all([jwkRes.json(), attRes.json()]);
    const payload = JSON.parse(att.payloadJson);
    const key = await crypto.subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
    const valid = await crypto.subtle.verify(
      { name: "ECDSA", hash: "SHA-256" },
      key,
      base64UrlToBytes(att.signatureBase64Url),
      new TextEncoder().encode(att.payloadJson),
    );
    return {
      available: true,
      ok: Boolean(valid),
      keyId: att.keyId || jwk.kid || "p256",
      signedAt: payload.signedAt || "",
      artifactCount: Object.keys(payload.artifacts || {}).length,
      label: valid ? `ECDSA P-256 VERIFIED (${att.keyId || "p256"})` : "ECDSA P-256 INVALID",
    };
  } catch (err) {
    return { available: false, ok: false, label: err.message };
  }
}

async function probeSite(siteUrl) {
  const base = siteUrl.endsWith("/") ? siteUrl : `${siteUrl}/`;
  const checks = [];
  let brand = new URL(base).host;
  let agents = 0;
  let bridge = false;
  try {
    const mRes = await fetch(`${base}agent-manifest.json`, { cache: "no-store" });
    if (!mRes.ok) throw new Error(`manifest HTTP ${mRes.status}`);
    const manifest = await mRes.json();
    brand = manifest.brand || brand;
    bridge = Boolean(manifest.actions?.bridge);
    checks.push({ ok: true, text: `agent-manifest.json OK (${brand})` });
    const hocon = manifest.networks?.[0]?.hocon;
    if (hocon) {
      const nRes = await fetch(new URL(hocon, base).href, { cache: "no-store" });
      if (nRes.ok) {
        const net = await nRes.json();
        agents = Array.isArray(net.tools) ? net.tools.length : 0;
        checks.push({ ok: agents > 0, text: `${agents} Neuro SAN agent(s) resolved` });
      } else {
        checks.push({ ok: false, text: `network HTTP ${nRes.status}` });
      }
    }
    if (bridge) checks.push({ ok: true, text: `Action Bridge: ${manifest.actions.bridge}` });
  } catch (err) {
    checks.push({ ok: false, text: err.message });
  }
  const ecdsa = await verifyEcdsaAttestation(base);
  if (ecdsa.available) {
    checks.push({ ok: ecdsa.ok, text: `${ecdsa.label} · ${ecdsa.artifactCount} artifacts` });
  }
  const passed = checks.length > 0 && checks.every((c) => c.ok);
  return { base, brand, agents, bridge, ecdsa, checks, passed };
}

class WayWeaveTrustBadge extends HTMLElement {
  static get observedAttributes() {
    return ["site"];
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._expanded = false;
    this._result = null;
  }

  connectedCallback() {
    this.run();
  }

  attributeChangedCallback() {
    if (this.isConnected) this.run();
  }

  async run() {
    const target = this.getAttribute("site") || `${window.location.origin}/`;
    this.renderLoading(target);
    try {
      this._result = await probeSite(target);
      this.renderResult();
    } catch (err) {
      this.renderError(err.message);
    }
  }

  renderLoading(target) {
    const host = (() => { try { return new URL(target).host; } catch { return target; } })();
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: inline-block; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
        .pill { display: inline-flex; align-items: center; gap: 8px; padding: 7px 12px; border: 1px solid #dcd1be; background: #fffdf8; color: #6e5b4d; font-size: 11px; border-radius: 4px; }
      </style>
      <div class="pill">Verifying ${host}...</div>
    `;
  }

  renderError(msg) {
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: inline-block; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
        .pill { display: inline-flex; align-items: center; gap: 8px; padding: 7px 12px; border: 1px solid #be123c; background: #fff1f2; color: #9f1239; font-size: 11px; border-radius: 4px; }
      </style>
      <div class="pill">VERIFY ERROR: ${msg}</div>
    `;
  }

  renderResult() {
    const r = this._result;
    if (!r) return;
    const ok = r.passed;
    const host = new URL(r.base).host;
    const sigTag = r.ecdsa.available
      ? (r.ecdsa.ok ? "ECDSA P-256 VERIFIED" : "ECDSA INVALID")
      : "WWAW MVP 0.3 PASS";
    const accent = ok ? "#3f6212" : "#be123c";
    const bg = ok ? "#f7fee7" : "#fff1f2";
    const rows = r.checks
      .map((c) => `<li><span style="color:${c.ok ? "#3f6212" : "#be123c"};font-weight:700;">${c.ok ? "PASS" : "FAIL"}</span> ${c.text}</li>`)
      .join("");

    this.shadowRoot.innerHTML = `
      <style>
        :host { display: inline-block; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; max-width: 380px; }
        .wrap { border: 1px solid ${accent}; background: ${bg}; border-radius: 4px; overflow: hidden; }
        button {
          all: unset; cursor: pointer; display: flex; align-items: center; gap: 8px;
          padding: 7px 12px; font-size: 11px; color: #1e1610; width: 100%; box-sizing: border-box;
        }
        .dot { width: 8px; height: 8px; border-radius: 50%; background: ${accent}; flex-shrink: 0; }
        .tag { color: ${accent}; font-weight: 700; letter-spacing: 0.03em; }
        .host { color: #6e5b4d; margin-left: auto; }
        ul { margin: 0; padding: 8px 12px 10px 24px; border-top: 1px solid rgba(30,22,16,0.12); background: #fffdf8; font-size: 10.5px; color: #1e1610; line-height: 1.55; }
      </style>
      <div class="wrap">
        <button type="button" aria-expanded="${this._expanded}">
          <span class="dot"></span>
          <span class="tag">${sigTag}</span>
          <span class="host">${host} ${this._expanded ? "▴" : "▾"}</span>
        </button>
        ${this._expanded ? `<ul>${rows}</ul>` : ""}
      </div>
    `;
    this.shadowRoot.querySelector("button")?.addEventListener("click", () => {
      this._expanded = !this._expanded;
      this.renderResult();
    });
  }
}

if (!customElements.get("wayweave-trust-badge")) {
  customElements.define("wayweave-trust-badge", WayWeaveTrustBadge);
}
