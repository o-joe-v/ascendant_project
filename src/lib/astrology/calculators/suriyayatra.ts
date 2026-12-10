import { PlanetId } from '../types';
import { normalizeDegrees } from '../analyzers/varga-and-rerk';
import {
  computeLocalSunriseStr,
  dateToJulianDay,
  EphemerisSnapshot,
  calculateLahiriEphemeris,
  getTropicalLongitudeAt,
  parseBangkokDateTimeToUtc,
  RawEphemerisPoint,
} from './lahiri';

/**
 * อันโตนาทีสามัญ 12 ราศี (หน่วยเป็นนาทีสากล รวม 1,440 นาที = 24 ชั่วโมง)
 * อัตราส่วนโหรไทยมาตรฐาน: ๒๕, ๒๘, ๓๒, ๓๓, ๓๑, ๓๑, ๓๑, ๓๑, ๓๓, ๓๒, ๒๘, ๒๕ นาทีโหร (คูณ 4)
 */
export const ANTO_NATHI_MINUTES: number[] = [
  100, // 0 เมษ (25 นาทีโหร)
  112, // 1 พฤษภ (28 นาทีโหร)
  128, // 2 เมถุน (32 นาทีโหร)
  132, // 3 กรกฎ (33 นาทีโหร)
  124, // 4 สิงห์ (31 นาทีโหร)
  124, // 5 กันย์ (31 นาทีโหร)
  124, // 6 ตุลย์ (31 นาทีโหร)
  124, // 7 พิจิก (31 นาทีโหร)
  132, // 8 ธนู (33 นาทีโหร)
  128, // 9 มังกร (32 นาทีโหร)
  112, // 10 กุมภ์ (28 นาทีโหร)
  100, // 11 มีน (25 นาทีโหร)
];

// วันสถาปนาจุลศักราช (จ.ศ. 0 = 21 มีนาคม ค.ศ. 638 เวลาเที่ยงคืนท้องถิ่นสยาม)
const CHULA_SAKARAT_EPOCH_JD = 1954168.21875;

/**
 * คำนวณอายนางศะตามเกณฑ์คัมภีร์สุริยยาตร์ (รอบปี 292,207 / 800 = 365.25875 วัน)
 */
export function getSuriyayatraAyanamsaDeg(utcDate: Date): number {
  const jd = dateToJulianDay(utcDate);
  const yearsFromEpoch = (jd - CHULA_SAKARAT_EPOCH_JD) / 365.25875;
  // อัตราการเลื่อนจุดวิษุวัตเทียบสุริยยาตร์ (~54.0" ต่อปี จากยุคตั้งต้น ค.ศ. 638 ที่ ~2.18°)
  return 2.18 + yearsFromEpoch * (54.0 / 3600);
}

/**
 * สมผุสพระเกตุไทย (๙) ตามคัมภีร์สุริยยาตร์
 * โคจรย้อนจักรราศีเป็นอิสระจากพระราหู ด้วยคาบประมาณ 679.544 วันต่อรอบ (ราศีละ ~56.6 วัน)
 */
export function computeThaiSuriyayatraKetu(utcDate: Date): { longitude: number; speedDegPerDay: number } {
  const jd = dateToJulianDay(utcDate);
  const ahargana = jd - CHULA_SAKARAT_EPOCH_JD;
  // เกณฑ์มัธยมพระเกตุและหักจากอุจจนี 360° (เดินทวนจักรราศี)
  const ketuCycles = (ahargana + 412.35) / 679.544;
  const meanMotion = (ketuCycles - Math.floor(ketuCycles)) * 360;
  const longitude = normalizeDegrees(360 - meanMotion);
  return {
    longitude,
    speedDegPerDay: -360 / 679.544,
  };
}

/**
 * Lightweight single-planet Suriyayatra sidereal longitude (0..360°) at a UTC Date.
 * Used for fast multi-date transit scanning without sunrise/ascendant overhead.
 */
export function getSuriyayatraLongitudeAt(bodyId: PlanetId, utcDate: Date): number {
  if (bodyId === '9') {
    return computeThaiSuriyayatraKetu(utcDate).longitude;
  }
  const suriyaAyanamsa = getSuriyayatraAyanamsaDeg(utcDate);
  return normalizeDegrees(getTropicalLongitudeAt(bodyId, utcDate) - suriyaAyanamsa);
}

/**
 * คำนวณลัคนาสุริยยาตร์ด้วยเกณฑ์อันโตนาทีสามัญ และปรับเวลาท้องถิ่นจริงตามลองจิจูด
 * (เช่น กรุงเทพฯ 100.5°E ห่างจากเส้นเวลามาตรฐานไทย 105°E = -18 นาที)
 */
