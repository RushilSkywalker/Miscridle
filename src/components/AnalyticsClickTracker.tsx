"use client";

import { useEffect } from "react";
import { sendGAEvent } from "@next/third-parties/google";

function getClickLabel(element: HTMLElement): string {
  return (element.getAttribute("aria-label") || element.textContent || "unlabelled")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);
}

export function AnalyticsClickTracker() {
  useEffect(() => {
    function trackClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const element = event.target.closest<HTMLElement>("button, a");
      if (!element) return;

      sendGAEvent("event", "ui_click", {
        element_type: element.tagName.toLowerCase(),
        element_label: getClickLabel(element),
        ...(element instanceof HTMLAnchorElement ? { link_url: element.href } : {}),
      });
    }

    document.addEventListener("click", trackClick);
    return () => document.removeEventListener("click", trackClick);
  }, []);

  return null;
}
