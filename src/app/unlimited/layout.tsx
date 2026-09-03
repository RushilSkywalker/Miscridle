import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Unlimited | Miscridle",
  description: "Play unlimited rounds of Miscridle.",
  robots: { index: false, follow: false },
};

export default function UnlimitedLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
