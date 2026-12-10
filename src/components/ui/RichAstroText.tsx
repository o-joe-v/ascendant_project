'use client';

import React from 'react';
import { findGlossaryEntry } from '@/lib/astrology/constants/glossary';
import { AstroTerm } from './AstroTerm';

const ASTRO_TOKEN_REGEX = /\[\[([^|\]]+?)(?:\|([^\]]+?))?\]\]/g;

export function RichAstroText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  if (!text) {
    return className ? <span className={className} /> : null;
  }

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  ASTRO_TOKEN_REGEX.lastIndex = 0;
  while ((match = ASTRO_TOKEN_REGEX.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const rawKey = match[1].trim();
    const rawLabel = match[2] !== undefined ? match[2] : rawKey;
    const entry = findGlossaryEntry(rawKey);

    if (entry) {
      nodes.push(
        <AstroTerm
          key={`${entry.key}-${match.index}`}
          termKey={entry.key}
          variant="inline"
        >
          {match[2] !== undefined ? rawLabel : entry.termTh}
        </AstroTerm>,
      );
    } else {
      nodes.push(rawLabel);
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  if (className) {
    return <span className={className}>{nodes}</span>;
  }

  return <>{nodes}</>;
}
