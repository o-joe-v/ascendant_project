'use client';

import React, { useMemo, useState } from 'react';
import {
  addDaysIso,
  calculateTransitHighlights,
  DIGNITY_LABELS,
  formatThaiDateShort,
  HighlightPeriod,
  NatalChartResult,
  PLANET_META,
  TAKSA_ROLES_META,
  THAI_ZODIAC,
  TransitHighlightEvent,
} from '@/lib/astrology';
import { AstroTerm } from '../ui/AstroTerm';
import { RichAstroText } from '../ui/RichAstroText';

export interface TransitHighlightsPanelProps {
  chart: NatalChartResult;
  onJumpToTransitDate?: (isoDate: string) => void;
}

type FilterKey = 'all' | 'major_ingress' | 'rahu' | 'ascendant' | 'high_power';

const PERIOD_OPTIONS: {
  id: HighlightPeriod;
  emoji: string;
  labelTh: string;
  subEn: string;
}[] = [
  { id: 'weekly', emoji: '📅', labelTh: 'รายสัปดาห์', subEn: 'Weekly' },
  { id: 'monthly', emoji: '🌙', labelTh: 'รายเดือน', subEn: 'Monthly' },
  { id: 'yearly', emoji: '🗓️', labelTh: 'รายปี', subEn: 'Yearly' },
];

const FILTER_OPTIONS: { id: FilterKey; labelTh: string }[] = [
  { id: 'all', labelTh: 'ทั้งหมด' },
  { id: 'major_ingress', labelTh: '🪐 ดาวใหญ่ย้าย' },
  { id: 'rahu', labelTh: '🌑 พระราหู' },
  { id: 'ascendant', labelTh: '✨ ทับ/เล็งลัคนา' },
  { id: 'high_power', labelTh: '⚡ ดาวพลังสูง' },
];

function getCardTabClass(ev: TransitHighlightEvent): string {
  if (ev.category === 'rahu_highlight' || ev.tone === 'caution') return 'tab-pink';
  if (ev.category === 'ascendant_power' || ev.category === 'major_ingress') return 'tab-butter';
  if (ev.tone === 'opportunity') return 'tab-mint';
  return 'tab-skyb';
}

function getCoinBgHex(ev: TransitHighlightEvent): string {
  if (ev.category === 'rahu_highlight' || ev.tone === 'caution') return '#ffe0ea';
  if (ev.tone === 'opportunity') return '#9fe6cb';
  if (ev.tone === 'transformative') return '#ffd65c';
  return '#dff2ff';
}

function getAdviceBoxStyle(tone: TransitHighlightEvent['tone']): {
  bg: string;
  label: string;
  emoji: string;
} {
  if (tone === 'opportunity') {
    return { bg: 'bg-[#dcf7ec]', label: 'วิธีรับพลังและต่อยอดโอกาส', emoji: '🍀' };
  }
  if (tone === 'caution') {
    return { bg: 'bg-[#ffe8ef]', label: 'วิธีรับมือและป้องกันจุดเสี่ยง', emoji: '🛡️' };
  }
  return { bg: 'bg-[#fff1c2]', label: 'วิธีปรับตัวช่วงจุดเปลี่ยน', emoji: '🧭' };
}

function getStatusBadge(status: TransitHighlightEvent['status']): {
  labelTh: string;
  className: string;
} {
  if (status === 'active') {
    return {
      labelTh: '● กำลังส่งผลตอนนี้',
      className: 'bg-[#ff8fb3] text-[#4a2c24]',
    };
  }
  if (status === 'upcoming') {
    return {
      labelTh: '⏳ กำลังจะมาถึง',
      className: 'bg-[#ffd65c] text-[#4a2c24]',
    };
  }
  return {
    labelTh: '✓ ผ่านมาแล้วในรอบนี้',
    className: 'bg-white text-[#7a5548]',
  };
}

function stepAnchorDate(anchorIso: string, period: HighlightPeriod, delta: -1 | 1): string {
  const [yStr, mStr, dStr] = anchorIso.split('-');
  const y = Number(yStr) || 2026;
  const m = Number(mStr) || 1;
  const d = Number(dStr) || 1;

  if (period === 'weekly') {
    return addDaysIso(anchorIso, delta * 7);
  }
  if (period === 'monthly') {
    let nextM = m + delta;
    let nextY = y;
    if (nextM < 1) {
      nextM = 12;
      nextY -= 1;
    } else if (nextM > 12) {
      nextM = 1;
      nextY += 1;
    }
    const maxD = new Date(Date.UTC(nextY, nextM, 0)).getUTCDate();
    const safeD = Math.min(d, maxD);
    return `${String(nextY).padStart(4, '0')}-${String(nextM).padStart(2, '0')}-${String(safeD).padStart(2, '0')}`;
  }
  // yearly
  const nextY = y + delta;
  const maxD = new Date(Date.UTC(nextY, m, 0)).getUTCDate();
  const safeD = Math.min(d, maxD);
  return `${String(nextY).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(safeD).padStart(2, '0')}`;
}

