import { unstable_setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import Image from 'next/image';
import Link from 'next/link';
import { locales, type Locale } from '@/lib/i18n';

export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function AboutPage({ params: { locale } }: { params: { locale: Locale } }) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'about' });

  const features = [
    { icon: (
      <svg className="w-3.5 h-3.5 stroke-gold fill-none flex-shrink-0" viewBox="0 0 16 16">
        <path d="M8 1.5L14.5 13H1.5L8 1.5z" strokeWidth="1.4" strokeLinejoin="round"/>
        <path d="M8 7v3M8 11.5v.5" strokeLinecap="round" strokeWidth="1.4"/>
      </svg>
    ), text: t('feat1') },
    { icon: (
      <svg className="w-3.5 h-3.5 stroke-gold fill-none flex-shrink-0" viewBox="0 0 16 16">
        <rect x="2" y="3" width="12" height="10" rx="1" strokeWidth="1.4"/>
        <path d="M5 7h6M5 10h4" strokeWidth="1.4" strokeLinecap="round"/>
      </svg>
    ), text: t('feat2') },
    { icon: (
      <svg className="w-3.5 h-3.5 stroke-gold fill-none flex-shrink-0" viewBox="0 0 16 16">
        <path d="M8 2l1.5 4.5H14l-4 2.5 1.5 4.5L8 11l-3.5 2.5 1.5-4.5-4-2.5h4.5z" strokeWidth="1.2"/>
      </svg>
    ), text: t('feat3') },
    { icon: (
      <svg className="w-3.5 h-3.5 stroke-gold fill-none flex-shrink-0" viewBox="0 0 16 16">
        <circle cx="8" cy="8" r="6" strokeWidth="1.4"/>
        <path d="M8 5v3l2 2" strokeWidth="1.4" strokeLinecap="round"/>
      </svg>
    ), text: t('feat4') },
  ];

  return (
    <div className="relative overflow-hidden">

      {/* stephansdom.jpg — full-page background identical to home hero pattern */}
      <div
        className="absolute inset-0 pointer-events-none z-0"
        aria-hidden="true"
      >
        <Image
          src="/stephansdom.jpg"
          alt="Vienna architectural details"
          fill
          priority
          quality={85}
          sizes="100vw"
          className="object-cover object-top opacity-30 grayscale blur-[2px]"
        />
        {/* Gradient treatment identical to v7.24 */}
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/80 via-transparent to-ink" />
      </div>

      {/* Content wrapper — max-width + padding, content sits above the image */}
      <div className="relative z-10 px-4 md:px-12 py-20 max-w-7xl mx-auto">

        {/* Main 2-column content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-start">

          {/* Left: text */}
          <div>
            <div className="section-eyebrow">{t('eyebrow')}</div>
            <h1 className="section-title">{t('title')}</h1>

            <p className="text-sm leading-[1.85] text-text-secondary mb-4">{t('p1')}</p>
            <p className="text-sm leading-[1.85] text-text-secondary mb-4">{t('p2')}</p>
            <p className="text-sm leading-[1.85] text-text-secondary mb-4">{t('p3')}</p>

            {/* Legal note */}
            <div className="text-xs text-text-tertiary px-4 py-3 bg-ink-4 border-l-2 border-border-default leading-relaxed mb-4">
              {t('legalNote')}
            </div>




          </div>

          {/* Right: floating panel — 50 % scaled; logo replaced with logo.jpg */}
          <div className="lg:sticky lg:top-24 flex justify-start">
            <div className="bg-ink-3 border border-border-default p-5 w-full max-w-[52%]">
              <div className="flex items-center gap-2 mb-3">
                <Image
                  src="/logo.jpg"
                  alt="Aurexon GmbH logo"
                  width={28}
                  height={28}
                  className="object-contain"
                />
                <span className="font-display text-base font-medium tracking-wide">Aurexon <strong className="text-gold font-medium">GmbH</strong></span>
              </div>
              <p className="text-[11px] leading-[1.7] text-text-secondary mb-3">{t('panelBody')}</p>

              <div className="flex flex-col gap-1.5 mb-4">
                {features.map(({ icon, text }) => (
                  <div key={text} className="flex items-center gap-2 bg-ink-4 border border-border-subtle px-3 py-2">
                    {icon}
                    <span className="text-[11px] text-text-secondary">{text}</span>
                  </div>
                ))}
              </div>

              <Link href={`/${locale}/intermediation`} className="btn-primary w-full text-center block text-xs py-2">
                {t('ctaBtn')}
              </Link>
              <p className="text-[10px] text-text-tertiary text-center mt-1.5">{t('ctaNote')}</p>
            </div>
          </div>

        </div>
        {/* /main 2-column grid */}

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION: THE AUREXON STANDARD — 3-column bento grid (fully i18n)
      ══════════════════════════════════════════════════════════════════════ */}
      <section className="mt-28" aria-labelledby="standard-heading">

        {/* Section header */}
        <div className="flex items-end justify-between flex-wrap gap-4 mb-10">
          <div>
            <div className="text-xs font-bold tracking-ultra uppercase text-gold mb-2">
              {t('standard.eyebrow')}
            </div>
            <h2
              id="standard-heading"
              className="font-display text-3xl font-light text-text-primary leading-tight"
            >
              {t('standard.title')}
            </h2>
          </div>
          <div className="flex items-center gap-3 pl-4 border-l border-border-subtle" aria-hidden="true">
            <span className="text-xs font-bold tracking-ultra uppercase text-text-tertiary">
              {t('standard.operating')}
            </span>
          </div>
        </div>

        {/* 3-column card grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* Card 1 — Reselling */}
          <div
            className="bg-ink-3 p-8 border border-border-default transition-all duration-normal ease-out hover:-translate-y-1 hover:shadow-glow-gold hover:border-gold-dark cursor-default"
            role="article"
          >
            <div className="mb-5" aria-hidden="true">
              <svg className="w-8 h-8 stroke-gold fill-none" viewBox="0 0 32 32" aria-hidden="true">
                <path d="M16 3L4 8v8c0 7.18 5.14 12.74 12 14.93C22.86 28.74 28 23.18 28 16V8L16 3z"
                  strokeWidth="1.6" strokeLinejoin="round" />
                <polyline points="11,16 14.5,19.5 21,13"
                  strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h3 className="font-display text-xl font-medium text-text-primary mb-3">
              {t('standard.c1Title')}
            </h3>
            <p className="text-sm leading-relaxed text-text-secondary">
              {t('standard.c1Text')}
            </p>
          </div>

          {/* Card 2 — Intermediation (focal, stronger gold accent) */}
          <div
            className="bg-ink-3 p-8 border border-gold-dark transition-all duration-normal ease-out hover:-translate-y-1 hover:shadow-glow-gold-strong cursor-default"
            role="article"
          >
            <div className="mb-5" aria-hidden="true">
              <svg className="w-8 h-8 stroke-gold fill-none" viewBox="0 0 32 32" aria-hidden="true">
                <path d="M3 20l5-5h5l4-4 4 1 5-5"
                  strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M21 16l5 5-7 7-4-4-4 2-5-5 4-4"
                  strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h3 className="font-display text-xl font-medium text-gold mb-3">
              {t('standard.c2Title')}
            </h3>
            <p className="text-sm leading-relaxed text-text-secondary">
              {t('standard.c2Text')}
            </p>
          </div>

          {/* Card 3 — Network */}
          <div
            className="bg-ink-3 p-8 border border-border-default transition-all duration-normal ease-out hover:-translate-y-1 hover:shadow-glow-gold hover:border-gold-dark cursor-default"
            role="article"
          >
            <div className="mb-5" aria-hidden="true">
              <svg className="w-8 h-8 stroke-gold fill-none" viewBox="0 0 32 32" aria-hidden="true">
                <circle cx="16" cy="16" r="12" strokeWidth="1.6" />
                <ellipse cx="16" cy="16" rx="5" ry="12" strokeWidth="1.6" />
                <line x1="4" y1="16" x2="28" y2="16" strokeWidth="1.6" />
                <line x1="6" y1="10" x2="26" y2="10" strokeWidth="1.6" />
                <line x1="6" y1="22" x2="26" y2="22" strokeWidth="1.6" />
              </svg>
            </div>
            <h3 className="font-display text-xl font-medium text-text-primary mb-3">
              {t('standard.c3Title')}
            </h3>
            <p className="text-sm leading-relaxed text-text-secondary">
              {t('standard.c3Text')}
            </p>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION: COMMODITY RESELLING & INTERMEDIATION — italic statement box (fully i18n)
      ══════════════════════════════════════════════════════════════════════ */}
      <section className="mt-16" aria-labelledby="reselling-heading">
        <h2
          id="reselling-heading"
          className="font-display text-3xl font-light text-text-primary mb-6"
        >
          {t('reselling.title')}
        </h2>

        <div className="border border-gold-dark bg-ink-4/50 p-8 md:p-12">
          <p className="font-display italic text-xl text-gold-light leading-relaxed">
            {t('reselling.text')}
          </p>
        </div>
      </section>

      </div>
    </div>
  );
}
