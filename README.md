# Aurexon GmbH — Website v7.28

Physical commodity trading platform · Vienna, Austria

---

## What's New in v7.28

### Part 1 — UI/UX Fixes

**Home page**
- Removed the vertical gold left-border line from the `GmbH · FN …` legal box
- Removed the vertical gold left-border line from the "PUBLIC PRICE INFORMATION" panel
- Source attribution moved to a single clean horizontal line directly under the panel title: *"Source: Twelve Data, MetalpriceAPI · Informational only · No investment advice"*
- Trust strip: removed `$4.2B+`, `45+`, `120+`, `24/7` figures; `Wien` retained

**About page**
- Background image (`stephansdom.jpg`) now covers the **full page** (breaks out of `max-w-7xl`), identical behaviour to the home hero background
- Quote blockquote *"We exist to make complex commodity transactions…"* deleted

### Part 2 — Builder.io Integration

Full Builder.io visual editor integration for Next.js 14 App Router.

---

## Builder.io Setup (5 minutes)

### Step 1 — Get your API Key
1. Sign up or log in at **https://builder.io**
2. Go to **Account → Space Settings** (or https://builder.io/account/space)
3. Copy your **Public API Key**

### Step 2 — Add the key to Vercel
1. Open your Vercel project → **Settings → Environment Variables**
2. Add a new variable:
   - **Name:** `NEXT_PUBLIC_BUILDER_API_KEY`
   - **Value:** `<your-public-api-key>`
3. Click **Save** and **Redeploy**

> Alternatively, edit `src/builder-config.ts` directly and paste the key into
> the `BUILDER_API_KEY` variable (clearly marked with ▼▼▼ arrows).

### Step 3 — Connect your site to Builder.io
1. In Builder.io, go to **Models** → select or create a **Page** model
2. Go to **Settings → Preview URL** and set it to `https://your-vercel-url.vercel.app`
3. Create a new page, set the **URL** (e.g. `/en/landing-page`), and publish

Your page is now live at `https://your-site.com/en/landing-page`.

---

## Key Files Added / Changed

| File | Change |
|---|---|
| `src/builder-config.ts` | **NEW** — API key + model name config |
| `src/app/[locale]/[[...page]]/page.tsx` | **NEW** — Builder.io catch-all route |
| `src/components/BuilderContent.tsx` | **NEW** — Client component wrapper for Builder.io |
| `next.config.mjs` | Updated CSP, `frame-ancestors`, removed `X-Frame-Options`, added Builder CDN to `img-src` and `remotePatterns` |
| `.env.example` | Added `NEXT_PUBLIC_BUILDER_API_KEY` |
| `src/middleware.ts` | Minor comment update |
| `src/app/[locale]/page.tsx` | UI fixes (gold lines, trust strip, source text) |
| `src/app/[locale]/about/page.tsx` | Full-page background, quote deleted |

---

## Deployment

### Vercel (recommended — zero config)
1. Push to GitHub
2. Import repository in Vercel
3. Set environment variables (see `.env.example`)
4. Deploy — Vercel runs `npm install` and `npm run build` automatically

### Local development
```bash
cp .env.example .env.local
# Fill in your keys
npm install
npm run dev
```

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_BUILDER_API_KEY` | For Builder.io | Public API key from builder.io/account/space |
| `TWELVE_DATA_API_KEY` | For live prices | Twelve Data free-tier key |
| `METALPRICE_API_KEY` | For live prices | MetalpriceAPI free-tier key |
| `RESEND_API_KEY` | For contact forms | Resend email delivery |
| `CONTACT_EMAIL` | For contact forms | Recipient address |
| `NEXT_PUBLIC_APP_URL` | SEO | Canonical URL e.g. `https://aurexon.at` |

---

## Image Assets (not included in ZIP)

Place these in the `public/` folder after extracting:

| File | Used on |
|---|---|
| `danube-freight.jpg` | Home hero background |
| `stephansdom.jpg` | About page full-screen background |

---

## Version History

| Version | Summary |
|---|---|
| v7.28 | Builder.io integration + UI fixes (gold lines, trust strip, quote) |
| v7.27 | Background image fix (home + about) |
| v7.26 | Ticker source label fix |
| v7.25 | Panel resize, logo update, stats box removed |
| v7.24 | Full audit fix (fonts, blend mode, legal, a11y, SEO) |
| v7.23 | Advanced MarketTable + CommodityChart + BasisCalculator + IncotermsClient |
