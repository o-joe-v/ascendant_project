'use client';

import React from 'react';
import {
  DIGNITY_LABELS,
  DignityType,
  NatalChartResult,
  PLANET_META,
  TAKSA_ROLES_META,
  THAI_ZODIAC,
} from '@/lib/astrology';
import { TaksaGrid } from '../charts/TaksaGrid';
import { AstroTerm } from '../ui/AstroTerm';

interface AstrologyMatrixPanelProps {
  chart: NatalChartResult;
}

function getDignityCandyClasses(d: DignityType): string {
  switch (d) {
    case 'kaset':
    case 'maha_uch':
    case 'warakotama':
      return 'bg-[#dcf7ec] border-[#5fc4a0] text-[#4a2c24]';
    case 'racha_chok':
    case 'maha_jak':
      return 'bg-[#fff1c2] border-[#e0a92a] text-[#4a2c24]';
    case 'pra':
    case 'nich':
      return 'bg-[#ffe0ea] border-[#ff8fb3] text-[#4a2c24]';
    case 'chul_jak':
    case 'thewi_chok':
    default:
      return 'bg-[#dff2ff] border-[#4f9fd6] text-[#4a2c24]';
  }
}

export function AstrologyMatrixPanel({ chart }: AstrologyMatrixPanelProps) {
  const rows = chart.input.unknownTime
    ? chart.planets
    : [chart.ascendant, ...chart.planets];

  const getTaksaLabel = (roleKey?: string) => {
    if (!roleKey) return null;
    return TAKSA_ROLES_META.find((r) => r.role === roleKey)?.labelTh ?? null;
  };

  const systemKey = chart.input.system === 'suriyayatra' ? 'suriyayatra' : 'lahiri';
  const systemLabel =
    chart.input.system === 'suriyayatra' ? 'คัมภีร์สุริยยาตร์' : 'นิรายนะ ลาหิรี';
  const tanuSetMeta = PLANET_META[chart.tanuSetPlanetId];

  return (
    <div className="flex flex-col gap-6">
      {/* 1. Planetary Ephemeris, Dignities, Navamsa, Drekkana & 9 Rerks Table */}
      <article className="horo-card">
        <header className="horo-card-tab tab-butter flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[18px]" aria-hidden="true">
              🪐
            </span>
            <h2 className="font-extrabold text-[16px] sm:text-[17px] text-[#4a2c24]">
              ตาราง{' '}
              <AstroTerm termKey="samphut">สมผุสดาว</AstroTerm> มาตรฐานดาว{' '}
              <AstroTerm termKey="navamsa">นวางศ์</AstroTerm> และ{' '}
              <AstroTerm termKey="rerk_9">ฤกษ์กำเนิดทั้ง ๙</AstroTerm>
            </h2>
          </div>
          <AstroTerm termKey="samphut" variant="badge">
            <span className="px-3 py-1 rounded-full bg-[#fff8ee] border-[2px] border-[#4a2c24] shadow-[0_2px_0_rgba(74,44,36,0.12)] text-[12px] font-extrabold text-[#4a2c24]">
              ๑๐ ดาว + ลัคนา ✨
            </span>
          </AstroTerm>
        </header>

        <div className="p-4 sm:p-6 flex flex-col gap-4 bg-[#fff8ee]">
          {/* Sub-header metadata chips */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[13.5px] font-bold text-[#7a5548] bg-white border-[2px] border-[#4a2c24] rounded-[18px] px-4 py-2.5 shadow-[0_3px_0_#f1d9c4]">
            <span>
              ระบบคำนวณ:{' '}
              <AstroTerm termKey={systemKey}>{systemLabel}</AstroTerm>
            </span>
            <span className="text-[#f1d9c4]" aria-hidden="true">
              •
            </span>
            <span>
              <AstroTerm
                termKey="ayanamsa"
                personalNote={`ค่าอายนางศะในดวงนี้: ${chart.ayanamsaDeg.toFixed(2)}°`}
              >
                ค่าอายนางศะ
              </AstroTerm>{' '}
              <span className="tabular-nums font-extrabold text-[#4a2c24]">
                {chart.ayanamsaDeg.toFixed(2)}°
              </span>
            </span>
            <span className="text-[#f1d9c4]" aria-hidden="true">
              •
            </span>
            <span>
              <AstroTerm
                termKey="tanu_set"
                personalNote={`ดาวตนุเศษของคุณคือ ${tanuSetMeta.nameTh} (${tanuSetMeta.thaiNumeral}) — ${tanuSetMeta.archetypeKeywordTh}`}
              >
                ดาวตนุเศษ
              </AstroTerm>
              :{' '}
              <AstroTerm
                termKey={`planet_${chart.tanuSetPlanetId}`}
                personalNote={`เป็นดาวตนุเศษประจำใจของคุณ`}
              >
                {tanuSetMeta.nameTh} ({tanuSetMeta.thaiNumeral})
              </AstroTerm>
            </span>
          </div>

          <p className="text-[12.5px] font-bold text-[#7a5548] flex items-center gap-1.5 px-1">
            <span aria-hidden="true">💡</span>
            <span>แตะหรือชี้ที่คำขีดเส้นประและป้ายสีในตาราง เพื่ออ่านคำแปลภาษาเข้าใจง่ายได้เลย</span>
          </p>

          {/* Scrollable Ephemeris Table */}
          <div className="overflow-x-auto rounded-[20px] border-[2px] border-[#4a2c24] bg-white shadow-[0_4px_0_#f1d9c4]">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="bg-[#fff1c2] border-b-[2px] border-[#4a2c24] text-[12.5px] font-extrabold text-[#4a2c24]">
                  <th className="py-3 pl-4 pr-3 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5">
                      <span>ดาว / ปัจจัย</span>
                      <AstroTerm termKey="benefic_malefic" variant="icon" />
                    </span>
                  </th>
                  <th className="py-3 px-3 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5">
                      <span>ราศี &amp; องศา</span>
                      <AstroTerm termKey="samphut" variant="icon" />
                    </span>
                  </th>
                  <th className="py-3 px-3 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5">
                      <span>ภพชะตา</span>
                      <AstroTerm termKey="house_lord" variant="icon" />
                    </span>
                  </th>
                  <th className="py-3 px-3 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5">
                      <span>มาตรฐานดาว</span>
                      <AstroTerm termKey="dignity_kaset" variant="icon" />
                    </span>
                  </th>
                  <th className="py-3 px-3 whitespace-nowrap">
                    <AstroTerm termKey="navamsa">นวางศ์</AstroTerm> /{' '}
                    <AstroTerm termKey="drekkana">ตรียางศ์</AstroTerm>
                  </th>
                  <th className="py-3 px-3 whitespace-nowrap">
                    <AstroTerm termKey="rerk_9">ฤกษ์กำเนิด</AstroTerm> (
                    <AstroTerm termKey="pada_rerk">บาทฤกษ์</AstroTerm>)
                  </th>
                  <th className="py-3 pl-3 pr-4 whitespace-nowrap">
                    <AstroTerm termKey="taksa_birth">ทักษากำเนิด</AstroTerm>
                  </th>
                </tr>
              </thead>
              <tbody className="text-[14px] text-[#4a2c24]">
                {rows.map((p, idx) => {
                  const isAsc = p.id === 'L';
                  const termKeyForPoint = isAsc ? 'ascendant' : `planet_${p.id}`;
                  const motionInfo =
                    p.motionStatus === 'retrograde' && p.id !== '8' && p.id !== '9'
                      ? { label: 'พักร', key: 'motion_retrograde' }
                      : p.motionStatus === 'stationary'
                        ? { label: 'มนท์', key: 'motion_stationary' }
                        : p.motionStatus === 'fast'
                          ? { label: 'เสริด', key: 'motion_fast' }
                          : null;

                  const taksaLabel = getTaksaLabel(p.taksaBirthRole);
                  const rowSurface = isAsc
                    ? 'bg-[#fff1c2]/65'
                    : idx % 2 === 1
                      ? 'bg-[#fff8ee]/75'
                      : 'bg-white';

                  return (
                    <tr
                      key={p.id}
                      className={`${rowSurface} border-b-[2px] border-dashed border-[#f1d9c4] last:border-b-0 hover:bg-[#fff1c2]/45 transition-colors`}
                    >
                      {/* 1. Planet / Ascendant + Motion */}
                      <td className="py-3 pl-4 pr-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-7 h-7 rounded-full flex items-center justify-center font-extrabold text-[14px] border-[2px] border-[#4a2c24] shrink-0 ${
                              isAsc
                                ? 'bg-[#ff8fb3] text-[#4a2c24] shadow-[0_2px_0_#e2668f]'
                                : 'bg-[#fff8ee] text-[#4a2c24] shadow-[0_2px_0_#f1d9c4]'
                            }`}
                          >
                            {p.thaiNumeral}
                          </span>
                          <AstroTerm
                            termKey={termKeyForPoint}
                            personalNote={`ในดวงนี้สถิตราศี${THAI_ZODIAC[p.rasi].nameTh} (${String(p.degreeInRasi).padStart(2, '0')}°${String(p.arcMinute).padStart(2, '0')}') ภพ${p.houseNameTh}`}
                          >
                            {p.nameTh}
                          </AstroTerm>
                          {motionInfo && (
                            <AstroTerm
                              termKey={motionInfo.key}
                              variant="badge"
                              personalNote={`${p.nameTh} (${p.thaiNumeral}) มีจังหวะการเดินแบบ "${motionInfo.label}" ในวันเกิด`}
                            >
                              <span className="px-2 py-0.5 rounded-full bg-[#ffe0ea] border-[1.5px] border-[#ff8fb3] text-[#4a2c24] font-extrabold text-[11px]">
                                {motionInfo.label}
                              </span>
                            </AstroTerm>
                          )}
                        </div>
                      </td>

                      {/* 2. Rasi & Degree */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="font-extrabold text-[#4a2c24]">
                          ราศี{THAI_ZODIAC[p.rasi].nameTh}
                        </span>{' '}
                        <AstroTerm
                          termKey="samphut"
                          variant="badge"
                          personalNote={`${p.nameTh} สถิตที่ ${p.degreeInRasi} องศา ${p.arcMinute} ลิปดา ในราศี${THAI_ZODIAC[p.rasi].nameTh}`}
                        >
                          <span className="px-2 py-0.5 rounded-full bg-[#fff8ee] border-[1.5px] border-[#f1d9c4] font-extrabold text-[12px] text-[#7a5548] tabular-nums">
                            {String(p.degreeInRasi).padStart(2, '0')}°
                            {String(p.arcMinute).padStart(2, '0')}&apos;
                          </span>
                        </AstroTerm>
                      </td>

                      {/* 3. Natal House & Ruled Houses */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <AstroTerm
                          termKey={`house_${p.house}`}
                          personalNote={`${p.nameTh} (${p.thaiNumeral}) สถิตอยู่ในภพ${p.houseNameTh}`}
                        >
                          ภพ{p.houseNameTh}
                        </AstroTerm>
                        {p.ruledHouses.length > 0 && (
                          <div className="text-[12px] text-[#7a5548] mt-0.5 flex flex-wrap items-center gap-1">
                            <AstroTerm termKey="house_lord">เจ้าเรือน</AstroTerm>
                            <span>:</span>
                            {p.ruledHouses.map((h, i) => (
                              <React.Fragment key={h}>
                                {i > 0 && <span>,</span>}
                                <AstroTerm termKey={`house_${h}`}>
                                  {chart.houses[h - 1].nameTh}
                                </AstroTerm>
                              </React.Fragment>
                            ))}
                          </div>
                        )}
                      </td>

                      {/* 4. Dignities (Candy Pills) */}
                      <td className="py-3 px-3">
                        {p.dignities.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {p.dignities.map((d) => {
                              const dm = DIGNITY_LABELS[d];
                              return (
                                <AstroTerm
                                  key={d}
                                  termKey={`dignity_${d}`}
                                  variant="badge"
                                  personalNote={`${p.nameTh} (${p.thaiNumeral}) ได้ตำแหน่ง "${dm.labelTh}" ในราศี${THAI_ZODIAC[p.rasi].nameTh}`}
                                >
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full border-[2px] text-[12px] font-extrabold whitespace-nowrap shadow-[0_2px_0_rgba(74,44,36,0.08)] ${getDignityCandyClasses(
                                      d
                                    )}`}
                                  >
                                    {dm.labelTh}
                                  </span>
                                </AstroTerm>
                              );
                            })}
                          </div>
                        ) : (
                          <AstroTerm
                            termKey="dignity_saman"
                            variant="badge"
                            personalNote={`${p.nameTh} (${p.thaiNumeral}) ให้ผลตามธรรมชาติอย่างสมดุลในราศี${THAI_ZODIAC[p.rasi].nameTh}`}
                          >
                            <span className="px-2.5 py-0.5 rounded-full bg-[#f3ece4] border-[1.5px] border-[#d9c7b8] text-[12px] font-bold text-[#7a5548] whitespace-nowrap">
                              สามัญ
                            </span>
                          </AstroTerm>
                        )}
                      </td>

                      {/* 5. Navamsa / Drekkana */}
                      <td className="py-3 px-3 whitespace-nowrap text-[13px]">
                        <AstroTerm
                          termKey="navamsa"
                          personalNote={`${p.nameTh} เสวยนวางศ์ราศี${THAI_ZODIAC[p.navamsaRasi].nameTh}`}
                        >
                          นว.{THAI_ZODIAC[p.navamsaRasi].nameTh}
                        </AstroTerm>{' '}
                        <span className="text-[#8a6a5e]">/</span>{' '}
                        <AstroTerm
                          termKey="drekkana"
                          personalNote={`${p.nameTh} เสวยตรียางศ์ราศี${THAI_ZODIAC[p.drekkanaRasi].nameTh}`}
                        >
                          ตร.{THAI_ZODIAC[p.drekkanaRasi].nameTh}
                        </AstroTerm>
                      </td>

                      {/* 6. Rerk, Nakshatra, Pada & Gandanta */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div>
                          <AstroTerm
                            termKey={`rerk_${p.rerk.rerkIndex}`}
                            personalNote={`${p.nameTh} เสวย${p.rerk.rerkNameTh} (นักษัตร${p.rerk.nakshatraNameTh} บาท ${p.rerk.pada})`}
                          >
                            {p.rerk.rerkNameTh}
                          </AstroTerm>
                        </div>
                        <div className="text-[12px] text-[#7a5548] mt-0.5 flex items-center gap-1">
                          <AstroTerm termKey="nakshatra_27">
                            {p.rerk.nakshatraNameTh}
                          </AstroTerm>
                          <span>•</span>
                          <AstroTerm termKey="pada_rerk">
                            บาท {p.rerk.pada}
                          </AstroTerm>
                          {p.rerk.isGandanta && (
                            <>
                              <span>•</span>
                              <AstroTerm termKey="gandanta" variant="badge">
                                <span className="px-1.5 py-0.2 rounded-full bg-[#ffe0ea] border border-[#ff8fb3] text-[11px] font-extrabold text-[#4a2c24]">
                                  คัณฑันตะ
                                </span>
                              </AstroTerm>
                            </>
                          )}
                        </div>
                      </td>

                      {/* 7. Taksa Birth Role */}
                      <td className="py-3 pl-3 pr-4 whitespace-nowrap">
                        {p.taksaBirthRole && taksaLabel ? (
                          <AstroTerm
                            termKey={`taksa_${p.taksaBirthRole}`}
                            variant="badge"
                            personalNote={`ตามวันเกิด (${chart.taksa.astrologicalDayNameTh}) ${p.nameTh} ทำหน้าที่เป็น "${taksaLabel}"`}
                          >
                            <span
                              className={`px-2.5 py-0.5 rounded-full border-[2px] text-[12px] font-extrabold ${
                                p.taksaBirthRole === 'si' || p.taksaBirthRole === 'montri'
                                  ? 'bg-[#dcf7ec] border-[#5fc4a0] text-[#4a2c24]'
                                  : p.taksaBirthRole === 'kalakini'
                                    ? 'bg-[#ffe0ea] border-[#ff8fb3] text-[#4a2c24]'
                                    : p.taksaBirthRole === 'boriwan' || p.taksaBirthRole === 'det'
                                      ? 'bg-[#fff1c2] border-[#e0a92a] text-[#4a2c24]'
                                      : 'bg-[#fff8ee] border-[#d9c7b8] text-[#7a5548]'
                              }`}
                            >
                              {taksaLabel}
                            </span>
                          </AstroTerm>
                        ) : (
                          <span className="text-[#8a6a5e] font-bold">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </article>

      {/* 2. 12 Houses & House Lord Chains (เจ้าเรือนภพทั้ง 12 ตนุ-วินาศ) */}
      <article className="horo-card">
        <header className="horo-card-tab tab-mint flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[18px]" aria-hidden="true">
              🏠
            </span>
            <h3 className="font-extrabold text-[16px] sm:text-[17px] text-[#4a2c24]">
              ความสัมพันธ์{' '}
              <AstroTerm termKey="house_lord">เจ้าเรือนภพ</AstroTerm> ทั้ง ๑๒ (
              <AstroTerm termKey="house_1">ตนุ</AstroTerm> –{' '}
              <AstroTerm termKey="house_12">วินาศ</AstroTerm>)
            </h3>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#fff8ee] border-[2px] border-[#4a2c24] text-[12px] font-extrabold text-[#4a2c24]">
            แผนที่เรื่องราว ๑๒ ด้าน
          </span>
        </header>

        <div className="p-4 sm:p-6 flex flex-col gap-4 bg-[#fff8ee]">
          <p className="text-[14px] font-bold text-[#7a5548]">
            ตามดูว่า{' '}
            <AstroTerm termKey="house_lord">ดาวเจ้าเรือน</AstroTerm>{' '}
            ของแต่ละด้านในชีวิตเดินทางไปเชื่อมโยงกับเรื่องอะไร เพื่อเห็นจังหวะโอกาสที่ซ่อนอยู่ในพื้นดวง
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {chart.houses.map((h, idx) => {
              const rulerMeta = PLANET_META[h.rulerPlanetId];
              const isAuspiciousTarget = ![6, 8, 12].includes(h.rulerInHouse);
              const cardSurface = idx % 2 === 0 ? 'bg-white' : 'bg-[#fffdf9]';

              return (
                <div
                  key={h.houseNumber}
                  className={`rounded-[22px] ${cardSurface} border-[2px] border-[#4a2c24] shadow-[0_4px_0_#f1d9c4] p-4 flex flex-col justify-between gap-2.5`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <AstroTerm
                      termKey={`house_${h.houseNumber}`}
                      personalNote={`ภพที่ ${h.houseNumber} (${h.nameTh}) ของคุณตั้งอยู่ที่ราศี${THAI_ZODIAC[h.rasi].nameTh}`}
                    >
                      ภพที่ {h.houseNumber} {h.nameTh}
                    </AstroTerm>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#fff1c2] border-[1.8px] border-[#4a2c24] text-[12px] font-extrabold text-[#4a2c24]">
                      ราศี{THAI_ZODIAC[h.rasi].nameTh}
                    </span>
                  </div>

                  <div className="text-[13.5px] font-bold text-[#4a2c24] flex flex-wrap items-center gap-1.5">
                    <AstroTerm termKey="house_lord">เจ้าเรือน</AstroTerm>
                    <span>คือ</span>
                    <AstroTerm
                      termKey={`planet_${h.rulerPlanetId}`}
                      personalNote={`เป็นดาวเจ้าเรือนภพ${h.nameTh} (ราศี${THAI_ZODIAC[h.rasi].nameTh})`}
                    >
                      {rulerMeta.shortNameTh} ({rulerMeta.thaiNumeral})
                    </AstroTerm>
                    <span className="text-[#7a5548]">→ ไปอยู่</span>
                    <AstroTerm
                      termKey={`house_${h.rulerInHouse}`}
                      variant="badge"
                      personalNote={`ดาวเจ้าเรือนภพ${h.nameTh} โคจรไปสถิตในภพ${h.rulerInHouseNameTh}`}
                    >
                      <span
                        className={`px-2.5 py-0.5 rounded-full border-[2px] text-[12px] font-extrabold ${
                          isAuspiciousTarget
                            ? 'bg-[#dcf7ec] border-[#5fc4a0] text-[#4a2c24]'
                            : 'bg-[#fff1c2] border-[#e0a92a] text-[#4a2c24]'
                        }`}
                      >
                        ภพ{h.rulerInHouseNameTh}
                      </span>
                    </AstroTerm>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t-[2px] border-dashed border-[#f1d9c4] text-[12px] font-bold text-[#7a5548]">
                    <span className="truncate" title={h.meaningTh}>
                      {h.meaningTh}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      {h.occupyingPlanets.length > 0 ? (
                        <>
                          <span>ดาวสถิต:</span>
                          {h.occupyingPlanets.map((id) => (
                            <AstroTerm
                              key={id}
                              termKey={`planet_${id}`}
                              variant="badge"
                              personalNote={`${PLANET_META[id].nameTh} (${PLANET_META[id].thaiNumeral}) สถิตในภพ${h.nameTh}`}
                            >
                              <span className="w-5 h-5 rounded-full bg-[#ffd65c] border-[1.5px] border-[#4a2c24] inline-flex items-center justify-center text-[11px] font-extrabold text-[#4a2c24]">
                                {PLANET_META[id].thaiNumeral}
                              </span>
                            </AstroTerm>
                          ))}
                        </>
                      ) : (
                        <AstroTerm
                          termKey="house_lord"
                          variant="badge"
                          personalNote={`ภพ${h.nameTh} ไม่มีดาวลอยสถิต จึงอ่านทิศทางจากดาวเจ้าเรือน (${rulerMeta.shortNameTh}) เป็นหลัก`}
                        >
                          <span className="px-2 py-0.5 rounded-full bg-[#f3ece4] text-[#7a5548] text-[11px] font-bold">
                            เรือนว่าง
                          </span>
                        </AstroTerm>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </article>

      {/* 3. Taksa 3x3 Birth & Transit Interactive Component */}
      <TaksaGrid taksa={chart.taksa} />
    </div>
  );
}
