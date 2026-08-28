"use client";

import { useEffect, useState } from "react";
import { formatCountdown, getNextUtcMidnight } from "@/lib/countdown";

export function DailyCountdown() {
  const [remaining, setRemaining] = useState("--:--:--");

  useEffect(() => {
    const target = getNextUtcMidnight(Date.now());
    let reloading = false;
    const update = () => {
      const milliseconds = target - Date.now();
      if (milliseconds <= 0) {
        if (!reloading) {
          reloading = true;
          window.location.reload();
        }
        return;
      }
      setRemaining(formatCountdown(milliseconds));
    };

    update();
    const timer = window.setInterval(update, 1_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <footer className="daily-countdown" title="Refreshes at midnight UTC (5:30 AM IST)">
      <span className="countdown-dot" aria-hidden="true" />
      <span>Next Miscrit in</span>
      <time>{remaining}</time>
    </footer>
  );
}
