/**
 * lib/seo.ts — SEO metadata utilities
 *
 * Single source of truth for hreflang / alternates generation across every
 * page that implements generateMetadata.  All output URLs are absolute so the
 * function is independent of metadataBase (which only resolves relative paths).
 *
 * Google's hreflang specification requires:
 *   1. One <link rel="alternate" hreflang="xx"> per supported locale.
 *   2. An <link rel="alternate" hreflang="x-default"> indicating the fallback
 *      page shown when no locale matches the visitor's browser preference.
 *   3. Every alternate URL must also list the other locales (self-referencing
 *      set) — handled automatically here since all pages call this function.
 *   4. Canonical URL matches the hreflang entry for the current locale.
 *
 * Reference:
 *   https://developers.google.com/search/docs/specialty/international/localized-versions
 */

import type { Metadata } from 'next';
import { locales, type Locale } from '@/lib/i18n';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/**
 * Canonical base URL.  MUST be set in Vercel environment variables as
 * NEXT_PUBLIC_APP_URL=https://aurexon.at (no trailing slash).
 * Falls back to the production domain for safety.
 */
export const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '') ?? 'https://aurexon.at';

/**
 * Default locale — Austrian German is the primary market.
 * x-default hreflang points here so search engines serve German to unmatched
 * visitors before falling back to English.
 */
const DEFAULT_LOCALE: Locale = 'de';

// ---------------------------------------------------------------------------
// generateAlternates
// ---------------------------------------------------------------------------

/**
 * Generates a fully-qualified Next.js `Metadata['alternates']` object for any
 * page in the Aurexon platform.
 *
 * Produces:
 *   <link rel="canonical"            href="https://aurexon.at/{locale}{path}" />
 *   <link rel="alternate" hreflang="de"        href="https://aurexon.at/de{path}" />
 *   <link rel="alternate" hreflang="en"        href="https://aurexon.at/en{path}" />
 *   <link rel="alternate" hreflang="es"        href="https://aurexon.at/es{path}" />
 *   <link rel="alternate" hreflang="x-default" href="https://aurexon.at/de{path}" />
 *
 * ─── Usage ────────────────────────────────────────────────────────────────
 *
 * In a LAYOUT generateMetadata (locale root, path = ''):
 *   return { title: '...', alternates: generateAlternates(locale) };
 *
 * In a PAGE generateMetadata (sub-route, explicit path):
 *   return { title: '...', alternates: generateAlternates(locale, '/markets') };
 *
 * ─── Parameters ───────────────────────────────────────────────────────────
 *
 * @param locale - Current page locale (used to set the canonical URL)
 * @param path   - Path WITHOUT locale prefix and WITHOUT trailing slash.
 *                 Defaults to '' (locale root page).
 *                 Examples: '' | '/markets' | '/about' | '/intermediation'
 */
export function generateAlternates(
  locale: Locale,
  path = '',
): NonNullable<Metadata['alternates']> {
  // Build one entry per supported locale.
  // Object.fromEntries keeps insertion order — locales = ['de','en','es'].
  const languages = Object.fromEntries(
    locales.map((loc) => [loc, `${APP_URL}/${loc}${path}`]),
  ) as Record<string, string>;

  // x-default: shown when no locale in the `languages` map matches.
  // Pointing to the default locale (Austrian German) is the recommended pattern
  // for sites where one locale is clearly primary (see Google spec §3).
  languages['x-default'] = `${APP_URL}/${DEFAULT_LOCALE}${path}`;

  return {
    // Canonical URL for the current locale.
    // Next.js renders this as <link rel="canonical" href="..."/>.
    canonical: `${APP_URL}/${locale}${path}`,
    // All locale variants — Next.js renders each as
    // <link rel="alternate" hreflang="{key}" href="{value}"/>.
    languages,
  };
}
