import { BirthInput } from '../astrology/types';

export interface SavedHoroscopeRecord {
  id: string;
  label: string;
  tag: 'ตัวเอง' | 'ครอบครัว' | 'เพื่อน' | 'ลูกค้า' | 'ทั่วไป';
  createdAt: string;
  input: BirthInput;
  ascendantSummary: string;
  sunSignSummary: string;
}

const STORAGE_KEY = 'horo_thai_saved_charts_v1';

export function loadSavedHoroscopes(): SavedHoroscopeRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHoroscopeRecord(
  record: Omit<SavedHoroscopeRecord, 'id' | 'createdAt'>
): SavedHoroscopeRecord[] {
  if (typeof window === 'undefined') return [];
  const current = loadSavedHoroscopes();
  const newItem: SavedHoroscopeRecord = {
    ...record,
    id: typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `chart_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
  };
  const next = [newItem, ...current];
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function deleteHoroscopeRecord(id: string): SavedHoroscopeRecord[] {
  if (typeof window === 'undefined') return [];
  const current = loadSavedHoroscopes();
  const next = current.filter((item) => item.id !== id);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function importHoroscopeRecordsJson(jsonText: string): SavedHoroscopeRecord[] {
  if (typeof window === 'undefined') return [];
  const parsed = JSON.parse(jsonText);
  if (!Array.isArray(parsed)) {
    throw new Error('ไฟล์สำรองข้อมูลไม่ถูกต้อง');
  }
  const validItems = parsed.filter(
    (item) => item && typeof item.id === 'string' && item.input && typeof item.input.birthDate === 'string'
  );
  const current = loadSavedHoroscopes();
  const existingIds = new Set(current.map((c) => c.id));
  const merged = [
    ...validItems.filter((i) => !existingIds.has(i.id)),
    ...current,
  ];
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  return merged;
}

