import "server-only";

import { selectAlternateDailyMiscrit, selectDailyMiscrit } from "@/lib/dailySelection";
import type { Miscrit } from "@/types/miscrit";

/** Curated puzzles stay server-only so their names never enter a browser bundle. */
const DAILY_OVERRIDES: Readonly<Record<string, string>> = {
  "2026-08-27": "Rudy",
};

export function getDailyAnswer(miscrits: Miscrit[], date: string): Miscrit {
  const overrideName = DAILY_OVERRIDES[date];
  if (overrideName) {
    const override = miscrits.find((miscrit) => miscrit.name === overrideName);
    if (override) return override;
  }
  return selectDailyMiscrit(miscrits, date);
}

/** Selects a second daily puzzle while guaranteeing it differs from Classic. */
export function getUnblurDailyAnswer(miscrits: Miscrit[], date: string): Miscrit {
  const classicAnswer = getDailyAnswer(miscrits, date);
  return selectAlternateDailyMiscrit(miscrits, date, classicAnswer.id);
}
