import { describe, expect, it } from "vitest";
import { selectAlternateDailyMiscrit, selectDailyMiscrit } from "./dailySelection";
import { getGameDate, getPuzzleNumber } from "./gameDate";
import { selectUnlimitedFromSeed } from "./unlimitedSelection";
import type { Miscrit } from "@/types/miscrit";

const stats: Miscrit["stats"] = { health: "Weak", speed: "Weak", elementalAttack: "Weak", elementalDefense: "Weak", physicalAttack: "Weak", physicalDefense: "Weak" };
const data: Miscrit[] = Array.from({ length: 8 }, (_, index) => ({ id: index + 1, familyId: index + 1, evolutionIndex: 0, name: `M${index}`, evolutionNames: [`M${index}`], elements: ["Fire"], rarity: "Common", locations: [], stats }));

describe("daily selection", () => {
  it("is deterministic for a date", () => {
    expect(selectDailyMiscrit(data, "2026-08-27")).toEqual(selectDailyMiscrit([...data].reverse(), "2026-08-27"));
  });
  it("returns the same answer on repeated selection", () => {
    const ids = Array.from({ length: 5 }, () => selectDailyMiscrit(data, "2026-08-27").id);
    expect(new Set(ids).size).toBe(1);
  });
  it("keeps the alternate daily mode distinct from Classic", () => {
    for (const date of ["2026-08-27", "2026-08-28", "2026-09-05", "2027-01-01"]) {
      const classic = selectDailyMiscrit(data, date);
      const alternate = selectAlternateDailyMiscrit(data, date, classic.id);
      expect(alternate.id).not.toBe(classic.id);
      expect(selectAlternateDailyMiscrit([...data].reverse(), date, classic.id)).toEqual(alternate);
    }
  });
  it("uses a UTC date boundary", () => {
    expect(getGameDate(new Date("2026-08-27T23:59:59Z"))).toBe("2026-08-27");
  });
  it("starts at challenge 1 and increments each UTC day", () => {
    expect(getPuzzleNumber("2026-08-27")).toBe(1);
    expect(getPuzzleNumber("2026-08-28")).toBe(2);
    expect(getPuzzleNumber("2026-09-05")).toBe(10);
  });
  it("keeps unlimited selections outside the excluded daily answers", () => {
    const excluded = new Set([1, 2]);
    const selected = selectUnlimitedFromSeed(data, "classic", "8c8bdf3e-e57c-4fa2-a754-673b8aec52d2", 0, excluded);
    expect(excluded.has(selected.id)).toBe(false);
    expect(selectUnlimitedFromSeed([...data].reverse(), "classic", "8c8bdf3e-e57c-4fa2-a754-673b8aec52d2", 0, excluded)).toEqual(selected);
  });
  it("never repeats on consecutive rounds and continues excluding daily answers", () => {
    const dailyIds = new Set([1, 2]);
    const series = "86de1930-e85c-4229-aec4-697fc149673b";
    const previous = selectUnlimitedFromSeed(data, "unblur", series, 3, dailyIds);
    const next = selectUnlimitedFromSeed(data, "unblur", series, 4, dailyIds);
    expect(next.id).not.toBe(previous.id);
    expect(dailyIds.has(next.id)).toBe(false);
  });
  it("walks a seeded shuffle instead of the JSON or ID order", () => {
    const series = "86de1930-e85c-4229-aec4-697fc149673b";
    const sequence = data.map((_, round) => selectUnlimitedFromSeed(data, "unblur", series, round, new Set()).id);
    expect(sequence).not.toEqual(data.map((miscrit) => miscrit.id));
    expect(new Set(sequence).size).toBe(data.length);
    expect(data.map((_, round) => selectUnlimitedFromSeed([...data].reverse(), "unblur", series, round, new Set()).id)).toEqual(sequence);
  });
});
