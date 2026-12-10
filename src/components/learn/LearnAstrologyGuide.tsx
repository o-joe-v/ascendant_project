'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BirthInput,
  calculateNatalChart,
  THAI_ZODIAC,
} from '@/lib/astrology';
import { decodeBirthInputFromParam } from '@/lib/storage/url-codec';
import { MascotStage } from '@/components/charts/MascotStage';
import { ThaiWheelChart } from '@/components/charts/ThaiWheelChart';
import { ThaiGridChart } from '@/components/charts/ThaiGridChart';
import { AstroTerm } from '@/components/ui/AstroTerm';
import { RichAstroText } from '@/components/ui/RichAstroText';

export interface LearnAstrologyGuideProps {
  chartParam?: string;
}

const SAMPLE_BIRTH_INPUT: BirthInput = {
  name: 'น้องดาว (ดวงตัวอย่าง)',
  birthDate: '1995-08-14',
  birthTime: '09:42',
  unknownTime: false,
  latitude: 13.7563,
  longitude: 100.5018,
  locationName: 'กรุงเทพมหานคร (Bangkok)',
  dayCutAtSixAm: true,
  system: 'suriyayatra',
  transitDate: '2026-04-14',
};

interface ChapterNavItem {
  id: string;
  shortLabel: string;
  topicLabel: string;
  emoji: string;
}

const CHAPTER_NAV: ChapterNavItem[] = [
  { id: 'chapter-1', shortLabel: 'บทที่ 1', topicLabel: 'ผัง 12 ช่อง', emoji: '🎡' },
  { id: 'chapter-2', shortLabel: 'บทที่ 2', topicLabel: 'ลัคนา vs ราศี', emoji: '🧭' },
  { id: 'chapter-3', shortLabel: 'บทที่ 3', topicLabel: 'แก๊งดาว 10 ดวง', emoji: '🌟' },
  { id: 'chapter-4', shortLabel: 'บทที่ 4', topicLabel: 'บ้าน 12 ห้อง', emoji: '🏠' },
  { id: 'chapter-5', shortLabel: 'บทที่ 5', topicLabel: 'สูตรลัด 3 ขั้น', emoji: '🎯' },
];

interface PlanetCharacterGuide {
  id: '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '0';
  thaiNumeral: string;
  nameTh: string;
  shortTag: string;
  emoji: string;
  groupBadge: string;
  groupToneClass: string;
  friendVibe: string;
  caresAbout: string;
  brightSide: string;
  gentleWatchout: string;
}

const PLANET_CHARACTERS: PlanetCharacterGuide[] = [
  {
    id: '1',
    thaiNumeral: '๑',
    nameTh: 'ดาวอาทิตย์',
    shortTag: 'หัวหน้าแก๊งไฟแรง',
    emoji: '☀️',
    groupBadge: 'สายโค้ชปั้นแกร่ง • บาปเคราะห์',
    groupToneClass: 'bg-[#fff1c2]',
    friendVibe:
      'เพื่อนที่เป็นหัวหน้ากลุ่มโดยธรรมชาติ มีความมั่นใจ รักศักดิ์ศรี เวลาไปเที่ยวไหนเป็นคนช่วยตัดสินใจให้เพื่อนๆ พึ่งพาได้เสมอ',
    caresAbout:
      'เป้าหมายหลักของชีวิต ชื่อเสียง ตำแหน่งหน้าที่ ความเป็นผู้นำ และเรื่องที่ทำให้คุณรู้สึกภูมิใจในตัวเอง',
    brightSide:
      'กล้าคิดกล้านำ มีออร่าน่าเชื่อถือ ผู้ใหญ่มองเห็นผลงานเด่นชัด ทำอะไรมีเป้าหมายชัดเจน',
    gentleWatchout:
      'บางทีตั้งมาตรฐานกับตัวเองสูงไปนิด หรือเผลอใจร้อนอยากให้ทุกอย่างเป๊ะดั่งใจ ต้องหัดชมตัวเองบ่อยๆ น้า',
  },
  {
    id: '2',
    thaiNumeral: '๒',
    nameTh: 'ดาวจันทร์',
    shortTag: 'สายซัพพอร์ตใจดี',
    emoji: '🌙',
    groupBadge: 'สายโอบกอดอบอุ่น • ศุภเคราะห์',
    groupToneClass: 'bg-[#dcf7ec]',
    friendVibe:
      'เพื่อนคนละมุนประจำกลุ่มที่คอยถามว่า "กินข้าวยัง เหนื่อยไหม?" ใส่ใจรายละเอียดความรู้สึกคนรอบข้าง อยู่ใกล้แล้วสบายใจสุดๆ',
    caresAbout:
      'อารมณ์ความรู้สึกข้างใน เสน่ห์เมตตามหานิยม การดูแลเทคแคร์ งานบริการ และความอุ่นใจในชีวิตประจำวัน',
    brightSide:
      'มีเสน่ห์น่ารัก ใครเห็นก็เอ็นดู เข้าใจหัวอกคนอื่นเก่งมาก ปรับตัวนุ่มนวลเข้ากับคนได้ทุกวัย',
    gentleWatchout:
      'เซนซิทีฟรับอารมณ์คนอื่นเข้าตัวง่าย บางคืนแอบคิดวนเรื่องเก่าๆ ต้องมีมุมพักฮีลใจให้ตัวเองเสมอ',
  },
  {
    id: '3',
    thaiNumeral: '๓',
    nameTh: 'ดาวอังคาร',
    shortTag: 'สายลุยเครื่องร้อน',
    emoji: '🔥',
    groupBadge: 'สายโค้ชปั้นแกร่ง • บาปเคราะห์',
    groupToneClass: 'bg-[#ffe0ea]',
    friendVibe:
      'เพื่อนสาย Action พูดปุ๊บลุกไปทำปั๊บ! ชอบความท้าทาย ไม่ชอบอะไรอ้อมค้อมยืดยาด จริงใจตรงไปตรงมาสุดๆ',
    caresAbout:
      'แรงขับเคลื่อน ความขยัน กล้าได้กล้าเสีย พลังงานร่างกาย กีฬา งานช่างวิศวะ และการลงมือปฏิบัติจริง',
    brightSide:
      'ขยันสู้งาน ลุยงานยากเสร็จไวทันใจ กล้าตัดสินใจในจังหวะคับขัน ไม่กลัวความเหนื่อย',
    gentleWatchout:
      'เครื่องร้อนไว หงุดหงิดง่ายเวลาคนทำงานช้า หรือพูดตรงเกินไปนิด แค่สูดหายใจนับ 1–3 ก่อนตอบก็ชนะเลิศ!',
  },
  {
    id: '4',
    thaiNumeral: '๔',
    nameTh: 'ดาวพุธ',
    shortTag: 'นักคุยหัวไวตัวตึง',
    emoji: '💬',
    groupBadge: 'สายโอบกอดอบอุ่น • ศุภเคราะห์',
    groupToneClass: 'bg-[#dcf7ec]',
    friendVibe:
      'เพื่อนที่เป็นแอดมินกลุ่มแชต รู้ข่าวไว เล่าเรื่องยากให้สนุกเก่ง มีมุกทันสมัย และเป็นตัวกลางเชื่อมเพื่อนทุกแก๊งเข้าด้วยกัน',
    caresAbout:
      'การพูดคุยสื่อสาร ไหวพริบการคิดวิเคราะห์ การค้าขาย เจรจาต่อรอง งานเขียนคอนเทนต์ และเอกสารสัญญา',
    brightSide:
      'พูดจาน่าฟัง แก้ปัญหาเฉพาะหน้าคล่องตัว เรียนรู้สิ่งใหม่ไวมาก หยิบจับอะไรมาเล่าขายก็น่าสนใจ',
    gentleWatchout:
      'ในหัวเปิดแท็บคิดพร้อมกันสิบเรื่องจนบางทีล้า หรือรับปากงานเยอะเกิน ต้องจดโน้ตช่วยจัดลำดับนิดนึง',
  },
  {
    id: '5',
    thaiNumeral: '๕',
    nameTh: 'ดาวพฤหัสบดี',
    shortTag: 'ที่ปรึกษาผู้แสนดี',
    emoji: '📚',
    groupBadge: 'ดาวศุภเคราะห์ดวงใหญ่ • ตัวช่วยคุ้มครอง',
    groupToneClass: 'bg-[#fff1c2]',
    friendVibe:
      'รุ่นพี่หรือเพื่อนสายอบอุ่นมีเหตุผล เวลาใครมีปัญหาชีวิตก็จะทักหาคนนี้ก่อน เพราะให้คำแนะนำดี มีสติ และใจกว้างเสมอ',
    caresAbout:
      'สติปัญญา การเรียนรู้ ความยุติธรรม ครูบาอาจารย์ ผู้ใหญ่อุปถัมภ์ และโอกาสดีๆ ที่เข้ามาช่วยประคองดวง',
    brightSide:
      'มองโลกเป็นระบบ มีผู้ใหญ่ใจดีคอยเปิดทางให้ มักรอดพ้นเรื่องยากๆ ได้เพราะความซื่อสัตย์และความรู้ติดตัว',
    gentleWatchout:
      'บางครั้งขี้เกรงใจหรือยึดหลักการเป๊ะจนไม่ค่อยกล้าปล่อยจอย ลองตามใจตัวเองเล่นสนุกบ้างก็ได้น้า',
  },
  {
    id: '6',
    thaiNumeral: '๖',
    nameTh: 'ดาวศุกร์',
    shortTag: 'สายชิลรสนิยมปัง',
    emoji: '💖',
    groupBadge: 'สายโอบกอดอบอุ่น • ศุภเคราะห์',
    groupToneClass: 'bg-[#ffe0ea]',
    friendVibe:
      'เพื่อนสายคาเฟ่ รู้จักร้านอร่อย แต่งตัวดูดี อารมณ์ดีมีรอยยิ้ม อยู่ด้วยแล้วโลกสดใสเหมือนเปิดเพลงโปรดคลอเบาๆ',
    caresAbout:
      'ความรัก ความสุข รสนิยม ศิลปะความสวยงาม เสน่ห์ดึงดูดใจ รวมถึงเงินสดและรายได้ที่หมุนเวียนคล่องมือ',
    brightSide:
      'หาเงินเก่งและรู้วิธีใช้ชีวิตให้มีความสุข มีเสน่ห์ดึงดูดมิตรและโอกาสดีๆ เข้าหาตัวแบบไม่ต้องฝืน',
    gentleWatchout:
      'แพ้คำว่า "ของมันต้องมี" หรือตามใจตัวเองเรื่องกินช้อปเพลินไปนิด แบ่งกระปุกออมก่อนช้อปจะปังมาก!',
  },
  {
    id: '7',
    thaiNumeral: '๗',
    nameTh: 'ดาวเสาร์',
    shortTag: 'สายอึดสร้างตึกสูง',
    emoji: '🪨',
    groupBadge: 'สายโค้ชปั้นแกร่ง • บาปเคราะห์',
    groupToneClass: 'bg-[#dff2ff]',
    friendVibe:
      'เพื่อนพูดน้อยต่อยหนัก ดูขรึมๆ จริงจัง แต่รับผิดชอบงานโคตรเก่ง ถ้าสัญญากับใครไว้คือทำจนสำเร็จไม่เคยทิ้งกลางคัน',
    caresAbout:
      'ความอดทนระยะยาว งานโครงสร้างใหญ่ โรงงาน ที่ดินอสังหาริมทรัพย์ วินัยชีวิต และความสำเร็จที่ปั้นมาด้วยมือตัวเอง',
    brightSide:
      'ความอึดระดับสิบ! ยิ่งเวลาผ่านไปยิ่งมั่นคงมั่งคั่ง สร้างรากฐานชีวิตที่แข็งแรงไม่มีใครโค่นลงได้ง่ายๆ',
    gentleWatchout:
      'ไม่ใช่ดาวโชคร้ายนะ! แค่ชอบแบกความรับผิดชอบไว้คนเดียวจนตึงเกินไป วางกระเป๋าหนักๆ ลงแล้วพักผ่อนบ้าง',
  },
  {
    id: '8',
    thaiNumeral: '๘',
    nameTh: 'ดาวราหู',
    shortTag: 'สายเทรนด์พลิกเกมไว',
    emoji: '🌘',
    groupBadge: 'สายโค้ชปั้นแกร่ง • บาปเคราะห์',
    groupToneClass: 'bg-[#dff2ff]',
    friendVibe:
      'เพื่อนสายครีเอทีฟนอนดึก รู้จักแอปใหม่ เทรนด์ไวรัล ต่างประเทศ กล้าคิดนอกกรอบในแบบที่คนอื่นคาดไม่ถึง',
    caresAbout:
      'การเปลี่ยนแปลงรวดเร็ว โลกออนไลน์ โซเชียลมีเดีย งานต่างชาติต่างภาษา การลงทุนเก็งกำไร และการพลิกแพลงแก้เกม',
    brightSide:
      'หัวไวทันโลก จับกระแสเก่งมาก พลิกวิกฤตเป็นโอกาสใหญ่ได้แบบก้าวกระโดด ไม่ติดอยู่ในกรอบเดิมๆ',
    gentleWatchout:
      'ระวังอินกับอะไรเร็วเกินไปจนวู่วาม แค่เช็กข้อมูลให้ชัวร์สองรอบก่อนโอนหรือก่อนตัดสินใจใหญ่ก็สบายใจหายห่วง!',
  },
  {
    id: '9',
    thaiNumeral: '๙',
    nameTh: 'ดาวเกตุ',
    shortTag: 'สายเซนส์แม่นมีองค์คุ้ม',
    emoji: '🔮',
    groupBadge: 'ดาววิญญาณธาตุ • เซนส์ & เทคโนโลยี',
    groupToneClass: 'bg-[#fff1c2]',
    friendVibe:
      'เพื่อนที่มีลางสังหรณ์แม่นแปลกๆ บางวันอินสายมู-ประวัติศาสตร์ อีกวันอินแกดเจ็ต AI ล้ำยุค มีเอกลักษณ์เฉพาะตัวสูงมาก',
    caresAbout:
      'เซนส์สัญชาตญาณ สิ่งศักดิ์สิทธิ์คุ้มครอง เรื่องล้ำสมัยเทคโนโลยี ต่างแดน รวมถึงของวินเทจและจิตวิญญาณ',
    brightSide:
      'มักมีเรื่องบังเอิญดีๆ มาช่วยทันเวลา คิดไอเดียแปลกใหม่ไม่ซ้ำใคร เชื่อมโยงศาสตร์เก่ากับเทคโนโลยีใหม่ได้เก่ง',
    gentleWatchout:
      'บางช่วงอารมณ์ติสต์แตก คิดฟุ้งกระจายจับต้นชนปลายไม่ถูก ลองเขียนสรุปลงกระดาษจะช่วยให้ไอเดียคมกริบ',
  },
  {
    id: '0',
    thaiNumeral: '๐',
    nameTh: 'ดาวมฤตยู',
    shortTag: 'นักปฏิวัติอัปเกรดชีวิต',
    emoji: '⚡',
    groupBadge: 'ดาวอากาศธาตุ • นวัตกรรม & การเปลี่ยนแปลง',
    groupToneClass: 'bg-[#dff2ff]',
    friendVibe:
      'เพื่อนสายเนิร์ดอัจฉริยะ ชอบรื้อระบบเก่าที่ไม่เวิร์กทิ้งแล้วเขียนวิธีใหม่ที่ล้ำกว่าเดิม รักอิสระ ไม่ชอบทำตามสูตรสำเร็จใคร',
    caresAbout:
      'นวัตกรรม วิทยาศาสตร์ งานวิจัย เทคโนโลยีอนาคต การฉีกกรอบเดิม และการอัปเดตชีวิตสู่เวอร์ชันใหม่',
    brightSide:
      'กล้าเปลี่ยนตัวเองก่อนใคร มองเห็นอนาคตล่วงหน้า เหมาะมากกับงานยุคดิจิทัล นวัตกรรม และอาชีพอิสระยุคใหม่',
    gentleWatchout:
      'เวลามีเรื่องเปลี่ยนปุบปับอย่าเพิ่งตกใจ มฤตยูแค่มาช่วยโละของเก่าที่คับเกินไป เพื่อเปิดทางให้ชีวิตอัปเกรดขึ้น!',
  },
];

