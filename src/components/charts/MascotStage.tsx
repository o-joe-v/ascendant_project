'use client';

import React, { useCallback, useState } from 'react';
import { ElementType, NatalChartResult, THAI_ZODIAC } from '@/lib/astrology';
import { RichAstroText } from '@/components/ui/RichAstroText';

export interface MascotStageProps {
  chart?: NatalChartResult;
  mode?: 'onboarding' | 'natal' | 'mood';
  moodScore?: number;
  speechTag?: string;
  speechLead?: string;
  speechBody?: string;
  compact?: boolean;
}

type MascotVariant = 'onboarding' | ElementType;

interface SparkleDef {
  id: number;
  dx: number;
  dy: number;
  fill: string;
  scale: number;
  delayMs: number;
}

const SPARKLES: SparkleDef[] = [
  { id: 0, dx: -68, dy: -46, fill: '#ffd65c', scale: 1.05, delayMs: 0 },
  { id: 1, dx: 66, dy: -48, fill: '#ff8fb3', scale: 1.0, delayMs: 35 },
  { id: 2, dx: -80, dy: 4, fill: '#ffffff', scale: 0.85, delayMs: 60 },
  { id: 3, dx: 80, dy: 2, fill: '#ffd65c', scale: 0.9, delayMs: 45 },
  { id: 4, dx: -38, dy: -74, fill: '#ff8fb3', scale: 0.8, delayMs: 20 },
  { id: 5, dx: 36, dy: -76, fill: '#ffffff', scale: 0.95, delayMs: 70 },
];

const RAINDROPS = [
  { left: '14%', delay: '0s', duration: '1.35s' },
  { left: '26%', delay: '0.45s', duration: '1.25s' },
  { left: '39%', delay: '0.2s', duration: '1.4s' },
  { left: '61%', delay: '0.6s', duration: '1.3s' },
  { left: '74%', delay: '0.15s', duration: '1.45s' },
  { left: '86%', delay: '0.5s', duration: '1.28s' },
];

