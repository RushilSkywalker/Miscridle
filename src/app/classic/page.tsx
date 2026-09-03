import type { Metadata } from "next";
import { Game } from "@/components/Game";

export const metadata: Metadata = {
  title: "Classic | Miscridle",
  description: "Guess the daily mystery Miscrit from its type, location, rarity, and evolution traits.",
  alternates: { canonical: "/classic" },
};

export default function ClassicPage() {
  return <Game key="classic" />;
}
