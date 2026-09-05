import { NextResponse } from "next/server";
import { MISCRIT_IMAGE_BASE_URL } from "@/lib/miscritImages";
import { MISCRITS_SOURCE_URL, normalizeMiscrits } from "@/lib/miscrits";

export const dynamic = "force-dynamic";

type CheckStatus = "operational" | "unavailable";

type HealthCheck = {
  status: CheckStatus;
  responseTimeMs: number;
};

async function runCheck(check: () => Promise<void>): Promise<HealthCheck> {
  const startedAt = performance.now();
  try {
    await check();
    return {
      status: "operational",
      responseTimeMs: Math.max(1, Math.round(performance.now() - startedAt)),
    };
  } catch {
    return {
      status: "unavailable",
      responseTimeMs: Math.max(1, Math.round(performance.now() - startedAt)),
    };
  }
}

export async function GET() {
  const routeStartedAt = performance.now();
  const application = {
    status: "operational" as const,
    responseTimeMs: Math.max(1, Math.round(performance.now() - routeStartedAt)),
  };
  const [miscritsData, sprites] = await Promise.all([
    runCheck(async () => {
      const response = await fetch(MISCRITS_SOURCE_URL, {
        cache: "no-store",
        signal: AbortSignal.timeout(5_000),
      });
      if (!response.ok) throw new Error("Miscrit source unavailable");
      if (!normalizeMiscrits(await response.json()).length) throw new Error("Miscrit source invalid");
    }),
    runCheck(async () => {
      const response = await fetch(`${MISCRIT_IMAGE_BASE_URL}/flue_avatar.png`, {
        method: "HEAD",
        cache: "no-store",
        signal: AbortSignal.timeout(5_000),
      });
      if (!response.ok) throw new Error("Sprite service unavailable");
    }),
  ]);

  const checks = {
    application,
    miscritsData,
    sprites,
  };
  const status = Object.values(checks).every((check) => check.status === "operational")
    ? "operational"
    : "degraded";

  return NextResponse.json({
    status,
    checks,
    checkedAt: new Date().toISOString(),
    version: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? process.env.npm_package_version ?? "development",
  }, {
    status: status === "operational" ? 200 : 503,
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}
