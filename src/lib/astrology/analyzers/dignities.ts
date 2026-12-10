import { PLANETARY_DIGNITIES_TABLE } from '../constants/zodiac';
import { DignityType, PlanetId, ZodiacIndex } from '../types';

export function evaluatePlanetDignities(
  planetId: PlanetId,
  rasi: ZodiacIndex,
  navamsaRasi: ZodiacIndex
): DignityType[] {
  const result: DignityType[] = [];
  const table = PLANETARY_DIGNITIES_TABLE[planetId];

  if (table) {
    if (table.kaset.includes(rasi)) result.push('kaset');
    if (table.maha_uch.includes(rasi)) result.push('maha_uch');
    if (table.racha_chok.includes(rasi)) result.push('racha_chok');
    if (table.maha_jak.includes(rasi)) result.push('maha_jak');
    if (table.chul_jak.includes(rasi)) result.push('chul_jak');
    if (table.thewi_chok.includes(rasi)) result.push('thewi_chok');
    if (table.pra.includes(rasi) && !table.kaset.includes(rasi)) result.push('pra');
    if (table.nich.includes(rasi) && !table.maha_uch.includes(rasi)) result.push('nich');
  }

  // วรโคตมนวางศ์ (Vargottama): ดาวสถิตในราศีเดียวกับนวางศ์จักร
  if (planetId !== 'L' && rasi === navamsaRasi) {
    result.push('warakotama');
  }

  return result;
}

