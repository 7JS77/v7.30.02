/**
 * builder-config.ts — Builder.io Configuration
 * ─────────────────────────────────────────────────────────────────────────────
 * HOW TO SET YOUR API KEY:
 *
 *   Option A (recommended — Vercel environment variable):
 *     1. Go to Vercel dashboard → your project → Settings → Environment Variables
 *     2. Add:  NEXT_PUBLIC_BUILDER_API_KEY  =  <your-public-api-key>
 *     3. Re-deploy. No code changes needed.
 *
 *   Option B (hard-code for quick testing):
 *     Replace the empty string below with your Builder.io Public API Key.
 *     Find it at: https://builder.io/account/space  →  "Public API Key"
 *     ⚠ Do NOT commit a real API key to a public repository.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * WHERE TO GET YOUR KEY:
 *   1. Sign up / log in at https://builder.io
 *   2. Go to Account → Space Settings (or https://builder.io/account/space)
 *   3. Copy the "Public API Key" (looks like: abc123def456...)
 * ─────────────────────────────────────────────────────────────────────────────
 */

// ▼▼▼ PASTE YOUR BUILDER.IO PUBLIC API KEY HERE (or set env var above) ▼▼▼
export const BUILDER_API_KEY: string =
  process.env.NEXT_PUBLIC_BUILDER_API_KEY ?? 'YOUR_BUILDER_PUBLIC_API_KEY_HERE';
// ▲▲▲ ─────────────────────────────────────────────────────────────────── ▲▲▲

/**
 * Builder.io model name for pages.
 * In the Builder.io UI this is the "Model" you create for your pages
 * (default is "page"). Change if you use a custom model name.
 */
export const BUILDER_PAGE_MODEL = 'page';
