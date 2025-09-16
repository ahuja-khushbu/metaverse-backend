// Simple circular geofencing utilities
export type LatLng = { lat: number; lng: number };
export type CircleZone = { key: string; center: LatLng; radiusM: number };

// Haversine distance in meters
export function distanceM(a: LatLng, b: LatLng) {
  const toRad = (x: number) => (x * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return R * c;
}

export const defaultZones: CircleZone[] = [
  { key: "spawn", center: { lat: 0, lng: 0 }, radiusM: 120 },
  { key: "market", center: { lat: 0, lng: 0.001 }, radiusM: 80 }, // ~111m east
];

export function pointInZone(p: LatLng, z: CircleZone) {
  return distanceM(p, z.center) <= z.radiusM;
}

export function zonesContaining(p: LatLng, zones = defaultZones) {
  return zones.filter((z) => pointInZone(p, z)).map((z) => z.key);
}

export function diffZones(prev: Set<string>, curr: Set<string>) {
  const entered: string[] = [];
  const exited: string[] = [];
  for (const z of curr) if (!prev.has(z)) entered.push(z);
  for (const z of prev) if (!curr.has(z)) exited.push(z);
  return { entered, exited };
}
