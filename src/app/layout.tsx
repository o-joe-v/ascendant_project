import type { Metadata } from 'next';
import './globals.css';
import { GlossaryProvider } from '@/components/ui/GlossaryProvider';

function resolveMetadataBase(): URL {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const fallbackPort = process.env.PORT?.trim() || '3000';
  if (!raw) {
    return new URL(`http://localhost:${fallbackPort}`);
  }
  if (/^\d{2,5}$/.test(raw)) {
    return new URL(`http://localhost:${raw}`);
  }
  try {
    const withProtocol = /^https?:\/\//i.test(raw) ? raw : `http://${raw}`;
    return new URL(withProtocol);
  } catch {
    return new URL(`http://localhost:${fallbackPort}`);
  }
}

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title: 'HORO THAI — โหราศาสตร์ไทย & ผังดวงอีแปะ (Thai Natal Chart & Horoscope)',
  description:
    'คำนวณผังดวงโหราศาสตร์ไทย ลัคนา ราศี สมผุสดาวระบบสุริยยาตร์และนิรายนะลาหิรี มาตรฐานดาว นวางศ์จักร ตรียางศ์ ฤกษ์กำเนิดทั้ง 9 ทักษาปกรณ์ และพยากรณ์ดวงจรครบวงจร',
  openGraph: {
    title: 'HORO THAI — โหราศาสตร์ไทย & ผังดวงอีแปะ',
    description: 'ผูกดวงชะตาโหราศาสตร์ไทย คำนวณลัคนา สมผุสดาว ทักษา และพยากรณ์ดวงจร',
    images: ['/api/og'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://cdn.jsdelivr.net/gh/lazywasabi/thai-web-fonts@7/fonts/LINESeedSansTH/LINESeedSansTH.css"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Anuphan:wght@400;600;700&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
          rel="stylesheet"
        />
      </head>
      <body className="bg-oatmeal text-ink font-body antialiased min-h-screen flex flex-col">
        <GlossaryProvider>{children}</GlossaryProvider>
      </body>
    </html>
  );
}
