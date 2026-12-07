import { describe, expect, it } from "vitest";
import { guardRoute, type FlowState } from "./flow";

const fresh: FlowState = {
  packageId: null,
  paid: false,
  frameId: null,
  photosComplete: false,
  printed: false,
};

const readyToShoot: FlowState = { ...fresh, packageId: "signature", paid: true, frameId: "heritage-strip" };

describe("guardRoute", () => {
  it("sends a customer who opens /frame before paying back to Bayar", () => {
    expect(guardRoute("/frame", { ...fresh, packageId: "signature" })).toEqual({ to: "/bayar" });
  });

  it("sends a customer with no Paket to Paket, the first unfilled step", () => {
    expect(guardRoute("/filter", fresh)).toEqual({ to: "/paket" });
  });
});

describe("guardRoute without photos", () => {
  it("sends /preview back to Foto when photos are missing, e.g. after a refresh (E-03)", () => {
    expect(guardRoute("/preview", readyToShoot)).toEqual({ to: "/foto" });
  });

  it("sends /cetak back to Foto too, so nothing prints without a Hasil Akhir", () => {
    expect(guardRoute("/cetak", readyToShoot)).toEqual({ to: "/foto" });
  });
});

describe("guardRoute on a complete Sesi", () => {
  it("lets every step through", () => {
    const done = { ...readyToShoot, photosComplete: true, printed: true };
    expect(guardRoute("/selesai", done)).toBeNull();
    expect(guardRoute("/foto", done)).toBeNull();
  });
});

describe("guardRoute on Selesai after a refresh", () => {
  it("keeps a customer who already printed on the QR screen, even though photos are gone", () => {
    expect(guardRoute("/selesai", { ...readyToShoot, printed: true })).toBeNull();
  });
});
