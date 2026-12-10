import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';
import {
  calculateNatalChart,
  PLANET_META,
  stripAstroTokens,
  THAI_ZODIAC,
} from '@/lib/astrology';
import { decodeBirthInputFromParam } from '@/lib/storage/url-codec';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('c');
  const decoded = decodeBirthInputFromParam(token);

  const fallbackInput = decoded ?? {
    birthDate: '1995-08-14',
    birthTime: '09:42',
    unknownTime: false,
    latitude: 13.7563,
    longitude: 100.5018,
    locationName: 'กรุงเทพมหานคร (Bangkok)',
    dayCutAtSixAm: true,
    system: 'suriyayatra' as const,
    transitDate: new Date().toISOString().slice(0, 10),
  };

  const chart = calculateNatalChart(fallbackInput);
  const ascSign = THAI_ZODIAC[chart.ascendant.rasi];
  const sunSign = THAI_ZODIAC[chart.sunSignRasi];

  const ascLabel = fallbackInput.unknownTime
    ? 'ไม่ระบุเวลาเกิด'
    : `ลัคนาราศี${ascSign.nameTh} (${ascSign.nameEn})`;
  const sunLabel = `ราศี${sunSign.nameTh} (${sunSign.nameEn})`;
  const domMeta = PLANET_META[chart.dominantPlanetId];

  const ownerLabel = fallbackInput.name?.trim()
    ? stripAstroTokens(fallbackInput.name.trim())
    : 'ดวงของฉัน';
  const cleanHeroTitle = stripAstroTokens(chart.coreReading.heroTitleTh);
  const cleanHeroSummary = stripAstroTokens(chart.coreReading.heroSummaryTh);
  const summarySnippet =
    cleanHeroSummary.length > 110
      ? `${cleanHeroSummary.slice(0, 110)}...`
      : cleanHeroSummary;

  const transitYearBE =
    (Number(fallbackInput.transitDate.slice(0, 4)) || new Date().getFullYear()) + 543;

  return new ImageResponse(
    (
      <div
        style={{
          width: '1200px',
          height: '630px',
          display: 'flex',
          padding: '28px',
          backgroundColor: '#bfe7ff',
          backgroundImage:
            'radial-gradient(circle, rgba(255, 255, 255, 0.78) 4px, transparent 5px)',
          backgroundSize: '32px 32px',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Inner Duang2027 Cream Sticker Card */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            backgroundColor: '#fff8ee',
            border: '4px solid #4a2c24',
            borderRadius: '36px',
            boxShadow: '0 10px 0 #f1d9c4',
            padding: '34px 44px',
            color: '#4a2c24',
          }}
        >
          {/* Top Header Row */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '8px 20px',
                  borderRadius: '999px',
                  backgroundColor: '#ffd65c',
                  border: '3px solid #4a2c24',
                  fontSize: '24px',
                  fontWeight: 800,
                  color: '#4a2c24',
                }}
              >
                HORO THAI ✨
              </div>
              <span style={{ fontSize: '24px', fontWeight: 700, color: '#7a5548' }}>
                ดูดวงโหราศาสตร์ไทยสไตล์เข้าใจง่าย • พ.ศ. {transitYearBE}
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '8px 22px',
                borderRadius: '999px',
                backgroundColor: '#ffe0ea',
                border: '3px solid #4a2c24',
                color: '#4a2c24',
                fontSize: '20px',
                fontWeight: 700,
              }}
            >
              {fallbackInput.birthDate} • {fallbackInput.unknownTime ? 'ดูตามราศีเกิด' : `${fallbackInput.birthTime} น.`}
            </div>
          </div>

          {/* Owner Title + Summary Banner */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              marginTop: '10px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <span style={{ fontSize: '40px', fontWeight: 800, color: '#4a2c24' }}>
                {ownerLabel}
              </span>
              <span
                style={{
                  fontSize: '22px',
                  fontWeight: 700,
                  color: '#7a5548',
                }}
              >
                — {cleanHeroTitle}
              </span>
            </div>
            <span style={{ fontSize: '20px', color: '#7a5548' }}>
              {summarySnippet}
            </span>
          </div>

          {/* Two Core Pillar Sticker Tiles */}
          <div
            style={{
              display: 'flex',
              gap: '24px',
              marginTop: '10px',
              marginBottom: '10px',
            }}
          >
            <div
              style={{
                flex: 1,
                backgroundColor: '#fff1c2',
                border: '3px solid #4a2c24',
                borderRadius: '26px',
                boxShadow: '0 6px 0 #f1d9c4',
                padding: '22px 28px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '18px', fontWeight: 700, color: '#7a5548' }}>
                  ลัคนาตัวตน (ASCENDANT)
                </span>
                <span
                  style={{
                    padding: '3px 12px',
                    borderRadius: '999px',
                    backgroundColor: '#ff8fb3',
                    border: '2px solid #4a2c24',
                    fontSize: '15px',
                    fontWeight: 800,
                    color: '#4a2c24',
                  }}
                >
                  ตัวคุณ
                </span>
              </div>
              <span style={{ fontSize: '34px', fontWeight: 800, color: '#4a2c24' }}>
                {ascLabel}
              </span>
              <span style={{ fontSize: '19px', fontWeight: 700, color: '#7a5548' }}>
                { stripAstroTokens(chart.ascendant.rerk.rerkNameTh) } • บาท {chart.ascendant.rerk.pada}
              </span>
            </div>

            <div
              style={{
                flex: 1,
                backgroundColor: '#ffffff',
                border: '3px solid #4a2c24',
                borderRadius: '26px',
                boxShadow: '0 6px 0 #f1d9c4',
                padding: '22px 28px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <span style={{ fontSize: '18px', fontWeight: 700, color: '#7a5548' }}>
                ราศีเดือนเกิด & ดาวเด่นคู่ใจ
              </span>
              <span style={{ fontSize: '34px', fontWeight: 800, color: '#4a2c24' }}>
                {sunLabel}
              </span>
              <span style={{ fontSize: '19px', fontWeight: 700, color: '#7a5548' }}>
                ดาวเด่น: {domMeta.nameTh} ({domMeta.thaiNumeral}) • {sunSign.elementLabelTh}
              </span>
            </div>
          </div>

          {/* Bottom Mint Strip */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: '#9fe6cb',
              border: '3px solid #4a2c24',
              borderRadius: '999px',
              padding: '12px 26px',
              color: '#4a2c24',
              fontSize: '19px',
              fontWeight: 800,
            }}
          >
            <span>สีหนุนดวง: {stripAstroTokens(chart.taksa.auspiciousColorsTh)}</span>
            <span>ทิศมงคล: {stripAstroTokens(chart.taksa.auspiciousDirectionTh)}</span>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
