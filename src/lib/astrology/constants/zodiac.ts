import { DignityType, ElementType, PlanetId, SignQuality, TaksaRoleKey, ZodiacIndex } from '../types';

export interface ZodiacMeta {
  index: ZodiacIndex;
  nameTh: string;
  fullNameTh: string;
  nameEn: string;
  rulerPlanetId: PlanetId;
  rulerLabelTh: string;
  element: ElementType;
  elementLabelTh: string;
  elementBilingual: string;
  quality: SignQuality;
  qualityLabelTh: string;
  archetypeTh: string;
}

export const THAI_ZODIAC: ZodiacMeta[] = [
  {
    index: 0,
    nameTh: 'เมษ',
    fullNameTh: 'ราศีเมษ',
    nameEn: 'Aries',
    rulerPlanetId: '3',
    rulerLabelTh: 'พระอังคาร (๓)',
    element: 'fire',
    elementLabelTh: 'ธาตุไฟ',
    elementBilingual: 'ธาตุไฟ / Fire',
    quality: 'chara',
    qualityLabelTh: 'จรราศี (แม่ธาตุไฟ)',
    archetypeTh: 'สายลุยผู้กล้าเริ่มสิ่งใหม่ ไฟแรงและตรงไปตรงมา',
  },
  {
    index: 1,
    nameTh: 'พฤษภ',
    fullNameTh: 'ราศีพฤษภ',
    nameEn: 'Taurus',
    rulerPlanetId: '6',
    rulerLabelTh: 'พระศุกร์ (๖)',
    element: 'earth',
    elementLabelTh: 'ธาตุดิน',
    elementBilingual: 'ธาตุดิน / Earth',
    quality: 'sthira',
    qualityLabelTh: 'สถิรราศี (กลางธาตุดิน)',
    archetypeTh: 'สายมั่นคง รสนิยมดี ค่อยๆ สร้างความสุขที่จับต้องได้',
  },
  {
    index: 2,
    nameTh: 'เมถุน',
    fullNameTh: 'ราศีเมถุน',
    nameEn: 'Gemini',
    rulerPlanetId: '4',
    rulerLabelTh: 'พระพุธ (๔)',
    element: 'air',
    elementLabelTh: 'ธาตุลม',
    elementBilingual: 'ธาตุลม / Air',
    quality: 'ubhaya',
    qualityLabelTh: 'อุภยราศี (ปลายธาตุลม)',
    archetypeTh: 'นักสื่อสารหัวไว คุยสนุก ปรับตัวเก่งทุกสถานการณ์',
  },
  {
    index: 3,
    nameTh: 'กรกฎ',
    fullNameTh: 'ราศีกรกฎ',
    nameEn: 'Cancer',
    rulerPlanetId: '2',
    rulerLabelTh: 'พระจันทร์ (๒)',
    element: 'water',
    elementLabelTh: 'ธาตุน้ำ',
    elementBilingual: 'ธาตุน้ำ / Water',
    quality: 'chara',
    qualityLabelTh: 'จรราศี (แม่ธาตุน้ำ)',
    archetypeTh: 'คนใจดีช่างดูแล อบอุ่น และใส่ใจความรู้สึกคนรอบข้าง',
  },
  {
    index: 4,
    nameTh: 'สิงห์',
    fullNameTh: 'ราศีสิงห์',
    nameEn: 'Leo',
    rulerPlanetId: '1',
    rulerLabelTh: 'พระอาทิตย์ (๑)',
    element: 'fire',
    elementLabelTh: 'ธาตุไฟ',
    elementBilingual: 'ธาตุไฟ / Fire',
    quality: 'sthira',
    qualityLabelTh: 'สถิรราศี (กลางธาตุไฟ)',
    archetypeTh: 'ผู้นำใจกว้าง มั่นใจ มีพลังสร้างแรงบันดาลใจให้คนอื่น',
  },
  {
    index: 5,
    nameTh: 'กันย์',
    fullNameTh: 'ราศีกันย์',
    nameEn: 'Virgo',
    rulerPlanetId: '4',
    rulerLabelTh: 'พระพุธ (๔)',
    element: 'earth',
    elementLabelTh: 'ธาตุดิน',
    elementBilingual: 'ธาตุดิน / Earth',
    quality: 'ubhaya',
    qualityLabelTh: 'อุภยราศี (ปลายธาตุดิน)',
    archetypeTh: 'นักวางระบบช่างสังเกต ละเอียดรอบคอบ และพึ่งพาได้เสมอ',
  },
  {
    index: 6,
    nameTh: 'ตุลย์',
    fullNameTh: 'ราศีตุลย์',
    nameEn: 'Libra',
    rulerPlanetId: '6',
    rulerLabelTh: 'พระศุกร์ (๖)',
    element: 'air',
    elementLabelTh: 'ธาตุลม',
    elementBilingual: 'ธาตุลม / Air',
    quality: 'chara',
    qualityLabelTh: 'จรราศี (แม่ธาตุลม)',
    archetypeTh: 'นักประสานรอยยิ้ม มีเสน่ห์ พูดจาน่าฟังและรักความยุติธรรม',
  },
  {
    index: 7,
    nameTh: 'พิจิก',
    fullNameTh: 'ราศีพิจิก',
    nameEn: 'Scorpio',
    rulerPlanetId: '3',
    rulerLabelTh: 'พระอังคาร (๓)',
    element: 'water',
    elementLabelTh: 'ธาตุน้ำ',
    elementBilingual: 'ธาตุน้ำ / Water',
    quality: 'sthira',
    qualityLabelTh: 'สถิรราศี (กลางธาตุน้ำ)',
    archetypeTh: 'คนจริงจังใจเด็ด เซนส์แม่น รักใครรักจริงและทุ่มสุดตัว',
  },
  {
    index: 8,
    nameTh: 'ธนู',
    fullNameTh: 'ราศีธนู',
    nameEn: 'Sagittarius',
    rulerPlanetId: '5',
    rulerLabelTh: 'พระพฤหัสบดี (๕)',
    element: 'fire',
    elementLabelTh: 'ธาตุไฟ',
    elementBilingual: 'ธาตุไฟ / Fire',
    quality: 'ubhaya',
    qualityLabelTh: 'อุภยราศี (ปลายธาตุไฟ)',
    archetypeTh: 'นักสำรวจโลกกว้าง มองการณ์ไกล รักอิสระและการเรียนรู้',
  },
  {
    index: 9,
    nameTh: 'มังกร',
    fullNameTh: 'ราศีมังกร',
    nameEn: 'Capricorn',
    rulerPlanetId: '7',
    rulerLabelTh: 'พระเสาร์ (๗)',
    element: 'earth',
    elementLabelTh: 'ธาตุดิน',
    elementBilingual: 'ธาตุดิน / Earth',
    quality: 'chara',
    qualityLabelTh: 'จรราศี (แม่ธาตุดิน)',
    archetypeTh: 'นักปั้นเป้าหมายระยะยาว อดทน มีวินัย และทำจริงจนสำเร็จ',
  },
  {
    index: 10,
    nameTh: 'กุมภ์',
    fullNameTh: 'ราศีกุมภ์',
    nameEn: 'Aquarius',
    rulerPlanetId: '8',
    rulerLabelTh: 'พระราหู (๘)',
    element: 'air',
    elementLabelTh: 'ธาตุลม',
    elementBilingual: 'ธาตุลม / Air',
    quality: 'sthira',
    qualityLabelTh: 'สถิรราศี (กลางธาตุลม)',
    archetypeTh: 'นักคิดนอกกรอบ รักอิสระ มีไอเดียล้ำสมัยไม่ซ้ำใคร',
  },
  {
    index: 11,
    nameTh: 'มีน',
    fullNameTh: 'ราศีมีน',
    nameEn: 'Pisces',
    rulerPlanetId: '5',
    rulerLabelTh: 'พระพฤหัสบดี (๕)',
    element: 'water',
    elementLabelTh: 'ธาตุน้ำ',
    elementBilingual: 'ธาตุน้ำ / Water',
    quality: 'ubhaya',
    qualityLabelTh: 'อุภยราศี (ปลายธาตุน้ำ)',
    archetypeTh: 'คนอ่อนโยนช่างฝัน จินตนาการสูง และเข้าใจหัวอกคนอื่น',
  },
];

