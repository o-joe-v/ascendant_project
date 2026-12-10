'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { toPng } from 'html-to-image';
import {
  BirthInput,
  calculateNatalChart,
  CalculationSystem,
  ElementType,
  PLANET_META,
  THAI_MONTHS_FULL,
  THAI_MONTHS_SHORT,
  THAI_PROVINCES,
  THAI_ZODIAC,
} from '@/lib/astrology';
import { encodeBirthInputToParam } from '@/lib/storage/url-codec';
import { loadSavedHoroscopes, SavedHoroscopeRecord } from '@/lib/storage/horoscope-book';
import { MascotStage } from './charts/MascotStage';
import { YearlyCurveChart } from './charts/YearlyCurveChart';
import { ThaiWheelChart, WheelOverlayMode } from './charts/ThaiWheelChart';
import { ThaiGridChart } from './charts/ThaiGridChart';
import { AstroTerm } from './ui/AstroTerm';
import { RichAstroText } from './ui/RichAstroText';
import { AstrologyMatrixPanel } from './panels/AstrologyMatrixPanel';
import { CharacterPortraitPanel } from './panels/CharacterPortraitPanel';
import { HoroscopeBookModal } from './panels/HoroscopeBookModal';
import { AiDeepReadingCard } from './panels/AiDeepReadingCard';
import { ShareCardStudio } from './panels/ShareCardStudio';
import { TransitHighlightsPanel } from './panels/TransitHighlightsPanel';

export type ActiveTabId = 'natal' | 'character' | 'highlights' | 'yearly' | 'transit' | 'matrix' | 'share';

export interface HoroWorkspaceProps {
  initialInput: BirthInput;
  hasInitialShareParam?: boolean;
  initialTab?: ActiveTabId;
}

type ViewMode = 'onboarding' | 'reading';
type ChartViewStyle = 'wheel' | 'grid';

const NAV_TABS: { id: ActiveTabId; emoji: string; label: string }[] = [
  { id: 'natal', emoji: '✨', label: 'ดวงของฉัน' },
  { id: 'character', emoji: '🪞', label: 'ลักษณะคนนี้' },
  { id: 'highlights', emoji: '⚡', label: 'ไฮไลต์' },
  { id: 'yearly', emoji: '📈', label: 'ทั้งปี' },
  { id: 'transit', emoji: '🌙', label: 'ทีละเดือน' },
  { id: 'matrix', emoji: '🪐', label: 'ผังดาว' },
  { id: 'share', emoji: '💌', label: 'การ์ดแชร์' },
];

const CARD_TAB_COLORS = ['tab-skyb', 'tab-mint', 'tab-pink', 'tab-butter'] as const;

const FOCUS_LABELS_TH: Record<'Work' | 'Money' | 'Love' | 'Health', string> = {
  Work: 'โฟกัสการงาน',
  Money: 'โฟกัสการเงิน',
  Love: 'โฟกัสความรัก & ครอบครัว',
  Health: 'โฟกัสสุขภาพ & พักใจ',
};

const ELEMENT_BAR_META: {
  key: ElementType;
  labelTh: string;
  emoji: string;
  fillHex: string;
  borderHex: string;
  tintHex: string;
  traitTh: string;
}[] = [
  {
    key: 'fire',
    labelTh: 'ธาตุไฟ',
    emoji: '🔥',
    fillHex: '#ffa45c',
    borderHex: '#e07a2e',
    tintHex: '#fff3e6',
    traitTh: 'กล้าลุย ตัดสินใจไว มีไฟเริ่มต้นสิ่งใหม่',
  },
  {
    key: 'earth',
    labelTh: 'ธาตุดิน',
    emoji: '🌱',
    fillHex: '#e2b98c',
    borderHex: '#b98a5a',
    tintHex: '#fbf3ea',
    traitTh: 'มั่นคง รอบคอบ ค่อยๆ สร้างผลลัพธ์จับต้องได้',
  },
  {
    key: 'air',
    labelTh: 'ธาตุลม',
    emoji: '🍃',
    fillHex: '#ffd65c',
    borderHex: '#e0a92a',
    tintHex: '#fff9df',
    traitTh: 'หัวไว คุยเก่ง ปรับตัวเข้ากับผู้คนคล่อง',
  },
  {
    key: 'water',
    labelTh: 'ธาตุน้ำ',
    emoji: '💧',
    fillHex: '#8fcbf5',
    borderHex: '#4f9fd6',
    tintHex: '#eaf6ff',
    traitTh: 'อ่อนโยน เซนส์แม่น ใส่ใจความรู้สึกคนรอบข้าง',
  },
];

function getDaysInMonth(yearCE: number, month1to12: number): number {
  return new Date(yearCE, month1to12, 0).getDate();
}

function getScoreCoinBg(score: number): string {
  if (score >= 83) return '#9fe6cb';
  if (score >= 75) return '#ffd65c';
  return '#ffe0ea';
}

function getElementBalanceTag(count: number): {
  label: 'พลังล้น' | 'สมดุลดี' | 'เติมเพิ่มได้';
  bgHex: string;
} {
  if (count >= 4) {
    return { label: 'พลังล้น', bgHex: '#ffd65c' };
  }
  if (count >= 2) {
    return { label: 'สมดุลดี', bgHex: '#9fe6cb' };
  }
  return { label: 'เติมเพิ่มได้', bgHex: '#ffe0ea' };
}

function getNatalCardGlossaryKey(cardId: string): string {
  if (cardId === 'career') return 'house_10';
  if (cardId === 'wealth') return 'house_2';
  if (cardId === 'love') return 'house_7';
  return 'taksa_birth';
}

