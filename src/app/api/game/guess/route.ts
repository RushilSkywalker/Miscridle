import { NextResponse } from "next/server";
import { getGameDate } from "@/lib/gameDate";
import { compareGuess } from "@/lib/game";
import { getDailyAnswer } from "@/lib/server/dailyAnswer";
import { fetchMiscrits } from "@/lib/server/miscritData";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store, max-age=0" };

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const guessId = body && typeof body === "object" && "guessId" in body
      ? (body as { guessId?: unknown }).guessId
      : undefined;
    if (!Number.isInteger(guessId)) {
      return NextResponse.json({ error: "A valid Miscrit is required." }, { status: 400, headers: NO_STORE_HEADERS });
    }

    const miscrits = await fetchMiscrits();
    const guess = miscrits.find((miscrit) => miscrit.id === guessId);
    if (!guess) {
      return NextResponse.json({ error: "That Miscrit was not found." }, { status: 404, headers: NO_STORE_HEADERS });
    }

    const answer = getDailyAnswer(miscrits, getGameDate());
    const result = { guessId: guess.id, comparison: compareGuess(guess, answer) };

    // The answer is deliberately omitted until the submitted guess is correct.
    return NextResponse.json(
      result.comparison.name ? { result, answer } : { result },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    console.error("Unable to evaluate Miscrit guess", error);
    return NextResponse.json(
      { error: "The guess could not be checked right now." },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }
}
