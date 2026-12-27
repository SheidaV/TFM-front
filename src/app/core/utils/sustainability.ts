export interface Point {
  lat: number | null | undefined;
  lon: number | null | undefined;
}

export type TravelMode = 'walk' | 'bike' | 'public' | 'far';

export const travelModeLabels: Record<TravelMode, string> = {
  walk: 'a pie',
  bike: 'en bici o transporte público',
  public: 'en transporte público',
  far: 'en tren, autobús o coche compartido',
};

// ~20 min walking, ~20 min cycling, urban public transport range
const limits: [TravelMode, number][] = [
  ['walk', 1.5],
  ['bike', 5],
  ['public', 25],
];

function located(point: Point): point is { lat: number; lon: number } {
  return Number.isFinite(point.lat) && Number.isFinite(point.lon);
}

export function distanceKm(from: Point, to: Point): number | null {
  if (!located(from) || !located(to)) {
    return null;
  }
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = radians(to.lat - from.lat);
  const dLon = radians(to.lon - from.lon);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(from.lat)) * Math.cos(radians(to.lat)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function travelMode(km: number): TravelMode {
  return limits.find(([, limit]) => km <= limit)?.[0] ?? 'far';
}

export function formatKm(km: number): string {
  return km < 1
    ? `${Math.round(km * 1000)} m`
    : `${km.toLocaleString('es-ES', { maximumFractionDigits: 1 })} km`;
}
