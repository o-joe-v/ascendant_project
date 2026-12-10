'use client';

import React, { useMemo, useState } from 'react';
import {
  EN_MONTHS_SHORT,
  NatalChartResult,
  PlanetId,
  PlanetPosition,
  THAI_ZODIAC,
  ZodiacIndex,
} from '@/lib/astrology';
import { PlanetInspectorCard } from './PlanetInspectorCard';

export type WheelOverlayMode = 'none' | 'transit' | 'navamsa';

export interface ThaiWheelChartProps {
  chart: NatalChartResult;
  overlayMode: WheelOverlayMode;
}

const fmt = (n: number): string => n.toFixed(2);

function buildRingSectorPath(rasi: number, rInner: number, rOut: number): string {
  const a0 = ((-90 - rasi * 30) * Math.PI) / 180;
  const a1 = ((-90 - (rasi + 1) * 30) * Math.PI) / 180;

  const ox0 = 180 + rOut * Math.cos(a0);
  const oy0 = 180 + rOut * Math.sin(a0);
  const ox1 = 180 + rOut * Math.cos(a1);
  const oy1 = 180 + rOut * Math.sin(a1);

  const ix1 = 180 + rInner * Math.cos(a1);
  const iy1 = 180 + rInner * Math.sin(a1);
  const ix0 = 180 + rInner * Math.cos(a0);
  const iy0 = 180 + rInner * Math.sin(a0);

  return `M ${fmt(ox0)} ${fmt(oy0)} A ${fmt(rOut)} ${fmt(rOut)} 0 0 0 ${fmt(ox1)} ${fmt(oy1)} L ${fmt(ix1)} ${fmt(iy1)} A ${fmt(rInner)} ${fmt(rInner)} 0 0 1 ${fmt(ix0)} ${fmt(iy0)} Z`;
}

function buildAnnulusPath(rInner: number, rOut: number): string {
  return [
    `M ${fmt(180)} ${fmt(180 - rOut)}`,
    `A ${fmt(rOut)} ${fmt(rOut)} 0 1 0 ${fmt(180)} ${fmt(180 + rOut)}`,
    `A ${fmt(rOut)} ${fmt(rOut)} 0 1 0 ${fmt(180)} ${fmt(180 - rOut)}`,
    'Z',
    `M ${fmt(180)} ${fmt(180 - rInner)}`,
    `A ${fmt(rInner)} ${fmt(rInner)} 0 1 1 ${fmt(180)} ${fmt(180 + rInner)}`,
    `A ${fmt(rInner)} ${fmt(rInner)} 0 1 1 ${fmt(180)} ${fmt(180 - rInner)}`,
    'Z',
  ].join(' ');
}

