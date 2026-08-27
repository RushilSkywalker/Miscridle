import { NextResponse } from "next/server";
import { fetchMiscrits } from "@/lib/server/miscritData";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const miscrits = await fetchMiscrits();
    return NextResponse.json(miscrits, {
      headers: { "Cache-Control": "public, s-maxage=300, stale-if-error=0" },
    });
  } catch (error) {
    console.error("Unable to load Miscrit source", error);
    return NextResponse.json({ error: "The Miscrit database is unavailable." }, { status: 503 });
  }
}
