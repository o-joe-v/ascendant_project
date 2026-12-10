'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import {
  ElementType,
  MonthlyForecastItem,
  NatalChartResult,
  PLANET_META,
  stripAstroTokens,
  THAI_MONTHS_FULL,
  THAI_MONTHS_SHORT,
  THAI_ZODIAC,
} from '@/lib/astrology';

export interface ShareCardStudioProps {
  chart: NatalChartResult;
  onCopyShareLink: () => void;
}

type CardDesignMode = 'yearly' | 'identity';

const fmt = (n: number): string => n.toFixed(2);
const clamp = (val: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, val));

function getScoreDotFill(item: MonthlyForecastItem): string {
  if (item.tone === 'warning' || item.score < 74) return '#ff8fb3';
  if (item.score >= 85) return '#5fc4a0';
  if (item.score >= 79) return '#9fe6cb';
  return '#ffd65c';
}

function CardSpiritMascot({ element }: { element: ElementType }) {
  return (
    <svg viewBox="0 0 120 116" className="w-24 h-24 overflow-visible" aria-hidden="true">
      {element === 'fire' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Sunny Flame-Lion */}
          <path
            d="M60 14 C67 14 73 18 76 23 C83 21 90 25 92 32 C99 35 102 42 99 49 C105 55 104 64 98 69 C100 76 94 83 87 84 C83 90 75 93 69 89 C63 94 57 94 51 89 C45 93 37 90 33 84 C26 83 20 76 22 69 C16 64 15 55 21 49 C18 42 21 35 28 32 C30 25 37 21 44 23 C47 18 53 14 60 14 Z"
            fill="#ffa45c"
            stroke="#4a2c24"
            strokeWidth="2.5"
          />
          <circle cx="38" cy="34" r="7.5" fill="#ffd65c" stroke="#4a2c24" strokeWidth="2.5" />
          <circle cx="82" cy="34" r="7.5" fill="#ffd65c" stroke="#4a2c24" strokeWidth="2.5" />
          <ellipse cx="60" cy="57" rx="27" ry="24" fill="#ffd65c" stroke="#4a2c24" strokeWidth="2.5" />
          <path d="M60 30 C56 37 57 42 60 42 C63 42 64 37 60 30 Z" fill="#ffa45c" stroke="#4a2c24" strokeWidth="2" />
          <ellipse cx="42" cy="63" rx="5.5" ry="3.5" fill="#ff8fb3" />
          <ellipse cx="78" cy="63" rx="5.5" ry="3.5" fill="#ff8fb3" />
          <circle cx="48" cy="56" r="3.8" fill="#4a2c24" />
          <circle cx="72" cy="56" r="3.8" fill="#4a2c24" />
          <circle cx="46.8" cy="54.6" r="1.3" fill="#ffffff" />
          <circle cx="70.8" cy="54.6" r="1.3" fill="#ffffff" />
          <path d="M54 63 Q57 67 60 64 Q63 67 66 63" fill="none" stroke="#4a2c24" strokeWidth="2.4" />
          <rect x="40" y="79" width="40" height="24" rx="12" fill="#ffd65c" stroke="#4a2c24" strokeWidth="2.5" />
          <ellipse cx="60" cy="91" rx="12" ry="8" fill="#fff1c2" />
        </g>
      )}

      {element === 'earth' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Sprout-Goat */}
          <path d="M60 31 L60 18" stroke="#4a2c24" strokeWidth="2.5" />
          <path d="M60 20 C50 13 44 19 50 25 C54 27 58 24 60 20 Z" fill="#9fe6cb" stroke="#4a2c24" strokeWidth="2.2" />
          <path d="M60 20 C70 13 76 19 70 25 C66 27 62 24 60 20 Z" fill="#9fe6cb" stroke="#4a2c24" strokeWidth="2.2" />
          <path d="M44 36 C39 26 33 28 36 38" fill="#ffd65c" stroke="#4a2c24" strokeWidth="2.4" />
          <path d="M76 36 C81 26 87 28 84 38" fill="#ffd65c" stroke="#4a2c24" strokeWidth="2.4" />
          <ellipse cx="29" cy="52" rx="9" ry="5" transform="rotate(-18 29 52)" fill="#e2b98c" stroke="#4a2c24" strokeWidth="2.4" />
          <ellipse cx="91" cy="52" rx="9" ry="5" transform="rotate(18 91 52)" fill="#e2b98c" stroke="#4a2c24" strokeWidth="2.4" />
          <path
            d="M33 72 C31 46 42 32 60 32 C78 32 89 46 87 72 C89 92 79 104 60 104 C41 104 31 92 33 72 Z"
            fill="#e2b98c"
            stroke="#4a2c24"
            strokeWidth="2.5"
          />
          <ellipse cx="60" cy="88" rx="16" ry="11" fill="#fff8ee" stroke="#4a2c24" strokeWidth="2" />
          <ellipse cx="41" cy="64" rx="5.5" ry="3.5" fill="#ff8fb3" />
          <ellipse cx="79" cy="64" rx="5.5" ry="3.5" fill="#ff8fb3" />
          <circle cx="48" cy="58" r="3.8" fill="#4a2c24" />
          <circle cx="72" cy="58" r="3.8" fill="#4a2c24" />
          <circle cx="46.8" cy="56.6" r="1.3" fill="#ffffff" />
          <circle cx="70.8" cy="56.6" r="1.3" fill="#ffffff" />
          <path d="M54 65 Q57 69 60 66 Q63 69 66 65" fill="none" stroke="#4a2c24" strokeWidth="2.4" />
        </g>
      )}

      {element === 'air' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Star-Bird */}
          <path d="M60 30 Q63 21 58 16" fill="none" stroke="#4a2c24" strokeWidth="2.4" />
          <circle cx="58" cy="14" r="5" fill="#ffd65c" stroke="#4a2c24" strokeWidth="2.2" />
          <path d="M32 64 C20 66 18 82 30 86 C34 87 37 82 37 76" fill="#9cd4f7" stroke="#4a2c24" strokeWidth="2.4" />
          <path d="M88 64 C100 66 102 82 90 86 C86 87 83 82 83 76" fill="#9cd4f7" stroke="#4a2c24" strokeWidth="2.4" />
          <ellipse cx="60" cy="68" rx="29" ry="34" fill="#9cd4f7" stroke="#4a2c24" strokeWidth="2.5" />
          <path
            d="M39 65 C39 50 48 42 60 42 C72 42 81 50 81 65 C81 86 72 97 60 97 C48 97 39 86 39 65 Z"
            fill="#fff1c2"
            stroke="#4a2c24"
            strokeWidth="2.2"
          />
          <ellipse cx="42" cy="64" rx="5.5" ry="3.5" fill="#ff8fb3" />
          <ellipse cx="78" cy="64" rx="5.5" ry="3.5" fill="#ff8fb3" />
          <circle cx="48" cy="58" r="3.8" fill="#4a2c24" />
          <circle cx="72" cy="58" r="3.8" fill="#4a2c24" />
          <circle cx="46.8" cy="56.6" r="1.3" fill="#ffffff" />
          <circle cx="70.8" cy="56.6" r="1.3" fill="#ffffff" />
          <path d="M56 63 L60 59 L64 63 L60 68 Z" fill="#ffd65c" stroke="#4a2c24" strokeWidth="2.2" />
        </g>
      )}

      {element === 'water' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Droplet-Seal */}
          <path d="M60 16 C54 24 54 30 60 30 C66 30 66 24 60 16 Z" fill="#dcf7ec" stroke="#4a2c24" strokeWidth="2.2" />
          <path
            d="M32 74 C31 46 42 33 60 33 C78 33 89 46 88 74 C90 94 79 105 60 105 C41 105 30 94 32 74 Z"
            fill="#8fcbf5"
            stroke="#4a2c24"
            strokeWidth="2.5"
          />
          <path d="M34 76 C22 80 21 91 32 92 C37 92 39 87 38 82" fill="#8fcbf5" stroke="#4a2c24" strokeWidth="2.4" />
          <path d="M86 76 C98 80 99 91 88 92 C83 92 81 87 82 82" fill="#8fcbf5" stroke="#4a2c24" strokeWidth="2.4" />
          <ellipse cx="60" cy="90" rx="18" ry="11" fill="#dcf7ec" stroke="#4a2c24" strokeWidth="2" />
          <ellipse cx="42" cy="64" rx="5.5" ry="3.5" fill="#ff8fb3" />
          <ellipse cx="78" cy="64" rx="5.5" ry="3.5" fill="#ff8fb3" />
          <circle cx="48" cy="58" r="3.8" fill="#4a2c24" />
          <circle cx="72" cy="58" r="3.8" fill="#4a2c24" />
          <circle cx="46.8" cy="56.6" r="1.3" fill="#ffffff" />
          <circle cx="70.8" cy="56.6" r="1.3" fill="#ffffff" />
          <ellipse cx="56" cy="65" rx="6" ry="4.5" fill="#dcf7ec" stroke="#4a2c24" strokeWidth="1.8" />
          <ellipse cx="64" cy="65" rx="6" ry="4.5" fill="#dcf7ec" stroke="#4a2c24" strokeWidth="1.8" />
          <ellipse cx="60" cy="62" rx="2.8" ry="2" fill="#4a2c24" />
        </g>
      )}
    </svg>
  );
}

