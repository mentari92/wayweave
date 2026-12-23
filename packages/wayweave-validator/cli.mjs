#!/usr/bin/env node
// language: JavaScript (ES Module), file: packages/wayweave-validator/cli.mjs, runtime: Node 18+
// Zero-dependency CLI to audit any public Open Agentic Website URL against WWAW MVP Profile 0.3.
import { auditAgenticSite } from "./index.js";

const args = process.argv.slice(2);
if (args.includes("--version") || args.includes("-v")) {
  console.log("wayweave-validator 1.0.0");
  process.exit(0);
}
if (args.includes("--help") || args.includes("-h")) {
  console.log("Usage: npx wayweave-validator <url> [url...] [--json]\n");
  console.log("Audits one or more public Open Agentic Website URLs against WWAW MVP Profile 0.3.");
  console.log("  --json     Emit machine-readable JSON report");
  console.log("  --version  Print package version");
  process.exit(0);
}

const asJson = args.includes("--json");
const urls = args.filter((a) => !a.startsWith("-"));

if (urls.length === 0) {
  console.error("Usage: npx wayweave-validator <url> [url...] [--json]");
  process.exit(2);
}

const reports = [];
let allOk = true;

for (const url of urls) {
  const report = await auditAgenticSite(url);
  reports.push(report);
  if (!report.ok) allOk = false;

  if (!asJson) {
    const pass = report.checks.filter((c) => c.status === "pass").length;
    const warn = report.checks.filter((c) => c.status === "warn").length;
    const fail = report.checks.filter((c) => c.status === "fail").length;
    console.log(`\n${report.ok ? "PASS" : "FAIL"} ${report.siteUrl} (${pass} pass, ${warn} warn, ${fail} fail)`);
    for (const c of report.checks) {
      console.log(`  [${c.status.toUpperCase()}] ${c.id}: ${c.message}`);
    }
  }
}

if (asJson) {
  console.log(JSON.stringify(reports.length === 1 ? reports[0] : reports, null, 2));
}

process.exit(allOk ? 0 : 1);
