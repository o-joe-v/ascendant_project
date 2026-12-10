import {
  DIGNITY_LABELS,
  HOUSE_META,
  PLANET_META,
  TAKSA_ROLES_META,
  THAI_MONTHS_FULL,
  THAI_MONTHS_SHORT,
  THAI_ZODIAC,
} from '../constants/zodiac';
import { getLahiriLongitudeAt } from '../calculators/lahiri';
import { getSuriyayatraLongitudeAt } from '../calculators/suriyayatra';
import {
  CalculationSystem,
  DignityType,
  HighlightCategory,
  HighlightEventStatus,
  HighlightImpactLevel,
  HighlightPeriod,
  HighlightTone,
  NatalChartResult,
  PlanetId,
  TaksaRoleKey,
  TransitHighlightEvent,
  TransitHighlightsBundle,
  ZodiacIndex,
} from '../types';
import { evaluatePlanetDignities } from './dignities';
import { getHouseNumber } from './houses-and-taksa';
import { getNavamsaRasi, normalizeDegrees } from './varga-and-rerk';

const ICT_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const MAJOR_PLANETS: readonly PlanetId[] = ['5', '7', '8', '0'];
const HIGH_POWER_DIGNITIES: readonly DignityType[] = [
  'kaset',
  'maha_uch',
  'racha_chok',
  'maha_jak',
  'thewi_chok',
  'chul_jak',
];
const TOP_POWER_DIGNITIES: readonly DignityType[] = [
  'kaset',
  'maha_uch',
  'racha_chok',
  'maha_jak',
];

interface PlanetScanConfig {
  stepDays: number;
  maxSearchDays: number;
  jumpBufferHours: number;
}

const PLANET_SCAN_CONFIG: Record<PlanetId, PlanetScanConfig> = {
  L: { stepDays: 1, maxSearchDays: 2, jumpBufferHours: 24 },
  '0': { stepDays: 25, maxSearchDays: 3650, jumpBufferHours: 36 },
  '7': { stepDays: 14, maxSearchDays: 1400, jumpBufferHours: 36 },
  '8': { stepDays: 10, maxSearchDays: 760, jumpBufferHours: 36 },
  '5': { stepDays: 7, maxSearchDays: 560, jumpBufferHours: 36 },
  '3': { stepDays: 4, maxSearchDays: 365, jumpBufferHours: 24 },
  '9': { stepDays: 4, maxSearchDays: 365, jumpBufferHours: 24 },
  '1': { stepDays: 2, maxSearchDays: 60, jumpBufferHours: 24 },
  '6': { stepDays: 2, maxSearchDays: 160, jumpBufferHours: 24 },
  '4': { stepDays: 2, maxSearchDays: 130, jumpBufferHours: 24 },
  '2': { stepDays: 0.25, maxSearchDays: 6, jumpBufferHours: 8 },
};

const HOUSE_LIFE_AREAS_TH: Record<number, string[]> = {
  1: ['ตัวตน & ภาพลักษณ์', 'พลังชีวิต', 'การตัดสินใจหลัก'],
  2: ['การเงิน & รายได้', 'เงินหมุนเวียน', 'ทรัพย์สิน'],
  3: ['สังคม & คอนเนกชัน', 'การเจรจา', 'การเดินทางใกล้'],
  4: ['ครอบครัว & บ้าน', 'อสังหาฯ', 'ความมั่นคง'],
  5: ['โปรเจกต์ใหม่', 'ไอเดียสร้างสรรค์', 'โชคลาภเล็กๆ'],
  6: ['การแก้ปัญหา', 'งานหนัก & วินัย', 'สุขภาพ'],
  7: ['ความรัก & คู่ครอง', 'หุ้นส่วนธุรกิจ', 'สัญญาข้อตกลง'],
  8: ['จุดเปลี่ยนครั้งใหญ่', 'ต่างถิ่น/ออนไลน์', 'การรีเซ็ตชีวิต'],
  9: ['ผู้ใหญ่สนับสนุน', 'ความก้าวหน้า', 'การเรียนรู้/ทางไกล'],
  10: ['การงาน & อาชีพ', 'ชื่อเสียงตำแหน่ง', 'ผลงานเด่น'],
  11: ['โชคลาภ & ผลตอบแทน', 'ข่าวดี', 'โอกาสพิเศษ'],
  12: ['งานเบื้องหลัง', 'การพักใจ', 'โอกาสไม่คาดฝัน'],
};

const CATEGORY_LABELS_TH: Record<HighlightCategory, string> = {
  major_ingress: 'ดาวใหญ่ย้ายราศี',
  rahu_highlight: 'พระราหูเด่น',
  ascendant_power: 'ดาวเข้าลัคนา',
  high_power_dignity: 'ดาวพลังสูง',
  major_transit: 'ดาวใหญ่ส่งผล',
  fast_transit: 'จังหวะดาวจรเด่น',
};

function parseIsoParts(iso: string): { y: number; m: number; d: number } {
  const [yStr, mStr, dStr] = iso.split('-');
  const y = Number(yStr) || 2026;
  const m = Math.max(1, Math.min(12, Number(mStr) || 1));
  const d = Math.max(1, Math.min(31, Number(dStr) || 1));
  return { y, m, d };
}

function isoToUtcNoonMs(iso: string): number {
  const { y, m, d } = parseIsoParts(iso);
  // 12:00 Bangkok (UTC+7) = 05:00 UTC
  return Date.UTC(y, m - 1, d, 5, 0, 0);
}

function utcMsToBangkokIso(utcMs: number): string {
  const bkk = new Date(utcMs + ICT_OFFSET_MS);
  const y = bkk.getUTCFullYear();
  const m = String(bkk.getUTCMonth() + 1).padStart(2, '0');
  const d = String(bkk.getUTCDate()).padStart(2, '0');
  return `${String(y).padStart(4, '0')}-${m}-${d}`;
}

export function addDaysIso(iso: string, deltaDays: number): string {
  return utcMsToBangkokIso(isoToUtcNoonMs(iso) + deltaDays * DAY_MS);
}

export function diffDaysIso(startIso: string, endIso: string): number {
  return Math.round((isoToUtcNoonMs(endIso) - isoToUtcNoonMs(startIso)) / DAY_MS);
}

export function formatThaiDateShort(iso: string): string {
  const { y, m, d } = parseIsoParts(iso);
  return `${d} ${THAI_MONTHS_SHORT[m - 1]} ${y + 543}`;
}

export function formatDurationThai(days: number): string {
  const safe = Math.max(1, Math.round(days));
  if (safe <= 3) return `${safe} วัน`;
  if (safe < 45) return `ประมาณ ${safe} วัน`;
  if (safe < 330) {
    const months = Math.max(1, Math.round(safe / 30));
    return `ประมาณ ${months} เดือน`;
  }
  const years = Math.floor(safe / 365);
  const remMonths = Math.round((safe % 365) / 30);
  if (remMonths <= 0) return `ประมาณ ${years} ปี`;
  if (remMonths >= 12) return `ประมาณ ${years + 1} ปี`;
  return `ประมาณ ${years} ปี ${remMonths} เดือน`;
}

