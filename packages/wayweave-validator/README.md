# `wayweave-validator`

Zero-dependency CLI and ES module for **Node 18+ and browsers** that audits any public **Open Agentic Website** against **Worldwide Agentic Web (WWAW) MVP Profile 0.3**.

Built as an open MIT-licensed community building block by [WayWeave](https://wayweave.mentarich.com/) (listed in Cognizant's official [`cognizant-ai-labs/agentic-web`](https://github.com/cognizant-ai-labs/agentic-web/pull/311) directory).

## 1-Line CLI Usage (`npx`)

```bash
npx wayweave-validator https://wayweave.mentarich.com/
```

Audit multiple origins or emit JSON for CI pipelines:

```bash
npx wayweave-validator https://wayweave.mentarich.com/ https://visadesk.mentarich.com/ --json
```

## Programmatic Usage (Node 18+ & Browser ESM)

```js
import { auditAgenticSite } from "wayweave-validator";

const report = await auditAgenticSite("https://wayweave.mentarich.com/");
console.log(report.ok, report.checks);
```

## What It Checks

- **`agent-manifest.json`** structure (`brand`, `networks[]`, `front_man`, `hocon`, `llm_router`, `peer_policy`, `linking`, `deployment`, `actions`)
- **Resolved Neuro SAN network JSON** (`metadata`, `tools[]`, unique agent names, front agent resolution, cross-domain peer URLs)
- **CORS headers** (`Access-Control-Allow-Origin`)
- **Required WWAW artifacts**: `runtime/index.js`, `links.json`, `.well-known/nsdeploy-agent.json`, and `bridge/action-bridge.html`
- **ECDSA P-256 origin attestations** (`/.well-known/origin-attestation.json` Web Crypto verification when published)

## Companion Building Blocks

- **Reusable GitHub Action:** `uses: mentari92/wayweave@main` (drop WWAW conformance CI into any repo in 4 lines)
- **1-Line Drop-in Web Component:** `<wayweave-trust-badge site="https://your-site.example/">` via `https://wayweave.mentarich.com/embed/wayweave-trust-badge.js`
- **Interactive Browser Inspector & 3rd-Party Action-Bridge Caller:** `https://wayweave.mentarich.com/` (Protocol Inspector tab)

## License

MIT © 2026 Mentari Rahman (Mentarich LLC)
