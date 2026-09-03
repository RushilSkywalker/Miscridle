import type { Miscrit } from "@/types/miscrit";

export function hashDate(date: string): number {
  let hash = 2166136261;
  for (let index = 0; index < date.length; index += 1) {
    hash ^= date.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function selectDailyMiscrit(miscrits: Miscrit[], date: string): Miscrit {
  if (!miscrits.length) throw new Error("Cannot select from an empty Miscrit list");
  const ordered = [...miscrits].sort((a, b) => a.id - b.id);
  return ordered[hashDate(date) % ordered.length];
}

export function selectAlternateDailyMiscrit(miscrits: Miscrit[], date: string, excludedId: number): Miscrit {
  const ordered = [...miscrits]
    .filter((miscrit) => miscrit.id !== excludedId)
    .sort((a, b) => a.id - b.id);
  if (!ordered.length) throw new Error("Cannot select an alternate Miscrit");
  return ordered[hashDate(`unblur:${date}`) % ordered.length];
}
