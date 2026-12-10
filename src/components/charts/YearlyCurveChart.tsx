'use client';

import React, { useMemo } from 'react';
import { MonthlyForecastItem, THAI_MONTHS_SHORT } from '@/lib/astrology';

export interface YearlyCurveChartProps {
  forecasts: MonthlyForecastItem[];
  activeMonthIndex: number;
  onSelectMonth?: (monthIndex: number) => void;
}

const fmt = (n: number): string => n.toFixed(2);

const clamp = (val: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, val));

function getDotColor(item: MonthlyForecastItem): string {
  if (item.tone === 'warning' || item.score < 74) return '#ff8fb3'; // caution
  if (item.score >= 85) return '#5fc4a0'; // high
  if (item.score >= 79) return '#9fe6cb'; // good
  return '#ffd65c'; // steady
}

export function YearlyCurveChart({
  forecasts,
  activeMonthIndex,
  onSelectMonth,
}: YearlyCurveChartProps): React.JSX.Element {
  const items = useMemo(() => {
    if (forecasts && forecasts.length > 0) return forecasts.slice(0, 12);
    return THAI_MONTHS_SHORT.map((m, idx) => ({
      monthIndex: idx,
      monthShortTh: m,
      monthShortEn: '',
      score: 78,
      tagTh: 'ปกติ',
      tone: 'primary' as const,
      icon: 'star',
      focus: 'Work' as const,
      textTh: '',
      sunTransitRasi: 0 as const,
      sunTransitHouse: 1,
    }));
  }, [forecasts]);

  const svgWidth = 640;
  const svgHeight = 242;
  const padLeft = 34;
  const padRight = 34;
  const plotTop = 44;
  const plotBottom = 192;
  const plotWidth = svgWidth - padLeft - padRight;
  const plotHeight = plotBottom - plotTop;

  const { points, curvePath, areaPath, midY, peakIndex } = useMemo(() => {
    const scores = items.map((f) => f.score);
    const minScore = Math.min(64, ...scores) - 3;
    const maxScore = Math.max(94, ...scores) + 3;
    const span = Math.max(1, maxScore - minScore);

    const toY = (s: number) => plotBottom - ((s - minScore) / span) * plotHeight;
    const count = items.length;

    const pts = items.map((item, idx) => {
      const x =
        count > 1 ? padLeft + (idx / (count - 1)) * plotWidth : padLeft + plotWidth / 2;
      const y = toY(item.score);
      return { x, y, item, idx };
    });

    let cPath = '';
    if (pts.length > 0) {
      cPath = `M ${fmt(pts[0].x)} ${fmt(pts[0].y)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[Math.max(0, i - 1)];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[Math.min(pts.length - 1, i + 2)];

        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = clamp(p1.y + (p2.y - p0.y) / 6, plotTop, plotBottom);
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = clamp(p2.y - (p3.y - p1.y) / 6, plotTop, plotBottom);

        cPath += ` C ${fmt(cp1x)} ${fmt(cp1y)}, ${fmt(cp2x)} ${fmt(cp2y)}, ${fmt(p2.x)} ${fmt(p2.y)}`;
      }
    }

    const aPath =
      pts.length > 1
        ? `${cPath} L ${fmt(pts[pts.length - 1].x)} ${fmt(plotBottom)} L ${fmt(pts[0].x)} ${fmt(plotBottom)} Z`
        : '';

    let bestIdx = 0;
    for (let i = 1; i < items.length; i++) {
      if (items[i].score > items[bestIdx].score) {
        bestIdx = i;
      }
    }

    return {
      points: pts,
      curvePath: cPath,
      areaPath: aPath,
      midY: toY(78),
      peakIndex: bestIdx,
    };
  }, [items, padLeft, plotBottom, plotHeight, plotTop, plotWidth]);

  const columnWidth = items.length > 1 ? plotWidth / (items.length - 1) : plotWidth;

  return (
    <div className="w-full flex flex-col gap-2.5 select-none">
      {/* Legend & Baseline Note */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[12.5px] font-bold text-[#7a5548]">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-[#5fc4a0] border-[1.8px] border-[#4a2c24]" />
            พุ่งแรง
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-[#9fe6cb] border-[1.8px] border-[#4a2c24]" />
            ก้าวหน้าดี
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-[#ffd65c] border-[1.8px] border-[#4a2c24]" />
            ทรงตัว
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-[#ff8fb3] border-[1.8px] border-[#4a2c24]" />
            รอบคอบ
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#fff8ee] border-[1.8px] border-[#4a2c24]/30 text-[12px] text-[#7a5548]">
          <span className="w-4 border-t-2 border-dashed border-[#7a5548]" />
          เส้นประคือจังหวะปกติ
        </span>
      </div>

      {/* Curve Plot Container */}
      <div className="w-full rounded-[20px] bg-[#ffffff] border-[2px] border-[#4a2c24] shadow-[0_4px_0_#f1d9c4] p-2 sm:p-3 overflow-hidden">
        <svg
          viewBox={`0 0 ${fmt(svgWidth)} ${fmt(svgHeight)}`}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label="กราฟจังหวะดวงรายเดือนทั้ง 12 เดือน"
        >
          {/* Soft Horizontal Grid Guides */}
          <line
            x1={fmt(padLeft - 8)}
            y1={fmt(plotTop)}
            x2={fmt(svgWidth - padRight + 8)}
            y2={fmt(plotTop)}
            stroke="#f1d9c4"
            strokeWidth="1.2"
          />
          <line
            x1={fmt(padLeft - 8)}
            y1={fmt(plotBottom)}
            x2={fmt(svgWidth - padRight + 8)}
            y2={fmt(plotBottom)}
            stroke="#4a2c24"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Soft Mint Area Fill under Curve */}
          {areaPath && <path d={areaPath} fill="#dcf7ec" />}

          {/* Dashed Mid-Level Baseline */}
          <line
            x1={fmt(padLeft - 8)}
            y1={fmt(midY)}
            x2={fmt(svgWidth - padRight + 8)}
            y2={fmt(midY)}
            stroke="#7a5548"
            strokeWidth="1.8"
            strokeDasharray="5 5"
            opacity="0.65"
          />
          <text
            x={fmt(svgWidth - padRight + 4)}
            y={fmt(midY - 5)}
            textAnchor="end"
            fill="#7a5548"
            fontSize="10.5"
            fontWeight="700"
          >
            เส้นประคือจังหวะปกติ
          </text>

          {/* Active Month Vertical Indicator */}
          {points[activeMonthIndex] && (
            <line
              x1={fmt(points[activeMonthIndex].x)}
              y1={fmt(points[activeMonthIndex].y)}
              x2={fmt(points[activeMonthIndex].x)}
              y2={fmt(plotBottom)}
              stroke="#4a2c24"
              strokeWidth="2"
              strokeDasharray="3 3"
              opacity="0.5"
            />
          )}

          {/* Smooth Cubic-Bezier Curve Stroke */}
          {curvePath && (
            <path
              d={curvePath}
              fill="none"
              stroke="#4a2c24"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Mini Cheering Mascot Crown on Peak Month */}
          {points[peakIndex] && (
            <g
              transform={`translate(${fmt(points[peakIndex].x)}, ${fmt(points[peakIndex].y - 23)})`}
              className="pointer-events-none"
            >
              {/* Cute Cheering Crown + Star Buddy */}
              <path
                d="M-12 6 L-14 -6 L-6 -1 L0 -10 L6 -1 L14 -6 L12 6 Z"
                fill="#ffd65c"
                stroke="#4a2c24"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <circle cx="-14" cy="-7.5" r="2.2" fill="#ff8fb3" stroke="#4a2c24" strokeWidth="1.5" />
              <circle cx="0" cy="-11.5" r="2.5" fill="#ffffff" stroke="#4a2c24" strokeWidth="1.5" />
              <circle cx="14" cy="-7.5" r="2.2" fill="#ff8fb3" stroke="#4a2c24" strokeWidth="1.5" />
              {/* Tiny Happy Eyes on Crown */}
              <circle cx="-4" cy="1.5" r="1.2" fill="#4a2c24" />
              <circle cx="4" cy="1.5" r="1.2" fill="#4a2c24" />
            </g>
          )}

          {/* Interactive Month Columns, Dots & Thai Short Month Labels */}
          {points.map(({ x, y, item, idx }) => {
            const isActive = idx === activeMonthIndex;
            const dotFill = getDotColor(item);
            const labelTh = item.monthShortTh || THAI_MONTHS_SHORT[idx] || '';
            const hitX = x - columnWidth / 2;

            return (
              <g
                key={idx}
                role="button"
                tabIndex={0}
                aria-label={`เลือกเดือน ${labelTh} คะแนน ${item.score} (${item.tagTh})`}
                aria-pressed={isActive}
                onClick={() => onSelectMonth?.(idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectMonth?.(idx);
                  }
                }}
                className="cursor-pointer group focus:outline-none"
              >
                {/* Generous Transparent Touch/Click Column */}
                <rect
                  x={fmt(hitX)}
                  y={fmt(plotTop - 24)}
                  width={fmt(columnWidth)}
                  height={fmt(svgHeight - (plotTop - 24))}
                  fill="transparent"
                />

                {/* Active Month Ring Highlight */}
                {isActive && (
                  <circle
                    cx={fmt(x)}
                    cy={fmt(y)}
                    r={fmt(12.5)}
                    fill="#fff1c2"
                    stroke="#4a2c24"
                    strokeWidth="2.2"
                  />
                )}

                {/* Color-Coded Score Dot */}
                <circle
                  cx={fmt(x)}
                  cy={fmt(y)}
                  r={fmt(isActive ? 7.2 : 6)}
                  fill={dotFill}
                  stroke="#4a2c24"
                  strokeWidth="2.3"
                />

                {/* Active Score Tiny Pill */}
                {isActive && idx !== peakIndex && (
                  <g transform={`translate(${fmt(x)}, ${fmt(y - 22)})`}>
                    <rect
                      x={fmt(-16)}
                      y={fmt(-10)}
                      width={fmt(32)}
                      height={fmt(18)}
                      rx={fmt(9)}
                      fill="#ffd65c"
                      stroke="#4a2c24"
                      strokeWidth="1.8"
                    />
                    <text
                      x={fmt(0)}
                      y={fmt(3)}
                      textAnchor="middle"
                      fill="#4a2c24"
                      fontSize="10.5"
                      fontWeight="800"
                    >
                      {item.score}
                    </text>
                  </g>
                )}

                {/* Bottom Month Pill + Label */}
                {isActive && (
                  <rect
                    x={fmt(x - 20)}
                    y={fmt(plotBottom + 10)}
                    width={fmt(40)}
                    height={fmt(24)}
                    rx={fmt(12)}
                    fill="#ffd65c"
                    stroke="#4a2c24"
                    strokeWidth="2"
                  />
                )}
                <text
                  x={fmt(x)}
                  y={fmt(plotBottom + 26)}
                  textAnchor="middle"
                  fill={isActive ? '#4a2c24' : '#7a5548'}
                  fontSize={isActive ? '12.5' : '11.5'}
                  fontWeight={isActive ? '800' : '700'}
                >
                  {labelTh}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
