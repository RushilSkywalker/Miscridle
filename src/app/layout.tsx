import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import { AnalyticsClickTracker } from "@/components/AnalyticsClickTracker";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const googleAnalyticsId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

export const metadata: Metadata = {
  metadataBase: new URL("https://miscridle.xyz"),
  title: "Miscridle",
  description: "Guess the daily mystery Miscrit using type, location, rarity, and evolution clues.",
  applicationName: "Miscridle",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Miscridle — Guess the Miscrit",
    description: "A new mystery Miscrit every day. Use each clue to uncover the answer.",
    url: "/",
    siteName: "Miscridle",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Miscridle — Guess the Miscrit",
    description: "A new mystery Miscrit every day. Use each clue to uncover the answer.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        {googleAnalyticsId && <AnalyticsClickTracker />}
      </body>
      {googleAnalyticsId && <GoogleAnalytics gaId={googleAnalyticsId} />}
    </html>
  );
}
