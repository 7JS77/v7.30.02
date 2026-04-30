/**
 * app/robots.ts — Dynamic robots.txt via Next.js App Router Metadata API
 *
 * Rendered at /robots.txt on every request (no caching needed — it's tiny
 * and changes only on deploy).
 *
 * ─── Disallow rationale ───────────────────────────────────────────────────
 *
 *  /api/              Server-side API routes — not indexable HTML pages.
 *                     Also prevents bots from triggering rate-limited endpoints.
 *
 *  /_next/            Next.js internal assets (chunks, HMR, etc.).
 *
 *  /_vercel/          Vercel system routes (analytics beacon, speed insights).
 *
 *  /builder-preview   Builder.io visual-editor preview URL.  CRITICAL: this
 *  /builder-preview/  path must never be indexed — it bypasses authentication
 *                     and renders unpublished draft content.  Both the bare
 *                     path and trailing-slash variant are listed because some
 *                     crawlers treat them as distinct URLs.
 *
 * ─── Sitemap & host ───────────────────────────────────────────────────────
 *
 *  host      — canonical domain hint for Yandex and other crawlers.
 *  sitemap   — absolute URL; Googlebot auto-discovers from robots.txt.
 *
 * ─── Environment ──────────────────────────────────────────────────────────
 *
 *  Set NEXT_PUBLIC_APP_URL=https://aurexon.at in Vercel environment variables.
 *  Without it, the URLs fall back to the production domain safely.
 */

import type { MetadataRoute } from 'next';
import { APP_URL } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        // All crawlers — comprehensive disallow list.
        userAgent: '*',
        allow: '/',
        disallow: [
          // ── API & system internals ──────────────────────────────────────
          '/api/',         // Server API routes — not public HTML content
          '/_next/',       // Next.js build artefacts and HMR WebSocket paths
          '/_vercel/',     // Vercel observability / system routes

          // ── Builder.io preview — MUST NOT be indexed ───────────────────
          // The preview route renders draft (unpublished) CMS content without
          // authentication.  Indexing it would expose unfinished copy and
          // create duplicate-content penalties.
          '/builder-preview',
          '/builder-preview/',
        ],
      },
    ],
    // Absolute sitemap URL — Googlebot reads this from robots.txt directly.
    sitemap: `${APP_URL}/sitemap.xml`,
    // Canonical host hint (Yandex, Bing secondary signal).
    host: APP_URL,
  };
}
