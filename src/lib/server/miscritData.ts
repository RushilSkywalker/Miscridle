import "server-only";

import { MISCRITS_SOURCE_URL, normalizeMiscrits } from "@/lib/miscrits";
import type { Miscrit } from "@/types/miscrit";

export async function fetchMiscrits(): Promise<Miscrit[]> {
  const response = await fetch(MISCRITS_SOURCE_URL, {
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error(`Source responded ${response.status}`);
  const miscrits = normalizeMiscrits(await response.json());
  if (!miscrits.length) throw new Error("Source contained no valid Miscrits");
  return miscrits;
}
