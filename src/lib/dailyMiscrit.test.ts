import { describe, expect, it } from "vitest";
import { selectAlternateDailyMiscrit, selectDailyMiscrit } from "./dailySelection";
import { getGameDate, getPuzzleNumber } from "./gameDate";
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
});
