import { describe, expect, it } from "vitest";
import { normalizeMiscrit, normalizeMiscritFamily, normalizeMiscrits, parseElements, searchMiscrits } from "./miscrits";

const unknownStats = { health: "Unknown", speed: "Unknown", elementalAttack: "Unknown", elementalDefense: "Unknown", physicalAttack: "Unknown", physicalDefense: "Unknown" } as const;

describe("Miscrit normalization", () => {
  it("uses the first evolution and extracts one location", () => {
    expect(normalizeMiscrit({ id: 1, element: "Fire", names: ["Flue", "Chimnay"], rarity: "Common", locations: { Forest: { 1: [] } } })).toEqual({ id: 10, familyId: 1, evolutionIndex: 0, name: "Flue", evolutionNames: ["Flue", "Chimnay"], elements: ["Fire"], rarity: "Common", locations: ["Forest"], stats: unknownStats });
  });
  it("normalizes every evolution as a separate playable Miscrit", () => {
    const family = normalizeMiscritFamily({ id: 1, element: "Fire", names: ["Flue", "Chimnay", "Firebrawl", "Afterburn"], rarity: "Common", locations: { Forest: {} } });
    expect(family.map(({ id, name, evolutionIndex }) => ({ id, name, evolutionIndex }))).toEqual([
      { id: 10, name: "Flue", evolutionIndex: 0 },
      { id: 11, name: "Chimnay", evolutionIndex: 1 },
      { id: 12, name: "Firebrawl", evolutionIndex: 2 },
      { id: 13, name: "Afterburn", evolutionIndex: 3 },
    ]);
  });
  it("splits concatenated dual types", () => {
    expect(parseElements("FireWind")).toEqual(["Fire", "Wind"]);
    expect(parseElements("NatureLightning")).toEqual(["Nature", "Lightning"]);
  });
  it("normalizes all six stat ratings", () => {
    const miscrit = normalizeMiscrit({ id: 5, element: "Earth", names: ["Rated"], rarity: "Rare", locations: {}, hp: "Strong", spd: "Moderate", ea: "Weak", ed: "Elite", pa: "Max", pd: "Strong" });
    expect(miscrit?.stats).toEqual({ health: "Strong", speed: "Moderate", elementalAttack: "Weak", elementalDefense: "Elite", physicalAttack: "Max", physicalDefense: "Strong" });
  });
  it("extracts multiple locations", () => {
    expect(normalizeMiscrit({ id: 2, element: "Water", names: ["Squibee"], rarity: "Rare", locations: { Beach: {}, Volcano: {} } })?.locations).toEqual(["Beach", "Volcano"]);
  });
  it("marks an empty location list as Shop Exclusive", () => {
    expect(normalizeMiscrit({ id: 4, element: "Wind", names: ["Exclusive"], rarity: "Epic", locations: {} })?.locations).toEqual(["Shop Exclusive"]);
  });
  it("drops invalid entries without dropping valid ones", () => {
    expect(normalizeMiscrits([{ id: "bad" }, { id: 3, element: "Nature", names: ["Bloom"], rarity: "Common", locations: {} }])).toHaveLength(1);
  });
  it("prioritizes an exact evolution name over earlier partial family matches", () => {
    const families = [
      { id: 1, element: "Water", names: ["Hydroseal", "Streamlion"], rarity: "Common", locations: {} },
      { id: 2, element: "Water", names: ["Orcatide", "Hydroslam"], rarity: "Common", locations: {} },
      { id: 3, element: "Water", names: ["Dark Hydroseal", "Dark Streamlion"], rarity: "Rare", locations: {} },
      { id: 4, element: "Water", names: ["Aquarion", "Hydronex"], rarity: "Rare", locations: {} },
      { id: 5, element: "Water", names: ["Hydro", "Rayne"], rarity: "Epic", locations: {} },
    ];
    const results = searchMiscrits(normalizeMiscrits(families), "hydro", []);
    expect(results.slice(0, 2).map((miscrit) => miscrit.name)).toEqual(["Hydro", "Rayne"]);
  });
});
