import { describe, expect, it } from "vitest";
import { getPackage } from "@/data";
import { calculateTotal, clampPrintCount } from "./pricing";

const signature = getPackage("signature")!;

describe("calculateTotal", () => {
  it("charges only the base price when the customer keeps the 2 included Cetakan", () => {
    expect(calculateTotal(signature, 2)).toBe(35_000);
  });
});

describe("calculateTotal with Cetakan Tambahan", () => {
  it("adds Rp 5.000 for each sheet above the 2 included", () => {
    expect(calculateTotal(signature, 4)).toBe(45_000);
  });
});

describe("clampPrintCount", () => {
  it("never goes below the Cetakan included in the Paket", () => {
    expect(clampPrintCount(signature, 1)).toBe(2);
  });

  it("never goes above the Paket maximum", () => {
    expect(clampPrintCount(signature, 99)).toBe(8);
  });
});
