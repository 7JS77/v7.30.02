import createNextIntlPlugin from 'next-intl/plugin';
import BundleAnalyzer from '@next/bundle-analyzer';

const withNextIntl = createNextIntlPlugin('./lib/i18n.ts');

// Bundle Analyzer — run `ANALYZE=true npm run build` to open the treemap report.
// The env-guard ensures the analyzer is a true no-op (zero overhead) in normal
// builds; it only activates when you explicitly set ANALYZE=true.
const withBundleAnalyzer = BundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

const isDev = process.env.NODE_ENV === 'development';

/**
 * Builder.io requires:
 *  1. frame-ancestors set to app.builder.io (not 'none') so the visual editor
 *     can load your site in its iframe for live editing.
 *  2. X-Frame-Options removed — modern browsers use CSP frame-ancestors instead.
 *  3. connect-src includes cdn.builder.io for API calls.
 *  4. img-src includes cdn.builder.io for images uploaded in Builder.
 */
const BUILDER_FRAME_ANCESTOR = 'https://app.builder.io';
const BUILDER_CDN = 'https://cdn.builder.io';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // NOTE: output:'standalone' is intentionally omitted.
  // Vercel uses its own proprietary output format and explicitly documents that
  // output:'standalone' must NOT be set when deploying to Vercel — it changes
  // how Next.js writes build artefacts in a way that breaks Vercel's build system.
  // Use output:'standalone' only for self-hosted Docker/Node deployments.
  poweredByHeader: false,
  reactStrictMode: true,

  images: {
    // dangerouslyAllowSVG lets Builder.io serve SVG assets via next/image.
    // contentDispositionType: 'attachment' is REQUIRED alongside this flag —
    // it forces the browser to download SVGs rather than render them inline,
    // preventing embedded <script> tags in SVGs from executing (XSS vector).
    // See: https://nextjs.org/docs/app/api-reference/components/image#dangerouslyallowsvg
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: 'cdn.builder.io' },
      { protocol: 'https', hostname: '*.builder.io' },
    ],
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options',  value: 'nosniff' },
          // X-Frame-Options intentionally omitted — Builder.io needs iframe access.
          // CSP frame-ancestors below is the modern replacement.
          { key: 'X-XSS-Protection',        value: '1; mode=block' },
          { key: 'Referrer-Policy',          value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy',       value: 'camera=(), microphone=(), geolocation=()' },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              `script-src 'self' ${BUILDER_CDN} ${isDev ? "'unsafe-eval' 'unsafe-inline'" : "'unsafe-inline'"}`,
              `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com ${BUILDER_CDN}`,
              `font-src 'self' data: https://fonts.gstatic.com ${BUILDER_CDN}`,
              `img-src 'self' data: blob: ${BUILDER_CDN} https://*.builder.io`,
              `connect-src 'self' ${BUILDER_CDN} https://builder.io${isDev ? ' wss://localhost:* ws://localhost:*' : ''}`,
              `frame-ancestors 'self' ${BUILDER_FRAME_ANCESTOR}`,
              `frame-src 'self' ${BUILDER_CDN}`,
            ].join('; '),
          },
          {
            key: 'Strict-Transport-Security',
            value: isDev ? '' : 'max-age=31536000; includeSubDomains',
          },
        ].filter((h) => h.value !== ''),
      },
      {
        source: '/_next/static/(.*)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/api/(.*)',
        headers: [{ key: 'Cache-Control', value: 'no-store, must-revalidate' }],
      },
    ];
  },
};

export default withBundleAnalyzer(withNextIntl(nextConfig));
