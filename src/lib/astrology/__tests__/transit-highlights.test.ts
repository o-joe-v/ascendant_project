import { describe, expect, it } from 'vitest';
import {
  BirthInput,
  calculateNatalChart,
  calculateTransitHighlights,
  formatDurationThai,
  getHighlightPeriodWindow,
} from '../index';

const SAMPLE_INPUT: BirthInput = {
  name: 'ทดสอบ ไฮไลต์',
  birthDate: '1995-08-14',
  birthTime: '09:42',
  unknownTime: false,
  latitude: 13.7563,
  longitude: 100.5018,
  locationName: 'กรุงเทพมหานคร (Bangkok)',
  dayCutAtSixAm: true,
  system: 'suriyayatra',
  transitDate: '2026-12-10',
};

describe('Transit Highlights Engine (Weekly / Monthly / Yearly)', () => {
  it('computes accurate weekly, monthly, and yearly Thai date windows', () => {
    const weekly = getHighlightPeriodWindow('weekly', '2026-12-10'); // Thursday
    expect(weekly.windowStartDate).toBe('2026-12-07'); // Monday
    expect(weekly.windowEndDate).toBe('2026-12-13'); // Sunday

    const monthly = getHighlightPeriodWindow('monthly', '2026-12-10');
    expect(monthly.windowStartDate).toBe('2026-12-01');
    expect(monthly.windowEndDate).toBe('2026-12-31');

    const yearly = getHighlightPeriodWindow('yearly', '2026-12-10');
    expect(yearly.windowStartDate).toBe('2026-01-01');
    expect(yearly.windowEndDate).toBe('2026-12-31');
    expect(yearly.windowLabelTh).toContain('2569');
  });

  it('formats durations into natural Thai labels', () => {
    expect(formatDurationThai(2)).toBe('2 วัน');
    expect(formatDurationThai(30)).toContain('30 วัน');
    expect(formatDurationThai(180)).toContain('เดือน');
    expect(formatDurationThai(548)).toContain('1 ปี 6 เดือน');
  });

  it('generates grounded highlight events with valid start/end dates across all 3 periods', () => {
    const chart = calculateNatalChart(SAMPLE_INPUT);

    for (const period of ['weekly', 'monthly', 'yearly'] as const) {
      const bundle = calculateTransitHighlights(chart, period, '2026-12-10');
      expect(bundle.period).toBe(period);
      expect(bundle.events.length).toBeGreaterThan(0);

      for (const ev of bundle.events) {
        expect(ev.startDate <= ev.endDate).toBe(true);
        expect(ev.durationDays).toBeGreaterThanOrEqual(1);
        expect(ev.titleTh.length).toBeGreaterThan(0);
        expect(ev.impactSummaryTh.length).toBeGreaterThan(0);
        expect(ev.lifeEffectsTh.length).toBeGreaterThanOrEqual(2);
        expect(ev.adviceTh.length).toBeGreaterThan(0);
        expect(ev.house).toBeGreaterThanOrEqual(1);
        expect(ev.house).toBeLessThanOrEqual(12);
      }
    }
  });

  it('detects Rahu aspecting Ascendant (House 7) with exact duration window', () => {
    const chart = calculateNatalChart(SAMPLE_INPUT);
    // Find current transit Rahu rasi and synthesize a chart whose Ascendant is opposite (House 7)
    const rahuTransit = chart.transitPlanets.find((p) => p.id === '8')!;
    const oppositeAscRasi = ((rahuTransit.rasi + 6) % 12) as typeof chart.ascendant.rasi;
    const mockedChart = {
      ...chart,
      ascendant: { ...chart.ascendant, rasi: oppositeAscRasi },
    };

    const bundle = calculateTransitHighlights(mockedChart, 'yearly', '2026-12-10');
    const rahuAspectEvent = bundle.events.find(
      (ev) => ev.planetId === '8' && ev.house === 7
    );
    expect(rahuAspectEvent).toBeDefined();
    expect(rahuAspectEvent?.category).toBe('rahu_highlight');
    expect(rahuAspectEvent?.titleTh).toContain('เล็งลัคนา');
    expect(rahuAspectEvent?.durationDays).toBeGreaterThan(400);
  });

  it('works cleanly in both Suriyayatra and Lahiri calculation systems', () => {
    const lahiriChart = calculateNatalChart({ ...SAMPLE_INPUT, system: 'lahiri' });
    const bundle = calculateTransitHighlights(lahiriChart, 'monthly', '2026-12-10');
    expect(bundle.events.length).toBeGreaterThan(0);
  });
});
