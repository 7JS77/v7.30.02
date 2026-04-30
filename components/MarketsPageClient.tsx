'use client';

// ─────────────────────────────────────────────────────────────────────────────
// src/components/MarketsPageClient.tsx
// Aurexon v7.23 — Markets page orchestrator
//
// Bridges the server-side MarketApiResponse (NormalizedAsset[]) with the
// v7.23 client components: MarketTable, CommodityChart, BasisCalculator.
//
// Data flow:
//   1. SSR: initialData (NormalizedAsset[]) passed as prop from page.tsx
//   2. SWR revalidates every 60 s in background via /api/market
//   3. NormalizedAsset[] → CommodityRow[] mapping applied before render
//   4. onRowSelect → selectedSymbol drives CommodityChart + BasisCalculator
// ─────────────────────────────────────────────────────────────────────────────

import React, { useState, useCallback, useMemo, type FC } from 'react';
import useSWR from 'swr';
import type { MarketApiResponse, NormalizedAsset } from '@/types';
import MarketTable, { type CommodityRow } from '@/components/MarketTable';
import CommodityChart from '@/components/CommodityChart';
import BasisCalculator from '@/components/BasisCalculator';

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

const fetcher = (url: string) => fetch(url).then((r) => r.json());

/**
 * Deterministic seeded pseudo-random number (Mulberry32).
 * Used to generate reproducible sparkline values from a symbol string
 * so hydration never differs between server and client.
 */
function seededRand(seed: number): () => number {
  let s = seed | 0;
  return function () {
    s = Math.imul(s ^ (s >>> 15), s | 1);
    s ^= s + Math.imul(s ^ (s >>> 7), s | 61);
    return ((s ^ (s >>> 14)) >>> 0) / 0xffffffff;
  };
}

function symbolSeed(symbol: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < symbol.length; i++) {
    h ^= symbol.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Build a 7-point weekly sparkline from the current price and change%. */
function buildSparkline(price: number, changePct: number, symbol: string): readonly number[] {
  const rand = seededRand(symbolSeed(symbol));
  const points: number[] = [];
  // Work backwards from current price to 7 days ago
  let p = price / (1 + changePct / 100); // approximate yesterday's close
  for (let i = 0; i < 7; i++) {
    p = p * (1 + (rand() - 0.49) * 0.018);
    points.push(parseFloat(p.toFixed(2)));
  }
  points[6] = price; // ensure last point is current
  return points;
}

/** Map a NormalizedAsset to the CommodityRow shape the new MarketTable expects. */
function assetToRow(asset: NormalizedAsset): CommodityRow {
  return {
    symbol: asset.symbol,
    name: asset.name,
    currency: asset.currency,
    unit: asset.unit,
    category: asset.category,
    price: asset.price,
    change: asset.change,
    changePct: asset.changePercent,
    volume: null, // NormalizedAsset has no volume field — show em-dash
    weekTrend: buildSparkline(asset.price, asset.changePercent, asset.symbol),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Exchange label helper — used for BasisCalculator subtitle
// ─────────────────────────────────────────────────────────────────────────────

const EXCHANGE_LABELS: Record<string, string> = {
  'XAU/USD':   'LBMA',
  'XAG/USD':   'LBMA',
  'PLATINUM':  'NYMEX',
  'PALLADIUM': 'NYMEX',
  'COPPER':    'LME',
  'ALUMINIUM': 'LME',
  'NICKEL':    'LME',
  'ZINC':      'LME',
  'LEAD':      'LME',
  'WTI':       'NYMEX',
  'WTI/USD':   'NYMEX',
  'BRENT':     'ICE',
  'BRENT/USD': 'ICE',
  'NATGAS':    'ICE TTF',
  'NATGAS/USD':'ICE TTF',
  'WHEAT':     'CBOT',
  'WHEAT/USD': 'CBOT',
  'CORN':      'CBOT',
  'CORN/USD':  'CBOT',
  'SOYBEAN':   'CBOT',
};

function exchangeLabel(symbol: string): string {
  return EXCHANGE_LABELS[symbol] ?? 'Exchange';
}

// ─────────────────────────────────────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────────────────────────────────────

interface MarketsPageClientProps {
  initialData?: MarketApiResponse;
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

const MarketsPageClient: FC<MarketsPageClientProps> = ({ initialData }) => {
  const [selectedSymbol, setSelectedSymbol] = useState<string | null>(null);

  // SWR — revalidates in background, starts with SSR data
  const { data, error, isLoading } = useSWR<MarketApiResponse>(
    '/api/market',
    fetcher,
    {
      fallbackData: initialData,
      refreshInterval: 60_000,
      revalidateOnFocus: false,
    },
  );

  // Map NormalizedAsset[] → CommodityRow[]
  const rows = useMemo<CommodityRow[]>(
    () => (data?.data?.assets ?? []).map(assetToRow),
    [data],
  );

  // Find the selected row for chart + calculator
  const selectedRow = useMemo(
    () => (selectedSymbol ? rows.find((r) => r.symbol === selectedSymbol) ?? null : null),
    [selectedSymbol, rows],
  );

  const handleRowSelect = useCallback((symbol: string) => {
    setSelectedSymbol((prev) => (prev === symbol ? null : symbol));
  }, []);

  return (
    <div className="space-y-8">
      {/* ── Market Table ─────────────────────────────────────────────────── */}
      <MarketTable
        rows={rows}
        isLoading={isLoading && !initialData}
        error={error ? String(error) : null}
        onRowSelect={handleRowSelect}
      />

      {/* ── Detail Panel: Chart + Calculator (visible when row selected) ── */}
      {selectedRow && (
        <div
          className="grid grid-cols-1 xl:grid-cols-2 gap-6 animate-fade-in"
          id="commodity-detail"
        >
          {/* Price Chart */}
          <CommodityChart
            symbol={selectedRow.symbol}
            name={selectedRow.name}
            currency={selectedRow.currency}
            unit={selectedRow.unit}
          />

          {/* Basis & Delivered Price Calculator */}
          <BasisCalculator
            initialSpotPrice={selectedRow.price}
            currency={selectedRow.currency}
            unit={selectedRow.unit}
            exchange={exchangeLabel(selectedRow.symbol)}
            commodityName={selectedRow.name}
            quoteEmailRecipient="trading@aurexon.com"
          />
        </div>
      )}
    </div>
  );
};

export default MarketsPageClient;
