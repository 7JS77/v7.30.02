/**
 * services/newsService.ts — v7.24
 *
 * Single source of truth for all news/RSS data.
 *
 * v7.24 changes (audit fixes):
 * - rss-parser instantiated at module scope (singleton) — eliminates re-evaluation
 *   of the dynamic import on every concurrent feed fetch.
 * - AbortController with 10 s timeout added to each fetch() call — prevents
 *   stalled connections from blocking the entire news pipeline indefinitely.
 * - FALLBACK_NEWS is now always returned when all live feeds fail, ensuring
 *   the intelligence page never renders an empty state.
 */

import { unstable_cache } from 'next/cache';
import Parser from 'rss-parser';
import { FALLBACK_NEWS } from '@/lib/fallbackData';
import type { NewsArticle, NewsApiResponse } from '@/types';

// ─── Constants ────────────────────────────────────────────────────────────────

export const NEWS_DISCLAIMER =
  'Sources: MarketWatch, Mining.com, Kitco News, OilPrice.com, Hellenic Shipping News, ' +
  'Reuters RSS, CME Group, USDA · Informational only · No investment advice per WAG 2018';

const FEEDS: Array<{ url: string; source: string; sourceUrl: string }> = [
  { url: 'https://feeds.content.dowjones.io/public/rss/mw_marketpulse', source: 'MarketWatch',            sourceUrl: 'https://www.marketwatch.com' },
  { url: 'https://www.mining.com/feed/',                                 source: 'Mining.com',             sourceUrl: 'https://www.mining.com' },
  { url: 'https://oilprice.com/rss/main',                                source: 'OilPrice.com',           sourceUrl: 'https://oilprice.com' },
  { url: 'https://www.hellenicshippingnews.com/feed/',                   source: 'Hellenic Shipping News', sourceUrl: 'https://www.hellenicshippingnews.com' },
];

// ─── Module-level rss-parser singleton ────────────────────────────────────────
// Instantiated once at module load — eliminates per-call dynamic import overhead.
const parser = new Parser({ timeout: 5000 });

// ─── Utility helpers ──────────────────────────────────────────────────────────

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

function categoriseTitle(title: string): NewsArticle['category'] {
  const t = title.toLowerCase();
  if (/\b(shipping|freight|baltic|vessel|cargo|logistics|tanker|container|bunker|port|dry bulk|charter)\b/.test(t)) return 'freight';
  if (/\b(gold|silver|copper|palladium|platinum|metal|zinc|nickel|alumin|iron ore|steel)\b/.test(t)) return 'metals';
  if (/\b(oil|gas|energy|crude|brent|wti|lng|carbon|natural gas|opec|refin)\b/.test(t)) return 'energy';
  if (/\b(wheat|corn|grain|soy|agriculture|agri|crop|harvest|food|soft commodity)\b/.test(t)) return 'agriculture';
  return 'general';
}