export function computeSuriyayatraAscendant(
  sunLonAtSunrise: number,
  birthTimeStr: string,
  longitudeDeg: number
): number {
  const [hh, mm] = (birthTimeStr || '06:00').split(':').map(Number);
  const standardMinutesFromMidnight = (hh || 0) * 60 + (mm || 0);

  // ปรับเวลามาตรฐาน (105°E) เป็นเวลาสุริยคติท้องถิ่นตามลองจิจูดจังหวัดเกิด
  const localTimeCorrectionMin = (longitudeDeg - 105.0) * 4.0;
  const localMinutesFromMidnight = standardMinutesFromMidnight + localTimeCorrectionMin;

  // นับเวลาตั้งแต่อาทิตย์อุทัยตามเกณฑ์โหรไทย (06:00 น. เวลาท้องถิ่น)
  const elapsedSinceSixAm = ((localMinutesFromMidnight - 360) % 1440 + 1440) % 1440;

  const normSun = normalizeDegrees(sunLonAtSunrise);
  let currentRasi = Math.floor(normSun / 30) % 12;
  const sunDegInRasi = normSun - currentRasi * 30;
  const remainingDegInSunRasi = 30 - sunDegInRasi;

  const firstSignDuration = ANTO_NATHI_MINUTES[currentRasi];
  const minutesNeededForFirstSign = (remainingDegInSunRasi / 30) * firstSignDuration;

  if (elapsedSinceSixAm <= minutesNeededForFirstSign) {
    const progressedDeg = (elapsedSinceSixAm / firstSignDuration) * 30;
    return normalizeDegrees(currentRasi * 30 + sunDegInRasi + progressedDeg);
  }

  let remainingMinutes = elapsedSinceSixAm - minutesNeededForFirstSign;
  currentRasi = (currentRasi + 1) % 12;

  for (let step = 0; step < 12; step++) {
    const signMinutes = ANTO_NATHI_MINUTES[currentRasi];
    if (remainingMinutes < signMinutes) {
      const degInSign = (remainingMinutes / signMinutes) * 30;
      return normalizeDegrees(currentRasi * 30 + degInSign);
    }
    remainingMinutes -= signMinutes;
    currentRasi = (currentRasi + 1) % 12;
  }

  return normalizeDegrees(currentRasi * 30);
}

export function calculateSuriyayatraEphemeris(
  dateStr: string,
  timeStr: string,
  latitude: number,
  longitude: number
): EphemerisSnapshot {
  const utcDate = parseBangkokDateTimeToUtc(dateStr, timeStr);
  const lahiriSnap = calculateLahiriEphemeris(dateStr, timeStr, latitude, longitude);

  const suriyaAyanamsa = getSuriyayatraAyanamsaDeg(utcDate);
  const ayanamsaDelta = lahiriSnap.ayanamsaDeg - suriyaAyanamsa;

  // ปรับสมผุสดาวเข้าสู่แกนจักรราศีสุริยยาตร์ และแทนที่พระเกตุ (๙) ด้วยสมผุสพระเกตุไทยแท้
  const thaiKetu = computeThaiSuriyayatraKetu(utcDate);

  const planets: RawEphemerisPoint[] = lahiriSnap.planets.map((p) => {
    if (p.id === ('9' as PlanetId)) {
      return {
        id: '9',
        longitude: thaiKetu.longitude,
        speedDegPerDay: thaiKetu.speedDegPerDay,
      };
    }
    return {
      id: p.id,
      longitude: normalizeDegrees(p.longitude + ayanamsaDelta),
      speedDegPerDay: p.speedDegPerDay,
    };
  });

  // หาสมผุสอาทิตย์เวลา 06:00 น. เพื่อตั้งต้นคำนวณลัคนาด้วยอันโตนาที
  const sixAmLahiri = calculateLahiriEphemeris(dateStr, '06:00', latitude, longitude);
  const sunAtSixAm = sixAmLahiri.planets.find((p) => p.id === '1')!;
  const suriyaSunAtSixAm = normalizeDegrees(sunAtSixAm.longitude + ayanamsaDelta);

  const ascendantLon = computeSuriyayatraAscendant(suriyaSunAtSixAm, timeStr, longitude);
  const sunriseTimeStr = computeLocalSunriseStr(dateStr, latitude, longitude);

  return {
    ayanamsaDeg: suriyaAyanamsa,
    sunriseTimeStr,
    ascendantLon,
    planets,
  };
}
