import {
  DIGNITY_LABELS,
  EN_MONTHS_SHORT,
  HOUSE_META,
  PLANET_META,
  THAI_MONTHS_FULL,
  THAI_MONTHS_SHORT,
  THAI_ZODIAC,
} from '../constants/zodiac';
import {
  BirthInput,
  HouseDetail,
  MonthlyForecastItem,
  PlanetId,
  PlanetPosition,
  ReadingTopicCard,
  TaksaSummary,
  ZodiacIndex,
} from '../types';
import { getHouseNumber } from '../analyzers/houses-and-taksa';

function getDisplayName(input: BirthInput): string {
  const trimmed = input.name?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : 'คุณ';
}

export function detectSpecialYogas(
  ascRasi: ZodiacIndex,
  planets: PlanetPosition[],
  unknownTime: boolean
): { nameTh: string; descriptionTh: string }[] {
  const yogas: { nameTh: string; descriptionTh: string }[] = [];

  const getHouse = (pid: PlanetId) =>
    planets.find((p) => p.id === pid)?.house ?? 1;
  const getPlanet = (pid: PlanetId) => planets.find((p) => p.id === pid);

  // 1. ปทุมเกณฑ์ (จันทร์อยู่ภพ 4 หรือ พฤหัส-ศุกร์เรียงมุมหนุนลัคน์)
  if (!unknownTime) {
    const hMoon = getHouse('2');
    const hJup = getHouse('5');
    const hVen = getHouse('6');
    if (hMoon === 4 || ([1, 4, 5, 9, 11].includes(hJup) && [1, 3, 4, 7].includes(hVen))) {
      yogas.push({
        nameTh: 'ปทุมเกณฑ์ • มีเสน่ห์คนเมตตา',
        descriptionTh:
          'พื้นดวงมีเกณฑ์ [[yoga_pathum|ปทุมเกณฑ์]] โอบอุ้มลัคนา ไปที่ไหนก็มักมีผู้ใหญ่เอ็นดูและคนรอบข้างพร้อมยื่นมือช่วยเสมอ',
      });
    }

    // 2. จันทร์ครุสุริยา (ดาว ๑, ๒, ๕ สถิตในเรือนทวาร เมษ, กรกฎ, ตุลย์, มังกร)
    const charaSigns: ZodiacIndex[] = [0, 3, 6, 9];
    const p1 = getPlanet('1');
    const p2 = getPlanet('2');
    const p5 = getPlanet('5');
    if (
      p1 &&
      p2 &&
      p5 &&
      charaSigns.includes(p1.rasi) &&
      charaSigns.includes(p2.rasi) &&
      charaSigns.includes(p5.rasi)
    ) {
      yogas.push({
        nameTh: 'จันทร์ครุสุริยา • พลิกโจทย์ยากเป็นโอกาสใหญ่',
        descriptionTh:
          'ได้เกณฑ์ [[yoga_chankrusuriya|จันทร์ครุสุริยา]] เป็นคนหัวไว มองเกมขาด เวลาเจอเรื่องท้าทายมักตั้งหลักพลิกกลับมาเติบโตได้ยิ่งใหญ่กว่าเดิม',
      });
    }
  }

  // 3. ดาวมาตรฐานสูง (เกษตร / มหาอุจจ์ / ราชาโชค / วรโคตมนวางศ์)
  const strongPlanets = planets.filter(
    (p) =>
      p.dignities.includes('kaset') ||
      p.dignities.includes('maha_uch') ||
      p.dignities.includes('racha_chok') ||
      p.dignities.includes('warakotama')
  );

  if (strongPlanets.length > 0) {
    const top = strongPlanets[0];
    const topDigKey = top.dignities[0];
    const topDig = DIGNITY_LABELS[topDigKey].labelTh;
    const shortName = PLANET_META[top.id].shortNameTh;
    yogas.push({
      nameTh: `ดาว${shortName}เป็น${topDig} • แต้มต่อประจำตัว`,
      descriptionTh: `มี [[planet_${top.id}|ดาว${shortName} (${top.thaiNumeral})]] ได้ตำแหน่ง [[dignity_${topDigKey}|${topDig}]] อยู่ใน [[house_${top.house}|ภพ${top.houseNameTh}]] ช่วยหนุนเรื่อง${PLANET_META[top.id].archetypeKeywordTh}ให้โดดเด่นและพึ่งพาได้จริง`,
    });
  }

  if (yogas.length === 0) {
    const ascMeta = THAI_ZODIAC[ascRasi];
    yogas.push({
      nameTh: `สมดุล${ascMeta.elementLabelTh} • โตด้วยฝีมือตัวเอง`,
      descriptionTh: `${ascMeta.archetypeTh} ยิ่งลงมือทำสม่ำเสมอและค่อยๆ เก็บชั่วโมงบิน จะยิ่งสร้างความมั่นคงที่น่าภูมิใจด้วยตัวเอง`,
    });
  }

  return yogas;
}

