'use client';

import React, { useId, useRef } from 'react';
import { findGlossaryEntry } from '@/lib/astrology/constants/glossary';
import { useGlossary } from './GlossaryProvider';

export interface AstroTermProps {
  termKey: string;
  children?: React.ReactNode;
  personalNote?: string;
  variant?: 'inline' | 'badge' | 'icon';
  className?: string;
  hideOnExport?: boolean;
}

export function AstroTerm({
  termKey,
  children,
  personalNote,
  variant = 'inline',
  className,
  hideOnExport,
}: AstroTermProps) {
  const triggerId = useId();
  const triggerRef = useRef<HTMLSpanElement | HTMLButtonElement | null>(null);
  const glossary = useGlossary();
  const entry = findGlossaryEntry(termKey);

  if (!entry) {
    if (variant === 'icon') {
      return null;
    }
    return <span className={className}>{children ?? termKey}</span>;
  }

  const isOpen = glossary?.activeTriggerId === triggerId;
  const shouldHideOnExport = hideOnExport ?? variant === 'icon';

  const getPayload = (el: HTMLElement) => ({
    triggerId,
    triggerEl: el,
    entry,
    personalNote,
  });

  const handleMouseEnter = (e: React.MouseEvent<HTMLElement>) => {
    glossary?.scheduleHoverOpen(getPayload(e.currentTarget));
  };

  const handleMouseLeave = () => {
    glossary?.scheduleHoverClose(triggerId);
  };

  const handleClick = (e: React.MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    if (variant === 'icon') {
      e.preventDefault();
    }
    glossary?.toggleTriggerClick(getPayload(e.currentTarget));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      glossary?.toggleTriggerClick(getPayload(e.currentTarget));
    }
  };

  if (variant === 'icon') {
    return (
      <button
        ref={triggerRef as React.RefObject<HTMLButtonElement>}
        type="button"
        aria-label={`คำอธิบาย: ${entry.termTh}`}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        data-export-hide={shouldHideOnExport ? 'true' : undefined}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className={`inline-flex items-center justify-center w-[20px] h-[20px] rounded-full bg-[#fff1c2] border-[1.5px] border-[#4a2c24] text-[#4a2c24] text-[11px] font-extrabold leading-none cursor-help select-none shrink-0 align-middle hover:bg-[#ffd65c] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4f9fd6] ${
          className ?? ''
        }`}
      >
        {children ?? '?'}
      </button>
    );
  }

  if (variant === 'badge') {
    return (
      <span
        ref={triggerRef as React.RefObject<HTMLSpanElement>}
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        data-export-hide={shouldHideOnExport ? 'true' : undefined}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className={`inline-flex items-center cursor-help rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4f9fd6] ${
          className ?? ''
        }`}
      >
        {children ?? entry.termTh}
      </span>
    );
  }

  return (
    <span
      ref={triggerRef as React.RefObject<HTMLSpanElement>}
      role="button"
      tabIndex={0}
      aria-expanded={isOpen}
      aria-haspopup="dialog"
      data-export-hide={shouldHideOnExport ? 'true' : undefined}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={`border-b-2 border-dotted border-[#e2668f] hover:bg-[#ffe0ea]/70 rounded px-0.5 cursor-help font-bold text-[#4a2c24] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4f9fd6] ${
        className ?? ''
      }`}
    >
      {children ?? entry.termTh}
    </span>
  );
}
