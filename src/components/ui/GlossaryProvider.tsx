'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';

export interface GlossaryCardItem {
  key: string;
  termTh: string;
  categoryLabelTh: string;
  shortDefTh: string;
  analogyTh: string;
  tipTh?: string;
}

export interface GlossaryTriggerPayload {
  triggerId: string;
  triggerEl: HTMLElement;
  entry: GlossaryCardItem;
  personalNote?: string;
}

interface ActiveGlossaryState extends GlossaryTriggerPayload {
  pinned: boolean;
}

interface GlossaryContextValue {
  activeTriggerId: string | null;
  isPinned: boolean;
  scheduleHoverOpen: (payload: GlossaryTriggerPayload) => void;
  scheduleHoverClose: (triggerId?: string) => void;
  cancelCloseTimer: () => void;
  toggleTriggerClick: (payload: GlossaryTriggerPayload) => void;
  closeGlossary: () => void;
}

const GlossaryContext = createContext<GlossaryContextValue | null>(null);

export function useGlossary(): GlossaryContextValue | null {
  return useContext(GlossaryContext);
}

const DESKTOP_BREAKPOINT = 768;
const HOVER_OPEN_DELAY_MS = 140;
const HOVER_CLOSE_GRACE_MS = 150;
const VIEWPORT_MARGIN = 12;
const POPOVER_GAP = 10;

function cleanAnalogyText(raw: string): string {
  return raw.replace(/^เปรียบเหมือน\s*:?\s*/, '').trim();
}

