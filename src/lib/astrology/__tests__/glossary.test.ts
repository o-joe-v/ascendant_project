import { describe, expect, it } from 'vitest';
import {
  ASTRO_GLOSSARY,
  BirthInput,
  calculateNatalChart,
  findGlossaryEntry,
  stripAstroTokens,
} from '../index';

const REQUIRED_GLOSSARY_KEYS = [
  'suriyayatra',
  'lahiri',
  'samphut',
  'ayanamsa',
  'sunrise_uthai',
  'day_cut_6am',
  'age_going_into',
  'chart_epae',
  'chart_grid',
  'ascendant',
  'sun_sign',
  'tanu_lak',
  'tanu_set',
  'planet_1',
  'planet_2',
  'planet_3',
  'planet_4',
  'planet_5',
  'planet_6',
  'planet_7',
  'planet_8',
  'planet_9',
  'planet_0',
  'house_1',
  'house_2',
  'house_3',
  'house_4',
  'house_5',
  'house_6',
  'house_7',
  'house_8',
  'house_9',
  'house_10',
  'house_11',
  'house_12',
  'dignity_kaset',
  'dignity_maha_uch',
  'dignity_racha_chok',
  'dignity_maha_jak',
  'dignity_chul_jak',
  'dignity_thewi_chok',
  'dignity_pra',
  'dignity_nich',
  'dignity_warakotama',
  'navamsa',
  'drekkana',
  'rerk_0',
  'rerk_1',
  'rerk_2',
  'rerk_3',
  'rerk_4',
  'rerk_5',
  'rerk_6',
  'rerk_7',
  'rerk_8',
  'nakshatra_27',
  'pada_rerk',
  'gandanta',
  'taksa_system',
  'taksa_boriwan',
  'taksa_ayu',
  'taksa_det',
  'taksa_si',
  'taksa_mula',
  'taksa_utsaha',
  'taksa_montri',
  'taksa_kalakini',
  'taksa_transit',
  'motion_retrograde',
  'motion_stationary',
  'motion_fast',
  'transit_stars',
  'yoga_pathum',
  'yoga_chankrusuriya',
  'aspect_kum',
  'aspect_leng',
  'aspect_trikon',
  'aspect_chatukon',
  'stellium',
  'ku_mit',
  'ku_that',
  'ku_sompon',
  'ku_satru',
];

function extractAstroTokens(text: string): { key: string; label: string }[] {
  const matches: { key: string; label: string }[] = [];
  const regex = /\[\[([^|\]]+)\|([^\]]+)\]\]/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    matches.push({ key: match[1], label: match[2] });
  }
  return matches;
}

