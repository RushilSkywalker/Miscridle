export type StatRating = "Weak" | "Moderate" | "Strong" | "Elite" | "Max" | "Unknown";

export type MiscritStats = {
  health: StatRating;
  speed: StatRating;
  elementalAttack: StatRating;
  elementalDefense: StatRating;
  physicalAttack: StatRating;
  physicalDefense: StatRating;
};

export type Miscrit = {
  id: number;
  familyId: number;
  evolutionIndex: number;
  name: string;
  evolutionNames: string[];
  elements: string[];
  rarity: string;
  locations: string[];
  stats: MiscritStats;
};

export type Comparison = {
  name: boolean;
  sameFamily: boolean;
  element: "match" | "partial" | "miss";
  location: "match" | "partial" | "miss";
  rarity: boolean;
  evolution: boolean;
};

export type GuessResult = {
  guessId: number;
  comparison: Comparison;
};

export type PersistedGame = {
  date: string;
  results: GuessResult[];
  completed: boolean;
  revealedAnswer?: Miscrit;
};