export interface PlanetMeta {
  id: PlanetId;
  thaiNumeral: string;
  nameTh: string;
  shortNameTh: string;
  nameEn: string;
  directionTh: string;
  auspiciousColorsTh: string;
  archetypeKeywordTh: string;
}

export const PLANET_META: Record<PlanetId, PlanetMeta> = {
  L: {
    id: 'L',
    thaiNumeral: 'ล',
    nameTh: 'ลัคนา',
    shortNameTh: 'ลัคนา',
    nameEn: 'Ascendant',
    directionTh: 'จุดตะวันออก',
    auspiciousColorsTh: 'สีทองสว่าง',
    archetypeKeywordTh: 'จุดเริ่มต้นชีวิตและตัวตนที่เป็นธรรมชาติของคุณ',
  },
  '1': {
    id: '1',
    thaiNumeral: '๑',
    nameTh: 'พระอาทิตย์',
    shortNameTh: 'อาทิตย์',
    nameEn: 'Sun',
    directionTh: 'ตะวันออกเฉียงเหนือ (อีสาน)',
    auspiciousColorsTh: 'สีแดง, สีส้มทอง',
    archetypeKeywordTh: 'ความเป็นผู้นำ ชื่อเสียง ความมั่นใจ และการเป็นที่ยอมรับ',
  },
  '2': {
    id: '2',
    thaiNumeral: '๒',
    nameTh: 'พระจันทร์',
    shortNameTh: 'จันทร์',
    nameEn: 'Moon',
    directionTh: 'ตะวันออก (บูรพา)',
    auspiciousColorsTh: 'สีขาวนวล, สีครีม, สีเหลืองอ่อน',
    archetypeKeywordTh: 'ความอ่อนโยน เสน่ห์เมตตา งานบริการ และการดูแลใจผู้คน',
  },
  '3': {
    id: '3',
    thaiNumeral: '๓',
    nameTh: 'พระอังคาร',
    shortNameTh: 'อังคาร',
    nameEn: 'Mars',
    directionTh: 'ตะวันออกเฉียงใต้ (อาคเนย์)',
    auspiciousColorsTh: 'สีชมพู, สีแดงกล่ำ, สีโอลด์โรส',
    archetypeKeywordTh: 'ความขยัน กล้าลุยกล้าตัดสินใจ และทักษะลงมือทำจริง',
  },
  '4': {
    id: '4',
    thaiNumeral: '๔',
    nameTh: 'พระพุธ',
    shortNameTh: 'พุธ',
    nameEn: 'Mercury',
    directionTh: 'ใต้ (ทักษิณ)',
    auspiciousColorsTh: 'สีเขียวใบไม้, สีเขียวมรกต',
    archetypeKeywordTh: 'การพูดคุยสื่อสาร ไหวพริบ การค้าขาย และงานเอกสารสัญญา',
  },
  '5': {
    id: '5',
    thaiNumeral: '๕',
    nameTh: 'พระพฤหัสบดี',
    shortNameTh: 'พฤหัสฯ',
    nameEn: 'Jupiter',
    directionTh: 'ตะวันตก (ประจิม)',
    auspiciousColorsTh: 'สีเหลืองทอง, สีแสด, สีเอิร์ธโทน',
    archetypeKeywordTh: 'ความรู้ สติปัญญา การสอน และผู้ใหญ่คอยซัพพอร์ตช่วยเหลือ',
  },
  '6': {
    id: '6',
    thaiNumeral: '๖',
    nameTh: 'พระศุกร์',
    shortNameTh: 'ศุกร์',
    nameEn: 'Venus',
    directionTh: 'เหนือ (อุดร)',
    auspiciousColorsTh: 'สีฟ้า, สีน้ำเงินคราม, สีพาสเทล',
    archetypeKeywordTh: 'การเงินคล่องตัว ความรัก ศิลปะ รสนิยม และความสุขสบายใจ',
  },
  '7': {
    id: '7',
    thaiNumeral: '๗',
    nameTh: 'พระเสาร์',
    shortNameTh: 'เสาร์',
    nameEn: 'Saturn',
    directionTh: 'ตะวันตกเฉียงใต้ (หรดี)',
    auspiciousColorsTh: 'สีม่วงเข้ม, สีดำ, สีกรมท่า',
    archetypeKeywordTh: 'ความอดทน งานโครงสร้างระยะยาว ที่ดินอสังหาฯ และความรับผิดชอบ',
  },
  '8': {
    id: '8',
    thaiNumeral: '๘',
    nameTh: 'พระราหู',
    shortNameTh: 'ราหู',
    nameEn: 'Rahu',
    directionTh: 'ตะวันตกเฉียงเหนือ (พายัพ)',
    auspiciousColorsTh: 'สีเทาเข้ม, สีสัมฤทธิ์, สีเมทัลลิก',
    archetypeKeywordTh: 'ไหวพริบเท่าทันโลก งานออนไลน์ ต่างประเทศ และการพลิกแพลงไว',
  },
  '9': {
    id: '9',
    thaiNumeral: '๙',
    nameTh: 'พระเกตุ',
    shortNameTh: 'เกตุ',
    nameEn: 'Ketu',
    directionTh: 'ท่ามกลาง (ศูนย์กลาง)',
    auspiciousColorsTh: 'สีทองอร่าม, สีขาวบริสุทธิ์',
    archetypeKeywordTh: 'เซนส์แม่นยำ เทคโนโลยีล้ำสมัย เรื่องสายมู และการคุ้มครองอุ่นใจ',
  },
  '0': {
    id: '0',
    thaiNumeral: '๐',
    nameTh: 'ดาวมฤตยู',
    shortNameTh: 'มฤตยู',
    nameEn: 'Uranus',
    directionTh: 'อากาศธาตุ',
    auspiciousColorsTh: 'สีเงินประกายฟ้า',
    archetypeKeywordTh: 'นวัตกรรม ไอเดียฉีกกรอบ วิทยาศาสตร์ และการอัปเกรดชีวิตใหม่',
  },
};

