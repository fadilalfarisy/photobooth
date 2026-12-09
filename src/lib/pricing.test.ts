import { describe, expect, it } from "vitest";
import { getPackage } from "@/data";
import { calculateTotal, clampPrintCount } from "./pricing";

const doubleStrip = getPackage("double-strip")!;

describe("calculateTotal", () => {
  it("charges only the base price when the customer keeps the 2 included Cetakan", () => {
    expect(calculateTotal(doubleStrip, 2)).toBe(35_000);
  });
});

describe("calculateTotal with Cetakan Tambahan", () => {
  it("adds Rp 5.000 for each sheet above the 2 included", () => {
    expect(calculateTotal(doubleStrip, 4)).toBe(45_000);
  });
});

describe("clampPrintCount", () => {
  it("never goes below the Cetakan included in the Paket", () => {
    expect(clampPrintCount(doubleStrip, 1)).toBe(2);
  });

  it("never goes above the Paket maximum", () => {
    expect(clampPrintCount(doubleStrip, 99)).toBe(8);
  });
});