export function selectDominantPlanet(
  ascRasi: ZodiacIndex,
  planets: PlanetPosition[],
  tanuSetId: PlanetId
): PlanetId {
  let bestId: PlanetId = THAI_ZODIAC[ascRasi].rulerPlanetId;
  let bestScore = -1;

  for (const p of planets) {
    if (p.id === '0' || p.id === '9') continue;
    let score = 0;
    for (const d of p.dignities) {
      score += DIGNITY_LABELS[d].powerScore * 2;
    }
    if ([1, 4, 7, 10].includes(p.house)) score += 4; // เกณฑ์ / จตุโกณลัคน์
    if ([5, 9, 11].includes(p.house)) score += 3;    // ตรีโกณ / ลาภะ
    if (p.id === THAI_ZODIAC[ascRasi].rulerPlanetId) score += 3;
    if (p.id === tanuSetId) score += 2;

    if (score > bestScore) {
      bestScore = score;
      bestId = p.id;
    }
  }

  return bestId;
}

export function generateCoreReading(
  input: BirthInput,
  ascendant: PlanetPosition,
  planets: PlanetPosition[],
  houses: HouseDetail[],
  taksa: TaksaSummary,
  tanuSetId: PlanetId,
  dominantId: PlanetId,
  specialYogas: { nameTh: string; descriptionTh: string }[]
) {
  const userName = getDisplayName(input);
  const sunPos = planets.find((p) => p.id === '1')!;
  const ascMeta = THAI_ZODIAC[ascendant.rasi];
  const sunMeta = THAI_ZODIAC[sunPos.rasi];
  const tanuHouse = houses[0];
  const kudumpaHouse = houses[1];
  const patniHouse = houses[6];
  const kammaHouse = houses[9];
  const laphaHouse = houses[10];

  const domPos = planets.find((p) => p.id === dominantId) ?? sunPos;
  const domDignity =
    domPos.dignities.length > 0
      ? DIGNITY_LABELS[domPos.dignities[0]].labelTh
      : `ภพ${domPos.houseNameTh}`;

  const ownerPrefix = input.name?.trim() ? `ดวงของ${userName} — ` : '';
  const heroTitleTh = input.unknownTime
    ? `${ownerPrefix}${sunMeta.fullNameTh} • ${sunMeta.archetypeTh}`
    : `${ownerPrefix}ลัคนา${ascMeta.nameTh} • ${ascMeta.archetypeTh}`;

  const sunLordMeta = PLANET_META[sunMeta.rulerPlanetId];
  const tanuLordMeta = PLANET_META[tanuHouse.rulerPlanetId];
  const tanuSetMeta = PLANET_META[tanuSetId];

  const heroSummaryTh = input.unknownTime
    ? `${userName}เกิดใน [[sun_sign|${sunMeta.fullNameTh}]] (${sunMeta.elementLabelTh}) มี [[planet_${sunMeta.rulerPlanetId}|ดาว${sunLordMeta.shortNameTh} (${sunLordMeta.thaiNumeral})]] เป็น [[house_lord|ดาวเจ้าเรือน]] คู่กับพลังของ [[rerk_${sunPos.rerk.rerkIndex}|${sunPos.rerk.rerkNameTh}]] ([[nakshatra_27|ดาวฤกษ์${sunPos.rerk.nakshatraNameTh}]] [[pada_rerk|บาท ${sunPos.rerk.pada}]]) ทำให้${userName}มีจุดเด่นเรื่อง${sunLordMeta.archetypeKeywordTh} เวลามุ่งมั่นตั้งใจทำอะไรแล้วไม่ค่อยยอมแพ้ครึ่งทาง ลองโฟกัสทีละเรื่องและแบ่งจังหวะพักใจบ้าง จะทำให้งานออกมาดีโดยไม่ล้าเกินไป`
    : `จุดเริ่มต้นชีวิตของ${userName}อยู่ที่ [[ascendant|ลัคนา${ascMeta.fullNameTh}]] (${ascMeta.elementLabelTh}) ได้สไตล์ความถนัดแบบ [[rerk_${ascendant.rerk.rerkIndex}|${ascendant.rerk.rerkNameTh}]] ([[nakshatra_27|ดาวฤกษ์${ascendant.rerk.nakshatraNameTh}]] [[pada_rerk|บาท ${ascendant.rerk.pada}]]) ตัวตนหลักขับเคลื่อนด้วย [[planet_${tanuHouse.rulerPlanetId}|ดาว${tanuLordMeta.shortNameTh} (${tanuLordMeta.thaiNumeral})]] ที่เป็น [[tanu_lak|ดาวตนุลัคน์]] แล้วขยับไปอยู่ใน [[house_${tanuHouse.rulerInHouse}|ภพ${tanuHouse.rulerInHouseNameTh}]] ใจของ${userName}เลยมักผูกพันและทุ่มเทให้กับเรื่อง${HOUSE_META[tanuHouse.rulerInHouse - 1].meaningTh} ส่วนลึกๆ ข้างในมี [[planet_${tanuSetId}|ดาว${tanuSetMeta.shortNameTh} (${tanuSetMeta.thaiNumeral})]] เป็น [[tanu_set|ดาวตนุเศษ]] คอยเป็นเสียงในใจที่ช่วยเตือนสติและเติมเสน่ห์เฉพาะตัว`;

  const kammaRulerMeta = PLANET_META[kammaHouse.rulerPlanetId];
  const kudumpaRulerMeta = PLANET_META[kudumpaHouse.rulerPlanetId];
  const laphaRulerMeta = PLANET_META[laphaHouse.rulerPlanetId];
  const patniRulerMeta = PLANET_META[patniHouse.rulerPlanetId];
  const kalakiniBirth = taksa.birthTaksa.find((t) => t.role === 'kalakini')!;
  const siBirth = taksa.birthTaksa.find((t) => t.role === 'si')!;
  const siBirthMeta = PLANET_META[siBirth.planetId];
  const kalaBirthMeta = PLANET_META[kalakiniBirth.planetId];

  const careerTip = [6, 8, 12].includes(kammaHouse.rulerInHouse)
    ? 'ลองจับงานสายแก้โจทย์เฉพาะทาง งานเบื้องหลัง หรืองานออนไลน์ต่างถิ่น จะกลายเป็นจุดขายที่คนอื่นเลียนแบบยาก'
    : 'ค่อยๆ สะสมพอร์ตผลงานและกล้าเสนอไอเดียในจังหวะสำคัญ จะยิ่งสร้างชื่อเสียงและมีคนไว้ใจให้ดูแลงานใหญ่';

  const cards: ReadingTopicCard[] = [
    {
      id: 'career',
      titleTh: 'การงานและสิ่งที่ถนัด',
      titleEn: 'Career',
      subtitleTh: `ภพกัมมะ (${THAI_ZODIAC[kammaHouse.rasi].nameTh}) • ดาว${kammaRulerMeta.shortNameTh} (${kammaRulerMeta.thaiNumeral})`,
      icon: 'work_outline',
      bodyTh: `เรื่องงานของ${userName}ดูแลโดย [[planet_${kammaHouse.rulerPlanetId}|ดาว${kammaRulerMeta.shortNameTh} (${kammaRulerMeta.thaiNumeral})]] ซึ่งเป็น [[house_lord|ดาวเจ้าเรือน]] ของ [[house_10|ภพกัมมะ]] และไปเชื่อมกับ [[house_${kammaHouse.rulerInHouse}|ภพ${kammaHouse.rulerInHouseNameTh}]] งานที่เข้ามือเป็นพิเศษจึงเกี่ยวกับ${kammaRulerMeta.archetypeKeywordTh} ควบคู่กับเรื่อง${HOUSE_META[kammaHouse.rulerInHouse - 1].meaningTh} ${careerTip}`,
    },
    {
      id: 'wealth',
      titleTh: 'การเงินและช่องทางรายได้',
      titleEn: 'Wealth',
      subtitleTh: `ภพกดุมพะ (${THAI_ZODIAC[kudumpaHouse.rasi].nameTh}) • ดาว${kudumpaRulerMeta.shortNameTh} (${kudumpaRulerMeta.thaiNumeral})`,
      icon: 'account_balance_wallet',
      bodyTh: `กระเป๋าเงินของ${userName}ผูกอยู่กับ [[planet_${kudumpaHouse.rulerPlanetId}|ดาว${kudumpaRulerMeta.shortNameTh} (${kudumpaRulerMeta.thaiNumeral})]] ใน [[house_2|ภพกดุมพะ]] ที่ขยับไปอยู่ [[house_${kudumpaHouse.rulerInHouse}|ภพ${kudumpaHouse.rulerInHouseNameTh}]] เสริมด้วยดาวโชคลาภ [[planet_${laphaHouse.rulerPlanetId}|ดาว${laphaRulerMeta.shortNameTh} (${laphaRulerMeta.thaiNumeral})]] ใน [[house_${laphaHouse.rulerInHouse}|ภพ${laphaHouse.rulerInHouseNameTh}]] เงินมักไหลเข้ามาจาก${kudumpaRulerMeta.archetypeKeywordTh} แบ่งเงินเก็บเป็นก้อนอัตโนมัติทุกเดือนตามพลัง [[taksa_si|ศรีกำเนิด]] จะช่วยต่อยอดเงินออมให้นิ่งและอุ่นใจขึ้นมาก`,
    },
    {
      id: 'love',
      titleTh: 'ความรักและคนข้างกาย',
      titleEn: 'Love',
      subtitleTh: `ภพปัตนิ (${THAI_ZODIAC[patniHouse.rasi].nameTh}) • ดาว${patniRulerMeta.shortNameTh} (${patniRulerMeta.thaiNumeral})`,
      icon: 'favorite_border',
      bodyTh: `มุมความรักและพาร์ตเนอร์ใน [[house_7|ภพปัตนิ]] มี [[planet_${patniHouse.rulerPlanetId}|ดาว${patniRulerMeta.shortNameTh} (${patniRulerMeta.thaiNumeral})]] คอยดูแลและไปอยู่ใน [[house_${patniHouse.rulerInHouse}|ภพ${patniHouse.rulerInHouseNameTh}]] คนที่เข้ามาคลิกกับ${userName}มักมีเสน่ห์ด้าน${patniRulerMeta.archetypeKeywordTh} และเชื่อมโยงกันผ่านเรื่อง${HOUSE_META[patniHouse.rulerInHouse - 1].meaningTh} เปิดใจคุยความต้องการกันตรงๆ ด้วยคำพูดนุ่มๆ และเว้นพื้นที่ส่วนตัวให้กัน จะคบกันได้สบายใจยาวนาน`,
    },
    {
      id: 'strengths',
      titleTh: 'แต้มต่อและจุดที่ควรเช็ก',
      titleEn: 'Strengths',
      subtitleTh: `ศรีวันเกิด (${siBirth.thaiNumeral}) • กาลกิณีวันเกิด (${kalakiniBirth.thaiNumeral})`,
      icon: 'balance',
      bodyTh: `แต้มต่อธรรมชาติของ${userName}มาจาก [[planet_${siBirth.planetId}|ดาว${siBirthMeta.shortNameTh} (${siBirth.thaiNumeral})]] ที่เป็น [[taksa_si|ศรีวันเกิด]] ในผัง [[taksa_birth|ทักษากำเนิด]] ช่วยให้เรื่อง${siBirthMeta.archetypeKeywordTh}ราบรื่นและมีคนเอ็นดู ส่วนจุดที่ควรผ่อนจังหวะมาเช็กซ้ำคือ [[planet_${kalakiniBirth.planetId}|ดาว${kalaBirthMeta.shortNameTh} (${kalakiniBirth.thaiNumeral})]] ([[taksa_kalakini|กาลกิณีวันเกิด]]) เวลามีเรื่องเกี่ยวกับ${kalaBirthMeta.archetypeKeywordTh} ให้อ่านเอกสารให้ครบและพักใจสักนิดก่อนตัดสินใจ`,
    },
  ];

  return {
    heroTitleTh,
    heroSummaryTh,
    dominantLabelTh: `ดาว${PLANET_META[domPos.id].shortNameTh} (${domPos.thaiNumeral}) • ${domDignity}`,
    elementSummaryTh: `${ascMeta.elementLabelTh} • ราศีเกิด${sunMeta.elementLabelTh}`,
    lifeThemeTh: specialYogas[0].nameTh,
    cards,
  };
}

