import { describe, it, expect, beforeEach } from "vitest";
import { recordPersonalRecord, recordCompletedModule, loadHistory } from "../storage";

describe("Strivexis storage & PR engine", () => {
  beforeEach(() => {
    const store: Record<string, string> = {};
    (globalThis as unknown as { window: unknown }).window = globalThis;
    (globalThis as unknown as { localStorage: Storage }).localStorage = {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => {
        store[k] = v;
      },
      removeItem: (k: string) => {
        delete store[k];
      },
      clear: () => {
        for (const k of Object.keys(store)) delete store[k];
      },
      key: (i: number) => Object.keys(store)[i] ?? null,
      get length() {
        return Object.keys(store).length;
      },
    };
  });

  it("detects new personal records using Epley e1RM", () => {
    const first = recordPersonalRecord("che_1", 60, 10);
    expect(first.isNewPr).toBe(true);
    expect(first.e1rm).toBe(80); // 60 * (1 + 10/30) = 80

    const lower = recordPersonalRecord("che_1", 50, 10);
    expect(lower.isNewPr).toBe(false);
    expect(lower.previousBest).toBe(80);

    const higher = recordPersonalRecord("che_1", 70, 10);
    expect(higher.isNewPr).toBe(true);
    expect(higher.e1rm).toBe(93);
  });

  it("records completed module and daily activity minutes", () => {
    recordCompletedModule("chest-bodyweight-sculpt", "Chest Sculpt Protocol", 20, 220);
    const history = loadHistory();
    expect(history.completedSlugs).toContain("chest-bodyweight-sculpt");
    expect(history.totalMinutes).toBe(20);
    expect(history.totalCalories).toBe(220);
    const todayKey = new Date().toISOString().slice(0, 10);
    expect(history.dailyActivity?.[todayKey]).toBe(20);
  });
});
