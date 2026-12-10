import { evaluatePlanetDignities } from './analyzers/dignities';
import {
  buildHouses,
  buildTaksaSummary,
  computeTanuSetPlanetId,
  getHouseNumber,
} from './analyzers/houses-and-taksa';
import {
  getDrekkanaRasi,
  getNavamsaRasi,
  getRasiAndDegree,
  getRerkInfo,
} from './analyzers/varga-and-rerk';
import { calculateLahiriEphemeris, RawEphemerisPoint } from './calculators/lahiri';
import { calculateSuriyayatraEphemeris } from './calculators/suriyayatra';
import { HOUSE_META, PLANET_META, THAI_ZODIAC } from './constants/zodiac';
import {
  detectSpecialYogas,
  generateCoreReading,
  generateTransitAndMonthlyReadings,
  selectDominantPlanet,
} from './interpreter/rule-engine';
import { generateCharacterPortrait } from './interpreter/character-portrait';
import {
  BirthInput,
  NatalChartResult,
  PlanetPosition,
  TaksaEntry,
  ZodiacIndex,
} from './types';

function enrichPlanetPosition(
  raw: RawEphemerisPoint,
  anchorRasi: ZodiacIndex,
  birthTaksa: TaksaEntry[],
  transitTaksa: TaksaEntry[]
): PlanetPosition {
  const meta = PLANET_META[raw.id];
  const { rasi, degreeInRasi, arcMinute } = getRasiAndDegree(raw.longitude);
  const navamsaRasi = getNavamsaRasi(raw.longitude);
  const drekkanaRasi = getDrekkanaRasi(raw.longitude);
  const rerk = getRerkInfo(raw.longitude);
  const dignities = evaluatePlanetDignities(raw.id, rasi, navamsaRasi);

  const house = getHouseNumber(anchorRasi, rasi);
  const houseNameTh = HOUSE_META[house - 1].nameTh;

  // หาว่าดาวดวงนี้เป็นเจ้าเรือนภพใดบ้างเทียบจาก anchorRasi
  const ruledHouses: number[] = [];
  for (let h = 1; h <= 12; h++) {
    const hRasi = ((anchorRasi + h - 1) % 12) as ZodiacIndex;
    if (THAI_ZODIAC[hRasi].rulerPlanetId === raw.id) {
      ruledHouses.push(h);
    }
  }

  const isRetrograde = raw.speedDegPerDay < 0;
  let motionStatus: PlanetPosition['motionStatus'] = 'normal';
  if (raw.id !== '1' && raw.id !== '2' && raw.id !== 'L') {
    if (Math.abs(raw.speedDegPerDay) < 0.025) {
      motionStatus = 'stationary';
    } else if (raw.speedDegPerDay < 0) {
      motionStatus = 'retrograde';
    } else if (raw.id === '3' && raw.speedDegPerDay > 0.68 || raw.id === '4' && raw.speedDegPerDay > 1.45 || raw.id === '6' && raw.speedDegPerDay > 1.18) {
      motionStatus = 'fast';
    }
  }

  const taksaBirthRole = birthTaksa.find((t) => t.planetId === raw.id)?.role;
  const taksaTransitRole = transitTaksa.find((t) => t.planetId === raw.id)?.role;

  return {
    id: raw.id,
    thaiNumeral: meta.thaiNumeral,
    nameTh: meta.nameTh,
    nameEn: meta.nameEn,
    longitude: raw.longitude,
    rasi,
    degreeInRasi,
    arcMinute,
    speedDegPerDay: raw.speedDegPerDay,
    isRetrograde,
    motionStatus,
    house,
    houseNameTh,
    ruledHouses,
    dignities,
    navamsaRasi,
    drekkanaRasi,
    rerk,
    taksaBirthRole,
    taksaTransitRole,
  };
}

export function calculateNatalChart(input: BirthInput): NatalChartResult {
  const effectiveBirthTime = input.unknownTime ? '12:00' : input.birthTime || '09:42';
  const calcFn =
    input.system === 'suriyayatra'
      ? calculateSuriyayatraEphemeris
      : calculateLahiriEphemeris;

  const natalSnap = calcFn(
    input.birthDate,
    effectiveBirthTime,
    input.latitude,
    input.longitude
  );

  const transitSnap = calcFn(
    input.transitDate,
    '12:00',
    input.latitude,
    input.longitude
  );

  const taksa = buildTaksaSummary(
    input.birthDate,
    effectiveBirthTime,
    input.unknownTime,
    input.dayCutAtSixAm,
    input.transitDate
  );

  const ascRasiInfo = getRasiAndDegree(natalSnap.ascendantLon);
  const sunRaw = natalSnap.planets.find((p) => p.id === '1')!;
  const sunRasiInfo = getRasiAndDegree(sunRaw.longitude);

  const anchorRasi: ZodiacIndex = input.unknownTime ? sunRasiInfo.rasi : ascRasiInfo.rasi;

  const ascendant = enrichPlanetPosition(
    { id: 'L', longitude: natalSnap.ascendantLon, speedDegPerDay: 360 },
    anchorRasi,
    taksa.birthTaksa,
    taksa.transitTaksa
  );

  const planets = natalSnap.planets.map((p) =>
    enrichPlanetPosition(p, anchorRasi, taksa.birthTaksa, taksa.transitTaksa)
  );

  const transitPlanets = transitSnap.planets.map((p) =>
    enrichPlanetPosition(p, anchorRasi, taksa.birthTaksa, taksa.transitTaksa)
  );

  const houses = buildHouses(ascendant.rasi, planets, input.unknownTime);
  const tanuSetPlanetId = computeTanuSetPlanetId(anchorRasi, planets);
  const dominantPlanetId = selectDominantPlanet(anchorRasi, planets, tanuSetPlanetId);
  const specialYogas = detectSpecialYogas(anchorRasi, planets, input.unknownTime);

  const coreReading = generateCoreReading(
    input,
    ascendant,
    planets,
    houses,
    taksa,
    tanuSetPlanetId,
    dominantPlanetId,
    specialYogas
  );

  const characterPortrait = generateCharacterPortrait(
    input,
    ascendant,
    planets,
    houses,
    taksa,
    tanuSetPlanetId,
    dominantPlanetId
  );

  const { transitReading, monthlyForecasts } = generateTransitAndMonthlyReadings(
    input,
    ascendant,
    planets,
    transitPlanets,
    taksa
  );

  const moonPos = planets.find((p) => p.id === '2')!;

  return {
    input,
    sunriseTimeStr: natalSnap.sunriseTimeStr,
    ayanamsaDeg: natalSnap.ayanamsaDeg,
    ascendant,
    sunSignRasi: sunRasiInfo.rasi,
    moonSignRasi: moonPos.rasi,
    tanuSetPlanetId,
    dominantPlanetId,
    specialYogas,
    planets,
    transitPlanets,
    houses,
    taksa,
    coreReading,
    characterPortrait,
    transitReading,
    monthlyForecasts,
  };
}

export * from './types';
export * from './constants/zodiac';
export * from './constants/provinces';
export * from './constants/glossary';


export {
  calculateTransitHighlights,
  addDaysIso,
  formatThaiDateShort,
  formatDurationThai,
  getHighlightPeriodWindow,
} from './analyzers/transit-highlights';
