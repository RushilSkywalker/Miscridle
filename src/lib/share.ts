export const MISCRIDLE_URL = "https://miscridle.xyz";

export function getResultShareText(puzzleNumber: number, guessCount: number): string {
  return `Miscridle #${puzzleNumber}\n\nGuesses: ${guessCount}\n\n${MISCRIDLE_URL}`;
}

export function getUnlimitedResultShareText(guessCount: number): string {
  return `Miscridle Unlimited\n\nGuesses: ${guessCount}\n\n${MISCRIDLE_URL}`;
}