export function GlossaryProvider({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [active, setActive] = useState<ActiveGlossaryState | null>(null);
  const [coords, setCoords] = useState<{ top: number; left: number }>({
    top: -9999,
    left: -9999,
  });

  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef<ActiveGlossaryState | null>(null);
  activeRef.current = active;

  const clearTimers = useCallback(() => {
    if (openTimerRef.current !== null) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const cancelCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const closeGlossary = useCallback(() => {
    clearTimers();
    setActive(null);
  }, [clearTimers]);

  const scheduleHoverOpen = useCallback(
    (payload: GlossaryTriggerPayload) => {
      if (typeof window === 'undefined' || window.innerWidth < DESKTOP_BREAKPOINT) {
        return;
      }
      cancelCloseTimer();
      if (openTimerRef.current !== null) {
        clearTimeout(openTimerRef.current);
      }
      // If another term is explicitly pinned by click, keep it until clicked/dismissed
      if (
        activeRef.current?.pinned &&
        activeRef.current.triggerId !== payload.triggerId
      ) {
        return;
      }
      if (activeRef.current?.triggerId === payload.triggerId) {
        return;
      }
      openTimerRef.current = setTimeout(() => {
        openTimerRef.current = null;
        setIsMobile(window.innerWidth < DESKTOP_BREAKPOINT);
        setActive({ ...payload, pinned: false });
      }, HOVER_OPEN_DELAY_MS);
    },
    [cancelCloseTimer],
  );

  const scheduleHoverClose = useCallback((triggerId?: string) => {
    if (openTimerRef.current !== null) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (typeof window === 'undefined' || window.innerWidth < DESKTOP_BREAKPOINT) {
      return;
    }
    const current = activeRef.current;
    if (!current || current.pinned) {
      return;
    }
    if (triggerId && current.triggerId !== triggerId) {
      return;
    }
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      setActive((prev) => (prev && !prev.pinned ? null : prev));
    }, HOVER_CLOSE_GRACE_MS);
  }, []);

  const toggleTriggerClick = useCallback(
    (payload: GlossaryTriggerPayload) => {
      clearTimers();
      const mobileNow =
        typeof window !== 'undefined' && window.innerWidth < DESKTOP_BREAKPOINT;
      setIsMobile(mobileNow);
      setActive((prev) => {
        if (prev && prev.triggerId === payload.triggerId && prev.pinned) {
          return null;
        }
        return { ...payload, pinned: true };
      });
    },
    [clearTimers],
  );

  useEffect(() => {
    setMounted(true);
    setIsMobile(window.innerWidth < DESKTOP_BREAKPOINT);
    return () => clearTimers();
  }, [clearTimers]);

  const updateDesktopPosition = useCallback(() => {
    const current = activeRef.current;
    if (!current || typeof window === 'undefined') return;

    const mobileNow = window.innerWidth < DESKTOP_BREAKPOINT;
    setIsMobile(mobileNow);
    if (mobileNow) return;

    if (!document.body.contains(current.triggerEl)) {
      closeGlossary();
      return;
    }

    const triggerRect = current.triggerEl.getBoundingClientRect();
    if (
      triggerRect.bottom < 0 ||
      triggerRect.top > window.innerHeight ||
      triggerRect.right < 0 ||
      triggerRect.left > window.innerWidth
    ) {
      closeGlossary();
      return;
    }

    const cardRect = popoverRef.current?.getBoundingClientRect();
    const cardW = cardRect?.width || 320;
    const cardH = cardRect?.height || 220;

    const rawLeft = triggerRect.left + triggerRect.width / 2 - cardW / 2;
    const maxLeft = Math.max(
      VIEWPORT_MARGIN,
      window.innerWidth - cardW - VIEWPORT_MARGIN,
    );
    const left = Math.min(Math.max(VIEWPORT_MARGIN, rawLeft), maxLeft);

    const spaceBelow = window.innerHeight - triggerRect.bottom - VIEWPORT_MARGIN;
    const spaceAbove = triggerRect.top - VIEWPORT_MARGIN;

    let top: number;
    if (spaceBelow >= cardH + POPOVER_GAP || spaceBelow >= spaceAbove) {
      top = Math.min(
        triggerRect.bottom + POPOVER_GAP,
        Math.max(VIEWPORT_MARGIN, window.innerHeight - cardH - VIEWPORT_MARGIN),
      );
    } else {
      top = Math.max(VIEWPORT_MARGIN, triggerRect.top - POPOVER_GAP - cardH);
    }

    setCoords({ top: Math.round(top), left: Math.round(left) });
  }, [closeGlossary]);

  useLayoutEffect(() => {
    if (!active || isMobile) return;
    updateDesktopPosition();
  }, [active, isMobile, updateDesktopPosition]);

  useEffect(() => {
    if (!active) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeGlossary();
      }
    };

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (window.innerWidth < DESKTOP_BREAKPOINT) return;
      const target = e.target as Node | null;
      if (!target) return;
      if (popoverRef.current?.contains(target)) return;
      if (active.triggerEl.contains(target)) return;
      closeGlossary();
    };

    const handleViewportChange = () => {
      updateDesktopPosition();
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, { passive: true });
    window.addEventListener('resize', handleViewportChange, { passive: true });
    window.addEventListener('scroll', handleViewportChange, {
      capture: true,
      passive: true,
    });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange, true);
    };
  }, [active, closeGlossary, updateDesktopPosition]);

  const contextValue = useMemo<GlossaryContextValue>(
    () => ({
      activeTriggerId: active?.triggerId ?? null,
      isPinned: active?.pinned ?? false,
      scheduleHoverOpen,
      scheduleHoverClose,
      cancelCloseTimer,
      toggleTriggerClick,
      closeGlossary,
    }),
    [
      active?.triggerId,
      active?.pinned,
      scheduleHoverOpen,
      scheduleHoverClose,
      cancelCloseTimer,
      toggleTriggerClick,
      closeGlossary,
    ],
  );

  const renderCardBody = (entry: GlossaryCardItem, personalNote?: string, mobile = false) => {
    const analogy = cleanAnalogyText(entry.analogyTh);
    return (
      <>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-[#ffd65c] border-[2px] border-[#4a2c24] px-2.5 py-0.5 text-[11px] font-extrabold text-[#4a2c24]">
            {entry.categoryLabelTh}
          </span>
          {!mobile && (
            <button
              type="button"
              onClick={closeGlossary}
              aria-label="ปิดคำอธิบาย"
              className="inline-flex items-center justify-center w-6 h-6 rounded-full text-[#7a5548] hover:text-[#4a2c24] hover:bg-[#ffe0ea] text-xs font-extrabold transition-colors"
            >
              ✕
            </button>
          )}
        </div>

        <h4
          className={`mt-2 font-extrabold text-[#4a2c24] leading-snug ${
            mobile ? 'text-[19px]' : 'text-[16px]'
          }`}
        >
          {entry.termTh}
        </h4>

        <p
          className={`mt-1.5 text-[#7a5548] font-medium leading-relaxed ${
            mobile ? 'text-[15px]' : 'text-[13.5px]'
          }`}
        >
          {entry.shortDefTh}
        </p>

        {analogy && (
          <div className="mt-2.5 rounded-[16px] bg-[#dcf7ec] border-[2px] border-[#4a2c24] px-3 py-2 text-[13px] leading-relaxed text-[#4a2c24]">
            <span className="font-extrabold">💡 เปรียบเหมือน: </span>
            <span>{analogy}</span>
          </div>
        )}

        {entry.tipTh && (
          <div className="mt-2 rounded-[14px] bg-[#fff1c2] border-[1.5px] border-dashed border-[#e0a92a] px-3 py-2 text-[12.5px] leading-relaxed text-[#4a2c24]">
            <span className="font-extrabold">✨ ทริคเล็กๆ: </span>
            <span>{entry.tipTh}</span>
          </div>
        )}

        {personalNote && (
          <div className="mt-2 rounded-[14px] bg-[#ffe0ea]/75 border-[1.5px] border-[#e2668f] px-3 py-2 text-[12.5px] font-bold leading-relaxed text-[#4a2c24]">
            <span>📌 {personalNote}</span>
          </div>
        )}
      </>
    );
  };

  return (
    <GlossaryContext.Provider value={contextValue}>
      {children}
      {mounted &&
        active &&
        createPortal(
          isMobile ? (
            <div
              data-export-hide="true"
              role="dialog"
              aria-modal="true"
              aria-label={active.entry.termTh}
              onClick={closeGlossary}
              className="fixed inset-0 z-50 bg-[#4a2c24]/45 flex items-end justify-center"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-lg bg-[#fff8ee] border-t-[3px] border-x-[2.5px] border-[#4a2c24] rounded-t-[28px] p-5 z-50 max-h-[85vh] overflow-y-auto"
              >
                <div className="w-11 h-1.5 rounded-full bg-[#f1d9c4] mx-auto mb-3.5" />
                {renderCardBody(active.entry, active.personalNote, true)}
                <button
                  type="button"
                  onClick={closeGlossary}
                  className="horo-btn-pink mt-4 w-full h-[50px] text-[16px] flex items-center justify-center cursor-pointer"
                >
                  เข้าใจแล้ว ✨
                </button>
              </div>
            </div>
          ) : (
            <div
              ref={popoverRef}
              data-export-hide="true"
              role="dialog"
              aria-label={active.entry.termTh}
              onMouseEnter={cancelCloseTimer}
              onMouseLeave={() => scheduleHoverClose()}
              style={{ top: `${coords.top}px`, left: `${coords.left}px` }}
              className="fixed z-50 w-[calc(100vw-24px)] max-w-[330px] bg-[#fff8ee] border-[2.5px] border-[#4a2c24] rounded-[24px] shadow-[0_6px_0_#f1d9c4] p-4"
            >
              {renderCardBody(active.entry, active.personalNote, false)}
            </div>
          ),
          document.body,
        )}
    </GlossaryContext.Provider>
  );
}
