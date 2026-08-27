"use client";

import { useState } from "react";
import { resultEmoji } from "@/lib/game";
import { getPuzzleNumber } from "@/lib/gameDate";
import type { GuessResult } from "@/types/miscrit";

export function ShareResult({ results, date }: { results: GuessResult[]; date: string }) {
  const [copied, setCopied] = useState(false);
  const text = `Miscridle #${getPuzzleNumber(date)} ${results.length}/∞\n\n${results.map((result) => resultEmoji(result.comparison)).join("\n")}`;
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: "Miscridle", text });
      else { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1800); }
    } catch (error) {
      if ((error as DOMException).name !== "AbortError") {
        await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1800);
      }
    }
  }
  return <button className="share-button" onClick={share}><span aria-hidden="true">↗</span>{copied ? "Copied!" : "Share result"}</button>;
}