interface HouseRoomGuide {
  num: number;
  nameTh: string;
  everydayTitle: string;
  emoji: string;
  isChallengingName?: boolean;
  whatItMeans: string;
  exampleInAction: string;
}

const HOUSE_ROOMS: HouseRoomGuide[] = [
  {
    num: 1,
    nameTh: 'ตนุ',
    everydayTitle: 'ตัวเราเอง',
    emoji: '🙋',
    whatItMeans:
      'ห้องโถงหน้าบ้าน! บอกบุคลิกภาพ นิสัยใจคอ สุขภาพกายใจ และพลังงานหลักที่คนเห็นทันทีที่เจอคุณ (คือช่องเดียวกับที่มีตัว ล นั่งอยู่นั่นเอง)',
    exampleInAction:
      'เช่น ถ้ามีดาวพุธ (๔) มานั่งห้องนี้ คุณก็จะเป็นคนช่างคุย หัวไว ยิ้มแย้มเข้ากับคนง่ายตั้งแต่แรกเจอ',
  },
  {
    num: 2,
    nameTh: 'กดุมพะ',
    everydayTitle: 'กระเป๋าตังค์',
    emoji: '👛',
    whatItMeans:
      'ห้องเก็บเงินสดและบัญชีรายรับ! บอกสไตล์การหาเงิน ช่องทางรายได้หลัก และนิสัยการใช้จ่ายของคุณ',
    exampleInAction:
      'เช่น ถ้ามีดาวศุกร์ (๖) หรือพฤหัสฯ (๕) มานั่งห้องนี้ มักหาเงินคล่อง มีช่องทางสร้างรายได้จากของสวยๆ งามๆ หรือความรู้',
  },
  {
    num: 3,
    nameTh: 'สหัชชะ',
    everydayTitle: 'เพื่อน & คอนเนกชัน',
    emoji: '🤝',
    whatItMeans:
      'ห้องรับแขกและแชตกลุ่ม! เกี่ยวกับเพื่อนฝูง พี่น้อง สังคมรอบตัว การติดต่อเจรจา และการเดินทางใกล้ๆ ในชีวิตประจำวัน',
    exampleInAction:
      'เช่น ถ้ามีดาวเด่นในห้องนี้ ไปที่ไหนก็มีเพื่อนช่วยชี้ช่องทางดีๆ ทำงานสายประสานงานหรือคอมมูนิตี้รุ่งมาก',
  },
  {
    num: 4,
    nameTh: 'พันธุ',
    everydayTitle: 'บ้าน & ครอบครัว',
    emoji: '🏡',
    whatItMeans:
      'ห้องนั่งเล่นแสนอบอุ่น! บอกเรื่องครอบครัว พ่อแม่ญาติผู้ใหญ่ บ้าน คอนโด รถยนต์ และความมั่นคงทางใจ',
    exampleInAction:
      'เช่น ถ้ามีดาวเสาร์ (๗) หรือพฤหัสฯ (๕) มีกำลังดีในห้องนี้ มักสร้างหลักฐานบ้านช่องที่ดินระยะยาวได้มั่นคงแข็งแรง',
  },
  {
    num: 5,
    nameTh: 'ปุตตะ',
    everydayTitle: 'โปรเจกต์สนุก & ไอเดียใหม่',
    emoji: '🎨',
    whatItMeans:
      'ห้องสตูดิโอของเล่นและงานสร้างสรรค์! บอกเรื่องไอเดียใหม่ๆ งานอดิเรกสุดรัก สัตว์เลี้ยง น้องๆ ในทีม ลูกหลาน และโชคลาภกรุบกริบ',
    exampleInAction:
      'เช่น ถ้ามีดาวอาทิตย์ (๑) หรือราหู (๘) อยู่ห้องนี้ มักมีหัวครีเอทีฟ ชอบปั้นโปรเจกต์ใหม่ของตัวเองให้คนร้องว้าว',
  },
  {
    num: 6,
    nameTh: 'อริ',
    everydayTitle: 'ด่านฝึกฝีมือ & แก้โจทย์',
    emoji: '🛠️',
    isChallengingName: true,
    whatItMeans:
      'ห้องยิมออกกำลังสมอง! ไม่ใช่ศัตรูร้ายกาจ แต่คือโจทย์ท้าทาย ปัญหาหน้างานที่ต้องเข้าไปเคลียร์ รวมถึงการดูแลสุขภาพและวินัยการเงิน',
    exampleInAction:
      'เช่น คนที่มีดาวเก่งๆ ในห้องอริ มักเป็น "มือปราบแก้ปัญหา" ประจำทีม งานซัพพอร์ต หมอ วิศวะ ทนาย หรือที่ปรึกษาจะรุ่งสุดๆ!',
  },
  {
    num: 7,
    nameTh: 'ปัตนิ',
    everydayTitle: 'คนรัก & หุ้นส่วนคู่คิด',
    emoji: '💞',
    whatItMeans:
      'ห้องฝั่งตรงข้ามตัวเราพอดี! บอกสเปกคนรัก คู่ชีวิต หุ้นส่วนธุรกิจ และสไตล์การดีลงานร่วมกับคนอื่นแบบตัวต่อตัว',
    exampleInAction:
      'เช่น ถ้ามีดาวจันทร์ (๒) หรือศุกร์ (๖) นั่งห้องนี้ มักแพ้ทางคนพูดจาอ่อนโยน ดูแลเก่ง และทำงานเป็นคู่ดูโอ้ได้ดีมาก',
  },
  {
    num: 8,
    nameTh: 'มรณะ',
    everydayTitle: 'การเปลี่ยนบทใหม่ & ต่างแดน',
    emoji: '✈️',
    isChallengingName: true,
    whatItMeans:
      'ห้องรีโนเวทและพาสปอร์ตเดินทางไกล! ไม่ได้แปลว่าเรื่องร้าย แต่คือการจบฉากเก่าเพื่อเติบโตในที่ใหม่ ต่างประเทศ มรดก ประกันภัย หรืองานวิจัยลึกๆ',
    exampleInAction:
      'เช่น ถ้าดาวการงานเชื่อมกับห้องมรณะ หลายคนทำงานบริษัทข้ามชาติ นำเข้า-ส่งออก สายสุขภาพ หรือย้ายเมืองแล้วปังกว่าอยู่กับที่!',
  },
  {
    num: 9,
    nameTh: 'ศุภะ',
    everydayTitle: 'ความก้าวหน้า & ผู้ใหญ่เอ็นดู',
    emoji: '🌈',
    whatItMeans:
      'ห้องชมวิวชั้นบนสุด! บอกเป้าหมายชีวิตระยะไกล การเรียนต่อ การพัฒนาตัวเอง ต่างประเทศ และผู้ใหญ่ใจดีที่คอยซัพพอร์ต',
    exampleInAction:
      'เช่น ถ้ามีดาวพฤหัสฯ (๕) หรืออาทิตย์ (๑) อยู่ห้องนี้ มักมีผู้ใหญ่เมตตาชี้ทางสว่าง มีโอกาสก้าวหน้าไกลเกินฝัน',
  },
  {
    num: 10,
    nameTh: 'กัมมะ',
    everydayTitle: 'งานที่ทำ & อาชีพหลัก',
    emoji: '💼',
    whatItMeans:
      'ห้องทำงานและเวทีโชว์ฝีมือ! บอกสไตล์การทำงาน อาชีพที่ถนัด ความรับผิดชอบ และผลงานที่สร้างชื่อให้คนจำคุณได้',
    exampleInAction:
      'เช่น ถ้ามีดาวอังคาร (๓) อยู่ห้องกัมมะ จะชอบงานลุยเห็นผลจริง ไม่ชอบนั่งว่าง ยิ่งงานท้าทายยิ่งมีไฟ!',
  },
  {
    num: 11,
    nameTh: 'ลาภะ',
    everydayTitle: 'โชคลาภผลตอบแทน',
    emoji: '🎁',
    whatItMeans:
      'ห้องรับรางวัลและโบนัส! บอกเรื่องผลกำไร ความสำเร็จที่ได้มาอย่างราบรื่น ข่าวดี โชคลาภ และกัลยาณมิตรที่นำโอกาสมาให้',
    exampleInAction:
      'เช่น ถ้ามีดาวหลายดวงในห้องลาภะ มักมีโชคจากคอนเนกชัน ลงแรงทำอะไรก็เก็บเกี่ยวดอกผลกลับมาได้คุ้มเหนื่อย',
  },
  {
    num: 12,
    nameTh: 'วินาศ',
    everydayTitle: 'งานเบื้องหลัง & โลกส่วนตัว',
    emoji: '🎧',
    isChallengingName: true,
    whatItMeans:
      'ห้องลับส่วนตัวหลังม่านเวที! ไม่ได้แปลว่าพังทลาย แต่คือมุมชาร์จแบตเงียบๆ งานเบื้องหลัง งานออนไลน์ไร้พรมแดน และโชคที่มาแบบเซอร์ไพรส์',
    exampleInAction:
      'เช่น คนที่มีดาวเด่นในห้องวินาศ มักเป็นผู้อยู่เบื้องหลังความสำเร็จ วางแผนเงียบๆ ไม่ชอบอวดตัว แต่ผลงานปังมาก!',
  },
];

