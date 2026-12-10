export type CalculationSystem = 'suriyayatra' | 'lahiri';

export type PlanetId = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | 'L';

export type ZodiacIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

export type ElementType = 'fire' | 'earth' | 'air' | 'water';

export type SignQuality = 'chara' | 'sthira' | 'ubhaya'; // จรราศี (แม่ธาตุ), สถิรราศี (กลางธาตุ), อุภยราศี (ปลายธาตุ)

export type DignityType =
  | 'kaset'        // เกษตร (มั่นคง เป็นตัวของตัวเอง)
  | 'maha_uch'     // มหาอุจจ์ (สูงส่ง ทรงอำนาจสูงสุด)
  | 'racha_chok'   // ราชาโชค (เมตตามหานิยม โฉลกเฉลา)
  | 'maha_jak'     // มหาจักร (บุกเบิกฟันฝ่าสู่ความยิ่งใหญ่)
  | 'chul_jak'     // จุลจักร (สร้างตัวด้วยความสามารถ)
  | 'thewi_chok'   // เทวีโชค (มีเสน่ห์ อุปถัมภ์ค้ำชู)
  | 'pra'          // ประเกษตร (พลิกแพลง ไม่หยุดนิ่ง)
  | 'nich'         // นิจ (อ่อนกำลัง ต้องใช้ความเพียร)
  | 'warakotama';  // วรโคตมนวางศ์ (สถิตราศีเดียวกับนวางศ์ กำลังบริสุทธิ์)

export type TaksaRoleKey =
  | 'boriwan'   // บริวาร
  | 'ayu'       // อายุ
  | 'det'       // เดช
  | 'si'        // ศรี
  | 'mula'      // มูละ
  | 'utsaha'    // อุตสาหะ
  | 'montri'    // มนตรี
  | 'kalakini'; // กาลกิณี

export type TaksaDayCode = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
// 1=อาทิตย์, 2=จันทร์, 3=อังคาร, 4=พุธกลางวัน, 5=พฤหัสบดี, 6=ศุกร์, 7=เสาร์, 8=พุธกลางคืน (พระราหู)

export interface ProvinceLocation {
  id: string;
  nameTh: string;
  nameEn: string;
  displayName: string;
  latitude: number;
  longitude: number;
  region: string;
}

export interface BirthInput {
  name?: string;
  birthDate: string;          // YYYY-MM-DD (Gregorian ISO)
  birthTime: string;          // HH:mm (24-hr)
  unknownTime: boolean;       // ไม่ทราบเวลาเกิด (ดูเฉพาะราศีเกิดและสมผุสดาวเวลาเที่ยงวัน)
  latitude: number;
  longitude: number;
  locationName: string;
  dayCutAtSixAm: boolean;     // ตัดวันทางโหราศาสตร์ไทยเวลา 06:00 น.
  system: CalculationSystem;  // 'suriyayatra' | 'lahiri'
  transitDate: string;        // YYYY-MM-DD สำหรับคำนวณดาวจร
}

export interface RerkInfo {
  rerkIndex: number;          // 0..8 (ทลิทโท .. สมโณ)
  rerkNameTh: string;
  rerkNameEn: string;
  rerkMeaningTh: string;
  rulerPlanetId: PlanetId;
  nakshatraNumber: number;    // 1..27
  nakshatraNameTh: string;
  pada: 1 | 2 | 3 | 4;        // บาทฤกษ์ 1..4
  isGandanta: boolean;        // คัณฑันตะ / รอยต่อธาตุน้ำ-ไฟ
}

export interface PlanetPosition {
  id: PlanetId;
  thaiNumeral: string;
  nameTh: string;
  nameEn: string;
  longitude: number;          // 0..359.9999 องศาจักรราศี
  rasi: ZodiacIndex;          // 0..11
  degreeInRasi: number;       // 0..29
  arcMinute: number;          // 0..59
  speedDegPerDay: number;
  isRetrograde: boolean;      // พักร (พ.)
  motionStatus: 'normal' | 'retrograde' | 'stationary' | 'fast'; // ปกติ | พักร | มนท์ | เสริด
  house: number;              // 1..12 (ตนุ..วินาศ)
  houseNameTh: string;
  ruledHouses: number[];      // เจ้าเรือนภพใดบ้าง (1..12)
  dignities: DignityType[];
  navamsaRasi: ZodiacIndex;
  drekkanaRasi: ZodiacIndex;
  rerk: RerkInfo;
  taksaBirthRole?: TaksaRoleKey;
  taksaTransitRole?: TaksaRoleKey;
}

export interface HouseDetail {
  houseNumber: number;        // 1..12
  nameTh: string;
  nameEn: string;
  meaningTh: string;
  rasi: ZodiacIndex;
  rulerPlanetId: PlanetId;
  rulerInHouse: number;       // ดาวเจ้าเรือนไปสถิตในภพที่เท่าใด
  rulerInHouseNameTh: string;
  occupyingPlanets: PlanetId[];
}

export interface TaksaEntry {
  role: TaksaRoleKey;
  labelTh: string;
  labelEn: string;
  meaningTh: string;
  planetId: PlanetId;
  thaiNumeral: string;
  planetNameTh: string;
  directionTh: string;
  auspiciousColorsTh: string;
}

