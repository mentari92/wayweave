// language: JavaScript (ES Module), file: scripts/verify-conformance.mjs, runtime: Node 18+
// Automated MVP Profile 0.3 conformance audit across all 4 live WayWeave HTTP origins.
import { startAllServers } from "./dev-server.mjs";
import { auditAgenticSite } from "../packages/wayweave-validator/index.js";

const running = await startAllServers();
let allPassed = true;

try {
  for (const s of running) {
    const url = `http://localhost:${s.port}/`;
    const report = await auditAgenticSite(url);
    const passes = report.checks.filter((c) => c.status === "pass").length;
    const warns = report.checks.filter((c) => c.status === "warn").length;
    const fails = report.checks.filter((c) => c.status === "fail");

    console.log(`\n=== ${s.name} (${url}) ===`);
    console.log(`Result: ${report.ok ? "PASS" : "FAIL"} (${passes} pass, ${warns} warn, ${fails.length} fail)`);
    for (const c of report.checks) {
      if (c.status !== "pass") {
        console.log(`  [${c.status.toUpperCase()}] ${c.id}: ${c.message}`);
      }
    }
    if (!report.ok) allPassed = false;
  }
} finally {
  for (const s of running) {
    s.server.close();
  }
}

if (!allPassed) {
  process.exit(1);
}
console.log("\nAll 4 origins passed WWAW MVP Profile 0.3 conformance checks.");
