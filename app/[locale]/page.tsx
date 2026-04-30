import { unstable_setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import Image from 'next/image';
import Link from 'next/link';
import { locales, type Locale } from '@/lib/i18n';
import type { NormalizedAsset } from '@/types';
import { getMarketAssets } from '@/services/marketService';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

interface HomePageProps {
  params: { locale: Locale };
}

/**
 * Hero panel shows 4 key assets: Brent, Gold, Copper, Wheat.
 * Symbols to match against the API response.
 */
const HERO_SYMBOLS = ['BRENT', 'XAU/USD', 'COPPER', 'WHEAT'] as const;

const HERO_LABEL: Record<string, Record<Locale, string>> = {
  'BRENT':   { de: 'BRENT',   en: 'BRENT',   es: 'BRENT'   },
  'XAU/USD': { de: 'GOLD',    en: 'GOLD',     es: 'ORO'     },
  'COPPER':  { de: 'KUPFER',  en: 'COPPER',   es: 'COBRE'   },
  'WHEAT':   { de: 'WEIZEN',  en: 'WHEAT',    es: 'TRIGO'   },
};

async function getHeroPrices(): Promise<NormalizedAsset[]> {
  try {
    // Call service directly — shares the same unstable_cache entry as the API
    // route and the markets page. Zero extra network round-trips.
    const assets = await getMarketAssets();
    return HERO_SYMBOLS.flatMap((sym) => {
      const found = assets.find((a) => a.symbol === sym);
      return found ? [found] : [];
    });
  } catch {
    return [];
  }
}

export default async function HomePage({ params: { locale } }: HomePageProps) {
  unstable_setRequestLocale(locale);
  const h  = await getTranslations({ locale, namespace: 'hero' });
  const tr = await getTranslations({ locale, namespace: 'trust' });
  const sv = await getTranslations({ locale, namespace: 'services' });

  const heroPrices = await getHeroPrices();

  const trustItems = [
    { val: 'Wien',   label: tr('sitz') },
  ];

  return (
    <>
      <section
        id="home"
        className="relative min-h-[calc(100vh-138px)] grid grid-cols-1 lg:grid-cols-2 gap-16 items-center px-4 md:px-12 py-20 overflow-hidden bg-ink"
        aria-labelledby="hero-h1"
      >
        {/* Wrap in an absolute container to isolate from the CSS Grid context */}
        <div className="absolute inset-0 z-0 pointer-events-none select-none" aria-hidden="true">
          <Image
            src="/danube-freight.jpg"
            alt="Commodity freight on the Danube"
            fill
            priority
            quality={85}
            sizes="100vw"
            className="object-cover opacity-25 grayscale"
          />
          {/* Lightened mid-points so the image breathes through the darkness */}
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-b from-ink via-transparent to-ink" />
        </div>

        <div className="absolute top-[-200px] right-[-160px] w-[680px] h-[680px] gradient-radial-gold pointer-events-none" aria-hidden="true" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold-dark to-transparent" aria-hidden="true" />

        {/* Left column — headline */}
        <div className="relative z-10">
          <div className="section-eyebrow">{h('eyebrow')}</div>
          <h1
            id="hero-h1"
            className="font-display font-light leading-tight text-text-primary mb-3"
            style={{ fontSize: 'clamp(44px,4.8vw,74px)' }}
          >
            <em className="italic text-gold">{h('title1')}</em>
            <br />
            <span>{h('title2')}</span>
          </h1>
          <div
            className="font-mono text-xs text-text-tertiary tracking-wide mb-5 px-3 py-2 bg-ink-3 inline-block"
            aria-label="Legal form"
          >
            {h('rechtsform')}
          </div>
          <p className="text-base leading-relaxed text-text-secondary max-w-md mb-3">{h('body')}</p>
          <p className="text-sm text-text-tertiary italic mb-10">{h('neben')}</p>
          <div className="flex gap-3 flex-wrap">
            <Link href={`/${locale}/commodities`} className="btn-primary">{h('cta1')}</Link>
            <Link href={`/${locale}/markets`} className="btn-outline">{h('cta2')}</Link>
          </div>
        </div>

        {/* Right column — live price panel (50 % size, source in header) */}
        <div className="hidden lg:flex relative z-10 justify-end items-start">
          <div className="bg-ink-3 border border-border-default p-4 relative w-[52%]">
            {/* Header: title left · live badge right — no gold side bar */}
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-border-subtle">
              <span className="text-[10px] font-bold tracking-ultra uppercase text-text-secondary whitespace-nowrap">
                {h('panelTitle')}
              </span>
              <span className="live-dot text-[10px] whitespace-nowrap">{h('panelLive')}</span>
            </div>
            {/* Source line — single horizontal line directly under the title */}
            <p className="text-[9px] text-text-tertiary mb-2 whitespace-nowrap overflow-hidden text-ellipsis" role="note">
              Source: Twelve Data, MetalpriceAPI · Informational only · No investment advice
            </p>

            <div className="grid grid-cols-2 gap-1.5">
              {heroPrices.length > 0
                ? heroPrices.map((asset) => {
                    const pos = asset.changePercent >= 0;
                    const label = HERO_LABEL[asset.symbol]?.[locale] ?? asset.symbol;
                    return (
                      <div
                        key={asset.symbol}
                        className="bg-ink-4 border border-border-subtle p-2 hover:border-border-default transition-colors"
                      >
                        <div className="text-[10px] font-bold tracking-wider uppercase text-text-tertiary mb-1">
                          {label}
                        </div>
                        <div className="font-mono text-sm text-text-primary mb-0.5">
                          {asset.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                        <div className={`font-mono text-[10px] ${pos ? 'text-success' : 'text-error'}`}>
                          {pos ? '+' : ''}
                          {asset.changePercent.toFixed(2)}%
                        </div>
                      </div>
                    );
                  })
                : HERO_SYMBOLS.map((sym) => (
                    <div key={sym} className="bg-ink-4 border border-border-subtle p-2">
                      <div className="text-[10px] font-bold tracking-wider uppercase text-text-tertiary mb-1">
                        {HERO_LABEL[sym]?.[locale] ?? sym}
                      </div>
                      <div className="font-mono text-sm text-text-tertiary mb-0.5">—</div>
                      <div className="font-mono text-[10px] text-text-tertiary">—</div>
                    </div>
                  ))}
            </div>
          </div>
        </div>

        {/* Trust strip */}
        <div
          className="lg:col-span-2 flex gap-px bg-border-default border border-border-default flex-wrap"
          role="list"
          aria-label="Key figures"
        >
          {trustItems.map(({ val, label }) => (
            <div key={label} className="bg-ink-2 py-5 px-6 flex-1 text-center min-w-24" role="listitem">
              <div className="font-display text-2xl font-light text-gold leading-none mb-1">{val}</div>
              <div className="text-xs font-bold tracking-wider uppercase text-text-tertiary">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Services section */}
      <section className="px-4 md:px-12 py-20 bg-ink-2" aria-label="Services overview">
        <div className="max-w-7xl mx-auto">
          <div className="section-eyebrow">{sv('eyebrow')}</div>
          <h2 className="section-title mb-3">{sv('title')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-border-default border border-border-default mt-10">
            {[
              {
                href: '/markets',
                titleKey: 'card1Title' as const,
                descKey:  'card1Desc'  as const,
                icon: (
                  <svg className="w-7 h-7 stroke-gold fill-none" viewBox="0 0 24 24" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 3v18h18" />
                    <path d="M7 16l4-4 4 4 4-8" />
                  </svg>
                ),
              },
              {
                href: '/commodities',
                titleKey: 'card2Title' as const,
                descKey:  'card2Desc'  as const,
                icon: (
                  <svg className="w-7 h-7 stroke-gold fill-none" viewBox="0 0 24 24" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
                  </svg>
                ),
              },
              {
                href: '/intermediation',
                titleKey: 'card3Title' as const,
                descKey:  'card3Desc'  as const,
                icon: (
                  <svg className="w-7 h-7 stroke-gold fill-none" viewBox="0 0 24 24" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
                  </svg>
                ),
              },
            ].map(({ href, titleKey, descKey, icon }) => (
                <Link
                  key={href}
                  href={`/${locale}${href}`}
                  className="group bg-ink-3 p-10 hover:bg-ink-4 transition-colors duration-fast relative overflow-hidden block"
                >
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-gold to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" aria-hidden="true" />
                  <div className="mb-5">{icon}</div>
                  <h3 className="font-display text-2xl font-light text-text-primary mb-2 group-hover:text-gold transition-colors">
                    {sv(titleKey)}
                  </h3>
                  <p className="text-sm text-text-secondary leading-relaxed">{sv(descKey)}</p>
                </Link>
              ))}
          </div>
        </div>
      </section>
    </>
  );
}
