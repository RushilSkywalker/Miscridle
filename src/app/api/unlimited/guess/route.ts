import { NextResponse } from "next/server";
import { compareGuess } from "@/lib/game";
import { getGameDate } from "@/lib/gameDate";
import { fetchMiscrits } from "@/lib/server/miscritData";
import { getUnlimitedAnswer, isUnlimitedMode, isUnlimitedRound, isUnlimitedSeries } from "@/lib/server/unlimitedAnswer";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store, max-age=0" };

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const values = body && typeof body === "object"
      ? body as { guessId?: unknown; mode?: unknown; series?: unknown; round?: unknown }
      : {};
    if (!Number.isInteger(values.guessId) || !isUnlimitedMode(values.mode) || !isUnlimitedSeries(values.series) || !isUnlimitedRound(values.round)) {
      return NextResponse.json({ error: "A valid unlimited guess is required." }, { status: 400, headers: NO_STORE_HEADERS });
    }

    const miscrits = await fetchMiscrits();
    const guess = miscrits.find((miscrit) => miscrit.id === values.guessId);
    if (!guess) {
      return NextResponse.json({ error: "That Miscrit was not found." }, { status: 404, headers: NO_STORE_HEADERS });
    }

    const answer = getUnlimitedAnswer(
      miscrits,
      getGameDate(),
      values.mode,
      values.series,
      values.round,
    );
    const result = { guessId: guess.id, comparison: compareGuess(guess, answer) };
    return NextResponse.json(
      result.comparison.name ? { result, answer } : { result },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    console.error("Unable to evaluate unlimited guess", error);
    return NextResponse.json(
      { error: "The guess could not be checked right now." },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }
}
