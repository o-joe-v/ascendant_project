'use client';

import React from 'react';
import {
  DIGNITY_LABELS,
  DignityType,
  PlanetPosition,
  THAI_ZODIAC,
} from '@/lib/astrology';
import { AstroTerm } from '@/components/ui/AstroTerm';

export interface PlanetInspectorCardProps {
  planet: PlanetPosition | null;
  onClose: () => void;
  emptyHint?: string;
}

function getDignityPillStyle(d: DignityType): string {
  if (d === 'kaset' || d === 'maha_uch' || d === 'warakotama') {
    return 'bg-[#dcf7ec] border-[#5fc4a0] text-[#4a2c24]';
  }
  if (d === 'racha_chok' || d === 'maha_jak' || d === 'chul_jak' || d === 'thewi_chok') {
    return 'bg-[#fff1c2] border-[#e0a92a] text-[#4a2c24]';
  }
  return 'bg-[#ffe0ea] border-[#ff8fb3] text-[#4a2c24]';
}

export function PlanetInspectorCard({
  planet,
  onClose,
  emptyHint = 'แตะที่ตัวเลขดาวบนผังดวงเพื่อดูความหมาย องศา มาตรฐานดาว และฤกษ์แบบเข้าใจง่าย ✨',
}: PlanetInspectorCardProps): React.JSX.Element {
  if (!planet) {
    return (
      <p
        data-export-hide="true"
        className="w-full rounded-[20px] bg-[#fff8ee] border-[2px] border-dashed border-[#f1d9c4] px-3.5 py-2.5 text-[13px] font-bold text-[#7a5548] text-center leading-relaxed"
      >
        {emptyHint}
      </p>
    );
  }

  const planetTermKey = planet.id === 'L' ? 'ascendant' : `planet_${planet.id}`;
  const rasiNameTh = THAI_ZODIAC[planet.rasi].nameTh;
  const navamsaNameTh = THAI_ZODIAC[planet.navamsaRasi].nameTh;
  const showRetrograde =
    planet.isRetrograde && planet.id !== '8' && planet.id !== '9' && planet.id !== 'L';
  const showStationary =
    !showRetrograde && planet.motionStatus === 'stationary' && planet.id !== 'L';
  const showFast = !showRetrograde && planet.motionStatus === 'fast' && planet.id !== 'L';

  return (
    <div className="talk w-full relative mt-2 rounded-[24px] bg-[#fff8ee] border-[2.5px] border-[#4a2c24] shadow-[0_5px_0_#f1d9c4] p-4 pt-5 flex flex-col gap-2 text-left">
      {/* Top Butter Sticker Tag */}
      <div className="butter absolute -top-3.5 left-4 px-3 py-0.5 rounded-full bg-[#ffd65c] border-[2px] border-[#4a2c24] shadow-[inset_0_-2px_0_#e0a92a] text-[12px] font-extrabold text-[#4a2c24]">
        ส่องดาวในผังดวง ✨
      </div>

      {/* Header Row: Planet Name + Rasi + Degree + Motion + Close */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-[15px] font-extrabold text-[#4a2c24] leading-snug">
          <span
            className={`inline-flex items-center justify-center w-7 h-7 rounded-full border-[2px] border-[#4a2c24] text-[14px] font-extrabold ${
              planet.id === 'L' ? 'bg-[#ffe0ea] text-[#e2668f]' : 'bg-[#fff1c2] text-[#4a2c24]'
            }`}
          >
            {planet.thaiNumeral}
          </span>

          <AstroTerm
            termKey={planetTermKey}
            variant="inline"
            personalNote={`ในดวงนี้: ${planet.nameTh} (${planet.thaiNumeral}) สถิตราศี${rasiNameTh} ${planet.degreeInRasi}° ${String(planet.arcMinute).padStart(2, '0')}'`}
          >
            {planet.nameTh}
          </AstroTerm>

          <span className="text-[#7a5548] font-bold">• ราศี{rasiNameTh}</span>

          <span className="px-2 py-0.5 rounded-full bg-[#ffffff] border-[1.8px] border-[#4a2c24] text-[12.5px] font-extrabold tabular-nums text-[#4a2c24]">
            {planet.degreeInRasi}° {String(planet.arcMinute).padStart(2, '0')}&apos;
          </span>

          {showRetrograde && (
            <AstroTerm
              termKey="motion_retrograde"
              variant="badge"
              personalNote={`${planet.nameTh}กำลังเดินถอยหลังมุมมองจากโลก (พักร)`}
            >
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#ffe0ea] border-[1.8px] border-[#ff8fb3] text-[12px] font-extrabold text-[#a3214f]">
                พักร
              </span>
            </AstroTerm>
          )}

          {showStationary && (
            <AstroTerm
              termKey="motion_stationary"
              variant="badge"
              personalNote={`${planet.nameTh}กำลังโคจรช้าหรือหยุดนิ่งชั่วคราว (มนท์)`}
            >
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#fff1c2] border-[1.8px] border-[#e0a92a] text-[12px] font-extrabold text-[#4a2c24]">
                มนท์
              </span>
            </AstroTerm>
          )}

          {showFast && (
            <AstroTerm
              termKey="motion_fast"
              variant="badge"
              personalNote={`${planet.nameTh}กำลังโคจรเร็วกว่าปกติ (เสริด)`}
            >
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#dcf7ec] border-[1.8px] border-[#5fc4a0] text-[12px] font-extrabold text-[#4a2c24]">
                เสริด
              </span>
            </AstroTerm>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          data-export-hide="true"
          className="shrink-0 px-2.5 py-0.5 rounded-full bg-[#ffffff] hover:bg-[#ffe0ea] border-[1.8px] border-[#4a2c24] text-[12px] font-extrabold text-[#4a2c24] transition-colors"
        >
          ปิด
        </button>
      </div>

      {/* Details Row: House • Navamsa • Rerk & Pada */}
      <div className="text-[13.5px] font-bold text-[#7a5548] leading-relaxed border-t-[2px] border-dashed border-[#f1d9c4] pt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1">
        <span>สถิต</span>
        <AstroTerm
          termKey={`house_${planet.house}`}
          variant="inline"
          personalNote={`${planet.nameTh}สถิตในภพ${planet.houseNameTh} (เรือนที่ ${planet.house})`}
        >
          ภพ{planet.houseNameTh}
        </AstroTerm>
        <span className="text-[#4a2c24]/40">•</span>
        <AstroTerm
          termKey="navamsa"
          variant="inline"
          personalNote={`${planet.nameTh}เสวยนวางศ์ราศี${navamsaNameTh}`}
        >
          นวางศ์{navamsaNameTh}
        </AstroTerm>
        <span className="text-[#4a2c24]/40">•</span>
        <AstroTerm
          termKey={`rerk_${planet.rerk.rerkIndex}`}
          variant="inline"
          personalNote={`${planet.nameTh}เกาะ${planet.rerk.rerkNameTh} (${planet.rerk.rerkMeaningTh})`}
        >
          {planet.rerk.rerkNameTh}
        </AstroTerm>
        <span>
          ({planet.rerk.nakshatraNameTh}{' '}
          <AstroTerm
            termKey="pada_rerk"
            variant="inline"
            personalNote={`อยู่ในบาทฤกษ์ที่ ${planet.rerk.pada} จาก 4 บาทฤกษ์`}
          >
            บาท {planet.rerk.pada}
          </AstroTerm>
          )
        </span>
        {planet.rerk.isGandanta && (
          <AstroTerm
            termKey="gandanta"
            variant="badge"
            personalNote={`${planet.nameTh}อยู่ใกล้จุดรอยต่อธาตุน้ำ-ไฟ (คัณฑันตะ)`}
          >
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#ffe0ea] border-[1.8px] border-[#ff8fb3] text-[11.5px] font-extrabold text-[#a3214f]">
              คัณฑันตะ
            </span>
          </AstroTerm>
        )}
      </div>

      {/* Dignity Badges */}
      {planet.dignities.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {planet.dignities.map((d) => (
            <AstroTerm
              key={d}
              termKey={`dignity_${d}`}
              variant="badge"
              personalNote={`ในดวงนี้: ${planet.nameTh} (${planet.thaiNumeral}) ได้มาตรฐาน${DIGNITY_LABELS[d].labelTh}ในราศี${rasiNameTh}`}
            >
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full border-[2px] text-[12px] font-extrabold shadow-[0_2px_0_rgba(74,44,36,0.1)] ${getDignityPillStyle(
                  d
                )}`}
              >
                ★ {DIGNITY_LABELS[d].labelTh}
              </span>
            </AstroTerm>
          ))}
        </div>
      )}
    </div>
  );
}
