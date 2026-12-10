import { NAKSHATRA_27_NAMES_TH, RERK_9_META } from '../constants/zodiac';
import { RerkInfo, ZodiacIndex } from '../types';

export function normalizeDegrees(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export function getRasiAndDegree(longitude: number): {
  rasi: ZodiacIndex;
  degreeInRasi: number;
  arcMinute: number;
} {
  const norm = normalizeDegrees(longitude);
  const rasi = (Math.floor(norm / 30) % 12) as ZodiacIndex;
  const rem = norm - rasi * 30;
  const totalMinutes = Math.floor(rem * 60 + 1e-6);
  const degreeInRasi = Math.min(29, Math.floor(totalMinutes / 60));
  const arcMinute = totalMinutes % 60;
  return { rasi, degreeInRasi, arcMinute };
}

/**
 * นวางศ์จักร (Navamsa): 1 ราศี แบ่งเป็น 9 นวางศ์ๆ ละ 3° 20' (200 ลิปดา)
 * ธาตุไฟเริ่มเมษ(0), ธาตุดินเริ่มมังกร(9), ธาตุลมเริ่มตุลย์(6), ธาตุน้ำเริ่มกรกฎ(3)
 */
export function getNavamsaRasi(longitude: number): ZodiacIndex {
  const norm = normalizeDegrees(longitude);
  const totalArcMin = norm * 60;
  const navamsaSlot = Math.floor((totalArcMin + 1e-7) / 200);
  return (navamsaSlot % 12) as ZodiacIndex;
}

/**
 * ตรียางศ์จักร (Drekkana): 1 ราศี แบ่งเป็น 3 ตรียางศ์ๆ ละ 10° วนตามตรีโกณธาตุ
 */
export function getDrekkanaRasi(longitude: number): ZodiacIndex {
  const norm = normalizeDegrees(longitude);
  const rasi = Math.floor(norm / 30);
  const degInRasi = norm - rasi * 30;
  const part = Math.min(2, Math.floor((degInRasi + 1e-7) / 10));
  return ((rasi + part * 4) % 12) as ZodiacIndex;
}

/**
 * นวฤกษ์ (ฤกษ์ทั้ง 9) และ 27 นักษัตร (นักษัตรละ 13° 20' = 800 ลิปดา, บาทฤกษ์ละ 3° 20' = 200 ลิปดา)
 */
export function getRerkInfo(longitude: number): RerkInfo {
  const norm = normalizeDegrees(longitude);
  const totalArcMin = norm * 60;
  const nakshatraZeroIdx = Math.min(26, Math.floor((totalArcMin + 1e-7) / 800));
  const remInNakshatra = Math.max(0, totalArcMin - nakshatraZeroIdx * 800);
  const pada = (Math.min(3, Math.floor((remInNakshatra + 1e-7) / 200)) + 1) as 1 | 2 | 3 | 4;

  const rerkIndex = nakshatraZeroIdx % 9;
  const meta = RERK_9_META[rerkIndex];

  // คัณฑันตะ (Gandanta): รอยต่อราศีน้ำ-ไฟ (กรกฎ-สิงห์ 120°, พิจิก-ธนู 240°, มีน-เมษ 0°/360°) ในระยะ 3°20'
  const distToJunction = Math.min(
    norm,
    Math.abs(360 - norm),
    Math.abs(norm - 120),
    Math.abs(norm - 240)
  );
  const isGandanta = distToJunction <= 10 / 3;

  return {
    rerkIndex,
    rerkNameTh: meta.nameTh,
    rerkNameEn: meta.nameEn,
    rerkMeaningTh: meta.meaningTh,
    rulerPlanetId: meta.rulerPlanetId,
    nakshatraNumber: nakshatraZeroIdx + 1,
    nakshatraNameTh: NAKSHATRA_27_NAMES_TH[nakshatraZeroIdx],
    pada,
    isGandanta,
  };
}

