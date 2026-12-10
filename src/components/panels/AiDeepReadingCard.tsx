'use client';

import React, { useState } from 'react';
import { DIGNITY_LABELS, NatalChartResult, PLANET_META, THAI_ZODIAC } from '@/lib/astrology';
import { AstroTerm } from '../ui/AstroTerm';
import { RichAstroText } from '../ui/RichAstroText';

interface AiDeepReadingCardProps {
  chart: NatalChartResult;
}

const STARTER_QUESTIONS = [
  'ปีนี้ย้ายงานหรือเริ่มโปรเจกต์ใหม่ดีไหม?',
  'จังหวะการเงินและโชคลาภช่วงนี้เป็นยังไง?',
  'ความรักและคนคุยช่วงนี้ควรโฟกัสอะไร?',
  'จุดแข็งในดวงที่ควรเอามาปั้นตัวเองคืออะไร?',
] as const;

export function AiDeepReadingCard({ chart }: AiDeepReadingCardProps) {
  const [question, setQuestion] = useState('');
  const [customApiKey, setCustomApiKey] = useState('');
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [loading, setLoading] = useState(false);
  const [reading, setReading] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAnalyze = async (overrideQuestion?: string) => {
    const activeQuestion = (overrideQuestion ?? question).trim();
    setLoading(true);
    setErrorMsg(null);
    try {
      const payload = {
        question: activeQuestion || undefined,
        apiKey: customApiKey.trim() || undefined,
        chartSummary: {
          name: chart.input.name?.trim() || undefined,
          system: chart.input.system,
          birthDate: chart.input.birthDate,
          birthTime: chart.input.unknownTime ? 'ไม่ทราบเวลาเกิด' : chart.input.birthTime,
          location: chart.input.locationName,
          ascendant: chart.input.unknownTime
            ? 'ไม่ทราบเวลาเกิด'
            : `ราศี${THAI_ZODIAC[chart.ascendant.rasi].nameTh} ${chart.ascendant.degreeInRasi}°${chart.ascendant.arcMinute}' (${chart.ascendant.rerk.rerkNameTh})`,
          sunSign: `ราศี${THAI_ZODIAC[chart.sunSignRasi].nameTh}`,
          tanuSet: PLANET_META[chart.tanuSetPlanetId].nameTh,
          astrologicalDay: chart.taksa.astrologicalDayNameTh,
          ageGoingInto: chart.taksa.ageGoingInto,
          planets: chart.planets.map((p) => ({
            planet: `${p.thaiNumeral} ${p.nameTh}`,
            rasi: THAI_ZODIAC[p.rasi].nameTh,
            degree: `${p.degreeInRasi}°${p.arcMinute}'`,
            house: p.houseNameTh,
            dignities: p.dignities.map((d) => DIGNITY_LABELS[d].labelTh),
            navamsa: THAI_ZODIAC[p.navamsaRasi].nameTh,
            rerk: `${p.rerk.rerkNameTh} บาท ${p.rerk.pada}`,
          })),
          transits: chart.transitPlanets.slice(0, 8).map((p) => ({
            planet: `${p.thaiNumeral} ${p.nameTh}จร`,
            rasi: THAI_ZODIAC[p.rasi].nameTh,
            house: p.houseNameTh,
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
        throw new Error(data.error || 'ไม่สามารถเชื่อมต่อระบบวิเคราะห์ AI ได้');
      }
      setReading(data.interpretation);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการวิเคราะห์');
    } finally {
      setLoading(false);
    }
  };

  const displayName = chart.input.name?.trim() || 'คุณ';

  return (
    <article className="horo-card">
      <header className="horo-card-tab tab-pink flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="text-[19px]" aria-hidden="true">
            🔮
          </span>
          <h3 className="font-extrabold text-[16px] sm:text-[17px] text-[#4a2c24]">
            แม่หมอ AI คู่ใจ ✨
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setShowKeyBox((v) => !v)}
          className="px-3 py-1 rounded-full bg-[#fff8ee] hover:bg-[#fff1c2] border-[2px] border-[#4a2c24] shadow-[0_2px_0_rgba(74,44,36,0.14)] text-[12px] font-extrabold text-[#4a2c24] transition-colors"
        >
          🔑 ตั้งค่า Gemini Key
        </button>
      </header>

      <div className="p-5 sm:p-6 flex flex-col gap-4 bg-[#fff8ee]">
        <p className="text-[14px] font-bold text-[#7a5548] leading-relaxed">
          อยากชวนแม่หมอคุยเจาะลึกเรื่องไหนของ{displayName} เลือกหัวข้อด้านล่างหรือพิมพ์ถามได้เลย ระบบจะส่งข้อมูล{' '}
          <AstroTerm termKey="samphut">สมผุสดาว</AstroTerm>{' '}
          <AstroTerm termKey="house_lord">เจ้าเรือนภพ</AstroTerm> และ{' '}
          <AstroTerm termKey="transit_stars">ดาวจร</AstroTerm>{' '}
          ไปแปลเป็นคำแนะนำเข้าใจง่ายให้ทันที!
        </p>

        {/* 4 Tappable Starter Question Pills */}
        <div className="flex flex-col gap-2">
          <span className="text-[12.5px] font-extrabold text-[#4a2c24]">
            💬 คำถามยอดฮิต (แตะเลือกได้เลย):
          </span>
          <div className="flex flex-wrap gap-2">
            {STARTER_QUESTIONS.map((q) => {
              const isSelected = question === q;
              return (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQuestion(q)}
                  className={`text-left px-3.5 py-2 rounded-[18px] border-[2px] border-[#4a2c24] text-[13px] font-extrabold transition-all active:translate-y-[2px] ${
                    isSelected
                      ? 'bg-[#ffd65c] text-[#4a2c24] shadow-[inset_0_-3px_0_#e0a92a,0_3px_0_#f1d9c4]'
                      : 'bg-white hover:bg-[#fff1c2] text-[#4a2c24] shadow-[0_3px_0_#f1d9c4]'
                  }`}
                >
                  {q}
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Session Gemini Key Input */}
        {showKeyBox && (
          <div className="rounded-[20px] bg-white p-4 border-[2px] border-[#4a2c24] shadow-[0_4px_0_#f1d9c4] flex flex-col gap-2">
            <label className="text-[13px] font-extrabold text-[#4a2c24]">
              🔑 Gemini API Key (ใช้เฉพาะเซสชันนี้บนเบราว์เซอร์ของคุณ หากเซิร์ฟเวอร์ยังไม่ได้ตั้งค่า `GEMINI_API_KEY`)
            </label>
            <input
              type="password"
              value={customApiKey}
              onChange={(e) => setCustomApiKey(e.target.value)}
              placeholder="AIza..."
              className="horo-in w-full text-[14px]"
            />
          </div>
        )}

        {/* Question Input + Submit Button */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !loading) {
                e.preventDefault();
                handleAnalyze();
              }
            }}
            placeholder="พิมพ์เรื่องที่อยากปรึกษาเพิ่มเติม หรือเว้นว่างเพื่อให้อ่านภาพรวม..."
            className="horo-in flex-1 text-[14.5px]"
          />
          <button
            type="button"
            onClick={() => handleAnalyze()}
            disabled={loading}
            className="horo-btn-pink px-6 py-3 text-[15px] inline-flex items-center justify-center gap-2 disabled:opacity-60 shrink-0"
          >
            <span aria-hidden="true">{loading ? '⏳' : '✨'}</span>
            <span>{loading ? 'แม่หมอกำลังเปิดผังดาว...' : 'ให้แม่หมอช่วยอ่านดวง'}</span>
          </button>
        </div>

        {/* Friendly Error Callout */}
        {errorMsg && (
          <div className="rounded-[20px] bg-[#ffe0ea] border-[2px] border-[#4a2c24] shadow-[0_4px_0_#f1d9c4] px-4 py-3 text-[14px] font-bold text-[#a3214f] flex items-start gap-2">
            <span aria-hidden="true">🌷</span>
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Warm .talk Speech Bubble Response with Interactive <RichAstroText> */}
        {reading && (
          <div className="talk mt-3 relative bg-white border-[2.5px] border-[#4a2c24] rounded-[26px] shadow-[0_6px_0_#f1d9c4] p-5 pt-7">
            <div className="butter absolute -top-3.5 left-5 px-3.5 py-1 rounded-full bg-[#ffd65c] border-[2px] border-[#4a2c24] shadow-[inset_0_-2px_0_#e0a92a] text-[12.5px] font-extrabold text-[#4a2c24]">
              จดหมายจากแม่หมอถึง{displayName} 💌
            </div>

            <div className="text-[15px] text-[#4a2c24] leading-[1.75] whitespace-pre-line font-normal">
              <RichAstroText text={reading} />
            </div>

            <div className="mt-4 pt-3 border-t-[2px] border-dashed border-[#f1d9c4] text-[12.5px] font-bold text-[#7a5548] flex items-center gap-1.5">
              <span aria-hidden="true">💡</span>
              <span>แตะที่คำขีดเส้นประสีชมพูในคำทำนาย เพื่อเปิดดูความหมายของดาวและเรือนภพได้ทันที</span>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
