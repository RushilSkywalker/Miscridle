"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { getMiscritBackImageUrl } from "@/lib/miscritImages";
import { getResultShareText } from "@/lib/share";
import type { Miscrit } from "@/types/miscrit";

export function WinResultModal({ miscrit, puzzleNumber, guessCount, onClose }: { miscrit: Miscrit; puzzleNumber: number; guessCount: number; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const copiedTimer = useRef<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const shareText = getResultShareText(puzzleNumber, guessCount);

  useEffect(() => {
    dialog.current?.showModal();
    return () => {
      if (copiedTimer.current !== null) window.clearTimeout(copiedTimer.current);
    };
  }, []);

  async function copyResult() {
    try {
      await navigator.clipboard.writeText(shareText);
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

  return (
    <dialog
      ref={dialog}
      className="win-dialog"
      aria-labelledby="win-dialog-title"
      onClose={onClose}
      onClick={(event) => { if (event.target === dialog.current) onClose(); }}
    >
      <button className="win-dialog-close" type="button" aria-label="Close result" onClick={onClose}>×</button>
      <p className="win-dialog-kicker">Mystery solved</p>
      <h2 id="win-dialog-title">{miscrit.name}</h2>
      <div className="win-dialog-sprite">
        {imageFailed ? <span aria-hidden="true">✦</span> : (
          <Image
            src={getMiscritBackImageUrl(miscrit.name)}
            alt={`${miscrit.name} sprite`}
            fill
            sizes="(max-width: 650px) 180px, 230px"
            style={{ objectFit: "contain" }}
            onError={() => setImageFailed(true)}
          />
        )}
      </div>
      <p className="win-dialog-count">Solved in <strong>{guessCount}</strong> {guessCount === 1 ? "guess" : "guesses"}</p>
      <button className="win-dialog-share" type="button" onClick={() => void copyResult()}>
        <span aria-hidden="true">↗</span>
        {copied ? "Copied!" : copyFailed ? "Try sharing again" : "Share result"}
      </button>
    </dialog>
  );
}