export const HOUSE_META: {
  houseNumber: number;
  nameTh: string;
  nameEn: string;
  meaningTh: string;
}[] = [
  { houseNumber: 1, nameTh: 'ตนุ', nameEn: 'Self (1st)', meaningTh: 'ตัวตน นิสัย สุขภาพกายใจ และภาพรวมชีวิต' },
  { houseNumber: 2, nameTh: 'กดุมพะ', nameEn: 'Wealth (2nd)', meaningTh: 'รายได้ เงินหมุนเวียน และช่องทางหาเงิน' },
  { houseNumber: 3, nameTh: 'สหัชชะ', nameEn: 'Society (3rd)', meaningTh: 'เพื่อนฝูง พี่น้อง คอนเนกชัน และการเดินทางใกล้ๆ' },
  { houseNumber: 4, nameTh: 'พันธุ', nameEn: 'Roots (4th)', meaningTh: 'ครอบครัว บ้าน รถ ที่ดิน และความมั่นคงในชีวิต' },
  { houseNumber: 5, nameTh: 'ปุตตะ', nameEn: 'Creation (5th)', meaningTh: 'โปรเจกต์ใหม่ ไอเดียสร้างสรรค์ ลูกหลาน และโชคเล็กๆ' },
  { houseNumber: 6, nameTh: 'อริ', nameEn: 'Obstacles (6th)', meaningTh: 'โจทย์ท้าทาย การแก้ปัญหา วินัยการเงิน และการดูแลสุขภาพ' },
  { houseNumber: 7, nameTh: 'ปัตนิ', nameEn: 'Partner (7th)', meaningTh: 'คนรัก คู่ชีวิต หุ้นส่วนธุรกิจ และข้อตกลงร่วมกัน' },
  { houseNumber: 8, nameTh: 'มรณะ', nameEn: 'Transformation (8th)', meaningTh: 'การปรับเปลี่ยนบทใหม่ ทางไกล ต่างแดน และการรีเซ็ตชีวิต' },
  { houseNumber: 9, nameTh: 'ศุภะ', nameEn: 'Prosperity (9th)', meaningTh: 'ความก้าวหน้า ผู้ใหญ่เอ็นดู การเรียนต่อ และเป้าหมายไกล' },
  { houseNumber: 10, nameTh: 'กัมมะ', nameEn: 'Career (10th)', meaningTh: 'การงาน อาชีพ ธุรกิจ และผลงานที่สร้างชื่อ' },
  { houseNumber: 11, nameTh: 'ลาภะ', nameEn: 'Gains (11th)', meaningTh: 'ผลตอบแทน โชคลาภ ข่าวดี และเพื่อนแท้ที่พึ่งได้' },
  { houseNumber: 12, nameTh: 'วินาศ', nameEn: 'Subconscious (12th)', meaningTh: 'งานเบื้องหลัง โลกส่วนตัว การพักใจ และโชคแบบไม่คาดฝัน' },
];

