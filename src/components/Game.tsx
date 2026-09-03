"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getGameDate, getPuzzleNumber } from "@/lib/gameDate";
import { parseGameState, serializeGameState, STORAGE_KEY, UNBLUR_STORAGE_KEY } from "@/lib/game";
import { getResultShareText, getUnlimitedResultShareText } from "@/lib/share";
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
type GameMode = "classic" | "unblur";
type UnlimitedSession = { series: string; round: number };

function isUnlimitedSession(value: unknown): value is UnlimitedSession {
  if (!value || typeof value !== "object") return false;
  const session = value as Partial<UnlimitedSession>;
  return typeof session.series === "string" && /^[0-9a-f-]{20,64}$/i.test(session.series) &&
    Number.isSafeInteger(session.round) && Number(session.round) >= 0;
}

export function Game({ mode = "classic", unlimited = false }: { mode?: GameMode; unlimited?: boolean }) {
  const [miscrits, setMiscrits] = useState<Miscrit[]>([]);
  const [results, setResults] = useState<GuessResult[]>([]);
  const [revealedAnswer, setRevealedAnswer] = useState<Miscrit | null>(null);
  const [showRevealCard, setShowRevealCard] = useState(false);
  const [showWinModal, setShowWinModal] = useState(false);
  const [showVictoryCard, setShowVictoryCard] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [checking, setChecking] = useState(false);
  const [guessError, setGuessError] = useState<string | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [unlimitedSession, setUnlimitedSession] = useState<UnlimitedSession | null>(null);
  const revealTimer = useRef<number | null>(null);
  const unlimitedInitialized = useRef(false);
  const date = getGameDate();
  const puzzleNumber = getPuzzleNumber(date);
  const activeUnlimitedSession = isUnlimitedSession(unlimitedSession) ? unlimitedSession : null;
  const storageKey = unlimited ? null : mode === "unblur" ? UNBLUR_STORAGE_KEY : STORAGE_KEY;
  const guessEndpoint = unlimited ? "/api/unlimited/guess" : mode === "unblur" ? "/api/unblur/guess" : "/api/game/guess";
  const shareText = unlimited ? getUnlimitedResultShareText(results.length) : getResultShareText(puzzleNumber, results.length);
  const finishWinSequence = useCallback(() => {
    if (unlimited) {
      setShowVictoryCard(true);
      setShowRevealCard(true);
      return;
    }
    setShowWinModal(true);
  }, [unlimited]);
  const beginUnlimitedRound = useCallback((previousSession?: UnlimitedSession) => {
    if (!unlimited) return;
    const seriesKey = `miscridle:unlimited:${mode}:series`;
    const roundKey = `miscridle:unlimited:${mode}:round`;
    const storedRound = Number(sessionStorage.getItem(roundKey) ?? -1);
    const series = previousSession?.series ?? sessionStorage.getItem(seriesKey) ?? crypto.randomUUID();
    const round = previousSession ? previousSession.round + 1 : (Number.isSafeInteger(storedRound) ? storedRound + 1 : 0);
    sessionStorage.setItem(seriesKey, series);
    sessionStorage.setItem(roundKey, String(round));
    unlimitedInitialized.current = true;
    setResults([]);
    setCompleted(false);
    setRevealedAnswer(null);
    setShowRevealCard(false);
    setShowWinModal(false);
    setShowVictoryCard(false);
    setGuessError(null);
    setStatus("loading");
    setUnlimitedSession({ series, round });
  }, [mode, unlimited]);

  useEffect(() => {
    if (!unlimited || (unlimitedInitialized.current && activeUnlimitedSession)) return;
    beginUnlimitedRound();
  }, [activeUnlimitedSession, beginUnlimitedRound, mode, unlimited]);

  const load = useCallback(async () => {
    if (unlimited && !activeUnlimitedSession) return;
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
      const saved = storageKey ? parseGameState(localStorage.getItem(storageKey), date) : null;
      if (saved) {
        setResults(saved.results.filter((result) => data.some((item) => item.id === result.guessId)));
        setCompleted(saved.completed);
        setRevealedAnswer(saved.revealedAnswer ?? null);
        setShowRevealCard(saved.completed && Boolean(saved.revealedAnswer));
        setShowWinModal(false);
        setShowVictoryCard(saved.completed);
      } else {
        if (storageKey) localStorage.removeItem(storageKey);
        setResults([]);
        setCompleted(false);
        setRevealedAnswer(null);
        setShowRevealCard(false);
        setShowWinModal(false);
        setShowVictoryCard(false);
      }
      setGuessError(null);
      setStatus("ready");
    } catch { setStatus("error"); }
  }, [activeUnlimitedSession, date, storageKey, unlimited]);
  useEffect(() => {
    if (unlimited && !activeUnlimitedSession) return;
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [activeUnlimitedSession, load, unlimited]);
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
    if (completed || checking || guessIds.includes(miscrit.id) || (unlimited && !activeUnlimitedSession)) return;
    setChecking(true);
    setGuessError(null);
    try {
      const response = await fetch(guessEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(unlimited ? {
          guessId: miscrit.id,
          mode,
          series: activeUnlimitedSession?.series,
          round: activeUnlimitedSession?.round,
        } : { guessId: miscrit.id }),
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
        setShowWinModal(false);
        setShowVictoryCard(false);
        if (mode === "classic") {
          const revealDelay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : WINNING_GUESS_REVEAL_MS;
          revealTimer.current = window.setTimeout(() => {
            finishWinSequence();
            revealTimer.current = null;
          }, revealDelay);
        } else {
          revealTimer.current = null;
        }
      } else {
        setShowRevealCard(false);
        setShowWinModal(false);
        setShowVictoryCard(false);
        revealTimer.current = null;
      }
      if (storageKey) {
        localStorage.setItem(storageKey, serializeGameState({
          date,
          results: nextResults,
          completed: won,
          ...(answer ? { revealedAnswer: answer } : {}),
        }));
      }
    } catch (error) {
      setGuessError(error instanceof Error ? error.message : "The guess could not be checked.");
    } finally {
      setChecking(false);
    }
  }
  return <main className="page-shell">
    <div className="mist mist-one" /><div className="mist mist-two" />
    <header className="topbar"><Link href={unlimited ? "/unlimited" : "/"} className="wordmark" aria-label="Back to game modes">MISCRI<span>DLE</span></Link><div className="header-actions"><HowToPlay mode={mode} unlimited={unlimited} /></div></header>
    <section className="game-card">
      <div className="hero-copy"><p className="eyebrow"><span /> {unlimited ? "Unlimited mode" : `Challenge · #${puzzleNumber}`} <span /></p><h1>{mode === "unblur" ? <>Unblur the <em>Miscrit</em></> : <>Guess the <em>Miscrit</em></>}</h1></div>
      {status === "loading" && <div className="state-card loading-state"><span className="loader" /><h2>Opening the field guide…</h2><p>{unlimited ? "Preparing a new mystery." : "Gathering today's Miscrits."}</p></div>}
      {status === "error" && <div className="state-card error-state"><span aria-hidden="true">☁</span><h2>Couldn&apos;t reach Miscria.</h2><p>The Miscrit database isn&apos;t responding right now.</p><button className="primary-button" onClick={() => void load()}>Try again</button></div>}
      {status === "ready" && <>
        {mode === "unblur" && !showWinModal && !showVictoryCard && (
          <UnblurPuzzle
            guessCount={results.length - (completed ? 1 : 0)}
            puzzleKey={activeUnlimitedSession ? `${activeUnlimitedSession.series}:${activeUnlimitedSession.round}` : puzzleNumber}
            imageEndpoint={unlimited ? "/api/unlimited/image" : undefined}
            imageQuery={activeUnlimitedSession ? new URLSearchParams({
              series: activeUnlimitedSession.series,
              round: String(activeUnlimitedSession.round),
            }).toString() : `puzzle=${puzzleNumber}`}
            finishing={completed}
            onRevealComplete={finishWinSequence}
          />
        )}
        {!completed ? <>
          <GuessInput miscrits={miscrits} guessedIds={guessIds} disabled={checking} onGuess={(miscrit) => void submitGuess(miscrit)} />
          {guessError && <p className="guess-error" role="alert">{guessError}</p>}
        </> : showVictoryCard ? <>
          <div className="victory" role="status"><div className="victory-mark" aria-hidden="true">✓</div><div><h2>Mystery solved</h2><p><strong>{guesses.length} {guesses.length === 1 ? "guess" : "guesses"}</strong></p></div><ShareResult shareText={shareText} /></div>
          {revealedAnswer && showRevealCard && <MiscritReveal miscrit={revealedAnswer} unlimited={unlimited} />}
        </> : null}
        <div className="section-divider"><span>Your guesses</span><i /></div>
        <GuessGrid guesses={guesses} results={results} nameOnly={mode === "unblur"} />
        {unlimited && completed && showVictoryCard && activeUnlimitedSession && (
          <div className="play-again-wrap">
            <button className="primary-button play-again-button" type="button" onClick={() => beginUnlimitedRound(activeUnlimitedSession)}>Play again</button>
          </div>
        )}
      </>}
    </section>
    {!unlimited && revealedAnswer && showWinModal && <WinResultModal miscrit={revealedAnswer} guessCount={guesses.length} shareText={shareText} onClose={() => { setShowWinModal(false); setShowVictoryCard(true); setShowRevealCard(true); }} />}
    {!unlimited && <DailyCountdown />}
    <div className="creator-credit">
      <span>Built by</span>
      <a href="https://github.com/RushilSkywalker" target="_blank" rel="noopener noreferrer">Rushil Raj</a>
    </div>
  </main>;
}
