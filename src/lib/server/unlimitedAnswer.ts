import "server-only";

import { getDailyAnswer, getUnblurDailyAnswer } from "@/lib/server/dailyAnswer";
import { selectUnlimitedFromSeed } from "@/lib/unlimitedSelection";
import type { UnlimitedMode } from "@/lib/unlimitedSelection";
import type { Miscrit } from "@/types/miscrit";

export function getUnlimitedAnswer(
  miscrits: Miscrit[],
  date: string,
  mode: UnlimitedMode,
  series: string,
  round: number,
): Miscrit {
  const dailyIds = new Set([
    getDailyAnswer(miscrits, date).id,
    getUnblurDailyAnswer(miscrits, date).id,
  ]);
  return selectUnlimitedFromSeed(miscrits, mode, series, round, dailyIds);
}

export function isUnlimitedMode(value: unknown): value is UnlimitedMode {
  return value === "classic" || value === "unblur";
}

export function isUnlimitedSeries(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f-]{20,64}$/i.test(value);
}

export function isUnlimitedRound(value: unknown): value is number {
  return Number.isSafeInteger(value) && Number(value) >= 0;
}
