/**
 * app/[locale]/[...page]/page.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Builder.io catch-all route — Next.js 14 App Router
 * SDK: @builder.io/sdk-react v5
 *
 * Uses [...page] (REQUIRED catch-all) — not [[...page]] (optional).
 * This avoids the "same specificity" conflict with app/[locale]/page.tsx:
 *
 *   app/[locale]/page.tsx          → handles /en  /de  /es
 *   app/[locale]/[...page]/page.tsx → handles /en/anything /de/anything
 *
 * Builder.io pages created in the visual editor must therefore have a URL
 * with at least one path segment after the locale, e.g. /en/landing-page.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { notFound } from 'next/navigation';
import { unstable_setRequestLocale } from 'next-intl/server';
import { fetchOneEntry, isPreviewing } from '@builder.io/sdk-react';
import { RenderBuilderContent } from '@/components/BuilderContent';
import { BUILDER_API_KEY, BUILDER_PAGE_MODEL } from '@/builder-config';
import { locales, type Locale } from '@/lib/i18n';

// No static params needed — Builder.io pages are created dynamically in the CMS
export function generateStaticParams() {
  return locales.map((locale) => ({ locale, page: ['__builder_preview__'] }));
}

interface BuilderPageProps {
  params: { locale: Locale; page: string[] };
}

export default async function BuilderPage({ params }: BuilderPageProps) {
  const { locale, page } = params;
  unstable_setRequestLocale(locale);

  const urlPath = `/${locale}/${page.join('/')}`;

  const content = await fetchOneEntry({
    model: BUILDER_PAGE_MODEL,
    apiKey: BUILDER_API_KEY,
    userAttributes: { urlPath },
    options: { includeUnpublished: isPreviewing() },
  }).catch(() => null);

  if (!content && !isPreviewing()) {
    notFound();
  }

  return (
    <main className="min-h-screen">
      <RenderBuilderContent
        content={content}
        model={BUILDER_PAGE_MODEL}
        apiKey={BUILDER_API_KEY}
      />
    </main>
  );
}
