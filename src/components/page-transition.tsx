import { ViewTransition } from "react";

/** Jenis transisi navigasi; dipasang lewat `transitionTypes` di Link/router. Tanpa jenis = maju. */
export type NavTransition = "nav-forward" | "nav-back" | "nav-reset";

const BY_TYPE = {
  "nav-forward": "nav-forward",
  "nav-back": "nav-back",
  "nav-reset": "nav-reset",
  // Alur kiosk linear: navigasi tanpa jenis (mis. lanjut otomatis) dianggap maju.
  default: "nav-forward",
};

/**
 * Bungkus isi satu halaman agar masuk/keluar beranimasi saat rute berganti. Dipasang per halaman
 * (lewat StepShell), bukan di layout: layout tetap ada antar-navigasi sehingga enter/exit tidak terpicu.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter={BY_TYPE} exit={BY_TYPE} default="none">
      {children}
    </ViewTransition>
  );
}

/** Opsi `router.push`/`router.replace` untuk kembali selangkah dalam alur. */
export const NAV_BACK = {
  transitionTypes: ["nav-back"] satisfies NavTransition[],
};
/** Opsi `router.replace("/")`: kembali ke START, sesi dihapus. */
export const NAV_RESET = {
  transitionTypes: ["nav-reset"] satisfies NavTransition[],
};
