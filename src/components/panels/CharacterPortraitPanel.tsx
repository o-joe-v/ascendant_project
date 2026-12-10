'use client';

import React, { useState } from 'react';
import {
  CharacterSection,
  DIGNITY_LABELS,
  HOUSE_META,
  NatalChartResult,
  PLANET_META,
  stripAstroTokens,
  THAI_ZODIAC,
} from '@/lib/astrology';
import { AstroTerm } from '../ui/AstroTerm';
import { RichAstroText } from '../ui/RichAstroText';

export interface CharacterPortraitPanelProps {
  chart: NatalChartResult;
}

const TAB_TONE_CLASS: Record<NonNullable<CharacterSection['tabTone']>, string> = {
  butter: 'tab-butter',
  skyb: 'tab-skyb',
  mint: 'tab-mint',
  pink: 'tab-pink',
};

const FALLBACK_TONES: NonNullable<CharacterSection['tabTone']>[] = [
  'skyb',
  'butter',
  'mint',
  'pink',
];

const CIRCLED_NUMERALS = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧'] as const;

const AI_CHARACTER_ANGLES = [
  'เจาะลึกนิสัยเวลาเครียดและวิธีชาร์จพลังใจให้ตัวเอง',
  'ส่องเคมีความรักและคนแบบไหนที่อยู่ด้วยแล้วสบายใจยาวๆ',
  'สไตล์การทำงานและบทบาทที่ดึงศักยภาพออกมาได้ดีที่สุด',
  'วิธีปลดล็อกความลังเลในใจให้ตัดสินใจได้คมและเบาขึ้น',
] as const;

function sanitizeAiTextForDisplay(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .trim();
}

