import React from 'react';
import type { Metadata } from 'next';
import { LearnAstrologyGuide } from '@/components/learn/LearnAstrologyGuide';

export const metadata: Metadata = {
  title: 'มือใหม่หัดดูดวงฉบับจับมือทำ | HORO THAI',
  description:
    'คู่มือหัดอ่านผังดวงโหราศาสตร์ไทยฉบับภาษาเพื่อนเล่าให้ฟัง เข้าใจวงกลม 12 ราศี ลัคนา ดาวทั้ง 10 ดวง 12 เรือนภพ และป้ายพลังดาวได้ใน 5 นาที แม้เริ่มจากศูนย์!',
  openGraph: {
    title: 'มือใหม่หัดดูดวงฉบับจับมือทำ | HORO THAI',
    description:
      'ภาษาเพื่อนเล่าให้ฟัง เข้าใจผังดวงอีแปะ ลัคนา ดาวทั้ง 10 และ 12 เรือนภพได้ใน 5 นาที แม้เป็นศูนย์!',
    images: ['/api/og'],
  },
};

interface LearnPageProps {
  searchParams: Promise<{ c?: string }>;
}

export default async function LearnPage({ searchParams }: LearnPageProps) {
  const sp = await searchParams;
  return <LearnAstrologyGuide chartParam={sp?.c} />;
}