export const DIGNITY_LABELS: Record<DignityType, { labelTh: string; labelEn: string; powerScore: number; tone: 'gold' | 'green' | 'blue' | 'amber' | 'red' }> = {
  kaset: { labelTh: 'เกษตร', labelEn: 'Domicile', powerScore: 5, tone: 'gold' },
  maha_uch: { labelTh: 'มหาอุจจ์', labelEn: 'Exalted', powerScore: 5, tone: 'gold' },
  racha_chok: { labelTh: 'ราชาโชค', labelEn: 'Royal Grace', powerScore: 4, tone: 'green' },
  maha_jak: { labelTh: 'มหาจักร', labelEn: 'Great Wheel', powerScore: 4, tone: 'green' },
  warakotama: { labelTh: 'วรโคตมนวางศ์', labelEn: 'Vargottama', powerScore: 4, tone: 'gold' },
  chul_jak: { labelTh: 'จุลจักร', labelEn: 'Minor Wheel', powerScore: 3, tone: 'blue' },
  thewi_chok: { labelTh: 'เทวีโชค', labelEn: 'Queen Grace', powerScore: 3, tone: 'blue' },
  pra: { labelTh: 'ประเกษตร', labelEn: 'Detriment', powerScore: 2, tone: 'amber' },
  nich: { labelTh: 'นิจ', labelEn: 'Fall', powerScore: 1, tone: 'red' },
};

