import React from 'react';
import type { Metadata } from 'next';
import {
  BirthInput,
  calculateNatalChart,
  stripAstroTokens,
  THAI_ZODIAC,
} from '@/lib/astrology';
import { decodeBirthInputFromParam } from '@/lib/storage/url-codec';
import { ActiveTabId, HoroWorkspace } from '@/components/HoroWorkspace';

const VALID_TABS: readonly ActiveTabId[] = [
  'natal',
  'character',
  'highlights',
  'yearly',
  'transit',
  'matrix',
  'share',
];

function parseValidTab(raw?: string): ActiveTabId | undefined {
  if (!raw) return undefined;
  return (VALID_TABS as readonly string[]).includes(raw)
    ? (raw as ActiveTabId)
    : undefined;
}

interface HomePageProps {
  searchParams: Promise<{ c?: string; tab?: string }>;
}

function getDefaultBirthInput(): BirthInput {
  const bangkokNow = new Date(Date.now() + 7 * 60 * 60 * 1000);
  return {
    name: '',
    birthDate: '1995-08-14',
    birthTime: '09:42',
    unknownTime: false,
    latitude: 13.7563,
    longitude: 100.5018,
    locationName: 'กรุงเทพมหานคร (Bangkok)',
    dayCutAtSixAm: true,
    system: 'suriyayatra',
    transitDate: bangkokNow.toISOString().slice(0, 10),
  };
}

export async function generateMetadata({ searchParams }: HomePageProps): Promise<Metadata> {
  const sp = await searchParams;
  const decoded = decodeBirthInputFromParam(sp?.c);
  if (!decoded) {
    return {};
  }

  const chart = calculateNatalChart(decoded);
  const ascText = decoded.unknownTime
    ? `ราศี${THAI_ZODIAC[chart.sunSignRasi].nameTh}`
    : `ลัคนา${THAI_ZODIAC[chart.ascendant.rasi].nameTh} • ราศี${THAI_ZODIAC[chart.sunSignRasi].nameTh}`;
  const cleanName = decoded.name ? stripAstroTokens(decoded.name) : '';
  const ownerPrefix = cleanName ? `${cleanName} — ` : '';
  const cleanDescription = stripAstroTokens(chart.coreReading.heroSummaryTh);

  return {
    title: `${ownerPrefix}${ascText} | HORO THAI โหราศาสตร์ไทย`,
    description: cleanDescription,
    openGraph: {
      title: `${ownerPrefix}${ascText} | HORO THAI`,
      description: cleanDescription,
      images: [`/api/og?c=${encodeURIComponent(sp.c!)}`],
    },
  };
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const sp = await searchParams;
  const hasInitialShareParam = Boolean(sp?.c);
  const initialInput = decodeBirthInputFromParam(sp?.c) ?? getDefaultBirthInput();
  const validTab = parseValidTab(sp?.tab);

  return (
    <HoroWorkspace
      initialInput={initialInput}
      hasInitialShareParam={hasInitialShareParam}
      initialTab={validTab}
    />
  );
}
