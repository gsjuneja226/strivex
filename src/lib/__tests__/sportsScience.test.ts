import { describe, it, expect } from "vitest";
import {
  calculateKarvonenZones,
  calculateUsNavyBodyFat,
  calculateNhsBmi,
  calculateOneRepMax,
} from "../sportsScience";

describe("Sports Science Lab formulas", () => {
  it("computes Karvonen HR zones from Tanaka HRmax", () => {
    const res = calculateKarvonenZones(30, 60);
    expect(res.maxHr).toBe(187); // 208 - 21
    expect(res.reserveHr).toBe(127);
    expect(res.zones).toHaveLength(5);
    expect(res.zones[1].zone).toBe(2);
    expect(res.zones[1].minBpm).toBe(136);
  });

  it("computes US Navy Body Fat % for male and female", () => {
    const male = calculateUsNavyBodyFat({
      sex: "male",
      heightCm: 180,
      neckCm: 38,
      waistCm: 82,
    });
    expect(male.bodyFatPct).toBeGreaterThan(8);
    expect(male.bodyFatPct).toBeLessThan(20);

    const female = calculateUsNavyBodyFat({
      sex: "female",
      heightCm: 165,
      neckCm: 32,
      waistCm: 70,
      hipCm: 95,
    });
    expect(female.bodyFatPct).toBeGreaterThan(15);
    expect(female.bodyFatPct).toBeLessThan(30);
  });

  it("applies NHS 23.0 kg/m2 risk threshold for adjusted ancestry", () => {
    const adjusted = calculateNhsBmi({
      weightKg: 74,
      heightCm: 175,
      ancestry: "south_asian",
    });
    expect(adjusted.bmi).toBe(24.2);
    expect(adjusted.overweightThreshold).toBe(23.0);
    expect(adjusted.status).toBe("Increased Risk (Overweight)");

    const general = calculateNhsBmi({
      weightKg: 74,
      heightCm: 175,
      ancestry: "general",
    });
    expect(general.overweightThreshold).toBe(25.0);
    expect(general.status).toBe("Healthy Range");
  });

  it("computes Brzycki & Epley 1RM and 60%-95% load matrix", () => {
    const res = calculateOneRepMax(100, 5);
    expect(res.epley).toBe(117);
    expect(res.brzycki).toBe(113);
    expect(res.loadTable[0].pct).toBe(95);
    expect(res.loadTable[res.loadTable.length - 1].pct).toBe(60);
  });
});
