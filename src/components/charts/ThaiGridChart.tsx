'use client';

import React, { useMemo, useState } from 'react';
import {
  NatalChartResult,
  PLANET_META,
  PlanetId,
  PlanetPosition,
  THAI_ZODIAC,
  ZodiacIndex,
} from '@/lib/astrology';
import { AstroTerm } from '@/components/ui/AstroTerm';
import { PlanetInspectorCard } from './PlanetInspectorCard';
import { WheelOverlayMode } from './ThaiWheelChart';

export interface ThaiGridChartProps {
  chart: NatalChartResult;
  overlayMode: WheelOverlayMode;
}

// ลำดับช่องตารางจักรราศี 4x4 แบบมาตรฐาน (เวียนขวาบนตารางสี่เหลี่ยม: มีน เมษ พฤษภ เมถุน ...)
const GRID_CELLS: { row: number; col: number; rasi: ZodiacIndex }[] = [
  { row: 1, col: 1, rasi: 11 }, // มีน
  { row: 1, col: 2, rasi: 0 },  // เมษ
  { row: 1, col: 3, rasi: 1 },  // พฤษภ
  { row: 1, col: 4, rasi: 2 },  // เมถุน
  { row: 2, col: 4, rasi: 3 },  // กรกฎ
  { row: 3, col: 4, rasi: 4 },  // สิงห์
  { row: 4, col: 4, rasi: 5 },  // กันย์
  { row: 4, col: 3, rasi: 6 },  // ตุลย์
  { row: 4, col: 2, rasi: 7 },  // พิจิก
  { row: 4, col: 1, rasi: 8 },  // ธนู
  { row: 3, col: 1, rasi: 9 },  // มังกร
  { row: 2, col: 1, rasi: 10 }, // กุมภ์
];