function FourPointStar({ fill }: { fill: string }) {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 overflow-visible" aria-hidden="true">
      <path
        d="M12 2 C13.6 8.2 15.8 10.4 22 12 C15.8 13.6 13.6 15.8 12 22 C10.4 15.8 8.2 13.6 2 12 C8.2 10.4 10.4 8.2 12 2 Z"
        fill={fill}
        stroke="#4a2c24"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MascotEyes({ isRainy, isCheering }: { isRainy: boolean; isCheering: boolean }) {
  if (isCheering) {
    return (
      <g stroke="#4a2c24" strokeWidth="2.8" strokeLinecap="round" fill="none">
        <path d="M58 78 Q64 70 70 78" />
        <path d="M90 78 Q96 70 102 78" />
      </g>
    );
  }
  if (isRainy) {
    return (
      <g>
        <circle cx="64" cy="78" r="4.2" fill="#4a2c24" />
        <circle cx="96" cy="78" r="4.2" fill="#4a2c24" />
        <circle cx="62.6" cy="76.4" r="1.4" fill="#ffffff" />
        <circle cx="94.6" cy="76.4" r="1.4" fill="#ffffff" />
        <path d="M57 70 Q63 68 69 71" stroke="#4a2c24" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <path d="M103 70 Q97 68 91 71" stroke="#4a2c24" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </g>
    );
  }
  return (
    <g>
      <circle cx="64" cy="77" r="4.6" fill="#4a2c24" />
      <circle cx="96" cy="77" r="4.6" fill="#4a2c24" />
      <circle cx="62.4" cy="75.2" r="1.6" fill="#ffffff" />
      <circle cx="94.4" cy="75.2" r="1.6" fill="#ffffff" />
    </g>
  );
}

function MascotMouth({ isRainy }: { isRainy: boolean }) {
  if (isRainy) {
    return (
      <path
        d="M75 87 Q80 84.5 85 87"
        stroke="#4a2c24"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
    );
  }
  return (
    <path
      d="M73 84 Q76.5 89 80 85.5 Q83.5 89 87 84"
      stroke="#4a2c24"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  );
}

function SpiritMascotSvg({
  variant,
  isRainy,
  isCheering,
}: {
  variant: MascotVariant;
  isRainy: boolean;
  isCheering: boolean;
}) {
  return (
    <svg
      viewBox="0 0 160 156"
      className="w-full h-full overflow-visible select-none"
      aria-hidden="true"
    >
      {variant === 'onboarding' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Celestial Star-Goat */}
          {/* Curved Golden Horns */}
          <path
            d="M58 46 C48 30 37 34 41 47 C44 52 51 52 56 51"
            fill="#ffd65c"
            stroke="#4a2c24"
            strokeWidth="2.5"
          />
          <path
            d="M102 46 C112 30 123 34 119 47 C116 52 109 52 104 51"
            fill="#ffd65c"
            stroke="#4a2c24"
            strokeWidth="2.5"
          />
          {/* Droopy Cute Goat Ears */}
          <ellipse
            cx="42"
            cy="66"
            rx="12"
            ry="6.5"
            transform="rotate(-22 42 66)"
            fill="#fff8ee"
            stroke="#4a2c24"
            strokeWidth="2.5"
          />
          <ellipse
            cx="43"
            cy="66"
            rx="6.5"
            ry="3"
            transform="rotate(-22 43 66)"
            fill="#ff8fb3"
          />
          <ellipse
            cx="118"
            cy="66"
            rx="12"
            ry="6.5"
            transform="rotate(22 118 66)"
            fill="#fff8ee"
            stroke="#4a2c24"
            strokeWidth="2.5"
          />
          <ellipse
            cx="117"
            cy="66"
            rx="6.5"
            ry="3"
            transform="rotate(22 117 66)"
            fill="#ff8fb3"
          />
          {/* Feet */}
          <rect x="58" y="126" width="14" height="16" rx="7" fill="#e2b98c" stroke="#4a2c24" strokeWidth="2.5" />
          <rect x="88" y="126" width="14" height="16" rx="7" fill="#e2b98c" stroke="#4a2c24" strokeWidth="2.5" />
          {/* Fluffy Cream Body & Head */}
          <path
            d="M48 92 C44 62 56 44 80 44 C104 44 116 62 112 92 C115 116 103 132 80 132 C57 132 45 116 48 92 Z"
            fill="#fff8ee"
            stroke="#4a2c24"
            strokeWidth="2.5"
          />
          {/* Fluffy Forehead Tuft */}
          <path
            d="M66 47 Q73 37 80 44 Q87 37 94 47"
            fill="#fff8ee"
            stroke="#4a2c24"
            strokeWidth="2.5"
          />
          {/* Forehead Celestial Star */}
          <path
            d="M80 51 L82.4 56.2 L88 57 L83.8 60.8 L84.9 66.2 L80 63.5 L75.1 66.2 L76.2 60.8 L72 57 L77.6 56.2 Z"
            fill="#ffd65c"
            stroke="#4a2c24"
            strokeWidth="2"
          />
          {/* Rosy Cheeks */}
          <ellipse cx="55" cy="85" rx="6.5" ry="4.2" fill="#ff8fb3" />
          <ellipse cx="105" cy="85" rx="6.5" ry="4.2" fill="#ff8fb3" />
          <MascotEyes isRainy={isRainy} isCheering={isCheering} />
          <MascotMouth isRainy={isRainy} />
          {/* Tiny Horoscope Scroll held in paws */}
          <g transform="translate(0, 2)">
            <rect
              x="54"
              y="102"
              width="52"
              height="16"
              rx="8"
              fill="#fff1c2"
              stroke="#4a2c24"
              strokeWidth="2.5"
            />
            <circle cx="56" cy="110" r="6" fill="#ffd65c" stroke="#4a2c24" strokeWidth="2.2" />
            <circle cx="104" cy="110" r="6" fill="#ffd65c" stroke="#4a2c24" strokeWidth="2.2" />
            {/* Pink Ribbon Bow */}
            <rect x="76" y="102" width="8" height="16" fill="#ff8fb3" stroke="#4a2c24" strokeWidth="2" />
            <circle cx="50" cy="107" r="6" fill="#fff8ee" stroke="#4a2c24" strokeWidth="2.5" />
            <circle cx="110" cy="107" r="6" fill="#fff8ee" stroke="#4a2c24" strokeWidth="2.5" />
          </g>
        </g>
      )}

      {variant === 'fire' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Warm Sunny Flame-Lion Buddy */}
          {/* Tail with Flame Tip */}
          <path
            d="M108 118 C126 118 132 102 126 92"
            fill="none"
            stroke="#4a2c24"
            strokeWidth="3"
          />
          <path
            d="M126 94 C121 86 126 78 131 82 C136 86 133 95 126 94 Z"
            fill="#ffa45c"
            stroke="#4a2c24"
            strokeWidth="2.3"
          />
          {/* Feet */}
          <ellipse cx="64" cy="134" rx="9" ry="7" fill="#ffd65c" stroke="#4a2c24" strokeWidth="2.5" />
          <ellipse cx="96" cy="134" rx="9" ry="7" fill="#ffd65c" stroke="#4a2c24" strokeWidth="2.5" />
          {/* Round Lion Body */}
          <rect
            x="52"
            y="94"
            width="56"
            height="40"
            rx="22"
            fill="#ffd65c"
            stroke="#4a2c24"
            strokeWidth="2.5"
          />
          <ellipse cx="80" cy="115" rx="16" ry="13" fill="#fff1c2" />
          {/* Scalloped Sunny Flame Mane */}
          <path
            d="M80 28 C88 28 94 33 98 38 C106 36 114 41 116 49 C124 52 128 60 125 68 C131 75 130 85 123 91 C125 99 119 107 111 108 C107 115 98 118 91 114 C84 119 76 119 69 114 C62 118 53 115 49 108 C41 107 35 99 37 91 C30 85 29 75 35 68 C32 60 36 52 44 49 C46 41 54 36 62 38 C66 33 72 28 80 28 Z"
            fill="#ffa45c"
            stroke="#4a2c24"
            strokeWidth="2.5"
          />
          {/* Cute Round Ears */}
          <circle cx="52" cy="48" r="9" fill="#ffd65c" stroke="#4a2c24" strokeWidth="2.5" />
          <circle cx="108" cy="48" r="9" fill="#ffd65c" stroke="#4a2c24" strokeWidth="2.5" />
          {/* Lion Face */}
          <ellipse
            cx="80"
            cy="77"
            rx="33"
            ry="29"
            fill="#ffd65c"
            stroke="#4a2c24"
            strokeWidth="2.5"
          />
          {/* Little Forehead Flame Crest */}
          <path
            d="M80 45 C75 53 77 59 80 59 C83 59 85 53 80 45 Z"
            fill="#ffa45c"
            stroke="#4a2c24"
            strokeWidth="2.2"
          />
          {/* Rosy Cheeks */}
          <ellipse cx="56" cy="84" rx="6.5" ry="4.2" fill="#ff8fb3" />
          <ellipse cx="104" cy="84" rx="6.5" ry="4.2" fill="#ff8fb3" />
          <MascotEyes isRainy={isRainy} isCheering={isCheering} />
          {/* Cute Nose + Mouth */}
          <polygon points="77,80 83,80 80,83.5" fill="#4a2c24" />
          <MascotMouth isRainy={isRainy} />
        </g>
      )}

      {variant === 'earth' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Cozy Sprout-Goat Buddy */}
          {/* Top Twin-Leaf Sprout */}
          <path d="M80 45 L80 30" stroke="#4a2c24" strokeWidth="2.6" />
          <path
            d="M80 32 C68 24 61 31 68 38 C73 41 78 37 80 32 Z"
            fill="#9fe6cb"
            stroke="#4a2c24"
            strokeWidth="2.4"
          />
          <path
            d="M80 32 C92 24 99 31 92 38 C87 41 82 37 80 32 Z"
            fill="#9fe6cb"
            stroke="#4a2c24"
            strokeWidth="2.4"
          />
          {/* Stubby Butter Horns */}
          <path
            d="M60 50 C55 38 47 41 51 53"
            fill="#ffd65c"
            stroke="#4a2c24"
            strokeWidth="2.5"
          />
          <path
            d="M100 50 C105 38 113 41 109 53"
            fill="#ffd65c"
            stroke="#4a2c24"
            strokeWidth="2.5"
          />
          {/* Ears */}
          <ellipse
            cx="42"
            cy="68"
            rx="11"
            ry="6"
            transform="rotate(-18 42 68)"
            fill="#e2b98c"
            stroke="#4a2c24"
            strokeWidth="2.5"
          />
          <ellipse
            cx="118"
            cy="68"
            rx="11"
            ry="6"
            transform="rotate(18 118 68)"
            fill="#e2b98c"
            stroke="#4a2c24"
            strokeWidth="2.5"
          />
          {/* Hooves */}
          <rect x="58" y="126" width="13" height="15" rx="6.5" fill="#b98a5a" stroke="#4a2c24" strokeWidth="2.5" />
          <rect x="89" y="126" width="13" height="15" rx="6.5" fill="#b98a5a" stroke="#4a2c24" strokeWidth="2.5" />
          {/* Warm Biscuit Body */}
          <path
            d="M47 93 C44 62 57 46 80 46 C103 46 116 62 113 93 C115 117 103 132 80 132 C57 132 45 117 47 93 Z"
            fill="#e2b98c"
            stroke="#4a2c24"
            strokeWidth="2.5"
          />
          {/* Cream Belly & Muzzle Patch */}
          <ellipse cx="80" cy="113" rx="20" ry="14" fill="#fff8ee" stroke="#4a2c24" strokeWidth="2" />
          <ellipse cx="80" cy="85" rx="14" ry="10" fill="#fff8ee" />
          {/* Paws */}
          <ellipse cx="56" cy="104" rx="7" ry="5.5" fill="#e2b98c" stroke="#4a2c24" strokeWidth="2.5" />
          <ellipse cx="104" cy="104" rx="7" ry="5.5" fill="#e2b98c" stroke="#4a2c24" strokeWidth="2.5" />
          {/* Rosy Cheeks */}
          <ellipse cx="55" cy="84" rx="6.5" ry="4.2" fill="#ff8fb3" />
          <ellipse cx="105" cy="84" rx="6.5" ry="4.2" fill="#ff8fb3" />
          <MascotEyes isRainy={isRainy} isCheering={isCheering} />
          <MascotMouth isRainy={isRainy} />
        </g>
      )}

      {variant === 'air' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Breezy Star-Bird Buddy */}
          {/* Star Antenna Feather */}
          <path d="M80 44 Q84 33 78 27" fill="none" stroke="#4a2c24" strokeWidth="2.5" />
          <path
            d="M78 20 L80.2 24.6 L85.2 25.3 L81.5 28.8 L82.4 33.8 L78 31.4 L73.6 33.8 L74.5 28.8 L70.8 25.3 L75.8 24.6 Z"
            fill="#ffd65c"
            stroke="#4a2c24"
            strokeWidth="2"
          />
          {/* Little Bird Feet */}
          <path d="M68 131 L64 140 M68 131 L71 140" stroke="#4a2c24" strokeWidth="2.6" />
          <path d="M92 131 L89 140 M92 131 L96 140" stroke="#4a2c24" strokeWidth="2.6" />
          {/* Fluttery Side Wings */}
          <path
            d="M46 84 C30 86 28 106 43 111 C48 112 51 106 51 98"
            fill="#9cd4f7"
            stroke="#4a2c24"
            strokeWidth="2.5"
          />
          <path
            d="M114 84 C130 86 132 106 117 111 C112 112 109 106 109 98"
            fill="#9cd4f7"
            stroke="#4a2c24"
            strokeWidth="2.5"
          />
          {/* Plump Round Songbird Body */}
          <ellipse
            cx="80"
            cy="88"
            rx="36"
            ry="43"
            fill="#9cd4f7"
            stroke="#4a2c24"
            strokeWidth="2.5"
          />
          {/* Soft Butter Face & Belly Patch */}
          <path
            d="M54 84 C54 65 65 56 80 56 C95 56 106 65 106 84 C106 110 95 125 80 125 C65 125 54 110 54 84 Z"
            fill="#fff1c2"
            stroke="#4a2c24"
            strokeWidth="2.2"
          />
          {/* Rosy Cheeks */}
          <ellipse cx="56" cy="83" rx="6.5" ry="4.2" fill="#ff8fb3" />
          <ellipse cx="104" cy="83" rx="6.5" ry="4.2" fill="#ff8fb3" />
          <MascotEyes isRainy={isRainy} isCheering={isCheering} />
          {/* Cute Diamond Beak */}
          <path
            d="M75 82 L80 78 L85 82 L80 88 Z"
            fill="#ffd65c"
            stroke="#4a2c24"
            strokeWidth="2.2"
          />
        </g>
      )}

      {variant === 'water' && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Cheerful Droplet-Seal Buddy */}
          {/* Cute Water-Droplet Crown */}
          <path
            d="M80 26 C73 36 72 43 80 43 C88 43 87 36 80 26 Z"
            fill="#dcf7ec"
            stroke="#4a2c24"
            strokeWidth="2.4"
          />
          {/* Tail Flippers */}
          <path
            d="M108 122 C123 117 130 125 121 132 C116 135 110 132 106 128"
            fill="#8fcbf5"
            stroke="#4a2c24"
            strokeWidth="2.5"
          />
          {/* Chubby Seal Silhouette */}
          <path
            d="M46 95 C45 61 58 46 80 46 C102 46 115 61 114 95 C116 120 103 134 80 134 C57 134 44 120 46 95 Z"
            fill="#8fcbf5"
            stroke="#4a2c24"
            strokeWidth="2.5"
          />
          {/* Side Flippers */}
          <path
            d="M48 98 C34 103 33 116 46 118 C52 118 55 112 54 106"
            fill="#8fcbf5"
            stroke="#4a2c24"
            strokeWidth="2.5"
          />
          <path
            d="M112 98 C126 103 127 116 114 118 C108 118 105 112 106 106"
            fill="#8fcbf5"
            stroke="#4a2c24"
            strokeWidth="2.5"
          />
          {/* Minty-Cream Belly & Muzzle */}
          <ellipse cx="80" cy="115" rx="22" ry="14" fill="#dcf7ec" stroke="#4a2c24" strokeWidth="2" />
          <ellipse cx="75" cy="85" rx="7.5" ry="5.8" fill="#dcf7ec" stroke="#4a2c24" strokeWidth="2" />
          <ellipse cx="85" cy="85" rx="7.5" ry="5.8" fill="#dcf7ec" stroke="#4a2c24" strokeWidth="2" />
          <ellipse cx="80" cy="81" rx="3.4" ry="2.4" fill="#4a2c24" />
          {/* Rosy Cheeks */}
          <ellipse cx="55" cy="84" rx="6.5" ry="4.2" fill="#ff8fb3" />
          <ellipse cx="105" cy="84" rx="6.5" ry="4.2" fill="#ff8fb3" />
          <MascotEyes isRainy={isRainy} isCheering={isCheering} />
          {/* Cute Whisker Dots */}
          <circle cx="69" cy="85" r="1.1" fill="#4a2c24" />
          <circle cx="91" cy="85" r="1.1" fill="#4a2c24" />
        </g>
      )}
    </svg>
  );
}

