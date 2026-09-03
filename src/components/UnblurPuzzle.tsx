"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const PIXEL_SIZES = [8, 12, 18, 26, 40, 64] as const;
const FULL_REVEAL_STAGE = PIXEL_SIZES.length;
const STAGE_INTERVAL_MS = 360;
const FINAL_REVEAL_ANIMATION_MS = 480;
const FINISHED_HOLD_MS = 500;
const CANVAS_SIZE = 512;

function PixelCanvas({ source, pixelSize, className }: { source: HTMLImageElement; pixelSize: number; className: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !source.naturalWidth || !source.naturalHeight) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const fitted = document.createElement("canvas");
    fitted.width = CANVAS_SIZE;
    fitted.height = CANVAS_SIZE;
    const fittedContext = fitted.getContext("2d");
    if (!fittedContext) return;
    const scale = Math.min(CANVAS_SIZE / source.naturalWidth, CANVAS_SIZE / source.naturalHeight);
    const width = source.naturalWidth * scale;
    const height = source.naturalHeight * scale;
    fittedContext.drawImage(source, (CANVAS_SIZE - width) / 2, (CANVAS_SIZE - height) / 2, width, height);

    const pixels = document.createElement("canvas");
    pixels.width = pixelSize;
    pixels.height = pixelSize;
    const pixelContext = pixels.getContext("2d");
    if (!pixelContext) return;
    pixelContext.imageSmoothingEnabled = true;
    pixelContext.drawImage(fitted, 0, 0, pixelSize, pixelSize);

    context.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    context.imageSmoothingEnabled = false;
    context.drawImage(pixels, 0, 0, pixelSize, pixelSize, 0, 0, CANVAS_SIZE, CANVAS_SIZE);
  }, [pixelSize, source]);

  return <canvas ref={canvasRef} className={className} width={CANVAS_SIZE} height={CANVAS_SIZE} aria-hidden="true" />;
}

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
  const [sourceImage, setSourceImage] = useState<HTMLImageElement | null>(null);
  const [imageFailed, setImageFailed] = useState(false);
  const [animatedStage, setAnimatedStage] = useState<number | null>(null);
  const completionStarted = useRef(false);
  const holdTimer = useRef<number | null>(null);
  const normalStage = Math.min(guessCount, FULL_REVEAL_STAGE);
  const stage = finishing ? animatedStage ?? normalStage : normalStage;
  const fullyRevealed = stage === FULL_REVEAL_STAGE;
  const sourceLoaded = sourceImage !== null;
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
    if (startingStage === FULL_REVEAL_STAGE) return;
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

  useEffect(() => {
    if (!finishing || !fullyRevealed || (!sourceLoaded && !imageFailed) || completionStarted.current) return;
    completionStarted.current = true;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    holdTimer.current = window.setTimeout(
      () => onRevealComplete?.(),
      FINISHED_HOLD_MS + (reducedMotion ? 0 : FINAL_REVEAL_ANIMATION_MS),
    );
  }, [finishing, fullyRevealed, imageFailed, onRevealComplete, sourceLoaded]);

  const sourceUrl = imageUrl(FULL_REVEAL_STAGE);

  return (
    <section className={`unblur-puzzle ${finishing ? "is-finishing" : ""}`} aria-label="Pixelated mystery Miscrit">
      <div className={`unblur-frame ${fullyRevealed ? "fully-revealed" : ""}`}>
        <div className="unblur-grid" aria-hidden="true" />
        {imageFailed ? <span className="unblur-fallback" aria-hidden="true">✦</span> : <>
          <Image
            className={`unblur-source-image ${fullyRevealed ? "is-revealed" : ""}`}
            key={`${puzzleKey}-source`}
            src={sourceUrl}
            alt={fullyRevealed ? "Fully revealed mystery Miscrit" : ""}
            aria-hidden={fullyRevealed ? undefined : true}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            sizes="(max-width: 650px) 228px, 264px"
            unoptimized
            onLoad={(event) => setSourceImage(event.currentTarget)}
            onError={() => setImageFailed(true)}
          />
          {sourceImage && !fullyRevealed && visiblePixelStages.map((pixelStage) => (
            <PixelCanvas
              key={`${puzzleKey}-${pixelStage}`}
              source={sourceImage}
              pixelSize={PIXEL_SIZES[pixelStage]}
              className={`unblur-pixel-layer ${pixelStage === stage ? "is-current" : "is-past"}`}
            />
          ))}
        </>}
      </div>
      <div className="unblur-progress" aria-label={fullyRevealed ? "Fully revealed" : `Reveal level ${stage + 1} of ${PIXEL_SIZES.length}`}>
        {PIXEL_SIZES.map((_, index) => <span key={index} className={index <= stage ? "active" : ""} />)}
      </div>
      <p>{fullyRevealed ? "Mystery revealed" : guessCount === 0 ? "The image becomes clearer after every guess." : `Reveal level ${stage + 1} of ${PIXEL_SIZES.length}`}</p>
    </section>
  );
}
