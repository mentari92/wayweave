// language: JavaScript (ES Module), file: scripts/test-wayweave.mjs, runtime: Node 20+
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

import { registerWebMcpTools } from "../sites/wayweave-hub/js/webmcp.js";
import { computeOfferDigest, computeReceiptChainRoot, verifyAttestationEnvelope } from "../sites/wayweave-hub/js/crypto-trust.js";
import { PASSPORTS, DESTINATIONS } from "../sites/wayweave-hub/js/countries-iso.js";
import { startAllServers } from "./dev-server.mjs";

const execFileAsync = promisify(execFile);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("WebMCP tool schema accepts all 197 ISO-2 country codes", async () => {
  const registeredTools = [];
  const origNav = globalThis.navigator;
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: { modelContext: { registerTool: (tool) => registeredTools.push(tool) } },
  });
  try {
    let calledArgs = null;
    const state = registerWebMcpTools({
      onWeave: async (args) => {
        calledArgs = args;
        return { ok: true };
      },
      onAudit: async (url) => ({ ok: true, url }),
    });
    assert.equal(state.supported, true);
    assert.deepEqual(state.registered, ["wayweave_weave_trip", "wayweave_audit_site"]);

    const weaveTool = registeredTools.find((t) => t.name === "wayweave_weave_trip");
    const props = weaveTool.inputSchema.properties;
    assert.equal(props.passportCode.enum, undefined, "must not restrict passports to a hardcoded subset");
    assert.equal(props.destinationCode.enum, undefined, "must not restrict destinations to a hardcoded subset");
    assert.equal(props.passportCode.pattern, "^[A-Z]{2}$");
    assert.equal(props.destinationCode.pattern, "^[A-Z]{2}$");

    const isoRe = new RegExp(props.passportCode.pattern);
    assert.equal(isoRe.test("NG"), true);
    assert.equal(isoRe.test("FR"), true);
    assert.equal(isoRe.test("BR"), true);

    const res = await weaveTool.execute({ passportCode: "NG", destinationCode: "FR", nights: 5 });
    assert.equal(res.ok, true);
    assert.equal(calledArgs.passportCode, "NG");
    assert.equal(calledArgs.destinationCode, "FR");
  } finally {
    Object.defineProperty(globalThis, "navigator", { configurable: true, value: origNav });
  }
});

test("SHA-256 receipt digest matches Node crypto independently and deterministically", async () => {
  const payload = { ok: true, passport: "ID", destination: "JP", maxStayDays: 15, durationCompliant: true };
  const digest = await computeOfferDigest("https://visadesk.mentarich.com/", "check_visa_readiness", payload);
  assert.equal(digest.ok, true);
  assert.match(digest.fullHex, /^[0-9a-f]{64}$/);
  const expected = crypto.createHash("sha256").update(digest.rawJson, "utf8").digest("hex");
  assert.equal(digest.fullHex, expected);
});

test("ECDSA P-256 origin attestations verify cleanly via Web Crypto and reject tampering", async () => {
  const peers = [
    { site: "visa-desk", origin: "https://visadesk.mentarich.com/" },
    { site: "local-stay", origin: "https://localstay.mentarich.com/" },
    { site: "local-tours", origin: "https://localtours.mentarich.com/" },
  ];

  for (const peer of peers) {
    const siteDir = path.join(root, "sites", peer.site);
    const jwk = JSON.parse(fs.readFileSync(path.join(siteDir, ".well-known/wayweave-jwk.json"), "utf8"));
    const att = JSON.parse(fs.readFileSync(path.join(siteDir, ".well-known/wayweave-attestation.json"), "utf8"));

    assert.equal(jwk.d, undefined, "public JWK must NEVER contain private key parameter d");

    const check = await verifyAttestationEnvelope(jwk, att, peer.origin);
    assert.equal(check.ok, true, `${peer.site} attestation must verify: ${check.reason}`);

    // Every attested artifact hash must match the actual file on disk
    for (const [rel, expectedHash] of Object.entries(check.artifacts)) {
      const actualHash = crypto.createHash("sha256").update(fs.readFileSync(path.join(siteDir, rel))).digest("hex");
      assert.equal(actualHash, expectedHash, `${peer.site}/${rel} hash mismatch`);
    }

    // Tampering with payloadJson must fail verification
    const tampered = { ...att, payloadJson: att.payloadJson.replace(peer.origin, "https://evil.example/") };
    const bad = await verifyAttestationEnvelope(jwk, tampered, "https://evil.example/");
    assert.equal(bad.ok, false, "tampered attestation must be rejected");
  }
});

test("Local country catalog hydrates 197 ISO-2 passports and destinations", () => {
  assert.equal(PASSPORTS.length, 197);
  assert.equal(DESTINATIONS.length, 197);
  assert.ok(PASSPORTS.every((c) => /^[A-Z]{2}$/.test(c.code)));
  assert.ok(DESTINATIONS.every((c) => /^[A-Z]{2}$/.test(c.code)));
});

