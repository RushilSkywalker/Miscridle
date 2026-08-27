import type { Comparison, Miscrit, PersistedGame } from "@/types/miscrit";

export const STORAGE_KEY = "miscridle:daily:v3";

export function compareGuess(guess: Miscrit, answer: Miscrit): Comparison {
  const sharedElement = guess.elements.some((element) => answer.elements.includes(element));
  const exactElements = guess.elements.length === answer.elements.length &&
    guess.elements.every((element) => answer.elements.includes(element));
  const sharedLocation = guess.locations.some((location) => answer.locations.includes(location));
  const exactLocations = guess.locations.length === answer.locations.length &&
    guess.locations.every((location) => answer.locations.includes(location));
  return {
    name: guess.id === answer.id,
    element: exactElements ? "match" : sharedElement ? "partial" : "miss",
    location: exactLocations ? "match" : sharedLocation ? "partial" : "miss",
    rarity: guess.rarity === answer.rarity,
    evolution: guess.evolutionIndex === answer.evolutionIndex,
  };
}

export function serializeGameState(state: PersistedGame): string {
  return JSON.stringify(state);
}

export function parseGameState(raw: string | null, date: string): PersistedGame | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<PersistedGame>;
    if (value.date !== date || !Array.isArray(value.results)) return null;
    if (typeof value.completed !== "boolean") return null;
    const results = value.results.filter((result) => isGuessResult(result));
    if (results.length !== value.results.length || new Set(results.map((result) => result.guessId)).size !== results.length) return null;
    if (value.completed && !isMiscrit(value.revealedAnswer)) return null;
    return {
      date,
      results,
      completed: value.completed,
      ...(value.completed ? { revealedAnswer: value.revealedAnswer } : {}),
    };
  } catch {
    return null;
  }
}

function isGuessResult(value: unknown): value is PersistedGame["results"][number] {
  if (!value || typeof value !== "object") return false;
  const result = value as Partial<PersistedGame["results"][number]>;
  const comparison = result.comparison;
  return Number.isInteger(result.guessId) && Boolean(comparison) &&
    typeof comparison?.name === "boolean" &&
    ["match", "partial", "miss"].includes(comparison.element) &&
    ["match", "partial", "miss"].includes(comparison.location) &&
    typeof comparison.rarity === "boolean" && typeof comparison.evolution === "boolean";
}

function isMiscrit(value: unknown): value is Miscrit {
  if (!value || typeof value !== "object") return false;
  const miscrit = value as Partial<Miscrit>;
  return Number.isInteger(miscrit.id) && typeof miscrit.name === "string" &&
    Array.isArray(miscrit.elements) && Array.isArray(miscrit.locations) &&
    typeof miscrit.rarity === "string" && Number.isInteger(miscrit.evolutionIndex) &&
    Boolean(miscrit.stats);
}

export function resultEmoji(comparison: Comparison): string {
  return [comparison.name ? "🟩" : "⬛", comparison.element === "match" ? "🟩" : comparison.element === "partial" ? "🟨" : "⬛", comparison.location === "match" ? "🟩" : comparison.location === "partial" ? "🟨" : "⬛", comparison.rarity ? "🟩" : "⬛", comparison.evolution ? "🟩" : "⬛"].join("");
}
