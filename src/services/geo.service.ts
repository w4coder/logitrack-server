import type { GeoPoint, Item, LocationUpdate } from "../types";

const EARTH_RADIUS_KM = 6371;

export const haversineDistanceKm = (a: GeoPoint, b: GeoPoint): number => {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);

  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);

  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;

  return 2 * EARTH_RADIUS_KM * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
};

export const buildConvoyItinerary = (
  items: Item[],
  fallback: LocationUpdate[] = []
): LocationUpdate[] => {
  const merged = [...items.flatMap(i => i.locationHistory ?? []), ...fallback];

  return merged
    .filter(p => p.latitude && p.longitude)
    .sort((a, b) => Date.parse(a.date ?? "") - Date.parse(b.date ?? ""))
    .filter((p, i, arr) => {
      const key = `${p.latitude.toFixed(5)}|${p.longitude.toFixed(5)}`;
      return i === arr.findIndex(x =>
        `${x.latitude.toFixed(5)}|${x.longitude.toFixed(5)}` === key
      );
    });
};
