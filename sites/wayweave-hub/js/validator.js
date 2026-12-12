// language: JavaScript (ES Module), file: packages/wayweave-validator/index.js, runtime: Browser & Node 18+
// Reusable Open Agentic Web (MVP Profile 0.3) Conformance, Manifest, Network & CORS Validator.
// Zero dependencies. Designed as a community building block for the Worldwide Agentic Web.

/**
 * Validate a parsed agent-manifest.json object against WWAW MVP Profile 0.3.
 * @param {object} manifest
 * @returns {{ ok: boolean, checks: Array<{ id: string, status: 'pass'|'warn'|'fail', message: string }> }}
 */
export function validateManifestObject(manifest) {
  const checks = [];
  const push = (id, status, message) => checks.push({ id, status, message });

  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
    push("manifest.object", "fail", "agent-manifest.json must be a JSON object.");
    return { ok: false, checks };
  }
  push("manifest.object", "pass", "Valid JSON object root.");

  if (typeof manifest.brand === "string" && manifest.brand.trim().length > 0) {
    push("manifest.brand", "pass", `Brand declared: "${manifest.brand}".`);
  } else {
    push("manifest.brand", "warn", "Missing recommended 'brand' string.");
  }

  if (Array.isArray(manifest.networks) && manifest.networks.length > 0) {
    push("manifest.networks", "pass", `${manifest.networks.length} agent network(s) declared.`);
    for (const net of manifest.networks) {
      const label = net?.name || "(unnamed)";
      if (!net?.name || !net?.front_man || !net?.hocon) {
        push(`network.${label}`, "fail", `Network "${label}" must declare name, front_man, and hocon path.`);
      } else {
        push(`network.${label}`, "pass", `Network "${net.name}" -> front_man "${net.front_man}" (${net.hocon}).`);
      }
    }
  } else {
    push("manifest.networks", "fail", "Manifest must declare a non-empty 'networks' array.");
  }

  if (manifest.llm_router && typeof manifest.llm_router.base_url === "string") {
    push("manifest.llm_router", "pass", `LLM router configured: ${manifest.llm_router.base_url}.`);
  } else {
    push("manifest.llm_router", "warn", "No default llm_router.base_url declared.");
  }

  if (manifest.deployment?.mode === "static" && manifest.deployment?.self_contained_runtime === true) {
    push("manifest.deployment", "pass", "Static deployment with self-contained browser runtime.");
  } else {
    push("manifest.deployment", "warn", "Deployment does not explicitly declare static self_contained_runtime.");
  }

  if (manifest.peer_policy && typeof manifest.peer_policy.mode === "string") {
    const peerCount = Array.isArray(manifest.allowed_peers) ? manifest.allowed_peers.length : 0;
    push("manifest.peer_policy", "pass", `Peer policy mode "${manifest.peer_policy.mode}" (${peerCount} allowed peer origin(s)).`);
  } else {
    push("manifest.peer_policy", "warn", "No peer_policy declared.");
  }

  if (manifest.linking?.protocol === "nsdeploy-link/v1") {
    push("manifest.linking", "pass", "Declares nsdeploy-link/v1 interoperability protocol.");
  } else {
    push("manifest.linking", "warn", "linking.protocol is not set to nsdeploy-link/v1.");
  }

  if (manifest.actions?.module && Array.isArray(manifest.actions.agentTools)) {
    push("manifest.actions", "pass", `Site actions module "${manifest.actions.module}" exposes ${manifest.actions.agentTools.length} tool(s).`);
  } else {
    push("manifest.actions", "warn", "No site actions module declared.");
  }

  const ok = !checks.some((c) => c.status === "fail");
  return { ok, checks };
}

/**
 * Validate a resolved Neuro SAN network JSON document.
 * @param {object} network
 * @param {string} expectedFrontMan
 */
export function validateNetworkObject(network, expectedFrontMan = "") {
  const checks = [];
  const push = (id, status, message) => checks.push({ id, status, message });

  if (!network || typeof network !== "object") {
    push("network.root", "fail", "Resolved network artifact must be a JSON object.");
    return { ok: false, checks };
  }

  if (network.metadata?.description) {
    push("network.metadata", "pass", "Network metadata.description present.");
  } else {
    push("network.metadata", "warn", "Missing metadata.description.");
  }

  if (!Array.isArray(network.tools) || network.tools.length === 0) {
    push("network.tools", "fail", "Network must define at least one agent in 'tools'.");
    return { ok: false, checks };
  }
  push("network.tools", "pass", `Defines ${network.tools.length} internal agent node(s).`);

  const names = new Set();
  const externalPeers = [];

  for (const agent of network.tools) {
    if (!agent?.name) {
      push("agent.name", "fail", "Encountered an agent node without a 'name'.");
      continue;
    }
    if (names.has(agent.name)) {
      push(`agent.dup.${agent.name}`, "fail", `Duplicate agent name "${agent.name}".`);
    }
    names.add(agent.name);

    if (!agent.function?.description) {
      push(`agent.fn.${agent.name}`, "fail", `Agent "${agent.name}" missing function.description.`);
    }
    if (Array.isArray(agent.tools)) {
      for (const ref of agent.tools) {
        if (typeof ref === "string" && /^https?:\/\//i.test(ref)) {
          externalPeers.push(ref);
        }
      }
    }
  }

  if (expectedFrontMan) {
    if (names.has(expectedFrontMan)) {
      push("network.front_man", "pass", `Front agent "${expectedFrontMan}" resolved in tools[].`);
    } else {
      push("network.front_man", "fail", `Front agent "${expectedFrontMan}" not found in tools[].`);
    }
  }

  if (externalPeers.length > 0) {
    push("network.peers", "pass", `References ${externalPeers.length} cross-domain peer agent URL(s).`);
  }

  const ok = !checks.some((c) => c.status === "fail");
  return { ok, checks, externalPeers };
}

