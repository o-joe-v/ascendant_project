# HORO THAI — โหราศาสตร์ไทย & ผังดวงอีแปะ

![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8_Strict-3178C6?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38BDF8?style=flat-square&logo=tailwindcss)
![Vitest](https://img.shields.io/badge/Tested_with-Vitest-6E9F18?style=flat-square&logo=vitest)
![Design](https://img.shields.io/badge/Design-Daylight_Pastel_Sticker--Book-FF8FB3?style=flat-square)

**HORO THAI** คือเว็บแอปคำนวณผังดวงชะตา ลัคนา ราศี และพยากรณ์ตามหลัก **โหราศาสตร์ไทย** ด้วย **Full-Stack TypeScript (Next.js App Router)** ในสถาปัตยกรรม **Stateless + LocalStorage** ไม่ต้องใช้ฐานข้อมูล ออกแบบ UX/UI สไตล์ **Daylight Pastel Sticker-Book** (โทนอบอุ่น มาสคอตน่ารัก) และอธิบายทุกอย่างเป็น **ภาษาเข้าใจง่าย** พร้อม **Pop-up อธิบายศัพท์เทคนิค 87 คำ** ให้คนไม่เคยดูดวงก็อ่านเข้าใจ

---

## สารบัญ

- [ฟีเจอร์หลัก](#ฟีเจอร์หลัก)
- [ประสบการณ์ใช้งาน (UX Flow)](#ประสบการณ์ใช้งาน-ux-flow)
- [สถาปัตยกรรมระบบ](#สถาปัตยกรรมระบบ)
- [เทคโนโลยีที่ใช้](#เทคโนโลยีที่ใช้)
- [โครงสร้างโปรเจกต์](#โครงสร้างโปรเจกต์)
- [การติดตั้งและเริ่มใช้งาน](#การติดตั้งและเริ่มใช้งาน)
- [ตัวแปรสภาพแวดล้อม](#ตัวแปรสภาพแวดล้อม)
- [คำสั่งสคริปต์และการทดสอบ](#คำสั่งสคริปต์และการทดสอบ)
- [ระบบคลังศัพท์ Pop-up](#ระบบคลังศัพท์-pop-up)
- [อ้างอิงหลักการคำนวณ](#อ้างอิงหลักการคำนวณ)
- [API Routes](#api-routes)
- [การ Deploy](#การ-deploy)
- [การแก้ปัญหาเบื้องต้น](#การแก้ปัญหาเบื้องต้น)

---

## ฟีเจอร์หลัก

### 1. เอนจินคำนวณโหราศาสตร์ไทย
- **2 ระบบคำนวณสลับได้**: **คัมภีร์สุริยยาตร์** (หรคุณจุลศักราช, เกตุไทย `๙`, ลัคนาด้วยอันโตนาทีสามัญ) และ **นิรายนะ ลาหิรี** (`astronomy-engine` + Lahiri Ayanamsa + ลัคนาเชิงทรงกลมฟ้า)
- **พิกัดครบ 77 จังหวัด** พร้อมเวลาอาทิตย์อุทัยจริง
- **มาตรฐานดาว**: เกษตร, มหาอุจจ์, ราชาโชค, มหาจักร, จุลจักร, เทวีโชค, ประ, นิจ, วรโคตมนวางศ์ และสถานะ พักร/มนท์/เสริด
- **เรือนภพทั้ง 12** (ตนุ–วินาศ), **ดาวตนุเศษ**, **นวางศ์**, **ตรียางศ์**, **ฤกษ์ทั้ง 9 / 27 นักษัตร / บาทฤกษ์ / คัณฑันตะ**
- **ทักษาปกรณ์กำเนิด & จร** (ตัดวัน 06:00 น. หรือ 00:00 น., แยกพุธกลางวัน/กลางคืน)

### 2. ผังดวงและกราฟเชิงโต้ตอบ
- **ผังดวงอีแปะ (วงกลม)** และ **ตารางจักรราศี 4×4** สลับได้ ซ้อนวง **ดาวจร** หรือ **นวางศ์** ได้
- **คลิกดาวเพื่อดูรายละเอียด** (องศา ภพ นวางศ์ ฤกษ์ มาตรฐานดาว) ทั้งบนผังวงกลมและตาราง
- **กราฟจังหวะชีวิต 12 เดือน** พร้อมเดือนที่พุ่งสุด/เดือนที่ควรผ่อนจังหวะ
- **มาสคอตประจำธาตุ** บนฉากท้องฟ้า กดแล้วเด้งดึ๋งพร้อมดาววิ้งๆ (เปลี่ยนเป็นฉากฝนเมื่อเดือนนั้นคะแนนต่ำ)

### 3. คำพยากรณ์และเครื่องมือ
- **คำทำนายภาษาเป็นกันเอง** เรียกชื่อเล่นผู้ใช้ สั้น กระชับ ทำตามได้จริง ไม่ขู่ให้กลัว (พื้นดวง / ดาวจร / ราย 12 เดือน)
- **แม่หมอ AI คู่ใจ** (Gemini, ไม่บังคับ) มีชิปคำถามยอดฮิต และศัพท์ในคำตอบกดดูความหมายได้
- **สมุดเก็บดวง** บน `localStorage` (ติดแท็ก ค้นหา Export/Import JSON)
- **การ์ดแชร์ 9:16 สไตล์ IG Story** (กราฟทั้งปี / ตัวตน & ผังดวง) ดาวน์โหลด PNG, คัดลอกลิงก์ หรือแชร์ผ่าน Web Share
- **ลิงก์แชร์แบบ Stateless** (`?c=...`) พร้อมรูปพรีวิว OpenGraph อัตโนมัติ

---

## ประสบการณ์ใช้งาน (UX Flow)

```mermaid
flowchart LR
    Welcome["วันเกิดของคุณ (วัน/เดือนไทย/พ.ศ. + มาสคอต)"] --> Tab1["ดวงของฉัน (ตัวตน, สมดุลธาตุ, AI)"]
    Tab1 --> Tab2["ทั้งปี (กราฟ 12 เดือน)"]
    Tab2 --> Tab3["ทีละเดือน (ดาวจร + คะแนน)"]
    Tab3 --> Tab4["ผังดาว (ตารางสมผุส, ภพ, ทักษา)"]
    Tab4 --> Tab5["การ์ดแชร์ (9:16 PNG)"]
```

- **หน้าต้อนรับ**: เลือกวัน/เดือน/ปี (พ.ศ. หรือ ค.ศ.) แบบ Dropdown, เวลาเกิด หรือติ๊ก *"ไม่รู้เวลาเกิด"*, ค้นหาจังหวัด และมีลิ้นชัก *"ตั้งค่าเพิ่มเติมสำหรับสายลึก"* (สุริยยาตร์/ลาหิรี, ตัดวัน 06:00/00:00)
- **หน้าอ่านดวง**: เดสก์ท็อปแสดงฉากมาสคอต + ผังดวงฝั่งซ้าย การ์ดเนื้อหาฝั่งขวา / มือถือแสดงคอลัมน์เดียวพร้อมแถบเมนูด้านล่าง
- เปิดลิงก์แชร์ (`?c=...`) จะเข้าหน้าอ่านดวงทันที

---

## สถาปัตยกรรมระบบ

```mermaid
flowchart TD
    subgraph Presentation["Presentation (Next.js App Router + Tailwind CSS)"]
        Page["page.tsx + generateMetadata"]
        Workspace["HoroWorkspace (Onboarding / Reading)"]
        Charts["charts: MascotStage, YearlyCurveChart, ThaiWheelChart, ThaiGridChart, TaksaGrid"]
        Panels["panels: AstrologyMatrixPanel, AiDeepReadingCard, ShareCardStudio, HoroscopeBookModal"]
        UI["ui: GlossaryProvider, AstroTerm, RichAstroText"]
    end

    subgraph Domain["Isomorphic Domain (src/lib/astrology/)"]
        Facade["calculateNatalChart()"]
        Calc["calculators: suriyayatra, lahiri"]
        Analyzers["analyzers: dignities, houses-and-taksa, varga-and-rerk"]
        Rules["interpreter/rule-engine"]
        Glossary["constants/glossary (87 terms)"]
    end

    subgraph Api["Stateless Persistence & API"]
        Codec["url-codec (Base64URL + Zod)"]
        Vault["LocalStorage + JSON backup"]
        OG["GET /api/og"]
        AI["POST /api/interpret (Gemini)"]
    end

    Page --> Codec
    Page --> Workspace
    Workspace --> Charts
    Workspace --> Panels
    Workspace --> Facade
    Workspace --> Vault
    Charts --> UI
    Panels --> UI
    UI --> Glossary
    Facade --> Calc --> Analyzers --> Rules
    Rules --> Glossary
    OG --> Codec
    OG --> Facade
    Panels --> AI
```

---

## เทคโนโลยีที่ใช้

| หมวด | เทคโนโลยี | บทบาท |
| :--- | :--- | :--- |
| Framework | Next.js 15 (App Router) | SSR, Dynamic Metadata, Route Handlers, `next/og` |
| Language | TypeScript 5.8 (`strict`) | Type Safety ทั้งสูตรดาราศาสตร์และ UI |
| UI | React 19 + Tailwind CSS 3.4 | ธีม Daylight Pastel, LINE Seed Sans TH |
| Astronomy | `astronomy-engine` | ตำแหน่งดาวจริง, อาทิตย์อุทัย, เวลาดาราคติ |
| Validation | `zod` | ตรวจ Payload ลิงก์แชร์ (`?c=...`) |
| Image Export | `html-to-image` | ดาวน์โหลดผังดวง/การ์ดแชร์เป็น PNG |
| Testing | `vitest` | Unit Tests สูตรคำนวณ, คลังศัพท์ และ URL Codec |

---

## โครงสร้างโปรเจกต์

```text
Horo/
├── DESIGN.md                    # Design System (Duang2027 Daylight Pastel)
├── .env.example                 # ตัวอย่างตัวแปรสภาพแวดล้อม
├── scripts/run-next.mjs         # ตัวรัน dev/start ที่อ่านพอร์ตจาก .env
├── src/
│   ├── app/
│   │   ├── api/interpret/route.ts   # วิเคราะห์ดวงด้วย Gemini
│   │   ├── api/og/route.tsx         # รูปพรีวิว OpenGraph
│   │   ├── globals.css              # คลาส .horo-card, .horo-btn-pink, .polka-canvas ฯลฯ
│   │   ├── layout.tsx               # ฟอนต์, GlossaryProvider
│   │   └── page.tsx                 # หน้าหลัก + generateMetadata
│   ├── components/
│   │   ├── HoroWorkspace.tsx        # โหมด Onboarding / Reading และ 5 แท็บ
│   │   ├── charts/                  # MascotStage, YearlyCurveChart, ThaiWheelChart,
│   │   │                            # ThaiGridChart, PlanetInspectorCard, TaksaGrid
│   │   ├── panels/                  # AstrologyMatrixPanel, AiDeepReadingCard,
│   │   │                            # ShareCardStudio, HoroscopeBookModal
│   │   └── ui/                      # GlossaryProvider, AstroTerm, RichAstroText
│   └── lib/
│       ├── astrology/
│       │   ├── __tests__/           # astrology.test.ts, glossary.test.ts
│       │   ├── analyzers/           # มาตรฐานดาว, ภพ, ทักษา, นวางศ์, ฤกษ์
│       │   ├── calculators/         # สุริยยาตร์, ลาหิรี
│       │   ├── constants/           # zodiac, provinces, glossary
│       │   ├── interpreter/         # rule-engine (คำทำนาย)
│       │   ├── index.ts
│       │   └── types.ts
│       └── storage/                 # horoscope-book.ts, url-codec.ts
├── tailwind.config.ts
├── tsconfig.json
└── vitest.config.ts
```

---

## การติดตั้งและเริ่มใช้งาน

**ต้องมี**: Node.js `20.x` ขึ้นไป (แนะนำ LTS) และ npm `10.x` ขึ้นไป

```bash
npm install
cp .env.example .env.local     # PowerShell: Copy-Item .env.example .env.local
npm run dev
```

เปิด `http://localhost:3000` (หรือพอร์ตที่ตั้งไว้ใน `.env`)

---

## ตัวแปรสภาพแวดล้อม

โหลดตามลำดับ `.env.local` → `.env.dev` → `.env.development` → `.env` (ไฟล์เหล่านี้ถูก ignore ใน Git ยกเว้น `.env.example`)

| ตัวแปร | บังคับ | คำอธิบาย |
| :--- | :---: | :--- |
| `PORT` | ไม่ | พอร์ตของ `npm run dev` / `npm run start` (ถ้าไม่ระบุ จะใช้พอร์ตจาก `NEXT_PUBLIC_SITE_URL` หรือ `3000`) |
| `NEXT_PUBLIC_SITE_URL` | ไม่ | URL หลักของเว็บ ใช้สร้างลิงก์รูป OpenGraph (ค่าเริ่มต้น `http://localhost:3000`) |
| `GEMINI_API_KEY` | ไม่ | คีย์จาก Google AI Studio สำหรับ AI วิเคราะห์ดวง หากไม่ระบุ ฟีเจอร์อื่นยังทำงานครบ และผู้ใช้กรอกคีย์ชั่วคราวผ่านหน้าเว็บได้ |
| `GEMINI_MODEL` | ไม่ | ชื่อโมเดล Gemini (ค่าเริ่มต้น `gemini-3.5-flash-lite`) |

---

## คำสั่งสคริปต์และการทดสอบ

| คำสั่ง | การทำงาน |
| :--- | :--- |
| `npm run dev` | รันเซิร์ฟเวอร์พัฒนา (อ่านพอร์ตจาก `.env`) |
| `npm run build` | สร้าง Production Build |
| `npm run start` | รัน Production Server (อ่านพอร์ตจาก `.env`) |
| `npm run test` | รัน Unit Tests ทั้งหมดด้วย Vitest |
| `npm run test:watch` | รัน Tests โหมด Watch |
| `npm run typecheck` | ตรวจ TypeScript (`tsc --noEmit`) |

**ขอบเขตชุดทดสอบ**
- `astrology.test.ts`: ผลรวมอันโตนาที 1,440 นาที, ขอบเขตนวางศ์/ตรียางศ์/นวฤกษ์/คัณฑันตะ, มาตรฐานดาว & วรโคตมนวางศ์, ตัดวัน 06:00 น. & พุธกลางวัน/กลางคืน, สุริยยาตร์ vs ลาหิรี และ URL Codec
- `glossary.test.ts`: คลังศัพท์ครบถ้วน, `stripAstroTokens`, `findGlossaryEntry` และตรวจว่าทุกโทเคน `[[key|label]]` ในคำทำนายที่ระบบสร้าง (ทั้งสองระบบ ทั้งรู้/ไม่รู้เวลาเกิด) มีคำอธิบายอยู่จริง

---

## ระบบคลังศัพท์ Pop-up

ศัพท์เทคนิคโหราศาสตร์ทุกคำในหน้าเว็บ (ย่อหน้าคำทำนาย ป้ายมาตรฐานดาว หัวตาราง ผังดวง และคำตอบจาก AI) กดดูความหมายได้ทันที

- **Desktop**: ชี้เมาส์หรือคลิก/กด Enter ที่คำเส้นประสีชมพู หรือปุ่ม `?` เพื่อเปิดการ์ด Popover
- **Mobile**: แตะเพื่อเปิด Bottom Sheet พร้อมปุ่ม *"เข้าใจแล้ว"*
- แต่ละคำมี **คำอธิบายภาษาพูด**, กล่อง **"💡 เปรียบเหมือน..."** และคำแนะนำเชิงบวก

**การใช้งานในโค้ด**
```tsx
import { AstroTerm } from '@/components/ui/AstroTerm';
import { RichAstroText } from '@/components/ui/RichAstroText';

<AstroTerm termKey="dignity_kaset">เกษตร</AstroTerm>
<RichAstroText text="ดาวศุกร์อยู่ในตำแหน่ง [[dignity_kaset|เกษตร]] ช่วยเสริมเสน่ห์" />
```

**เพิ่มคำศัพท์ใหม่**: เพิ่มรายการใน `ASTRO_GLOSSARY` ที่ `src/lib/astrology/constants/glossary.ts` (`termTh`, `categoryLabelTh`, `shortDefTh`, `analogyTh`, `tipTh?`) แล้วรัน `npm run test` เพื่อตรวจว่าไม่มีโทเคนที่อ้างถึงคำที่ไม่มีอยู่

---

## อ้างอิงหลักการคำนวณ

| หัวข้อ | เกณฑ์ที่ใช้ |
| :--- | :--- |
| อันโตนาทีสามัญ | นาทีโหร `๒๕, ๒๘, ๓๒, ๓๓, ๓๑, ๓๑, ๓๑, ๓๑, ๓๓, ๓๒, ๒๘, ๒๕` (×4 = `100, 112, 128, 132, 124, 124, 124, 124, 132, 128, 112, 100` นาที รวม 1,440) ปรับเวลาท้องถิ่นจากเส้นแวง `105°E` |
| อายนางศะลาหิรี | อ้างอิง Chitrapaksha ณ J2000.0 (`23° 51' 25.532"`) |
| นวางศ์ | ราศีละ 9 ส่วน ส่วนละ `3° 20'` ธาตุไฟเริ่มเมษ ดินเริ่มมังกร ลมเริ่มตุลย์ น้ำเริ่มกรกฎ |
| นวฤกษ์ & บาทฤกษ์ | 27 นักษัตร ละ `13° 20'` แบ่ง 4 บาทฤกษ์ ละ `3° 20'` วนฤกษ์ทั้ง 9 |
| ทักษาปกรณ์ | อัฐเคราะห์เวียนขวา `๑ → ๒ → ๓ → ๔ → ๗ → ๕ → ๘ → ๖` |

> ข้อมูลโหราศาสตร์ในแอปเป็นการประมวลผลตามตำราเพื่อความบันเทิงและเป็นแนวทางประกอบการตัดสินใจ ไม่ใช่คำแนะนำทางการแพทย์ กฎหมาย หรือการเงิน

---

## API Routes

### `POST /api/interpret`
วิเคราะห์ดวงเชิงลึกด้วย Gemini (ค่าเริ่มต้น `gemini-3.5-flash-lite` หรือ `GEMINI_MODEL`) ในบทบาท "แม่หมอ AI คู่ใจ" ที่เรียกชื่อผู้ใช้และแทรกโทเคนศัพท์ `[[key|คำ]]` ให้กดดูความหมายได้
- **Body**: `chartSummary` *(object, required)*, `question` *(string)*, `apiKey` *(string, ใช้เมื่อไม่มี `GEMINI_API_KEY` บนเซิร์ฟเวอร์)*
- **200**: `{ "interpretation": "..." }`

### `GET /api/og?c=<token>`
สร้างรูปพรีวิว `1200×630` (`image/png`) โทน Daylight Pastel สำหรับแชร์ลง LINE, Facebook, X

---

## การ Deploy

แอปเป็นแบบ Stateless จึง Deploy ได้ทันทีบนแพลตฟอร์มที่รองรับ Next.js

- **Vercel / Netlify / Cloudflare**: เชื่อม Git Repository ตั้ง `NEXT_PUBLIC_SITE_URL` (และ `GEMINI_API_KEY` ถ้าต้องการ) แล้ว Deploy
- **Self-Hosted**:
  ```bash
  npm run build
  npm run start
  ```

---

## การแก้ปัญหาเบื้องต้น

| อาการ | วิธีแก้ |
| :--- | :--- |
| `npm: command not found` ใน Git Bash หลังติดตั้ง Node.js | ปิดเปิดโปรแกรมใหม่ หรือรัน `export PATH="/c/Program Files/nodejs:$PATH"` |
| พอร์ตไม่ตรงกับที่ตั้งใน `.env` | ใช้ `npm run dev` (ผ่าน `scripts/run-next.mjs`) แทนการเรียก `next dev` ตรงๆ และตั้ง `PORT` หรือใส่พอร์ตใน `NEXT_PUBLIC_SITE_URL` |
| Build ล้มเหลวเพราะโหลดฟอนต์ไม่ได้ | ฟอนต์โหลดผ่าน `<link>` ใน `layout.tsx` ไม่ต้องใช้ `next/font/google` ตรวจการเชื่อมต่ออินเทอร์เน็ตตอนเปิดหน้าเว็บ |
| AI ตอบว่า model ใช้ไม่ได้ | ตั้ง `GEMINI_MODEL` เป็นรุ่นที่บัญชีของคุณใช้งานได้ |

---

## License

สงวนลิขสิทธิ์สำหรับการใช้งานและพัฒนาต่อยอดภายในโปรเจกต์ **HORO THAI**
