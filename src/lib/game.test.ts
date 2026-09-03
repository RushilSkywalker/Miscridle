import { describe, expect, it } from "vitest";
import { compareGuess, parseGameState } from "./game";
import { getResultShareText, getUnlimitedResultShareText } from "./share";
import type { Miscrit } from "@/types/miscrit";

const stats: Miscrit["stats"] = { health: "Weak", speed: "Weak", elementalAttack: "Weak", elementalDefense: "Weak", physicalAttack: "Weak", physicalDefense: "Weak" };
const answer: Miscrit = { id: 10, familyId: 1, evolutionIndex: 0, name: "Flue", evolutionNames: ["Flue"], elements: ["Fire"], rarity: "Common", locations: ["Forest", "Cave"], stats };

describe("comparison", () => {
  it("matches element, rarity, and an overlapping location", () => {
    const result = compareGuess({ id: 20, familyId: 2, evolutionIndex: 0, name: "Other", evolutionNames: ["Other"], elements: ["Fire"], rarity: "Common", locations: ["Cave"], stats }, answer);
    expect(result).toEqual({ name: false, sameFamily: false, element: "match", location: "partial", rarity: true, evolution: true });
  });
  it("rejects non-overlapping locations and different categorical values", () => {
    const result = compareGuess({ id: 20, familyId: 2, evolutionIndex: 0, name: "Other", evolutionNames: ["Other"], elements: ["Water"], rarity: "Rare", locations: ["Beach"], stats }, answer);
    expect(result.element).toBe("miss"); expect(result.rarity).toBe(false); expect(result.location).toBe("miss");
  });
  it("returns a partial type match when only one type overlaps", () => {
    const result = compareGuess({ id: 20, familyId: 2, evolutionIndex: 0, name: "Dual", evolutionNames: ["Dual"], elements: ["Fire", "Wind"], rarity: "Rare", locations: [], stats }, answer);
    expect(result.element).toBe("partial");
  });
  it("returns an exact location match when both location sets are identical", () => {
    const result = compareGuess({ id: 20, familyId: 2, evolutionIndex: 0, name: "Other", evolutionNames: ["Other"], elements: ["Water"], rarity: "Rare", locations: ["Cave", "Forest"], stats }, answer);
    expect(result.location).toBe("match");
  });
  it("returns a partial location match when only some locations overlap", () => {
    const result = compareGuess({ id: 20, familyId: 2, evolutionIndex: 0, name: "Other", evolutionNames: ["Other"], elements: ["Water"], rarity: "Rare", locations: ["Cave", "Beach"], stats }, answer);
    expect(result.location).toBe("partial");
  });
  it("compares evolution stages independently", () => {
    const result = compareGuess({ id: 21, familyId: 2, evolutionIndex: 1, name: "Stage two", evolutionNames: ["Stage one", "Stage two"], elements: ["Fire"], rarity: "Common", locations: ["Forest", "Cave"], stats }, answer);
    expect(result.evolution).toBe(false);
  });
  it("marks another evolution from the answer's family as a partial name match", () => {
    const result = compareGuess({ id: 11, familyId: 1, evolutionIndex: 1, name: "Chimnay", evolutionNames: ["Flue", "Chimnay"], elements: ["Fire"], rarity: "Common", locations: ["Forest", "Cave"], stats }, answer);
    expect(result.name).toBe(false);
    expect(result.sameFamily).toBe(true);
  });
});

describe("persistence", () => {
  it("invalidates progress when the date changes", () => {
    expect(parseGameState('{"date":"2026-08-26","results":[],"completed":false}', "2026-08-27")).toBeNull();
  });
  it("keeps an unfinished game free of revealed answer data", () => {
    const raw = JSON.stringify({
      date: "2026-08-27",
      results: [{ guessId: 20, comparison: { name: false, element: "miss", location: "partial", rarity: false, evolution: true } }],
      completed: false,
      revealedAnswer: answer,
    });
    expect(parseGameState(raw, "2026-08-27")).toEqual({
      date: "2026-08-27",
      results: [{ guessId: 20, comparison: { name: false, sameFamily: false, element: "miss", location: "partial", rarity: false, evolution: true } }],
      completed: false,
    });
  });
});

describe("result sharing", () => {
  it("formats the guess count and site link on separate lines", () => {
    expect(getResultShareText(3, 4)).toBe("Miscridle #3\n\nGuesses: 4\n\nhttps://miscridle.xyz");
  });
  it("labels unlimited results without a daily challenge number", () => {
    expect(getUnlimitedResultShareText(7)).toBe("Miscridle Unlimited\n\nGuesses: 7\n\nhttps://miscridle.xyz");
  });
});
