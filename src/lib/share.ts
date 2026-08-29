export const MISCRIDLE_URL = "https://miscridle.vercel.app";

export function getResultShareText(puzzleNumber: number, guessCount: number): string {
  return `Miscridle #${puzzleNumber}\n\nGuesses: ${guessCount}\n\n${MISCRIDLE_URL}`;
}
