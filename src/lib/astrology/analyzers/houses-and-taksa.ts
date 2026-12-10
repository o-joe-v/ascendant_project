import {
  HOUSE_META,
  PLANET_META,
  TAKSA_PLANET_RING,
  TAKSA_ROLES_META,
  THAI_ZODIAC,
} from '../constants/zodiac';
import {
  HouseDetail,
  PlanetId,
  PlanetPosition,
  TaksaDayCode,
  TaksaEntry,
  TaksaSummary,
  ZodiacIndex,
} from '../types';

export function getHouseNumber(ascRasi: ZodiacIndex, targetRasi: ZodiacIndex): number {
  return ((targetRasi - ascRasi + 12) % 12) + 1;
}

export function buildHouses(
  ascRasi: ZodiacIndex,
  planets: PlanetPosition[],
  unknownTime: boolean
): HouseDetail[] {
  const anchorRasi = unknownTime
    ? (planets.find((p) => p.id === '1')?.rasi ?? ascRasi)
    : ascRasi;

  return HOUSE_META.map((hm) => {
    const rasi = ((anchorRasi + hm.houseNumber - 1) % 12) as ZodiacIndex;
    const rulerPlanetId = THAI_ZODIAC[rasi].rulerPlanetId;
    const rulerPos = planets.find((p) => p.id === rulerPlanetId);
    const rulerInHouse = rulerPos ? getHouseNumber(anchorRasi, rulerPos.rasi) : hm.houseNumber;
    const rulerInHouseNameTh = HOUSE_META[rulerInHouse - 1].nameTh;
    const occupyingPlanets = planets
      .filter((p) => p.rasi === rasi)
      .map((p) => p.id);

    return {
      houseNumber: hm.houseNumber,
      nameTh: hm.nameTh,
      nameEn: hm.nameEn,
      meaningTh: hm.meaningTh,
      rasi,
      rulerPlanetId,
      rulerInHouse,
      rulerInHouseNameTh,
      occupyingPlanets,
    };
  });
}

/**
 * คำนวณดาวตนุเศษ (Tanu Set) ตามหลักโหราศาสตร์ไทย:
 * 1) นับจากลัคนาไปหาดาวตนุลัคน์ ได้ n1 -> นับจากราศีที่ดาวตนุลัคน์สถิตต่อไปอีก n1 ช่อง ได้ราศีพักที่ 1
 * 2) ดูดาวเจ้าเรือนราศีพักที่ 1 นับจากราศีพักที่ 1 ไปหาดาวเจ้าเรือนนั้น ได้ n2 -> นับจากที่สถิตต่อไปอีก n2 ช่อง
 * 3) ดาวเจ้าเรือนของราศีสุดท้ายที่ได้ คือ "ดาวตนุเศษ"
 */
export function computeTanuSetPlanetId(
  ascRasi: ZodiacIndex,
  planets: PlanetPosition[]
): PlanetId {
  const findPlanetRasi = (pid: PlanetId): ZodiacIndex =>
    planets.find((p) => p.id === pid)?.rasi ?? ascRasi;

  // ขั้นที่ 1
  const lord1 = THAI_ZODIAC[ascRasi].rulerPlanetId;
  const lord1Rasi = findPlanetRasi(lord1);
  const count1 = ((lord1Rasi - ascRasi + 12) % 12) + 1;
  const step1Rasi = ((lord1Rasi + count1 - 1) % 12) as ZodiacIndex;

  // ขั้นที่ 2
  const lord2 = THAI_ZODIAC[step1Rasi].rulerPlanetId;
  const lord2Rasi = findPlanetRasi(lord2);
  const count2 = ((lord2Rasi - step1Rasi + 12) % 12) + 1;
  const finalRasi = ((lord2Rasi + count2 - 1) % 12) as ZodiacIndex;

  return THAI_ZODIAC[finalRasi].rulerPlanetId;
}

const ASTRO_DAY_NAMES: Record<TaksaDayCode, string> = {
  1: 'วันอาทิตย์ (๑)',
  2: 'วันจันทร์ (๒)',
  3: 'วันอังคาร (๓)',
  4: 'วันพุธกลางวัน (๔)',
  5: 'วันพฤหัสบดี (๕)',
  6: 'วันศุกร์ (๖)',
  7: 'วันเสาร์ (๗)',
  8: 'วันพุธกลางคืน (๘ พระราหู)',
};

/**
 * คำนวณวันทางโหราศาสตร์ไทย:
 * - หากเปิดใช้ dayCutAtSixAm = true และเกิดก่อน 06:00 น. จะนับเป็นวันก่อนหน้าตามขนบโหรไทย
 * - วันพุธหลัง 18:00 น. (ถึง 05:59 น. เช้าวันพฤหัสเมื่อตัดวัน 06:00 น.) นับเป็น "พุธกลางคืน (๘)"
 */