export function ThaiGridChart({ chart, overlayMode }: ThaiGridChartProps) {
  const [selectedPlanetId, setSelectedPlanetId] = useState<PlanetId | null>(null);

  const unknownTime = chart.input.unknownTime;
  const ascRasi = chart.ascendant.rasi;

  const selectedPlanet: PlanetPosition | null = useMemo(() => {
    if (!selectedPlanetId) return null;
    if (selectedPlanetId === 'L') return unknownTime ? null : chart.ascendant;
    return chart.planets.find((p) => p.id === selectedPlanetId) ?? null;
  }, [selectedPlanetId, chart, unknownTime]);

  const getCellPlanets = (rasi: ZodiacIndex): PlanetPosition[] => {
    const list: PlanetPosition[] = [];
    if (!unknownTime && ascRasi === rasi) {
      list.push(chart.ascendant);
    }
    for (const p of chart.planets) {
      if (p.rasi === rasi) list.push(p);
    }
    return list;
  };

  const getOuterSymbols = (rasi: ZodiacIndex): string[] => {
    if (overlayMode === 'transit') {
      return chart.transitPlanets.filter((p) => p.rasi === rasi).map((p) => p.thaiNumeral);
    }
    if (overlayMode === 'navamsa') {
      const syms: string[] = [];
      if (!unknownTime && chart.ascendant.navamsaRasi === rasi) syms.push('ล');
      for (const p of chart.planets) {
        if (p.navamsaRasi === rasi) syms.push(p.thaiNumeral);
      }
      return syms;
    }
    return [];
  };

  const systemTermKey = chart.input.system === 'suriyayatra' ? 'suriyayatra' : 'lahiri';
  const systemLabelTh =
    chart.input.system === 'suriyayatra' ? 'คัมภีร์สุริยยาตร์' : 'นิรายนะ ลาหิรี';

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      {/* 4x4 Pastel Sticker Rasi Grid */}
      <div className="w-full max-w-[344px] mx-auto aspect-square grid grid-cols-4 grid-rows-4 border-[2px] border-[#4a2c24] rounded-[20px] overflow-hidden bg-[#4a2c24] gap-[2px] shadow-[0_5px_0_#f1d9c4] select-none">
        {GRID_CELLS.map((cell) => {
          const meta = THAI_ZODIAC[cell.rasi];
          const items = getCellPlanets(cell.rasi);
          const outerSyms = getOuterSymbols(cell.rasi);
          const isAsc = !unknownTime && cell.rasi === ascRasi;
          const houseNum =
            ((cell.rasi - (unknownTime ? chart.sunSignRasi : ascRasi) + 12) % 12) + 1;

          return (
            <div
              key={cell.rasi}
              style={{ gridRow: cell.row, gridColumn: cell.col }}
              className={`p-1.5 flex flex-col justify-between min-h-0 ${
                isAsc ? 'bg-[#fff1c2]' : 'bg-[#ffffff]'
              }`}
            >
              {/* Top Row: Sign Name + Overlay Symbols */}
              <div className="flex items-center justify-between gap-1">
                <span
                  className={`text-[10.5px] leading-none ${
                    isAsc ? 'text-[#e2668f] font-extrabold' : 'text-[#7a5548] font-bold'
                  }`}
                >
                  {meta.nameTh}
                </span>
                {outerSyms.length > 0 && (
                  <span className="px-1 py-0.5 rounded bg-[#dff2ff] border border-[#4a2c24]/30 text-[9.5px] font-extrabold leading-none text-[#4a2c24]">
                    {outerSyms.join('')}
                  </span>
                )}
              </div>

              {/* Center Row: Clickable Planet Numerals */}
              <div className="flex flex-wrap items-center justify-center gap-1 my-auto">
                {items.map((p) => {
                  const isSelected = selectedPlanetId === p.id;
                  const isExaltedOrDomicile =
                    p.dignities.includes('kaset') || p.dignities.includes('maha_uch');

                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() =>
                        setSelectedPlanetId((prev) => (prev === p.id ? null : p.id))
                      }
                      title={`${p.nameTh} ${p.degreeInRasi}°${String(p.arcMinute).padStart(2, '0')}'`}
                      aria-label={`ดูรายละเอียด ${p.nameTh}`}
                      aria-pressed={isSelected}
                      className={`text-[14px] font-extrabold leading-none rounded-full transition-transform active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4f9fd6] ${
                        isSelected
                          ? 'px-1.5 py-0.5 bg-[#ffd65c] border-[1.8px] border-[#4a2c24] text-[#4a2c24] shadow-[0_2px_0_#e0a92a]'
                          : p.id === 'L'
                            ? 'px-1 py-0.5 text-[#e2668f] underline decoration-[#e2668f] decoration-2 underline-offset-2 hover:bg-[#ffe0ea]'
                            : isExaltedOrDomicile
                              ? 'px-1 py-0.5 rounded bg-[#fff1c2] text-[#b87d08] border border-[#e0a92a]/60 hover:bg-[#ffd65c]'
                              : 'px-1 py-0.5 text-[#4a2c24] hover:bg-[#fff8ee]'
                      }`}
                    >
                      {p.thaiNumeral}
                    </button>
                  );
                })}
              </div>

              {/* Bottom Row: House Number */}
              <div className="text-right">
                <span className="text-[9.5px] font-bold text-[#7a5548]/80 leading-none">
                  ภพ {houseNum}
                </span>
              </div>
            </div>
          );
        })}

        {/* Center 2x2 Sky-Blue & Butter-Pale Summary Box */}
        <div
          style={{ gridRow: '2 / span 2', gridColumn: '2 / span 2' }}
          className="bg-[#bfe7ff] p-2.5 flex flex-col items-center justify-center text-center gap-1.5"
        >
          <span className="text-[13.5px] font-extrabold text-[#4a2c24] leading-tight">
            จักรราศี ๑๒ ราศี
          </span>

          <div className="butter-pale px-2.5 py-0.5 rounded-full bg-[#fff1c2] border-[1.8px] border-[#4a2c24] text-[11.5px] font-extrabold text-[#e2668f]">
            <AstroTerm
              termKey={unknownTime ? 'sun_sign' : 'ascendant'}
              variant="badge"
              className="text-[#e2668f] font-extrabold"
            >
              {unknownTime
                ? `ราศี${THAI_ZODIAC[chart.sunSignRasi].nameTh}`
                : `ลัคนา${THAI_ZODIAC[ascRasi].nameTh}`}
            </AstroTerm>
          </div>

          <div className="text-[11px] font-bold text-[#4a2c24] leading-tight">
            <AstroTerm
              termKey="tanu_set"
              variant="inline"
              personalNote={`ดาวตนุเศษของคุณคือ ${PLANET_META[chart.tanuSetPlanetId].nameTh} (${PLANET_META[chart.tanuSetPlanetId].thaiNumeral})`}
            >
              ตนุเศษ
            </AstroTerm>
            : {PLANET_META[chart.tanuSetPlanetId].shortNameTh} (
            {PLANET_META[chart.tanuSetPlanetId].thaiNumeral})
          </div>

          <AstroTerm termKey={systemTermKey} variant="badge">
            <span className="px-2.5 py-0.5 rounded-full bg-[#fff8ee] border-[1.6px] border-[#4a2c24] text-[10px] font-extrabold text-[#4a2c24]">
              {systemLabelTh}
            </span>
          </AstroTerm>
        </div>
      </div>

      {/* Interactive Planet Inspector Card (matching ThaiWheelChart) */}
      <PlanetInspectorCard
        planet={selectedPlanet}
        onClose={() => setSelectedPlanetId(null)}
        emptyHint="แตะที่ตัวเลขดาวในตารางราศีเพื่อดูความหมาย องศา มาตรฐานดาว และฤกษ์ ✨"
      />
    </div>
  );
}
