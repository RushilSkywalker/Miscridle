import { describe, expect, it } from "vitest";
import { getMiscritBackImageUrl, getMiscritImageUrl } from "./miscritImages";

describe("Miscrit image URLs", () => {
  it("uses lowercase CDN filenames", () => {
    expect(getMiscritImageUrl("Flue")).toBe("https://cdn.worldofmiscrits.com/avatars/flue_avatar.png");
  });

  it("separates multiple words with underscores", () => {
    expect(getMiscritImageUrl("Dark Pillblaze")).toBe("https://cdn.worldofmiscrits.com/avatars/dark_pillblaze_avatar.png");
  });

  it("builds the larger back-sprite URL", () => {
    expect(getMiscritBackImageUrl("Dark Pillblaze")).toBe("https://cdn.worldofmiscrits.com/miscrits/dark_pillblaze_back.png");
  });
});