export interface TaksaSummary {
  astrologicalDayCode: TaksaDayCode;
  astrologicalDayNameTh: string;
  ageGoingInto: number;       // อายุย่าง (ปี)
  birthTaksa: TaksaEntry[];
  transitTaksa: TaksaEntry[];
  auspiciousDirectionTh: string;
  auspiciousColorsTh: string;
  remedyAdviceTh: string;
}

export interface ReadingTopicCard {
  id: string;
  titleTh: string;
  titleEn: string;
  subtitleTh: string;
  icon: string;
  bodyTh: string;
  highlights?: { label: string; value: string }[];
}

export interface MonthlyForecastItem {
  monthIndex: number;         // 0..11
  monthShortTh: string;
  monthShortEn: string;
  score: number;              // 65..95
  tagTh: string;
  tone: 'success' | 'primary' | 'warning';
  icon: string;
  focus: 'Work' | 'Money' | 'Love' | 'Health';
  textTh: string;
  sunTransitRasi: ZodiacIndex;
  sunTransitHouse: number;
}

export interface CharacterSection {
  number: number;
  titleTh: string;
  badgeTh?: string;
  tabTone?: 'butter' | 'skyb' | 'mint' | 'pink';
  leadQuoteTh?: string;
  paragraphsTh: string[];
  innerVoicesTh?: string[];
  bulletsTh?: string[];
  prosCons?: { pros: string[]; cons: string[] };
  contrastPair?: { optionATh: string; optionBTh: string; verdictTh: string };
  loopStepsTh?: string[];
}

export interface CharacterPortrait {
  snapshotBulletsTh: string[];
  disclaimerTh: string;
  overviewContrastQuoteTh: string;
  overviewTraitsTh: string[];
  clusterHighlightTh: string;
  sections: CharacterSection[];
  blindSpots: { titleTh: string; detailTh: string }[];
  strengthKeywordsTh: string[];
  growthAdviceTh: string;
  oneSentenceSummaryTh: string;
}

export interface NatalChartResult {
  input: BirthInput;
  sunriseTimeStr: string;     // HH:mm เช่น "06:04"
  ayanamsaDeg: number;
  ascendant: PlanetPosition;
  sunSignRasi: ZodiacIndex;
  moonSignRasi: ZodiacIndex;
  tanuSetPlanetId: PlanetId;  // ดาวตนุเศษ
  dominantPlanetId: PlanetId; // ดาวเด่นประจำดวง
  specialYogas: { nameTh: string; descriptionTh: string }[]; // เกณฑ์พิเศษ เช่น ปทุมเกณฑ์, จันทร์ครุสุริยา, ก๊กดาว
  planets: PlanetPosition[];  // ๑..๙ และ ๐
  transitPlanets: PlanetPosition[];
  houses: HouseDetail[];
  taksa: TaksaSummary;
  coreReading: {
    heroTitleTh: string;
    heroSummaryTh: string;
    dominantLabelTh: string;
    elementSummaryTh: string;
    lifeThemeTh: string;
    cards: ReadingTopicCard[];
  };
  characterPortrait: CharacterPortrait;
  transitReading: {
    periodTitleTh: string;
    overallScore: number;
    overallTagTh: string;
    summaryTh: string;
    keyTransitChips: { planetLabel: string; effectLabel: string }[];
    cards: ReadingTopicCard[];
    remedyTextTh: string;
    luckyDirectionTh: string;
  };
  monthlyForecasts: MonthlyForecastItem[];
}


export type HighlightPeriod = 'weekly' | 'monthly' | 'yearly';

export type HighlightCategory =
  | 'major_ingress'
  | 'rahu_highlight'
  | 'ascendant_power'
  | 'high_power_dignity'
  | 'major_transit'
  | 'fast_transit';

export type HighlightImpactLevel = 'major' | 'high' | 'notable';

export type HighlightTone = 'opportunity' | 'transformative' | 'caution';

export type HighlightEventStatus = 'active' | 'upcoming' | 'recent';

export interface TransitHighlightEvent {
  id: string;
  planetId: PlanetId;
  planetLabelTh: string;
  category: HighlightCategory;
  categoryLabelTh: string;
  impactLevel: HighlightImpactLevel;
  tone: HighlightTone;
  status: HighlightEventStatus;
  titleTh: string;
  subtitleTh: string;
  badgeTh: string;
  isIngressInWindow: boolean;
  fromRasi?: ZodiacIndex;
  toRasi: ZodiacIndex;
  house: number;
  houseNameTh: string;
  dignities: DignityType[];
  isHighPower: boolean;
  taksaTransitRole?: TaksaRoleKey;
  eventDate?: string;        // YYYY-MM-DD exact ingress date when moving into sign
  startDate: string;         // YYYY-MM-DD when the planet enters this sign/house
  endDate: string;           // YYYY-MM-DD when the planet leaves this sign/house
  durationDays: number;
  durationLabelTh: string;
  progressPercent?: number;  // 0..100 when status === 'active'
  affectedAreasTh: string[];
  impactSummaryTh: string;
  lifeEffectsTh: string[];
  adviceTh: string;
  priorityScore: number;
}

export interface TransitHighlightsBundle {
  period: HighlightPeriod;
  anchorDate: string;
  windowStartDate: string;
  windowEndDate: string;
  windowLabelTh: string;
  summaryTh: string;
  events: TransitHighlightEvent[];
  counts: {
    total: number;
    major: number;
    activeNow: number;
    upcoming: number;
  };
}
