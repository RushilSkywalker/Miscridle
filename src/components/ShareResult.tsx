"use client";

import { useEffect, useRef, useState } from "react";
import { getResultShareText } from "@/lib/share";

export function ShareResult({ puzzleNumber, guessCount }: { puzzleNumber: number; guessCount: number }) {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const copiedTimer = useRef<number | null>(null);

  useEffect(() => () => {
    if (copiedTimer.current !== null) window.clearTimeout(copiedTimer.current);
  }, []);

  async function copyResult() {
    try {
      await navigator.clipboard.writeText(getResultShareText(puzzleNumber, guessCount));
      setCopyFailed(false);
      setCopied(true);
      if (copiedTimer.current !== null) window.clearTimeout(copiedTimer.current);
      copiedTimer.current = window.setTimeout(() => {
        setCopied(false);
        copiedTimer.current = null;
      }, 1800);
    } catch {
      setCopied(false);
      setCopyFailed(true);
    }
  }
  return <button className="share-button" onClick={() => void copyResult()}><span aria-hidden="true">↗</span>{copied ? "Copied!" : copyFailed ? "Try again" : "Share result"}</button>;
}
