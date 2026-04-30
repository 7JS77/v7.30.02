'use client';
/**
 * src/components/BuilderContent.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Client component wrapper for Builder.io rendering.
 * Uses the v5 SDK API: `Content` component + `isPreviewing` helper.
 *
 * Why a separate client component?
 *   Builder.io's <Content> needs `'use client'` because it listens for
 *   real-time editing events from the visual editor iframe. The parent
 *   catch-all page stays a Server Component for data-fetching.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { Content, isPreviewing } from '@builder.io/sdk-react';
import type { BuilderContent as BuilderContentType } from '@builder.io/sdk-react';

interface RenderBuilderContentProps {
  content: BuilderContentType | null | undefined;
  model: string;
  apiKey: string;
}

export function RenderBuilderContent({
  content,
  model,
  apiKey,
}: RenderBuilderContentProps) {
  if (!content && !isPreviewing()) {
    return null;
  }

  return (
    <Content
      model={model}
      apiKey={apiKey}
      content={content ?? undefined}
    />
  );
}
