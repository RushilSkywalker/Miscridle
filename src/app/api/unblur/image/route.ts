import sharp from "sharp";
import { getGameDate } from "@/lib/gameDate";
import { getMiscritBackImageUrl } from "@/lib/miscritImages";
import { getUnblurDailyAnswer } from "@/lib/server/dailyAnswer";
import { fetchMiscrits } from "@/lib/server/miscritData";

export const dynamic = "force-dynamic";

const PIXEL_SIZES = [8, 12, 18, 26, 40, 64] as const;
const FULL_REVEAL_STAGE = PIXEL_SIZES.length;
const IMAGE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "Content-Type": "image/png",
  "X-Content-Type-Options": "nosniff",
};

export async function GET(request: Request) {
  try {
    const stageValue = Number(new URL(request.url).searchParams.get("stage") ?? 0);
    const stage = Number.isInteger(stageValue)
      ? Math.max(0, Math.min(stageValue, FULL_REVEAL_STAGE))
      : 0;
    const miscrits = await fetchMiscrits();
    const answer = getUnblurDailyAnswer(miscrits, getGameDate());
    const source = await fetch(getMiscritBackImageUrl(answer.name), {
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });
    if (!source.ok) throw new Error(`Sprite source responded ${source.status}`);

    const sourceBytes = Buffer.from(await source.arrayBuffer());
    const image = sharp(sourceBytes);
    const rendered = stage === FULL_REVEAL_STAGE
      ? await image.png().toBuffer()
      : await image
        .resize(PIXEL_SIZES[stage], PIXEL_SIZES[stage], {
          fit: "contain",
          kernel: sharp.kernel.nearest,
          background: { r: 0, g: 0, b: 0, alpha: 0 },
        })
        .png()
        .toBuffer();

    return new Response(new Uint8Array(rendered), { headers: IMAGE_HEADERS });
  } catch (error) {
    console.error("Unable to render the Unblur puzzle", error);
    return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