// Classical Thai Planetary Dignity Table (ดาว ๑ - ๘)
export const PLANETARY_DIGNITIES_TABLE: Partial<
  Record<
    PlanetId,
    {
      kaset: ZodiacIndex[];
      maha_uch: ZodiacIndex[];
      racha_chok: ZodiacIndex[];
      maha_jak: ZodiacIndex[];
      chul_jak: ZodiacIndex[];
      thewi_chok: ZodiacIndex[];
      pra: ZodiacIndex[];
      nich: ZodiacIndex[];
    }
  >
> = {
  '1': { kaset: [4], maha_uch: [0], racha_chok: [2], maha_jak: [3], chul_jak: [11], thewi_chok: [9], pra: [10], nich: [6] },
  '2': { kaset: [3], maha_uch: [1], racha_chok: [5], maha_jak: [0], chul_jak: [8], thewi_chok: [6], pra: [9], nich: [7] },
  '3': { kaset: [0, 7], maha_uch: [9], racha_chok: [1], maha_jak: [5], chul_jak: [11], thewi_chok: [11], pra: [6, 1], nich: [3] },
  '4': { kaset: [2, 5], maha_uch: [5], racha_chok: [4], maha_jak: [4], chul_jak: [9], thewi_chok: [10], pra: [8, 11], nich: [11] },
  '5': { kaset: [8, 11], maha_uch: [3], racha_chok: [0], maha_jak: [7], chul_jak: [2], thewi_chok: [1], pra: [2, 5], nich: [9] },
  '6': { kaset: [1, 6], maha_uch: [11], racha_chok: [3], maha_jak: [8], chul_jak: [2], thewi_chok: [2], pra: [7, 0], nich: [5] },
  '7': { kaset: [9], maha_uch: [6], racha_chok: [7], maha_jak: [1], chul_jak: [4], thewi_chok: [7], pra: [3], nich: [0] },
  '8': { kaset: [10], maha_uch: [7], racha_chok: [6], maha_jak: [9], chul_jak: [3], thewi_chok: [3], pra: [4], nich: [1] },
};

// อัฐเคราะห์เรียงตามทักษาปกรณ์เวียนขวา (๑ -> ๒ -> ๓ -> ๔ -> ๗ -> ๕ -> ๘ -> ๖)
export const TAKSA_PLANET_RING: PlanetId[] = ['1', '2', '3', '4', '7', '5', '8', '6'];

export const TAKSA_ROLES_META: {
  role: TaksaRoleKey;
  labelTh: string;
  labelEn: string;
  meaningTh: string;
}[] = [
  { role: 'boriwan', labelTh: 'บริวาร', labelEn: 'Boriwan', meaningTh: 'ตัวคุณเอง คนใกล้ชิด ครอบครัว และทีมงานรอบตัว' },
  { role: 'ayu', labelTh: 'อายุ', labelEn: 'Ayu', meaningTh: 'สุขภาพ พลังกายใจ ความสดชื่น และการพักผ่อนที่สมดุล' },
  { role: 'det', labelTh: 'เดช', labelEn: 'Det', meaningTh: 'ความน่าเชื่อถือ ตำแหน่ง ชื่อเสียง และเวลาพูดแล้วคนรับฟัง' },
  { role: 'si', labelTh: 'ศรี', labelEn: 'Si', meaningTh: 'โชคลาภ เงินทอง เสน่ห์คนเอ็นดู และเรื่องดีๆ ที่ทำให้ยิ้มได้' },
  { role: 'mula', labelTh: 'มูละ', labelEn: 'Mula', meaningTh: 'เงินออม บ้าน ที่ดิน ทรัพย์สินก้อนใหญ่ และทุนสำรองระยะยาว' },
  { role: 'utsaha', labelTh: 'อุตสาหะ', labelEn: 'Utsaha', meaningTh: 'ไฟในการทำงาน โปรเจกต์ที่กำลังปั้น และความตั้งใจลุย' },
  { role: 'montri', labelTh: 'มนตรี', labelEn: 'Montri', meaningTh: 'ผู้ใหญ่ใจดี ที่ปรึกษา และคนที่พร้อมยื่นมือมาซัพพอร์ต' },
  { role: 'kalakini', labelTh: 'กาลกิณี', labelEn: 'Kalakini', meaningTh: 'จุดที่ควรเช็กซ้ำให้ชัวร์ ผ่อนจังหวะ และไม่รีบร้อนตัดสินใจ' },
];