interface PowerBadgeGuide {
  termKey: string;
  badgeText: string;
  emoji: string;
  pillClass: string;
  nickname: string;
  easyMeaning: string;
}

const POWER_BADGES: PowerBadgeGuide[] = [
  {
    termKey: 'dignity_kaset',
    badgeText: 'เกษตร',
    emoji: '🏡',
    pillClass: 'bg-[#fff1c2] border-[#4a2c24]',
    nickname: 'เจ้าของบ้านตัวจริง',
    easyMeaning:
      'ดาวนั่งสบายอยู่ในบ้านตัวเอง! เรื่องของดาวดวงนั้นจะมั่นคง ไว้ใจได้ระยะยาว และพึ่งพาฝีมือตัวเองได้เต็มร้อย',
  },
  {
    termKey: 'dignity_maha_uch',
    badgeText: 'มหาอุจจ์',
    emoji: '🌟',
    pillClass: 'bg-[#ffd65c] border-[#4a2c24]',
    nickname: 'ตัวท็อปพลังพีค',
    easyMeaning:
      'ดาวเปิดโหมดสปอตไลต์สว่างสุด! ส่งให้เรื่องนั้นโดดเด่น มีออร่าทะเยอทะยาน และทำผลงานได้ระดับแถวหน้า',
  },
  {
    termKey: 'dignity_racha_chok',
    badgeText: 'ราชาโชค',
    emoji: '👑',
    pillClass: 'bg-[#dcf7ec] border-[#4a2c24]',
    nickname: 'เสน่ห์ดีคนเอ็นดู',
    easyMeaning:
      'เหมือนพกบัตร VIP ติดตัว! มักมีคนเมตตาหยิบยื่นโอกาสและความช่วยเหลือมาให้แบบไม่ต้องไปเหนื่อยแย่งชิงกับใคร',
  },
  {
    termKey: 'dignity_maha_jak',
    badgeText: 'มหาจักร',
    emoji: '🚀',
    pillClass: 'bg-[#dff2ff] border-[#4a2c24]',
    nickname: 'สายลุยปั้นตัวเอง',
    easyMeaning:
      'ดาวนักบุกเบิก! ช่วงแรกอาจมีโจทย์ให้ต้องออกแรงลุยเองก่อน แต่พอจับทางได้จะพุ่งทะยานสำเร็จใหญ่โตไม่ธรรมดา',
  },
  {
    termKey: 'taksa_si',
    badgeText: 'ศรี',
    emoji: '🍀',
    pillClass: 'bg-[#9fe6cb] border-[#4a2c24]',
    nickname: 'เรื่องเฮงหนุนดวง',
    easyMeaning:
      'ป้ายมงคลจากระบบวันเกิด (ทักษา)! ดาวดวงไหนได้ป้าย "ศรี" เรื่องนั้นจะเป็นแต้มต่อ นำความราบรื่นและข่าวดีมาให้เสมอ',
  },
  {
    termKey: 'taksa_kalakini',
    badgeText: 'กาลกิณี',
    emoji: '🚦',
    pillClass: 'bg-[#ffe0ea] border-[#4a2c24]',
    nickname: 'จุดที่ต้องเช็กให้ชัวร์ก่อนทำ',
    easyMeaning:
      'ไม่ใช่คำสาปน่ากลัวน้า! เป็นแค่ป้ายจราจรเตือนว่า "เรื่องนี้มีโอกาสสะดุดจุกจิก ให้เช็กซ้ำสองรอบและใจเย็นก่อนตัดสินใจ"',
  },
];