describe('Thai Astrology Glossary & Duang2027 Plain-Thai Copy', () => {
  it('contains all required ~70+ glossary keys with complete plain-Thai definitions and analogies', () => {
    expect(Object.keys(ASTRO_GLOSSARY).length).toBeGreaterThanOrEqual(75);

    for (const key of REQUIRED_GLOSSARY_KEYS) {
      const entry = ASTRO_GLOSSARY[key];
      expect(entry, `Missing glossary key: ${key}`).toBeDefined();
      expect(entry.key).toBe(key);
      expect(entry.termTh.trim().length).toBeGreaterThan(0);
      expect(entry.categoryLabelTh.trim().length).toBeGreaterThan(0);
      expect(entry.shortDefTh.trim().length).toBeGreaterThan(10);
      expect(entry.analogyTh.trim().length).toBeGreaterThan(10);
    }
  });

  it('strips [[termKey|label]] tokens cleanly via stripAstroTokens', () => {
    const sample =
      'จุดเริ่มต้นของมะลิอยู่ที่ [[ascendant|ลัคนาราศีสิงห์]] มี [[planet_1|ดาวอาทิตย์ (๑)]] และ [[taksa_si|ศรีจร]] หนุนดวง';
    expect(stripAstroTokens(sample)).toBe(
      'จุดเริ่มต้นของมะลิอยู่ที่ ลัคนาราศีสิงห์ มี ดาวอาทิตย์ (๑) และ ศรีจร หนุนดวง'
    );
    expect(stripAstroTokens('ข้อความธรรมดาไม่มีโทเคน')).toBe('ข้อความธรรมดาไม่มีโทเคน');
    expect(stripAstroTokens('')).toBe('');
  });

  it('resolves exact keys, aliases, and Thai terms via findGlossaryEntry', () => {
    expect(findGlossaryEntry('suriyayatra')?.key).toBe('suriyayatra');
    expect(findGlossaryEntry('  dignity_kaset  ')?.key).toBe('dignity_kaset');
    expect(findGlossaryEntry('planet_L')?.key).toBe('ascendant');
    expect(findGlossaryEntry('yoga_chankurusuriya')?.key).toBe('yoga_chankrusuriya');

    // Match by exact termTh & common Thai variations
    expect(findGlossaryEntry('ลัคนา')?.key).toBe('ascendant');
    expect(findGlossaryEntry('ภพกัมมะ')?.key).toBe('house_10');
    expect(findGlossaryEntry('เรือนกดุมพะ')?.key).toBe('house_2');
    expect(findGlossaryEntry('ดาวพฤหัสฯ (๕)')?.key).toBe('planet_5');
    expect(findGlossaryEntry('พระอาทิตย์ (๑)')?.key).toBe('planet_1');
    expect(findGlossaryEntry('ศรีจร')?.key).toBe('taksa_si');
    expect(findGlossaryEntry('มนตรีจร')?.key).toBe('taksa_montri');
    expect(findGlossaryEntry('กาลกิณีจร')?.key).toBe('taksa_kalakini');
    expect(findGlossaryEntry('นว.')?.key).toBe('navamsa');
    expect(findGlossaryEntry('พ.')?.key).toBe('motion_retrograde');
    expect(findGlossaryEntry('ดาวชุมนุม')?.key).toBe('stellium');
    expect(findGlossaryEntry('ดาวกระจุกตัว')?.key).toBe('stellium');
    expect(findGlossaryEntry('ดาวคู่มิตร')?.key).toBe('ku_mit');
    expect(findGlossaryEntry('คู่มิตร')?.key).toBe('ku_mit');
    expect(findGlossaryEntry('ดาวคู่ธาตุ')?.key).toBe('ku_that');
    expect(findGlossaryEntry('ดาวคู่สมพล')?.key).toBe('ku_sompon');
    expect(findGlossaryEntry('ดาวคู่ศัตรู')?.key).toBe('ku_satru');
    expect(findGlossaryEntry('ดาวคู่ขัดแย้ง')?.key).toBe('ku_satru');

    for (const pairKey of ['stellium', 'ku_mit', 'ku_that', 'ku_sompon', 'ku_satru']) {
      expect(ASTRO_GLOSSARY[pairKey].analogyTh).toContain('เปรียบเหมือน');
      expect(ASTRO_GLOSSARY[pairKey].tipTh?.trim().length).toBeGreaterThan(10);
    }

    expect(findGlossaryEntry('')).toBeUndefined();
    expect(findGlossaryEntry('unknown_xyz_nonexistent')).toBeUndefined();
  });

  it('ensures every [[key|label]] token emitted by calculateNatalChart resolves in ASTRO_GLOSSARY and never uses "เจ้าชะตา"', () => {
    const cases: BirthInput[] = [
      {
        name: 'มะลิ',
        birthDate: '1995-08-14',
        birthTime: '09:42',
        unknownTime: false,
        latitude: 13.7563,
        longitude: 100.5018,
        locationName: 'กรุงเทพมหานคร (Bangkok)',
        dayCutAtSixAm: true,
        system: 'suriyayatra',
        transitDate: '2026-12-06',
      },
      {
        name: '',
        birthDate: '1995-08-14',
        birthTime: '12:00',
        unknownTime: true,
        latitude: 18.7883,
        longitude: 98.9853,
        locationName: 'เชียงใหม่ (Chiang Mai)',
        dayCutAtSixAm: false,
        system: 'lahiri',
        transitDate: '2026-04-15',
      },
      {
        name: 'ต้นน้ำ',
        birthDate: '1990-04-18',
        birthTime: '05:20',
        unknownTime: false,
        latitude: 7.8804,
        longitude: 98.3923,
        locationName: 'ภูเก็ต (Phuket)',
        dayCutAtSixAm: true,
        system: 'suriyayatra',
        transitDate: '2026-08-20',
      },
      {
        name: 'แพรว',
        birthDate: '2001-01-16',
        birthTime: '21:15',
        unknownTime: false,
        latitude: 16.4419,
        longitude: 102.836,
        locationName: 'ขอนแก่น (Khon Kaen)',
        dayCutAtSixAm: true,
        system: 'lahiri',
        transitDate: '2027-02-10',
      },
    ];

    for (const input of cases) {
      const chart = calculateNatalChart(input);
      const serialized = JSON.stringify(chart);

      // Must never use stiff "เจ้าชะตา"
      expect(serialized).not.toContain('เจ้าชะตา');

      // Check personalized name addressing
      if (input.name?.trim()) {
        expect(chart.coreReading.heroSummaryTh).toContain(input.name.trim());
      } else {
        expect(chart.coreReading.heroSummaryTh).toContain('คุณ');
      }

      // Plain-text fields MUST NOT contain [[ or ]] brackets
      const plainFields = [
        chart.coreReading.heroTitleTh,
        chart.coreReading.dominantLabelTh,
        chart.coreReading.elementSummaryTh,
        chart.coreReading.lifeThemeTh,
        chart.transitReading.periodTitleTh,
        chart.transitReading.overallTagTh,
        chart.transitReading.luckyDirectionTh,
        ...chart.specialYogas.map((y) => y.nameTh),
        ...chart.monthlyForecasts.map((m) => m.tagTh),
        ...chart.characterPortrait.snapshotBulletsTh,
        chart.characterPortrait.disclaimerTh,
        chart.characterPortrait.overviewContrastQuoteTh,
        ...chart.characterPortrait.overviewTraitsTh,
        ...chart.characterPortrait.strengthKeywordsTh,
        chart.characterPortrait.oneSentenceSummaryTh,
        ...chart.characterPortrait.blindSpots.map((b) => b.titleTh),
        ...chart.characterPortrait.sections.map((s) => s.titleTh),
      ];
      for (const plain of plainFields) {
        expect(plain).not.toContain('[[');
        expect(plain).not.toContain(']]');
      }

      // Rich-text fields MUST emit valid [[key|label]] tokens that all resolve in ASTRO_GLOSSARY
      const richFields = [
        chart.coreReading.heroSummaryTh,
        ...chart.coreReading.cards.map((c) => c.bodyTh),
        chart.transitReading.summaryTh,
        ...chart.transitReading.cards.map((c) => c.bodyTh),
        chart.transitReading.remedyTextTh,
        chart.taksa.remedyAdviceTh,
        ...chart.specialYogas.map((y) => y.descriptionTh),
        ...chart.monthlyForecasts.map((m) => m.textTh),
        chart.characterPortrait.clusterHighlightTh,
        chart.characterPortrait.growthAdviceTh,
        ...chart.characterPortrait.blindSpots.map((b) => b.detailTh),
        ...chart.characterPortrait.sections.flatMap((s) => s.paragraphsTh),
      ];

      let totalTokensFound = 0;
      for (const rich of richFields) {
        // Ensure no malformed unmatched brackets
        const stripped = stripAstroTokens(rich);
        expect(stripped).not.toContain('[[');
        expect(stripped).not.toContain(']]');

        const tokens = extractAstroTokens(rich);
        totalTokensFound += tokens.length;
        for (const { key, label } of tokens) {
          expect(
            ASTRO_GLOSSARY[key],
            `Unresolved token key "${key}" in "${rich}"`
          ).toBeDefined();
          expect(findGlossaryEntry(key)?.key).toBe(key);
          expect(label.trim().length).toBeGreaterThan(0);
        }
      }

      expect(totalTokensFound).toBeGreaterThan(25);
    }
  });
});
