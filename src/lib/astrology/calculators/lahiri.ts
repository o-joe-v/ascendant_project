import * as Astronomy from 'astronomy-engine';
import { PlanetId } from '../types';
import { normalizeDegrees } from '../analyzers/varga-and-rerk';

export interface RawEphemerisPoint {
  id: PlanetId;
  longitude: number;
  speedDegPerDay: number;
}

export interface EphemerisSnapshot {
  ayanamsaDeg: number;
  sunriseTimeStr: string;
  ascendantLon: number;
  planets: RawEphemerisPoint[];
}

const ICT_OFFSET_MS = 7 * 60 * 60 * 1000;

export function parseBangkokDateTimeToUtc(dateStr: string, timeStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = (timeStr || '12:00').split(':').map(Number);
  const utcMs = Date.UTC(y, m - 1, d, hh || 0, mm || 0, 0) - ICT_OFFSET_MS;
  return new Date(utcMs);
}

export function dateToJulianDay(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

/**
 * Lahiri (Chitrapaksha) Ayanamsa in degrees at a given UTC Date
 * Reference: Indian Astronomical Ephemeris (J2000.0 = 23° 51' 25.532")
 */
export function getLahiriAyanamsaDeg(date: Date): number {
  const jd = dateToJulianDay(date);
  const T = (jd - 2451545.0) / 36525.0;
  return 23.857092 + 1.3968878 * T + 0.0003086 * T * T;
}

export function computeLocalSunriseStr(
  dateStr: string,
  latitude: number,
  longitude: number
): string {
  try {
    const startUtc = parseBangkokDateTimeToUtc(dateStr, '00:00');
    const observer = new Astronomy.Observer(latitude, longitude, 0);
    const rise = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, startUtc, 1);
    if (rise) {
      const localDate = new Date(rise.date.getTime() + ICT_OFFSET_MS);
      const hh = String(localDate.getUTCHours()).padStart(2, '0');
      const mm = String(localDate.getUTCMinutes()).padStart(2, '0');
      return `${hh}:${mm}`;
    }
  } catch {
    // Fallback below
  }
  const lonAdjustMin = Math.round((105 - longitude) * 4);
  const totalMin = 360 + lonAdjustMin;
  const hh = String(Math.floor(totalMin / 60)).padStart(2, '0');
  const mm = String(((totalMin % 60) + 60) % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function getTropicalLongitudeAt(bodyId: PlanetId, date: Date): number {
  const astroTime = Astronomy.MakeTime(date);
  const jd = dateToJulianDay(date);
  const T = (jd - 2451545.0) / 36525.0;

  switch (bodyId) {
    case '1':
      return normalizeDegrees(Astronomy.SunPosition(astroTime).elon);
    case '2':
      return normalizeDegrees(Astronomy.EclipticGeoMoon(astroTime).lon);
    case '3':
      return normalizeDegrees(Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Mars, astroTime, true)).elon);
    case '4':
      return normalizeDegrees(Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Mercury, astroTime, true)).elon);
    case '5':
      return normalizeDegrees(Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Jupiter, astroTime, true)).elon);
    case '6':
      return normalizeDegrees(Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Venus, astroTime, true)).elon);
    case '7':
      return normalizeDegrees(Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Saturn, astroTime, true)).elon);
    case '0':
      return normalizeDegrees(Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Uranus, astroTime, true)).elon);
    case '8': {
      // Mean Ascending Lunar Node (Rahu)
      const omega = 125.04455501 - 1934.13626197 * T + 0.0020756 * T * T;
      return normalizeDegrees(omega);
    }
    case '9': {
      // South Node (Ketu in Lahiri/Sidereal system)
      const omega = 125.04455501 - 1934.13626197 * T + 0.0020756 * T * T;
      return normalizeDegrees(omega + 180);
    }
    default:
      return 0;
  }
}

/**
 * Lightweight single-planet Lahiri sidereal longitude (0..360°) at a UTC Date.
 * Avoids sunrise & ascendant overhead during multi-date transit scans.
 */
export function getLahiriLongitudeAt(bodyId: PlanetId, utcDate: Date): number {
  const ayanamsaDeg = getLahiriAyanamsaDeg(utcDate);
  return normalizeDegrees(getTropicalLongitudeAt(bodyId, utcDate) - ayanamsaDeg);
}

export function computeSphericalAscendantTropical(
  date: Date,
  latitudeDeg: number,
  longitudeDeg: number
): number {
  const astroTime = Astronomy.MakeTime(date);
  const gastHours = Astronomy.SiderealTime(astroTime);
  const lstDeg = normalizeDegrees(gastHours * 15 + longitudeDeg);
  const ramcRad = (lstDeg * Math.PI) / 180;

  const jd = dateToJulianDay(date);
  const T = (jd - 2451545.0) / 36525.0;
  const epsDeg = 23.4392911 - 0.0130042 * T;
  const epsRad = (epsDeg * Math.PI) / 180;
  const latRad = (Math.max(-65, Math.min(65, latitudeDeg)) * Math.PI) / 180;

  const y = Math.cos(ramcRad);
  const x = -(Math.sin(epsRad) * Math.tan(latRad) + Math.cos(epsRad) * Math.sin(ramcRad));
  const ascDeg = (Math.atan2(y, x) * 180) / Math.PI;
  return normalizeDegrees(ascDeg);
}

export function calculateLahiriEphemeris(
  dateStr: string,
  timeStr: string,
  latitude: number,
  longitude: number
): EphemerisSnapshot {
  const utcDate = parseBangkokDateTimeToUtc(dateStr, timeStr);
  const nextHourUtc = new Date(utcDate.getTime() + 3600 * 1000);
  const ayanamsaDeg = getLahiriAyanamsaDeg(utcDate);
  const nextAyanamsaDeg = getLahiriAyanamsaDeg(nextHourUtc);

  const planetOrder: PlanetId[] = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
  const planets: RawEphemerisPoint[] = planetOrder.map((id) => {
    const lonNow = normalizeDegrees(getTropicalLongitudeAt(id, utcDate) - ayanamsaDeg);
    const lonNext = normalizeDegrees(getTropicalLongitudeAt(id, nextHourUtc) - nextAyanamsaDeg);
    let diff = lonNext - lonNow;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    const speedDegPerDay = diff * 24;
    return { id, longitude: lonNow, speedDegPerDay };
  });

  const ascTropical = computeSphericalAscendantTropical(utcDate, latitude, longitude);
  const ascendantLon = normalizeDegrees(ascTropical - ayanamsaDeg);
  const sunriseTimeStr = computeLocalSunriseStr(dateStr, latitude, longitude);

  return {
    ayanamsaDeg,
    sunriseTimeStr,
    ascendantLon,
    planets,
  };
}