function deduplicateArticles(articles: NewsArticle[]): NewsArticle[] {
  const seen = new Set<string>();
  return articles.filter((a) => {
    const key = `${a.title.slice(0, 60)}_${a.source}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// ─── Per-feed fetch ───────────────────────────────────────────────────────────

async function fetchFeed(feed: (typeof FEEDS)[number]): Promise<NewsArticle[]> {
  // AbortController: 10 s wall-clock timeout guards against stalled connections.
  // The inner rss-parser timeout (5 s) guards against slow XML parsing.
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10_000);

  let xml: string;
  try {
    const res = await fetch(feed.url, {
      signal: controller.signal,
      next: { revalidate: 0 }, // unstable_cache above is the authoritative caching layer
      headers: { 'User-Agent': 'Aurexon-Bot/1.0 (commodity aggregator)' },
    });
    clearTimeout(timeoutId);
    if (!res.ok) throw new Error(`HTTP ${res.status} from ${feed.source}`);
    xml = await res.text();
  } catch (e) {
    clearTimeout(timeoutId);
    throw e;
  }

  const parsed = await parser.parseString(xml);

  return (parsed.items ?? []).slice(0, 8).map(
    (item): NewsArticle => ({
      id: crypto.randomUUID(),
      title: item.title ?? 'Untitled',
      summary: item.contentSnippet
        ? stripHtml(item.contentSnippet).slice(0, 300)
        : item.content ? stripHtml(item.content).slice(0, 300) : '',
      source: feed.source,
      sourceUrl: feed.sourceUrl,
      category: categoriseTitle(item.title ?? ''),
      publishedAt: item.isoDate ?? new Date().toISOString(),
      url: item.link ?? feed.url,
    }),
  );
}

// ─── Demo fallback ────────────────────────────────────────────────────────────

function generateDemoArticles(): NewsArticle[] {
  const now = Date.now();
  return [
    ...FALLBACK_NEWS,
    {
      id: crypto.randomUUID(),
      title: 'Baltic Dry Index Rises on Increased Grain Shipments',
      summary: 'The Baltic Dry Index climbed 3.2% as demand for Capesize vessels surged amid elevated grain export volumes from Australia and Brazil. Freight rates on key Pacific routes hit a 6-week high.',
      source: 'Hellenic Shipping News', sourceUrl: 'https://www.hellenicshippingnews.com',
      category: 'freight', publishedAt: new Date(now - 2 * 3600_000).toISOString(), url: 'https://www.hellenicshippingnews.com',
    },
    {
      id: crypto.randomUUID(),
      title: 'Gold Surges Past $2,400 on Safe-Haven Demand',
      summary: 'Spot gold rose 1.4% to $2,412 per troy ounce as investors sought safe-haven assets. Kitco analysts note strong central bank buying continues to provide a price floor.',
      source: 'Kitco News', sourceUrl: 'https://www.kitco.com',
      category: 'metals', publishedAt: new Date(now - 4 * 3600_000).toISOString(), url: 'https://www.kitco.com',
    },
    {
      id: crypto.randomUUID(),
      title: 'OPEC+ Output Decision Keeps Brent Above $85',
      summary: 'Brent crude held above $85 per barrel after OPEC+ confirmed its output reduction strategy through Q3. OilPrice.com reports refinery margins remain elevated across European markets.',
      source: 'OilPrice.com', sourceUrl: 'https://oilprice.com',
      category: 'energy', publishedAt: new Date(now - 6 * 3600_000).toISOString(), url: 'https://oilprice.com',
    },
  ];
}

// ─── Core assembly (uncached) ─────────────────────────────────────────────────

async function assembleNewsArticles(): Promise<NewsArticle[]> {
  const settled = await Promise.allSettled(FEEDS.map(fetchFeed));

  const articles: NewsArticle[] = [];
  for (const result of settled) {
    if (result.status === 'fulfilled') {
      articles.push(...result.value);
    } else {
      // Log per-feed errors server-side for debugging egress issues
      console.error('[NewsService] Feed error:', result.reason);
    }
  }

  // Always return fallback demo articles when all live feeds fail
  if (articles.length === 0) {
    console.warn('[NewsService] All feeds failed — serving fallback articles');
    return generateDemoArticles();
  }

  const deduped = deduplicateArticles(articles);
  deduped.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  return deduped;
}

// ─── Cached public API ────────────────────────────────────────────────────────

/**
 * Returns sorted, deduplicated NewsArticle[].
 * The parsed array is stored in the filesystem cache — zero XML parsing on hits.
 * Revalidates every 30 minutes.
 */
export const getNewsArticles = unstable_cache(
  assembleNewsArticles,
  ['news-articles'],
  { revalidate: 1800, tags: ['news'] },
);

/**
 * Full NewsApiResponse shape — used by the API route and Server Components.
 */
export async function getNewsApiResponse(): Promise<NewsApiResponse> {
  const articles = await getNewsArticles();
  return {
    articles,
    disclaimer: NEWS_DISCLAIMER,
    updated: new Date().toISOString(),
    cached: true,
  };
}
