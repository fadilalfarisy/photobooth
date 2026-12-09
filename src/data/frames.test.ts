import { describe, expect, it } from "vitest";
import { frames, framesForPackage, photoCount } from "./frames";
import { getPackage, packages } from "./packages";

describe("framesForPackage", () => {
  it("Paket strip 1x4 hanya menampilkan frame strip", () => {
    const list = framesForPackage(getPackage("strip"));
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((f) => f.layouts.includes("strip"))).toBe(true);
  });

  it("setiap Paket punya frame, dan hanya frame dengan format cetaknya", () => {
    for (const pkg of packages) {
      const list = framesForPackage(pkg);
      expect(list.length).toBeGreaterThan(0);
      expect(list.every((f) => f.layouts.includes(pkg.layout))).toBe(true);
    }
  });
});

describe("photoCount", () => {
  it("2x4 mengambil 4 foto: strip kedua mengulang strip pertama", () => {
    for (const f of framesForPackage(getPackage("double-strip"))) {
      expect(f.slots).toHaveLength(8);
      expect(photoCount(f)).toBe(4);
    }
  });

  it("Slot ulangan selalu menunjuk foto Slot asli yang ada", () => {
    for (const f of frames) {
      const count = photoCount(f);
      f.slots.forEach((s, i) => {
        if (s.photo === undefined) expect(i).toBeLessThan(count);
        else expect(s.photo).toBeLessThan(count);
      });
    }
  });
});
