import { describe, expect, it } from 'vitest';
import {
  ASTRO_GLOSSARY,
  BirthInput,
  calculateNatalChart,
  findGlossaryEntry,
  stripAstroTokens,
} from '../index';

function extractAstroTokens(text: string): { key: string; label: string }[] {
  const matches: { key: string; label: string }[] = [];
  const regex = /\[\[([^|\]]+)\|([^\]]+)\]\]/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    matches.push({ key: match[1], label: match[2] });
  }
  return matches;
}

describe('Holistic 14-Point Character Portrait Engine', () => {
  const virgoStelliumInput: BirthInput = {
    name: 'กานต์',
    birthDate: '1982-09-18',
    birthTime: '07:30',
    unknownTime: false,
    latitude: 13.7563,
    longitude: 100.5018,
    locationName: 'กรุงเทพมหานคร (Bangkok)',
    dayCutAtSixAm: true,
    system: 'suriyayatra',
    transitDate: '2026-12-06',
  };

  const virgoAscLibraStelliumInput: BirthInput = {
    name: 'ณัฐ',
    birthDate: '1983-11-04',
    birthTime: '04:15',
    unknownTime: false,
    latitude: 13.7563,
    longitude: 100.5018,
    locationName: 'กรุงเทพมหานคร (Bangkok)',
    dayCutAtSixAm: true,
    system: 'suriyayatra',
    transitDate: '2026-12-06',
  };

  const sampleCases: BirthInput[] = [
    virgoStelliumInput,
    virgoAscLibraStelliumInput,
    {
      ...virgoAscLibraStelliumInput,
      system: 'lahiri',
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

  it('synthesizes Virgo Ascendant + Libra stellium chart and 1982-09-18 Virgo chart with accurate holistic highlights', () => {
    const virgoChart = calculateNatalChart(virgoStelliumInput);
    expect(virgoChart.ascendant.rasi).toBe(5);
    expect(virgoChart.sunSignRasi).toBe(5);
    expect(virgoChart.characterPortrait.snapshotBulletsTh[0]).toContain('ลัคนา (ล) อยู่ราศีกันย์');
    expect(virgoChart.characterPortrait.sections[1].badgeTh).toContain('ราศีเดียวกัน');
    expect(virgoChart.characterPortrait.clusterHighlightTh).toContain('[[stellium|ดาวกระจุกตัว]]');

    const libraStelliumChart = calculateNatalChart(virgoAscLibraStelliumInput);
    const portrait = libraStelliumChart.characterPortrait;

    // Virgo Ascendant (5 = ราศีกันย์) + Sidereal Libra stellium (6 = ราศีตุลย์: ๑, ๒, ๔, ๗)
    expect(libraStelliumChart.ascendant.rasi).toBe(5);
    const libraPlanets = libraStelliumChart.planets.filter((p) => p.rasi === 6);
    expect(libraPlanets.length).toBeGreaterThanOrEqual(3);

    expect(portrait.snapshotBulletsTh[0]).toContain('ลัคนา (ล) อยู่ราศีกันย์');
    expect(portrait.snapshotBulletsTh[3]).toContain('กระจุกอยู่แถวราศีตุลย์');
    expect(portrait.clusterHighlightTh).toContain('[[stellium|ดาวกระจุกตัว]]');
    expect(portrait.clusterHighlightTh).toContain('ราศีตุลย์');

    // Saturn 7 in Libra has Maha Uch dignity in classical Thai astrology
    expect(portrait.sections[7].leadQuoteTh).toBe('อดทน ≠ ไม่รู้สึก');
    expect(portrait.sections[7].paragraphsTh.join(' ')).toContain('[[dignity_maha_uch|มหาอุจจ์]]');
  });

  it('adapts cleanly when birth time is unknown (unknownTime: true) without claiming exact Ascendant degree', () => {
    const unknownChart = calculateNatalChart(sampleCases[3]);
    const portrait = unknownChart.characterPortrait;

    expect(portrait.snapshotBulletsTh[0]).toContain('ไม่ได้ระบุเวลาเกิด');
    expect(portrait.sections[0].titleTh).toContain('แกนหลัก');
    expect(portrait.sections[0].paragraphsTh[0]).toContain('[[sun_sign|');
    expect(portrait.oneSentenceSummaryTh).toContain('คนนี้คือคนที่');
  });

  it('produces complete 12 sections, 6 blind spots, 6 strength keywords, valid glossary tokens, and zero "เจ้าชะตา" across all charts', () => {
    for (const input of sampleCases) {
      const chart = calculateNatalChart(input);
      const p = chart.characterPortrait;
      const serialized = JSON.stringify(p);

      // Strict zero "เจ้าชะตา" rule
      expect(serialized).not.toContain('เจ้าชะตา');

      // Snapshot & Disclaimer
      expect(p.snapshotBulletsTh.length).toBeGreaterThanOrEqual(6);
      expect(p.snapshotBulletsTh.length).toBeLessThanOrEqual(7);
      expect(p.disclaimerTh).toBe(
        'หมายเหตุ: การอ่านต่อไปนี้เป็นการตีความจากภาพรวมทั้งกระดานตามหลักโหราศาสตร์ไทย ไม่เอาดาวดวงเดียวมาตัดสิน และไม่ใช่ข้อพิสูจน์ทางวิทยาศาสตร์เกี่ยวกับบุคลิกภาพนะ'
      );

      // Overview
      expect(p.overviewContrastQuoteTh).toMatch(/^ภายนอกดู.+แต่ข้างใน.+/);
      expect(p.overviewTraitsTh.length).toBeGreaterThanOrEqual(7);
      expect(p.overviewTraitsTh.length).toBeLessThanOrEqual(8);

      // 12 Sections
      expect(p.sections).toHaveLength(12);
      p.sections.forEach((sec, idx) => {
        expect(sec.number).toBe(idx + 1);
        expect(sec.titleTh.trim().length).toBeGreaterThan(5);
        expect(sec.paragraphsTh.length).toBeGreaterThanOrEqual(2);
      });

      // Specific section structural checks
      expect(p.sections[0].leadQuoteTh?.length).toBeGreaterThan(5);
      expect(p.sections[0].innerVoicesTh).toHaveLength(5);

      expect(p.sections[1].prosCons?.pros.length).toBeGreaterThanOrEqual(4);
      expect(p.sections[1].prosCons?.cons.length).toBeGreaterThanOrEqual(3);

      expect(p.sections[2].contrastPair).toBeDefined();
      expect(p.sections[2].bulletsTh).toHaveLength(5);

      expect(p.sections[4].innerVoicesTh).toHaveLength(4);
      expect(p.sections[4].prosCons?.pros.length).toBeGreaterThanOrEqual(3);

      expect(p.sections[5].innerVoicesTh?.length).toBeGreaterThanOrEqual(3);
      expect(p.sections[5].loopStepsTh?.length).toBeGreaterThanOrEqual(4);

      expect(p.sections[7].leadQuoteTh).toBe('อดทน ≠ ไม่รู้สึก');

      expect(p.sections[8].bulletsTh).toHaveLength(5);
      expect(p.sections[8].innerVoicesTh?.some((v) => v.includes('ฝ่ายพยายาม'))).toBe(true);

      const sec10Steps = p.sections[9].loopStepsTh ?? [];
      expect(sec10Steps.length).toBeGreaterThanOrEqual(4);
      expect(sec10Steps[sec10Steps.length - 1]).toContain('😂');

      expect(p.sections[10].paragraphsTh.join(' ')).toContain('ไม่เป็นไร');

      expect(p.sections[11].bulletsTh?.length).toBeGreaterThanOrEqual(8);
      expect(p.sections[11].bulletsTh?.length).toBeLessThanOrEqual(10);

      // Blind spots, strengths, growth & 1-sentence summary
      expect(p.blindSpots).toHaveLength(6);
      expect(p.strengthKeywordsTh).toHaveLength(6);
      expect(p.growthAdviceTh.trim().length).toBeGreaterThan(30);
      expect(p.oneSentenceSummaryTh.trim().length).toBeGreaterThan(30);

      // Plain string fields MUST NOT contain [[ or ]]
      const plainStrings: string[] = [
        ...p.snapshotBulletsTh,
        p.disclaimerTh,
        p.overviewContrastQuoteTh,
        ...p.overviewTraitsTh,
        ...p.strengthKeywordsTh,
        p.oneSentenceSummaryTh,
        ...p.blindSpots.map((b) => b.titleTh),
        ...p.sections.flatMap((s) => [
          s.titleTh,
          s.badgeTh ?? '',
          s.leadQuoteTh ?? '',
          ...(s.innerVoicesTh ?? []),
          ...(s.bulletsTh ?? []),
          ...(s.prosCons?.pros ?? []),
          ...(s.prosCons?.cons ?? []),
          s.contrastPair?.optionATh ?? '',
          s.contrastPair?.optionBTh ?? '',
          s.contrastPair?.verdictTh ?? '',
          ...(s.loopStepsTh ?? []),
        ]),
      ];

      for (const plain of plainStrings) {
        expect(plain, `Unexpected token bracket in plain field: "${plain}"`).not.toContain('[[');
        expect(plain, `Unexpected token bracket in plain field: "${plain}"`).not.toContain(']]');
      }

      // Rich string fields MUST have 100% valid ASTRO_GLOSSARY keys and clean stripAstroTokens output
      const richStrings: string[] = [
        p.clusterHighlightTh,
        p.growthAdviceTh,
        ...p.blindSpots.map((b) => b.detailTh),
        ...p.sections.flatMap((s) => s.paragraphsTh),
      ];

      let richTokenCount = 0;
      for (const rich of richStrings) {
        const stripped = stripAstroTokens(rich);
        expect(stripped, `Malformed bracket in "${rich}"`).not.toContain('[[');
        expect(stripped, `Malformed bracket in "${rich}"`).not.toContain(']]');

        const tokens = extractAstroTokens(rich);
        richTokenCount += tokens.length;
        for (const { key, label } of tokens) {
          expect(
            ASTRO_GLOSSARY[key],
            `Missing ASTRO_GLOSSARY key "${key}" in "${rich}"`
          ).toBeDefined();
          expect(findGlossaryEntry(key)?.key).toBe(key);
          expect(label.trim().length).toBeGreaterThan(0);
        }
      }

      expect(richTokenCount).toBeGreaterThan(25);
    }
  });

  it('sanitizes input.name if someone literally types "เจ้าชะตา"', () => {
    const chart = calculateNatalChart({
      ...virgoStelliumInput,
      name: 'เจ้าชะตา',
    });
    expect(JSON.stringify(chart.characterPortrait)).not.toContain('เจ้าชะตา');
  });
});