export function getHighlightPeriodWindow(
  period: HighlightPeriod,
  anchorIso: string
): {
  windowStartDate: string;
  windowEndDate: string;
  windowLabelTh: string;
} {
  const { y, m, d } = parseIsoParts(anchorIso);
  const yearBE = y + 543;

  if (period === 'weekly') {
    // Monday..Sunday containing anchorIso
    const utcDay = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0=Sun..6=Sat
    const diffToMon = utcDay === 0 ? -6 : 1 - utcDay;
    const startIso = addDaysIso(anchorIso, diffToMon);
    const endIso = addDaysIso(startIso, 6);
    return {
      windowStartDate: startIso,
      windowEndDate: endIso,
      windowLabelTh: `สัปดาห์ ${formatThaiDateShort(startIso)} – ${formatThaiDateShort(endIso)}`,
    };
  }

  if (period === 'monthly') {
    const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const startIso = `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-01`;
    const endIso = `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
    return {
      windowStartDate: startIso,
      windowEndDate: endIso,
      windowLabelTh: `เดือน${THAI_MONTHS_FULL[m - 1]} พ.ศ. ${yearBE}`,
    };
  }

  // yearly
  return {
    windowStartDate: `${String(y).padStart(4, '0')}-01-01`,
    windowEndDate: `${String(y).padStart(4, '0')}-12-31`,
    windowLabelTh: `ตลอดปี พ.ศ. ${yearBE}`,
  };
}

function getSiderealLongitudeAtMs(
  planetId: PlanetId,
  utcMs: number,
  system: CalculationSystem
): number {
  const date = new Date(utcMs);
  return system === 'suriyayatra'
    ? getSuriyayatraLongitudeAt(planetId, date)
    : getLahiriLongitudeAt(planetId, date);
}

function getRasiAtMs(
  planetId: PlanetId,
  utcMs: number,
  system: CalculationSystem
): ZodiacIndex {
  const lon = normalizeDegrees(getSiderealLongitudeAtMs(planetId, utcMs, system));
  return (Math.floor(lon / 30) % 12) as ZodiacIndex;
}

interface ContiguousStay {
  planetId: PlanetId;
  rasi: ZodiacIndex;
  fromRasi?: ZodiacIndex;
  startMs: number;
  endMs: number;
  startDate: string;
  endDate: string;
  durationDays: number;
  sampleLon: number;
}

function findContiguousStay(
  planetId: PlanetId,
  sampleMs: number,
  targetRasi: ZodiacIndex,
  system: CalculationSystem
): ContiguousStay {
  const cfg = PLANET_SCAN_CONFIG[planetId];
  const stepMs = cfg.stepDays * DAY_MS;
  const maxMs = cfg.maxSearchDays * DAY_MS;
  const precisionMs = planetId === '2' ? 2 * 3600 * 1000 : 6 * 3600 * 1000;

  // 1. Walk backward to find entry boundary
  let insideBack = sampleMs;
  let outsideBack: number | null = null;
  let cursor = sampleMs;
  while (sampleMs - cursor < maxMs) {
    const prev = cursor - stepMs;
    if (getRasiAtMs(planetId, prev, system) !== targetRasi) {
      outsideBack = prev;
      break;
    }
    insideBack = prev;
    cursor = prev;
  }

  let startMs = insideBack;
  let fromRasi: ZodiacIndex | undefined;
  if (outsideBack !== null) {
    let lo = outsideBack;
    let hi = insideBack;
    while (hi - lo > precisionMs) {
      const mid = Math.floor((lo + hi) / 2);
      if (getRasiAtMs(planetId, mid, system) === targetRasi) {
        hi = mid;
      } else {
        lo = mid;
      }
    }
    startMs = hi;
    fromRasi = getRasiAtMs(planetId, lo, system);
  }

  // 2. Walk forward to find exit boundary
  let insideFwd = sampleMs;
  let outsideFwd: number | null = null;
  cursor = sampleMs;
  while (cursor - sampleMs < maxMs) {
    const next = cursor + stepMs;
    if (getRasiAtMs(planetId, next, system) !== targetRasi) {
      outsideFwd = next;
      break;
    }
    insideFwd = next;
    cursor = next;
  }

  let endMs = insideFwd;
  if (outsideFwd !== null) {
    let lo = insideFwd;
    let hi = outsideFwd;
    while (hi - lo > precisionMs) {
      const mid = Math.floor((lo + hi) / 2);
      if (getRasiAtMs(planetId, mid, system) === targetRasi) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    endMs = lo;
  }

  const startDate = utcMsToBangkokIso(startMs);
  const endDate = utcMsToBangkokIso(endMs);
  const durationDays = Math.max(1, Math.round((endMs - startMs) / DAY_MS) + 1);
  const midMs = Math.floor((startMs + endMs) / 2);
  const sampleLon = getSiderealLongitudeAtMs(planetId, midMs, system);

  return {
    planetId,
    rasi: targetRasi,
    fromRasi,
    startMs,
    endMs,
    startDate,
    endDate,
    durationDays,
    sampleLon,
  };
}

function scanPlanetStaysInWindow(
  planetId: PlanetId,
  windowStartMs: number,
  windowEndMs: number,
  system: CalculationSystem
): ContiguousStay[] {
  const stays: ContiguousStay[] = [];
  const cfg = PLANET_SCAN_CONFIG[planetId];
  const jumpBufferMs = cfg.jumpBufferHours * 3600 * 1000;
  let t = windowStartMs;
  let guard = 0;

  while (t <= windowEndMs && guard < 40) {
    guard += 1;
    const rasi = getRasiAtMs(planetId, t, system);
    const stay = findContiguousStay(planetId, t, rasi, system);
    const duplicate = stays.some(
      (s) => s.rasi === stay.rasi && Math.abs(s.startMs - stay.startMs) < 2 * DAY_MS
    );
    if (!duplicate) {
      stays.push(stay);
    }
    const nextT = stay.endMs + jumpBufferMs;
    if (nextT <= t) {
      t += DAY_MS;
    } else {
      t = nextT;
    }
  }

  return stays;
}

function getDignitySummaryTh(dignities: DignityType[]): string {
  const primary = dignities.filter((d) => d !== 'warakotama');
  if (primary.length === 0) return '';
  return primary.map((d) => DIGNITY_LABELS[d].labelTh).join(' / ');
}

function buildEventCopy(params: {
  planetId: PlanetId;
  house: number;
  toRasi: ZodiacIndex;
  fromRasi?: ZodiacIndex;
  dignities: DignityType[];
  isHighPower: boolean;
  isIngressInWindow: boolean;
  isTanuLakRuler: boolean;
  taksaTransitRole?: TaksaRoleKey;
  unknownTime: boolean;
  userName: string;
}): {
  category: HighlightCategory;
  impactLevel: HighlightImpactLevel;
  tone: HighlightTone;
  titleTh: string;
  subtitleTh: string;
  badgeTh: string;
  impactSummaryTh: string;
  lifeEffectsTh: string[];
  adviceTh: string;
  priorityScore: number;
} {
  const {
    planetId,
    house,
    toRasi,
    fromRasi,
    dignities,
    isHighPower,
    isIngressInWindow,
    isTanuLakRuler,
    taksaTransitRole,
    unknownTime,
    userName,
  } = params;

  const pMeta = PLANET_META[planetId];
  const houseMeta = HOUSE_META[house - 1];
  const toRasiMeta = THAI_ZODIAC[toRasi];
  const fromRasiMeta = fromRasi !== undefined ? THAI_ZODIAC[fromRasi] : undefined;
  const topDignity = dignities.find((d) => HIGH_POWER_DIGNITIES.includes(d));
  const weakDignity = dignities.find((d) => d === 'pra' || d === 'nich');
  const digLabel = getDignitySummaryTh(dignities);
  const anchorNoun = unknownTime ? 'ราศีเกิด' : 'ลัคนา';

  const taksaMeta = taksaTransitRole
    ? TAKSA_ROLES_META.find((t) => t.role === taksaTransitRole)
    : undefined;
  const taksaNote =
    taksaMeta && ['si', 'det', 'montri', 'kalakini'].includes(taksaMeta.role)
      ? taksaMeta.role === 'kalakini'
        ? ` และปีนี้ดาวดวงนี้เป็น [[taksa_kalakini|กาลกิณีจร]] จึงยิ่งควรเพิ่มความรอบคอบเป็นพิเศษ`
        : ` เสริมแรงบวกเพราะปีนี้เป็น [[taksa_${taksaMeta.role}|${taksaMeta.labelTh}จร]] ที่ช่วยเปิดทาง`
      : '';

  const dignityClause = topDignity
    ? `พร้อมได้ตำแหน่งพลังสูง [[dignity_${topDignity}|${DIGNITY_LABELS[topDignity].labelTh}]]`
    : weakDignity
      ? `ในตำแหน่ง [[dignity_${weakDignity}|${DIGNITY_LABELS[weakDignity].labelTh}]] (ต้องใช้ความเพียรและพลิกแพลง)`
      : '';

  // 1. พระราหู (๘) Special Spotlight
  if (planetId === '8') {
    const isAspectingAsc = house === 7;
    const isOnAsc = house === 1;
    const isMoneyHouse = house === 2;
    const isCareerOrGains = house === 10 || house === 11;

    let titleTh = isIngressInWindow
      ? `ดาวราหู (๘) ย้ายเข้าราศี${toRasiMeta.nameTh} • ภพ${houseMeta.nameTh}`
      : `พระราหู (๘) ส่งผลในภพ${houseMeta.nameTh} (${toRasiMeta.fullNameTh})`;

    let badgeTh = isIngressInWindow ? '🌑 ดาวราหูย้ายราศี' : '🌑 พระราหูส่งผลเด่น';
    let tone: HighlightTone = isCareerOrGains ? 'opportunity' : 'transformative';
    let priorityScore = isIngressInWindow ? 96 : 86;

    if (isAspectingAsc) {
      titleTh = isIngressInWindow
        ? `ดาวราหู (๘) ย้ายเข้าเล็ง${anchorNoun} • ภพปัตนิ`
        : `ดาวราหู (๘) เล็ง${anchorNoun} • จุดเปลี่ยนคู่ครองและพาร์ตเนอร์`;
      badgeTh = isIngressInWindow ? '🌑 ราหูย้ายเข้าเล็งลัคนา' : '🌑 ดาวราหูเล็งลัคนา';
      tone = 'transformative';
      priorityScore = 100;
    } else if (isOnAsc) {
      titleTh = isIngressInWindow
        ? `ดาวราหู (๘) ย้ายทับ${anchorNoun} • รีเซ็ตตัวตนครั้งใหญ่`
        : `ดาวราหู (๘) ทับ${anchorNoun} • ช่วงพลิกโฉมและกล้าลุย`;
      badgeTh = isIngressInWindow ? '🌑 ราหูย้ายทับลัคนา' : '🌑 ดาวราหูทับลัคนา';
      tone = 'transformative';
      priorityScore = 99;
    } else if (isMoneyHouse) {
      titleTh = isIngressInWindow
        ? `ดาวราหู (๘) ย้ายเข้าภพกดุมพะ • ราหูค้นทรัพย์`
        : `ดาวราหู (๘) ค้นทรัพย์ • เงินก้อนใหญ่หมุนเข้า-ออกไว`;
      badgeTh = '🌑 ราหูค้นทรัพย์';
      tone = 'caution';
      priorityScore = 94;
    } else if (house === 8 || house === 12) {
      tone = 'caution';
      priorityScore = isIngressInWindow ? 93 : 82;
    }

    const moveText =
      isIngressInWindow && fromRasiMeta
        ? `ย้ายจากราศี${fromRasiMeta.nameTh}เข้าสู่${toRasiMeta.fullNameTh}`
        : `สถิตอยู่ใน${toRasiMeta.fullNameTh}`;

    const impactSummaryTh = isAspectingAsc
      ? `[[planet_8|พระราหู (๘)]] ${moveText} ใน [[house_7|ภพปัตนิ]] ซึ่งเป็นจุดเล็ง${anchorNoun}โดยตรง ${dignityClause} ส่งผลให้เรื่องความรัก คู่ครอง หุ้นส่วน และข้อตกลงสำคัญของ${userName}เกิดความเปลี่ยนแปลงชัดเจน มีเกณฑ์เจอคนต่างถิ่น ต่างวัย หรือดีลใหญ่ที่เข้ามาแบบไม่ทันตั้งตัว${taksaNote}`
      : isOnAsc
        ? `[[planet_8|พระราหู (๘)]] ${moveText} ทับ${anchorNoun}ใน [[house_1|ภพตนุ]] ${dignityClause} เป็นจังหวะรีเซ็ตภาพลักษณ์และทิศทางชีวิตของ${userName}อย่างชัดเจน มีแรงผลักให้กล้าลองเส้นทางใหม่ งานออนไลน์ ต่างประเทศ หรือโปรเจกต์ที่ฉีกกรอบเดิม${taksaNote}`
        : isMoneyHouse
          ? `[[planet_8|พระราหู (๘)]] ${moveText} ใน [[house_2|ภพกดุมพะ]] (เกณฑ์ราหูค้นทรัพย์) ${dignityClause} ทำให้กระแสเงินสดของ${userName}ขยับแรง มีโอกาสได้เงินก้อนจากงานออนไลน์หรือช่องทางใหม่ แต่ก็มีรายจ่ายก้อนโตหรือความอยากลงทุนเสี่ยงๆ เข้ามาพร้อมกัน${taksaNote}`
          : `[[planet_8|พระราหู (๘)]] ${moveText} ใน [[house_${house}|ภพ${houseMeta.nameTh}]] ${dignityClause} กระตุ้นให้เรื่อง${houseMeta.meaningTh}ของ${userName}เกิดการพลิกแพลงและขยายตัวไว โดยเฉพาะช่องทางออนไลน์ เทคโนโลยี หรือการติดต่อต่างถิ่น${taksaNote}`;

    const lifeEffectsTh = isAspectingAsc
      ? [
          'ความสัมพันธ์และหุ้นส่วนถูกทดสอบความชัดเจน มีเกณฑ์เริ่มต้นความสัมพันธ์ใหม่หรือปรับข้อตกลงสำคัญ',
          'มีโอกาสดีลงานกับคนต่างถิ่น สายออนไลน์ หรือพาร์ตเนอร์ที่แตกต่างจากแนวเดิม',
          'ระวังความใจร้อนหรือการตัดสินใจเรื่องคู่ครองและสัญญาโดยยังเช็กข้อมูลไม่ครบ',
        ]
      : isOnAsc
        ? [
            'ตัวตน ภาพลักษณ์ และเป้าหมายชีวิตขยับเปลี่ยนชัดเจน อยากหลุดจากกรอบเดิมๆ',
            'สปอตไลต์จับมาที่ตัวคุณมากขึ้น เด่นเป็นพิเศษในงานสื่อสาร ออนไลน์ หรือธุรกิจสมัยใหม่',
            'อารมณ์และการตัดสินใจจะไวกว่าปกติ ควรระวังการรับปากหรือเปลี่ยนแผนกะทันหัน',
          ]
        : isMoneyHouse
          ? [
              'มีช่องทางรายได้ก้อนใหม่จากงานออนไลน์ การเจรจา หรือการพลิกแพลงทักษะ',
              'รายจ่ายแบบไม่คาดคิดหรือค่าใช้จ่ายก้อนใหญ่มีเกณฑ์เข้ามาในช่วงเดียวกัน',
              'เหมาะกับการแยกบัญชีเก็บออมให้ชัดเจนและเลี่ยงการค้ำประกันหรือลงทุนตามกระแส',
            ]
          : [
              `เรื่อง${houseMeta.meaningTh}จะขยับเปลี่ยนแปลงเร็วกว่าปกติและเปิดโอกาสใหม่ที่ไม่เคยลอง`,
              'ได้เปรียบหากใช้ไหวพริบ เทคโนโลยี เครื่องมือดิจิทัล หรือคอนเนกชันต่างถิ่นเข้ามาช่วย',
              'ควรตรวจทานรายละเอียดเอกสารและข้อมูลเบื้องหลังให้ครบก่อนตกลงใจ',
            ];

    const adviceTh = isAspectingAsc
      ? 'สื่อสารกับคนรักและหุ้นส่วนอย่างตรงไปตรงมา ทำสัญญาทุกอย่างเป็นลายลักษณ์อักษร และเปลี่ยนพลังราหูเป็นโอกาสขยายงานออนไลน์หรือต่างถิ่น'
      : isOnAsc
        ? 'ใช้ไฟแห่งการเปลี่ยนแปลงนี้อัปเกรดทักษะและภาพลักษณ์ให้ทันสมัย แต่ตั้งกฎพักคิด 24 ชั่วโมงก่อนตัดสินใจเรื่องใหญ่ทุกครั้ง'
        : isMoneyHouse
          ? 'ตั้งระบบตัดเงินออมอัตโนมัติทันทีที่มีรายรับเข้า กันงบฉุกเฉินไว้ก่อน และหลีกเลี่ยงการลงทุนที่ให้ผลตอบแทนสูงเกินจริง'
          : `เปิดรับไอเดียใหม่ๆ ในเรื่อง${houseMeta.meaningTh} แต่ยึดหลักรอบคอบ เช็กข้อเท็จจริงสองชั้นก่อนเดินหน้าเต็มตัว`;

    return {
      category: 'rahu_highlight',
      impactLevel: 'major',
      tone,
      titleTh,
      subtitleTh: `${toRasiMeta.fullNameTh} • ภพ${houseMeta.nameTh}${digLabel ? ` • ${digLabel}` : ''}`,
      badgeTh,
      impactSummaryTh,
      lifeEffectsTh,
      adviceTh,
      priorityScore: priorityScore + (isHighPower ? 4 : 0),
    };
  }

  // 2. ดาวย้ายเข้าลัคนา (ทับลัคนา) — โดยเฉพาะที่มีพลังสูง!
  if (house === 1) {
    const isMajor = MAJOR_PLANETS.includes(planetId);
    const isPowerfulEntry = isHighPower || isTanuLakRuler || planetId === '5';
    const powerTag = topDignity
      ? `พลังสูง (${DIGNITY_LABELS[topDignity].labelTh})`
      : isTanuLakRuler
        ? 'ตนุลัคน์คืนเรือน'
        : isMajor
          ? 'ดาวใหญ่ทับลัคนา'
          : 'ทับลัคนา';

    const titleTh = isIngressInWindow
      ? `ดาว${pMeta.shortNameTh} (${pMeta.thaiNumeral}) ย้ายเข้า${anchorNoun} • ${powerTag}`
      : `ดาว${pMeta.shortNameTh} (${pMeta.thaiNumeral}) ทับ${anchorNoun} • ${powerTag}`;

    const badgeTh = isHighPower
      ? `⚡ เข้าลัคนาพลังสูง • ${DIGNITY_LABELS[topDignity!].labelTh}`
      : isIngressInWindow
        ? `✨ ดาวย้ายเข้า${anchorNoun}`
        : `✨ ดาวทับ${anchorNoun}`;

    const tone: HighlightTone =
      planetId === '7' || planetId === '0'
        ? 'transformative'
        : weakDignity && !isHighPower
          ? 'caution'
          : 'opportunity';

    const impactLevel: HighlightImpactLevel =
      isMajor || isHighPower || isTanuLakRuler ? 'major' : 'high';

    const moveText =
      isIngressInWindow && fromRasiMeta
        ? `ย้ายจากราศี${fromRasiMeta.nameTh}เข้าทับ${anchorNoun}ใน${toRasiMeta.fullNameTh}`
        : `จรทับ${anchorNoun}ใน${toRasiMeta.fullNameTh}`;

    const impactSummaryTh = `[[planet_${planetId}|${pMeta.nameTh} (${pMeta.thaiNumeral})]] ${moveText} ([[house_1|ภพตนุ]]) ${dignityClause} ${
      isHighPower
        ? `ถือเป็นจังหวะพลังสูงที่ส่งผลตรงต่อตัวตนและเส้นทางชีวิตของ${userName} `
        : `ส่งแรงกระตุ้นตรงต่อตัวตนและจังหวะชีวิตของ${userName} `
    }ทำให้พลังด้าน${pMeta.archetypeKeywordTh}ฉายชัดขึ้นอย่างเห็นได้ชัด${taksaNote}`;

    const lifeEffectsTh = [
      isHighPower
        ? `ออร่าและความมั่นใจพุ่งสูง เรื่อง${pMeta.archetypeKeywordTh}จะกลายเป็นจุดแข็งที่คนรอบข้างมองเห็นทันที`
        : `โฟกัสของชีวิตจะเทมาที่ตัวคุณเองและเรื่อง${pMeta.archetypeKeywordTh}เป็นพิเศษ`,
      planetId === '5'
        ? 'ผู้ใหญ่เอ็นดู มีจังหวะเลื่อนขั้น ขยายโอกาสชีวิต หรือเจอที่ปรึกษาที่ช่วยเปิดทางให้ก้าวกระโดด'
        : planetId === '7'
          ? 'ได้รับความรับผิดชอบหรือบททดสอบโครงสร้างระยะยาว หากอดทนวางรากฐานจะได้ความมั่นคงยาวหลายปี'
          : planetId === '6' || planetId === '2'
            ? 'เสน่ห์เมตตาโดดเด่น การเจรจา การเงิน และความสัมพันธ์รอบตัวราบรื่นขึ้นอย่างชัดเจน'
            : planetId === '1' || planetId === '3'
              ? 'มีไฟและความกล้าตัดสินใจสูง เหมาะกับการเปิดตัวผลงาน เริ่มโปรเจกต์ใหม่ หรือแสดงภาวะผู้นำ'
              : 'ความคิดและการตัดสินใจตื่นตัว เหมาะกับการเจรจา ปรับแผนชีวิต และคว้าโอกาสที่เข้ามา',
      tone === 'transformative'
        ? 'ควรจัดสมดุลงานกับเวลาพักผ่อน เพื่อไม่ให้รับภาระหนักเกินกำลังในช่วงเปลี่ยนผ่าน'
        : 'เป็นจังหวะทองในการลงมือทำเรื่องสำคัญที่วางแผนไว้ เพราะแรงส่งเข้าข้างตัวคุณโดยตรง',
    ];

    const adviceTh = isPowerfulEntry
      ? `รีบใช้ช่วงเวลานี้เปิดตัวงานสำคัญ นัดคุยผู้ใหญ่ หรือตัดสินใจเรื่องใหญ่ที่ตั้งใจไว้ เพราะพลังของ${pMeta.nameTh}หนุนตัวคุณโดยตรง`
      : `โฟกัสการดูแลตัวเองและใช้จุดเด่นด้าน${pMeta.archetypeKeywordTh}ให้คุ้มค่า พร้อมจัดจังหวะพักให้สมดุล`;

    return {
      category: 'ascendant_power',
      impactLevel,
      tone,
      titleTh,
      subtitleTh: `${toRasiMeta.fullNameTh} • ภพตนุ (ทับ${anchorNoun})${digLabel ? ` • ${digLabel}` : ''}`,
      badgeTh,
      impactSummaryTh,
      lifeEffectsTh,
      adviceTh,
      priorityScore:
        (isMajor ? 92 : 76) +
        (isHighPower ? 12 : 0) +
        (isIngressInWindow ? 6 : 0) +
        (isTanuLakRuler ? 5 : 0),
    };
  }

  // 3. ดาวใหญ่ย้ายราศี (พฤหัสฯ ๕, เสาร์ ๗, มฤตยู ๐)
  if (MAJOR_PLANETS.includes(planetId) && isIngressInWindow) {
    const isGoodHouse = [2, 4, 5, 7, 9, 10, 11].includes(house);
    const tone: HighlightTone =
      planetId === '5'
        ? isGoodHouse || isHighPower
          ? 'opportunity'
          : 'caution'
        : planetId === '7'
          ? [3, 6, 10, 11].includes(house)
            ? 'opportunity'
            : 'transformative'
          : 'transformative';

    const movePrefix = fromRasiMeta
      ? `ย้ายจากราศี${fromRasiMeta.nameTh}เข้าสู่${toRasiMeta.fullNameTh}`
      : `ย้ายเข้าสู่${toRasiMeta.fullNameTh}`;

    const titleTh = `ดาว${pMeta.shortNameTh} (${pMeta.thaiNumeral}) ย้ายเข้าราศี${toRasiMeta.nameTh} • ภพ${houseMeta.nameTh}${
      topDignity ? ` (${DIGNITY_LABELS[topDignity].labelTh})` : ''
    }`;

    const badgeTh = topDignity
      ? `🪐 ดาวใหญ่ย้าย • ${DIGNITY_LABELS[topDignity].labelTh}`
      : '🪐 ดาวใหญ่ย้ายราศี';

    const impactSummaryTh = `[[planet_${planetId}|${pMeta.nameTh} (${pMeta.thaiNumeral})]] ${movePrefix} เข้าสู่ [[house_${house}|ภพ${houseMeta.nameTh}]] ${dignityClause} เป็นจุดเปลี่ยนจังหวะใหญ่ระดับปีที่จะปรับทิศทางเรื่อง${houseMeta.meaningTh}ของ${userName}ไปสู่บทใหม่อย่างชัดเจน${taksaNote}`;

    const lifeEffectsTh = [
      `บทบาทหลักของชีวิตในเรื่อง${houseMeta.meaningTh}กำลังเปลี่ยนผ่านสู่รอบใหม่ตลอดช่วงที่ดาวสถิตอยู่`,
      planetId === '5'
        ? isGoodHouse
          ? `มีแรงหนุนด้าน${pMeta.archetypeKeywordTh} เปิดโอกาสเติบโตและมีผู้ใหญ่คอยซัพพอร์ตในเรื่อง${houseMeta.meaningTh}`
          : `เป็นช่วงทบทวนวางระบบและเรียนรู้เชิงลึกในเรื่อง${houseMeta.meaningTh} เพื่อเตรียมพร้อมก่อนพุ่งรอบหน้า`
        : planetId === '7'
          ? `ต้องลงแรงวางโครงสร้างระยะยาวในเรื่อง${houseMeta.meaningTh} ยิ่งทำอย่างมีวินัย ผลลัพธ์จะยิ่งมั่นคงแข็งแรง`
          : `เกิดการอัปเกรดหรือเปลี่ยนแนวคิดครั้งใหญ่แบบก้าวกระโดดในเรื่อง${houseMeta.meaningTh}`,
      isHighPower
        ? `ได้กำลังดาวระดับ${DIGNITY_LABELS[topDignity!].labelTh} ทำให้ผลลัพธ์ที่เกิดขึ้นเด่นชัดและจับต้องได้มากกว่าปกติ`
        : `สังเกตสัญญาณในช่วง 2–3 สัปดาห์แรกหลังดาวย้าย จะเห็นทิศทางของรอบใหม่ได้ชัดเจนที่สุด`,
    ];

    const adviceTh =
      planetId === '5'
        ? `วางแผนต่อยอดเรื่อง${houseMeta.meaningTh}อย่างมีเป้าหมาย เปิดรับความรู้และคำแนะนำจากผู้มีประสบการณ์`
        : planetId === '7'
          ? `จัดระเบียบแผนระยะยาวในเรื่อง${houseMeta.meaningTh} เน้นความสม่ำเสมอและไม่ใจร้อนเร่งผลลัพธ์`
          : `เปิดใจปรับตัวรับเทคโนโลยีหรือวิธีคิดใหม่ๆ ในเรื่อง${houseMeta.meaningTh} จะเปลี่ยนความเปลี่ยนแปลงให้เป็นแต้มต่อ`;

    return {
      category: 'major_ingress',
      impactLevel: 'major',
      tone,
      titleTh,
      subtitleTh: `${fromRasiMeta ? `ราศี${fromRasiMeta.nameTh} → ` : ''}${toRasiMeta.fullNameTh} • ภพ${houseMeta.nameTh}`,
      badgeTh,
      impactSummaryTh,
      lifeEffectsTh,
      adviceTh,
      priorityScore: (planetId === '5' || planetId === '7' ? 95 : 90) + (isHighPower ? 5 : 0),
    };
  }

  // 4. ดาวใหญ่ส่งผลต่อเนื่องในภพสำคัญ (เช่น พฤหัสฯ/เสาร์ เล็งลัคนา กัมมะ ลาภะ มรณะ)
  if (MAJOR_PLANETS.includes(planetId)) {
    const isAspect7 = house === 7;
    const isGoodHouse = [2, 4, 5, 7, 9, 10, 11].includes(house);
    const tone: HighlightTone =
      planetId === '5'
        ? isGoodHouse || isHighPower
          ? 'opportunity'
          : 'caution'
        : [3, 6, 10, 11].includes(house)
          ? 'opportunity'
          : 'transformative';

    const titleTh = isAspect7
      ? `ดาว${pMeta.shortNameTh} (${pMeta.thaiNumeral}) เล็ง${anchorNoun} • ภพปัตนิ${
          topDignity ? ` (${DIGNITY_LABELS[topDignity].labelTh})` : ''
        }`
      : `ดาว${pMeta.shortNameTh} (${pMeta.thaiNumeral}) หนุนภพ${houseMeta.nameTh} (${toRasiMeta.nameTh})${
          topDignity ? ` • ${DIGNITY_LABELS[topDignity].labelTh}` : ''
        }`;

    const badgeTh = isAspect7
      ? `🪐 ดาวใหญ่เล็ง${anchorNoun}`
      : topDignity
        ? `🪐 ดาวใหญ่พลังสูง • ${DIGNITY_LABELS[topDignity].labelTh}`
        : `🪐 ดาวใหญ่ประจำภพ${houseMeta.nameTh}`;

    const impactSummaryTh = `[[planet_${planetId}|${pMeta.nameTh} (${pMeta.thaiNumeral})]] กำลังโคจรอยู่ใน${toRasiMeta.fullNameTh} ([[house_${house}|ภพ${houseMeta.nameTh}]]) ${dignityClause} ${
      isAspect7
        ? `ส่งแสงเล็ง${anchorNoun}โดยตรง ทำให้เรื่องคู่ครอง หุ้นส่วน และการร่วมมือกับผู้คนเป็นประเด็นหลักของ${userName}`
        : `ส่งอิทธิพลระยะยาวต่อเรื่อง${houseMeta.meaningTh}ของ${userName}อย่างต่อเนื่อง`
    }${taksaNote}`;

    const lifeEffectsTh = [
      `เรื่อง${houseMeta.meaningTh}มีน้ำหนักและอิทธิพลต่อภาพรวมชีวิตตลอดช่วงระยะเวลานี้`,
      planetId === '5'
        ? 'เปิดช่องทางขยายโอกาส ความรู้ และการสนับสนุนจากผู้ใหญ่หรือพันธมิตรที่ดี'
        : planetId === '7'
          ? 'เน้นการสร้างรากฐานที่มั่นคง อดทนเก็บผลงานระยะยาว และจัดระเบียบภาระรับผิดชอบ'
          : 'มีแรงกระตุ้นให้ปรับรูปแบบเดิมๆ ไปสู่แนวทางที่ทันสมัยและคล่องตัวขึ้น',
      isHighPower
        ? `กำลังดาว${DIGNITY_LABELS[topDignity!].labelTh}ช่วยยกระดับผลลัพธ์ให้เด่นชัดและยั่งยืนขึ้น`
        : 'วางแผนแบบค่อยเป็นค่อยไปตามจังหวะเวลา จะเก็บเกี่ยวผลลัพธ์ได้ดีที่สุด',
    ];

    const adviceTh = `ใช้ช่วงเวลานี้โฟกัสการพัฒนาเรื่อง${houseMeta.meaningTh}ให้เป็นรูปธรรม ${
      planetId === '7' ? 'เน้นวินัยและความอึดระยะยาว' : 'และคว้าโอกาสความร่วมมือที่เข้ามา'
    }`;

    return {
      category: 'major_transit',
      impactLevel: isAspect7 || isHighPower || [10, 11, 2].includes(house) ? 'high' : 'notable',
      tone,
      titleTh,
      subtitleTh: `${toRasiMeta.fullNameTh} • ภพ${houseMeta.nameTh}${digLabel ? ` • ${digLabel}` : ''}`,
      badgeTh,
      impactSummaryTh,
      lifeEffectsTh,
      adviceTh,
      priorityScore: (isAspect7 ? 84 : 78) + (isHighPower ? 6 : 0),
    };
  }

  // 5. ดาวจรได้มาตรฐานพลังสูงในภพเด่น (เกษตร / มหาอุจจ์ / ราชาโชค / มหาจักร)
  if (isHighPower && topDignity) {
    const digName = DIGNITY_LABELS[topDignity].labelTh;
    const isAspect7 = house === 7;
    const titleTh = isIngressInWindow
      ? `ดาว${pMeta.shortNameTh} (${pMeta.thaiNumeral}) ย้ายได้ตำแหน่ง${digName} • ภพ${houseMeta.nameTh}`
      : `ดาว${pMeta.shortNameTh} (${pMeta.thaiNumeral}) พลังสูง (${digName}) • ภพ${houseMeta.nameTh}`;

    const badgeTh = `⚡ พลังสูง • ${digName}`;
    const tone: HighlightTone = [6, 8, 12].includes(house) ? 'transformative' : 'opportunity';

    const impactSummaryTh = `[[planet_${planetId}|${pMeta.nameTh} (${pMeta.thaiNumeral})]] โคจรเข้าสู่${toRasiMeta.fullNameTh} ได้ตำแหน่ง [[dignity_${topDignity}|${digName}]] ใน [[house_${house}|ภพ${houseMeta.nameTh}]] ${
      isAspect7 ? `พร้อมเล็ง${anchorNoun}เต็มกำลัง ` : ''
    }ช่วยเร่งจังหวะเรื่อง${houseMeta.meaningTh}และ${pMeta.archetypeKeywordTh}ของ${userName}ให้โดดเด่นเป็นพิเศษ${taksaNote}`;

    const lifeEffectsTh = [
      `จังหวะเด่นเรื่อง${houseMeta.meaningTh} มีพลังขับเคลื่อนสูงกว่าช่วงปกติอย่างเห็นได้ชัด`,
      `คุณสมบัติเด่นของ${pMeta.nameTh} (${pMeta.archetypeKeywordTh}) ทำงานเต็มประสิทธิภาพ`,
      isIngressInWindow
        ? 'ช่วงต้นที่ดาวย้ายเข้าเป็นจังหวะดีในการเริ่มต้น นัดเจรจา หรือเดินหน้าเรื่องสำคัญ'
        : 'เหมาะแก่การเร่งปิดงานหรือเก็บเกี่ยวผลลัพธ์ก่อนดาวจะย้ายออกจากราศีนี้',
    ];

    const adviceTh = `วางตารางงานสำคัญ การเจรจา หรือการตัดสินใจที่เกี่ยวกับเรื่อง${houseMeta.meaningTh}ไว้ในช่วงเวลานี้ เพื่อรับแรงส่งจากดาวกำลังสูง`;

    return {
      category: 'high_power_dignity',
      impactLevel: TOP_POWER_DIGNITIES.includes(topDignity) ? 'high' : 'notable',
      tone,
      titleTh,
      subtitleTh: `${toRasiMeta.fullNameTh} • ภพ${houseMeta.nameTh} • ${digLabel}`,
      badgeTh,
      impactSummaryTh,
      lifeEffectsTh,
      adviceTh,
      priorityScore:
        (TOP_POWER_DIGNITIES.includes(topDignity) ? 74 : 66) +
        (isIngressInWindow ? 5 : 0) +
        ([2, 7, 10, 11].includes(house) ? 5 : 0),
    };
  }

  // 6. ดาวเร็วย้ายราศีเด่นในรอบสัปดาห์ / เดือน
  const isCautionHouse = [6, 8, 12].includes(house) || Boolean(weakDignity);
  const tone: HighlightTone = isCautionHouse ? 'caution' : 'opportunity';
  const titleTh = `ดาว${pMeta.shortNameTh} (${pMeta.thaiNumeral}) ย้ายเข้าราศี${toRasiMeta.nameTh} • ภพ${houseMeta.nameTh}`;
  const badgeTh = `🌟 ดาว${pMeta.shortNameTh}ย้ายราศี`;

  const impactSummaryTh = `[[planet_${planetId}|${pMeta.nameTh} (${pMeta.thaiNumeral})]] ${
    fromRasiMeta ? `ย้ายจากราศี${fromRasiMeta.nameTh}เข้าสู่` : 'เข้าสู่'
  }${toRasiMeta.fullNameTh} ใน [[house_${house}|ภพ${houseMeta.nameTh}]] ${dignityClause} ดึงความสนใจและจังหวะชีวิตระยะสั้นของ${userName}ไปที่เรื่อง${houseMeta.meaningTh}${taksaNote}`;

  const lifeEffectsTh = [
    `บรรยากาศและกิจกรรมช่วงนี้จะหมุนรอบเรื่อง${houseMeta.meaningTh}เป็นหลัก`,
    `ใช้ทักษะด้าน${pMeta.archetypeKeywordTh}เข้ามาช่วยจัดการจะเห็นผลไว`,
    isCautionHouse
      ? 'มีเกณฑ์เจอเรื่องจุกจิกหรือต้องแก้โจทย์เฉพาะหน้า ควรเผื่อเวลาและตรวจเช็กให้ละเอียด'
      : 'เป็นจังหวะคล่องตัว เหมาะกับการเดินหน้าติดต่อสื่อสารและปิดจ๊อบระยะสั้น',
  ];

  const adviceTh = isCautionHouse
    ? `ช่วงนี้ค่อยๆ จัดการเรื่อง${houseMeta.meaningTh}ทีละขั้น หลีกเลี่ยงการเร่งรีบหรือใช้อารมณ์ตัดสินใจ`
    : `ใช้จังหวะสั้นๆ นี้เคลียร์เรื่อง${houseMeta.meaningTh}ให้คืบหน้าและเปิดรับข่าวดีที่เข้ามา`;

  return {
    category: 'fast_transit',
    impactLevel: 'notable',
    tone,
    titleTh,
    subtitleTh: `${fromRasiMeta ? `ราศี${fromRasiMeta.nameTh} → ` : ''}${toRasiMeta.fullNameTh} • ภพ${houseMeta.nameTh}`,
    badgeTh,
    impactSummaryTh,
    lifeEffectsTh,
    adviceTh,
    priorityScore: 55 + ([2, 7, 10, 11].includes(house) ? 6 : 0) + (planetId === '3' || planetId === '1' ? 4 : 0),
  };
}

/**
 * Calculates personalized Thai astrology transit highlight events for a
 * weekly, monthly, or yearly window around `anchorDate` (defaults to chart.input.transitDate).
 */
export function calculateTransitHighlights(
  chart: NatalChartResult,
  period: HighlightPeriod,
  anchorDateOverride?: string
): TransitHighlightsBundle {
  const anchorDate = anchorDateOverride || chart.input.transitDate;
  const { windowStartDate, windowEndDate, windowLabelTh } = getHighlightPeriodWindow(
    period,
    anchorDate
  );

  const windowStartMs = isoToUtcNoonMs(windowStartDate);
  const windowEndMs = isoToUtcNoonMs(windowEndDate);
  const anchorMs = isoToUtcNoonMs(anchorDate);

  const anchorRasi: ZodiacIndex = chart.input.unknownTime
    ? chart.sunSignRasi
    : chart.ascendant.rasi;
  const tanuLakRulerId = THAI_ZODIAC[anchorRasi].rulerPlanetId;
  const userName = chart.input.name?.trim() || 'คุณ';
  const system = chart.input.system;

  const planetsToScan: PlanetId[] =
    period === 'weekly'
      ? ['8', '5', '7', '0', '3', '1', '6', '4', '9', '2']
      : period === 'monthly'
        ? ['8', '5', '7', '0', '3', '1', '6', '4', '9']
        : ['8', '5', '7', '0', '3', '1', '6', '4'];

  const events: TransitHighlightEvent[] = [];

  for (const planetId of planetsToScan) {
    const stays = scanPlanetStaysInWindow(planetId, windowStartMs, windowEndMs, system);

    for (const stay of stays) {
      const house = getHouseNumber(anchorRasi, stay.rasi);
      const navamsaRasi = getNavamsaRasi(stay.sampleLon);
      const dignities = evaluatePlanetDignities(planetId, stay.rasi, navamsaRasi);
      const isHighPower = dignities.some((d) => HIGH_POWER_DIGNITIES.includes(d));
      const isTopPower = dignities.some((d) => TOP_POWER_DIGNITIES.includes(d));
      const isMajor = MAJOR_PLANETS.includes(planetId);
      const isIngressInWindow =
        stay.startDate >= windowStartDate && stay.startDate <= windowEndDate;
      const isTanuLakRuler = planetId === tanuLakRulerId;

      // Qualification filter by period so each timeframe is high-signal and never noisy
      let include = false;
      if (planetId === '8') {
        // Rahu: ingress OR aspecting/on Ascendant (7, 1) OR money (2) OR career/gains (10, 11) OR high power
        include =
          isIngressInWindow ||
          [1, 2, 7, 10, 11].includes(house) ||
          isHighPower ||
          period === 'yearly';
      } else if (house === 1) {
        // Entering/transiting Ascendant: always include for high-power, major, ruler, or non-yearly; for yearly include major/high-power/Sun/Mars/Venus
        include =
          isHighPower ||
          isMajor ||
          isTanuLakRuler ||
          planetId === '1' ||
          period !== 'yearly';
      } else if (isMajor) {
        // Jupiter, Saturn, Uranus: ingress OR impactful houses OR high power
        include =
          isIngressInWindow ||
          [2, 4, 7, 8, 10, 11].includes(house) ||
          isHighPower;
      } else if (planetId === '2') {
        // Moon (weekly only): only when entering Ascendant (handled above) or Top Power in key house
        include = period === 'weekly' && isTopPower && [2, 4, 7, 10, 11].includes(house);
      } else if (isTopPower && [2, 4, 5, 7, 9, 10, 11].includes(house)) {
        // High-power Mars/Sun/Venus/Mercury in key houses
        include =
          period !== 'yearly' ||
          planetId === '3' ||
          planetId === '6' ||
          planetId === '1';
      } else if (isIngressInWindow) {
        if (period === 'weekly') {
          include = true;
        } else if (period === 'monthly') {
          include =
            ['1', '3', '6'].includes(planetId) ||
            (planetId === '4' && [1, 2, 7, 10, 11].includes(house));
        }
      }

      if (!include) continue;

      const taksaTransitRole = chart.taksa.transitTaksa.find(
        (t) => t.planetId === planetId
      )?.role;

      const copy = buildEventCopy({
        planetId,
        house,
        toRasi: stay.rasi,
        fromRasi: stay.fromRasi,
        dignities,
        isHighPower,
        isIngressInWindow,
        isTanuLakRuler,
        taksaTransitRole,
        unknownTime: chart.input.unknownTime,
        userName,
      });

      // Determine status relative to anchorDate
      let status: HighlightEventStatus = 'active';
      let progressPercent: number | undefined;
      if (anchorDate < stay.startDate) {
        status = 'upcoming';
      } else if (anchorDate > stay.endDate) {
        status = 'recent';
      } else {
        status = 'active';
        const totalSpan = Math.max(DAY_MS, stay.endMs - stay.startMs);
        const elapsed = Math.max(0, anchorMs - stay.startMs);
        progressPercent = Math.max(2, Math.min(98, Math.round((elapsed / totalSpan) * 100)));
      }

      const pMeta = PLANET_META[planetId];
      const houseMeta = HOUSE_META[house - 1];

      events.push({
        id: `${planetId}-${stay.rasi}-${stay.startDate}`,
        planetId,
        planetLabelTh: `${pMeta.nameTh} (${pMeta.thaiNumeral})`,
        category: copy.category,
        categoryLabelTh: CATEGORY_LABELS_TH[copy.category],
        impactLevel: copy.impactLevel,
        tone: copy.tone,
        status,
        titleTh: copy.titleTh,
        subtitleTh: copy.subtitleTh,
        badgeTh: copy.badgeTh,
        isIngressInWindow,
        fromRasi: stay.fromRasi,
        toRasi: stay.rasi,
        house,
        houseNameTh: houseMeta.nameTh,
        dignities,
        isHighPower,
        taksaTransitRole,
        eventDate: isIngressInWindow ? stay.startDate : undefined,
        startDate: stay.startDate,
        endDate: stay.endDate,
        durationDays: stay.durationDays,
        durationLabelTh: formatDurationThai(stay.durationDays),
        progressPercent,
        affectedAreasTh: HOUSE_LIFE_AREAS_TH[house] ?? [houseMeta.meaningTh],
        impactSummaryTh: copy.impactSummaryTh,
        lifeEffectsTh: copy.lifeEffectsTh,
        adviceTh: copy.adviceTh,
        priorityScore:
          copy.priorityScore +
          (status === 'active' ? 4 : status === 'upcoming' ? 2 : 0),
      });
    }
  }

  // Sort: highest priority first, then earliest startDate
  events.sort((a, b) => {
    if (b.priorityScore !== a.priorityScore) return b.priorityScore - a.priorityScore;
    return a.startDate.localeCompare(b.startDate);
  });

  // Cap list cleanly so each timeframe is curated and scannable
  const maxEvents = period === 'yearly' ? 18 : period === 'monthly' ? 14 : 12;
  const curatedEvents = events.slice(0, maxEvents);

  const majorCount = curatedEvents.filter((e) => e.impactLevel === 'major').length;
  const activeCount = curatedEvents.filter((e) => e.status === 'active').length;
  const upcomingCount = curatedEvents.filter((e) => e.status === 'upcoming').length;

  const topEvent = curatedEvents[0];
  const summaryTh = topEvent
    ? `ในช่วง${windowLabelTh} พบเหตุการณ์ดาวเด่นทั้งหมด ${curatedEvents.length} จังหวะ (เหตุการณ์ใหญ่ ${majorCount} รายการ) โดยมีไฮไลต์สำคัญคือ "${topEvent.titleTh}" ซึ่งส่งผลตั้งแต่ ${formatThaiDateShort(topEvent.startDate)} ถึง ${formatThaiDateShort(topEvent.endDate)}`
    : `ในช่วง${windowLabelTh} ดาวใหญ่โคจรคงที่ ไม่มีเกณฑ์ย้ายราศีฉับพลัน เหมาะกับการเดินหน้าตามแผนระยะยาวอย่างสม่ำเสมอ`;

  return {
    period,
    anchorDate,
    windowStartDate,
    windowEndDate,
    windowLabelTh,
    summaryTh,
    events: curatedEvents,
    counts: {
      total: curatedEvents.length,
      major: majorCount,
      activeNow: activeCount,
      upcoming: upcomingCount,
    },
  };
}