export const RERK_9_META: {
  index: number;
  nameTh: string;
  nameEn: string;
  rulerPlanetId: PlanetId;
  meaningTh: string;
}[] = [
  { index: 0, nameTh: 'ทลิทโทฤกษ์', nameEn: 'Daliddo', rulerPlanetId: '7', meaningTh: 'สายสู้ชีวิตปั้นตัวจากศูนย์ อดทน ขยัน และพึ่งพาตัวเองเก่งมาก' },
  { index: 1, nameTh: 'มหัทธโนฤกษ์', nameEn: 'Mahaddhano', rulerPlanetId: '6', meaningTh: 'สายบริหารความมั่งคั่ง หัวการค้าดี รสนิยมดี ต่อยอดเงินและงานเก่ง' },
  { index: 2, nameTh: 'โจโรฤกษ์', nameEn: 'Coro', rulerPlanetId: '1', meaningTh: 'สายกลยุทธ์หัวไว พลิกแพลงแก้เกมเก่ง และคว้าจังหวะโอกาสได้ทันใจ' },
  { index: 3, nameTh: 'ภูมิปาโลฤกษ์', nameEn: 'Bhumipalo', rulerPlanetId: '2', meaningTh: 'สายวางรากฐานมั่นคง ใจดีดูแลคนเก่ง ถูกโฉลกกับที่ดินและองค์กรใหญ่' },
  { index: 4, nameTh: 'เทศาตรีฤกษ์', nameEn: 'Desatri', rulerPlanetId: '3', meaningTh: 'สายสังคมและคอนเนกชัน คุยสนุก ค้าขายต่างถิ่นและงานออนไลน์รุ่ง' },
  { index: 5, nameTh: 'เทวีฤกษ์', nameEn: 'Devi', rulerPlanetId: '8', meaningTh: 'สายเสน่ห์ละเมียดละไม รสนิยมเนี๊ยบ พูดจาน่าฟังและมีผู้ใหญ่เอ็นดู' },
  { index: 6, nameTh: 'เพชฌฆาตฤกษ์', nameEn: 'Pecchakata', rulerPlanetId: '5', meaningTh: 'สายตัดสินใจเด็ดขาด แก้โจทย์ยากแม่นยำ เหมาะกับแพทย์ วิศวะ กฎหมาย ไอที' },
  { index: 7, nameTh: 'ราชาฤกษ์', nameEn: 'Raja', rulerPlanetId: '4', meaningTh: 'สายผู้นำมองภาพรวมขาด มีวิสัยทัศน์กว้าง และได้รับความไว้วางใจสูง' },
  { index: 8, nameTh: 'สมโณฤกษ์', nameEn: 'Samano', rulerPlanetId: '9', meaningTh: 'สายปัญญาลึกซึ้ง ใจเย็นมีเหตุผล เหมาะกับงานที่ปรึกษา วิชาการ และงานสอน' },
];

export const NAKSHATRA_27_NAMES_TH: string[] = [
  'อัศวินี', 'ภรณี', 'กฤตติกา', 'โรหิณี', 'มฤคศิระ', 'อารทรา', 'ปุนรพสุ', 'ปุษยะ', 'อาศเลษา',
  'มฆา', 'ปุพพผลคุณี', 'อุตตรผลคุณี', 'หัสตะ', 'จิตรา', 'สวาติ', 'วิสาขา', 'อนุราธา', 'เชษฐา',
  'มูละ', 'ปุพพาษาฒ', 'อุตตราษาฒ', 'ศรวณะ', 'ธนิษฐา', 'ศตภิษัช', 'ปุพพภัทรบท', 'อุตตรภัทรบท', 'เรวดี',
];

export const THAI_MONTHS_SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
export const THAI_MONTHS_FULL = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม',
];
export const EN_MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