function matchesFilter(ev: TransitHighlightEvent, filter: FilterKey): boolean {
  if (filter === 'all') return true;
  if (filter === 'major_ingress') {
    return ev.category === 'major_ingress' || (ev.isIngressInWindow && ['5', '7', '8', '0'].includes(ev.planetId));
  }
  if (filter === 'rahu') {
    return ev.planetId === '8' || ev.category === 'rahu_highlight';
  }
  if (filter === 'ascendant') {
    return ev.house === 1 || ev.house === 7 || ev.category === 'ascendant_power';
  }
  if (filter === 'high_power') {
    return ev.isHighPower || ev.category === 'high_power_dignity';
  }
  return true;
}

export function TransitHighlightsPanel({
  chart,
  onJumpToTransitDate,
}: TransitHighlightsPanelProps): React.JSX.Element {
  const [period, setPeriod] = useState<HighlightPeriod>('monthly');
  const [anchorDate, setAnchorDate] = useState<string>(chart.input.transitDate);
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');

  const ownerName = chart.input.name?.trim() || 'คุณ';
  const anchorNoun = chart.input.unknownTime
    ? `ราศี${THAI_ZODIAC[chart.sunSignRasi].nameTh}`
    : `ลัคนา${THAI_ZODIAC[chart.ascendant.rasi].nameTh}`;

  const bundle = useMemo(
    () => calculateTransitHighlights(chart, period, anchorDate),
    [chart, period, anchorDate]
  );

  const filteredEvents = useMemo(
    () => bundle.events.filter((ev) => matchesFilter(ev, activeFilter)),
    [bundle.events, activeFilter]
  );

  const handleResetToChartDate = () => {
    setAnchorDate(chart.input.transitDate);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Editorial Header */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center px-3.5 py-1 rounded-[16px] bg-[#ffd65c] border-[2.5px] border-[#4a2c24] shadow-[inset_0_-4px_0_#e0a92a,0_4px_0_#f1d9c4] text-[18px] sm:text-[20px] font-extrabold leading-[1.2] text-[#4a2c24]">
            ⚡ ไฮไลต์ดาวเด่น
          </span>
          <div className="flex flex-col">
            <h2 className="text-[20px] sm:text-[24px] font-extrabold text-[#4a2c24] leading-[1.25]">
              เหตุการณ์สำคัญของ{ownerName} ({anchorNoun})
            </h2>
            <p className="text-[13px] font-bold text-[#7a5548]">
              จับจังหวะดาวใหญ่ย้ายราศี พระราหูเล็ง/ทับลัคนา และดาวพลังสูง พร้อมช่วงเวลาที่ส่งผลจริง
            </p>
          </div>
        </div>
      </header>

      {/* Period Switcher + Date Window Navigator Card */}
      <article className="horo-card p-4 sm:p-5 flex flex-col gap-4">
        {/* Weekly / Monthly / Yearly Segmented Control */}
        <div
          role="tablist"
          aria-label="เลือกช่วงเวลาดูเหตุการณ์ไฮไลต์"
          className="grid grid-cols-3 gap-2 p-1.5 rounded-[20px] bg-white border-[2px] border-[#4a2c24]"
        >
          {PERIOD_OPTIONS.map((opt) => {
            const isSelected = period === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setPeriod(opt.id)}
                className={`flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 py-2 px-2 rounded-[14px] transition-all ${
                  isSelected
                    ? 'bg-[#ffd65c] border-[2px] border-[#4a2c24] font-extrabold text-[#4a2c24] shadow-[inset_0_-3px_0_#e0a92a]'
                    : 'font-bold text-[#7a5548] hover:text-[#4a2c24] hover:bg-[#fff8ee] border-[2px] border-transparent'
                }`}
              >
                <span aria-hidden="true">{opt.emoji}</span>
                <span className="text-[13.5px] sm:text-[14.5px]">{opt.labelTh}</span>
                <span className="hidden md:inline text-[11.5px] opacity-75">({opt.subEn})</span>
              </button>
            );
          })}
        </div>

        {/* Prev / Current Window / Next + Date Picker */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAnchorDate((prev) => stepAnchorDate(prev, period, -1))}
              className="horo-pill px-3 text-[13px] hover:bg-[#fff1c2]"
              aria-label="ช่วงก่อนหน้า"
            >
              ← ก่อนหน้า
            </button>

            <span className="px-3.5 py-1.5 rounded-full bg-[#dff2ff] border-[2px] border-[#4a2c24] text-[13px] sm:text-[13.5px] font-extrabold text-[#4a2c24] tabular-nums">
              {bundle.windowLabelTh}
            </span>

            <button
              type="button"
              onClick={() => setAnchorDate((prev) => stepAnchorDate(prev, period, 1))}
              className="horo-pill px-3 text-[13px] hover:bg-[#fff1c2]"
              aria-label="ช่วงถัดไป"
            >
              ถัดไป →
            </button>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {anchorDate !== chart.input.transitDate && (
              <button
                type="button"
                onClick={handleResetToChartDate}
                className="text-[12.5px] font-extrabold text-[#4a2c24] underline hover:opacity-80"
              >
                กลับวันที่ตั้งต้น
              </button>
            )}
            <input
              type="date"
              aria-label="เลือกวันที่อ้างอิงสำหรับดูไฮไลต์"
              value={anchorDate}
              onChange={(e) => {
                if (e.target.value) setAnchorDate(e.target.value);
              }}
              className="horo-in py-1.5 px-3 text-[13px] tabular-nums"
            />
          </div>
        </div>

        {/* Summary Strip + 4 Mini KPI Tiles */}
        <div className="pt-3 border-t-2 horo-dashed flex flex-col gap-3">
          <p className="text-[14.5px] font-bold text-[#4a2c24] leading-[1.6]">
            {bundle.summaryTh}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-[16px] bg-white border-[2px] border-[#4a2c24] px-3 py-2.5 flex flex-col">
              <span className="text-[11.5px] font-extrabold text-[#7a5548]">ไฮไลต์ทั้งหมด</span>
              <span className="text-[20px] font-extrabold text-[#4a2c24] tabular-nums">
                {bundle.counts.total} <span className="text-[12px] font-bold">จังหวะ</span>
              </span>
            </div>
            <div className="rounded-[16px] bg-[#fff1c2] border-[2px] border-[#4a2c24] px-3 py-2.5 flex flex-col">
              <span className="text-[11.5px] font-extrabold text-[#7a5548]">เหตุการณ์ใหญ่</span>
              <span className="text-[20px] font-extrabold text-[#4a2c24] tabular-nums">
                {bundle.counts.major} <span className="text-[12px] font-bold">รายการ</span>
              </span>
            </div>
            <div className="rounded-[16px] bg-[#ffe0ea] border-[2px] border-[#4a2c24] px-3 py-2.5 flex flex-col">
              <span className="text-[11.5px] font-extrabold text-[#7a5548]">กำลังส่งผลตอนนี้</span>
              <span className="text-[20px] font-extrabold text-[#4a2c24] tabular-nums">
                {bundle.counts.activeNow} <span className="text-[12px] font-bold">รายการ</span>
              </span>
            </div>
            <div className="rounded-[16px] bg-[#dcf7ec] border-[2px] border-[#4a2c24] px-3 py-2.5 flex flex-col">
              <span className="text-[11.5px] font-extrabold text-[#7a5548]">กำลังจะมาถึง</span>
              <span className="text-[20px] font-extrabold text-[#4a2c24] tabular-nums">
                {bundle.counts.upcoming} <span className="text-[12px] font-bold">รายการ</span>
              </span>
            </div>
          </div>
        </div>
      </article>

      {/* Category Filter Chips */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="กรองประเภทเหตุการณ์ไฮไลต์">
        {FILTER_OPTIONS.map((f) => {
          const isSelected = activeFilter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setActiveFilter(f.id)}
              className={`px-3.5 py-1.5 rounded-full border-[2px] border-[#4a2c24] text-[13px] font-extrabold transition-all ${
                isSelected
                  ? 'bg-[#4a2c24] text-[#fff8ee] shadow-[0_3px_0_#f1d9c4]'
                  : 'bg-[#fff8ee] text-[#4a2c24] hover:bg-[#fff1c2]'
              }`}
            >
              {f.labelTh}
            </button>
          );
        })}
      </div>

      {/* Empty Filter State */}
      {filteredEvents.length === 0 ? (
        <article className="horo-card p-6 text-center flex flex-col items-center gap-2.5">
          <span className="text-[32px]" aria-hidden="true">🌤️</span>
          <h3 className="text-[17px] font-extrabold text-[#4a2c24]">
            ไม่พบเหตุการณ์ในหมวดนี้สำหรับ{bundle.windowLabelTh}
          </h3>
          <p className="text-[14px] font-bold text-[#7a5548] max-w-[440px]">
            ลองสลับตัวกรองกลับเป็น &ldquo;ทั้งหมด&rdquo; หรือเปลี่ยนเป็นมุมมอง &ldquo;รายเดือน / รายปี&rdquo; เพื่อดูภาพรวมดาวใหญ่ย้ายราศีเพิ่มเติม
          </p>
          {activeFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className="horo-pill mt-1 bg-[#ffd65c]"
            >
              ดูเหตุการณ์ทั้งหมด ({bundle.events.length})
            </button>
          )}
        </article>
      ) : (
        /* Highlight Event Cards List */
        <div className="flex flex-col gap-4">
          {filteredEvents.map((ev) => {
            const tabClass = getCardTabClass(ev);
            const coinBg = getCoinBgHex(ev);
            const statusMeta = getStatusBadge(ev.status);
            const adviceStyle = getAdviceBoxStyle(ev.tone);
            const pMeta = PLANET_META[ev.planetId];
            const taksaMeta = ev.taksaTransitRole
              ? TAKSA_ROLES_META.find((t) => t.role === ev.taksaTransitRole)
              : undefined;

            return (
              <article key={ev.id} className="horo-card flex flex-col">
                {/* Colored Tab Header */}
                <div className={`horo-card-tab ${tabClass} flex-wrap`}>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span>{ev.badgeTh}</span>
                    {ev.impactLevel === 'major' && (
                      <span className="px-2 py-0.5 rounded-full bg-[#4a2c24] text-[#fff8ee] text-[11px] font-extrabold">
                        เหตุการณ์ใหญ่
                      </span>
                    )}
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full border-[1.8px] border-[#4a2c24] text-[11.5px] font-extrabold ${statusMeta.className}`}
                  >
                    {statusMeta.labelTh}
                  </span>
                </div>

                {/* Card Body */}
                <div className="p-4 sm:p-5 flex flex-col gap-4">
                  {/* Top Identity Row: Planet Coin + Title + Tags */}
                  <div className="flex items-start gap-3.5">
                    <span
                      className="horo-coin w-12 h-12 sm:w-14 sm:h-14 text-[22px] sm:text-[24px] shrink-0 shadow-[0_3px_0_#f1d9c4]"
                      style={{ backgroundColor: coinBg }}
                      aria-label={ev.planetLabelTh}
                    >
                      {pMeta.thaiNumeral}
                    </span>

                    <div className="flex flex-col gap-1.5 min-w-0 flex-1">
                      <h3 className="text-[17px] sm:text-[19px] font-extrabold text-[#4a2c24] leading-[1.3]">
                        {ev.titleTh}
                      </h3>

                      <div className="flex flex-wrap items-center gap-1.5 text-[12.5px] font-bold text-[#7a5548]">
                        <AstroTerm termKey={`planet_${ev.planetId}`} variant="inline">
                          {ev.planetLabelTh}
                        </AstroTerm>
                        <span>•</span>
                        <span>{ev.subtitleTh}</span>
                        {taksaMeta &&
                          ['si', 'det', 'montri', 'kalakini'].includes(taksaMeta.role) && (
                            <span className="px-2 py-0.5 rounded-full bg-white border-[1.5px] border-[#4a2c24] text-[11.5px] font-extrabold text-[#4a2c24]">
                              <AstroTerm termKey={`taksa_${taksaMeta.role}`} variant="inline">
                                {taksaMeta.labelTh}จร
                              </AstroTerm>
                            </span>
                          )}
                      </div>
                    </div>
                  </div>

                  {/* Duration & Effective Date Range Box ("ตั้งแต่เมื่อไหร่ - ถึงเมื่อไหร่") */}
                  <div className="rounded-[20px] bg-white border-[2px] border-[#4a2c24] p-3.5 shadow-[0_3px_0_#f1d9c4] flex flex-col gap-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-[13.5px] font-extrabold text-[#4a2c24]">
                        <span className="text-[#7a5548]">🗓️ ช่วงเวลาที่ส่งผล:</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#fff1c2] border-[1.8px] border-[#4a2c24] tabular-nums">
                          {formatThaiDateShort(ev.startDate)} – {formatThaiDateShort(ev.endDate)}
                        </span>
                      </div>

                      <span className="px-2.5 py-0.5 rounded-full bg-[#dff2ff] border-[1.8px] border-[#4a2c24] text-[12px] font-extrabold text-[#4a2c24]">
                        ระยะเวลา {ev.durationLabelTh}
                      </span>
                    </div>

                    {ev.isIngressInWindow && ev.eventDate && (
                      <div className="flex flex-wrap items-center gap-1.5 text-[12.5px] font-bold text-[#7a5548]">
                        <span>📍 วันย้ายเข้าราศี{THAI_ZODIAC[ev.toRasi].nameTh}:</span>
                        <strong className="text-[#4a2c24] tabular-nums">
                          {formatThaiDateShort(ev.eventDate)}
                        </strong>
                        {ev.fromRasi !== undefined && (
                          <span>
                            (ย้ายจากราศี{THAI_ZODIAC[ev.fromRasi].nameTh} → ราศี
                            {THAI_ZODIAC[ev.toRasi].nameTh})
                          </span>
                        )}
                      </div>
                    )}

                    {/* Active Progress Bar */}
                    {ev.status === 'active' && ev.progressPercent !== undefined && (
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between text-[11.5px] font-extrabold text-[#7a5548]">
                          <span>ความคืบหน้าช่วงที่ดาวส่งผล</span>
                          <span className="tabular-nums text-[#4a2c24]">
                            ผ่านไปแล้ว {ev.progressPercent}%
                          </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-[#f3ece4] border-[1.8px] border-[#4a2c24] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${ev.progressPercent}%`,
                              backgroundColor:
                                ev.tone === 'opportunity'
                                  ? '#5fc4a0'
                                  : ev.tone === 'caution'
                                    ? '#ff8fb3'
                                    : '#ffd65c',
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Dignity + Affected Life Areas Chips */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[12px] font-extrabold text-[#7a5548] mr-1">
                      ด้านที่ส่งผลเด่น:
                    </span>
                    {ev.affectedAreasTh.map((area) => (
                      <span
                        key={area}
                        className="px-2.5 py-0.5 rounded-full bg-[#fff8ee] border-[1.8px] border-[#4a2c24] text-[12px] font-extrabold text-[#4a2c24]"
                      >
                        {area}
                      </span>
                    ))}
                    {ev.dignities
                      .filter((d) => d !== 'warakotama')
                      .map((dig) => (
                        <span
                          key={dig}
                          className="px-2.5 py-0.5 rounded-full bg-[#ffd65c] border-[1.8px] border-[#4a2c24] text-[12px] font-extrabold text-[#4a2c24]"
                        >
                          <AstroTerm termKey={`dignity_${dig}`} variant="inline">
                            ★ {DIGNITY_LABELS[dig].labelTh}
                          </AstroTerm>
                        </span>
                      ))}
                  </div>

                  {/* Impact Summary ("ส่งผลกระทบอย่างไรต่อชีวิต") */}
                  <div className="flex flex-col gap-2">
                    <h4 className="text-[14px] font-extrabold text-[#4a2c24]">
                      ส่งผลกระทบต่อชีวิตอย่างไร
                    </h4>
                    <p className="text-[14.5px] sm:text-[15px] text-[#4a2c24] leading-[1.7]">
                      <RichAstroText text={ev.impactSummaryTh} />
                    </p>

                    <ul className="flex flex-col gap-1.5 mt-0.5 pl-1">
                      {ev.lifeEffectsTh.map((item, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-[14px] text-[#4a2c24] leading-[1.6]"
                        >
                          <span className="text-[#e07a2e] font-extrabold mt-[1px]" aria-hidden="true">
                            ▸
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Practical Advice Box */}
                  <div
                    className={`rounded-[18px] ${adviceStyle.bg} border-[2px] border-[#4a2c24] p-3.5 flex flex-col gap-1`}
                  >
                    <span className="text-[13px] font-extrabold text-[#4a2c24]">
                      {adviceStyle.emoji} {adviceStyle.label}
                    </span>
                    <p className="text-[14px] font-bold text-[#4a2c24] leading-[1.6]">
                      {ev.adviceTh}
                    </p>
                  </div>

                  {/* Footer Action: Jump to Transit Chart on that Date */}
                  {onJumpToTransitDate && (
                    <footer className="pt-2.5 border-t-2 horo-dashed flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[12px] font-bold text-[#7a5548]">
                        อ้างอิงระบบ{chart.input.system === 'suriyayatra' ? 'สุริยยาตร์ไทย' : 'ลาหิรีสากล'}
                      </span>
                      <button
                        type="button"
                        onClick={() => onJumpToTransitDate(ev.eventDate ?? ev.startDate)}
                        className="text-[13px] font-extrabold text-[#4a2c24] hover:underline"
                      >
                        ดูผังดาวจรวันที่ {formatThaiDateShort(ev.eventDate ?? ev.startDate)} →
                      </button>
                    </footer>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
