import { z } from 'zod';
import { BirthInput } from '../astrology/types';

const CompactPayloadSchema = z.object({
  n: z.string().max(80).optional(),
  d: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  t: z.string().regex(/^\d{2}:\d{2}$/),
  u: z.boolean(),
  la: z.number().min(-90).max(90),
  lo: z.number().min(-180).max(180),
  ln: z.string().max(120),
  c6: z.boolean(),
  s: z.enum(['suriyayatra', 'lahiri']),
  td: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

function encodeBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 = typeof btoa === 'function'
    ? btoa(binary)
    : Buffer.from(str, 'utf-8').toString('base64');
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeBase64Url(token: string): string {
  const padded = token.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const base64 = padded + '='.repeat(padLen);

  if (typeof atob === 'function') {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }
  return Buffer.from(base64, 'base64').toString('utf-8');
}

export function encodeBirthInputToParam(input: BirthInput): string {
  const payload = {
    n: input.name || undefined,
    d: input.birthDate,
    t: input.birthTime,
    u: input.unknownTime,
    la: Number(input.latitude.toFixed(4)),
    lo: Number(input.longitude.toFixed(4)),
    ln: input.locationName,
    c6: input.dayCutAtSixAm,
    s: input.system,
    td: input.transitDate,
  };
  return encodeBase64Url(JSON.stringify(payload));
}

export function decodeBirthInputFromParam(token: string | null | undefined): BirthInput | null {
  if (!token) return null;
  try {
    const jsonStr = decodeBase64Url(token);
    const raw = JSON.parse(jsonStr);
    const parsed = CompactPayloadSchema.safeParse(raw);
    if (!parsed.success) return null;
    const v = parsed.data;
    return {
      name: v.n,
      birthDate: v.d,
      birthTime: v.t,
      unknownTime: v.u,
      latitude: v.la,
      longitude: v.lo,
      locationName: v.ln,
      dayCutAtSixAm: v.c6,
      system: v.s,
      transitDate: v.td,
    };
  } catch {
    return null;
  }
}

