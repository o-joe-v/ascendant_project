---
name: "HORO THAI — Duang2027 Daylight Pastel Sticker-Book"
project_id: "12760930356101700115"
description: "Warm Daylight Pastel Sticker-Book design system pairing Cotton-Candy Pastel surfaces with Warm Espresso Ink outlines, LINE Seed Sans TH rounded typography, and interactive Plain-Thai Astrology Glossary pop-ups."
---

## Overview

HORO THAI embodies the **Duang2027 Daylight Pastel Sticker-Book** aesthetic ("สายไหมพาสเทล + หมึกโกโก้อุ่น") crafted to make traditional Thai Astrology (**โหราศาสตร์ไทย** — สุริยยาตร์ & นิรายนะลาหิรี) warm, approachable, playful, and crystal-clear for everyday readers while preserving 100% astronomical and classical calculation rigor.

Core visual & editorial principles:
- **Zero Pure Black & Zero Blurry Grey Shadows**: Every outline, icon stroke, and heading uses **Warm Espresso Ink** (`#4a2c24`), paired with crisp `0px`-blur biscuit drop-shadows (`#f1d9c4`) and tactile 3D candy button lips.
- **Friendly Best-Friend Voice**: Copy addresses the user directly by `{name || 'คุณ'}` (never `"เจ้าชะตา"`), leading with everyday behavioral insights and gentle, actionable guidance.
- **Interactive Plain-Thai Glossary Everywhere**: Every astrological term is wrapped in `<AstroTerm>` or `[[termKey|คำศัพท์]]` via `<RichAstroText>`, opening a sticker-styled Desktop Popover or Mobile Bottom Sheet with plain-Thai explanations and real-life `"💡 เปรียบเหมือน..."` analogies.

---

## Color Tokens

### Surfaces, Grounds & Diorama Stage
```yaml
colors:
  oatmeal: "#f3ece4"         # Outer desktop backdrop (body)
  cream: "#fff8ee"           # Primary card surface (.horo-card, .talk, .horo-pill)
  white: "#ffffff"           # Nested pillar tiles, form inputs (.horo-in), table rows
  dot: "#ffdbe6"             # Animated drifting polka-dot canvas pattern (.polka-canvas)
  sky: "#bfe7ff"             # Sunny mascot diorama stage & 9:16 / OG share card outer frame
  rain: "#cfe0ea"            # Gentle caution sky when transit mood score < 74
  ink: "#4a2c24"             # Primary text & ALL 2px-2.5px cartoon borders
  ink-soft: "#7a5548"        # Secondary body copy, subtitles, metadata
  ink-muted: "#8a6a5e"       # Input placeholders & subtle captions
  edge: "#f1d9c4"            # Hard 0-blur tactile drop shadows & 2px dashed dividers
```

### Candy Accent Trios (Base / Deep 3D Lip / Pale Tint)
| Accent Family | Base | Deep (3D Inner Lip / Border) | Pale (Soft Tint) | Primary UI Roles |
|---|---|---|---|---|
| **Pink** | `#ff8fb3` | `#e2668f` | `#ffe0ea` | Primary `.horo-btn-pink` CTA, `"ตัวคุณ"` badge, `.tab-pink`, caution pills (`ประเกษตร`/`นิจ`/`กาลกิณี`) |
| **Butter Yellow** | `#ffd65c` | `#e0a92a` | `#fff1c2` | `.talk` name sticker, year badge, active `.seg` switch, `.tab-butter`, Ascendant highlight, `ราชาโชค`/`มหาจักร` pills |
| **Mint Green** | `#9fe6cb` | `#5fc4a0` | `#dcf7ec` | `.tab-mint`, `.lucky` auspicious footer strip, curve area fill, `เกษตร`/`มหาอุจจ์`/`วรโคตมนวางศ์`/`ศรี` pills |
| **Sky Blue** | `#9cd4f7` | `#4f9fd6` | `#dff2ff` | `.tab-skyb` (12-month curve header), transit/navamsa chart ring, `:focus-visible` ring, `จุลจักร`/`เทวีโชค` pills |

### Natal Elements
- **Fire (`ธาตุไฟ`)**: `#ffa45c` (Sunny Flame-Lion mascot)
- **Earth (`ธาตุดิน`)**: `#e2b98c` (Sprout-Goat mascot)
- **Air (`ธาตุลม`)**: `#ffd65c` / `#9cd4f7` (Star-Bird mascot)
- **Water (`ธาตุน้ำ`)**: `#8fcbf5` (Droplet-Seal mascot)

---

## Typography

- **Primary Font Stack**: `'LINE Seed Sans TH', 'Anuphan', system-ui, sans-serif` across `font-sans`, `font-display`, `font-headline`, `font-title`, `font-body`, and `font-label`.
- **Hierarchy & Weights**:
  - **Display & Year Badges**: `28px–44px`, weight `800` (`font-extrabold`), tight friendly tracking.
  - **Card Tab Titles & Section Headers**: `15px–18px`, weight `800`, `#4a2c24`.
  - **Reading Body Copy**: `15px`, weight `400`, relaxed line-height `1.65–1.75` for comfortable Thai vowel/tone mark legibility.
  - **Pills, Chips & Ephemeris Figures**: `12px–14px`, weight `700–800`, `tabular-nums` on degrees and scores.