export function resolveAstrologicalDayCode(
  birthDateStr: string,
  birthTimeStr: string,
  unknownTime: boolean,
  dayCutAtSixAm: boolean
): TaksaDayCode {
  const [y, m, d] = birthDateStr.split('-').map(Number);
  const [hh, mm] = (unknownTime ? '12:00' : birthTimeStr || '12:00').split(':').map(Number);
  const totalMin = (hh || 0) * 60 + (mm || 0);

  const baseDate = new Date(Date.UTC(y, m - 1, d));
  let jsDay = baseDate.getUTCDay(); // 0=Sun .. 6=Sat

  if (!unknownTime && dayCutAtSixAm && totalMin < 360) {
    jsDay = (jsDay + 6) % 7;
  }

  // Sun=1, Mon=2, Tue=3, Wed=4 (or 8 at night), Thu=5, Fri=6, Sat=7
  if (jsDay === 3) {
    const isNight = !unknownTime && (totalMin >= 1080 || (dayCutAtSixAm && totalMin < 360));
    return isNight ? 8 : 4;
  }

  const mapJsToTaksa: Record<number, TaksaDayCode> = {
    0: 1,
    1: 2,
    2: 3,
    3: 4,
    4: 5,
    5: 6,
    6: 7,
  };
  return mapJsToTaksa[jsDay];
}

function buildTaksaEntriesFromStartPlanet(startPlanetId: PlanetId): TaksaEntry[] {
  const startIdx = Math.max(0, TAKSA_PLANET_RING.indexOf(startPlanetId));
  return TAKSA_ROLES_META.map((rm, offset) => {
    const pid = TAKSA_PLANET_RING[(startIdx + offset) % 8];
    const pMeta = PLANET_META[pid];
    return {
      role: rm.role,
      labelTh: rm.labelTh,
      labelEn: rm.labelEn,
      meaningTh: rm.meaningTh,
      planetId: pid,
      thaiNumeral: pMeta.thaiNumeral,
      planetNameTh: pMeta.nameTh,
      directionTh: pMeta.directionTh,
      auspiciousColorsTh: pMeta.auspiciousColorsTh,
    };
  });
}

export function computeAgeGoingInto(birthDateStr: string, transitDateStr: string): number {
  const [by, bm, bd] = birthDateStr.split('-').map(Number);
  const [ty, tm, td] = transitDateStr.split('-').map(Number);
  let fullYears = ty - by;
  if (tm < bm || (tm === bm && td < bd)) {
    fullYears -= 1;
  }
  return Math.max(1, fullYears + 1);
}

export function buildTaksaSummary(
  birthDateStr: string,
  birthTimeStr: string,
  unknownTime: boolean,
  dayCutAtSixAm: boolean,
  transitDateStr: string
): TaksaSummary {
  const dayCode = resolveAstrologicalDayCode(birthDateStr, birthTimeStr, unknownTime, dayCutAtSixAm);
  const birthStartPlanetId = String(dayCode) as PlanetId;
  const birthTaksa = buildTaksaEntriesFromStartPlanet(birthStartPlanetId);

  const ageGoingInto = computeAgeGoingInto(birthDateStr, transitDateStr);
  const birthRingIdx = Math.max(0, TAKSA_PLANET_RING.indexOf(birthStartPlanetId));
  const transitRingIdx = (birthRingIdx + (ageGoingInto - 1)) % 8;
  const transitStartPlanetId = TAKSA_PLANET_RING[transitRingIdx];
  const transitTaksa = buildTaksaEntriesFromStartPlanet(transitStartPlanetId);

  const siTransit = transitTaksa.find((t) => t.role === 'si')!;
  const montriTransit = transitTaksa.find((t) => t.role === 'montri')!;
  const kalakiniTransit = transitTaksa.find((t) => t.role === 'kalakini')!;

  const siMeta = PLANET_META[siTransit.planetId];
  const montriMeta = PLANET_META[montriTransit.planetId];
  const kalaMeta = PLANET_META[kalakiniTransit.planetId];

  const remedyAdviceTh = `ปีนี้ตัวช่วยเปิดทางของคุณคือ [[planet_${siTransit.planetId}|ดาว${siMeta.shortNameTh} (${siTransit.thaiNumeral})]] ที่ทำหน้าที่เป็น [[taksa_si|ศรีจร]] ลองหยิบเสื้อผ้าหรือของใช้ติดตัวโทน${siTransit.auspiciousColorsTh}มาเสริมความมั่นใจ เวลามีโจทย์สำคัญอย่าเกรงใจที่จะขอคำปรึกษาจากผู้ใหญ่หรือคนที่ไว้ใจตามพลัง [[planet_${montriTransit.planetId}|ดาว${montriMeta.shortNameTh} (${montriTransit.thaiNumeral})]] ([[taksa_montri|มนตรีจร]]) ส่วนเรื่องที่เกี่ยวกับ${kalaMeta.archetypeKeywordTh}ซึ่งตรงกับ [[planet_${kalakiniTransit.planetId}|ดาว${kalaMeta.shortNameTh} (${kalakiniTransit.thaiNumeral})]] ([[taksa_kalakini|กาลกิณีจร]]) แค่ผ่อนจังหวะให้ช้าลงนิด เช็กเอกสารและคำพูดซ้ำอีกรอบก็สบายใจหายห่วง`;

  return {
    astrologicalDayCode: dayCode,
    astrologicalDayNameTh: ASTRO_DAY_NAMES[dayCode],
    ageGoingInto,
    birthTaksa,
    transitTaksa,
    auspiciousDirectionTh: siTransit.directionTh,
    auspiciousColorsTh: siTransit.auspiciousColorsTh,
    remedyAdviceTh,
  };
}