export function generateTransitAndMonthlyReadings(
  input: BirthInput,
  ascendant: PlanetPosition,
  natalPlanets: PlanetPosition[],
  transitPlanets: PlanetPosition[],
  taksa: TaksaSummary
) {
  const userName = getDisplayName(input);
  const anchorRasi = input.unknownTime
    ? (natalPlanets.find((p) => p.id === '1')?.rasi ?? ascendant.rasi)
    : ascendant.rasi;

  const [tyStr, tmStr] = input.transitDate.split('-');
  const transitYearCE = Number(tyStr);
  const transitYearBE = transitYearCE + 543;
  const transitMonthIdx = Math.max(0, Math.min(11, Number(tmStr) - 1));

  const jupT = transitPlanets.find((p) => p.id === '5')!;
  const satT = transitPlanets.find((p) => p.id === '7')!;
  const rahT = transitPlanets.find((p) => p.id === '8')!;

  const jupHouse = getHouseNumber(anchorRasi, jupT.rasi);
  const satHouse = getHouseNumber(anchorRasi, satT.rasi);
  const rahHouse = getHouseNumber(anchorRasi, rahT.rasi);

  const auspiciousHouses = [1, 2, 4, 5, 7, 9, 10, 11];
  let baseScore = 76;
  if (auspiciousHouses.includes(jupHouse)) baseScore += 8;
  if ([3, 6, 10, 11].includes(satHouse)) baseScore += 4;
  if ([6, 8, 12].includes(jupHouse)) baseScore -= 4;
  baseScore = Math.max(68, Math.min(94, baseScore));

  const overallTagTh =
    baseScore >= 85
      ? 'จังหวะพุ่งแรง ลุยได้เลย'
      : baseScore >= 78
        ? 'จังหวะก้าวหน้า ราบรื่น'
        : 'ช่วงผ่อนจังหวะ เน้นรอบคอบ';

  const periodTitleTh = `${THAI_MONTHS_FULL[transitMonthIdx]} พ.ศ. ${transitYearBE}`;

  const jupTonePhrase = [6, 8, 12].includes(jupHouse)
    ? `ชวนให้${userName}ค่อยๆ วางแผนอยู่เบื้องหลังและแก้โจทย์เรื่อง${HOUSE_META[jupHouse - 1].meaningTh}อย่างใจเย็น`
    : `ส่งแรงหนุนเปิดทางเรื่อง${HOUSE_META[jupHouse - 1].meaningTh}ให้ขยับตัวได้คล่องขึ้น`;

  const summaryTh = `เดือน${THAI_MONTHS_FULL[transitMonthIdx]} ${transitYearBE} ตอนนี้${userName}อยู่ในวัย [[age_going_into|อายุย่าง]] ${taksa.ageGoingInto} ปี จังหวะ [[transit_stars|ดาวจร]] บนฟ้ามี [[planet_5|ดาวพฤหัสฯ (๕)]] เดินเข้า [[house_${jupHouse}|ภพ${HOUSE_META[jupHouse - 1].nameTh}]] (${THAI_ZODIAC[jupT.rasi].fullNameTh}) ${jupTonePhrase} ส่วน [[planet_7|ดาวเสาร์ (๗)]] ใน [[house_${satHouse}|ภพ${HOUSE_META[satHouse - 1].nameTh}]] และ [[planet_8|ดาวราหู (๘)]] ใน [[house_${rahHouse}|ภพ${HOUSE_META[rahHouse - 1].nameTh}]] สะกิดให้จัดลำดับงานระยะยาวและเช็กข้อมูลให้ชัวร์ก่อนรับปากเรื่องใหม่`;

  const keyTransitChips = [
    {
      planetLabel: '๕ พฤหัสฯ จร',
      effectLabel: `ภพ${HOUSE_META[jupHouse - 1].nameTh} (${THAI_ZODIAC[jupT.rasi].nameTh})`,
    },
    {
      planetLabel: '๗ เสาร์จร',
      effectLabel: `ภพ${HOUSE_META[satHouse - 1].nameTh} (${THAI_ZODIAC[satT.rasi].nameTh})`,
    },
    {
      planetLabel: '๘ ราหูจร',
      effectLabel: `ภพ${HOUSE_META[rahHouse - 1].nameTh} (${THAI_ZODIAC[rahT.rasi].nameTh})`,
    },
  ];

  const sunT = transitPlanets.find((p) => p.id === '1')!;
  const venT = transitPlanets.find((p) => p.id === '6')!;
  const marT = transitPlanets.find((p) => p.id === '3')!;

  const sunHouse = getHouseNumber(anchorRasi, sunT.rasi);
  const venHouse = getHouseNumber(anchorRasi, venT.rasi);
  const marHouse = getHouseNumber(anchorRasi, marT.rasi);

  const transitCards: ReadingTopicCard[] = [
    {
      id: 'transit-career',
      titleTh: 'การงานช่วงนี้',
      titleEn: 'Career Transit',
      subtitleTh: `อาทิตย์จรภพ${HOUSE_META[sunHouse - 1].nameTh} • เสาร์จรภพ${HOUSE_META[satHouse - 1].nameTh}`,
      icon: 'trending_up',
      bodyTh: `ช่วงนี้ [[planet_1|ดาวอาทิตย์ (๑)]] จรเข้า [[house_${sunHouse}|ภพ${HOUSE_META[sunHouse - 1].nameTh}]] โฟกัสงานของ${userName}จะอยู่ที่เรื่อง${HOUSE_META[sunHouse - 1].meaningTh} โดยมี [[planet_5|ดาวพฤหัสฯ (๕)]] ใน [[house_${jupHouse}|ภพ${HOUSE_META[jupHouse - 1].nameTh}]] คอยประคอง เคลียร์งานค้างให้จบเป็นชิ้นๆ และเช็กสัญญาเอกสารให้ครบก่อนส่งต่อจะราบรื่นมาก`,
    },
    {
      id: 'transit-finance',
      titleTh: 'การเงินช่วงนี้',
      titleEn: 'Finance Transit',
      subtitleTh: `ศุกร์จรภพ${HOUSE_META[venHouse - 1].nameTh} • ราหูจรภพ${HOUSE_META[rahHouse - 1].nameTh}`,
      icon: 'payments',
      bodyTh: `จังหวะเงินหมุนตาม [[planet_6|ดาวศุกร์ (๖)]] ใน [[house_${venHouse}|ภพ${HOUSE_META[venHouse - 1].nameTh}]] มีโอกาสได้รายรับจากเรื่อง${HOUSE_META[venHouse - 1].meaningTh} แต่เพราะ [[planet_8|ดาวราหู (๘)]] อยู่ใน [[house_${rahHouse}|ภพ${HOUSE_META[rahHouse - 1].nameTh}]] แนะนำให้กันงบสำรองไว้ล่วงหน้าและพักการช้อปหรือลงทุนตามอารมณ์ชั่ววูบไว้ก่อน`,
    },
    {
      id: 'transit-love',
      titleTh: 'ความรักและคนรอบตัว',
      titleEn: 'Love Transit',
      subtitleTh: `ศุกร์จรราศี${THAI_ZODIAC[venT.rasi].nameTh}`,
      icon: 'volunteer_activism',
      bodyTh: `พลังของ [[planet_6|ดาวศุกร์ (๖)]] เชื่อมบรรยากาศหัวใจเข้ากับ [[house_${venHouse}|ภพ${HOUSE_META[venHouse - 1].nameTh}]] คนโสดมีจังหวะเจอคนคุยถูกคอผ่านเรื่อง${HOUSE_META[venHouse - 1].meaningTh} ส่วนคนมีคู่ลองชวนกันไปเปลี่ยนบรรยากาศสบายๆ และฟังกันให้มากขึ้นโดยไม่รีบตัดสิน`,
    },
    {
      id: 'transit-health',
      titleTh: 'สุขภาพและพลังกายใจ',
      titleEn: 'Health Transit',
      subtitleTh: `อังคารจรภพ${HOUSE_META[marHouse - 1].nameTh}`,
      icon: 'health_and_safety',
      bodyTh: `ช่วงนี้ [[planet_3|ดาวอังคาร (๓)]] เดินอยู่ใน [[house_${marHouse}|ภพ${HOUSE_META[marHouse - 1].nameTh}]] ระวังใช้แรงลุยงานเพลินจนล้าสะสมหรือตึงคอบ่าไหล่ ลุกยืดเส้นยืดสายระหว่างวัน ดื่มน้ำให้พอ และเข้านอนให้เป็นเวลาจะช่วยให้สมองปลอดโปร่งขึ้นทันที`,
    },
  ];

  // สร้างพยากรณ์ 12 เดือนตามตำแหน่งอาทิตย์จรเดินผ่าน 12 ราศีเทียบกับลัคนา/ราศีเกิด
  const monthlyForecasts: MonthlyForecastItem[] = THAI_MONTHS_SHORT.map((mShortTh, mIdx) => {
    const approxSunRasi = ((mIdx + 9) % 12) as ZodiacIndex;
    const house = getHouseNumber(anchorRasi, approxSunRasi);
    const houseMeta = HOUSE_META[house - 1];

    const isGoodHouse = [1, 2, 3, 4, 5, 7, 9, 10, 11].includes(house);
    const isPeakHouse = [1, 5, 9, 10, 11].includes(house);
    const isCautionHouse = [6, 8, 12].includes(house);

    let score = 76 + ((house * 7 + mIdx * 3) % 9) - 3;
    if (isPeakHouse) score += 8;
    if (isCautionHouse) score -= 6;
    if (
      approxSunRasi === jupT.rasi ||
      (approxSunRasi - jupT.rasi + 12) % 12 === 4 ||
      (approxSunRasi - jupT.rasi + 12) % 12 === 8
    ) {
      score += 4;
    }
    score = Math.max(68, Math.min(93, score));

    const tone: 'success' | 'primary' | 'warning' = isCautionHouse
      ? 'warning'
      : score >= 83
        ? 'success'
        : 'primary';

    const tagTh =
      score >= 87
        ? 'พุ่งแรง'
        : score >= 82
          ? 'ก้าวหน้าดี'
          : isCautionHouse
            ? 'ช่วงผ่อนจังหวะ'
            : isGoodHouse
              ? 'ราบรื่น'
              : 'ค่อยเป็นค่อยไป';

    const focusMap: Record<
      number,
      { focus: 'Work' | 'Money' | 'Love' | 'Health'; icon: string; text: string }
    > = {
      1: {
        focus: 'Work',
        icon: 'auto_awesome',
        text: `[[planet_1|ดาวอาทิตย์ (๑)]] มา [[aspect_kum|ทับ]] จุดตัวตนใน [[house_1|ภพตนุ]] พลังใจมาเต็ม กล้าเสนอผลงานหรือเริ่มสิ่งที่เล็งไว้ได้เลย ผู้ใหญ่กำลังมองเห็นฝีมือ`,
      },
      2: {
        focus: 'Money',
        icon: 'payments',
        text: `จังหวะ [[house_2|ภพกดุมพะ]] คึกคัก มีช่องทางรับทรัพย์จากงานที่ถนัด จดรายรับรายจ่ายสั้นๆ และเก็บออมก่อนใช้จะยิ่งเห็นเงินงอกเงย`,
      },
      3: {
        focus: 'Work',
        icon: 'forum',
        text: `[[house_3|ภพสหัชชะ]] โดดเด่น คุยงานไหลลื่น ลองทักหาเพื่อนเก่า นัดคุยดีลใหม่ หรือออกไปเจอสังคมใหม่ๆ จะได้ไอเดียและคอนเนกชันดีมาก`,
      },
      4: {
        focus: 'Love',
        icon: 'home',
        text: `ดาวเดินเข้า [[house_4|ภพพันธุ]] เหมาะกับจัดบ้านมุมโปรด ใช้เวลากินข้าวกับครอบครัว หรือวางแผนเรื่องรถและที่อยู่อาศัยให้ลงตัว`,
      },
      5: {
        focus: 'Work',
        icon: 'lightbulb',
        text: `ไฟสร้างสรรค์ใน [[house_5|ภพปุตตะ]] สว่างสดใส หยิบโปรเจกต์ใหม่หรืองานเสริมที่ชอบมาลงมือปั้นได้เลย มีลุ้นข่าวดีให้ยิ้มออก`,
      },
      6: {
        focus: 'Health',
        icon: 'fact_check',
        text: `ช่วงผ่อนจังหวะใน [[house_6|ภพอริ]] มีโจทย์จุกจิกเข้ามาให้ช่วยแก้ ค่อยๆ เคลียร์ทีละคิว อย่าแบกทุกอย่างคนเดียว และนอนพักให้เต็มอิ่ม`,
      },
      7: {
        focus: 'Love',
        icon: 'favorite_border',
        text: `ดาวทำมุม [[aspect_leng|เล็ง]] เข้า [[house_7|ภพปัตนิ]] เด่นเรื่องคนรักและหุ้นส่วน ชวนกันคุยเป้าหมายตรงไปตรงมาด้วยความเข้าใจจะตกลงกันได้สวย`,
      },
      8: {
        focus: 'Health',
        icon: 'health_and_safety',
        text: `ช่วงผ่อนจังหวะใน [[house_8|ภพมรณะ]] เหมาะกับการโละของเก่าจัดระบบใหม่ เช็กเอกสารการเงินให้ชัวร์ และเผื่อเวลาเดินทางไม่ให้เร่งรีบ`,
      },
      9: {
        focus: 'Work',
        icon: 'school',
        text: `พลัง [[house_9|ภพศุภะ]] ช่วยเปิดทางก้าวหน้า มีผู้ใหญ่ใจดีคอยดันหลัง เหมาะมากกับการลงคอร์สอัปสกิลใหม่หรือขยับขยายเป้าหมายใหญ่`,
      },
      10: {
        focus: 'Work',
        icon: 'work_outline',
        text: `สปอตไลต์ส่องที่ [[house_10|ภพกัมมะ]] งานเดินหน้าชัดเจน รีบปิดจ๊อบสำคัญและโชว์ผลงานชิ้นเก่งในช่วงนี้ จะได้รับคำชมและเครดิตดีเยี่ยม`,
      },
      11: {
        focus: 'Money',
        icon: 'account_balance_wallet',
        text: `เข้าจังหวะเก็บเกี่ยวดอกผลใน [[house_11|ภพลาภะ]] ที่เหนื่อยปั้นงานมามีเกณฑ์ได้รับผลตอบแทนคุ้มใจ พร้อมมิตรดีๆ ที่นำข่าวดีมาฝาก`,
      },
      12: {
        focus: 'Health',
        icon: 'self_improvement',
        text: `ช่วงผ่อนจังหวะใน [[house_12|ภพวินาศ]] เหมาะกับการทำงานเบื้องหลังเงียบๆ พักโซเชียลชาร์จแบตหัวใจ เพื่อเตรียมพุ่งตัวในเดือนถัดไป`,
      },
    };

    const chosen = focusMap[house];

    return {
      monthIndex: mIdx,
      monthShortTh: mShortTh,
      monthShortEn: EN_MONTHS_SHORT[mIdx],
      score,
      tagTh,
      tone,
      icon: chosen.icon,
      focus: chosen.focus,
      textTh: chosen.text,
      sunTransitRasi: approxSunRasi,
      sunTransitHouse: houseMeta.houseNumber,
    };
  });

  return {
    transitReading: {
      periodTitleTh,
      overallScore: baseScore,
      overallTagTh,
      summaryTh,
      keyTransitChips,
      cards: transitCards,
      remedyTextTh: taksa.remedyAdviceTh,
      luckyDirectionTh: `ทิศมงคล: ${taksa.auspiciousDirectionTh}`,
    },
    monthlyForecasts,
  };
}
