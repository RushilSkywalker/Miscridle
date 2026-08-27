/** The daily boundary is midnight UTC for every player. */
export function getGameDate(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function getPuzzleNumber(date: string): number {
  // Miscridle's public daily challenge launched on August 27, 2026 (UTC).
  const epoch = Date.UTC(2026, 7, 27);
  const current = Date.parse(`${date}T00:00:00Z`);
  return Math.max(1, Math.floor((current - epoch) / 86_400_000) + 1);
}