interface ChecklistStep {
  id: number;
  title: string;
  detail: string;
}

const SELF_READING_STEPS: ChecklistStep[] = [
  {
    id: 1,
    title: 'ขั้นที่ 1: หาตัว ล (ลัคนา) ให้เจอก่อน',
    detail:
      'กวาดตาหาตัวอักษร "ล" สีชมพูในผังว่าอยู่ราศีไหน นั่นแหละคือบุคลิกด่านหน้าและจุดเริ่มต้นนับห้องที่ 1 ของคุณ!',
  },
  {
    id: 2,
    title: 'ขั้นที่ 2: ดูว่ามีดาวไปมุงรวมกันช่องไหนเยอะสุดไหม',
    detail:
      'ถ้าช่องไหนมีเลขไทยเกาะกลุ่มกัน 2–3 ดวงขึ้นไป แปลว่าพลังงานชีวิตและความสนใจของคุณมักไปคึกคักอยู่ในห้องเรื่องนั้นเป็นพิเศษ',
  },
  {
    id: 3,
    title: "ขั้นที่ 3: จิ้มดูป้ายสีและคำแปลในแท็บ 'ลักษณะคนนี้'",
    detail:
      'ไม่ต้องนั่งท่องจำทุกสูตรเอง! เปิดแท็บ "ลักษณะคนนี้" ระบบแปลนิสัยลึก จุดแข็ง และเสียงในใจจากดาวทุกดวงให้อ่านเพลินๆ ทันที',
  },
];

