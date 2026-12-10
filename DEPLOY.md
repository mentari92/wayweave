# WayWeave — Zero-Cost ($0) Production Deployment Guide

WayWeave is 100% static HTML/CSS/ES-Modules. Deploy all 4 independent origins for **$0/month** on **Cloudflare Pages** (each site folder already includes a `_headers` file with open CORS headers).

---

## Step 1: Deploy the 3 Peer Sites First

Using `npx wrangler pages deploy` (or Cloudflare Dashboard → Workers & Pages → Create Pages Project → Direct Upload / Git):

```bash
cd /Users/mentarirahman/Documents/WayWeave
npm run sync

npx wrangler pages deploy sites/visa-desk   --project-name wayweave-visa
npx wrangler pages deploy sites/local-stay  --project-name wayweave-stay
npx wrangler pages deploy sites/local-tours --project-name wayweave-tours
```

Note the 3 live HTTPS URLs returned by Cloudflare Pages (for example):
- `https://wayweave-visa.pages.dev`
- `https://wayweave-stay.pages.dev`
- `https://wayweave-tours.pages.dev`

---

## Step 2: Point `wayweave-hub` to the 3 Live HTTPS Peer Origins

Run the automated origin switcher script (updates `agent-manifest.json`, `wayweave_coordinator.network.json`, `links.json`, and `js/config.js` in one command):

```bash
node scripts/configure-origins.mjs \
  --visa https://wayweave-visa.pages.dev \
  --stay https://wayweave-stay.pages.dev \
  --tours https://wayweave-tours.pages.dev
```

To switch back to local 4-port development at any time:

```bash
node scripts/configure-origins.mjs --local
```

---

## Step 3: Deploy `wayweave-hub`

```bash
npx wrangler pages deploy sites/wayweave-hub --project-name wayweave-hub
```

---

## Step 4: Verify Live Production Conformance

Audit all 4 deployed HTTPS origins from your terminal using `wayweave-validator`:

```bash
node -e '
import("./packages/wayweave-validator/index.js").then(async ({ auditAgenticSite }) => {
  for (const url of [
    "https://wayweave-hub.pages.dev/",
    "https://wayweave-visa.pages.dev/",
    "https://wayweave-stay.pages.dev/",
    "https://wayweave-tours.pages.dev/",
  ]) {
    const r = await auditAgenticSite(url);
    console.log(url, r.ok ? "PASS" : "FAIL", `${r.checks.filter(c => c.status === "pass").length} pass`);
  }
});
'
```
