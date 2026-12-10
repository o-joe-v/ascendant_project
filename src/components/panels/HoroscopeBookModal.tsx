'use client';

import React, { useRef, useState } from 'react';
import { BirthInput, NatalChartResult, THAI_ZODIAC } from '@/lib/astrology';
import {
  deleteHoroscopeRecord,
  importHoroscopeRecordsJson,
  SavedHoroscopeRecord,
  saveHoroscopeRecord,
} from '@/lib/storage/horoscope-book';

interface HoroscopeBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentChart: NatalChartResult;
  records: SavedHoroscopeRecord[];
  onRecordsChange: (next: SavedHoroscopeRecord[]) => void;
  onSelectRecord: (input: BirthInput) => void;
}

const TAG_OPTIONS: SavedHoroscopeRecord['tag'][] = ['ตัวเอง', 'ครอบครัว', 'เพื่อน', 'ลูกค้า', 'ทั่วไป'];

function getTagCandyClasses(tag: SavedHoroscopeRecord['tag'], isSelected = false): string {
  switch (tag) {
    case 'ตัวเอง':
      return isSelected
        ? 'bg-[#ff8fb3] border-[#4a2c24] text-[#4a2c24] shadow-[inset_0_-2px_0_#e2668f]'
        : 'bg-[#ffe0ea] border-[#ff8fb3] text-[#4a2c24]';
    case 'ครอบครัว':
      return isSelected
        ? 'bg-[#9fe6cb] border-[#4a2c24] text-[#4a2c24] shadow-[inset_0_-2px_0_#5fc4a0]'
        : 'bg-[#dcf7ec] border-[#5fc4a0] text-[#4a2c24]';
    case 'เพื่อน':
      return isSelected
        ? 'bg-[#ffd65c] border-[#4a2c24] text-[#4a2c24] shadow-[inset_0_-2px_0_#e0a92a]'
        : 'bg-[#fff1c2] border-[#e0a92a] text-[#4a2c24]';
    case 'ลูกค้า':
      return isSelected
        ? 'bg-[#9cd4f7] border-[#4a2c24] text-[#4a2c24] shadow-[inset_0_-2px_0_#4f9fd6]'
        : 'bg-[#dff2ff] border-[#4f9fd6] text-[#4a2c24]';
    case 'ทั่วไป':
    default:
      return isSelected
        ? 'bg-[#e2b98c] border-[#4a2c24] text-[#4a2c24] shadow-[inset_0_-2px_0_#b98a5a]'
        : 'bg-[#f3ece4] border-[#d9c7b8] text-[#7a5548]';
  }
}