export function MascotStage({
  chart,
  mode,
  moodScore,
  speechTag,
  speechLead,
  speechBody,
  compact = false,
}: MascotStageProps): React.JSX.Element {
  const [burstId, setBurstId] = useState<number>(0);
  const [isHopping, setIsHopping] = useState<boolean>(false);

  const resolvedMode = mode ?? (chart ? 'natal' : 'onboarding');
  const effectiveScore = moodScore ?? (chart ? chart.transitReading.overallScore : 80);
  const isRainy = resolvedMode === 'mood' && effectiveScore < 74;
  const isCheering = resolvedMode === 'mood' && effectiveScore >= 84;

  const anchorRasi = chart
    ? chart.input.unknownTime
      ? chart.sunSignRasi
      : chart.ascendant.rasi
    : 0;
  const signMeta = THAI_ZODIAC[anchorRasi];

  const mascotVariant: MascotVariant =
    resolvedMode === 'onboarding' || !chart ? 'onboarding' : signMeta.element;

  const elementBuddyLabel: Record<ElementType, string> = {
    fire: 'สิงโตไฟอุ่นใจ',
    earth: 'แพะต้นอ่อนสายมั่นคง',
    air: 'นกดาวสายพริ้ว',
    water: 'แมวน้ำหยดใสใจดี',
  };

  const resolvedTag =
    speechTag ??
    (resolvedMode === 'onboarding' || !chart
      ? 'แพะดาวนำทาง ✨'
      : resolvedMode === 'mood'
        ? isRainy
          ? 'จังหวะค่อยๆ ไป ☔'
          : isCheering
            ? 'จังหวะพุ่งสดใส 🌟'
            : 'จังหวะไหลลื่น 🌤️'
        : `${chart.input.unknownTime ? signMeta.fullNameTh : `ลัคนา${signMeta.nameTh}`} • ${elementBuddyLabel[signMeta.element]}`);

  const displayName = chart?.input.name?.trim() || 'คุณ';

  const resolvedLead =
    speechLead ??
    (resolvedMode === 'onboarding' || !chart
      ? 'มาผูกดวงชะตาสไตล์เข้าใจง่ายกันเถอะ!'
      : resolvedMode === 'mood'
        ? isRainy
          ? `ช่วงนี้${displayName}เน้นค่อยเป็นค่อยไป พักให้พอนะ`
          : `จังหวะของ${displayName}ช่วงนี้มีแรงส่งดีเลย!`
        : chart.coreReading.heroTitleTh);

  const resolvedBody =
    speechBody ??
    (resolvedMode === 'onboarding' || !chart
      ? 'กรอกวันเกิดด้านล่างได้เลย ถ้าไม่รู้เวลาเกิดก็ติ๊กข้ามได้สบายๆ เดี๋ยวน้องแพะดาวช่วยอ่านพื้นดวงและจังหวะทั้งปีให้เอง!'
      : resolvedMode === 'mood'
        ? chart.transitReading.summaryTh
        : chart.coreReading.heroSummaryTh);

  const triggerHop = useCallback(() => {
    setIsHopping(false);
    // Re-trigger CSS animation cleanly even on rapid taps
    requestAnimationFrame(() => {
      setBurstId((prev) => prev + 1);
      setIsHopping(true);
    });
  }, []);

  return (
    <div className="w-full select-none">
      <style>{`
        @keyframes horoMascotIdle {
          0%, 100% { transform: translateY(0px) scale(1, 1); }
          50% { transform: translateY(-4px) scale(1.02, 0.98); }
        }
        @keyframes horoMascotHop {
          0% { transform: translateY(0px) scale(1, 1); }
          16% { transform: translateY(8px) scale(1.16, 0.82); }
          44% { transform: translateY(-26px) scale(0.92, 1.1) rotate(-3deg); }
          68% { transform: translateY(3px) scale(1.06, 0.94) rotate(2deg); }
          84% { transform: translateY(-6px) scale(0.98, 1.02); }
          100% { transform: translateY(0px) scale(1, 1); }
        }
        @keyframes horoShadowHop {
          0%, 100% { transform: translateX(-50%) scale(1); opacity: 0.2; }
          16% { transform: translateX(-50%) scale(1.15); opacity: 0.26; }
          44% { transform: translateX(-50%) scale(0.68); opacity: 0.11; }
        }
        @keyframes horoCloudFloatA {
          0%, 100% { transform: translateX(0px); }
          50% { transform: translateX(12px); }
        }
        @keyframes horoCloudFloatB {
          0%, 100% { transform: translateX(0px); }
          50% { transform: translateX(-14px); }
        }
        @keyframes horoRainFall {
          0% { transform: translateY(-12px); opacity: 0; }
          25% { opacity: 0.9; }
          100% { transform: translateY(150px); opacity: 0; }
        }
        @keyframes horoSparklePop {
          0% { transform: translate(-50%, -50%) translate(0px, 0px) scale(0.2) rotate(0deg); opacity: 1; }
          65% { opacity: 1; }
          100% { transform: translate(-50%, -50%) translate(var(--tx), var(--ty)) scale(var(--sc)) rotate(35deg); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .horo-anim-idle, .horo-anim-cloud-a, .horo-anim-cloud-b, .horo-anim-rain {
            animation: none !important;
          }
        }
      `}</style>

      {/* Diorama Sky Stage */}
      <div
        className={`border-[2.5px] border-[#4a2c24] rounded-[28px] overflow-hidden relative transition-colors duration-300 ${
          isRainy ? 'bg-[#cfe0ea]' : 'bg-[#bfe7ff]'
        } ${compact ? 'h-[232px] sm:h-[248px]' : 'h-[276px] sm:h-[308px]'}`}
      >
        {/* Sunny Orb or Gentle Rain Atmosphere */}
        {!isRainy ? (
          <div
            className="absolute top-4 left-5 w-11 h-11 rounded-full bg-[#fff1c2] border-[2.5px] border-[#4a2c24] shadow-[0_3px_0_rgba(74,44,36,0.12)] flex items-center justify-center pointer-events-none"
            aria-hidden="true"
          >
            <div className="w-5 h-5 rounded-full bg-[#ffd65c]" />
          </div>
        ) : (
          <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
            {RAINDROPS.map((drop, idx) => (
              <div
                key={idx}
                className="horo-anim-rain absolute top-8"
                style={{
                  left: drop.left,
                  animation: `horoRainFall ${drop.duration} linear ${drop.delay} infinite`,
                }}
              >
                <svg viewBox="0 0 12 18" className="w-3 h-4">
                  <path
                    d="M6 1 C3 7 1.5 10 1.5 12.5 A4.5 4.5 0 0 0 10.5 12.5 C10.5 10 9 7 6 1 Z"
                    fill="#8fcbf5"
                    stroke="#4a2c24"
                    strokeWidth="1.6"
                  />
                </svg>
              </div>
            ))}
          </div>
        )}

        {/* Drifting Cute Cloud Left */}
        <div
          className="horo-anim-cloud-a absolute top-5 left-[12%] sm:left-[16%] pointer-events-none"
          style={{ animation: 'horoCloudFloatA 7s ease-in-out infinite' }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 110 56" className="w-24 sm:w-28 h-auto">
            <path
              d="M26 46 H86 C96 46 102 40 102 32 C102 24 95 19 88 19 C85 10 76 5 65 6 C56 7 50 12 47 18 C43 15 36 15 31 19 C23 20 16 26 16 34 C16 41 21 46 26 46 Z"
              fill={isRainy ? '#e3eef5' : '#ffffff'}
              stroke="#4a2c24"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Cute Sleepy Cloud Face */}
            <path d="M48 31 Q51 34 54 31" stroke="#4a2c24" strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M68 31 Q71 34 74 31" stroke="#4a2c24" strokeWidth="2" strokeLinecap="round" fill="none" />
            <ellipse cx="44" cy="34" rx="3.2" ry="2" fill="#ff8fb3" opacity="0.75" />
            <ellipse cx="78" cy="34" rx="3.2" ry="2" fill="#ff8fb3" opacity="0.75" />
          </svg>
        </div>

        {/* Drifting Cute Cloud Right */}
        <div
          className="horo-anim-cloud-b absolute top-11 right-[8%] sm:right-[14%] pointer-events-none"
          style={{ animation: 'horoCloudFloatB 8.5s ease-in-out infinite' }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 96 48" className="w-20 sm:w-24 h-auto">
            <path
              d="M22 40 H74 C83 40 88 35 88 28 C88 21 82 17 75 17 C72 9 64 5 55 6 C47 7 42 12 39 17 C31 17 24 22 24 29 C17 30 14 34 15 37 C16 39 19 40 22 40 Z"
              fill={isRainy ? '#e3eef5' : '#ffffff'}
              stroke="#4a2c24"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Tiny Interactive Hint Pill */}
        <button
          type="button"
          onClick={triggerHop}
          data-export-hide="true"
          className="absolute top-3 right-3 z-20 px-2.5 py-1 rounded-full bg-[#fff8ee]/95 hover:bg-[#fff1c2] border-[2px] border-[#4a2c24] shadow-[0_2px_0_rgba(74,44,36,0.14)] text-[12px] font-bold text-[#7a5548] transition-transform active:translate-y-0.5"
        >
          แตะน้องเพื่อรับพลังวิ้งๆ ✨
        </button>

        {/* Curved Mint Pasture Hill */}
        <div
          className={` absolute -left-[15%] w-[130%] bottom-0 rounded-t-[100%] bg-[#9fe6cb] border-t-[3px] border-[#4a2c24] shadow-[inset_0_12px_0_#c3f0dd] pointer-events-none ${
            compact ? 'h-[78px]' : 'h-[92px]'
          }`}
          aria-hidden="true"
        >
          {/* Little Pastel Grass & Daisy Details */}
          <svg viewBox="0 0 400 60" className="w-full h-full opacity-80">
            <path d="M92 26 L89 19 M95 26 L96 18 M98 26 L102 20" stroke="#4a2c24" strokeWidth="2" strokeLinecap="round" />
            <path d="M306 28 L303 21 M309 28 L310 19 M312 28 L316 22" stroke="#4a2c24" strokeWidth="2" strokeLinecap="round" />
            <circle cx="122" cy="28" r="3.5" fill="#fff8ee" stroke="#4a2c24" strokeWidth="1.6" />
            <circle cx="282" cy="25" r="3.5" fill="#ffd65c" stroke="#4a2c24" strokeWidth="1.6" />
          </svg>
        </div>

        {/* Mascot Ground Shadow */}
        <div
          className={`absolute left-1/2 -translate-x-1/2 rounded-full bg-[#4a2c24]/20 pointer-events-none ${
            compact ? 'bottom-[46px] w-20 h-3.5' : 'bottom-[54px] w-24 h-4'
          }`}
          style={
            isHopping
              ? { animation: 'horoShadowHop 0.62s cubic-bezier(0.34, 1.56, 0.64, 1)' }
              : undefined
          }
          aria-hidden="true"
        />

        {/* Interactive Spirit Mascot + 6 Pastel 4-Point Star Sparkles */}
        <div
          className={`absolute left-1/2 -translate-x-1/2 z-10 flex items-center justify-center ${
            compact ? 'bottom-[44px] w-[124px] h-[124px]' : 'bottom-[50px] w-[148px] h-[148px] sm:w-[158px] sm:h-[158px]'
          }`}
        >
          {/* Sparkle Burst Layer */}
          {burstId > 0 && (
            <div key={burstId} className="absolute inset-0 pointer-events-none" aria-hidden="true">
              {SPARKLES.map((sp) => (
                <div
                  key={sp.id}
                  className="absolute left-1/2 top-1/2"
                  style={
                    {
                      '--tx': `${sp.dx}px`,
                      '--ty': `${sp.dy}px`,
                      '--sc': sp.scale,
                      animation: `horoSparklePop 0.68s cubic-bezier(0.22, 1, 0.36, 1) ${sp.delayMs}ms forwards`,
                    } as React.CSSProperties
                  }
                >
                  <FourPointStar fill={sp.fill} />
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={triggerHop}
            onAnimationEnd={() => setIsHopping(false)}
            aria-label="แตะน้องมาสคอตเพื่อรับพลังวิ้งๆ"
            className={`w-full h-full cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#4f9fd6] rounded-full origin-bottom ${
              isHopping ? '' : 'horo-anim-idle'
            }`}
            style={{
              animation: isHopping
                ? 'horoMascotHop 0.62s cubic-bezier(0.34, 1.56, 0.64, 1)'
                : 'horoMascotIdle 3.4s ease-in-out infinite',
            }}
          >
            <SpiritMascotSvg
              variant={mascotVariant}
              isRainy={isRainy}
              isCheering={isCheering}
            />
          </button>
        </div>
      </div>

      {/* Overlapping .talk Speech Bubble */}
      <div className="talk -mt-10 mx-3 sm:mx-5 relative z-10 bg-[#fff8ee] border-[2.5px] border-[#4a2c24] rounded-[28px] shadow-[0_6px_0_#f1d9c4] p-5 pt-6">
        {/* Floating .butter Name Sticker Pill on Top Border */}
        <div className="butter absolute -top-4 left-5 px-3.5 py-1 rounded-full bg-[#ffd65c] border-[2px] border-[#4a2c24] shadow-[inset_0_-3px_0_#e0a92a] text-[13px] font-extrabold text-[#4a2c24] leading-tight">
          {resolvedTag}
        </div>

        <div className="flex flex-col gap-1.5 text-left">
          {resolvedLead && (
            <p className="text-[17px] font-extrabold text-[#4a2c24] leading-[1.45]">
              <RichAstroText text={resolvedLead} />
            </p>
          )}
          {resolvedBody && (
            <div className="text-[15px] font-normal text-[#7a5548] leading-[1.65]">
              <RichAstroText text={resolvedBody} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