export function ThaiWheelChart({ chart, overlayMode }: ThaiWheelChartProps) {
  const [selectedPlanetId, setSelectedPlanetId] = useState<PlanetId | null>(null);

  const unknownTime = chart.input.unknownTime;
  const ascRasi = chart.ascendant.rasi;
  const sunRasi = chart.sunSignRasi;

  const natalByRasi = useMemo(() => {
    const map: Record<number, PlanetPosition[]> = {};
    for (let i = 0; i < 12; i++) map[i] = [];
    if (!unknownTime) {
      map[ascRasi].push(chart.ascendant);
    }
    for (const p of chart.planets) {
      map[p.rasi].push(p);
    }
    return map;
  }, [chart, unknownTime, ascRasi]);

  const outerByRasi = useMemo(() => {
    const map: Record<number, { symbol: string; id: PlanetId }[]> = {};
    for (let i = 0; i < 12; i++) map[i] = [];
    if (overlayMode === 'transit') {
      for (const p of chart.transitPlanets) {
        map[p.rasi].push({ symbol: p.thaiNumeral, id: p.id });
      }
    } else if (overlayMode === 'navamsa') {
      if (!unknownTime) {
        map[chart.ascendant.navamsaRasi].push({ symbol: 'ล', id: 'L' });
      }
      for (const p of chart.planets) {
        map[p.navamsaRasi].push({ symbol: p.thaiNumeral, id: p.id });
      }
    }
    return map;
  }, [chart, overlayMode, unknownTime]);

  const selectedPlanet: PlanetPosition | null = useMemo(() => {
    if (!selectedPlanetId) return null;
    if (selectedPlanetId === 'L') return unknownTime ? null : chart.ascendant;
    return chart.planets.find((p) => p.id === selectedPlanetId) ?? null;
  }, [selectedPlanetId, chart, unknownTime]);

  const [byStr, bmStr, bdStr] = chart.input.birthDate.split('-');
  const centerDateLabel = `${Number(bdStr)} ${EN_MONTHS_SHORT[Math.max(0, Number(bmStr) - 1)].toUpperCase()} ${byStr}`;
  const centerAscLabel = unknownTime
    ? `ราศี${THAI_ZODIAC[sunRasi].nameTh}`
    : `ลัคนา${THAI_ZODIAC[ascRasi].nameTh}`;

  const hasOuter = overlayMode !== 'none';
  const rOuter = 172;
  const rZodiacInner = hasOuter ? 150 : 142;
  const rOverlayInner = hasOuter ? 124 : 142;
  const rCenterOuter = 60;

  const getSignMidPoint = (rasi: number, radius: number) => {
    const midDeg = -90 - rasi * 30 - 15;
    const rad = (midDeg * Math.PI) / 180;
    return {
      x: 180 + radius * Math.cos(rad),
      y: 180 + radius * Math.sin(rad),
    };
  };

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <svg
        viewBox="0 0 360 360"
        className="w-full max-w-[344px] h-auto select-none drop-shadow-[0_5px_0_#f1d9c4]"
        role="img"
        aria-label="ผังดวงอีแปะ 12 ราศี (Thai Natal Wheel)"
      >
        {/* Main Daylight Cream Sticker Circle */}
        <circle
          cx={fmt(180)}
          cy={fmt(180)}
          r={fmt(rOuter)}
          fill="#fff8ee"
          stroke="#4a2c24"
          strokeWidth="2.5"
        />

        {/* Butter Wedge Highlights on Ascendant & Sun Signs */}
        {THAI_ZODIAC.map((z) => {
          const i = z.index;
          const isHighlight = (!unknownTime && i === ascRasi) || i === sunRasi;
          if (!isHighlight) return null;
          return (
            <path
              key={`wedge-${i}`}
              d={buildRingSectorPath(i, rCenterOuter, rOuter)}
              fill="#fff1c2"
            />
          );
        })}

        {/* Sky-Blue Outer Overlay Ring when Transit or Navamsa is Active */}
        {hasOuter && (
          <path
            d={buildAnnulusPath(rOverlayInner, rZodiacInner)}
            fill="#dff2ff"
            fillRule="evenodd"
          />
        )}

        {/* Concentric Divider Rings */}
        <circle
          cx={fmt(180)}
          cy={fmt(180)}
          r={fmt(rZodiacInner)}
          fill="none"
          stroke="#4a2c24"
          strokeWidth="2"
        />
        {hasOuter && (
          <circle
            cx={fmt(180)}
            cy={fmt(180)}
            r={fmt(rOverlayInner)}
            fill="none"
            stroke="#4a2c24"
            strokeWidth="1.8"
            strokeDasharray="4 3"
          />
        )}

        {/* 12 Radial Sign Spokes & Thai Zodiac Labels */}
        {THAI_ZODIAC.map((z) => {
          const i = z.index;
          const startDeg = -90 - i * 30;
          const startRad = (startDeg * Math.PI) / 180;
          const x1 = fmt(180 + rCenterOuter * Math.cos(startRad));
          const y1 = fmt(180 + rCenterOuter * Math.sin(startRad));
          const x2 = fmt(180 + rOuter * Math.cos(startRad));
          const y2 = fmt(180 + rOuter * Math.sin(startRad));

          const labelPos = getSignMidPoint(i, (rOuter + rZodiacInner) / 2);
          const isAsc = !unknownTime && i === ascRasi;
          const isHighlight = isAsc || i === sunRasi;

          return (
            <g key={i}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#4a2c24"
                strokeWidth="2"
              />
              <text
                x={fmt(labelPos.x)}
                y={fmt(labelPos.y + 3.4)}
                textAnchor="middle"
                fill={isAsc ? '#e2668f' : isHighlight ? '#4a2c24' : '#7a5548'}
                fontSize="9.6"
                fontWeight={isHighlight ? '800' : '700'}
              >
                {z.nameTh}
              </text>
            </g>
          );
        })}

        {/* Outer Ring Border Re-Stroke on Top of Wedges */}
        <circle
          cx={fmt(180)}
          cy={fmt(180)}
          r={fmt(rOuter)}
          fill="none"
          stroke="#4a2c24"
          strokeWidth="2.5"
        />

        {/* Aspect Lines when a Planet is Selected */}
        {selectedPlanet && (
          <g opacity="0.9">
            {[6, 4, 8, 3, 9].map((offset) => {
              const targetRasi = ((selectedPlanet.rasi + offset) % 12) as ZodiacIndex;
              if (natalByRasi[targetRasi].length === 0) return null;
              const p1 = getSignMidPoint(selectedPlanet.rasi, rCenterOuter + 10);
              const p2 = getSignMidPoint(targetRasi, rCenterOuter + 10);
              const stroke =
                offset === 6
                  ? '#ff8fb3'
                  : offset === 4 || offset === 8
                    ? '#5fc4a0'
                    : '#e0a92a';
              return (
                <line
                  key={offset}
                  x1={fmt(p1.x)}
                  y1={fmt(p1.y)}
                  x2={fmt(p2.x)}
                  y2={fmt(p2.y)}
                  stroke={stroke}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeDasharray={offset === 6 ? 'none' : '4 3'}
                />
              );
            })}
          </g>
        )}

        {/* Outer Ring Overlay Numerals (Transit or Navamsa) */}
        {hasOuter &&
          THAI_ZODIAC.map((z) => {
            const items = outerByRasi[z.index];
            if (!items || items.length === 0) return null;
            const pos = getSignMidPoint(z.index, (rZodiacInner + rOverlayInner) / 2);
            return (
              <text
                key={`outer-${z.index}`}
                x={fmt(pos.x)}
                y={fmt(pos.y + 3.8)}
                textAnchor="middle"
                fontSize="10.8"
                fontWeight="800"
              >
                {items.map((it, idx) => (
                  <tspan
                    key={`${it.id}-${idx}`}
                    fill={
                      it.id === 'L'
                        ? '#e2668f'
                        : overlayMode === 'transit'
                          ? '#4a2c24'
                          : '#b87d08'
                    }
                  >
                    {idx > 0 ? ` ${it.symbol}` : it.symbol}
                  </tspan>
                ))}
              </text>
            );
          })}

        {/* Natal Planets Ring */}
        {THAI_ZODIAC.map((z) => {
          const items = natalByRasi[z.index];
          if (!items || items.length === 0) return null;
          const natalRadius = hasOuter ? (rOverlayInner + rCenterOuter) / 2 : 101;
          const pos = getSignMidPoint(z.index, natalRadius);

          return (
            <text
              key={`natal-${z.index}`}
              x={fmt(pos.x)}
              y={fmt(pos.y + 4.8)}
              textAnchor="middle"
              fontSize={items.length > 3 ? '12.5' : '15'}
              fontWeight="800"
              className="cursor-pointer"
            >
              {items.map((p, idx) => {
                const isSelected = selectedPlanetId === p.id;
                const isExaltedOrDomicile =
                  p.dignities.includes('kaset') || p.dignities.includes('maha_uch');
                const fill =
                  p.id === 'L'
                    ? '#e2668f'
                    : isSelected
                      ? '#e2668f'
                      : isExaltedOrDomicile
                        ? '#e0a92a'
                        : '#4a2c24';

                return (
                  <tspan
                    key={p.id}
                    fill={fill}
                    stroke={
                      isSelected
                        ? '#ffd65c'
                        : isExaltedOrDomicile
                          ? '#4a2c24'
                          : 'none'
                    }
                    strokeWidth={isSelected ? '3.5' : isExaltedOrDomicile ? '0.6' : '0'}
                    paintOrder="stroke"
                    onClick={() =>
                      setSelectedPlanetId((prev) => (prev === p.id ? null : p.id))
                    }
                    className="hover:opacity-75 transition-opacity"
                  >
                    {idx > 0 ? ` ${p.thaiNumeral}` : p.thaiNumeral}
                  </tspan>
                );
              })}
            </text>
          );
        })}

        {/* Center Sky-Blue Pastel Medallion */}
        <circle
          cx={fmt(180)}
          cy={fmt(180)}
          r={fmt(rCenterOuter)}
          fill="#bfe7ff"
          stroke="#4a2c24"
          strokeWidth="2.5"
        />
        <circle
          cx={fmt(180)}
          cy={fmt(180)}
          r={fmt(rCenterOuter - 6)}
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.8"
          strokeDasharray="4 3"
        />
        <text
          x={fmt(180)}
          y={fmt(170)}
          textAnchor="middle"
          fill="#4a2c24"
          fontSize="15"
          fontWeight="800"
        >
          ดวงชะตา
        </text>
        <text
          x={fmt(180)}
          y={fmt(187)}
          textAnchor="middle"
          fill="#7a5548"
          fontSize="10.2"
          fontWeight="700"
        >
          {centerDateLabel}
        </text>
        <text
          x={fmt(180)}
          y={fmt(203)}
          textAnchor="middle"
          fill="#e2668f"
          fontSize="10.8"
          fontWeight="800"
        >
          {centerAscLabel}
        </text>
      </svg>

      {/* Cute Cream .talk Planet Inspector Card */}
      <PlanetInspectorCard
        planet={selectedPlanet}
        onClose={() => setSelectedPlanetId(null)}
        emptyHint="แตะที่ตัวเลขดาวบนผังอีแปะเพื่อดูความหมาย องศา มาตรฐานดาว และเส้นสัมพันธ์ ✨"
      />
    </div>
  );
}
