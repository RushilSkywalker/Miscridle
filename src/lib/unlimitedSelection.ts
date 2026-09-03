import { hashDate } from "./dailySelection";
import type { Miscrit } from "../types/miscrit";

export type UnlimitedMode = "classic" | "unblur";

export function selectUnlimitedFromSeed(
  miscrits: Miscrit[],
  mode: UnlimitedMode,
  series: string,
  round: number,
  excludedIds: ReadonlySet<number>,
): Miscrit {
  const candidates = [...miscrits]
    .filter((miscrit) => !excludedIds.has(miscrit.id))
    .sort((a, b) => a.id - b.id);
  if (!candidates.length) throw new Error("Cannot select an unlimited Miscrit");
  return candidates[(hashDate(`unlimited:${mode}:${series}`) + round) % candidates.length];
}