export function ShareCardStudio({
  chart,
  onCopyShareLink,
}: ShareCardStudioProps): React.JSX.Element {
  const [designMode, setDesignMode] = useState<CardDesignMode>('yearly');
  const [exporting, setExporting] = useState(false);
  const [copiedFeedback, setCopiedFeedback] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const cardPreviewRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setCanNativeShare(
      typeof navigator !== 'undefined' && typeof navigator.share === 'function'
    );
  }, []);

  const ownerName = chart.input.name?.trim() || 'ดวงของฉัน';
  const transitYearCE = Number(chart.input.transitDate.slice(0, 4)) || new Date().getFullYear();
  const transitYearBE = transitYearCE + 543;

  const anchorRasi = chart.input.unknownTime ? chart.sunSignRasi : chart.ascendant.rasi;
  const anchorSign = THAI_ZODIAC[anchorRasi];
  const sunSign = THAI_ZODIAC[chart.sunSignRasi];
  const domMeta = PLANET_META[chart.dominantPlanetId];
  const tanuSetMeta = PLANET_META[chart.tanuSetPlanetId];

  const cleanHeroTitle = stripAstroTokens(chart.coreReading.heroTitleTh);

  const { bestMonth, cautionMonth, miniCurve } = useMemo(() => {
    const items = chart.monthlyForecasts.slice(0, 12);
    let best = items[0];
    let caution = items[0];
    for (const m of items) {
      if (m.score > best.score) best = m;
      if (m.score < caution.score) caution = m;
    }

    const w = 300;
    const h = 118;
    const padL = 16;
    const padR = 16;
    const top = 20;
    const bottom = 92;
    const pw = w - padL - padR;
    const ph = bottom - top;

    const scores = items.map((f) => f.score);
    const minS = Math.min(64, ...scores) - 3;
    const maxS = Math.max(94, ...scores) + 3;
    const span = Math.max(1, maxS - minS);

    const pts = items.map((item, idx) => ({
      x: items.length > 1 ? padL + (idx / (items.length - 1)) * pw : padL + pw / 2,
      y: bottom - ((item.score - minS) / span) * ph,
      item,
      idx,
    }));

    let cPath = '';
    if (pts.length > 0) {
      cPath = `M ${fmt(pts[0].x)} ${fmt(pts[0].y)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[Math.max(0, i - 1)];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[Math.min(pts.length - 1, i + 2)];
        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = clamp(p1.y + (p2.y - p0.y) / 6, top, bottom);
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = clamp(p2.y - (p3.y - p1.y) / 6, top, bottom);
        cPath += ` C ${fmt(cp1x)} ${fmt(cp1y)}, ${fmt(cp2x)} ${fmt(cp2y)}, ${fmt(p2.x)} ${fmt(p2.y)}`;
      }
    }

    const aPath =
      pts.length > 1
        ? `${cPath} L ${fmt(pts[pts.length - 1].x)} ${fmt(bottom)} L ${fmt(pts[0].x)} ${fmt(bottom)} Z`
        : '';

    return {
      bestMonth: best,
      cautionMonth: caution,
      miniCurve: { w, h, padL, padR, bottom, pts, cPath, aPath },
    };
  }, [chart.monthlyForecasts]);

  const handleDownloadPng = async () => {
    if (!cardPreviewRef.current) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(cardPreviewRef.current, {
        pixelRatio: 2.5,
        cacheBust: true,
        filter: (node) =>
          !(node instanceof HTMLElement && node.dataset.exportHide === 'true'),
      });
      const link = document.createElement('a');
      const safeSlug = (chart.input.name?.trim() || 'my-duang').replace(/\s+/g, '-');
      link.download = `horo-thai-${designMode}-${safeSlug}-${transitYearBE}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      // Fallback noop if browser canvas fails
    } finally {
      setExporting(false);
    }
  };

  const handleCopyClick = () => {
    onCopyShareLink();
    setCopiedFeedback(true);
    window.setTimeout(() => setCopiedFeedback(false), 2400);
  };

  const handleWebShare = async () => {
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
      handleCopyClick();
      return;
    }
    try {
      await navigator.share({
        title: `${ownerName} • HORO THAI พ.ศ. ${transitYearBE}`,
        text: `${ownerName} — ${cleanHeroTitle}`,
        url: window.location.href,
      });
    } catch {
      // User dismissed native share sheet
    }
  };

  return (
    <section className="horo-card">
      <header className="horo-card-tab tab-butter flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="text-[19px]" aria-hidden="true">
            📸
          </span>
          <h2 className="font-extrabold text-[16px] sm:text-[17px] text-[#4a2c24]">
            การ์ดสรุปดวงไว้แชร์สตอรี่ ✨
          </h2>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#fff8ee] border-[2px] border-[#4a2c24] text-[12px] font-extrabold text-[#4a2c24]">
          ขนาด IG / TikTok Story 9:16
        </span>
      </header>

      <div className="p-5 sm:p-6 flex flex-col gap-5 bg-[#fff8ee]">
        {/* .seg Pill Switcher between 2 Card Designs */}
        <div
          className="seg grid grid-cols-2 gap-1.5 p-1.5 rounded-[22px] bg-white border-[2.5px] border-[#4a2c24] shadow-[0_4px_0_#f1d9c4]"
          role="tablist"
          aria-label="เลือกรูปแบบการ์ดแชร์ดวง"
        >
          <button
            type="button"
            role="tab"
            aria-selected={designMode === 'yearly'}
            onClick={() => setDesignMode('yearly')}
            className={`py-2.5 px-3 rounded-[16px] text-[14px] font-extrabold transition-all ${
              designMode === 'yearly'
                ? 'bg-[#ffd65c] border-[2px] border-[#4a2c24] text-[#4a2c24] shadow-[inset_0_-3px_0_#e0a92a]'
                : 'text-[#7a5548] hover:text-[#4a2c24]'
            }`}
          >
            📈 การ์ดกราฟทั้งปี
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={designMode === 'identity'}
            onClick={() => setDesignMode('identity')}
            className={`py-2.5 px-3 rounded-[16px] text-[14px] font-extrabold transition-all ${
              designMode === 'identity'
                ? 'bg-[#ffd65c] border-[2px] border-[#4a2c24] text-[#4a2c24] shadow-[inset_0_-3px_0_#e0a92a]'
                : 'text-[#7a5548] hover:text-[#4a2c24]'
            }`}
          >
            🌟 การ์ดตัวตน &amp; ผังดวง
          </button>
        </div>

        {/* Live 9:16 Vertical Story Card Preview */}
        <div className="flex justify-center py-1">
          <div
            ref={cardPreviewRef}
            style={{
              backgroundColor: '#bfe7ff',
              backgroundImage:
                'radial-gradient(circle, rgba(255,255,255,0.8) 3px, transparent 3.4px), radial-gradient(circle, rgba(255,255,255,0.55) 2px, transparent 2.4px)',
              backgroundSize: '26px 26px, 52px 52px',
              backgroundPosition: '0 0, 13px 13px',
            }}
            className="w-full max-w-[360px] aspect-[9/16] rounded-[32px] border-[2.5px] border-[#4a2c24] shadow-[0_8px_0_#f1d9c4] p-3.5 flex flex-col select-none"
          >
            {/* Rounded Cream Inner Card */}
            <div className="flex-1 rounded-[24px] bg-[#fff8ee] border-[2.5px] border-[#4a2c24] p-2.5 flex flex-col">
              {/* 2px Dashed #f1d9c4 Inner Stitch Frame */}
              <div className="flex-1 rounded-[18px] border-[2px] border-dashed border-[#f1d9c4] px-3.5 py-3.5 flex flex-col justify-between gap-2">
                {/* Top Row: Brand & Year Sticker */}
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#ffe0ea] border-[2px] border-[#4a2c24] text-[11px] font-extrabold text-[#4a2c24]">
                    HORO THAI ✨
                  </span>
                  <span className="px-2.5 py-0.5 rounded-[10px] bg-[#ffd65c] border-[2px] border-[#4a2c24] shadow-[inset_0_-2px_0_#e0a92a] text-[11.5px] font-extrabold text-[#4a2c24]">
                    พ.ศ. {transitYearBE}
                  </span>
                </div>

                {/* Owner Headline */}
                <div className="text-center flex flex-col items-center gap-1">
                  <h3 className="text-[22px] font-extrabold text-[#4a2c24] leading-tight line-clamp-1">
                    {ownerName}
                  </h3>
                  <span className="px-3 py-0.5 rounded-full bg-white border-[1.8px] border-[#4a2c24] text-[11.5px] font-extrabold text-[#7a5548]">
                    {chart.input.unknownTime
                      ? `ราศี${sunSign.nameTh} • ${sunSign.elementLabelTh}`
                      : `ลัคนา${anchorSign.nameTh} • ราศี${sunSign.nameTh}`}
                  </span>
                </div>

                {/* Design 1: Yearly Curve + Best & Caution Months */}
                {designMode === 'yearly' ? (
                  <div className="flex flex-col gap-2.5 my-auto">
                    <div className="rounded-[18px] bg-white border-[2px] border-[#4a2c24] p-2.5 shadow-[0_3px_0_#f1d9c4]">
                      <div className="flex items-center justify-between mb-1 px-1">
                        <span className="text-[11px] font-extrabold text-[#4a2c24]">
                          กราฟจังหวะดวง ๑๒ เดือน
                        </span>
                        <span className="text-[10.5px] font-bold text-[#7a5548]">
                          คะแนนเฉลี่ย {chart.transitReading.overallScore}
                        </span>
                      </div>
                      <svg
                        viewBox={`0 0 ${fmt(miniCurve.w)} ${fmt(miniCurve.h)}`}
                        className="w-full h-auto overflow-visible"
                      >
                        <line
                          x1={fmt(miniCurve.padL - 4)}
                          y1={fmt(miniCurve.bottom)}
                          x2={fmt(miniCurve.w - miniCurve.padR + 4)}
                          y2={fmt(miniCurve.bottom)}
                          stroke="#4a2c24"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                        />
                        {miniCurve.aPath && <path d={miniCurve.aPath} fill="#dcf7ec" />}
                        {miniCurve.cPath && (
                          <path
                            d={miniCurve.cPath}
                            fill="none"
                            stroke="#4a2c24"
                            strokeWidth="2.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )}
                        {miniCurve.pts.map(({ x, y, item, idx }) => {
                          const isPeak = item.monthIndex === bestMonth.monthIndex;
                          return (
                            <g key={idx}>
                              {isPeak && (
                                <path
                                  d={`M ${fmt(x - 7)} ${fmt(y - 10)} L ${fmt(x - 8)} ${fmt(y - 17)} L ${fmt(x - 3)} ${fmt(y - 13)} L ${fmt(x)} ${fmt(y - 19)} L ${fmt(x + 3)} ${fmt(y - 13)} L ${fmt(x + 8)} ${fmt(y - 17)} L ${fmt(x + 7)} ${fmt(y - 10)} Z`}
                                  fill="#ffd65c"
                                  stroke="#4a2c24"
                                  strokeWidth="1.5"
                                  strokeLinejoin="round"
                                />
                              )}
                              <circle
                                cx={fmt(x)}
                                cy={fmt(y)}
                                r={fmt(isPeak ? 4.8 : 3.8)}
                                fill={getScoreDotFill(item)}
                                stroke="#4a2c24"
                                strokeWidth="1.8"
                              />
                              {idx % 2 === 0 && (
                                <text
                                  x={fmt(x)}
                                  y={fmt(miniCurve.bottom + 14)}
                                  textAnchor="middle"
                                  fill="#7a5548"
                                  fontSize="9"
                                  fontWeight="800"
                                >
                                  {THAI_MONTHS_SHORT[idx]}
                                </text>
                              )}
                            </g>
                          );
                        })}
                      </svg>
                    </div>

                    {/* Best Month & Caution Month Pills */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-[16px] bg-[#dcf7ec] border-[2px] border-[#4a2c24] p-2.5 flex flex-col gap-0.5 shadow-[0_3px_0_#f1d9c4]">
                        <span className="text-[10.5px] font-extrabold text-[#4a2c24]">
                          🌟 เดือนพุ่งสุด
                        </span>
                        <span className="text-[15px] font-extrabold text-[#4a2c24] leading-tight">
                          {THAI_MONTHS_FULL[bestMonth.monthIndex]}
                        </span>
                        <span className="text-[11px] font-bold text-[#7a5548]">
                          คะแนน {bestMonth.score} • {bestMonth.tagTh}
                        </span>
                      </div>

                      <div className="rounded-[16px] bg-[#ffe0ea] border-[2px] border-[#4a2c24] p-2.5 flex flex-col gap-0.5 shadow-[0_3px_0_#f1d9c4]">
                        <span className="text-[10.5px] font-extrabold text-[#4a2c24]">
                          ☔ เดือนผ่อนจังหวะ
                        </span>
                        <span className="text-[15px] font-extrabold text-[#4a2c24] leading-tight">
                          {THAI_MONTHS_FULL[cautionMonth.monthIndex]}
                        </span>
                        <span className="text-[11px] font-bold text-[#7a5548]">
                          คะแนน {cautionMonth.score} • รอบคอบขึ้นนิด
                        </span>
                      </div>
                    </div>

                    {/* Short Theme Quote */}
                    <div className="rounded-[16px] bg-[#fff1c2] border-[2px] border-[#4a2c24] px-3 py-2 text-center">
                      <p className="text-[11.5px] font-extrabold text-[#4a2c24] line-clamp-2 leading-snug">
                        “{cleanHeroTitle}”
                      </p>
                    </div>
                  </div>
                ) : (
                  /* Design 2: Spirit Mascot + Pillars + Dominant Planet + Lucky Color/Direction */
                  <div className="flex flex-col gap-2.5 my-auto">
                    {/* Mini Mascot Sky Medallion */}
                    <div className="relative h-[116px] rounded-[20px] bg-[#bfe7ff] border-[2px] border-[#4a2c24] overflow-hidden flex items-center justify-center">
                      <div className="absolute -left-[10%] w-[120%] h-[38px] bottom-0 rounded-t-[100%] bg-[#9fe6cb] border-t-[2px] border-[#4a2c24]" />
                      <div className="relative z-10 translate-y-1">
                        <CardSpiritMascot element={anchorSign.element} />
                      </div>
                    </div>

                    {/* Ascendant & Sun Sign 2-Column Tiles */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-[15px] bg-[#fff1c2] border-[2px] border-[#4a2c24] p-2.5 flex flex-col gap-0.5">
                        <span className="text-[10px] font-extrabold text-[#7a5548]">
                          ลัคนาตัวตน
                        </span>
                        <span className="text-[14.5px] font-extrabold text-[#4a2c24] leading-tight">
                          {chart.input.unknownTime
                            ? 'ดูตามราศีเกิด'
                            : `ราศี${anchorSign.nameTh}`}
                        </span>
                        <span className="text-[10.5px] font-bold text-[#7a5548] truncate">
                          {anchorSign.elementLabelTh}
                        </span>
                      </div>

                      <div className="rounded-[15px] bg-white border-[2px] border-[#4a2c24] p-2.5 flex flex-col gap-0.5">
                        <span className="text-[10px] font-extrabold text-[#7a5548]">
                          ราศีเดือนเกิด
                        </span>
                        <span className="text-[14.5px] font-extrabold text-[#4a2c24] leading-tight">
                          ราศี{sunSign.nameTh}
                        </span>
                        <span className="text-[10.5px] font-bold text-[#7a5548] truncate">
                          ตนุเศษ: {tanuSetMeta.shortNameTh} ({tanuSetMeta.thaiNumeral})
                        </span>
                      </div>
                    </div>

                    {/* Dominant Planet + Lucky Color & Direction */}
                    <div className="rounded-[15px] bg-white border-[2px] border-[#4a2c24] px-3 py-2 flex flex-col gap-1">
                      <div className="flex items-center justify-between text-[11.5px]">
                        <span className="font-bold text-[#7a5548]">🌟 ดาวเด่นคู่ใจ:</span>
                        <span className="font-extrabold text-[#4a2c24]">
                          {domMeta.nameTh} ({domMeta.thaiNumeral})
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11.5px] border-t border-dashed border-[#f1d9c4] pt-1">
                        <span className="font-bold text-[#7a5548]">🎨 สีหนุนดวง:</span>
                        <span className="font-extrabold text-[#4a2c24] truncate max-w-[160px]">
                          {chart.taksa.auspiciousColorsTh}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11.5px] border-t border-dashed border-[#f1d9c4] pt-1">
                        <span className="font-bold text-[#7a5548]">🧭 ทิศมงคล:</span>
                        <span className="font-extrabold text-[#4a2c24] truncate max-w-[160px]">
                          {chart.taksa.auspiciousDirectionTh}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Mint #9fe6cb Footer Pill */}
                <div className="rounded-full bg-[#9fe6cb] border-[2px] border-[#4a2c24] py-1.5 px-3 text-center shadow-[inset_0_-2px_0_#5fc4a0]">
                  <span className="text-[11px] font-extrabold text-[#4a2c24]">
                    HORO THAI • ดูดวงไทยสไตล์เข้าใจง่าย ✨
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Export & Share Action Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={exporting}
            className="horo-btn-pink px-6 py-3 text-[15px] inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <span aria-hidden="true">{exporting ? '⏳' : '📥'}</span>
            <span>
              {exporting ? 'กำลังสร้างรูปชัดพิเศษ...' : 'บันทึกรูปการ์ดสตอรี่ (PNG)'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleCopyClick}
            className="horo-pill justify-center px-5 h-[48px] text-[14.5px]"
          >
            <span aria-hidden="true">{copiedFeedback ? '✅' : '🔗'}</span>
            <span>
              {copiedFeedback ? 'คัดลอกลิงก์เรียบร้อย!' : 'คัดลอกลิงก์ส่งให้เพื่อน'}
            </span>
          </button>

          {canNativeShare && (
            <button
              type="button"
              onClick={handleWebShare}
              className="horo-pill justify-center px-4 h-[48px] text-[14.5px] bg-[#dcf7ec]"
            >
              <span aria-hidden="true">📲</span>
              <span>แชร์ด่วน</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