export function HoroscopeBookModal({
  isOpen,
  onClose,
  currentChart,
  records,
  onRecordsChange,
  onSelectRecord,
}: HoroscopeBookModalProps) {
  const [label, setLabel] = useState(currentChart.input.name || '');
  const [tag, setTag] = useState<SavedHoroscopeRecord['tag']>('ตัวเอง');
  const [search, setSearch] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleSaveCurrent = (e: React.FormEvent) => {
    e.preventDefault();
    const finalLabel =
      label.trim() ||
      currentChart.input.name?.trim() ||
      `ดวง ${currentChart.input.birthDate} (${currentChart.input.unknownTime ? 'ไม่ระบุเวลา' : currentChart.input.birthTime})`;
    const ascSummary = currentChart.input.unknownTime
      ? 'ไม่ระบุเวลาเกิด'
      : `ลัคนา${THAI_ZODIAC[currentChart.ascendant.rasi].nameTh}`;
    const sunSummary = `ราศี${THAI_ZODIAC[currentChart.sunSignRasi].nameTh}`;

    const next = saveHoroscopeRecord({
      label: finalLabel,
      tag,
      input: { ...currentChart.input, name: finalLabel },
      ascendantSummary: ascSummary,
      sunSignSummary: sunSummary,
    });
    onRecordsChange(next);
    setLabel('');
    setStatusMsg('บันทึกดวงลงสมุดเก็บดวงเรียบร้อยแล้ว ✨');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(records, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `horo-thai-book-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const merged = importHoroscopeRecordsJson(text);
      onRecordsChange(merged);
      setStatusMsg(`นำเข้าสมุดดวงสำเร็จ รวมทั้งหมด ${merged.length} รายการ ✨`);
    } catch {
      setStatusMsg('รูปแบบไฟล์ JSON ไม่ถูกต้อง ลองเช็กไฟล์อีกครั้งนะ');
    }
    e.target.value = '';
  };

  const filtered = records.filter(
    (r) =>
      r.label.toLowerCase().includes(search.toLowerCase()) ||
      r.tag.includes(search) ||
      r.ascendantSummary.includes(search)
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-[#4a2c24]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="สมุดเก็บดวงคนสำคัญ"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="horo-card max-w-2xl w-full max-h-[88vh] flex flex-col bg-[#fff8ee] shadow-[0_10px_0_rgba(74,44,36,0.22)]">
        {/* Butter Header Tab */}
        <header className="horo-card-tab tab-butter px-5 sm:px-6 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="text-[22px]" aria-hidden="true">
              📒
            </span>
            <div>
              <h2 className="font-extrabold text-[17px] sm:text-[18px] text-[#4a2c24] leading-tight">
                สมุดเก็บดวงคนสำคัญ
              </h2>
              <p className="text-[12px] font-bold text-[#7a5548]">
                เก็บไว้ในเครื่องของคุณอย่างปลอดภัย พร้อมสำรองไฟล์ได้ตลอดเวลา
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างสมุดเก็บดวง"
            className="w-9 h-9 rounded-full bg-[#fff8ee] hover:bg-white border-[2px] border-[#4a2c24] shadow-[0_2px_0_rgba(74,44,36,0.16)] text-[#4a2c24] font-extrabold text-[16px] flex items-center justify-center active:translate-y-0.5 transition-all shrink-0"
          >
            ✕
          </button>
        </header>

        <div className="p-5 sm:p-6 overflow-y-auto flex flex-col gap-5 bg-[#fff8ee]">
          {/* Save Current Chart Form */}
          <form
            onSubmit={handleSaveCurrent}
            className="rounded-[22px] bg-white border-[2px] border-[#4a2c24] shadow-[0_4px_0_#f1d9c4] p-4 sm:p-5 flex flex-col gap-3.5"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[14.5px] font-extrabold text-[#4a2c24]">
                ✨ บันทึกดวงที่กำลังเปิดดูอยู่ตอนนี้
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#fff1c2] border-[1.5px] border-[#4a2c24] text-[11.5px] font-extrabold text-[#4a2c24]">
                {currentChart.input.birthDate}
              </span>
            </div>

            {/* Candy Tag Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[12.5px] font-bold text-[#7a5548] mr-1">หมวดหมู่:</span>
              {TAG_OPTIONS.map((t) => {
                const active = tag === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTag(t)}
                    className={`px-3 py-1 rounded-full border-[2px] text-[12.5px] font-extrabold transition-transform active:translate-y-0.5 ${getTagCandyClasses(
                      t,
                      active
                    )}`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="ตั้งชื่อเจ้าของดวง เช่น ตัวฉัน, คุณแม่, นัท..."
                className="horo-in flex-1 text-[14px]"
              />
              <button
                type="submit"
                className="horo-btn-pink px-5 py-2.5 text-[14.5px] shrink-0"
              >
                บันทึกดวงนี้ 💖
              </button>
            </div>

            {statusMsg && (
              <div className="px-3.5 py-2 rounded-[14px] bg-[#dcf7ec] border-[1.8px] border-[#5fc4a0] text-[13px] font-extrabold text-[#4a2c24]">
                {statusMsg}
              </div>
            )}
          </form>

          {/* Search & Backup Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="🔍 ค้นหาชื่อ หมวดหมู่ หรือลัคนา..."
              className="horo-in flex-1 min-w-[200px] text-[14px] py-2"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportJson}
                disabled={records.length === 0}
                className="horo-pill text-[13px] px-3.5 disabled:opacity-45"
              >
                ⬇️ สำรองไฟล์
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="horo-pill text-[13px] px-3.5"
              >
                ⬆️ นำเข้าไฟล์
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>
          </div>

          {/* Saved List */}
          {filtered.length === 0 ? (
            <div className="py-10 px-4 rounded-[22px] bg-white/75 border-[2px] border-dashed border-[#f1d9c4] text-center text-[#7a5548] font-bold text-[14.5px]">
              ยังไม่มีรายชื่อดวงที่บันทึกไว้ ลองกดบันทึกดวงด้านบนได้เลยนะ 🌷
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filtered.map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-[20px] bg-white border-[2px] border-[#4a2c24] shadow-[0_4px_0_#f1d9c4] p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 hover:bg-[#fffdf8] transition-colors"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-[15.5px] text-[#4a2c24]">
                        {rec.label}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full border-[1.8px] text-[11.5px] font-extrabold ${getTagCandyClasses(
                          rec.tag,
                          false
                        )}`}
                      >
                        {rec.tag}
                      </span>
                    </div>
                    <span className="text-[12.5px] font-bold text-[#7a5548]">
                      {rec.input.birthDate} •{' '}
                      {rec.input.unknownTime ? 'ไม่ระบุเวลาเกิด' : `${rec.input.birthTime} น.`} •{' '}
                      {rec.ascendantSummary} • {rec.sunSignSummary}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectRecord(rec.input);
                        onClose();
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-[#ffd65c] hover:bg-[#ffe082] border-[2px] border-[#4a2c24] shadow-[inset_0_-2px_0_#e0a92a,0_2px_0_#f1d9c4] text-[13px] font-extrabold text-[#4a2c24] active:translate-y-0.5 transition-all"
                    >
                      เปิดดูดวง ✨
                    </button>
                    <button
                      type="button"
                      onClick={() => onRecordsChange(deleteHoroscopeRecord(rec.id))}
                      className="px-3 py-1.5 rounded-full bg-[#ffe0ea] hover:bg-[#ffccd9] border-[2px] border-[#4a2c24] text-[12.5px] font-extrabold text-[#a3214f] active:translate-y-0.5 transition-all"
                    >
                      ลบ
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
