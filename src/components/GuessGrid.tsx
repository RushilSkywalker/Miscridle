import type { GuessResult, Miscrit } from "@/types/miscrit";
import { formatElements } from "@/lib/miscrits";
import { MiscritSprite } from "./MiscritSprite";

const columns = ["Miscrit", "Type", "Location", "Rarity", "Evolution"];

export function GuessGrid({ guesses, results, nameOnly = false }: { guesses: Miscrit[]; results: GuessResult[]; nameOnly?: boolean }) {
  if (!guesses.length) return (
    <div className="empty-grid">
      <span aria-hidden="true">✧</span>
      <p>Your clues will gather here.</p>
      <small>Make a guess to begin the hunt.</small>
    </div>
  );

  return (
    <section className={`guess-grid ${nameOnly ? "name-only-grid" : ""}`} aria-label="Previous guesses">
      <div className="grid-head" aria-hidden="true">{(nameOnly ? columns.slice(0, 1) : columns).map((column) => <span key={column}>{column}</span>)}</div>
      <div className="rows">
        {guesses.map((guess) => {
          const result = results.find((candidate) => candidate.guessId === guess.id)?.comparison;
          if (!result) return null;
          const allCells = [
            { label: "Miscrit", value: guess.name, state: result.name ? "match" : result.sameFamily ? "partial" : "miss" },
            { label: "Type", value: formatElements(guess.elements), state: result.element },
            { label: "Location", value: guess.locations.length ? guess.locations.join(", ") : "Unknown", state: result.location },
            { label: "Rarity", value: guess.rarity, state: result.rarity ? "match" : "miss" },
            { label: "Evolution", value: `Stage ${guess.evolutionIndex + 1}`, state: result.evolution ? "match" : "miss" },
          ];
          const cells = nameOnly ? allCells.slice(0, 1) : allCells;
          return (
            <div className={`guess-row ${result.name ? "winning-row" : ""}`} key={guess.id}>
              {cells.map((cell, cellIndex) => (
                <div
                  className={`guess-cell ${cell.state} ${cell.label === "Miscrit" ? "miscrit-cell" : ""}`}
                  key={cell.label}
                  style={{ animationDelay: `${cellIndex * 375}ms` }}
                >
                  <span className="mobile-label">{cell.label}</span>
                  {cell.label === "Miscrit" ? <span className={`miscrit-content ${guess.name.length > 17 ? "name-very-long" : guess.name.length > 11 ? "name-long" : ""}`}><MiscritSprite name={guess.name} /><span className="cell-value">{cell.value}</span></span> : <span className="cell-value">{cell.value}</span>}
                  {cell.state !== "miss" && <span className="status-icon" aria-hidden="true">{cell.state === "match" ? "✓" : "≈"}</span>}
                  <span className="sr-only">{cell.state === "match" ? "Exact match" : cell.state === "partial" ? `Partial match: ${cell.label === "Miscrit" ? "this Miscrit is from the same evolution family" : cell.label === "Type" ? "one type is shared" : "at least one location is shared"}` : "Does not match"}</span>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}
