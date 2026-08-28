"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Miscrit } from "@/types/miscrit";
import { formatElements } from "@/lib/miscrits";
import { MiscritSprite } from "./MiscritSprite";

type Props = { miscrits: Miscrit[]; guessedIds: number[]; disabled?: boolean; onGuess: (miscrit: Miscrit) => void };

export function GuessInput({ miscrits, guessedIds, disabled = false, onGuess }: Props) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef(new Map<number, HTMLLIElement>());
  const listId = useId();
  const normalizedQuery = query.trim().toLowerCase();
  const matchingFamilyIds = [
    ...new Set(miscrits
      .filter((miscrit) => miscrit.evolutionNames.some((name) => name.toLowerCase().includes(normalizedQuery)))
      .map((miscrit) => miscrit.familyId)),
  ].slice(0, 3);
  const familyMatches = new Set(matchingFamilyIds);
  const available = miscrits
    .filter((miscrit) => familyMatches.has(miscrit.familyId) && !guessedIds.includes(miscrit.id))
    .sort((a, b) => matchingFamilyIds.indexOf(a.familyId) - matchingFamilyIds.indexOf(b.familyId) || a.evolutionIndex - b.evolutionIndex);
  const activeItemId = available[active]?.id;

  useEffect(() => {
    if (open && activeItemId !== undefined) {
      optionRefs.current.get(activeItemId)?.scrollIntoView({ block: "nearest" });
    }
  }, [activeItemId, open]);

  function choose(item: Miscrit) {
    if (disabled) return;
    onGuess(item);
    setQuery("");
    setOpen(false);
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  return (
    <div className="guess-input-wrap">
      <label htmlFor="miscrit-search" className="sr-only">Search for a Miscrit</label>
      <div className="search-shell">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m21 21-4.4-4.4m2.4-5.1A7.5 7.5 0 1 1 4 11.5a7.5 7.5 0 0 1 15 0Z" /></svg>
        <input
          ref={inputRef}
          id="miscrit-search"
          role="combobox"
          aria-expanded={open && available.length > 0}
          aria-controls={listId}
          aria-activedescendant={open && available[active] ? `${listId}-${available[active].id}` : undefined}
          autoComplete="off"
          disabled={disabled}
          value={query}
          placeholder="Search for a Miscrit..."
          onFocus={() => setOpen(true)}
          onChange={(event) => { setQuery(event.target.value); setActive(0); setOpen(true); }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") { event.preventDefault(); setOpen(true); setActive((value) => Math.min(value + 1, available.length - 1)); }
            if (event.key === "ArrowUp") { event.preventDefault(); setActive((value) => Math.max(value - 1, 0)); }
            if (event.key === "Enter" && open && available[active]) { event.preventDefault(); choose(available[active]); }
            if (event.key === "Escape") setOpen(false);
          }}
        />
      </div>
      {open && query.trim() && (
        <ul id={listId} role="listbox" className="suggestions">
          {available.length ? available.map((miscrit, index) => (
            <li
              id={`${listId}-${miscrit.id}`}
              key={miscrit.id}
              ref={(node) => {
                if (node) optionRefs.current.set(miscrit.id, node);
                else optionRefs.current.delete(miscrit.id);
              }}
              role="option"
              aria-selected={index === active}
              className={index === active ? "active" : ""}
              onMouseDown={(event) => { event.preventDefault(); choose(miscrit); }}
              onMouseEnter={() => setActive(index)}
            >
              <span className="suggestion-sprite"><MiscritSprite name={miscrit.name} /></span>
              <span><strong>{miscrit.name}</strong><small>Stage {miscrit.evolutionIndex + 1} of {miscrit.evolutionNames.length} · {formatElements(miscrit.elements)} · {miscrit.rarity}</small></span>
              <span aria-hidden="true">↵</span>
            </li>
          )) : <li className="empty-option">No unguessed Miscrits found</li>}
        </ul>
      )}
    </div>
  );
}