---

## Tactile Component Primitives (`src/app/globals.css`)

- **`.polka-canvas`**: `#fff8ee` ground with dual-layer `#ffdbe6` radial polka dots gently drifting (`prefers-reduced-motion` safe).
- **`.horo-card`**: `bg-[#fff8ee] border-[2.5px] border-[#4a2c24] rounded-[28px] shadow-[0_6px_0_#f1d9c4] overflow-hidden`.
- **`.horo-card-tab`**: Full-bleed top candy ribbon (`border-b-[2.5px] border-[#4a2c24]`) paired with `.tab-butter`, `.tab-skyb`, `.tab-mint`, or `.tab-pink`.
- **`.horo-btn-pink`**: Pill CTA (`rounded-[30px]`) with `2.5px #4a2c24` border, 3D inner bottom lip (`inset 0 -6px 0 #e2668f`), outer biscuit shadow (`0 5px 0 #f1d9c4`), and tactile press-down active state (`active:translate-y-[3px]`).
- **`.horo-pill`**: Compact action chip (`h-[38px] rounded-[19px] bg-[#fff8ee] border-[2.5px] border-[#4a2c24] shadow-[0_4px_0_#f1d9c4]`).
- **`.horo-in`**: Crisp white rounded input (`rounded-[16px] border-[2.5px] border-[#4a2c24] shadow-[0_3px_0_#f1d9c4] focus:ring-2 focus:ring-[#4f9fd6]`).
- **`.horo-coin`**: Circular bordered score badge (`#9fe6cb` high, `#ffd65c` steady, `#ffe0ea` gentle caution).
- **`.horo-dashed`**: `2px dashed #f1d9c4` friendly notebook-stitch dividers inside cards, tables, and share frames.

---

## Interactive Plain-Thai Glossary Architecture

1. **Dictionary & Lookup (`src/lib/astrology/constants/glossary.ts`)**:
   - `ASTRO_GLOSSARY`: 87+ curated entries spanning Calculation Systems, Core Pillars, 10 Planets (`๑–๙, ๐`), 12 Houses (`ตนุ–วินาศ`), Dignities, Sub-charts (`นวางศ์`/`ตรียางศ์`), 9 Rerks & 27 Nakshatras, Taksa (`บริวาร–กาลกิณี`), and Planetary Motion/Aspects/Yogas.
   - Each entry provides `termTh`, `categoryLabelTh`, plain-Thai `shortDefTh`, relatable `analogyTh` (`"เปรียบเหมือน..."`), and optional reassuring `tipTh`.
   - `stripAstroTokens(text)` strips `[[termKey|ข้อความ]]` markup into clean plain text for `<meta description>`, OpenGraph tags (`src/app/page.tsx`, `src/app/api/og/route.tsx`), and static image captions.

2. **UI Primitives (`src/components/ui/`)**:
   - **`<GlossaryProvider>`**: Singleton React Portal attached to `document.body` so popovers never clip inside `overflow-x-auto` tables or sticky rails. Renders an auto-clamped `.talk` sticker popover on desktop (`>= 768px`, hover + click-to-pin + `Escape`) and a `rounded-t-[28px]` Bottom Sheet on mobile (`< 768px`).
   - **`<AstroTerm termKey="..." variant="inline" | "badge" | "icon" personalNote="..." />`**: Wraps inline text (pink dotted underline), candy badges/pills, or `(?)` header icons (`data-export-hide="true"` for clean PNG exports).
   - **`<RichAstroText text={...} />`**: Parses `[[termKey|ข้อความ]]` tokens emitted by both the deterministic `rule-engine.ts` and Gemini (`AiDeepReadingCard.tsx`) into interactive `<AstroTerm>` triggers.

---

## Two-Stage Story Layout & Social Sharing

- **Stage 1 — Focused Onboarding (`viewMode === 'onboarding'`)**: Centered `540px` sticker card over `.polka-canvas` with interactive `MascotStage`, 3-select Thai Date Picker (`พ.ศ. / ค.ศ.`), 2-select Time Picker + `"ไม่รู้เวลาเกิด"` reassuring mode, 77-province combobox with live sunrise (`อาทิตย์อุทัย`), and collapsible advanced settings.
- **Stage 2 — Story Reading Workspace (`viewMode === 'reading'`)**: Balanced `1180px` 12-column desktop layout (`lg:col-span-5` sticky Mascot + Daylight Natal Wheel/Grid rail, `lg:col-span-7` 5-tab story canvas) and fixed bottom 5-tab bar on mobile (`ดวงของฉัน`, `ทั้งปี`, `ทีละเดือน`, `ผังดาว`, `การ์ดแชร์`).
- **Share Card Studio & OpenGraph**: Live `9:16` Story Card studio (`ShareCardStudio.tsx`, `pixelRatio: 2.5` PNG export + Web Share API) and `1200×630` Daylight Pastel OpenGraph generator (`/api/og`).
