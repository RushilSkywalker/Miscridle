"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const PIXEL_SIZES = [8, 12, 18, 26, 40, 64] as const;
const FULL_REVEAL_STAGE = PIXEL_SIZES.length;
const STAGE_INTERVAL_MS = 360;
const FINAL_REVEAL_ANIMATION_MS = 480;
const FINISHED_HOLD_MS = 500;

export function UnblurPuzzle({
  guessCount,
  puzzleKey,
  imageEndpoint = "/api/unblur/image",
  imageQuery,
  finishing = false,
  onRevealComplete,
}: {
  guessCount: number;
  puzzleKey: string | number;
  imageEndpoint?: string;
  imageQuery?: string;
  finishing?: boolean;
  onRevealComplete?: () => void;
}) {
  const [failedStage, setFailedStage] = useState<number | null>(null);
  const [animatedStage, setAnimatedStage] = useState<number | null>(null);
  const completionStarted = useRef(false);
  const holdTimer = useRef<number | null>(null);
  const normalStage = Math.min(guessCount, FULL_REVEAL_STAGE);
  const stage = finishing ? animatedStage ?? normalStage : normalStage;
  const failed = failedStage === stage;
  const size = stage < FULL_REVEAL_STAGE ? PIXEL_SIZES[stage] : 512;
  const fullyRevealed = stage === FULL_REVEAL_STAGE;
  const visiblePixelStages = fullyRevealed
    ? [PIXEL_SIZES.length - 1]
    : stage === 0 ? [0] : [stage - 1, stage];
  const imageUrl = (imageStage: number) => `${imageEndpoint}?stage=${imageStage}${imageQuery ? `&${imageQuery}` : ""}`;

  useEffect(() => {
    if (!finishing) return;

    const startingStage = Math.min(guessCount, FULL_REVEAL_STAGE);
    const remainingStages = Array.from(
      { length: FULL_REVEAL_STAGE - startingStage },
      (_, index) => startingStage + index + 1,
    );
    if (startingStage === FULL_REVEAL_STAGE) {
      if (!completionStarted.current) {
        completionStarted.current = true;
        holdTimer.current = window.setTimeout(() => onRevealComplete?.(), FINISHED_HOLD_MS);
      }
      return;
    }
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      const timer = window.setTimeout(() => setAnimatedStage(FULL_REVEAL_STAGE), 0);
      return () => window.clearTimeout(timer);
    }

    const timers = remainingStages.map((nextStage, index) => window.setTimeout(
      () => setAnimatedStage(nextStage),
      (index + 1) * STAGE_INTERVAL_MS,
    ));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [finishing, guessCount, onRevealComplete]);

  useEffect(() => () => {
    if (holdTimer.current !== null) window.clearTimeout(holdTimer.current);
  }, []);

  function finishAfterHold() {
    if (!finishing || !fullyRevealed || completionStarted.current) return;
    completionStarted.current = true;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    holdTimer.current = window.setTimeout(
      () => onRevealComplete?.(),
      FINISHED_HOLD_MS + (reducedMotion ? 0 : FINAL_REVEAL_ANIMATION_MS),
    );
  }

  return (
    <section className={`unblur-puzzle ${finishing ? "is-finishing" : ""}`} aria-label="Pixelated mystery Miscrit">
      <div className={`unblur-frame ${fullyRevealed ? "fully-revealed" : ""}`}>
        <div className="unblur-grid" aria-hidden="true" />
        {failed ? <span className="unblur-fallback" aria-hidden="true">✦</span> : <>
          {visiblePixelStages.map((pixelStage) => (
            <Image
              className={`unblur-layer ${pixelStage === stage ? "is-current" : "is-past"}`}
              key={`${puzzleKey}-${pixelStage}`}
              src={imageUrl(pixelStage)}
              alt={pixelStage === stage && !fullyRevealed ? `Pixelated mystery Miscrit, reveal level ${stage + 1} of ${PIXEL_SIZES.length}` : ""}
              aria-hidden={pixelStage === stage && !fullyRevealed ? undefined : true}
              width={PIXEL_SIZES[pixelStage]}
              height={PIXEL_SIZES[pixelStage]}
              sizes="(max-width: 650px) 214px, 246px"
              unoptimized
              onError={() => { if (pixelStage === stage) setFailedStage(pixelStage); }}
            />
          ))}
          {fullyRevealed && (
            <Image
              className="unblur-full-image"
              src={imageUrl(FULL_REVEAL_STAGE)}
              alt="Fully revealed mystery Miscrit"
              width={size}
              height={size}
              sizes="(max-width: 650px) 228px, 264px"
              unoptimized
              onLoad={finishAfterHold}
              onError={() => { setFailedStage(FULL_REVEAL_STAGE); finishAfterHold(); }}
            />
          )}
        </>}
      </div>
      <div className="unblur-progress" aria-label={fullyRevealed ? "Fully revealed" : `Reveal level ${stage + 1} of ${PIXEL_SIZES.length}`}>
        {PIXEL_SIZES.map((_, index) => <span key={index} className={index <= stage ? "active" : ""} />)}
      </div>
      <p>{fullyRevealed ? "Mystery revealed" : guessCount === 0 ? "The image becomes clearer after every guess." : `Reveal level ${stage + 1} of ${PIXEL_SIZES.length}`}</p>
    </section>
  );
}
