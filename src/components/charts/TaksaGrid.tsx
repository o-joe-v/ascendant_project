'use client';

import React, { useState } from 'react';
import { TaksaEntry, TaksaSummary } from '@/lib/astrology';
import { AstroTerm } from '@/components/ui/AstroTerm';

export interface TaksaGridProps {
  taksa: TaksaSummary;
}

// ตำแหน่งอัฐเคราะห์บนตารางทักษา 3x3:
// แถวบน:   ๑ (อีสาน) | ๒ (บูรพา) | ๓ (อาคเนย์)
// แถวกลาง: ๖ (อุดร)  | [เกตุ ๙]  | ๔ (ทักษิณ)
// แถวล่าง:  ๘ (พายัพ) | ๕ (ประจิม)| ๗ (หรดี)
const CELL_ORDER: (string | 'CENTER')[] = ['1', '2', '3', '6', 'CENTER', '4', '8', '5', '7'];

export function TaksaGrid({ taksa }: TaksaGridProps) {
  const [mode, setMode] = useState<'birth' | 'transit'>('birth');
  const activeEntries = mode === 'birth' ? taksa.birthTaksa : taksa.transitTaksa;

  const findByPlanet = (pid: string): TaksaEntry | undefined =>
    activeEntries.find((e) => e.planetId === pid);

  return (
    <div className="horo-card bg-[#fff8ee] border-[2.5px] border-[#4a2c24] rounded-[28px] shadow-[0_6px_0_#f1d9c4] overflow-hidden flex flex-col">
      {/* .butter Header Bar */}
      <div className="horo-card-tab tab-butter bg-[#ffd65c] border-b-[2.5px] border-[#4a2c24] px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-[16px] sm:text-[17px] font-extrabold text-[#4a2c24] leading-snug">
          ผัง{' '}
          <AstroTerm termKey="taksa_system" variant="inline">
            ทักษาปกรณ์
          </AstroTerm>{' '}
          ประจำตัว
        </h3>

        <span className="text-[13px] font-bold text-[#4a2c24]">
          เกิด{taksa.astrologicalDayNameTh} •{' '}
          <AstroTerm
            termKey="age_going_into"
            variant="inline"
            personalNote={`ขณะนี้คุณกำลังก้าวเข้าสู่อายุย่าง ${taksa.ageGoingInto} ปี`}
          >
            อายุย่าง {taksa.ageGoingInto} ปี
          </AstroTerm>
        </span>
      </div>

      {/* Main Card Body */}
      <div className="p-4 sm:p-6 flex flex-col gap-4">
        {/* .seg-style Toggle Pills */}
        <div className="seg grid grid-cols-2 gap-2.5 max-w-md mx-auto w-full">
          <button
            type="button"
            onClick={() => setMode('birth')}
            aria-pressed={mode === 'birth'}
            className={`h-[46px] px-3 rounded-[24px] border-[2.5px] border-[#4a2c24] text-[14px] transition-all ${
              mode === 'birth'
                ? 'bg-[#ffd65c] text-[#4a2c24] font-extrabold shadow-[inset_0_-4px_0_#e0a92a]'
                : 'bg-[#ffffff] text-[#7a5548] font-bold shadow-[0_3px_0_#f1d9c4] hover:bg-[#fff1c2]/60'
            }`}
          >
            ทักษากำเนิด
          </button>
          <button
            type="button"
            onClick={() => setMode('transit')}
            aria-pressed={mode === 'transit'}
            className={`h-[46px] px-3 rounded-[24px] border-[2.5px] border-[#4a2c24] text-[14px] transition-all ${
              mode === 'transit'
                ? 'bg-[#ffd65c] text-[#4a2c24] font-extrabold shadow-[inset_0_-4px_0_#e0a92a]'
                : 'bg-[#ffffff] text-[#7a5548] font-bold shadow-[0_3px_0_#f1d9c4] hover:bg-[#fff1c2]/60'
            }`}
          >
            ทักษาจร ({taksa.ageGoingInto} ปี)
          </button>
        </div>

        {mode === 'transit' && (
          <p className="text-[13px] font-bold text-[#7a5548] text-center -mt-1">
            กำลังดู{' '}
            <AstroTerm
              termKey="taksa_transit"
              variant="inline"
              personalNote={`คำนวณตามอายุย่าง ${taksa.ageGoingInto} ปีของคุณ`}
            >
              ทักษาจร
            </AstroTerm>{' '}
            ประจำวัย (แตะชื่อภูมิเพื่อดูความหมายได้เลย ✨)
          </p>
        )}

        {/* Candy 3x3 Taksa Cells */}
        <div className="grid grid-cols-3 gap-2.5 max-w-md mx-auto w-full">
          {CELL_ORDER.map((cellKey) => {
            if (cellKey === 'CENTER') {
              return (
                <div
                  key="CENTER"
                  className="rounded-[20px] bg-[#dff2ff] border-[2px] border-[#4a2c24] shadow-[0_4px_0_#c6e3f7] p-3 flex flex-col items-center justify-center text-center gap-1"
                >
                  <span className="text-[26px] font-extrabold text-[#4a2c24] leading-none">
                    ๙
                  </span>
                  <AstroTerm termKey="planet_9" variant="inline" className="text-[12.5px]">
                    พระเกตุคุ้มครอง
                  </AstroTerm>
                  <span className="text-[11px] font-bold text-[#7a5548]">
                    {mode === 'birth' ? 'พื้นดวงเดิม' : `วัยจร ${taksa.ageGoingInto} ปี`}
                  </span>
                </div>
              );
            }

            const entry = findByPlanet(cellKey);
            if (!entry) return null;

            const isSi = entry.role === 'si';
            const isKalakini = entry.role === 'kalakini';
            const isBoriwan = entry.role === 'boriwan';

            const cellStyle = isSi
              ? 'bg-[#dcf7ec] border-[#5fc4a0] shadow-[0_4px_0_#bdebd8]'
              : isBoriwan
                ? 'bg-[#fff1c2] border-[#e0a92a] shadow-[0_4px_0_#f2df9d]'
                : isKalakini
                  ? 'bg-[#ffe0ea] border-[#ff8fb3] shadow-[0_4px_0_#f7c5d7]'
                  : 'bg-[#ffffff] border-[#4a2c24] shadow-[0_4px_0_#f1d9c4]';

            const rolePillStyle = isSi
              ? 'bg-[#9fe6cb] border-[#4a2c24] text-[#4a2c24]'
              : isBoriwan
                ? 'bg-[#ffd65c] border-[#4a2c24] text-[#4a2c24]'
                : isKalakini
                  ? 'bg-[#ff8fb3] border-[#4a2c24] text-[#4a2c24]'
                  : 'bg-[#fff8ee] border-[#4a2c24]/60 text-[#4a2c24]';

            return (
              <div
                key={cellKey}
                className={`rounded-[20px] border-[2px] p-3 flex flex-col items-center justify-between text-center gap-1 ${cellStyle}`}
              >
                <span className="text-[11px] font-bold text-[#7a5548] leading-tight">
                  {entry.directionTh.split(' ')[0]}
                </span>

                <span className="text-[26px] font-extrabold text-[#4a2c24] leading-none my-0.5">
                  {entry.thaiNumeral}
                </span>

                <AstroTerm
                  termKey={`taksa_${entry.role}`}
                  variant="badge"
                  personalNote={`${
                    mode === 'birth'
                      ? 'ทักษากำเนิด'
                      : `ทักษาจรอายุย่าง ${taksa.ageGoingInto} ปี`
                  }: ${entry.planetNameTh} (${entry.thaiNumeral}) ทำหน้าที่เป็น${entry.labelTh}`}
                >
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full border-[1.8px] text-[12px] font-extrabold leading-tight ${rolePillStyle}`}
                  >
                    {entry.labelTh}
                  </span>
                </AstroTerm>

                <span className="text-[11.5px] font-bold text-[#7a5548] leading-tight">
                  {entry.planetNameTh.replace('พระ', '')}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mint .lucky Footer Strip */}
      <div className="lucky bg-[#dcf7ec] border-t-[2.5px] border-[#4a2c24] grid grid-cols-1 sm:grid-cols-2 divide-y-2 sm:divide-y-0 sm:divide-x-2 divide-dashed divide-[#5fc4a0]">
        <div className="px-5 py-3.5 flex flex-col gap-0.5">
          <span className="text-[12.5px] font-extrabold text-[#4a2c24]">
            🎨 สีมงคลเสริมดวง (ภูมิศรี)
          </span>
          <p className="text-[15px] font-bold text-[#7a5548]">
            {taksa.auspiciousColorsTh}
          </p>
        </div>
        <div className="px-5 py-3.5 flex flex-col gap-0.5">
          <span className="text-[12.5px] font-extrabold text-[#4a2c24]">
            🧭 ทิศมงคลประจำวัย
          </span>
          <p className="text-[15px] font-bold text-[#7a5548]">
            {taksa.auspiciousDirectionTh}
          </p>
        </div>
      </div>
    </div>
  );
}
