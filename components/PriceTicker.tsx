'use client';

import useSWR from 'swr';
import { useTranslations } from 'next-intl';
import type { MarketApiResponse } from '@/types';
import { fetcher } from '@/lib/fetcher';
import { useCookieConsent } from '@/contexts/CookieContext';

export default function PriceTicker({ fallbackData }: { fallbackData?: MarketApiResponse }) {
  const t = useTranslations('ticker');
  // v7.24: read bannerDismissed from shared context — no prop threading required
  const { legalBannerDismissed } = useCookieConsent();

  const { data } = useSWR<MarketApiResponse>('/api/market', fetcher, {
    fallbackData,
    refreshInterval: 60_000,
    revalidateOnFocus: false,
  });

  const assets = data?.data?.assets ?? [];
  const isFallback = assets.length > 0 && assets.every((a) => a.source === 'fallback');

  const items = assets.length > 0
    ? assets
    : Array.from({ length: 10 }, (_, i) => ({
        symbol: `ASSET${i}`,
        name: '---',
        nameDE: '---',
        price: 0,
        changePercent: 0,
        change: 0,
        delayed: true,
        source: 'fallback' as const,
      }));

  // Double for seamless loop
  const doubledItems = [...items, ...items];

  const topClass = legalBannerDismissed ? 'top-16' : 'top-[100px]';

  return (
    // v7.24: role="region" + aria-live="off" replaces deprecated role="marquee"
    <div
      className={`fixed ${topClass} left-0 right-0 z-[800] h-8 bg-ink-3 border-b border-border-default flex items-center overflow-hidden transition-all duration-300`}
      role="region"
      aria-label={`${t('label')} - ${t('disclaimer')}`}
      aria-live="off"
    >
      {/* Label */}
      <div className="flex-shrink-0 flex items-center gap-2 px-4 h-full bg-ink-4 border-r border-border-default" aria-hidden="true">
        <svg className="w-3 h-3" viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="8" cy="8" r="3" fill="#3DAA72"/>
          <circle cx="8" cy="8" r="6.5" stroke="#3DAA72" fill="none" strokeWidth="1" opacity="0.45"/>
        </svg>
        <span className="text-xs font-bold tracking-ultra uppercase text-gold">{t('label')}</span>
      </div>

      {/* Scrolling track */}
      <div className="flex-1 overflow-hidden" aria-hidden="true">
        <div className="ticker-scroll flex">
          {doubledItems.map((asset, idx) => {
            const pos = asset.changePercent >= 0;
            return (
              <div
                key={`${asset.symbol}-${idx}`}
                className="flex items-center gap-3 px-5 h-8 border-r border-border-subtle flex-shrink-0"
              >
                <span className="font-mono text-xs font-bold tracking-wide text-text-secondary">
                  {asset.name || asset.symbol}
                </span>
                {asset.price > 0 && (
                  <>
                    <span className="font-mono text-sm text-text-primary min-w-16 text-right">
                      {asset.price.toFixed(2)}
                    </span>
                    <span className={`font-mono text-xs font-semibold px-1 py-0.5 min-w-12 text-center ${
                      pos ? 'text-success bg-success-bg' : 'text-error bg-error-bg'
                    }`}>
                      {pos ? '+' : ''}{asset.changePercent.toFixed(2)}%
                    </span>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Source attribution — always visible */}
      <div className="flex-shrink-0 flex items-center gap-1.5 px-3 h-full border-l border-border-subtle hidden sm:flex" aria-label="Data source">
        <span className="text-xs text-text-tertiary">
          Source: Twelve Data, MetalpriceAPI · Informational Only · No Investment Advice
        </span>
      </div>
    </div>
  );
}
