"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getGameDate, getPuzzleNumber } from "@/lib/gameDate";
import { parseGameState, serializeGameState, STORAGE_KEY, UNBLUR_STORAGE_KEY } from "@/lib/game";
import type { GuessResult, Miscrit } from "@/types/miscrit";
import { GuessInput } from "./GuessInput";
import { GuessGrid } from "./GuessGrid";
import { HowToPlay } from "./HowToPlay";
import { ShareResult } from "./ShareResult";
import { MiscritReveal } from "./MiscritReveal";
import { DailyCountdown } from "./DailyCountdown";
import { WinResultModal } from "./WinResultModal";
import { UnblurPuzzle } from "./UnblurPuzzle";

const WINNING_GUESS_REVEAL_MS = 2050;

export function Game({ mode = "classic" }: { mode?: "classic" | "unblur" }) {
  const [miscrits, setMiscrits] = useState<Miscrit[]>([]);
  const [results, setResults] = useState<GuessResult[]>([]);
  const [revealedAnswer, setRevealedAnswer] = useState<Miscrit | null>(null);
  const [showRevealCard, setShowRevealCard] = useState(false);
  const [showSolvedSummary, setShowSolvedSummary] = useState(false);
  const [showWinModal, setShowWinModal] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [checking, setChecking] = useState(false);
  const [guessError, setGuessError] = useState<string | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const revealTimer = useRef<number | null>(null);
  const date = getGameDate();
  const puzzleNumber = getPuzzleNumber(date);
  const storageKey = mode === "unblur" ? UNBLUR_STORAGE_KEY : STORAGE_KEY;
  const guessEndpoint = mode === "unblur" ? "/api/unblur/guess" : "/api/game/guess";
  const openWinModal = useCallback(() => setShowWinModal(true), []);
  const load = useCallback(async () => {
    if (revealTimer.current !== null) {
      window.clearTimeout(revealTimer.current);
      revealTimer.current = null;
    }
    setStatus("loading");
    try {
      const response = await fetch("/api/miscrits", { cache: "no-store" });
      if (!response.ok) throw new Error();
      const data = await response.json() as Miscrit[];
      if (!Array.isArray(data) || !data.length) throw new Error();
      setMiscrits(data);
      const saved = parseGameState(localStorage.getItem(storageKey), date);
      if (saved) {
        setResults(saved.results.filter((result) => data.some((item) => item.id === result.guessId)));
        setCompleted(saved.completed);
        setRevealedAnswer(saved.revealedAnswer ?? null);
        setShowRevealCard(saved.completed && Boolean(saved.revealedAnswer));
        setShowSolvedSummary(saved.completed);
        setShowWinModal(false);
      } else {
        localStorage.removeItem(storageKey);
        setResults([]);
        setCompleted(false);
        setRevealedAnswer(null);
        setShowRevealCard(false);
        setShowSolvedSummary(false);
        setShowWinModal(false);
      }
      setGuessError(null);
      setStatus("ready");
    } catch { setStatus("error"); }
  }, [date, storageKey]);
  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);
  useEffect(() => () => {
    if (revealTimer.current !== null) window.clearTimeout(revealTimer.current);
  }, []);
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
      const response = await fetch(guessEndpoint, {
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
      if (revealTimer.current !== null) window.clearTimeout(revealTimer.current);
      if (won) {
        setShowRevealCard(false);
        setShowSolvedSummary(false);
        setShowWinModal(false);
        if (mode === "classic") {
          const revealDelay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : WINNING_GUESS_REVEAL_MS;
          revealTimer.current = window.setTimeout(() => {
            setShowWinModal(true);
            revealTimer.current = null;
          }, revealDelay);
        } else {
          revealTimer.current = null;
        }
      } else {
        setShowRevealCard(false);
        setShowSolvedSummary(false);
        setShowWinModal(false);
        revealTimer.current = null;
      }
      localStorage.setItem(storageKey, serializeGameState({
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
  return <main className="page-shell">
    <div className="mist mist-one" /><div className="mist mist-two" />
    <header className="topbar"><Link href="/" className="wordmark" aria-label="Back to game modes">MISCRI<span>DLE</span></Link><div className="header-actions"><HowToPlay mode={mode} /></div></header>
    <section className="game-card">
      <div className="hero-copy"><p className="eyebrow"><span /> Challenge · #{puzzleNumber} <span /></p><h1>{mode === "unblur" ? <>Unblur the <em>Miscrit</em></> : <>Guess the <em>Miscrit</em></>}</h1></div>
      {status === "loading" && <div className="state-card loading-state"><span className="loader" /><h2>Opening the field guide…</h2><p>Gathering today&apos;s Miscrits.</p></div>}
      {status === "error" && <div className="state-card error-state"><span aria-hidden="true">☁</span><h2>Couldn&apos;t reach Miscria.</h2><p>The Miscrit database isn&apos;t responding right now.</p><button className="primary-button" onClick={() => void load()}>Try again</button></div>}
      {status === "ready" && <>
        {mode === "unblur" && !showWinModal && !showSolvedSummary && (
          <UnblurPuzzle
            guessCount={results.length - (completed ? 1 : 0)}
            puzzleNumber={puzzleNumber}
            finishing={completed}
            onRevealComplete={openWinModal}
          />
        )}
        {!completed ? <>
          <GuessInput miscrits={miscrits} guessedIds={guessIds} disabled={checking} onGuess={(miscrit) => void submitGuess(miscrit)} />
          {guessError && <p className="guess-error" role="alert">{guessError}</p>}
        </> : showSolvedSummary ? <>
          <div className="victory" role="status"><div className="victory-mark" aria-hidden="true">✓</div><div><h2>Mystery solved</h2><p><strong>{guesses.length} {guesses.length === 1 ? "guess" : "guesses"}</strong></p></div><ShareResult puzzleNumber={puzzleNumber} guessCount={guesses.length} /></div>
          {revealedAnswer && showRevealCard && <MiscritReveal miscrit={revealedAnswer} />}
        </> : null}
        <div className="section-divider"><span>Your guesses</span><i /></div>
        <GuessGrid guesses={guesses} results={results} nameOnly={mode === "unblur"} />
      </>}
    </section>
    {revealedAnswer && showWinModal && <WinResultModal miscrit={revealedAnswer} puzzleNumber={puzzleNumber} guessCount={guesses.length} onClose={() => { setShowWinModal(false); setShowSolvedSummary(true); setShowRevealCard(true); }} />}
    <DailyCountdown />
    <div className="creator-credit">
      <span>Built by</span>
      <a href="https://github.com/RushilSkywalker" target="_blank" rel="noopener noreferrer">Rushil Raj</a>
    </div>
  </main>;
}
