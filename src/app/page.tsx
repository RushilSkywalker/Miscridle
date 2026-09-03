import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Miscridle",
  description: "How well do you know Miscrits? Choose a daily Miscrit guessing challenge.",
  alternates: { canonical: "/" },
};

export default function Dashboard() {
  return (
    <main className="dashboard-shell">
      <div className="mist mist-one" /><div className="mist mist-two" />
      <section className="dashboard-content">
        <header className="dashboard-hero">
          <p className="dashboard-kicker">Daily Miscrit games</p>
          <h1>MISCRI<span>DLE</span></h1>
          <h2>How well do you know <em>Miscrits?</em></h2>
          <p>Choose a challenge and put your field-guide knowledge to the test.</p>
        </header>

        <div className="mode-list" aria-label="Game modes">
          <Link href="/classic" className="mode-card mode-classic">
            <span className="mode-icon" aria-hidden="true">
              <svg viewBox="0 0 48 48"><path d="M13 13h22M13 24h22M13 35h14" /><circle cx="8" cy="13" r="2" /><circle cx="8" cy="24" r="2" /><circle cx="8" cy="35" r="2" /></svg>
            </span>
            <span className="mode-copy">
              <span className="mode-eyebrow">The original challenge</span>
              <strong>Classic</strong>
              <span className="mode-subtitle">Guess the Miscrit from its traits</span>
            </span>
            <span className="mode-action">Play <span aria-hidden="true">→</span></span>
          </Link>

          <Link href="/unblur" className="mode-card mode-unblur">
            <span className="mode-icon mode-icon-blur" aria-hidden="true">
              <svg viewBox="0 0 48 48"><path d="M6 24s7-11 18-11 18 11 18 11-7 11-18 11S6 24 6 24Z" /><circle cx="24" cy="24" r="6" /></svg>
            </span>
            <span className="mode-copy">
              <span className="mode-eyebrow">Image challenge</span>
              <strong>Unblur</strong>
              <span className="mode-subtitle">Identify the blurred Miscrit</span>
            </span>
            <span className="mode-action">Play <span aria-hidden="true">→</span></span>
          </Link>
        </div>
      </section>

      <div className="creator-credit">
        <span>Built by</span>
        <a href="https://github.com/RushilSkywalker" target="_blank" rel="noopener noreferrer">Rushil Raj</a>
      </div>
    </main>
  );
}
