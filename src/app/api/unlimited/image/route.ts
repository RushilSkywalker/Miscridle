import sharp from "sharp";
import { getGameDate } from "@/lib/gameDate";
import { getMiscritBackImageUrl } from "@/lib/miscritImages";
import { fetchMiscrits } from "@/lib/server/miscritData";
import { getUnlimitedAnswer, isUnlimitedRound, isUnlimitedSeries } from "@/lib/server/unlimitedAnswer";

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
    const params = new URL(request.url).searchParams;
    const series = params.get("series");
    const round = Number(params.get("round"));
    if (!isUnlimitedSeries(series) || !isUnlimitedRound(round)) {
      return new Response(null, { status: 400, headers: { "Cache-Control": "no-store" } });
    }
    const stageValue = Number(params.get("stage") ?? 0);
    const stage = Number.isInteger(stageValue)
      ? Math.max(0, Math.min(stageValue, FULL_REVEAL_STAGE))
      : 0;
    const miscrits = await fetchMiscrits();
    const answer = getUnlimitedAnswer(miscrits, getGameDate(), "unblur", series, round);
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
    console.error("Unable to render unlimited Unblur puzzle", error);
    return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
