/**
 * app/sitemap.ts — Dynamic sitemap.xml via Next.js App Router Metadata API
 *
 * Rendered at /sitemap.xml and submitted to search engines via robots.txt.
 *
 * ─── Architecture ─────────────────────────────────────────────────────────
 *
 *  All static routes are multiplied across all supported locales to produce
 *  a flat list of sitemap entries.  Builder.io dynamic pages (catch-all
 *  [locale]/[...page]) are excluded — they should be added via a separate
 *  Builder.io sitemap integration if required.
 *
 *  The /builder-preview path is intentionally absent — it is disallowed in
 *  robots.ts and must never appear in the sitemap.
 *
 * ─── Priority & change-frequency guidance ────────────────────────────────
 *
 *  Priority is a HINT to crawlers, not a ranking signal.  Values chosen:
 *    1.0  — Locale home pages (highest crawl priority)
 *    0.9  — Live-data pages updated continuously (markets, intelligence)
 *    0.8  — Core product/service pages (updated weekly)
 *    0.7  — Supporting content pages (updated occasionally)
 *    0.3  — Legal/compliance pages (rarely updated, low SEO value)
 *
 * ─── Environment ──────────────────────────────────────────────────────────
 *
 *  Set NEXT_PUBLIC_APP_URL=https://aurexon.at in Vercel environment variables.
 */

import type { MetadataRoute } from 'next';
import { locales } from '@/lib/i18n';
import { APP_URL } from '@/lib/seo';

// ---------------------------------------------------------------------------
// Route registry
// ---------------------------------------------------------------------------

type RouteConfig = {
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
  priority: number;
};

/**
 * All static routes served by the [locale] layout.
 * Path is WITHOUT the locale prefix — it is prepended in the loop below.
 * Do NOT include /builder-preview or /api routes.
 */
const ROUTES: RouteConfig[] = [
  // ── Core ──────────────────────────────────────────────────────────────
  { path: '',               changeFrequency: 'weekly',  priority: 1.0 }, // home
  { path: '/about',         changeFrequency: 'monthly', priority: 0.8 },
  { path: '/contact',       changeFrequency: 'monthly', priority: 0.8 },

  // ── Products / live data ───────────────────────────────────────────────
  { path: '/markets',       changeFrequency: 'hourly',  priority: 0.9 }, // live prices
  { path: '/commodities',   changeFrequency: 'weekly',  priority: 0.8 },
  { path: '/intelligence',  changeFrequency: 'hourly',  priority: 0.9 }, // live news
  { path: '/incoterms',     changeFrequency: 'yearly',  priority: 0.7 },
  { path: '/intermediation',changeFrequency: 'monthly', priority: 0.8 },

  // ── Legal ─────────────────────────────────────────────────────────────
  { path: '/impressum',          changeFrequency: 'yearly', priority: 0.3 },
  { path: '/datenschutz',        changeFrequency: 'yearly', priority: 0.3 },
  { path: '/agb',                changeFrequency: 'yearly', priority: 0.3 },
  { path: '/haftungsausschluss', changeFrequency: 'yearly', priority: 0.3 },
];

// ---------------------------------------------------------------------------
// sitemap()
// ---------------------------------------------------------------------------

export default function sitemap(): MetadataRoute.Sitemap {
  /**
   * lastModified strategy:
   *  - Static routes: use build time (this file is re-evaluated on each deploy,
   *    so the date reflects when the content was last deployed — accurate for
   *    legal / about / contact pages).
   *  - Live-data routes (markets, intelligence): Google re-crawls hourly-tagged
   *    URLs based on changeFrequency, so exact lastModified matters less.
   *    We still use build time to avoid stale dates.
   */
  const buildTime = new Date();

  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    for (const { path, changeFrequency, priority } of ROUTES) {
      entries.push({
        url: `${APP_URL}/${locale}${path}`,
        lastModified: buildTime,
        changeFrequency,
        priority,
      });
    }
  }

  return entries;
}
