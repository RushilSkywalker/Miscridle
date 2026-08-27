import { describe, expect, it } from "vitest";
import { getStatLevel } from "./miscritStats";

describe("stat levels", () => {
  it("maps source ratings onto five segments", () => {
    expect(["Weak", "Moderate", "Strong", "Elite", "Max"].map((rating) => getStatLevel(rating as "Weak" | "Moderate" | "Strong" | "Elite" | "Max"))).toEqual([1, 2, 3, 4, 5]);
  });
});
