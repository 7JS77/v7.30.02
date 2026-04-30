/**
 * middleware.ts — v7.29
 *
 * next-intl locale routing middleware.
 * Builder.io catch-all pages (under /[locale]/[[...page]]) are handled by
 * Next.js routing normally — no middleware changes needed for them since
 * they live under a locale prefix that next-intl already recognises.
 *
 * The matcher excludes:
 *  - /api/*            — API routes handle their own responses
 *  - /_next/*          — Next.js internals
 *  - /_vercel/*        — Vercel internals
 *  - /.*\..*           — Static files (favicon.ico, logo.jpg, etc.)
 *  - /builder-preview  — Builder.io preview URL (no locale prefix needed)
 */
import createMiddleware from 'next-intl/middleware';

export default createMiddleware({
  locales: ['de', 'en', 'es'],
  defaultLocale: 'de',
  localePrefix: 'always',
});

export const config = {
  matcher: [
    '/',
    '/(de|en|es)/:path*',
    '/((?!api|_next|_vercel|builder-preview|.*\\..*).*)',
  ],
};
