"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type CheckStatus = "operational" | "unavailable";
type HealthResponse = {
  status: "operational" | "degraded";
  checks: Record<"application" | "miscritsData" | "sprites", {
    status: CheckStatus;
    responseTimeMs: number;
  }>;
  checkedAt: string;
  version: string;
};

const checkLabels = {
  application: ["Application", "Miscridle website and API"],
  miscritsData: ["Miscrits data", "Field-guide information source"],
  sprites: ["Sprite service", "Miscrit image delivery"],
} as const;

function isHealthResponse(value: unknown): value is HealthResponse {
  if (!value || typeof value !== "object") return false;
  const response = value as Partial<HealthResponse>;
  return (response.status === "operational" || response.status === "degraded") &&
    Boolean(response.checks) && typeof response.checkedAt === "string" && typeof response.version === "string";
}

export function HealthDashboard() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    setFailed(false);
    try {
      const response = await fetch("/api/health", { cache: "no-store" });
      const payload: unknown = await response.json();
      if (!isHealthResponse(payload)) throw new Error("Invalid health response");
      setHealth(payload);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void refresh(), 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  const overallStatus = failed ? "unavailable" : health?.status ?? "checking";
  const statusLabel = overallStatus === "operational"
    ? "All systems operational"
    : overallStatus === "degraded"
      ? "Some systems are degraded"
      : overallStatus === "unavailable"
        ? "Health check unavailable"
        : "Checking systems";

  return (
    <main className="health-shell">
      <div className="mist mist-one" /><div className="mist mist-two" />
      <header className="topbar health-topbar">
        <Link href="/" className="wordmark" aria-label="Back to game modes">MISCRI<span>DLE</span></Link>
        <Link href="/" className="health-back-link">Back to games <span aria-hidden="true">→</span></Link>
      </header>

      <section className="health-content">
        <div className="health-heading">
          <p className="dashboard-kicker">System status</p>
          <h1>Miscridle health</h1>
          <p>Live checks for the services that power each mystery.</p>
        </div>

        <div className={`health-overall health-${overallStatus}`} role="status" aria-live="polite">
          <span className="health-status-mark" aria-hidden="true" />
          <div>
            <span>Current status</span>
            <strong>{statusLabel}</strong>
          </div>
          {loading && <span className="health-loading-label">Checking…</span>}
        </div>

        <div className="health-check-list" aria-label="Service checks">
          {(Object.keys(checkLabels) as Array<keyof typeof checkLabels>).map((key) => {
            const check = health?.checks[key];
            const checkStatus = failed ? "unavailable" : check?.status ?? "checking";
            return (
              <article className="health-check" key={key}>
                <span className={`health-dot health-dot-${checkStatus}`} aria-hidden="true" />
                <div>
                  <h2>{checkLabels[key][0]}</h2>
                  <p>{checkLabels[key][1]}</p>
                </div>
                <div className="health-check-result">
                  <strong>{checkStatus === "checking" ? "Checking" : checkStatus === "operational" ? "Operational" : "Unavailable"}</strong>
                  {check && !failed && <span>{check.responseTimeMs} ms</span>}
                </div>
              </article>
            );
          })}
        </div>

        <footer className="health-footer">
          <div>
            <span>Last checked</span>
            <strong>{health && !failed ? new Date(health.checkedAt).toLocaleString() : "Not available"}</strong>
          </div>
          <div>
            <span>Build</span>
            <strong>{health?.version ?? "—"}</strong>
          </div>
          <button className="primary-button health-refresh" type="button" onClick={() => void refresh()} disabled={loading}>
            {loading ? "Checking…" : "Refresh status"}
          </button>
        </footer>
      </section>
    </main>
  );
}
