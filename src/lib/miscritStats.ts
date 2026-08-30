import type { StatRating } from "@/types/miscrit";

export const STAT_LEVELS: Readonly<Record<StatRating, number>> = {
  Unknown: 0,
  Weak: 1,
  Moderate: 2,
  Strong: 3,
  Max: 4,
  Elite: 5,
};

export function getStatLevel(rating: StatRating): number {
  return STAT_LEVELS[rating];
}