export function CharacterPortraitPanel({
  chart,
}: CharacterPortraitPanelProps): React.JSX.Element {
  const portrait = chart.characterPortrait;
  const ownerName = chart.input.name?.trim() || '';
  const displaySubject = ownerName || 'คนนี้';

  // One-sentence summary copy feedback state
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Optional AI Deep Character Synthesis states
  const [customFocus, setCustomFocus] = useState('');
  const [customKey, setCustomKey] = useState('');
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiPortrait, setAiPortrait] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const handleCopyOneSentence = async () => {
    if (!portrait?.oneSentenceSummaryTh) return;
    const cleanSummary = stripAstroTokens(portrait.oneSentenceSummaryTh).trim();
    try {
      await navigator.clipboard.writeText(cleanSummary);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      // Fallback for older/restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = cleanSummary;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2200);
    }
  };

  const handleAiCharacterSynthesis = async (overrideFocus?: string) => {
    const activeFocus = (overrideFocus ?? customFocus).trim();
    setAiLoading(true);
    setAiError(null);

    try {
      const ascSignMeta = THAI_ZODIAC[chart.ascendant.rasi];
      const payload = {
        mode: 'character' as const,
        question: activeFocus || undefined,
        apiKey: customKey.trim() || undefined,
        chartSummary: {
          name: ownerName || undefined,
          system: chart.input.system,
          birthDate: chart.input.birthDate,
          birthTime: chart.input.unknownTime ? 'ไม่ทราบเวลาเกิด' : chart.input.birthTime,
          unknownTime: chart.input.unknownTime,
          location: chart.input.locationName,
          ascendant: chart.input.unknownTime
            ? 'ไม่ทราบเวลาเกิด (อ่านจากราศีเกิดและดาวทั้งกระดานเป็นแกนหลัก)'
            : `ราศี${ascSignMeta.nameTh} ${chart.ascendant.degreeInRasi}°${String(
                chart.ascendant.arcMinute
              ).padStart(2, '0')}' (${chart.ascendant.rerk.rerkNameTh}, ดาวตนุลัคน์คือ ${
                ascSignMeta.rulerLabelTh
              })`,
          sunSign: `ราศี${THAI_ZODIAC[chart.sunSignRasi].nameTh}`,
          moonSign: `ราศี${THAI_ZODIAC[chart.moonSignRasi].nameTh}`,
          tanuSet: PLANET_META[chart.tanuSetPlanetId].nameTh,
          dominantPlanet: PLANET_META[chart.dominantPlanetId].nameTh,
          astrologicalDay: chart.taksa.astrologicalDayNameTh,
          ageGoingInto: chart.taksa.ageGoingInto,
          specialYogas: chart.specialYogas.map((y) => y.nameTh),
          planets: chart.planets.map((p) => ({
            planet: `${p.thaiNumeral} ${p.nameTh}`,
            rasi: THAI_ZODIAC[p.rasi].nameTh,
            degree: `${p.degreeInRasi}°${String(p.arcMinute).padStart(2, '0')}'`,
            house: `${p.house} (${p.houseNameTh})`,
            ruledHouses: p.ruledHouses.map(
              (h) => `${h} (${HOUSE_META[h - 1]?.nameTh ?? ''})`
            ),
            dignities: p.dignities.map((d) => DIGNITY_LABELS[d].labelTh),
            motionStatus: p.motionStatus,
            navamsa: THAI_ZODIAC[p.navamsaRasi].nameTh,
            rerk: `${p.rerk.rerkNameTh} บาท ${p.rerk.pada}`,
            taksaBirthRole: p.taksaBirthRole,
          })),
          houses: chart.houses.map((h) => ({
            house: `${h.houseNumber} (${h.nameTh})`,
            rasi: THAI_ZODIAC[h.rasi].nameTh,
            ruler: PLANET_META[h.rulerPlanetId].nameTh,
            rulerInHouse: `${h.rulerInHouse} (${h.rulerInHouseNameTh})`,
            occupyingPlanets: h.occupyingPlanets.map(
              (pid) => `${PLANET_META[pid].thaiNumeral} ${PLANET_META[pid].shortNameTh}`
            ),
          })),
        },
      };

      const res = await fetch('/api/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.needsKey) {
          setShowKeyBox(true);
        }
        throw new Error(data.error || 'ไม่สามารถเชื่อมต่อระบบวิเคราะห์ตัวตน AI ได้');
      }

      setAiPortrait(sanitizeAiTextForDisplay(data.interpretation ?? ''));
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการวิเคราะห์');
    } finally {
      setAiLoading(false);
    }
  };

  if (!portrait) {
    return (
      <div className="horo-card p-6 text-center text-[15px] font-bold text-[#7a5548]">
        กำลังเตรียมข้อมูลอ่านลักษณะนิสัยจากผังดวง...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* =====================================================================
          EDITORIAL HEADER + QUICK JUMP BAR
         ===================================================================== */}
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="butter inline-flex items-center gap-1.5 px-3.5 py-1 rounded-[16px] bg-[#ffd65c] border-[2.5px] border-[#4a2c24] shadow-[inset_0_-3px_0_#e0a92a,0_4px_0_#f1d9c4] text-[15px] sm:text-[16px] font-extrabold text-[#4a2c24]">
            <span aria-hidden="true">🪞</span>
            <span>อ่านคนจากทั้งกระดาน</span>
          </span>
          <h2 className="text-[21px] sm:text-[25px] font-extrabold text-[#4a2c24] leading-[1.25]">
            ลักษณะนิสัยและตัวตนเชิงลึกของ{displaySubject}
          </h2>
        </div>

        <p className="text-[14px] font-bold text-[#7a5548] leading-relaxed">
          เจาะลึกตั้งแต่มุมที่คนภายนอกเห็น เสียงคิดในใจ เคมีคู่ดาว ไปจนถึงสไตล์ความสัมพันธ์และการทำงาน
          (แตะที่คำขีดเส้นประสีชมพูเพื่อเปิดดูคำอธิบายศัพท์โหราศาสตร์ได้ทุกจุด)
        </p>

        {/* Quick Section Jump Chips */}
        <nav
          aria-label="ทางลัดหัวข้ออ่านลักษณะคนนี้"
          className="flex flex-wrap items-center gap-1.5"
        >
          <a
            href="#char-snapshot"
            className="px-3 py-1.5 rounded-full bg-[#fff8ee] hover:bg-[#dff2ff] border-[2px] border-[#4a2c24] shadow-[0_2px_0_#f1d9c4] text-[12.5px] font-extrabold text-[#4a2c24] transition-colors"
          >
            🧭 จุดสำคัญในผัง
          </a>
          <a
            href="#char-overview"
            className="px-3 py-1.5 rounded-full bg-[#fff8ee] hover:bg-[#fff1c2] border-[2px] border-[#4a2c24] shadow-[0_2px_0_#f1d9c4] text-[12.5px] font-extrabold text-[#4a2c24] transition-colors"
          >
            🪞 ภาพรวมตัวตน
          </a>
          <a
            href="#char-deepdive"
            className="px-3 py-1.5 rounded-full bg-[#fff8ee] hover:bg-[#dcf7ec] border-[2px] border-[#4a2c24] shadow-[0_2px_0_#f1d9c4] text-[12.5px] font-extrabold text-[#4a2c24] transition-colors"
          >
            🔍 เจาะลึก {portrait.sections.length} มิติ
          </a>
          <a
            href="#char-blindspots"
            className="px-3 py-1.5 rounded-full bg-[#fff8ee] hover:bg-[#ffe0ea] border-[2px] border-[#4a2c24] shadow-[0_2px_0_#f1d9c4] text-[12.5px] font-extrabold text-[#4a2c24] transition-colors"
          >
            ⚠️ จุดควรระวัง ①–⑥
          </a>
          <a
            href="#char-strengths"
            className="px-3 py-1.5 rounded-full bg-[#fff8ee] hover:bg-[#dcf7ec] border-[2px] border-[#4a2c24] shadow-[0_2px_0_#f1d9c4] text-[12.5px] font-extrabold text-[#4a2c24] transition-colors"
          >
            🌟 จุดแข็ง & สรุป
          </a>
          <a
            href="#char-ai"
            className="px-3 py-1.5 rounded-full bg-[#ffe0ea] hover:bg-[#ff8fb3] border-[2px] border-[#4a2c24] shadow-[0_2px_0_#f1d9c4] text-[12.5px] font-extrabold text-[#4a2c24] transition-colors"
          >
            ✨ AI อ่านเพิ่ม
          </a>
        </nav>
      </header>

      {/* =====================================================================
          CARD 1: จุดสำคัญที่อ่านได้จากผังดวงนี้ (.horo-card + .tab-skyb)
         ===================================================================== */}
      <article id="char-snapshot" className="horo-card scroll-mt-24">
        <div className="horo-card-tab tab-skyb flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="text-[18px]">
              🧭
            </span>
            <h3 className="font-extrabold text-[15.5px] sm:text-[17px] text-[#4a2c24]">
              จุดสำคัญที่อ่านได้จากผังดวงนี้
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="px-2.5 py-0.5 rounded-full bg-[#fff8ee] border-[1.8px] border-[#4a2c24] text-[11.5px] font-extrabold text-[#4a2c24]">
              อ่านเชื่อมทั้งกระดาน
            </span>
            <AstroTerm termKey="samphut" variant="icon" />
          </div>
        </div>

        <div className="p-4 sm:p-6 flex flex-col gap-4">
          {/* Holistic reading explanation banner */}
          <div className="rounded-[20px] bg-[#eef8ff] border-[2px] border-[#4a2c24] p-3.5 sm:p-4 shadow-[0_3px_0_#f1d9c4] flex items-start gap-2.5">
            <span aria-hidden="true" className="text-[18px] shrink-0 mt-0.5">
              🧩
            </span>
            <p className="text-[14px] font-bold text-[#4a2c24] leading-[1.65]">
              เวลาอ่านว่า{displaySubject}เป็นคนยังไง เราจะดู{' '}
              <AstroTerm termKey="ascendant">ลัคนา</AstroTerm>{' '}
              <AstroTerm termKey="planet_1">ดาวอาทิตย์</AstroTerm>{' '}
              <AstroTerm termKey="planet_2">ดาวจันทร์</AstroTerm>{' '}
              และ{' '}
              <AstroTerm termKey="aspects">มุมสัมพันธ์ของดาว</AstroTerm>{' '}
              ประกอบกันทั้งกระดาน ไม่หยิบดาวดวงเดียวมาด่วนสรุปนิสัย
            </p>
          </div>

          {/* Snapshot Bullets List */}
          <ul className="grid grid-cols-1 gap-2.5">
            {portrait.snapshotBulletsTh.map((bullet, idx) => (
              <li
                key={idx}
                className="rounded-[18px] bg-white border-[2px] border-[#4a2c24] px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-[0_3px_0_#f1d9c4] flex items-start gap-3"
              >
                <span
                  aria-hidden="true"
                  className="horo-coin w-6 h-6 bg-[#9cd4f7] text-[12px] shrink-0 mt-0.5"
                >
                  {idx + 1}
                </span>
                <span className="text-[14.5px] font-bold text-[#4a2c24] leading-[1.65]">
                  <RichAstroText text={bullet} />
                </span>
              </li>
            ))}
          </ul>

          {/* Gentle Non-Scientific Disclaimer Pill Box */}
          <div className="rounded-[20px] bg-white/90 border-[2px] border-dashed border-[#4a2c24]/45 px-4 py-3 flex items-start gap-2.5 text-[13px] font-bold text-[#7a5548] leading-relaxed">
            <span aria-hidden="true" className="text-[16px] shrink-0">
              🌿
            </span>
            <span>
              <RichAstroText text={portrait.disclaimerTh} />
            </span>
          </div>
        </div>
      </article>

      {/* =====================================================================
          CARD 2: ภาพรวมก่อนเลย ("คนนี้เป็นคนยังไง?", .horo-card + .tab-butter)
         ===================================================================== */}
      <article id="char-overview" className="horo-card scroll-mt-24">
        <div className="horo-card-tab tab-butter flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="text-[18px]">
              🪞
            </span>
            <h3 className="font-extrabold text-[15.5px] sm:text-[17px] text-[#4a2c24]">
              ภาพรวมก่อนเลย — &ldquo;{displaySubject}เป็นคนยังไง?&rdquo;
            </h3>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-[#fff8ee] border-[1.8px] border-[#4a2c24] text-[11.5px] font-extrabold text-[#4a2c24]">
            บุคลิกนอก vs โลกข้างใน
          </span>
        </div>

        <div className="p-4 sm:p-6 flex flex-col gap-5">
          {/* Prominent .talk-style Executive Contrast Quote Box */}
          <div className="talk mt-2 relative bg-white border-[2.5px] border-[#4a2c24] rounded-[26px] shadow-[0_6px_0_#f1d9c4] p-5 pt-7">
            <div className="butter absolute -top-3.5 left-5 px-3.5 py-1 rounded-full bg-[#ffd65c] border-[2px] border-[#4a2c24] shadow-[inset_0_-2px_0_#e0a92a] text-[12px] font-extrabold text-[#4a2c24]">
              ✨ ภาพแรกที่คนเห็น vs ความจริงข้างใน
            </div>

            <p className="text-[16.5px] sm:text-[19px] font-extrabold text-[#4a2c24] leading-[1.6]">
              &ldquo;<RichAstroText text={portrait.overviewContrastQuoteTh} />&rdquo;
            </p>
          </div>

          {/* 2-Column Checklist of Overview Behavioral Traits */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="text-[16px]">
                📝
              </span>
              <h4 className="text-[14.5px] font-extrabold text-[#4a2c24]">
                ถ้าได้รู้จักกันจริงๆ จะเห็นชัดว่า{displaySubject}ค่อนข้างเป็นคนที่...
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {portrait.overviewTraitsTh.map((trait, idx) => (
                <div
                  key={idx}
                  className="rounded-[18px] bg-white border-[2px] border-[#4a2c24] px-3.5 py-2.5 shadow-[0_3px_0_#f1d9c4] flex items-start gap-2.5"
                >
                  <span
                    aria-hidden="true"
                    className="horo-coin w-6 h-6 bg-[#ffd65c] text-[12px] shrink-0 mt-0.5"
                  >
                    ✓
                  </span>
                  <span className="text-[14px] font-extrabold text-[#4a2c24] leading-[1.55]">
                    <RichAstroText text={trait} />
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Mint/Butter Cluster Highlight Callout Box */}
          <div className="rounded-[24px] bg-[#dcf7ec] border-[2.5px] border-[#4a2c24] shadow-[0_5px_0_#f1d9c4] p-4 sm:p-5 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fff1c2] border-[2px] border-[#4a2c24] text-[12.5px] font-extrabold text-[#4a2c24]">
                <span aria-hidden="true">🎯</span>
                <span>จุดรวมน้ำหนักพลังงานของผังนี้</span>
              </span>
              <AstroTerm termKey="stellium" variant="icon" />
            </div>

            <p className="text-[15px] text-[#4a2c24] leading-[1.75] font-medium">
              <RichAstroText text={portrait.clusterHighlightTh} />
            </p>
          </div>
        </div>
      </article>

      {/* =====================================================================
          NUMBERED DEEP-DIVE CARDS (portrait.sections #1..#12)
         ===================================================================== */}
      <section
        id="char-deepdive"
        aria-label="การอ่านเจาะลึกทีละมิติ"
        className="flex flex-col gap-5 scroll-mt-24"
      >
        {portrait.sections.map((section, secIdx) => {
          const toneKey =
            section.tabTone ?? FALLBACK_TONES[secIdx % FALLBACK_TONES.length];
          const tabClass = TAB_TONE_CLASS[toneKey];

          return (
            <article key={section.number} className="horo-card">
              {/* Section Tab Header */}
              <div className={`horo-card-tab ${tabClass} flex-wrap gap-2`}>
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="horo-coin w-8 h-8 bg-[#fff8ee] text-[14px] shadow-[0_2px_0_rgba(74,44,36,0.16)] shrink-0">
                    {section.number}
                  </span>
                  <h3 className="font-extrabold text-[15.5px] sm:text-[17px] text-[#4a2c24] leading-snug">
                    {section.titleTh}
                  </h3>
                </div>

                {section.badgeTh && (
                  <span className="px-3 py-0.5 rounded-full bg-[#fff8ee] border-[1.8px] border-[#4a2c24] text-[12px] font-extrabold text-[#4a2c24] shrink-0">
                    {section.badgeTh}
                  </span>
                )}
              </div>

              {/* Section Body */}
              <div className="p-4 sm:p-6 flex flex-col gap-4">
                {/* Optional Lead Quote Callout Pill */}
                {section.leadQuoteTh && (
                  <div className="rounded-[20px] bg-[#fff1c2] border-[2px] border-[#4a2c24] shadow-[0_3px_0_#f1d9c4] px-4 py-3 flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="horo-coin w-8 h-8 bg-white text-[15px] shrink-0"
                    >
                      💡
                    </span>
                    <p className="text-[15.5px] sm:text-[17px] font-extrabold text-[#4a2c24] leading-[1.5]">
                      &ldquo;<RichAstroText text={section.leadQuoteTh} />&rdquo;
                    </p>
                  </div>
                )}

                {/* Main Rich Paragraphs */}
                {section.paragraphsTh.length > 0 && (
                  <div className="flex flex-col gap-3">
                    {section.paragraphsTh.map((paragraph, pIdx) => (
                      <p
                        key={pIdx}
                        className="text-[15px] text-[#4a2c24] leading-[1.78]"
                      >
                        <RichAstroText text={paragraph} />
                      </p>
                    ))}
                  </div>
                )}

                {/* Optional Cute Speech-Thought Bubbles (innerVoicesTh) */}
                {section.innerVoicesTh && section.innerVoicesTh.length > 0 && (
                  <div className="rounded-[22px] bg-[#eef8ff] border-[2px] border-[#4a2c24] p-4 shadow-[0_3px_0_#f1d9c4] flex flex-col gap-3">
                    <div className="flex items-center gap-1.5 text-[13.5px] font-extrabold text-[#4a2c24]">
                      <span aria-hidden="true">💭</span>
                      <span>เสียงในหัวที่มักแวบขึ้นมาเงียบๆ...</span>
                    </div>

                    <div
                      className={`grid grid-cols-1 ${
                        section.innerVoicesTh.length > 1 ? 'sm:grid-cols-2' : ''
                      } gap-2.5`}
                    >
                      {section.innerVoicesTh.map((voice, vIdx) => (
                        <div
                          key={vIdx}
                          className="rounded-[18px] rounded-bl-[6px] bg-white border-[2px] border-[#4a2c24] px-3.5 py-2.5 shadow-[0_3px_0_#f1d9c4] flex items-start gap-2"
                        >
                          <span
                            aria-hidden="true"
                            className="text-[14px] shrink-0 mt-0.5"
                          >
                            💬
                          </span>
                          <span className="text-[14px] font-extrabold text-[#4a2c24] leading-[1.55]">
                            &ldquo;<RichAstroText text={voice} />&rdquo;
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Optional A-vs-B Contrast Strip (contrastPair) */}
                {section.contrastPair && (
                  <div className="rounded-[22px] bg-white border-[2.5px] border-[#4a2c24] p-4 shadow-[0_4px_0_#f1d9c4] flex flex-col gap-3">
                    <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-2.5">
                      <div className="rounded-[16px] bg-[#eef8ff] border-[2px] border-[#4a2c24] px-3.5 py-2.5 flex items-start gap-2.5">
                        <span className="horo-coin w-6 h-6 bg-white text-[11.5px] shrink-0 mt-0.5">
                          A
                        </span>
                        <span className="text-[14px] font-extrabold text-[#4a2c24] leading-[1.5]">
                          <RichAstroText text={section.contrastPair.optionATh} />
                        </span>
                      </div>

                      <div className="flex justify-center">
                        <span className="horo-coin w-9 h-9 bg-[#ffd65c] text-[12px] shadow-[inset_0_-2px_0_#e0a92a]">
                          VS
                        </span>
                      </div>

                      <div className="rounded-[16px] bg-[#fff1c2] border-[2px] border-[#4a2c24] px-3.5 py-2.5 flex items-start gap-2.5">
                        <span className="horo-coin w-6 h-6 bg-white text-[11.5px] shrink-0 mt-0.5">
                          B
                        </span>
                        <span className="text-[14px] font-extrabold text-[#4a2c24] leading-[1.5]">
                          <RichAstroText text={section.contrastPair.optionBTh} />
                        </span>
                      </div>
                    </div>

                    <div className="rounded-[16px] bg-[#dcf7ec] border-[2px] border-[#4a2c24] px-3.5 py-2.5 flex items-start gap-2 text-[14px] font-extrabold text-[#4a2c24] leading-[1.55]">
                      <span aria-hidden="true" className="shrink-0">
                        🎯
                      </span>
                      <span>
                        <RichAstroText text={section.contrastPair.verdictTh} />
                      </span>
                    </div>
                  </div>
                )}

                {/* Optional Side-by-Side Mint (ข้อดี) vs Soft Pink (ข้อเสีย) Cards */}
                {section.prosCons && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {/* Pros — Mint */}
                    <div className="rounded-[22px] bg-[#dcf7ec] border-[2px] border-[#4a2c24] p-4 shadow-[0_4px_0_#f1d9c4] flex flex-col gap-2.5">
                      <div className="inline-flex self-start items-center gap-1.5 px-3 py-0.5 rounded-full bg-white border-[1.8px] border-[#4a2c24] text-[12.5px] font-extrabold text-[#4a2c24]">
                        <span aria-hidden="true">🌱</span>
                        <span>ข้อดีและพลังเสริม</span>
                      </div>

                      <ul className="flex flex-col gap-2">
                        {section.prosCons.pros.map((pro, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2 text-[14px] font-bold text-[#4a2c24] leading-[1.55]"
                          >
                            <span
                              aria-hidden="true"
                              className="horo-coin w-5 h-5 bg-white text-[11px] shrink-0 mt-0.5"
                            >
                              ✓
                            </span>
                            <span>
                              <RichAstroText text={pro} />
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Cons — Soft Pink */}
                    <div className="rounded-[22px] bg-[#ffe0ea] border-[2px] border-[#4a2c24] p-4 shadow-[0_4px_0_#f1d9c4] flex flex-col gap-2.5">
                      <div className="inline-flex self-start items-center gap-1.5 px-3 py-0.5 rounded-full bg-white border-[1.8px] border-[#4a2c24] text-[12.5px] font-extrabold text-[#4a2c24]">
                        <span aria-hidden="true">🌷</span>
                        <span>ข้อเสียหรือจุดที่ทำให้เหนื่อยเอง</span>
                      </div>

                      <ul className="flex flex-col gap-2">
                        {section.prosCons.cons.map((con, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2 text-[14px] font-bold text-[#4a2c24] leading-[1.55]"
                          >
                            <span
                              aria-hidden="true"
                              className="horo-coin w-5 h-5 bg-white text-[11px] shrink-0 mt-0.5"
                            >
                              !
                            </span>
                            <span>
                              <RichAstroText text={con} />
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {/* Optional Pill-Arrow Flow (loopStepsTh) */}
                {section.loopStepsTh && section.loopStepsTh.length > 0 && (
                  <div className="rounded-[22px] bg-white border-[2px] border-dashed border-[#4a2c24]/60 p-4 flex flex-col gap-3">
                    <div className="flex items-center gap-1.5 text-[13.5px] font-extrabold text-[#7a5548]">
                      <span aria-hidden="true">🔄</span>
                      <span>ลูปจังหวะในใจที่มักวนเกิดขึ้นซ้ำๆ:</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {section.loopStepsTh.map((step, sIdx) => {
                        const isLast = sIdx === section.loopStepsTh!.length - 1;
                        return (
                          <React.Fragment key={sIdx}>
                            <span
                              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border-[2px] border-[#4a2c24] shadow-[0_3px_0_#f1d9c4] text-[13.5px] font-extrabold text-[#4a2c24] ${
                                isLast ? 'bg-[#ffd65c]' : 'bg-[#fff8ee]'
                              }`}
                            >
                              <span className="horo-coin w-5 h-5 bg-white text-[11px] shrink-0">
                                {sIdx + 1}
                              </span>
                              <span>
                                <RichAstroText text={step} />
                              </span>
                            </span>
                            {!isLast && (
                              <span
                                aria-hidden="true"
                                className="text-[16px] font-extrabold text-[#7a5548] select-none px-0.5"
                              >
                                →
                              </span>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Optional Crisp Bullet Chips (bulletsTh) */}
                {section.bulletsTh && section.bulletsTh.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {section.bulletsTh.map((item, bIdx) => (
                      <div
                        key={bIdx}
                        className="rounded-[16px] bg-white border-[2px] border-[#4a2c24] px-3.5 py-2.5 shadow-[0_3px_0_#f1d9c4] flex items-start gap-2.5 text-[14px] font-bold text-[#4a2c24] leading-[1.55]"
                      >
                        <span
                          aria-hidden="true"
                          className="text-[#e2668f] font-extrabold shrink-0 mt-0.5"
                        >
                          ✦
                        </span>
                        <span>
                          <RichAstroText text={item} />
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </section>

      {/* =====================================================================
          CARD 13: จุดอ่อนที่ควรระวัง (①–⑥, .horo-card + .tab-pink)
         ===================================================================== */}
      <article id="char-blindspots" className="horo-card scroll-mt-24">
        <div className="horo-card-tab tab-pink flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="text-[18px]">
              ⚠️
            </span>
            <h3 className="font-extrabold text-[15.5px] sm:text-[17px] text-[#4a2c24]">
              จุดอ่อนและกับดักใจที่ควรระวัง (①–⑥)
            </h3>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-[#fff8ee] border-[1.8px] border-[#4a2c24] text-[11.5px] font-extrabold text-[#4a2c24]">
            รู้ทันไว้ไม่ให้ตัวเองล้า
          </span>
        </div>

        <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {portrait.blindSpots.map((spot, idx) => {
            const symbol = CIRCLED_NUMERALS[idx] ?? String(idx + 1);
            return (
              <div
                key={idx}
                className="rounded-[22px] bg-white border-[2px] border-[#4a2c24] p-4 shadow-[0_4px_0_#f1d9c4] flex items-start gap-3"
              >
                <span
                  aria-hidden="true"
                  className="horo-coin w-9 h-9 bg-[#ffe0ea] text-[16px] shrink-0 mt-0.5"
                >
                  {symbol}
                </span>
                <div className="flex flex-col gap-1 min-w-0">
                  <h4 className="text-[15px] font-extrabold text-[#4a2c24] leading-snug">
                    {spot.titleTh}
                  </h4>
                  <p className="text-[14px] text-[#7a5548] leading-[1.65] font-medium">
                    <RichAstroText text={spot.detailTh} />
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </article>

      {/* =====================================================================
          CARD 14: จุดแข็งที่ชัดมาก 6 คำ & การเติบโต (.horo-card + .tab-mint)
         ===================================================================== */}
      <article id="char-strengths" className="horo-card scroll-mt-24">
        <div className="horo-card-tab tab-mint flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="text-[18px]">
              🌟
            </span>
            <h3 className="font-extrabold text-[15.5px] sm:text-[17px] text-[#4a2c24]">
              จุดแข็งที่ชัดมาก 6 คำ &amp; ทิศทางการเติบโต
            </h3>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-[#fff8ee] border-[1.8px] border-[#4a2c24] text-[11.5px] font-extrabold text-[#4a2c24]">
            ต้นทุนธรรมชาติประจำตัว
          </span>
        </div>

        <div className="p-4 sm:p-6 flex flex-col gap-4">
          {/* 6 Bold #fff1c2 Butter Sticker Pills */}
          <div className="flex flex-wrap gap-2.5">
            {portrait.strengthKeywordsTh.map((kw, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#fff1c2] border-[2.5px] border-[#4a2c24] shadow-[0_4px_0_#f1d9c4] text-[14.5px] sm:text-[15px] font-extrabold text-[#4a2c24]"
              >
                <span aria-hidden="true" className="text-[#e0a92a]">
                  ✦
                </span>
                <span>{kw}</span>
              </span>
            ))}
          </div>

          {/* Growth Insight Callout */}
          <div className="rounded-[22px] bg-white border-[2.5px] border-[#4a2c24] p-4 sm:p-5 shadow-[0_4px_0_#f1d9c4] flex flex-col gap-2">
            <div className="flex items-center gap-1.5 text-[14px] font-extrabold text-[#4a2c24]">
              <span aria-hidden="true">🌱</span>
              <span>จุดปลดล็อกที่จะทำให้เติบโตอย่างสบายใจขึ้น</span>
            </div>
            <p className="text-[15px] text-[#4a2c24] leading-[1.75]">
              <RichAstroText text={portrait.growthAdviceTh} />
            </p>
          </div>
        </div>
      </article>

      {/* =====================================================================
          CLOSING SUMMARY CARD: ถ้าจะอ่านคนนี้แบบ "ประโยคเดียว"
         ===================================================================== */}
      <article className="horo-card">
        <div className="horo-card-tab tab-butter flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="text-[18px]">
              💌
            </span>
            <h3 className="font-extrabold text-[15.5px] sm:text-[17px] text-[#4a2c24]">
              ถ้าจะอ่าน{displaySubject}แบบ &ldquo;ประโยคเดียว&rdquo;
            </h3>
          </div>

          <button
            type="button"
            onClick={handleCopyOneSentence}
            className="px-3.5 py-1 rounded-full bg-[#fff8ee] hover:bg-white border-[2px] border-[#4a2c24] shadow-[0_2px_0_rgba(74,44,36,0.16)] active:translate-y-[1px] text-[12.5px] font-extrabold text-[#4a2c24] transition-all"
          >
            {copiedSummary ? 'คัดลอกเรียบร้อยแล้ว ✨' : 'คัดลอกสรุปประโยคเดียว 📋'}
          </button>
        </div>

        <div className="p-5 sm:p-6 bg-[#fff8ee] flex flex-col gap-4">
          <div className="rounded-[24px] bg-white border-[2.5px] border-[#4a2c24] shadow-[0_5px_0_#f1d9c4] p-5 sm:p-6">
            <p className="text-[17px] sm:text-[20px] font-extrabold text-[#4a2c24] leading-[1.65]">
              &ldquo;<RichAstroText text={portrait.oneSentenceSummaryTh} />&rdquo;
            </p>
          </div>
        </div>
      </article>

      {/* =====================================================================
          OPTIONAL AI DEEP CHARACTER SYNTHESIS CARD AT BOTTOM
         ===================================================================== */}
      <article id="char-ai" className="horo-card scroll-mt-24">
        <header className="horo-card-tab tab-pink flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="text-[19px]">
              ✨
            </span>
            <h3 className="font-extrabold text-[15.5px] sm:text-[17px] text-[#4a2c24]">
              อยากให้ AI นักอ่านคนช่วยเจาะลึกผังนี้เพิ่มไหม?
            </h3>
          </div>

          <button
            type="button"
            onClick={() => setShowKeyBox((v) => !v)}
            className="px-3 py-1 rounded-full bg-[#fff8ee] hover:bg-[#fff1c2] border-[2px] border-[#4a2c24] shadow-[0_2px_0_rgba(74,44,36,0.14)] text-[12px] font-extrabold text-[#4a2c24] transition-colors"
          >
            🔑 ใส่ Gemini Key เอง
          </button>
        </header>

        <div className="p-4 sm:p-6 flex flex-col gap-4 bg-[#fff8ee]">
          <p className="text-[14px] font-bold text-[#7a5548] leading-relaxed">
            กดปุ่มด้านล่างเพื่อให้ AI นักอ่านคนช่วยเชื่อมตำแหน่งดาว เรือนภพทั้ง 12 และเคมีคู่ดาวของ
            {displaySubject} ออกมาเป็นบทวิเคราะห์ตัวตนฉบับเต็ม หรือเลือกมุมที่อยากเจาะลึกเป็นพิเศษก็ได้เลย!
          </p>

          {/* Optional Focus Pills */}
          <div className="flex flex-col gap-2">
            <span className="text-[12.5px] font-extrabold text-[#4a2c24]">
              🎯 เลือกมุมที่อยากให้เน้นพิเศษ (หรือเว้นว่างเพื่ออ่านครบ 14 มิติ):
            </span>
            <div className="flex flex-wrap gap-2">
              {AI_CHARACTER_ANGLES.map((angle) => {
                const isSelected = customFocus === angle;
                return (
                  <button
                    key={angle}
                    type="button"
                    onClick={() =>
                      setCustomFocus((prev) => (prev === angle ? '' : angle))
                    }
                    className={`text-left px-3.5 py-2 rounded-[18px] border-[2px] border-[#4a2c24] text-[13px] font-extrabold transition-all active:translate-y-[2px] ${
                      isSelected
                        ? 'bg-[#ffd65c] text-[#4a2c24] shadow-[inset_0_-3px_0_#e0a92a,0_3px_0_#f1d9c4]'
                        : 'bg-white hover:bg-[#fff1c2] text-[#4a2c24] shadow-[0_3px_0_#f1d9c4]'
                    }`}
                  >
                    {angle}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Session Gemini Key Input */}
          {showKeyBox && (
            <div className="rounded-[20px] bg-white p-4 border-[2px] border-[#4a2c24] shadow-[0_4px_0_#f1d9c4] flex flex-col gap-2">
              <label className="text-[13px] font-extrabold text-[#4a2c24]">
                🔑 Gemini API Key (ใช้เฉพาะเซสชันนี้บนเบราว์เซอร์ของคุณ หากเซิร์ฟเวอร์ยังไม่ได้ตั้งค่า
                GEMINI_API_KEY)
              </label>
              <input
                type="password"
                value={customKey}
                onChange={(e) => setCustomKey(e.target.value)}
                placeholder="AIza..."
                className="horo-in w-full text-[14px]"
              />
            </div>
          )}

          {/* Optional Focus Input + CTA Button */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={customFocus}
              onChange={(e) => setCustomFocus(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !aiLoading) {
                  e.preventDefault();
                  handleAiCharacterSynthesis();
                }
              }}
              placeholder="พิมพ์มุมนิสัยที่อยากถามเพิ่ม หรือเว้นว่างเพื่อให้อ่านภาพรวมตัวตน..."
              className="horo-in flex-1 text-[14.5px]"
            />
            <button
              type="button"
              onClick={() => handleAiCharacterSynthesis()}
              disabled={aiLoading}
              className="horo-btn-pink px-6 py-3 text-[15px] inline-flex items-center justify-center gap-2 disabled:opacity-60 shrink-0"
            >
              <span aria-hidden="true">{aiLoading ? '⏳' : '🪞'}</span>
              <span>
                {aiLoading
                  ? 'AI กำลังอ่านผังตัวตนทั้งกระดาน...'
                  : 'ให้ AI เจาะลึกลักษณะคนนี้'}
              </span>
            </button>
          </div>

          {/* Friendly Error Callout */}
          {aiError && (
            <div className="rounded-[20px] bg-[#ffe0ea] border-[2px] border-[#4a2c24] shadow-[0_4px_0_#f1d9c4] px-4 py-3 text-[14px] font-bold text-[#a3214f] flex items-start gap-2">
              <span aria-hidden="true">🌷</span>
              <span>{aiError}</span>
            </div>
          )}

          {/* Rendered Full AI Character Portrait via <RichAstroText> */}
          {aiPortrait && (
            <div className="talk mt-3 relative bg-white border-[2.5px] border-[#4a2c24] rounded-[26px] shadow-[0_6px_0_#f1d9c4] p-5 pt-7">
              <div className="butter absolute -top-3.5 left-5 px-3.5 py-1 rounded-full bg-[#ffd65c] border-[2px] border-[#4a2c24] shadow-[inset_0_-2px_0_#e0a92a] text-[12.5px] font-extrabold text-[#4a2c24]">
                สมุดอ่านตัวตนเชิงลึกของ{displaySubject} 🪞
              </div>

              <div className="text-[15px] text-[#4a2c24] leading-[1.8] whitespace-pre-line font-normal">
                <RichAstroText text={aiPortrait} />
              </div>

              <div className="mt-4 pt-3 border-t-[2px] border-dashed border-[#f1d9c4] text-[12.5px] font-bold text-[#7a5548] flex items-center gap-1.5">
                <span aria-hidden="true">💡</span>
                <span>
                  แตะที่คำขีดเส้นประสีชมพูในบทวิเคราะห์ เพื่อเปิดดูความหมายของดาวและเรือนภพได้ทันที
                </span>
              </div>
            </div>
          )}
        </div>
      </article>
    </div>
  );
}
