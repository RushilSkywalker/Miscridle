import { describe, expect, it } from "vitest";
import { formatCountdown, getNextUtcMidnight } from "./countdown";

describe("daily countdown", () => {
  it("targets the next midnight UTC", () => {
    expect(new Date(getNextUtcMidnight(Date.parse("2026-08-28T18:30:00Z"))).toISOString()).toBe("2026-08-29T00:00:00.000Z");
  });

  it("formats the remaining time with tabular units", () => {
    expect(formatCountdown(5 * 3_600_000 + 29 * 60_000 + 12_000)).toBe("05:29:12");
    expect(formatCountdown(-1)).toBe("00:00:00");
  });
});
