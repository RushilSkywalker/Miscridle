import type { Miscrit, StatRating } from "@/types/miscrit";

export const MISCRITS_SOURCE_URL = "https://worldofmiscrits.com/miscrits.json";

type UnknownRecord = Record<string, unknown>;
const ELEMENTS = ["Lightning", "Nature", "Water", "Earth", "Fire", "Wind"];
const STAT_RATINGS: StatRating[] = ["Weak", "Moderate", "Strong", "Elite", "Max"];

function normalizeStatRating(value: unknown): StatRating {
  return typeof value === "string" && STAT_RATINGS.includes(value as StatRating) ? value as StatRating : "Unknown";
}

export function parseElements(value: string): string[] {
  let remainder = value.trim();
  const elements: string[] = [];
  while (remainder) {
    const element = ELEMENTS.find((candidate) => remainder.startsWith(candidate));
    if (!element) return [];
    elements.push(element);
    remainder = remainder.slice(element.length);
  }
  return [...new Set(elements)];
}

export function formatElements(elements: string[]): string {
  return elements.join(" / ");
}

export function searchMiscrits(
  miscrits: Miscrit[],
  query: string,
  guessedIds: readonly number[],
  familyLimit = 3,
): Miscrit[] {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return [];

  const familyRanks = new Map<number, number>();
  for (const miscrit of miscrits) {
    const matchingNames = miscrit.evolutionNames
      .map((name) => name.toLowerCase())
      .filter((name) => name.includes(normalizedQuery));
    if (!matchingNames.length) continue;
    const rank = matchingNames.some((name) => name === normalizedQuery)
      ? 0
      : matchingNames.some((name) => name.startsWith(normalizedQuery))
        ? 1
        : 2;
    familyRanks.set(miscrit.familyId, Math.min(familyRanks.get(miscrit.familyId) ?? rank, rank));
  }

  const matchingFamilyIds = [...familyRanks]
    .sort((a, b) => a[1] - b[1])
    .slice(0, familyLimit)
    .map(([familyId]) => familyId);
  const guessed = new Set(guessedIds);

  return miscrits
    .filter((miscrit) => matchingFamilyIds.includes(miscrit.familyId) && !guessed.has(miscrit.id))
    .sort((a, b) => matchingFamilyIds.indexOf(a.familyId) - matchingFamilyIds.indexOf(b.familyId) || a.evolutionIndex - b.evolutionIndex);
}

export function normalizeMiscritFamily(value: unknown): Miscrit[] {
  if (!value || typeof value !== "object" || Array.isArray(value)) return [];
  const item = value as UnknownRecord;
  if (!Number.isInteger(item.id) || typeof item.element !== "string" || !item.element.trim()) return [];
  if (typeof item.rarity !== "string" || !item.rarity.trim()) return [];
  if (!Array.isArray(item.names) || typeof item.names[0] !== "string" || !item.names[0].trim()) return [];
  if (item.locations == null || typeof item.locations !== "object" || Array.isArray(item.locations)) return [];

  const elements = parseElements(item.element);
  if (!elements.length) return [];
  const evolutionNames = item.names
    .filter((name): name is string => typeof name === "string" && Boolean(name.trim()))
    .map((name) => name.trim());
  const locations = Object.keys(item.locations as UnknownRecord);
  const familyId = item.id as number;
  const rarity = item.rarity.trim();
  const stats = {
    health: normalizeStatRating(item.hp),
    speed: normalizeStatRating(item.spd),
    elementalAttack: normalizeStatRating(item.ea),
    elementalDefense: normalizeStatRating(item.ed),
    physicalAttack: normalizeStatRating(item.pa),
    physicalDefense: normalizeStatRating(item.pd),
  };
  return evolutionNames.map((name, evolutionIndex) => ({
    id: familyId * 10 + evolutionIndex,
    familyId,
    evolutionIndex,
    name,
    evolutionNames,
    elements,
    rarity,
    locations: locations.length ? locations : ["Shop Exclusive"],
    stats,
  }));
}

/** Normalizes the canonical first evolution for callers that need one family representative. */
export function normalizeMiscrit(value: unknown): Miscrit | null {
  return normalizeMiscritFamily(value)[0] ?? null;
}

export function normalizeMiscrits(value: unknown): Miscrit[] {
  if (!Array.isArray(value)) throw new Error("Miscrit source did not return an array");
  const seen = new Set<number>();
  return value.flatMap((item) => {
    const family = normalizeMiscritFamily(item);
    if (!family.length || seen.has(family[0].familyId)) return [];
    seen.add(family[0].familyId);
    return family;
  });
}