test("Hub validator copy stays byte-for-byte identical to packages/wayweave-validator", () => {
  const pkgSrc = fs.readFileSync(path.join(root, "packages/wayweave-validator/index.js"), "utf8");
  const hubSrc = fs.readFileSync(path.join(root, "sites/wayweave-hub/js/validator.js"), "utf8");
  assert.equal(hubSrc, pkgSrc);
});

test("Hub index.html honors Consent-Before-Contact initial states and exposes external peer caller", () => {
  const html = fs.readFileSync(path.join(root, "sites/wayweave-hub/index.html"), "utf8");
  assert.doesNotMatch(html, /Negotiating direct rate\.\.\./);
  assert.doesNotMatch(html, /Quoting local bundle\.\.\./);
  assert.doesNotMatch(html, />3 Peers Connected</);
  assert.match(html, /id="consent-gate"/);
  assert.match(html, /id="ext-bridge-panel"/);
});

test("wayweave-validator CLI audits live HTTP origins and emits JSON report", async () => {
  const servers = await startAllServers();
  try {
    const url = `http://localhost:${servers[0].port}/`;
    const { stdout } = await execFileAsync(process.execPath, [
      path.join(root, "packages/wayweave-validator/cli.mjs"),
      url,
      "--json",
    ]);
    const report = JSON.parse(stdout);
    assert.equal(report.ok, true);
    assert.ok(report.checks.length >= 15);
  } finally {
    for (const s of servers) s.server.close();
  }
});

test("Receipt chain root deterministically binds consent, payloads, and ECDSA signatures and detects 1-byte tampering", async () => {
  const bundle = {
    consent: { approvedAt: "2026-12-22T00:00:00.000Z", approvedOrigins: ["https://visadesk.mentarich.com/"] },
    receipts: [{ peerOrigin: "https://visadesk.mentarich.com/", action: "check_visa_readiness", sha256: "a".repeat(64) }],
    attestations: [{ peerOrigin: "https://visadesk.mentarich.com/", keyId: "visadesk-p256-2026-12", attestation: { signatureBase64Url: "sig123" } }],
  };
  const root1 = await computeReceiptChainRoot(bundle);
  const root2 = await computeReceiptChainRoot(bundle);
  assert.match(root1, /^[0-9a-f]{64}$/);
  assert.equal(root1, root2);

  const tampered = {
    ...bundle,
    receipts: [{ ...bundle.receipts[0], sha256: "b" + "a".repeat(63) }],
  };
  const rootBad = await computeReceiptChainRoot(tampered);
  assert.notEqual(root1, rootBad);
});

test("All 4 origins publish multi-agent Neuro SAN hierarchies with unique agent names", () => {
  const hubNet = JSON.parse(fs.readFileSync(path.join(root, "sites/wayweave-hub/wayweave_coordinator.network.json"), "utf8"));
  assert.ok(hubNet.tools.length >= 4, "WayWeave hub must publish 4-agent Neuro SAN hierarchy");
  assert.equal(new Set(hubNet.tools.map((t) => t.name)).size, hubNet.tools.length);

  for (const [site, file] of [
    ["visa-desk", "visa_desk.network.json"],
    ["local-stay", "local_stay.network.json"],
    ["local-tours", "local_tours.network.json"],
  ]) {
    const net = JSON.parse(fs.readFileSync(path.join(root, "sites", site, file), "utf8"));
    assert.ok(net.tools.length >= 2, `${site} must publish >= 2 Neuro SAN agents`);
    assert.equal(new Set(net.tools.map((t) => t.name)).size, net.tools.length);
  }
});

test("Community building blocks ship: <wayweave-trust-badge>, reusable GitHub Action, 1-byte tamper demo, and third-party peer presets", () => {
  const badgeSrc = fs.readFileSync(path.join(root, "sites/wayweave-hub/embed/wayweave-trust-badge.js"), "utf8");
  assert.match(badgeSrc, /customElements\.define\("wayweave-trust-badge"/);

  const actionYml = fs.readFileSync(path.join(root, "action.yml"), "utf8");
  assert.match(actionYml, /using:\s*"composite"/);
  assert.match(actionYml, /wayweave-validator\/cli\.mjs/);

  const verifyHtml = fs.readFileSync(path.join(root, "sites/wayweave-hub/verify.html"), "utf8");
  assert.match(verifyHtml, /id="tamper-btn"/);
  assert.match(verifyHtml, /<wayweave-trust-badge/);

  const indexHtml = fs.readFileSync(path.join(root, "sites/wayweave-hub/index.html"), "utf8");
  assert.match(indexHtml, /https:\/\/montbaga\.github\.io\/agent-customs\//);
  assert.match(indexHtml, /https:\/\/ahmed-za55\.github\.io\/agentguard\//);
});