export function LearnAstrologyGuide({ chartParam }: LearnAstrologyGuideProps) {
  const [activeChapter, setActiveChapter] = useState<string>('chapter-1');
  const [chartViewMode, setChartViewMode] = useState<'wheel' | 'grid'>('wheel');
  const [chartSource, setChartSource] = useState<'sample' | 'user'>('sample');
  const [selectedPlanetId, setSelectedPlanetId] = useState<PlanetCharacterGuide['id']>('1');
  const [selectedHouseNum, setSelectedHouseNum] = useState<number>(1);
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({
    1: false,
    2: false,
    3: false,
  });

  const sampleChart = useMemo(() => calculateNatalChart(SAMPLE_BIRTH_INPUT), []);

  const decodedUserInput = useMemo(
    () => decodeBirthInputFromParam(chartParam),
    [chartParam],
  );

  const userChart = useMemo(
    () => (decodedUserInput ? calculateNatalChart(decodedUserInput) : null),
    [decodedUserInput],
  );

  const activeTutorialChart =
    chartSource === 'user' && userChart ? userChart : sampleChart;

  const activeAscRasiName = THAI_ZODIAC[activeTutorialChart.ascendant.rasi].nameTh;
  const activeMoneyRasiName =
    THAI_ZODIAC[(activeTutorialChart.ascendant.rasi + 1) % 12].nameTh;

  const selectedPlanet = useMemo(
    () =>
      PLANET_CHARACTERS.find((p) => p.id === selectedPlanetId) ??
      PLANET_CHARACTERS[0],
    [selectedPlanetId],
  );

  const selectedHouse = useMemo(
    () =>
      HOUSE_ROOMS.find((h) => h.num === selectedHouseNum) ?? HOUSE_ROOMS[0],
    [selectedHouseNum],
  );

  const completedCount = Object.values(checkedSteps).filter(Boolean).length;

  const backHref = chartParam ? `/?c=${encodeURIComponent(chartParam)}` : '/';
  const characterCtaHref = chartParam
    ? `/?c=${encodeURIComponent(chartParam)}&tab=character`
    : '/?tab=character';

  const handleJumpChapter = (chapterId: string) => {
    setActiveChapter(chapterId);
    if (typeof document !== 'undefined') {
      const el = document.getElementById(chapterId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const toggleChecklistStep = (stepId: number) => {
    setCheckedSteps((prev) => ({
      ...prev,
      [stepId]: !prev[stepId],
    }));
  };

  return (
    <div className="min-h-screen polka-canvas text-[#4a2c24]">
      {/* =====================================================================
          STICKY PASTEL TOPBAR + CHAPTER JUMP PILLS
         ===================================================================== */}
      <header className="sticky top-0 z-30 bg-[#fff8ee]/95 backdrop-blur-sm border-b-[2.5px] border-[#4a2c24]">
        <div className="max-w-[1040px] mx-auto px-4 pt-2.5 pb-2 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <Link
              href={backHref}
              className="horo-pill hover:bg-[#fff1c2] shrink-0"
            >
              <span>← กลับหน้าดูดวง</span>
            </Link>

            <div className="inline-flex items-center gap-1.5 px-3.5 h-[38px] rounded-[19px] bg-[#ffd65c] border-[2.5px] border-[#4a2c24] text-[#4a2c24] font-extrabold text-[13px] sm:text-[14px] shadow-[0_3px_0_#f1d9c4]">
              <span>🎓 ห้องเรียนดูดวงฉบับจับมือทำ</span>
            </div>
          </div>

          {/* Chapter Jump Pills (บทที่ 1..5) */}
          <nav
            aria-label="สารบัญบทเรียนดูดวง"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
          >
            {CHAPTER_NAV.map((ch) => {
              const isCurrent = activeChapter === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => handleJumpChapter(ch.id)}
                  className={`shrink-0 inline-flex items-center gap-1 px-3 py-1 rounded-full border-[2px] border-[#4a2c24] text-[12.5px] sm:text-[13px] font-extrabold transition-all ${
                    isCurrent
                      ? 'bg-[#ff8fb3] text-[#4a2c24] shadow-[0_2px_0_#e2668f]'
                      : 'bg-white text-[#4a2c24] hover:bg-[#fff1c2]'
                  }`}
                >
                  <span>{ch.emoji}</span>
                  <span>{ch.shortLabel}</span>
                  <span className="hidden sm:inline text-[#7a5548] font-bold">
                    • {ch.topicLabel}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* =====================================================================
          MAIN TUTORIAL CONTENT
         ===================================================================== */}
      <main className="max-w-[1040px] mx-auto px-4 pt-6 pb-16 flex flex-col gap-7">
        {/* HERO WELCOME MASCOT STAGE */}
        <section aria-label="บทนำห้องเรียนดูดวง">
          <div className="max-w-[760px] mx-auto flex flex-col gap-3">
            <MascotStage
              mode="onboarding"
              compact
              speechTag="ยินดีต้อนรับสู่วิชาดูดวง 101 🎓"
              speechLead="ภาษาเพื่อนเล่าให้ฟัง เข้าใจได้ใน 5 นาทีแม้เป็นศูนย์!"
              speechBody="เห็นวงกลมมีตัวเลขไทยเยอะๆ อย่าเพิ่งตาลายน้า จริงๆ [[chart_epae|ผังดวงอีแปะ]] ก็เหมือน 'บอร์ดเกมชีวิต 12 ช่อง' ที่มีแก๊งดวงดาวมานั่งคุยกัน ค่อยๆ ลองจิ้มเล่นทีละบทด้านล่าง รับรองร้องอ๋อแน่นอน ✨"
            />

            <div className="mx-3 sm:mx-5 px-4 py-2.5 rounded-[20px] bg-[#dff2ff] border-[2px] border-[#4a2c24] shadow-[0_3px_0_#f1d9c4] text-[13.5px] sm:text-[14px] text-[#4a2c24] flex items-center gap-2 flex-wrap justify-center text-center">
              <span className="font-extrabold">💡 ทริคลับประจำเว็บ:</span>
              <span>
                คำไหนมีเส้นประสีชมพู ลองเอาเมาส์วางหรือนิ้วแตะ เช่น{' '}
                <AstroTerm termKey="ascendant">ลัคนา</AstroTerm> หรือ{' '}
                <AstroTerm termKey="dignity_racha_chok">ราชาโชค</AstroTerm>{' '}
                จะมีป๊อปอัปแปลภาษาคนทั่วไปเด้งขึ้นมาช่วยทันที!
              </span>
            </div>
          </div>
        </section>

        {/* =====================================================================
            CHAPTER 1: วงกลม 12 ช่อง (ผังดวงอีแปะ) ดูยังไงไม่ให้มึน?
           ===================================================================== */}
        <section
          id="chapter-1"
          onMouseEnter={() => setActiveChapter('chapter-1')}
          className="horo-card scroll-mt-32"
          aria-labelledby="heading-chapter-1"
        >
          <div className="horo-card-tab tab-butter flex-wrap">
            <div className="flex items-center gap-2.5">
              <span className="horo-coin w-8 h-8 bg-white text-[14px]">1</span>
              <h2
                id="heading-chapter-1"
                className="text-[16px] sm:text-[18px] font-extrabold leading-snug"
              >
                บทที่ 1: วงกลม 12 ช่อง (ผังดวงอีแปะ) ดูยังไงไม่ให้มึน?
              </h2>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-white/90 border-[1.5px] border-[#4a2c24] text-[12px] font-extrabold">
              🎡 ลองจิ้มผังจริงได้เลย!
            </span>
          </div>

          <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Live Interactive Sample Chart */}
            <div className="lg:col-span-5 bg-white border-[2.5px] border-[#4a2c24] rounded-[24px] p-4 shadow-[0_4px_0_#f1d9c4] flex flex-col gap-3">
              {/* Switcher Row: Wheel vs Grid (+ optional User Chart toggle if chartParam present) */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div
                  className="inline-flex items-center rounded-full bg-[#fff8ee] border-[2px] border-[#4a2c24] p-0.5"
                  role="group"
                  aria-label="สลับรูปแบบผังดวง"
                >
                  <button
                    type="button"
                    onClick={() => setChartViewMode('wheel')}
                    className={`px-3 py-1 rounded-full text-[12.5px] font-extrabold transition-colors ${
                      chartViewMode === 'wheel'
                        ? 'bg-[#ffd65c] text-[#4a2c24]'
                        : 'text-[#7a5548] hover:text-[#4a2c24]'
                    }`}
                  >
                    🎡 วงล้ออีแปะ
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartViewMode('grid')}
                    className={`px-3 py-1 rounded-full text-[12.5px] font-extrabold transition-colors ${
                      chartViewMode === 'grid'
                        ? 'bg-[#ffd65c] text-[#4a2c24]'
                        : 'text-[#7a5548] hover:text-[#4a2c24]'
                    }`}
                  >
                    ⊞ ตารางราศี
                  </button>
                </div>

                {userChart ? (
                  <div
                    className="inline-flex items-center rounded-full bg-[#fff8ee] border-[2px] border-[#4a2c24] p-0.5"
                    role="group"
                    aria-label="เลือกดวงที่ใช้ทดลองจิ้ม"
                  >
                    <button
                      type="button"
                      onClick={() => setChartSource('sample')}
                      className={`px-2.5 py-1 rounded-full text-[11.5px] font-extrabold transition-colors ${
                        chartSource === 'sample'
                          ? 'bg-[#9fe6cb] text-[#4a2c24]'
                          : 'text-[#7a5548]'
                      }`}
                    >
                      ดวงตัวอย่าง
                    </button>
                    <button
                      type="button"
                      onClick={() => setChartSource('user')}
                      className={`px-2.5 py-1 rounded-full text-[11.5px] font-extrabold transition-colors ${
                        chartSource === 'user'
                          ? 'bg-[#ff8fb3] text-[#4a2c24]'
                          : 'text-[#7a5548]'
                      }`}
                    >
                      ✨ ดวงของคุณ
                    </button>
                  </div>
                ) : (
                  <span className="text-[11.5px] font-bold text-[#7a5548]">
                    🎯 ดวงตัวอย่างฝึกจิ้ม
                  </span>
                )}
              </div>

              {/* Live Chart Component */}
              <div className="pt-1">
                {chartViewMode === 'wheel' ? (
                  <ThaiWheelChart
                    chart={activeTutorialChart}
                    overlayMode="none"
                  />
                ) : (
                  <ThaiGridChart
                    chart={activeTutorialChart}
                    overlayMode="none"
                  />
                )}
              </div>

              <div className="px-3.5 py-2.5 rounded-[16px] bg-[#fff1c2] border-[2px] border-[#4a2c24] text-[13px] font-bold text-[#4a2c24] text-center leading-relaxed">
                👆 <span className="font-extrabold">ลองจิ้มตัว ล หรือเลข ๑–๙, ๐</span>{' '}
                ในผังด้านบนดูสิ! จะมีการ์ดบอกชื่อดาวและตำแหน่งเด้งออกมาให้ดูเลย
              </div>
            </div>

            {/* Right Column: 4 Zero-Jargon Explanation Cards */}
            <div className="lg:col-span-7 flex flex-col gap-3.5">
              <p className="text-[15px] text-[#7a5548] leading-relaxed">
                เวลาเห็นวงกลมโหรไทยครั้งแรก หลายคนนึกว่ายันต์คาถา! แต่จริงๆ{' '}
                <AstroTerm termKey="chart_epae">ผังดวงอีแปะ</AstroTerm> กับ{' '}
                <AstroTerm termKey="chart_grid">ผังราศีแบบตาราง</AstroTerm>{' '}
                คือข้อมูลเดียวกันเป๊ะ แยกส่วนประกอบออกเป็นแค่{' '}
                <strong className="text-[#4a2c24]">4 อย่างง่ายๆ</strong> นี้เอง:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Point 1 */}
                <div className="bg-white border-[2px] border-[#4a2c24] rounded-[20px] p-4 shadow-[0_3px_0_#f1d9c4] flex flex-col gap-1.5">
                  <div className="inline-flex items-center gap-1.5 font-extrabold text-[15px] text-[#4a2c24]">
                    <span>🍕 1. ช่องทั้ง 12 = 12 ราศี</span>
                  </div>
                  <p className="text-[13.5px] text-[#7a5548] leading-relaxed">
                    วงกลมถูกหั่นเป็น 12 ชิ้นเท่าๆ กัน ช่องละ 1 ราศี (เมษ พฤษภ เมถุน ... มีน)
                    ตำแหน่งแต่ละราศีล็อกอยู่กับที่เสมอเหมือนตัวเลขบนหน้าปัดนาฬิกา
                  </p>
                </div>

                {/* Point 2 */}
                <div className="bg-[#ffe0ea]/65 border-[2px] border-[#4a2c24] rounded-[20px] p-4 shadow-[0_3px_0_#f1d9c4] flex flex-col gap-1.5">
                  <div className="inline-flex items-center gap-1.5 font-extrabold text-[15px] text-[#4a2c24]">
                    <span>🚩 2. ตัว &ldquo;ล&rdquo; = จุดสตาร์ทตัวเรา</span>
                  </div>
                  <p className="text-[13.5px] text-[#7a5548] leading-relaxed">
                    มองหาตัวอักษร <strong className="text-[#e2668f]">ล</strong> (
                    <AstroTerm termKey="ascendant">ลัคนา</AstroTerm>) ก่อนเลย!{' '}
                    <strong className="text-[#4a2c24]">ล</strong> ตกอยู่ช่องไหน ช่องนั้นคือ{' '}
                    <strong className="text-[#4a2c24]">&ldquo;ห้องที่ 1 (ตัวเราเอง)&rdquo;</strong>{' '}
                    (อย่างในผังซ้ายมือ ล อยู่ที่ราศี{activeAscRasiName})
                  </p>
                </div>

                {/* Point 3 */}
                <div className="bg-[#dff2ff]/70 border-[2px] border-[#4a2c24] rounded-[20px] p-4 shadow-[0_3px_0_#f1d9c4] flex flex-col gap-1.5">
                  <div className="inline-flex items-center gap-1.5 font-extrabold text-[15px] text-[#4a2c24]">
                    <span>↺ 3. นับเดินหน้าแบบ &ldquo;ทวนเข็ม&rdquo;</span>
                  </div>
                  <p className="text-[13.5px] text-[#7a5548] leading-relaxed">
                    บนวงล้ออีแปะ โหรไทยจะนับห้องถัดไปแบบ{' '}
                    <strong className="text-[#4a2c24]">ทวนเข็มนาฬิกา</strong>! เช่น{' '}
                    {activeAscRasiName} เป็นห้อง 1 (ตัวเรา) → ขยับทวนเข็มไปช่อง{activeMoneyRasiName}{' '}
                    ก็จะเป็นห้อง 2 (กระเป๋าตังค์) วนไปจนครบ 12 ห้อง
                  </p>
                </div>

                {/* Point 4 */}
                <div className="bg-[#dcf7ec]/70 border-[2px] border-[#4a2c24] rounded-[20px] p-4 shadow-[0_3px_0_#f1d9c4] flex flex-col gap-1.5">
                  <div className="inline-flex items-center gap-1.5 font-extrabold text-[15px] text-[#4a2c24]">
                    <span>🎲 4. เลข ๑–๙, ๐ = ดาวที่มานั่งในห้อง</span>
                  </div>
                  <p className="text-[13.5px] text-[#7a5548] leading-relaxed">
                    เลขไทยคือชื่อย่อของดวงดาวทั้ง 10 ดวง (ไม่ใช่คะแนนนะ!) ถ้ามีเลขหลายตัวอยู่ช่องเดียวกัน
                    เรียกว่าดาวมานั่งรวมแก๊ง (<AstroTerm termKey="aspect_kum">กุมกัน</AstroTerm>)
                    เรื่องห้องนั้นจะเด่นเป็นพิเศษ!
                  </p>
                </div>
              </div>

              <div className="px-4 py-3 rounded-[18px] bg-[#fff8ee] border-[2px] horo-dashed text-[13.5px] text-[#7a5548] leading-relaxed">
                <strong className="text-[#4a2c24]">✨ จำง่ายๆ แค่ประโยคเดียว:</strong>{' '}
                <RichAstroText text="ช่องราศีใน [[chart_epae|ผังดวงอีแปะ]] คือ 'ฉากห้อง' ส่วนเลขไทยคือ 'นักแสดง' — นักแสดงนิสัยแบบไหนเดินเข้าไปนั่งคุยกัน ([[aspect_kum|กุมกัน]]) ในห้องเรื่องอะไร ก็จะเกิดเรื่องราวสไตล์นั้นขึ้นนั่นเอง!" />
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================================
            CHAPTER 2: ล ลัคนา vs ราศีเกิด ต่างกันยังไงแน่?
           ===================================================================== */}
        <section
          id="chapter-2"
          onMouseEnter={() => setActiveChapter('chapter-2')}
          className="horo-card scroll-mt-32"
          aria-labelledby="heading-chapter-2"
        >
          <div className="horo-card-tab tab-skyb flex-wrap">
            <div className="flex items-center gap-2.5">
              <span className="horo-coin w-8 h-8 bg-white text-[14px]">2</span>
              <h2
                id="heading-chapter-2"
                className="text-[16px] sm:text-[18px] font-extrabold leading-snug"
              >
                บทที่ 2: &ldquo;ล&rdquo; ลัคนา vs ราศีเกิด ต่างกันยังไงแน่?
              </h2>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-white/90 border-[1.5px] border-[#4a2c24] text-[12px] font-extrabold">
              🧭 คำถามยอดฮิตอันดับ 1
            </span>
          </div>

          <div className="p-4 sm:p-6 flex flex-col gap-4">
            <p className="text-[15px] text-[#7a5548] leading-relaxed">
              เคยสงสัยไหมว่าทำไมเพื่อนที่เกิดเดือนเดียวกันเป๊ะ ถึงนิสัยและจังหวะชีวิตไม่เหมือนกันเลย?
              นั่นเพราะเวลาอ่านดวงแบบละเอียด เรามี{' '}
              <strong className="text-[#4a2c24]">2 มุมสำคัญ</strong> ที่ทำงานคู่กันอยู่จ้า:
            </p>

            {/* Side-by-Side Comparison Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Sun Sign Card */}
              <div className="bg-[#fff1c2]/75 border-[2.5px] border-[#4a2c24] rounded-[24px] p-5 shadow-[0_4px_0_#f1d9c4] flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="inline-flex items-center gap-2">
                    <span className="horo-coin w-10 h-10 bg-[#ffd65c] text-[18px]">
                      ๑
                    </span>
                    <div>
                      <h3 className="text-[17px] font-extrabold text-[#4a2c24]">
                        <AstroTerm termKey="sun_sign">ราศีเกิด</AstroTerm> (เดือนเกิด)
                      </h3>
                      <p className="text-[12.5px] font-bold text-[#7a5548]">
                        ดูจากตำแหน่ง <AstroTerm termKey="planet_1">ดาวอาทิตย์ (๑)</AstroTerm>
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-white border-[1.5px] border-[#4a2c24] text-[11.5px] font-extrabold">
                    🔋 พลังงานแกนใน
                  </span>
                </div>

                <ul className="flex flex-col gap-2 text-[14px] text-[#4a2c24] leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="font-extrabold text-[#e0a92a]">●</span>
                    <span>
                      <strong>คำนวณจาก:</strong> ช่วงวันที่และเดือนเกิด (เปลี่ยนราศีเดือนละ 1 ครั้ง)
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-extrabold text-[#e0a92a]">●</span>
                    <span>
                      <strong>บอกอะไรเรา:</strong> เนื้อแท้ พลังงานหลัก เป้าหมายลึกๆ และ{' '}
                      <strong>สิ่งที่ทำให้เรารู้สึกภูมิใจในตัวเอง</strong>
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-extrabold text-[#e0a92a]">●</span>
                    <span>
                      <strong>เปรียบเหมือน:</strong>{' '}
                      <em>&ldquo;เครื่องยนต์ข้างในรถ&rdquo;</em> หรือแนวเพลงโปรดที่เติมไฟให้ใจเราฟู
                    </span>
                  </li>
                </ul>
              </div>

              {/* Ascendant (Lagna) Card */}
              <div className="bg-[#ffe0ea]/75 border-[2.5px] border-[#4a2c24] rounded-[24px] p-5 shadow-[0_4px_0_#f1d9c4] flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="inline-flex items-center gap-2">
                    <span className="horo-coin w-10 h-10 bg-[#ff8fb3] text-[18px]">
                      ล
                    </span>
                    <div>
                      <h3 className="text-[17px] font-extrabold text-[#4a2c24]">
                        <AstroTerm termKey="ascendant">ลัคนา</AstroTerm> (ตัว ล ในผัง)
                      </h3>
                      <p className="text-[12.5px] font-bold text-[#7a5548]">
                        ดูจากเวลาเกิด + จังหวัดเกิด (<AstroTerm termKey="sunrise_uthai">อาทิตย์อุทัย</AstroTerm>)
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-white border-[1.5px] border-[#4a2c24] text-[11.5px] font-extrabold">
                    🚪 ด่านหน้า & แผนที่ชีวิต
                  </span>
                </div>

                <ul className="flex flex-col gap-2 text-[14px] text-[#4a2c24] leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="font-extrabold text-[#e2668f]">●</span>
                    <span>
                      <strong>คำนวณจาก:</strong> เวลาเกิดระดับนาที + พิกัดจังหวัดเกิด (ขยับเปลี่ยนราศีทุกๆ ~2 ชั่วโมง!)
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-extrabold text-[#e2668f]">●</span>
                    <span>
                      <strong>บอกอะไรเรา:</strong> บุคลิกด่านหน้า{' '}
                      <strong>ท่าทางตอนเดินเข้าห้องที่คนอื่นสัมผัสได้ก่อน</strong> และจุดตั้งต้นนับห้องชีวิตทั้ง 12 ห้อง!
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-extrabold text-[#e2668f]">●</span>
                    <span>
                      <strong>เปรียบเหมือน:</strong>{' '}
                      <em>&ldquo;ดีไซน์รถ + พวงมาลัยนำทาง&rdquo;</em> ที่พาคุณเลี้ยวเจอเหตุการณ์จริงในแต่ละปี
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Everyday Analogy Summary Banner */}
            <div className="bg-white border-[2px] border-[#4a2c24] rounded-[20px] p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="text-[14px] text-[#4a2c24] leading-relaxed">
                <span className="font-extrabold">💡 สรุปสั้นๆ เวลาเช็กดวง:</span>{' '}
                ถ้ารู้เวลาเกิด ให้ยึด <strong className="text-[#e2668f]">ลัคนา (ล)</strong> เป็นหลักแล้วดูราศีเกิดเสริมควบคู่กันจะแม่นตรงตัวที่สุด! (แต่ถ้าใครไม่รู้เวลาเกิดก็สบายใจได้น้า ระบบจะใช้ราศีเกิดตั้งต้นแทนให้อัตโนมัติเลย)
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================================
            CHAPTER 3: แก๊งดาวทั้ง 10 ดวง = ตัวละครนิสัยแบบไหน?
           ===================================================================== */}
        <section
          id="chapter-3"
          onMouseEnter={() => setActiveChapter('chapter-3')}
          className="horo-card scroll-mt-32"
          aria-labelledby="heading-chapter-3"
        >
          <div className="horo-card-tab tab-pink flex-wrap">
            <div className="flex items-center gap-2.5">
              <span className="horo-coin w-8 h-8 bg-white text-[14px]">3</span>
              <h2
                id="heading-chapter-3"
                className="text-[16px] sm:text-[18px] font-extrabold leading-snug"
              >
                บทที่ 3: แก๊งดาวทั้ง 10 ดวง = ตัวละครนิสัยแบบไหน?
              </h2>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-white/90 border-[1.5px] border-[#4a2c24] text-[12px] font-extrabold">
              🌟 จิ้มเลือกดาวดูนิสัยเลย
            </span>
          </div>

          <div className="p-4 sm:p-6 flex flex-col gap-4">
            <p className="text-[15px] text-[#7a5548] leading-relaxed">
              ลืมภาพจำว่าดาวบางดวงเป็นผู้ร้ายไปได้เลย! ในดวงไทย ดาวทั้ง 10 ดวงก็เหมือน{' '}
              <strong className="text-[#4a2c24]">เพื่อน 10 สไตล์ในกลุ่มเดียวกัน</strong> บางคนเป็นสายปลอบโยนใจดี (
              <AstroTerm termKey="benefic_malefic">ศุภเคราะห์</AstroTerm>) บางคนเป็นโค้ชสายลุยพาเข้ายิมให้เราแข็งแกร่ง (
              <AstroTerm termKey="benefic_malefic">บาปเคราะห์</AstroTerm>) ลองจิ้มดูทีละดวงกัน!
            </p>

            {/* 10-Planet Interactive Selector Grid */}
            <div
              className="grid grid-cols-2 sm:grid-cols-5 gap-2.5"
              role="tablist"
              aria-label="เลือกดูนิสัยดาวทั้ง 10 ดวง"
            >
              {PLANET_CHARACTERS.map((planet) => {
                const isSelected = planet.id === selectedPlanet.id;
                return (
                  <button
                    key={planet.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedPlanetId(planet.id)}
                    className={`p-2.5 rounded-[20px] border-[2.5px] border-[#4a2c24] text-left flex items-center gap-2.5 transition-all ${
                      isSelected
                        ? 'bg-[#ffd65c] shadow-[0_4px_0_#e0a92a] -translate-y-[1px]'
                        : 'bg-white hover:bg-[#fff1c2]/60 shadow-[0_3px_0_#f1d9c4]'
                    }`}
                  >
                    <span
                      className={`horo-coin w-9 h-9 shrink-0 text-[16px] ${
                        isSelected ? 'bg-white' : planet.groupToneClass
                      }`}
                    >
                      {planet.thaiNumeral}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-extrabold text-[#4a2c24] truncate">
                        {planet.emoji} {planet.nameTh.replace('ดาว', '')}
                      </div>
                      <div className="text-[11px] font-bold text-[#7a5548] truncate">
                        {planet.shortTag}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Planet Character Spotlight Card */}
            <div
              role="tabpanel"
              className="bg-white border-[2.5px] border-[#4a2c24] rounded-[24px] p-4 sm:p-5 shadow-[0_5px_0_#f1d9c4] flex flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-3 flex-wrap border-b-[2px] horo-dashed pb-3.5">
                <div className="flex items-center gap-3">
                  <span
                    className={`horo-coin w-12 h-12 text-[22px] ${selectedPlanet.groupToneClass}`}
                  >
                    {selectedPlanet.thaiNumeral}
                  </span>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-[18px] sm:text-[20px] font-extrabold text-[#4a2c24]">
                        {selectedPlanet.emoji} {selectedPlanet.nameTh} ({selectedPlanet.thaiNumeral})
                      </h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full border-[1.5px] border-[#4a2c24] text-[11.5px] font-extrabold ${selectedPlanet.groupToneClass}`}
                      >
                        {selectedPlanet.groupBadge}
                      </span>
                    </div>
                    <p className="text-[13px] font-bold text-[#7a5548]">
                      ฉายาประจำแก๊ง: &ldquo;{selectedPlanet.shortTag}&rdquo;
                    </p>
                  </div>
                </div>

                <AstroTerm
                  termKey={`planet_${selectedPlanet.id}`}
                  variant="badge"
                  className="px-3 py-1.5 rounded-full bg-[#ffe0ea] hover:bg-[#ff8fb3] border-[2px] border-[#4a2c24] text-[12.5px] font-extrabold text-[#4a2c24] shadow-[0_2px_0_#f1d9c4] transition-colors"
                >
                  📖 เปิดการ์ดคำศัพท์ {selectedPlanet.nameTh}
                </AstroTerm>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="bg-[#fff8ee] border-[2px] border-[#4a2c24] rounded-[18px] p-3.5 flex flex-col gap-1">
                  <span className="text-[13px] font-extrabold text-[#4a2c24]">
                    👯 คาแรกเตอร์เหมือนใครในแก๊งเพื่อน?
                  </span>
                  <p className="text-[14px] text-[#7a5548] leading-relaxed">
                    {selectedPlanet.friendVibe}
                  </p>
                </div>

                <div className="bg-[#fff8ee] border-[2px] border-[#4a2c24] rounded-[18px] p-3.5 flex flex-col gap-1">
                  <span className="text-[13px] font-extrabold text-[#4a2c24]">
                    🎯 เรื่องที่ดาวดวงนี้ดูแล
                  </span>
                  <p className="text-[14px] text-[#7a5548] leading-relaxed">
                    {selectedPlanet.caresAbout}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="bg-[#dcf7ec]/75 border-[2px] border-[#4a2c24] rounded-[18px] p-3.5 flex flex-col gap-1">
                  <span className="text-[13px] font-extrabold text-[#4a2c24]">
                    ☀️ เวลามีกำลังดี (จุดแข็งสุดปัง)
                  </span>
                  <p className="text-[14px] text-[#4a2c24] leading-relaxed">
                    {selectedPlanet.brightSide}
                  </p>
                </div>

                <div className="bg-[#fff1c2]/80 border-[2px] border-[#4a2c24] rounded-[18px] p-3.5 flex flex-col gap-1">
                  <span className="text-[13px] font-extrabold text-[#4a2c24]">
                    🌦️ เวลาต้องระวังเบาๆ (ทริคปรับสมดุล)
                  </span>
                  <p className="text-[14px] text-[#4a2c24] leading-relaxed">
                    {selectedPlanet.gentleWatchout}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================================
            CHAPTER 4: 12 เรือนภพ = แผนที่ 12 ห้องในบ้านชีวิต
           ===================================================================== */}
        <section
          id="chapter-4"
          onMouseEnter={() => setActiveChapter('chapter-4')}
          className="horo-card scroll-mt-32"
          aria-labelledby="heading-chapter-4"
        >
          <div className="horo-card-tab tab-mint flex-wrap">
            <div className="flex items-center gap-2.5">
              <span className="horo-coin w-8 h-8 bg-white text-[14px]">4</span>
              <h2
                id="heading-chapter-4"
                className="text-[16px] sm:text-[18px] font-extrabold leading-snug"
              >
                บทที่ 4: 12 เรือนภพ = แผนที่ 12 ห้องในบ้านชีวิต
              </h2>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-white/90 border-[1.5px] border-[#4a2c24] text-[12px] font-extrabold">
              🏠 จิ้มสำรวจทีละห้อง
            </span>
          </div>

          <div className="p-4 sm:p-6 flex flex-col gap-5">
            <p className="text-[15px] text-[#7a5548] leading-relaxed">
              พอเราวางตัว <strong className="text-[#e2668f]">ล</strong> ลงเป็นห้องที่ 1 ปุ๊บ
              ช่องทั้ง 12 รอบวงกลมจะกลายเป็น{' '}
              <strong className="text-[#4a2c24]">&ldquo;บ้าน 12 ห้อง&rdquo;</strong> ที่ดูแลเรื่องต่างๆ
              ของชีวิตทันที! (และถ้าห้องไหนไม่มีเลขดาวนั่งอยู่เลย ก็ไม่ต้องตกใจว่าไม่มีเงินหรือไม่มีคู่นะ!
              โหรไทยจะดูจาก <AstroTerm termKey="house_lord">ดาวเจ้าเรือน</AstroTerm> ของห้องนั้นแทนได้เสมอ)
            </p>

            {/* 12-Room Interactive Selector */}
            <div
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5"
              role="tablist"
              aria-label="เลือกดูความหมายเรือนภพทั้ง 12 ห้อง"
            >
              {HOUSE_ROOMS.map((room) => {
                const isSelected = room.num === selectedHouse.num;
                return (
                  <button
                    key={room.num}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedHouseNum(room.num)}
                    className={`p-2.5 rounded-[18px] border-[2px] border-[#4a2c24] text-left flex items-start gap-2 transition-all ${
                      isSelected
                        ? 'bg-[#9fe6cb] shadow-[0_4px_0_#5fc4a0] -translate-y-[1px]'
                        : room.isChallengingName
                          ? 'bg-[#dcf7ec]/45 hover:bg-[#dcf7ec]'
                          : 'bg-white hover:bg-[#fff1c2]/60 shadow-[0_2px_0_#f1d9c4]'
                    }`}
                  >
                    <span
                      className={`horo-coin w-7 h-7 shrink-0 text-[12.5px] ${
                        isSelected ? 'bg-white' : 'bg-[#fff8ee]'
                      }`}
                    >
                      {room.num}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-extrabold text-[#4a2c24] leading-tight">
                        {room.emoji} {room.nameTh}
                      </div>
                      <div className="text-[11.5px] font-bold text-[#7a5548] leading-snug mt-0.5">
                        = {room.everydayTitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected House Detail Card */}
            <div
              role="tabpanel"
              className="bg-white border-[2.5px] border-[#4a2c24] rounded-[24px] p-4 sm:p-5 shadow-[0_4px_0_#f1d9c4] flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <span className="horo-coin w-10 h-10 bg-[#9fe6cb] text-[16px]">
                    {selectedHouse.num}
                  </span>
                  <div>
                    <h3 className="text-[17px] sm:text-[19px] font-extrabold text-[#4a2c24]">
                      ห้องที่ {selectedHouse.num}:{' '}
                      <AstroTerm termKey={`house_${selectedHouse.num}`}>
                        ภพ{selectedHouse.nameTh}
                      </AstroTerm>{' '}
                      = {selectedHouse.everydayTitle} {selectedHouse.emoji}
                    </h3>
                  </div>
                </div>

                {selectedHouse.isChallengingName && (
                  <span className="px-3 py-1 rounded-full bg-[#dcf7ec] border-[1.5px] border-[#4a2c24] text-[12px] font-extrabold text-[#4a2c24]">
                    🌿 ชื่อโบราณดูขลัง แต่มีข้อดีเพียบ!
                  </span>
                )}
              </div>

              <p className="text-[14.5px] text-[#4a2c24] leading-relaxed">
                {selectedHouse.whatItMeans}
              </p>

              <div className="px-3.5 py-2.5 rounded-[16px] bg-[#fff8ee] border-[1.5px] border-[#4a2c24] text-[13.5px] text-[#7a5548] leading-relaxed">
                💡 <strong className="text-[#4a2c24]">ตัวอย่างให้อ่านเห็นภาพ:</strong>{' '}
                {selectedHouse.exampleInAction}
              </div>
            </div>

            {/* Dedicated Reassuring Mint Callout Box for Houses 6, 8, 12 */}
            <div className="bg-[#dcf7ec] border-[2.5px] border-[#4a2c24] rounded-[24px] p-4 sm:p-5 shadow-[0_5px_0_#f1d9c4] flex flex-col gap-3.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-3 py-1 rounded-full bg-[#9fe6cb] border-[2px] border-[#4a2c24] text-[12.5px] font-extrabold">
                  🌿 มุมปลดล็อกความกังวล
                </span>
                <h3 className="text-[16px] sm:text-[18px] font-extrabold text-[#4a2c24]">
                  ไม่ต้องกลัว 3 ห้องชื่อโหด! (อริ • มรณะ • วินาศ)
                </h3>
              </div>

              <p className="text-[14px] text-[#4a2c24] leading-relaxed">
                มือใหม่พอเห็นดาวตัวเองไปอยู่ในช่อง <strong>อริ มรณะ วินาศ</strong> มักตกใจนึกว่าดวงจะพัง!
                ความจริงคำโบราณเขาตั้งชื่อให้จำง่ายเฉยๆ ในโลกยุคนี้ทั้ง 3 ห้องนี้คือ{' '}
                <strong>ขุมทรัพย์ความเก่งเฉพาะทาง</strong> เลยนะ:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="bg-white border-[2px] border-[#4a2c24] rounded-[18px] p-3.5 flex flex-col gap-1.5">
                  <div className="font-extrabold text-[15px] text-[#4a2c24]">
                    🛠️ <AstroTerm termKey="house_6">อริ</AstroTerm> (ห้องที่ 6)
                  </div>
                  <p className="text-[13.5px] text-[#7a5548] leading-relaxed">
                    แปลว่า <strong className="text-[#4a2c24]">โจทย์ฝึกฝีมือ & งานแก้ปัญหา</strong>!
                    ใครมีดาวดีห้องนี้คือมือโปรด้านเคลียร์งานยาก หมอ ทนาย วิศวะ ที่ปรึกษา ยิ่งแก้โจทย์เก่งยิ่งตัวท็อป
                  </p>
                </div>

                <div className="bg-white border-[2px] border-[#4a2c24] rounded-[18px] p-3.5 flex flex-col gap-1.5">
                  <div className="font-extrabold text-[15px] text-[#4a2c24]">
                    ✈️ <AstroTerm termKey="house_8">มรณะ</AstroTerm> (ห้องที่ 8)
                  </div>
                  <p className="text-[13.5px] text-[#7a5548] leading-relaxed">
                    แปลว่า <strong className="text-[#4a2c24]">การเปลี่ยนแปลง ต่างแดน & มรดก</strong>!
                    มักถูกโฉลกกับงานต่างชาติ ออนไลน์ สายสุขภาพ ประกันภัย หรือการย้ายไปเติบโตในสิ่งแวดล้อมใหม่ๆ
                  </p>
                </div>

                <div className="bg-white border-[2px] border-[#4a2c24] rounded-[18px] p-3.5 flex flex-col gap-1.5">
                  <div className="font-extrabold text-[15px] text-[#4a2c24]">
                    🎧 <AstroTerm termKey="house_12">วินาศ</AstroTerm> (ห้องที่ 12)
                  </div>
                  <p className="text-[13.5px] text-[#7a5548] leading-relaxed">
                    แปลว่า <strong className="text-[#4a2c24]">งานเบื้องหลัง โลกส่วนตัว & โชคไม่คาดฝัน</strong>!
                    เหมาะกับคนชอบทำงานเงียบๆ ไม่วุ่นวายดราม่า อยู่เบื้องหลังปั้นโปรเจกต์ใหญ่ หรือได้ลาภลอยแบบเซอร์ไพรส์
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================================
            CHAPTER 5: ป้ายพลังดาว & สูตรลัดหัดอ่านดวงตัวเองใน 3 ขั้นตอน!
           ===================================================================== */}
        <section
          id="chapter-5"
          onMouseEnter={() => setActiveChapter('chapter-5')}
          className="horo-card scroll-mt-32"
          aria-labelledby="heading-chapter-5"
        >
          <div className="horo-card-tab tab-butter flex-wrap">
            <div className="flex items-center gap-2.5">
              <span className="horo-coin w-8 h-8 bg-white text-[14px]">5</span>
              <h2
                id="heading-chapter-5"
                className="text-[16px] sm:text-[18px] font-extrabold leading-snug"
              >
                บทที่ 5: ป้ายพลังดาว & สูตรลัดหัดอ่านดวงตัวเองใน 3 ขั้นตอน!
              </h2>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-white/90 border-[1.5px] border-[#4a2c24] text-[12px] font-extrabold">
              🎯 พร้อมลงสนามจริง!
            </span>
          </div>

          <div className="p-4 sm:p-6 flex flex-col gap-6">
            {/* Part 5A: Status Badges Visual Decoder */}
            <div className="flex flex-col gap-3">
              <div>
                <h3 className="text-[16.5px] sm:text-[18px] font-extrabold text-[#4a2c24]">
                  🏷️ โพยอ่านป้ายพลังดาว (เจอคำพวกนี้ในเว็บ แปลว่าอะไรนะ?)
                </h3>
                <p className="text-[14px] text-[#7a5548] mt-0.5">
                  เวลาเปิดดูดวงในแอป จะเห็นป้ายสีเล็กๆ ติดอยู่ข้างชื่อดาว จิ้มที่ป้ายด้านล่างเพื่อดูคำขยายความได้เลย:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {POWER_BADGES.map((badge) => (
                  <div
                    key={badge.termKey}
                    className="bg-white border-[2px] border-[#4a2c24] rounded-[20px] p-4 shadow-[0_3px_0_#f1d9c4] flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <AstroTerm
                        termKey={badge.termKey}
                        variant="badge"
                        className={`px-3 py-1 rounded-full border-[2px] text-[13px] font-extrabold text-[#4a2c24] ${badge.pillClass}`}
                      >
                        {badge.emoji} {badge.badgeText}
                      </AstroTerm>
                      <span className="text-[12px] font-extrabold text-[#7a5548]">
                        = {badge.nickname}
                      </span>
                    </div>
                    <p className="text-[13.5px] text-[#7a5548] leading-relaxed">
                      {badge.easyMeaning}
                    </p>
                  </div>
                ))}
              </div>

              <div className="px-4 py-2.5 rounded-[16px] bg-[#fff8ee] border-[1.5px] horo-dashed text-[13px] text-[#7a5548]">
                ✨ แถมอีก 2 ป้ายที่เจอบ่อย:{' '}
                <AstroTerm termKey="dignity_pra">ประเกษตร</AstroTerm> (เก่งเรื่องการปรับตัวพลิกแพลงและดีลงานต่างถิ่น) และ{' '}
                <AstroTerm termKey="dignity_nich">นิจ</AstroTerm> (เริ่มต้นช้าแต่ละเอียดอ่อน ยิ่งซ้อมมือยิ่งเชี่ยวชาญลึกซึ้ง) — ทุกป้ายมีจุดแข็งในแบบของตัวเองหมดเลย!
              </div>
            </div>

            {/* Part 5B: Interactive 3-Step Self-Reading Checklist */}
            <div className="bg-[#fff1c2]/70 border-[2.5px] border-[#4a2c24] rounded-[24px] p-4 sm:p-5 shadow-[0_4px_0_#f1d9c4] flex flex-col gap-3.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <h3 className="text-[17px] sm:text-[19px] font-extrabold text-[#4a2c24]">
                    ✅ เช็กลิสต์หัดอ่านดวงตัวเองใน 3 ขั้นตอน!
                  </h3>
                  <p className="text-[13.5px] text-[#7a5548]">
                    ลองติ๊กถูกทีละข้อ เตรียมความพร้อมก่อนกดไปส่องดวงจริงของคุณกัน
                  </p>
                </div>

                <span
                  className={`px-3 py-1 rounded-full border-[2px] border-[#4a2c24] text-[12.5px] font-extrabold ${
                    completedCount === 3 ? 'bg-[#9fe6cb]' : 'bg-white'
                  }`}
                >
                  {completedCount === 3
                    ? '🎉 ครบ 3 ขั้น พร้อมลุย!'
                    : `เช็กแล้ว ${completedCount}/3 ขั้น`}
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {SELF_READING_STEPS.map((step) => {
                  const isChecked = Boolean(checkedSteps[step.id]);
                  return (
                    <button
                      key={step.id}
                      type="button"
                      role="checkbox"
                      aria-checked={isChecked}
                      onClick={() => toggleChecklistStep(step.id)}
                      className={`w-full text-left p-3.5 sm:p-4 rounded-[20px] border-[2px] border-[#4a2c24] flex items-start gap-3 transition-all ${
                        isChecked
                          ? 'bg-[#dcf7ec] shadow-[0_2px_0_#5fc4a0]'
                          : 'bg-white hover:bg-[#fff8ee] shadow-[0_3px_0_#f1d9c4]'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-[10px] border-[2px] border-[#4a2c24] flex items-center justify-center shrink-0 mt-0.5 text-[15px] font-extrabold ${
                          isChecked ? 'bg-[#9fe6cb] text-[#4a2c24]' : 'bg-[#fff8ee] text-transparent'
                        }`}
                        aria-hidden="true"
                      >
                        ✓
                      </span>
                      <div className="flex flex-col gap-0.5">
                        <span
                          className={`text-[15px] font-extrabold text-[#4a2c24] ${
                            isChecked ? 'line-through decoration-[#4a2c24]/40' : ''
                          }`}
                        >
                          {step.title}
                        </span>
                        <span className="text-[13.5px] text-[#7a5548] leading-relaxed">
                          {step.detail}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Big 60px .horo-btn-pink CTA */}
              <div className="pt-2 flex flex-col items-center gap-2">
                <Link
                  href={characterCtaHref}
                  className="horo-btn-pink w-full min-h-[60px] px-6 py-3 flex items-center justify-center text-center text-[16px] sm:text-[18px] leading-snug hover:brightness-[1.02]"
                >
                  <span>
                    เข้าใจแล้ว! ไปลองส่อง &lsquo;ลักษณะคนนี้&rsquo; จากดวงจริงกัน ✨
                  </span>
                </Link>
                <span className="text-[12.5px] font-bold text-[#7a5548] text-center">
                  {chartParam
                    ? 'ระบบจำข้อมูลเกิดของคุณไว้แล้ว กดปุ๊บเปิดอ่านแท็บลักษณะคนนี้ต่อได้ทันที!'
                    : 'ไปกรอกวันเกิดใช้เวลาแค่ 10 วินาที แล้วระบบจะแปลดวงให้อ่านแบบจับมือทำเลย'}
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
