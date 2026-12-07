import { describe, expect, it } from "vitest";
import { emptySlots, isComplete, nextEmptySlot } from "./slots";

describe("nextEmptySlot", () => {
  it("points at the first Slot without a photo", () => {
    expect(nextEmptySlot(["a", null, null], 3)).toBe(1);
  });
});

describe("emptySlots", () => {
  it("lists every Slot still waiting for a photo, so Waktu Foto habis can fill them", () => {
    expect(emptySlots(["a", null, "c"], 4)).toEqual([1, 3]);
  });
});

describe("isComplete", () => {
  it("is true only when every Slot of the Frame has a photo", () => {
    expect(isComplete(["a", "b"], 3)).toBe(false);
    expect(isComplete(["a", "b", "c"], 3)).toBe(true);
  });
});
