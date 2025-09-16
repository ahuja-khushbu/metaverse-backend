import {
  defaultZones,
  pointInZone,
  distanceM,
  zonesContaining,
  diffZones,
} from "../src/live/geofence.js";

describe("Geofence", () => {
  it("distanceM is ~111m per 0.001 lon at equator", () => {
    const d = distanceM({ lat: 0, lng: 0 }, { lat: 0, lng: 0.001 });
    expect(Math.round(d)).toBeGreaterThan(100);
    expect(Math.round(d)).toBeLessThan(120);
  });

  it("zonesContaining detects spawn & market logically", () => {
    const insideSpawn = zonesContaining({ lat: 0, lng: 0 });
    expect(insideSpawn.includes("spawn")).toBe(true);

    const nearMarket = zonesContaining({ lat: 0, lng: 0.001 });
    expect(nearMarket.includes("market")).toBe(true);
  });

  it("diffZones identifies enter/exit", () => {
    const prev = new Set(["spawn"]);
    const curr = new Set(["market"]);
    const { entered, exited } = diffZones(prev, curr);
    expect(entered).toContain("market");
    expect(exited).toContain("spawn");
  });

  it("pointInZone respects radius", () => {
    const z = defaultZones[0];
    const out = pointInZone({ lat: 0, lng: 0.003 }, z);
    expect(out).toBe(false);
  });
});
