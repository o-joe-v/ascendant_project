import { describe, expect, it } from 'vitest';
import {
  BirthInput,
  calculateNatalChart,
} from '../index';
import {
  getDrekkanaRasi,
  getNavamsaRasi,
  getRerkInfo,
} from '../analyzers/varga-and-rerk';
import { evaluatePlanetDignities } from '../analyzers/dignities';
import { resolveAstrologicalDayCode } from '../analyzers/houses-and-taksa';
import { ANTO_NATHI_MINUTES } from '../calculators/suriyayatra';
import {
  decodeBirthInputFromParam,
  encodeBirthInputToParam,
} from '../../storage/url-codec';

describe('Thai Astrology Core Engine', () => {
  it('verifies Anto Nathi 12-sign table sums to exactly 1440 minutes (24 hours)', () => {
    expect(ANTO_NATHI_MINUTES).toHaveLength(12);
    const total = ANTO_NATHI_MINUTES.reduce((acc, v) => acc + v, 0);
    expect(total).toBe(1440);
  });

  it('computes Navamsa, Drekkana, and 9 Rerks accurately at sign & pada boundaries', () => {
    // 0°00' เมษ -> นวางศ์เมษ(0), ตรียางศ์เมษ(0), ทลิทโทฤกษ์ บาท 1 (อัศวินี)
    expect(getNavamsaRasi(0.1)).toBe(0);
    expect(getDrekkanaRasi(0.1)).toBe(0);
    const r0 = getRerkInfo(0.1);
    expect(r0.rerkNameTh).toBe('ทลิทโทฤกษ์');
    expect(r0.nakshatraNameTh).toBe('อัศวินี');
    expect(r0.pada).toBe(1);
    expect(r0.isGandanta).toBe(true);

    // 14°00' เมษ -> มหัทธโนฤกษ์ บาท 1 (ภรณี), ตรียางศ์ที่ 2 = สิงห์(4)
    const r14 = getRerkInfo(14.0);
    expect(r14.rerkNameTh).toBe('มหัทธโนฤกษ์');
    expect(r14.pada).toBe(1);
    expect(getDrekkanaRasi(14.0)).toBe(4);

    // 27°00' เมษ -> โจโรฤกษ์ บาท 1 (คร่อมราศีไฟ-ดิน)
    const r27 = getRerkInfo(27.0);
    expect(r27.rerkNameTh).toBe('โจโรฤกษ์');
    expect(r27.pada).toBe(1);

    // 30°30' (0°30' พฤษภ ธาตุดิน) -> นวางศ์เริ่มที่มังกร(9), โจโรฤกษ์ บาท 2
    expect(getNavamsaRasi(30.5)).toBe(9);
    expect(getRerkInfo(30.5).rerkNameTh).toBe('โจโรฤกษ์');
    expect(getRerkInfo(30.5).pada).toBe(2);

    // 60°30' (0°30' เมถุน ธาตุลม) -> นวางศ์เริ่มที่ตุลย์(6)
    expect(getNavamsaRasi(60.5)).toBe(6);

    // 90°30' (0°30' กรกฎ ธาตุน้ำ) -> นวางศ์เริ่มที่กรกฎ(3)
    expect(getNavamsaRasi(90.5)).toBe(3);

    // 359°30' (29°30' มีน) -> สมโณฤกษ์ บาท 4 (เรวดี), คัณฑันตะ
    const rEnd = getRerkInfo(359.5);
    expect(rEnd.rerkNameTh).toBe('สมโณฤกษ์');
    expect(rEnd.nakshatraNameTh).toBe('เรวดี');
    expect(rEnd.pada).toBe(4);
    expect(rEnd.isGandanta).toBe(true);
  });

  it('evaluates classical Thai planetary dignities and Vargottama accurately', () => {
    // พระอาทิตย์ (๑): เกษตรที่สิงห์(4), มหาอุจจ์ที่เมษ(0), นิจที่ตุลย์(6), ราชาโชคที่เมถุน(2)
    expect(evaluatePlanetDignities('1', 4, 1)).toContain('kaset');
    expect(evaluatePlanetDignities('1', 0, 0)).toEqual(
      expect.arrayContaining(['maha_uch', 'warakotama'])
    );
    expect(evaluatePlanetDignities('1', 6, 8)).toContain('nich');
    expect(evaluatePlanetDignities('1', 2, 7)).toContain('racha_chok');

    // พระพฤหัสบดี (๕): มหาอุจจ์ที่กรกฎ(3), ราชาโชคที่เมษ(0), เกษตรที่มีน(11)
    expect(evaluatePlanetDignities('5', 3, 4)).toContain('maha_uch');
    expect(evaluatePlanetDignities('5', 0, 1)).toContain('racha_chok');
    expect(evaluatePlanetDignities('5', 11, 11)).toEqual(
      expect.arrayContaining(['kaset', 'warakotama'])
    );
  });

  it('handles 06:00 AM Thai astrological day cut-off and Wednesday day/night (Rahu 8)', () => {
    // 2026-12-02 คือวันพุธ
    expect(resolveAstrologicalDayCode('2026-12-02', '10:30', false, true)).toBe(4); // พุธกลางวัน
    expect(resolveAstrologicalDayCode('2026-12-02', '20:15', false, true)).toBe(8); // พุธกลางคืน (พระราหู)

    // 2026-12-03 คือวันพฤหัสบดี เวลา 03:30 น. (ก่อน 06:00 น.)
    // หากตัดวัน 06:00 น. จะยังนับเป็นคืนวันพุธ = พุธกลางคืน (8)
    expect(resolveAstrologicalDayCode('2026-12-03', '03:30', false, true)).toBe(8);
    // หากตัดวัน 00:00 น. สากล จะนับเป็นวันพฤหัสบดี (5)
    expect(resolveAstrologicalDayCode('2026-12-03', '03:30', false, false)).toBe(5);
  });

  it('calculates full Natal Chart in both Suriyayatra and Lahiri systems with distinct Ketu logic', () => {
    const baseInput: BirthInput = {
      name: 'ทดสอบ ดวงไทย',
      birthDate: '1995-08-14',
      birthTime: '09:42',
      unknownTime: false,
      latitude: 13.7563,
      longitude: 100.5018,
      locationName: 'กรุงเทพมหานคร (Bangkok)',
      dayCutAtSixAm: true,
      system: 'suriyayatra',
      transitDate: '2026-12-04',
    };

    const suriyaChart = calculateNatalChart(baseInput);
    const lahiriChart = calculateNatalChart({ ...baseInput, system: 'lahiri' });

    expect(suriyaChart.planets).toHaveLength(10);
    expect(suriyaChart.houses).toHaveLength(12);
    expect(suriyaChart.monthlyForecasts).toHaveLength(12);

    // ในระบบลาหิรี ราหู(8) และเกตุ(9) ต้องอยู่ตรงข้ามกัน 180 องศาเสมอ
    const lRahu = lahiriChart.planets.find((p) => p.id === '8')!;
    const lKetu = lahiriChart.planets.find((p) => p.id === '9')!;
    const diffLahiri = Math.abs(((lKetu.longitude - lRahu.longitude + 360) % 360) - 180);
    expect(diffLahiri).toBeLessThan(0.01);

    // ในระบบสุริยยาตร์ เกตุไทย(9) คำนวณอิสระจากหรคุณ
    const sKetu = suriyaChart.planets.find((p) => p.id === '9')!;
    expect(sKetu.longitude).toBeGreaterThanOrEqual(0);
    expect(sKetu.longitude).toBeLessThan(360);

    // ตรวจสอบทักษาวันจันทร์ (14 ส.ค. 1995 เวลา 09:42 คือวันจันทร์ -> บริวาร=2, กาลกิณี=1 อาทิตย์)
    expect(suriyaChart.taksa.astrologicalDayCode).toBe(2);
    const kalakini = suriyaChart.taksa.birthTaksa.find((t) => t.role === 'kalakini')!;
    expect(kalakini.planetId).toBe('1');
  });

  it('round-trips BirthInput with Thai characters through Stateless URL Codec cleanly', () => {
    const sample: BirthInput = {
      name: 'คุณอริยะ โหราไทย',
      birthDate: '1995-08-14',
      birthTime: '09:42',
      unknownTime: false,
      latitude: 18.7883,
      longitude: 98.9853,
      locationName: 'เชียงใหม่ (Chiang Mai)',
      dayCutAtSixAm: true,
      system: 'lahiri',
      transitDate: '2026-12-04',
    };

    const token = encodeBirthInputToParam(sample);
    const decoded = decodeBirthInputFromParam(token);
    expect(decoded).toEqual(sample);
  });
});

