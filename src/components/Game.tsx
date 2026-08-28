"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getGameDate, getPuzzleNumber } from "@/lib/gameDate";
import { parseGameState, serializeGameState, STORAGE_KEY } from "@/lib/game";
import type { GuessResult, Miscrit } from "@/types/miscrit";
import { GuessInput } from "./GuessInput";
import { GuessGrid } from "./GuessGrid";
import { HowToPlay } from "./HowToPlay";
import { ShareResult } from "./ShareResult";
import { MiscritReveal } from "./MiscritReveal";
import { DailyCountdown } from "./DailyCountdown";

export function Game() {
  const [miscrits, setMiscrits] = useState<Miscrit[]>([]);
  const [results, setResults] = useState<GuessResult[]>([]);
  const [revealedAnswer, setRevealedAnswer] = useState<Miscrit | null>(null);
  const [completed, setCompleted] = useState(false);
  const [checking, setChecking] = useState(false);
  const [guessError, setGuessError] = useState<string | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const date = getGameDate();
  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const response = await fetch("/api/miscrits", { cache: "no-store" });
      if (!response.ok) throw new Error();
      const data = await response.json() as Miscrit[];
      if (!Array.isArray(data) || !data.length) throw new Error();
      setMiscrits(data);
      const saved = parseGameState(localStorage.getItem(STORAGE_KEY), date);
      if (saved) {
        setResults(saved.results.filter((result) => data.some((item) => item.id === result.guessId)));
        setCompleted(saved.completed);
        setRevealedAnswer(saved.revealedAnswer ?? null);
      } else {
        localStorage.removeItem(STORAGE_KEY);
        setResults([]);
        setCompleted(false);
        setRevealedAnswer(null);
      }
      setGuessError(null);
      setStatus("ready");
    } catch { setStatus("error"); }
  }, [date]);
  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); document.querySelector<HTMLInputElement>("#miscrit-search")?.focus(); } };
    window.addEventListener("keydown", shortcut); return () => window.removeEventListener("keydown", shortcut);
  }, []);
  const guessIds = useMemo(() => results.map((result) => result.guessId), [results]);
  const guesses = useMemo(() => results.flatMap((result) => { const item = miscrits.find((candidate) => candidate.id === result.guessId); return item ? [item] : []; }), [results, miscrits]);
  async function submitGuess(miscrit: Miscrit) {
    if (completed || checking || guessIds.includes(miscrit.id)) return;
    setChecking(true);
    setGuessError(null);
    try {
      const response = await fetch("/api/game/guess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guessId: miscrit.id }),
        cache: "no-store",
      });
      const payload = await response.json() as { result?: GuessResult; answer?: Miscrit; error?: string };
      if (!response.ok || !payload.result || payload.result.guessId !== miscrit.id) {
        throw new Error(payload.error || "The guess could not be checked.");
      }
      const won = payload.result.comparison.name;
      if (won && !payload.answer) throw new Error("The solved Miscrit could not be revealed.");
      const nextResults = [...results, payload.result];
      const answer = won ? payload.answer : undefined;
      setResults(nextResults);
      setCompleted(won);
      setRevealedAnswer(answer ?? null);
      localStorage.setItem(STORAGE_KEY, serializeGameState({
        date,
        results: nextResults,
        completed: won,
        ...(answer ? { revealedAnswer: answer } : {}),
      }));
    } catch (error) {
      setGuessError(error instanceof Error ? error.message : "The guess could not be checked.");
    } finally {
      setChecking(false);
    }
  }
  function resetGame() {
    localStorage.removeItem(STORAGE_KEY);
    setResults([]);
    setCompleted(false);
    setRevealedAnswer(null);
    setGuessError(null);
    requestAnimationFrame(() => document.querySelector<HTMLInputElement>("#miscrit-search")?.focus());
  }
  return <main className="page-shell">
    <div className="mist mist-one" /><div className="mist mist-two" />
    <header className="topbar"><div className="wordmark">MISCRI<span>DLE</span></div><div className="header-actions"><button className="reset-button" onClick={resetGame} title="Reset today's game" aria-label="Reset today's game"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" /></svg><span>Reset</span></button><HowToPlay /></div></header>
    <section className="game-card">
      <div className="hero-copy"><p className="eyebrow"><span /> Daily challenge · #{getPuzzleNumber(date)} <span /></p><h1>Guess the <em>Miscrit</em></h1></div>
      {status === "loading" && <div className="state-card loading-state"><span className="loader" /><h2>Opening the field guide…</h2><p>Gathering today&apos;s Miscrits.</p></div>}
      {status === "error" && <div className="state-card error-state"><span aria-hidden="true">☁</span><h2>Couldn&apos;t reach Miscria.</h2><p>The Miscrit database isn&apos;t responding right now.</p><button className="primary-button" onClick={() => void load()}>Try again</button></div>}
      {status === "ready" && <>{!completed ? <><GuessInput miscrits={miscrits} guessedIds={guessIds} disabled={checking} onGuess={(miscrit) => void submitGuess(miscrit)} />{guessError && <p className="guess-error" role="alert">{guessError}</p>}</> : <div className="victory" role="status"><div className="victory-mark" aria-hidden="true">✓</div><div><h2>Mystery solved</h2><p><strong>{guesses.length} {guesses.length === 1 ? "guess" : "guesses"}</strong></p></div><ShareResult results={results} date={date} /></div>}<div className="section-divider"><span>Your guesses</span><i /></div><GuessGrid guesses={guesses} results={results} />{completed && revealedAnswer && <MiscritReveal miscrit={revealedAnswer} />}</>}
    </section>
    <DailyCountdown />
    <div className="creator-credit">
      <span>Built by</span>
      <a href="https://github.com/RushilSkywalker" target="_blank" rel="noopener noreferrer">Rushil Raj</a>
    </div>
  </main>;
}
