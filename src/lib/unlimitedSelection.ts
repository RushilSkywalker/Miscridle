import { hashDate } from "./dailySelection";
import type { Miscrit } from "../types/miscrit";

export type UnlimitedMode = "classic" | "unblur";

function shuffleCandidates(candidates: Miscrit[], seed: number): Miscrit[] {
  const shuffled = [...candidates];
  let state = seed;
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    const random = ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
    const swapIndex = Math.floor(random * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

export function selectUnlimitedFromSeed(
  miscrits: Miscrit[],
  mode: UnlimitedMode,
  series: string,
  round: number,
  excludedIds: ReadonlySet<number>,
): Miscrit {
  const candidates = miscrits
    .filter((miscrit) => !excludedIds.has(miscrit.id))
    .sort((a, b) => a.id - b.id);
  if (!candidates.length) throw new Error("Cannot select an unlimited Miscrit");
  const shuffled = shuffleCandidates(candidates, hashDate(`unlimited:${mode}:${series}`));
  return shuffled[round % shuffled.length];
}
