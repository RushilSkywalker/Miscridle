import type { Metadata } from "next";
import { Game } from "@/components/Game";

export const metadata: Metadata = {
  title: "Unblur | Miscridle",
  description: "Identify the daily pixelated Miscrit as its sprite becomes clearer after every guess.",
  alternates: { canonical: "/unblur" },
};

export default function UnblurPage() {
  return <Game key="unblur" mode="unblur" />;
}