/**
 * Fetch and audit a live Open Agentic Website URL for MVP Profile 0.3 conformance,
 * including CORS headers, agent-manifest.json, resolved network JSON, links.json,
 * runtime/index.js, and optional bridge/action-bridge.html.
 * @param {string} siteUrl
 * @param {typeof fetch} [fetchImpl]
 */
export async function auditAgenticSite(siteUrl, fetchImpl = globalThis.fetch, { timeoutMs = 6000 } = {}) {
  const checks = [];
  const push = (id, status, message) => checks.push({ id, status, message });

  const rawInput = String(siteUrl || "").trim();
  const withScheme = /^https?:\/\//i.test(rawInput) ? rawInput : `https://${rawInput}`;
  let normalized = "";
  let manifestUrl = "";
  try {
    const parsed = new URL(withScheme);
    if (!["http:", "https:"].includes(parsed.protocol)) {
      throw new Error("Only http and https URLs are supported.");
    }
    normalized = parsed.href.endsWith("/") ? parsed.href : `${parsed.href}/`;
    manifestUrl = new URL("agent-manifest.json", normalized).href;
  } catch (err) {
    push("url.invalid", "fail", `Invalid site URL "${rawInput}": ${err.message}`);
    return { ok: false, siteUrl: rawInput, checks, manifest: null, network: null, externalPeers: [] };
  }

  const timedFetch = (url) => {
    const init = typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function"
      ? { signal: AbortSignal.timeout(timeoutMs) }
      : {};
    return fetchImpl(url, init);
  };

  let manifest = null;
  let network = null;
  let externalPeers = [];

  // 1. Fetch agent-manifest.json
  try {
    const res = await timedFetch(manifestUrl);
    if (!res.ok) {
      push("http.manifest", "fail", `GET ${manifestUrl} returned HTTP ${res.status}.`);
      return { ok: false, siteUrl: normalized, checks, manifest: null, network: null, externalPeers: [] };
    }
    const acao = res.headers.get("access-control-allow-origin");
    const isBrowser = typeof globalThis.location !== "undefined";
    const isCrossOriginBrowser = isBrowser && new URL(manifestUrl).origin !== globalThis.location.origin;
    if (acao) {
      push("cors.manifest", "pass", `CORS enabled on manifest (Access-Control-Allow-Origin: ${acao}).`);
    } else if (isCrossOriginBrowser) {
      push("cors.manifest", "pass", "Cross-origin browser fetch succeeded (CORS permitted by peer origin).");
    } else if (!isBrowser) {
      push("cors.manifest", "fail", "Missing Access-Control-Allow-Origin header on manifest.");
    } else {
      push("cors.manifest", "warn", "Same-origin browser fetch hides CORS header; verify Access-Control-Allow-Origin from another origin.");
    }
    manifest = await res.json();
    if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
      push("manifest.object", "fail", "agent-manifest.json did not return a JSON object.");
      return { ok: false, siteUrl: normalized, checks, manifest: null, network: null, externalPeers: [] };
    }
    const mRes = validateManifestObject(manifest);
    checks.push(...mRes.checks);
  } catch (err) {
    push("http.manifest", "fail", `Failed to fetch/parse ${manifestUrl}: ${err.message}`);
    return { ok: false, siteUrl: normalized, checks, manifest: null, network: null, externalPeers: [] };
  }

  // 2. Fetch primary resolved network JSON
  const primary = manifest.networks?.[0];
  if (primary?.hocon) {
    const netUrl = new URL(primary.hocon, normalized).href;
    try {
      const res = await timedFetch(netUrl);
      if (!res.ok) {
        push("http.network", "fail", `GET ${netUrl} returned HTTP ${res.status}.`);
      } else {
        network = await res.json();
        if (!network || typeof network !== "object" || Array.isArray(network)) {
          push("network.object", "fail", `${primary.hocon} did not return a JSON object.`);
        } else {
          const nRes = validateNetworkObject(network, primary.front_man);
          checks.push(...nRes.checks);
          externalPeers = nRes.externalPeers || [];
        }
      }
    } catch (err) {
      push("http.network", "fail", `Failed to fetch/parse ${netUrl}: ${err.message}`);
    }
  }

  // 3. Check links.json & runtime/index.js & action bridge
  const probeFiles = [
    { id: "file.links", path: "links.json", required: false },
    { id: "file.runtime", path: "runtime/index.js", required: true },
    { id: "file.wellknown", path: ".well-known/nsdeploy-agent.json", required: false },
  ];
  if (manifest.actions?.bridge) {
    probeFiles.push({ id: "file.bridge", path: manifest.actions.bridge, required: false });
  }

  const probeResults = await Promise.all(
    probeFiles.map(async (probe) => {
      const url = new URL(probe.path, normalized).href;
      try {
        const res = await timedFetch(url);
        if (res.ok) {
          return { id: probe.id, status: "pass", message: `Reachable: ${probe.path}` };
        }
        return { id: probe.id, status: probe.required ? "fail" : "warn", message: `${probe.path} returned HTTP ${res.status}.` };
      } catch (err) {
        return { id: probe.id, status: probe.required ? "fail" : "warn", message: `Could not reach ${probe.path}: ${err.message}` };
      }
    })
  );
  checks.push(...probeResults);

  const ok = !checks.some((c) => c.status === "fail");
  return { ok, siteUrl: normalized, checks, manifest, network, externalPeers };
}