export function HoroWorkspace({
  initialInput,
  hasInitialShareParam = false,
  initialTab,
}: HoroWorkspaceProps) {
  // Two-Stage Story Mode
  const [viewMode, setViewMode] = useState<ViewMode>(
    hasInitialShareParam ? 'reading' : 'onboarding'
  );

  // Active Calculation State
  const [committedInput, setCommittedInput] = useState<BirthInput>(initialInput);

  // Form Draft State
  const [nameDraft, setNameDraft] = useState(initialInput.name ?? '');
  const [dobDraft, setDobDraft] = useState(initialInput.birthDate || '1995-08-14');
  const [tobDraft, setTobDraft] = useState(initialInput.birthTime || '09:42');
  const [unknownTimeDraft, setUnknownTimeDraft] = useState(initialInput.unknownTime);
  const [locationQuery, setLocationQuery] = useState(initialInput.locationName);
  const [selectedProvinceName, setSelectedProvinceName] = useState(initialInput.locationName);
  const [latDraft, setLatDraft] = useState(initialInput.latitude);
  const [lonDraft, setLonDraft] = useState(initialInput.longitude);
  const [systemDraft, setSystemDraft] = useState<CalculationSystem>(initialInput.system);
  const [dayCutSixDraft, setDayCutSixDraft] = useState<boolean>(initialInput.dayCutAtSixAm);
  const [transitDateDraft, setTransitDateDraft] = useState<string>(initialInput.transitDate);

  // UI Controls
  const [useBE, setUseBE] = useState(true);
  const [showProvinceDropdown, setShowProvinceDropdown] = useState(false);
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTabId>(initialTab ?? 'natal');
  const [chartStyle, setChartStyle] = useState<ChartViewStyle>('wheel');
  const [overlayMode, setOverlayMode] = useState<WheelOverlayMode>('none');
  const [isBookOpen, setIsBookOpen] = useState(false);
  const [savedRecords, setSavedRecords] = useState<SavedHoroscopeRecord[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const provinceBoxRef = useRef<HTMLDivElement | null>(null);
  const chartCardRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setSavedRecords(loadSavedHoroscopes());
  }, []);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (provinceBoxRef.current && !provinceBoxRef.current.contains(e.target as Node)) {
        setShowProvinceDropdown(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  // Real-time natal & transit chart calculation
  const chart = useMemo(() => calculateNatalChart(committedInput), [committedInput]);

  // Live sunrise preview during onboarding when user tweaks date or province
  const onboardingPreviewChart = useMemo(() => {
    if (
      dobDraft === committedInput.birthDate &&
      latDraft === committedInput.latitude &&
      lonDraft === committedInput.longitude &&
      systemDraft === committedInput.system
    ) {
      return chart;
    }
    return calculateNatalChart({
      ...committedInput,
      birthDate: dobDraft || '1995-08-14',
      latitude: latDraft,
      longitude: lonDraft,
      system: systemDraft,
    });
  }, [chart, committedInput, dobDraft, latDraft, lonDraft, systemDraft]);

  // 3-Select Date Picker parts synced with ISO YYYY-MM-DD dobDraft
  const { dobYearCE, dobMonth, dobDay, daysInSelectedMonth, yearOptionsCE } = useMemo(() => {
    const [yStr, mStr, dStr] = (dobDraft || '1995-08-14').split('-');
    const parsedYear = Number(yStr) || 1995;
    const parsedMonth = Math.max(1, Math.min(12, Number(mStr) || 8));
    const maxD = getDaysInMonth(parsedYear, parsedMonth);
    const parsedDay = Math.max(1, Math.min(maxD, Number(dStr) || 14));

    const transitYear = Number(initialInput.transitDate.split('-')[0]) || 2026;
    const nowYear = new Date().getFullYear();
    const maxYear = Math.max(nowYear + 1, transitYear + 1, parsedYear);
    const minYear = Math.min(1935, parsedYear);

    const years: number[] = [];
    for (let y = maxYear; y >= minYear; y--) {
      years.push(y);
    }

    return {
      dobYearCE: parsedYear,
      dobMonth: parsedMonth,
      dobDay: parsedDay,
      daysInSelectedMonth: maxD,
      yearOptionsCE: years,
    };
  }, [dobDraft, initialInput.transitDate]);

  const updateDobFromParts = (nextYearCE: number, nextMonth: number, nextDay: number) => {
    const maxD = getDaysInMonth(nextYearCE, nextMonth);
    const clampedDay = Math.max(1, Math.min(maxD, nextDay));
    const nextIso = `${String(nextYearCE).padStart(4, '0')}-${String(nextMonth).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
    setDobDraft(nextIso);
  };

  // 2-Select Time Picker parts synced with HH:mm tobDraft
  const { tobHour, tobMinute } = useMemo(() => {
    const [hStr, minStr] = (tobDraft || '09:42').split(':');
    const h = Math.max(0, Math.min(23, Number(hStr) || 0));
    const m = Math.max(0, Math.min(59, Number(minStr) || 0));
    return {
      tobHour: String(h).padStart(2, '0'),
      tobMinute: String(m).padStart(2, '0'),
    };
  }, [tobDraft]);

  const updateTobFromParts = (nextHourStr: string, nextMinStr: string) => {
    setTobDraft(`${nextHourStr}:${nextMinStr}`);
  };

  const applyDraftToChart = (overrides?: Partial<BirthInput>) => {
    const resolvedLocation =
      locationQuery.trim() || selectedProvinceName || 'กรุงเทพมหานคร (Bangkok)';
    const next: BirthInput = {
      name: nameDraft.trim() || undefined,
      birthDate: dobDraft || '1995-08-14',
      birthTime: tobDraft || '09:42',
      unknownTime: unknownTimeDraft,
      latitude: latDraft,
      longitude: lonDraft,
      locationName: resolvedLocation,
      dayCutAtSixAm: dayCutSixDraft,
      system: systemDraft,
      transitDate: transitDateDraft,
      ...overrides,
    };
    setCommittedInput(next);
  };

  const handleOpenReadingFromOnboarding = (e: React.FormEvent) => {
    e.preventDefault();
    applyDraftToChart();
    setViewMode('reading');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLoadSavedInput = (inp: BirthInput) => {
    setNameDraft(inp.name ?? '');
    setDobDraft(inp.birthDate);
    setTobDraft(inp.birthTime);
    setUnknownTimeDraft(inp.unknownTime);
    setLocationQuery(inp.locationName);
    setSelectedProvinceName(inp.locationName);
    setLatDraft(inp.latitude);
    setLonDraft(inp.longitude);
    setSystemDraft(inp.system);
    setDayCutSixDraft(inp.dayCutAtSixAm);
    setTransitDateDraft(inp.transitDate);
    setCommittedInput(inp);
    setIsBookOpen(false);
    setViewMode('reading');
    showToast(`เปิดดวงของ "${inp.name || inp.birthDate}" เรียบร้อยแล้ว ✨`);
  };

  const handleShareUrl = async () => {
    const token = encodeBirthInputToParam(committedInput);
    const shareUrl = `${window.location.origin}${window.location.pathname}?c=${token}`;
    window.history.replaceState(null, '', `?c=${token}`);
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('คัดลอกลิงก์แชร์ดวงเรียบร้อย ส่งให้เพื่อนได้เลย! 💌');
    } catch {
      showToast('อัปเดตลิงก์สำหรับแชร์บนแถบที่อยู่แล้ว ✨');
    }
  };

  const handleExportPng = async () => {
    if (!chartCardRef.current) return;
    try {
      const dataUrl = await toPng(chartCardRef.current, {
        pixelRatio: 2,
        backgroundColor: '#fff8ee',
        filter: (node) =>
          !(node instanceof HTMLElement && node.dataset?.exportHide === 'true'),
      });
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `horo-thai-${committedInput.birthDate}.png`;
      a.click();
      showToast('เซฟรูปผังดวง PNG เรียบร้อยแล้ว 📸');
    } catch {
      showToast('ไม่สามารถเซฟรูปผังดวงได้ในขณะนี้');
    }
  };

  const filteredProvinces = useMemo(() => {
    const q = locationQuery.trim().toLowerCase();
    if (!q || locationQuery === selectedProvinceName) {
      return THAI_PROVINCES;
    }
    return THAI_PROVINCES.filter(
      (p) =>
        p.displayName.toLowerCase().includes(q) ||
        p.nameTh.toLowerCase().includes(q) ||
        p.nameEn.toLowerCase().includes(q) ||
        p.region.toLowerCase().includes(q)
    );
  }, [locationQuery, selectedProvinceName]);

  // Selected transit month & navigation helpers
  const [tYearStr, tMonthStr, tDayStr] = committedInput.transitDate.split('-');
  const currentTransitYearCE = Number(tYearStr) || 2026;
  const currentTransitYearBE = currentTransitYearCE + 543;
  const selectedMonthIdx = Math.max(0, Math.min(11, (Number(tMonthStr) || 1) - 1));
  const currentTransitDay = Number(tDayStr) || 15;

  const handleSelectMonth = (mIdx: number) => {
    const clampedIdx = Math.max(0, Math.min(11, mIdx));
    const maxD = getDaysInMonth(currentTransitYearCE, clampedIdx + 1);
    const safeDay = Math.max(1, Math.min(maxD, currentTransitDay));
    const nextIso = `${String(currentTransitYearCE).padStart(4, '0')}-${String(
      clampedIdx + 1
    ).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
    setTransitDateDraft(nextIso);
    setCommittedInput((prev) => ({ ...prev, transitDate: nextIso }));
  };

  const handleStepTransitMonth = (delta: -1 | 1) => {
    let nextMonth0 = selectedMonthIdx + delta;
    let nextYearCE = currentTransitYearCE;
    if (nextMonth0 < 0) {
      nextMonth0 = 11;
      nextYearCE -= 1;
    } else if (nextMonth0 > 11) {
      nextMonth0 = 0;
      nextYearCE += 1;
    }
    const maxD = getDaysInMonth(nextYearCE, nextMonth0 + 1);
    const safeDay = Math.max(1, Math.min(maxD, currentTransitDay));
    const nextIso = `${String(nextYearCE).padStart(4, '0')}-${String(nextMonth0 + 1).padStart(
      2,
      '0'
    )}-${String(safeDay).padStart(2, '0')}`;
    setTransitDateDraft(nextIso);
    setCommittedInput((prev) => ({ ...prev, transitDate: nextIso }));
  };

  // Natal summary & computed 4-element balance
  const [cYearStr, cMonthStr, cDayStr] = committedInput.birthDate.split('-');
  const committedDisplayYear = useBE ? Number(cYearStr) + 543 : Number(cYearStr);
  const wheelSubtitle = `${Number(cDayStr)} ${
    THAI_MONTHS_SHORT[Math.max(0, Number(cMonthStr) - 1)]
  } ${committedDisplayYear} • ${
    committedInput.unknownTime ? 'ไม่ระบุเวลาเกิด' : `${committedInput.birthTime} น.`
  } • ระบบ${committedInput.system === 'suriyayatra' ? 'สุริยยาตร์' : 'ลาหิรี'}`;

  const ascSignMeta = THAI_ZODIAC[chart.ascendant.rasi];
  const sunSignMeta = THAI_ZODIAC[chart.sunSignRasi];
  const ownerDisplayName = committedInput.name?.trim() || 'คุณ';

  const elementBalance = useMemo(() => {
    const counts: Record<ElementType, number> = {
      fire: 0,
      earth: 0,
      air: 0,
      water: 0,
    };
    for (const p of chart.planets) {
      const el = THAI_ZODIAC[p.rasi].element;
      counts[el] += 1;
    }
    if (!committedInput.unknownTime) {
      const ascEl = THAI_ZODIAC[chart.ascendant.rasi].element;
      counts[ascEl] += 1;
    }
    const total =
      counts.fire + counts.earth + counts.air + counts.water || 1;
    const maxCount = Math.max(4, counts.fire, counts.earth, counts.air, counts.water);
    return { counts, total, maxCount };
  }, [chart.ascendant.rasi, chart.planets, committedInput.unknownTime]);

  const { bestMonth, cautionMonth } = useMemo(() => {
    const list = chart.monthlyForecasts;
    let best = list[0];
    let caution = list[0];
    for (const item of list) {
      if (item.score > best.score) best = item;
      if (item.score < caution.score) caution = item;
    }
    return { bestMonth: best, cautionMonth: caution };
  }, [chart.monthlyForecasts]);

  const natalSpeechTag = committedInput.unknownTime
    ? `${sunSignMeta.fullNameTh} • ${sunSignMeta.elementLabelTh}`
    : `ลัคนา${ascSignMeta.fullNameTh} • ${ascSignMeta.elementLabelTh}`;

  const transitCoinBg = getScoreCoinBg(chart.transitReading.overallScore);

  return (
    <>
      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 px-4 py-3 rounded-[20px] bg-[#fff1c2] border-[2.5px] border-[#4a2c24] text-[#4a2c24] font-extrabold text-[14px] shadow-[0_5px_0_#e0a92a] max-w-[90vw]"
        >
          {toastMsg}
        </div>
      )}

      {/* =====================================================================
          SCREEN A: ONBOARDING ("วันเกิดของคุณ")
         ===================================================================== */}
      {viewMode === 'onboarding' ? (
        <div className="min-h-screen polka-canvas">
          <main className="max-w-[540px] mx-auto px-4 py-6 flex flex-col gap-5">
            {/* Onboarding Top Bar */}
            <header className="flex items-center justify-between gap-2 flex-wrap">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#ffd65c] border-[2.5px] border-[#4a2c24] text-[#4a2c24] font-extrabold text-[13.5px] shadow-[0_3px_0_#f1d9c4]">
                <span>HORO THAI ✨ ดูดวงสไตล์เข้าใจง่าย</span>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <Link href="/learn" className="horo-pill bg-[#dff2ff] hover:bg-[#bfe7ff]">
                  🎓 มือใหม่หัดอ่านดวง
                </Link>

                <button
                  type="button"
                  onClick={() => setIsBookOpen(true)}
                  className="horo-pill hover:bg-[#fff1c2]"
                >
                  <span>📖 สมุดดวง ({savedRecords.length})</span>
                </button>
              </div>
            </header>

            {/* Welcome Spirit Mascot Stage */}
            <MascotStage
              mode="onboarding"
              speechTag="สวัสดีจ้า 👋"
              speechLead="มาดูจังหวะดวงและดาวประจำตัวของคุณกัน!"
              speechBody="กรอกแค่วันเกิดและจังหวัดที่เกิดด้านล่าง ไม่ต้องรู้ศัพท์ยากๆ เดี๋ยวเราแปลดาวทุกดวงเป็นภาษาเข้าใจง่ายให้เองเลย ✨"
              compact
            />

            {/* Birth Input Sticker Card */}
            <section className="horo-card overflow-visible" aria-label="กรอกวันเกิดของคุณ">
              <div className="horo-card-tab tab-butter rounded-t-[25px]">
                <span className="text-[16px] font-extrabold">🎂 วันเกิดของคุณ</span>
                <span className="text-[12.5px] font-bold text-[#7a5548]">ใช้เวลาแค่ 10 วินาที</span>
              </div>

              <form onSubmit={handleOpenReadingFromOnboarding} className="p-5 flex flex-col gap-4">
                {/* 1. Nickname Input */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="horo-nickname" className="text-[14px] font-extrabold text-[#4a2c24]">
                    ชื่อที่ใช้เรียกในคำทำนาย <span className="font-bold text-[#8a6a5e]">(ไม่บังคับ)</span>
                  </label>
                  <input
                    id="horo-nickname"
                    type="text"
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    placeholder="ชื่อเล่นก็ได้ (เช่น มะลิ, นัท)"
                    className="horo-in w-full text-[15px]"
                  />
                </div>

                {/* 2. 3-Select Thai Date Picker + พ.ศ. | ค.ศ. Segmented Butter Toggle */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-extrabold text-[#4a2c24]">วันเดือนปีเกิด</span>
                    <div
                      className="seg inline-flex items-center rounded-full bg-white border-[2px] border-[#4a2c24] p-0.5 shadow-[0_2px_0_#f1d9c4]"
                      role="group"
                      aria-label="รูปแบบปีปฏิทิน"
                    >
                      <button
                        type="button"
                        onClick={() => setUseBE(true)}
                        className={`px-3 py-0.5 rounded-full text-[12.5px] transition-colors ${
                          useBE
                            ? 'bg-[#ffd65c] text-[#4a2c24] font-extrabold border border-[#4a2c24]'
                            : 'text-[#7a5548] font-bold hover:text-[#4a2c24]'
                        }`}
                      >
                        พ.ศ.
                      </button>
                      <button
                        type="button"
                        onClick={() => setUseBE(false)}
                        className={`px-3 py-0.5 rounded-full text-[12.5px] transition-colors ${
                          !useBE
                            ? 'bg-[#ffd65c] text-[#4a2c24] font-extrabold border border-[#4a2c24]'
                            : 'text-[#7a5548] font-bold hover:text-[#4a2c24]'
                        }`}
                      >
                        ค.ศ.
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-12 gap-2">
                    {/* Day Select */}
                    <select
                      aria-label="วันที่เกิด"
                      value={dobDay}
                      onChange={(e) =>
                        updateDobFromParts(dobYearCE, dobMonth, Number(e.target.value))
                      }
                      className="horo-in col-span-3 px-2.5 text-[15px] tabular-nums cursor-pointer"
                    >
                      {Array.from({ length: daysInSelectedMonth }, (_, i) => i + 1).map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>

                    {/* Month Select */}
                    <select
                      aria-label="เดือนเกิด"
                      value={dobMonth}
                      onChange={(e) =>
                        updateDobFromParts(dobYearCE, Number(e.target.value), dobDay)
                      }
                      className="horo-in col-span-5 px-2.5 text-[15px] cursor-pointer"
                    >
                      {THAI_MONTHS_FULL.map((mName, idx) => (
                        <option key={mName} value={idx + 1}>
                          {mName}
                        </option>
                      ))}
                    </select>

                    {/* Year Select */}
                    <select
                      aria-label="ปีเกิด"
                      value={dobYearCE}
                      onChange={(e) =>
                        updateDobFromParts(Number(e.target.value), dobMonth, dobDay)
                      }
                      className="horo-in col-span-4 px-2.5 text-[15px] tabular-nums cursor-pointer"
                    >
                      {yearOptionsCE.map((y) => (
                        <option key={y} value={y}>
                          {useBE ? y + 543 : y}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 3. 2-Select Time Picker + 24x24 Butter Unknown-Time Checkbox */}
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-extrabold text-[#4a2c24]">เวลาเกิด</span>
                    <span className="text-[12px] font-bold text-[#7a5548]">ระบบ 24 ชั่วโมง</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <select
                      aria-label="ชั่วโมงที่เกิด"
                      disabled={unknownTimeDraft}
                      value={tobHour}
                      onChange={(e) => updateTobFromParts(e.target.value, tobMinute)}
                      className="horo-in text-[15px] tabular-nums cursor-pointer disabled:bg-[#f3e3d3] disabled:text-[#8a6a5e] disabled:cursor-not-allowed"
                    >
                      {Array.from({ length: 24 }, (_, h) => String(h).padStart(2, '0')).map(
                        (hh) => (
                          <option key={hh} value={hh}>
                            {hh} น.
                          </option>
                        )
                      )}
                    </select>

                    <select
                      aria-label="นาทีที่เกิด"
                      disabled={unknownTimeDraft}
                      value={tobMinute}
                      onChange={(e) => updateTobFromParts(tobHour, e.target.value)}
                      className="horo-in text-[15px] tabular-nums cursor-pointer disabled:bg-[#f3e3d3] disabled:text-[#8a6a5e] disabled:cursor-not-allowed"
                    >
                      {Array.from({ length: 60 }, (_, m) => String(m).padStart(2, '0')).map(
                        (mm) => (
                          <option key={mm} value={mm}>
                            {mm} นาที
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  {/* Big 24x24 Butter Checkbox */}
                  <label className="inline-flex items-center gap-3 cursor-pointer select-none pt-0.5 group">
                    <input
                      type="checkbox"
                      checked={unknownTimeDraft}
                      onChange={(e) => setUnknownTimeDraft(e.target.checked)}
                      className="sr-only peer"
                    />
                    <span
                      className={`w-6 h-6 rounded-[8px] border-[2.5px] border-[#4a2c24] flex items-center justify-center shrink-0 transition-colors shadow-[0_2px_0_#f1d9c4] peer-focus-visible:ring-2 peer-focus-visible:ring-[#4f9fd6] ${
                        unknownTimeDraft ? 'bg-[#ffd65c]' : 'bg-white group-hover:bg-[#fff1c2]'
                      }`}
                      aria-hidden="true"
                    >
                      {unknownTimeDraft && (
                        <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none">
                          <path
                            d="M4.5 10.5L8.2 14.2L15.5 6.2"
                            stroke="#4a2c24"
                            strokeWidth="2.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </span>
                    <span className="text-[15px] font-extrabold text-[#4a2c24]">ไม่รู้เวลาเกิด</span>
                  </label>

                  <p
                    className={`text-[13px] leading-[1.5] rounded-[14px] px-3 py-2 border-[1.8px] transition-colors ${
                      unknownTimeDraft
                        ? 'bg-[#fff1c2] border-[#4a2c24] text-[#4a2c24] font-bold'
                        : 'bg-[#fff8ee] border-[#f1d9c4] text-[#7a5548]'
                    }`}
                  >
                    💡 ไม่รู้เวลาเกิดก็ดูได้นะ! ระบบจะอ่านจากราศีเกิดและดาววันเกิดแทน
                  </p>
                </div>

                {/* 4. 77-Province Searchable Combobox */}
                <div ref={provinceBoxRef} className="flex flex-col gap-1.5 relative">
                  <label
                    htmlFor="horo-province-input"
                    className="text-[14px] font-extrabold text-[#4a2c24]"
                  >
                    จังหวัดที่เกิด <span className="font-bold text-[#7a5548]">(ครบทั้ง 77 จังหวัด)</span>
                  </label>

                  <div className="relative flex items-center">
                    <span
                      className="absolute left-3.5 text-[16px] pointer-events-none select-none"
                      aria-hidden="true"
                    >
                      📍
                    </span>
                    <input
                      id="horo-province-input"
                      type="text"
                      value={locationQuery}
                      onFocus={() => setShowProvinceDropdown(true)}
                      onChange={(e) => {
                        setLocationQuery(e.target.value);
                        setShowProvinceDropdown(true);
                      }}
                      autoComplete="off"
                      placeholder="พิมพ์ค้นหาจังหวัดเกิด เช่น เชียงใหม่, ขอนแก่น..."
                      className="horo-in w-full pl-10 pr-10 text-[15px]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowProvinceDropdown((v) => !v)}
                      aria-label="เปิดรายชื่อจังหวัด"
                      className="absolute right-3 w-7 h-7 rounded-full flex items-center justify-center text-[#4a2c24] hover:bg-[#fff1c2]"
                    >
                      ▾
                    </button>
                  </div>

                  {showProvinceDropdown && filteredProvinces.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-1.5 z-30 rounded-[20px] bg-[#fff8ee] border-[2.5px] border-[#4a2c24] max-h-56 overflow-y-auto py-1.5 shadow-[0_6px_0_#f1d9c4]">
                      {filteredProvinces.map((p) => {
                        const isPicked = p.displayName === selectedProvinceName;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setLocationQuery(p.displayName);
                              setSelectedProvinceName(p.displayName);
                              setLatDraft(p.latitude);
                              setLonDraft(p.longitude);
                              setShowProvinceDropdown(false);
                            }}
                            className={`w-full text-left px-4 py-2 text-[14px] transition-colors flex items-center justify-between gap-2 ${
                              isPicked
                                ? 'bg-[#fff1c2] font-extrabold text-[#4a2c24]'
                                : 'font-bold text-[#4a2c24] hover:bg-white'
                            }`}
                          >
                            <span>{p.displayName}</span>
                            <span className="text-[12px] px-2 py-0.5 rounded-full bg-white border border-[#f1d9c4] text-[#7a5548] shrink-0">
                              ภาค{p.region}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="text-[12.5px] font-bold text-[#7a5548] tabular-nums pt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                    <span>
                      พิกัด {latDraft.toFixed(4)}° N, {lonDraft.toFixed(4)}° E •
                    </span>
                    <span>
                      <AstroTerm termKey="sunrise_uthai">อาทิตย์อุทัย</AstroTerm>{' '}
                      {onboardingPreviewChart.sunriseTimeStr} น.
                    </span>
                  </div>
                </div>

                {/* 5. Collapsible Advanced Calculation Settings */}
                <div className="pt-1 border-t-2 horo-dashed flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={() => setShowAdvancedSettings((v) => !v)}
                    aria-expanded={showAdvancedSettings}
                    className="inline-flex items-center justify-between w-full text-left py-1 text-[13.5px] font-extrabold text-[#7a5548] hover:text-[#4a2c24]"
                  >
                    <span>⚙️ ตั้งค่าเพิ่มเติมสำหรับสายลึก</span>
                    <span className="text-[12px] px-2.5 py-0.5 rounded-full bg-white border-[1.8px] border-[#4a2c24] text-[#4a2c24]">
                      {showAdvancedSettings ? 'ซ่อน ▲' : 'ปรับแต่ง ▼'}
                    </span>
                  </button>

                  {showAdvancedSettings && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-[20px] bg-white border-[2px] border-[#4a2c24] shadow-[0_3px_0_#f1d9c4]">
                      {/* Calculation System .seg */}
                      <div className="flex flex-col gap-1.5">
                        <span className="text-[12.5px] font-extrabold text-[#7a5548]">
                          ระบบคำนวณ
                        </span>
                        <div
                          role="radiogroup"
                          aria-label="ระบบคำนวณ"
                          className="seg grid grid-cols-2 gap-1 rounded-[14px] bg-[#fff8ee] border-[2px] border-[#4a2c24] p-1"
                        >
                          <div
                            role="radio"
                            aria-checked={systemDraft === 'suriyayatra'}
                            tabIndex={0}
                            onClick={() => setSystemDraft('suriyayatra')}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setSystemDraft('suriyayatra');
                              }
                            }}
                            className={`flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-[10px] text-[13px] cursor-pointer select-none transition-colors ${
                              systemDraft === 'suriyayatra'
                                ? 'bg-[#ffd65c] border-[1.8px] border-[#4a2c24] font-extrabold text-[#4a2c24]'
                                : 'font-bold text-[#7a5548] hover:text-[#4a2c24]'
                            }`}
                          >
                            <span>สุริยยาตร์</span>
                            <AstroTerm termKey="suriyayatra" variant="icon" />
                          </div>

                          <div
                            role="radio"
                            aria-checked={systemDraft === 'lahiri'}
                            tabIndex={0}
                            onClick={() => setSystemDraft('lahiri')}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setSystemDraft('lahiri');
                              }
                            }}
                            className={`flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-[10px] text-[13px] cursor-pointer select-none transition-colors ${
                              systemDraft === 'lahiri'
                                ? 'bg-[#ffd65c] border-[1.8px] border-[#4a2c24] font-extrabold text-[#4a2c24]'
                                : 'font-bold text-[#7a5548] hover:text-[#4a2c24]'
                            }`}
                          >
                            <span>ลาหิรี</span>
                            <AstroTerm termKey="lahiri" variant="icon" />
                          </div>
                        </div>
                      </div>

                      {/* Day Cut-off .seg */}
                      <div className="flex flex-col gap-1.5">
                        <span className="text-[12.5px] font-extrabold text-[#7a5548]">
                          เวลาตัดวัน
                        </span>
                        <div
                          role="radiogroup"
                          aria-label="เวลาตัดวัน"
                          className="seg grid grid-cols-2 gap-1 rounded-[14px] bg-[#fff8ee] border-[2px] border-[#4a2c24] p-1"
                        >
                          <div
                            role="radio"
                            aria-checked={dayCutSixDraft}
                            tabIndex={0}
                            onClick={() => setDayCutSixDraft(true)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setDayCutSixDraft(true);
                              }
                            }}
                            className={`flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-[10px] text-[13px] cursor-pointer select-none transition-colors ${
                              dayCutSixDraft
                                ? 'bg-[#ffd65c] border-[1.8px] border-[#4a2c24] font-extrabold text-[#4a2c24]'
                                : 'font-bold text-[#7a5548] hover:text-[#4a2c24]'
                            }`}
                          >
                            <span>06:00 น.</span>
                            <AstroTerm termKey="day_cut_6am" variant="icon" />
                          </div>

                          <div
                            role="radio"
                            aria-checked={!dayCutSixDraft}
                            tabIndex={0}
                            onClick={() => setDayCutSixDraft(false)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setDayCutSixDraft(false);
                              }
                            }}
                            className={`flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-[10px] text-[13px] cursor-pointer select-none transition-colors ${
                              !dayCutSixDraft
                                ? 'bg-[#ffd65c] border-[1.8px] border-[#4a2c24] font-extrabold text-[#4a2c24]'
                                : 'font-bold text-[#7a5548] hover:text-[#4a2c24]'
                            }`}
                          >
                            <span>00:00 น.</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 6. Full-Width 60px Pink Tactile CTA */}
                <button
                  type="submit"
                  className="horo-btn-pink w-full h-[60px] text-[18px] flex items-center justify-center gap-2 mt-1"
                >
                  <span>เปิดดูดวงของฉันเลย ✨</span>
                </button>
              </form>
            </section>
          </main>
        </div>
      ) : (
        /* =====================================================================
            SCREEN B: STORY READING WORKSPACE
           ===================================================================== */
        <div className="min-h-screen polka-canvas">
          {/* Sticky Pastel Topbar */}
          <header className="sticky top-0 z-30 bg-[#fff8ee]/95 backdrop-blur-sm border-b-[2.5px] border-[#4a2c24]">
            <div className="max-w-[1180px] mx-auto px-4 py-2.5 flex items-center justify-between gap-2 flex-wrap">
              {/* Left: Edit Button + Personalized Owner Pill */}
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => setViewMode('onboarding')}
                  className="horo-pill hover:bg-[#fff1c2] shrink-0"
                >
                  <span>✏️ แก้ข้อมูลเกิด</span>
                </button>

                <span className="inline-flex items-center px-3.5 h-[38px] rounded-[19px] bg-[#ffd65c] border-[2.5px] border-[#4a2c24] text-[#4a2c24] font-extrabold text-[14px] truncate max-w-[180px] sm:max-w-[260px]">
                  ดวงของ{ownerDisplayName}
                </span>
              </div>

              {/* Right: Learn Guide, Saved Book, Share Link, Save Chart PNG */}
              <div className="flex items-center gap-2 flex-wrap">
                <Link
                  href={`/learn?c=${encodeURIComponent(encodeBirthInputToParam(committedInput))}`}
                  className="horo-pill bg-[#dff2ff] hover:bg-[#bfe7ff]"
                >
                  🎓 หัดอ่านดวง
                </Link>

                <button
                  type="button"
                  onClick={() => setIsBookOpen(true)}
                  className="horo-pill hover:bg-[#fff1c2]"
                >
                  <span>สมุดดวง ({savedRecords.length})</span>
                </button>

                <button
                  type="button"
                  onClick={handleShareUrl}
                  className="horo-pill hover:bg-[#dcf7ec]"
                >
                  <span>แชร์ลิงก์</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportPng}
                  className="horo-pill hover:bg-[#ffe0ea]"
                >
                  <span>เซฟรูปผังดวง</span>
                </button>
              </div>
            </div>
          </header>

          {/* Main 12-Column Balanced Story Workspace */}
          <main className="max-w-[1180px] mx-auto px-4 pt-5 pb-28 lg:pb-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* LEFT STICKY COLUMN (5 cols): Mascot Diorama + Natal Chart Sticker Card */}
              <aside className="lg:col-span-5 lg:sticky lg:top-20 flex flex-col gap-5">
                <MascotStage
                  chart={chart}
                  mode="natal"
                  speechTag={natalSpeechTag}
                  speechLead={chart.coreReading.heroTitleTh}
                  speechBody={chart.coreReading.heroSummaryTh}
                  compact
                />

                {/* Compact Pastel Natal Chart Card */}
                <section
                  ref={chartCardRef}
                  aria-label="ผังดวงโหราศาสตร์ไทย"
                  className="horo-card flex flex-col"
                >
                  <div className="horo-card-tab tab-butter">
                    <div className="min-w-0">
                      <h2 className="text-[15px] font-extrabold text-[#4a2c24] flex items-center gap-1.5">
                        {chartStyle === 'wheel' ? (
                          <AstroTerm termKey="chart_epae">ผังดวงอีแปะ</AstroTerm>
                        ) : (
                          <AstroTerm termKey="chart_grid">ผังราศีแบบตาราง</AstroTerm>
                        )}
                      </h2>
                    </div>

                    {/* Wheel / Grid .seg Switcher */}
                    <div
                      data-export-hide="true"
                      className="seg inline-flex items-center rounded-full bg-[#fff8ee] border-[2px] border-[#4a2c24] p-0.5 shrink-0"
                      role="group"
                      aria-label="สลับรูปแบบผังดวง"
                    >
                      <button
                        type="button"
                        onClick={() => setChartStyle('wheel')}
                        className={`px-2.5 py-0.5 rounded-full text-[12.5px] transition-colors ${
                          chartStyle === 'wheel'
                            ? 'bg-[#ffd65c] text-[#4a2c24] font-extrabold border border-[#4a2c24]'
                            : 'text-[#7a5548] font-bold hover:text-[#4a2c24]'
                        }`}
                      >
                        วงล้อ
                      </button>
                      <button
                        type="button"
                        onClick={() => setChartStyle('grid')}
                        className={`px-2.5 py-0.5 rounded-full text-[12.5px] transition-colors ${
                          chartStyle === 'grid'
                            ? 'bg-[#ffd65c] text-[#4a2c24] font-extrabold border border-[#4a2c24]'
                            : 'text-[#7a5548] font-bold hover:text-[#4a2c24]'
                        }`}
                      >
                        ตาราง
                      </button>
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 flex flex-col gap-3.5">
                    <p className="text-[12.5px] font-bold text-[#7a5548] tabular-nums text-center">
                      ดวงของ{ownerDisplayName} • {wheelSubtitle}
                    </p>

                    {/* Overlay Mode Pills (พื้นดวง | + ดาวจร | + นวางศ์) */}
                    <div
                      data-export-hide="true"
                      role="radiogroup"
                      aria-label="เลเยอร์ดาวบนผังดวง"
                      className="seg grid grid-cols-3 gap-1.5 rounded-[16px] bg-white border-[2px] border-[#4a2c24] p-1 shadow-[0_2px_0_#f1d9c4]"
                    >
                      {(
                        [
                          { id: 'none', label: 'พื้นดวง', glossaryKey: undefined },
                          { id: 'transit', label: '+ ดาวจร', glossaryKey: 'transit_stars' },
                          { id: 'navamsa', label: '+ นวางศ์', glossaryKey: 'navamsa' },
                        ] as const
                      ).map((opt) => {
                        const isSelected = overlayMode === opt.id;
                        return (
                          <div
                            key={opt.id}
                            role="radio"
                            aria-checked={isSelected}
                            tabIndex={0}
                            onClick={() => setOverlayMode(opt.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setOverlayMode(opt.id);
                              }
                            }}
                            className={`flex items-center justify-center gap-1 py-1.5 px-1 rounded-[11px] text-[12.5px] cursor-pointer select-none transition-colors ${
                              isSelected
                                ? 'bg-[#dff2ff] border-[1.8px] border-[#4a2c24] font-extrabold text-[#4a2c24]'
                                : 'font-bold text-[#7a5548] hover:text-[#4a2c24]'
                            }`}
                          >
                            <span>{opt.label}</span>
                            {opt.glossaryKey && (
                              <AstroTerm termKey={opt.glossaryKey} variant="icon" />
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Active SVG Chart */}
                    {chartStyle === 'wheel' ? (
                      <ThaiWheelChart chart={chart} overlayMode={overlayMode} />
                    ) : (
                      <ThaiGridChart chart={chart} overlayMode={overlayMode} />
                    )}

                    {/* Planetary Legend Chips Wrapped in <AstroTerm variant="badge"> */}
                    <div
                      className="flex flex-wrap items-center justify-center gap-1.5 pt-3 border-t-2 horo-dashed"
                      aria-label="ความหมายตัวเลขดาวไทย"
                    >
                      <AstroTerm termKey="ascendant" variant="badge">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#ffe0ea] border-[1.8px] border-[#4a2c24] text-[12px] font-extrabold text-[#4a2c24]">
                          ล ลัคนา
                        </span>
                      </AstroTerm>

                      {(['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'] as const).map(
                        (pid) => (
                          <AstroTerm key={pid} termKey={`planet_${pid}`} variant="badge">
                            <span className="px-2 py-0.5 rounded-full bg-white hover:bg-[#fff1c2] border-[1.8px] border-[#4a2c24] text-[12px] font-bold text-[#4a2c24] transition-colors">
                              {PLANET_META[pid].thaiNumeral} {PLANET_META[pid].shortNameTh}
                            </span>
                          </AstroTerm>
                        )
                      )}
                    </div>
                  </div>
                </section>
              </aside>

              {/* RIGHT STORY CANVAS (7 cols): 6-Tab Reading Flow */}
              <section
                className="lg:col-span-7 flex flex-col gap-5"
                aria-label="เนื้อหาคำทำนายดวงของคุณ"
              >
                {/* Desktop Segmented 6-Tab Bar */}
                <nav
                  role="tablist"
                  aria-label="หมวดดูดวง"
                  className="hidden lg:flex lg:items-center gap-1 p-1.5 rounded-[24px] bg-[#fff8ee] border-[2.5px] border-[#4a2c24] shadow-[0_5px_0_#f1d9c4]"
                >
                  {NAV_TABS.map((tab) => {
                    const isSelected = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        role="tab"
                        aria-selected={isSelected}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex-1 flex items-center justify-center gap-1 px-2 xl:px-2.5 py-2 rounded-[18px] text-[13px] xl:text-[14px] whitespace-nowrap transition-all ${
                          isSelected
                            ? 'bg-[#ffd65c] border-[2px] border-[#4a2c24] font-extrabold text-[#4a2c24] shadow-[inset_0_-3px_0_#e0a92a]'
                            : 'font-bold text-[#7a5548] hover:text-[#4a2c24] hover:bg-white border-[2px] border-transparent'
                        }`}
                      >
                        <span aria-hidden="true">{tab.emoji}</span>
                        <span className="whitespace-nowrap">{tab.label}</span>
                      </button>
                    );
                  })}
                </nav>

                {/* =============================================================
                    TAB 1: ดวงของฉัน (Natal Identity, Elements, Life Areas, AI)
                   ============================================================= */}
                {activeTab === 'natal' && (
                  <div role="tabpanel" className="flex flex-col gap-5">
                    {/* 1A. Core Pillars Card */}
                    <article className="horo-card">
                      <div className="horo-card-tab tab-butter">
                        <span>🌟 เสาหลักประจำตัว{ownerDisplayName}</span>
                        <span className="text-[12.5px] font-bold px-2.5 py-0.5 rounded-full bg-[#fff8ee] border-[1.8px] border-[#4a2c24]">
                          {chart.taksa.astrologicalDayNameTh}
                        </span>
                      </div>

                      <div className="p-4 sm:p-5 flex flex-col gap-4">
                        {/* 2 Pillar Tiles: Ascendant ("ตัวคุณ") & Sun Sign */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          {/* Ascendant Tile */}
                          <div className="rounded-[22px] bg-[#fff1c2] border-[2.5px] border-[#4a2c24] p-4 shadow-[0_4px_0_#f1d9c4] flex flex-col gap-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[13.5px] font-extrabold text-[#4a2c24]">
                                <AstroTerm termKey="ascendant">ลัคนาราศี</AstroTerm>
                              </span>
                              <span className="px-2.5 py-0.5 rounded-full bg-[#ff8fb3] border-[2px] border-[#4a2c24] text-[12px] font-extrabold text-[#4a2c24] shadow-[inset_0_-2px_0_#e2668f]">
                                ตัวคุณ
                              </span>
                            </div>

                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-[20px] font-extrabold text-[#4a2c24]">
                                {committedInput.unknownTime
                                  ? 'ไม่ระบุเวลาเกิด'
                                  : ascSignMeta.fullNameTh}
                              </span>
                              {!committedInput.unknownTime && (
                                <span className="text-[13px] font-extrabold text-[#7a5548] tabular-nums">
                                  {chart.ascendant.degreeInRasi}°
                                  {String(chart.ascendant.arcMinute).padStart(2, '0')}&apos;
                                </span>
                              )}
                            </div>

                            <p className="text-[13px] font-bold text-[#7a5548] leading-[1.45]">
                              {committedInput.unknownTime ? (
                                'อ่านพื้นดวงโดยยึดราศีเกิดและดาววันเกิดเป็นแกนหลัก'
                              ) : (
                                <>
                                  <AstroTerm termKey="tanu_lak">ดาวตนุลัคน์</AstroTerm>:{' '}
                                  <AstroTerm termKey={`planet_${ascSignMeta.rulerPlanetId}`}>
                                    {ascSignMeta.rulerLabelTh}
                                  </AstroTerm>{' '}
                                  •{' '}
                                  <AstroTerm
                                    termKey={`rerk_${chart.ascendant.rerk.rerkIndex}`}
                                  >
                                    {chart.ascendant.rerk.rerkNameTh}
                                  </AstroTerm>
                                </>
                              )}
                            </p>
                          </div>

                          {/* Sun Sign Tile */}
                          <div className="rounded-[22px] bg-white border-[2.5px] border-[#4a2c24] p-4 shadow-[0_4px_0_#f1d9c4] flex flex-col gap-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[13.5px] font-extrabold text-[#4a2c24]">
                                <AstroTerm termKey="sun_sign">ราศีเกิด</AstroTerm>
                              </span>
                              <span className="px-2.5 py-0.5 rounded-full bg-[#dff2ff] border-[1.8px] border-[#4a2c24] text-[12px] font-extrabold text-[#4a2c24]">
                                {sunSignMeta.elementLabelTh}
                              </span>
                            </div>

                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-[20px] font-extrabold text-[#4a2c24]">
                                {sunSignMeta.fullNameTh}
                              </span>
                              <span className="text-[13px] font-bold text-[#7a5548]">
                                {sunSignMeta.nameEn}
                              </span>
                            </div>

                            <p className="text-[13px] font-bold text-[#7a5548] leading-[1.45]">
                              {sunSignMeta.archetypeTh}
                            </p>
                          </div>
                        </div>

                        {/* 3 Summary Chips */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="rounded-[18px] bg-white border-[2px] border-[#4a2c24] p-3.5 shadow-[0_3px_0_#f1d9c4] flex flex-col gap-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[12.5px] font-extrabold text-[#7a5548]">
                                ดาวเด่น
                              </span>
                              <AstroTerm termKey="dominant_planet" variant="icon" />
                            </div>
                            <p className="text-[14px] font-extrabold text-[#4a2c24]">
                              <AstroTerm termKey={`planet_${chart.dominantPlanetId}`}>
                                {chart.coreReading.dominantLabelTh}
                              </AstroTerm>
                            </p>
                          </div>

                          <div className="rounded-[18px] bg-white border-[2px] border-[#4a2c24] p-3.5 shadow-[0_3px_0_#f1d9c4] flex flex-col gap-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[12.5px] font-extrabold text-[#7a5548]">
                                ธาตุประจำตัว
                              </span>
                              <AstroTerm termKey="sign_quality" variant="icon" />
                            </div>
                            <p className="text-[14px] font-extrabold text-[#4a2c24]">
                              {chart.coreReading.elementSummaryTh}
                            </p>
                          </div>

                          <div className="rounded-[18px] bg-white border-[2px] border-[#4a2c24] p-3.5 shadow-[0_3px_0_#f1d9c4] flex flex-col gap-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[12.5px] font-extrabold text-[#7a5548]">
                                จุดเด่นดวง
                              </span>
                              <AstroTerm termKey="tanu_set" variant="icon" />
                            </div>
                            <p className="text-[14px] font-extrabold text-[#4a2c24]">
                              {chart.coreReading.lifeThemeTh}
                            </p>
                            <span className="text-[12px] font-bold text-[#7a5548]">
                              ตนุเศษ: ดาว{PLANET_META[chart.tanuSetPlanetId].shortNameTh} (
                              {PLANET_META[chart.tanuSetPlanetId].thaiNumeral})
                            </span>
                          </div>
                        </div>
                      </div>
                    </article>

                    {/* 1B. 4-Element Balance Card (.tab-mint) */}
                    <article className="horo-card">
                      <div className="horo-card-tab tab-mint">
                        <span>🍃 สมดุลพลัง 4 ธาตุในตัวคุณ</span>
                        <span className="text-[12px] font-bold text-[#4a2c24]">
                          นับจากดาวกำเนิด{committedInput.unknownTime ? ' 10 ดวง' : ' + ลัคนา'}
                        </span>
                      </div>

                      <div className="p-4 sm:p-5 flex flex-col gap-3.5">
                        {ELEMENT_BAR_META.map((elMeta) => {
                          const count = elementBalance.counts[elMeta.key];
                          const widthPct =
                            count === 0
                              ? 6
                              : Math.max(
                                  14,
                                  Math.round((count / elementBalance.maxCount) * 100)
                                );
                          const tagInfo = getElementBalanceTag(count);

                          return (
                            <div
                              key={elMeta.key}
                              className="rounded-[18px] p-3 border-[2px] border-[#4a2c24]/20 flex flex-col gap-2"
                              style={{ backgroundColor: elMeta.tintHex }}
                            >
                              <div className="flex items-center justify-between gap-2 flex-wrap">
                                <div className="flex items-center gap-1.5">
                                  <span aria-hidden="true">{elMeta.emoji}</span>
                                  <span className="text-[14.5px] font-extrabold text-[#4a2c24]">
                                    {elMeta.labelTh}
                                  </span>
                                  <span className="text-[12.5px] font-bold text-[#7a5548] tabular-nums">
                                    ({count} ตำแหน่ง)
                                  </span>
                                </div>

                                <span
                                  className="px-2.5 py-0.5 rounded-full border-[1.8px] border-[#4a2c24] text-[12px] font-extrabold text-[#4a2c24]"
                                  style={{ backgroundColor: tagInfo.bgHex }}
                                >
                                  {tagInfo.label}
                                </span>
                              </div>

                              {/* Animated Pastel Track */}
                              <div className="w-full h-4 rounded-full bg-white border-[2px] border-[#4a2c24] p-0.5 overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all duration-500 ease-out"
                                  style={{
                                    width: `${widthPct}%`,
                                    backgroundColor: elMeta.fillHex,
                                    boxShadow: `inset 0 -2px 0 ${elMeta.borderHex}`,
                                  }}
                                />
                              </div>

                              <p className="text-[12.5px] font-bold text-[#7a5548]">
                                {elMeta.traitTh}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </article>

                    {/* 1C. 4 Life-Area Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
                      {chart.coreReading.cards.map((card, idx) => {
                        const tabColor = CARD_TAB_COLORS[idx % CARD_TAB_COLORS.length];
                        const helperKey = getNatalCardGlossaryKey(card.id);
                        return (
                          <article key={card.id} className="horo-card flex flex-col h-full">
                            <div className={`horo-card-tab ${tabColor}`}>
                              <span>{card.titleTh}</span>
                              <AstroTerm termKey={helperKey} variant="icon" />
                            </div>

                            <div className="p-5 flex flex-col gap-2.5 flex-1">
                              <span className="inline-flex self-start px-2.5 py-0.5 rounded-full bg-white border-[1.8px] border-[#4a2c24] text-[12px] font-extrabold text-[#7a5548]">
                                {card.subtitleTh}
                              </span>
                              <p className="text-[15px] text-[#4a2c24] leading-[1.7]">
                                <RichAstroText text={card.bodyTh} />
                              </p>
                            </div>
                          </article>
                        );
                      })}
                    </div>

                    {/* 1D. Mint .lucky Strip (สีที่หนุนดวง | ทิศมงคลประจำวัย) */}
                    <section
                      aria-label="สีที่หนุนดวงและทิศมงคล"
                      className="lucky rounded-[26px] bg-[#dcf7ec] border-[2.5px] border-[#4a2c24] shadow-[0_6px_0_#f1d9c4] grid grid-cols-1 sm:grid-cols-2 overflow-hidden"
                    >
                      <div className="p-4 sm:p-5 flex flex-col gap-1 border-b-[2px] sm:border-b-0 sm:border-r-[2px] border-dashed border-[#4a2c24]/30">
                        <div className="flex items-center gap-1.5 text-[13px] font-extrabold text-[#4a2c24]">
                          <span>🎨 สีที่หนุนดวง</span>
                          <AstroTerm termKey="taksa_si" variant="icon" />
                        </div>
                        <p className="text-[16px] font-extrabold text-[#4a2c24]">
                          {chart.taksa.auspiciousColorsTh}
                        </p>
                      </div>

                      <div className="p-4 sm:p-5 flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-[13px] font-extrabold text-[#4a2c24]">
                          <span>🧭 ทิศมงคลประจำวัย</span>
                          <AstroTerm termKey="thai_directions" variant="icon" />
                        </div>
                        <p className="text-[16px] font-extrabold text-[#4a2c24]">
                          {chart.taksa.auspiciousDirectionTh}
                        </p>
                      </div>
                    </section>

                    {/* 1E. AI Deep Reading Card */}
                    <AiDeepReadingCard chart={chart} />
                  </div>
                )}

                {/* =============================================================
                    TAB 2: ลักษณะคนนี้ (14-Point Holistic Character Portrait)
                   ============================================================= */}
                {activeTab === 'character' && (
                  <div role="tabpanel">
                    <CharacterPortraitPanel chart={chart} />
                  </div>
                )}

                {/* =============================================================
                    TAB: ไฮไลต์ (Weekly / Monthly / Yearly Transit Highlights)
                   ============================================================= */}
                {activeTab === 'highlights' && (
                  <div role="tabpanel">
                    <TransitHighlightsPanel
                      chart={chart}
                      onJumpToTransitDate={(isoDate) => {
                        setTransitDateDraft(isoDate);
                        setCommittedInput((prev) => ({ ...prev, transitDate: isoDate }));
                        setActiveTab('transit');
                        showToast(`อัปเดตผังดาวจรเป็นวันที่ ${isoDate} แล้ว ✨`);
                      }}
                    />
                  </div>
                )}

                {/* =============================================================
                    TAB 3: ทั้งปี (Yearly Fortune Curve + Best/Caution + 12 Months)
                   ============================================================= */}
                {activeTab === 'yearly' && (
                  <div role="tabpanel" className="flex flex-col gap-5">
                    {/* Editorial Header */}
                    <header className="flex flex-wrap items-center gap-3">
                      <span className="butter inline-flex items-center px-3.5 py-1 rounded-[16px] bg-[#ffd65c] border-[2.5px] border-[#4a2c24] shadow-[inset_0_-4px_0_#e0a92a,0_4px_0_#f1d9c4] text-[24px] sm:text-[28px] font-extrabold leading-[1.1] text-[#4a2c24] tabular-nums">
                        {currentTransitYearBE}
                      </span>
                      <h2 className="text-[22px] sm:text-[26px] font-extrabold text-[#4a2c24] leading-[1.25]">
                        จังหวะทั้งปีของ{ownerDisplayName}
                      </h2>
                    </header>

                    {/* 12-Month Fortune Curve Card (.tab-skyb) */}
                    <article className="horo-card">
                      <div className="horo-card-tab tab-skyb">
                        <span>📈 กราฟจังหวะชีวิตทั้ง 12 เดือน</span>
                        <span className="text-[12px] font-bold text-[#4a2c24]">
                          แตะจุดเดือนเพื่ออ่านเจาะลึก
                        </span>
                      </div>
                      <div className="p-4 sm:p-5">
                        <YearlyCurveChart
                          forecasts={chart.monthlyForecasts}
                          activeMonthIndex={selectedMonthIdx}
                          onSelectMonth={(mIdx) => {
                            handleSelectMonth(mIdx);
                            setActiveTab('transit');
                          }}
                        />
                      </div>
                    </article>

                    {/* Two Highlight Callout Cards Side-by-Side */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
                      {/* Peak Month Card (.tab-mint) */}
                      <article
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          handleSelectMonth(bestMonth.monthIndex);
                          setActiveTab('transit');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleSelectMonth(bestMonth.monthIndex);
                            setActiveTab('transit');
                          }
                        }}
                        className="horo-card cursor-pointer hover:-translate-y-0.5 transition-transform flex flex-col h-full"
                      >
                        <div className="horo-card-tab tab-mint">
                          <span>เดือนที่กราฟพุ่งสุด 🌟</span>
                          <span className="text-[12px] font-extrabold underline">ดูเจาะลึก →</span>
                        </div>
                        <div className="p-4 sm:p-5 flex items-center gap-3.5 flex-1">
                          <span className="horo-coin w-14 h-14 bg-[#9fe6cb] text-[20px] shrink-0 shadow-[inset_0_-3px_0_#5fc4a0]">
                            {bestMonth.score}
                          </span>
                          <div className="flex flex-col gap-0.5 min-w-0">
                            <span className="text-[18px] font-extrabold text-[#4a2c24]">
                              {THAI_MONTHS_FULL[bestMonth.monthIndex]}
                            </span>
                            <span className="text-[13px] font-bold text-[#7a5548]">
                              {bestMonth.tagTh} • {FOCUS_LABELS_TH[bestMonth.focus]}
                            </span>
                          </div>
                        </div>
                      </article>

                      {/* Caution Month Card (.tab-pink) */}
                      <article
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          handleSelectMonth(cautionMonth.monthIndex);
                          setActiveTab('transit');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleSelectMonth(cautionMonth.monthIndex);
                            setActiveTab('transit');
                          }
                        }}
                        className="horo-card cursor-pointer hover:-translate-y-0.5 transition-transform flex flex-col h-full"
                      >
                        <div className="horo-card-tab tab-pink">
                          <span>เดือนที่ควรผ่อนจังหวะ ☔</span>
                          <span className="text-[12px] font-extrabold underline">ดูวิธีรับมือ →</span>
                        </div>
                        <div className="p-4 sm:p-5 flex items-center gap-3.5 flex-1">
                          <span className="horo-coin w-14 h-14 bg-[#ffe0ea] text-[20px] shrink-0 shadow-[inset_0_-3px_0_#ff8fb3]">
                            {cautionMonth.score}
                          </span>
                          <div className="flex flex-col gap-0.5 min-w-0">
                            <span className="text-[18px] font-extrabold text-[#4a2c24]">
                              {THAI_MONTHS_FULL[cautionMonth.monthIndex]}
                            </span>
                            <span className="text-[13px] font-bold text-[#7a5548]">
                              {cautionMonth.tagTh} • เน้นรอบคอบไม่เร่งรีบ
                            </span>
                          </div>
                        </div>
                      </article>
                    </div>

                    {/* Compact 12-Month Mini Cards Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
                      {chart.monthlyForecasts.map((m) => {
                        const isSelected = m.monthIndex === selectedMonthIdx;
                        const coinBg = getScoreCoinBg(m.score);
                        return (
                          <article
                            key={m.monthIndex}
                            className={`horo-card p-4 sm:p-5 flex flex-col justify-between gap-3 h-full ${
                              isSelected ? 'ring-4 ring-[#ffd65c]' : ''
                            }`}
                          >
                            <div className="flex flex-col gap-2.5">
                              <header className="flex items-center justify-between gap-2">
                                <div className="flex flex-col">
                                  <span className="text-[17px] font-extrabold text-[#4a2c24]">
                                    {THAI_MONTHS_FULL[m.monthIndex]}
                                  </span>
                                  <span className="text-[12.5px] font-bold text-[#7a5548]">
                                    {m.tagTh} • {FOCUS_LABELS_TH[m.focus]}
                                  </span>
                                </div>

                                <span
                                  className="horo-coin w-12 h-12 text-[17px] shrink-0"
                                  style={{ backgroundColor: coinBg }}
                                >
                                  {m.score}
                                </span>
                              </header>

                              <p className="text-[14.5px] text-[#4a2c24] leading-[1.65]">
                                <RichAstroText text={m.textTh} />
                              </p>
                            </div>

                            <footer className="pt-2.5 border-t-2 horo-dashed flex items-center justify-between gap-2">
                              <span className="text-[12px] font-bold text-[#7a5548]">
                                อาทิตย์จรราศี{THAI_ZODIAC[m.sunTransitRasi].nameTh}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  handleSelectMonth(m.monthIndex);
                                  setActiveTab('transit');
                                }}
                                className="text-[13px] font-extrabold text-[#4a2c24] hover:underline"
                              >
                                ดูดาวจรเดือนนี้ →
                              </button>
                            </footer>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* =============================================================
                    TAB 4: ทีละเดือน (Monthly Mood Diorama & Active Transits)
                   ============================================================= */}
                {activeTab === 'transit' && (
                  <div role="tabpanel" className="flex flex-col gap-5">
                    {/* Prev / Next Month Navigator + Transit Date Picker */}
                    <div className="horo-card p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleStepTransitMonth(-1)}
                          className="horo-pill px-3 hover:bg-[#fff1c2]"
                          aria-label="เดือนก่อนหน้า"
                        >
                          ← เดือนก่อน
                        </button>
                        <span className="px-3 py-1 rounded-full bg-[#ffd65c] border-[2px] border-[#4a2c24] text-[13.5px] font-extrabold text-[#4a2c24] tabular-nums">
                          {THAI_MONTHS_SHORT[selectedMonthIdx]} {currentTransitYearBE}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleStepTransitMonth(1)}
                          className="horo-pill px-3 hover:bg-[#fff1c2]"
                          aria-label="เดือนถัดไป"
                        >
                          เดือนถัดไป →
                        </button>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1 text-[13px] font-extrabold text-[#4a2c24]">
                          <span>วันที่เทียบดวงจร</span>
                          <AstroTerm termKey="transit_stars" variant="icon" />
                        </span>
                        <input
                          type="date"
                          aria-label="วันที่เทียบดวงจร"
                          value={transitDateDraft}
                          onChange={(e) => {
                            const v = e.target.value;
                            setTransitDateDraft(v);
                            if (v) applyDraftToChart({ transitDate: v });
                          }}
                          className="horo-in py-1.5 px-3 text-[13.5px] tabular-nums"
                        />
                      </div>
                    </div>

                    {/* Mood Diorama */}
                    <MascotStage
                      chart={chart}
                      mode="mood"
                      moodScore={chart.transitReading.overallScore}
                      speechTag={chart.transitReading.periodTitleTh}
                      speechLead={chart.transitReading.overallTagTh}
                      speechBody={chart.transitReading.summaryTh}
                      compact
                    />

                    {/* Big 76px Circular .horo-coin Score Badge + Key Transit Chips */}
                    <article className="horo-card p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      <div className="flex items-center gap-3.5 shrink-0">
                        <div
                          className="horo-coin w-[76px] h-[76px] text-[26px] shrink-0 shadow-[0_4px_0_#f1d9c4]"
                          style={{ backgroundColor: transitCoinBg }}
                          aria-label={`คะแนนดวงจร ${chart.transitReading.overallScore} คะแนน`}
                        >
                          {chart.transitReading.overallScore}
                        </div>
                        <div className="flex flex-col sm:hidden">
                          <span className="text-[12.5px] font-extrabold text-[#7a5548]">
                            คะแนนจังหวะเดือนนี้
                          </span>
                          <span className="text-[16px] font-extrabold text-[#4a2c24]">
                            {chart.transitReading.overallTagTh}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2.5 flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[13.5px] font-extrabold text-[#4a2c24]">
                            ตำแหน่งดาวใหญ่ที่กำลังส่งผลกับคุณตอนนี้
                          </span>
                          <AstroTerm termKey="natal_vs_transit" variant="icon" />
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {chart.transitReading.keyTransitChips.map((chip, idx) => {
                            const majorPlanetKey =
                              idx === 0 ? 'planet_5' : idx === 1 ? 'planet_7' : 'planet_8';
                            return (
                              <div
                                key={chip.planetLabel}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border-[2px] border-[#4a2c24] shadow-[0_2px_0_#f1d9c4] text-[13px]"
                              >
                                <AstroTerm termKey={majorPlanetKey} variant="badge">
                                  <strong className="font-extrabold text-[#4a2c24] underline decoration-dotted underline-offset-2">
                                    {chip.planetLabel}
                                  </strong>
                                </AstroTerm>
                                <span className="text-[#7a5548]">→</span>
                                <AstroTerm termKey={chip.effectLabel} variant="inline">
                                  {chip.effectLabel}
                                </AstroTerm>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </article>

                    {/* 4 Transit Life-Area Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
                      {chart.transitReading.cards.map((c, idx) => {
                        const tabColor = CARD_TAB_COLORS[idx % CARD_TAB_COLORS.length];
                        return (
                          <article key={c.id} className="horo-card flex flex-col h-full">
                            <div className={`horo-card-tab ${tabColor}`}>
                              <span>{c.titleTh}</span>
                            </div>
                            <div className="p-5 flex flex-col gap-2.5 flex-1">
                              <span className="inline-flex self-start px-2.5 py-0.5 rounded-full bg-white border-[1.8px] border-[#4a2c24] text-[12px] font-extrabold text-[#7a5548]">
                                {c.subtitleTh}
                              </span>
                              <p className="text-[15px] text-[#4a2c24] leading-[1.7]">
                                <RichAstroText text={c.bodyTh} />
                              </p>
                            </div>
                          </article>
                        );
                      })}
                    </div>

                    {/* Mint .lucky Remedy Card */}
                    <article className="lucky rounded-[26px] bg-[#dcf7ec] border-[2.5px] border-[#4a2c24] shadow-[0_6px_0_#f1d9c4] p-5 flex flex-col gap-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-[16px] font-extrabold text-[#4a2c24] flex items-center gap-1.5">
                          <span>🍀 เคล็ดเสริมดวงประจำวัยและเดือนนี้</span>
                          <AstroTerm termKey="taksa_transit" variant="icon" />
                        </h3>
                        <span className="px-3 py-1 rounded-full bg-white border-[2px] border-[#4a2c24] text-[12.5px] font-extrabold text-[#4a2c24]">
                          {chart.transitReading.luckyDirectionTh}
                        </span>
                      </div>
                      <p className="text-[15px] text-[#4a2c24] leading-[1.7]">
                        <RichAstroText text={chart.transitReading.remedyTextTh} />
                      </p>
                    </article>
                  </div>
                )}

                {/* =============================================================
                    TAB 5: ผังดาว (Detailed Planetary Ephemeris, Houses & Taksa)
                   ============================================================= */}
                {activeTab === 'matrix' && (
                  <div role="tabpanel">
                    <AstrologyMatrixPanel chart={chart} />
                  </div>
                )}

                {/* =============================================================
                    TAB 6: การ์ดแชร์ (Social Share Card Studio)
                   ============================================================= */}
                {activeTab === 'share' && (
                  <div role="tabpanel">
                    <ShareCardStudio chart={chart} onCopyShareLink={handleShareUrl} />
                  </div>
                )}
              </section>
            </div>
          </main>

          {/* Mobile Fixed Bottom .tabs Bar */}
          <nav
            role="tablist"
            aria-label="แถบเมนูดูดวงด้านล่าง"
            className="tabs lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#fff8ee] border-t-[2.5px] border-[#4a2c24] px-1.5 pt-1.5 pb-[max(0.45rem,env(safe-area-inset-bottom))]"
          >
            <div className="max-w-[600px] mx-auto grid grid-cols-7 gap-0.5">
              {NAV_TABS.map((tab) => {
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    aria-selected={isSelected}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-0.5 rounded-[13px] min-w-0 transition-colors ${
                      isSelected
                        ? 'bg-[#ffe0ea] border-[2px] border-[#4a2c24] font-extrabold text-[#4a2c24]'
                        : 'font-bold text-[#7a5548] border-[2px] border-transparent'
                    }`}
                  >
                    <span className="text-[15px] leading-none" aria-hidden="true">
                      {tab.emoji}
                    </span>
                    <span className="text-[10px] sm:text-[11.5px] tracking-[-0.01em] leading-tight whitespace-nowrap">
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      )}

      {/* Saved Horoscopes Book Modal */}
      <HoroscopeBookModal
        isOpen={isBookOpen}
        onClose={() => setIsBookOpen(false)}
        currentChart={chart}
        records={savedRecords}
        onRecordsChange={setSavedRecords}
        onSelectRecord={handleLoadSavedInput}
      />
    </>
  );
}
