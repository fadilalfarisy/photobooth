// Satu-satunya tempat durasi, easing, dan varian gerak (ARCHITECTURE §5a).
// Karakter: tenang dan redam, seperti membalik halaman album. Tanpa bounce, tanpa overshoot.
import type { Transition, Variants } from "motion/react";

export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export const duration = {
  fast: 0.2,
  base: 0.3,
  slow: 0.4,
} as const;

export const transition = {
  fast: { duration: duration.fast, ease: EASE_OUT },
  base: { duration: duration.base, ease: EASE_OUT },
  slow: { duration: duration.slow, ease: EASE_OUT },
} satisfies Record<string, Transition>;

/** #1 Transisi antar halaman memakai View Transitions: lihat components/page-transition.tsx. */

/** #2 Tag "TERPILIH" muncul halus. */
export const tagReveal: Variants = {
  hidden: { opacity: 0, y: -4 },
  shown: { opacity: 1, y: 0, transition: transition.fast },
};

/** #9 Overlay dialog dan panel yang naik sedikit. */
export const overlay: Variants = {
  hidden: { opacity: 0 },
  shown: { opacity: 1, transition: transition.base },
};
export const dialogPanel: Variants = {
  hidden: { opacity: 0, y: 16 },
  shown: { opacity: 1, y: 0, transition: transition.slow },
};

/** #5 Thumbnail jatuh ke slot strip setelah jepret. */
export const slotDrop: Variants = {
  hidden: { opacity: 0, y: -24, scale: 1.08 },
  shown: { opacity: 1, y: 0, scale: 1, transition: transition.slow },
};

/** #6 Hasil Akhir diletakkan di meja: turun sedikit, sedikit miring, lalu rata. */
export const placeOnTable: Variants = {
  hidden: { opacity: 0, y: -18, rotate: -2.5, scale: 1.02 },
  shown: {
    opacity: 1,
    y: 0,
    rotate: -0.6,
    scale: 1,
    transition: transition.slow,
  },
};

/** #4 Ikon ceklis "Berhasil" tergambar: lingkaran, lalu centang. */
export const drawCircle: Variants = {
  hidden: { pathLength: 0 },
  shown: { pathLength: 1, transition: transition.slow },
};
export const drawTick: Variants = {
  hidden: { pathLength: 0 },
  shown: { pathLength: 1, transition: { ...transition.base, delay: 0.4 } },
};

/** #5 Angka countdown 3-2-1: membesar dari kecil, keluar sambil membesar dan memudar. */
export const countdownNumber: Variants = {
  hidden: { opacity: 0, scale: 0.7 },
  shown: { opacity: 1, scale: 1, transition: transition.slow },
  gone: { opacity: 0, scale: 1.25, transition: { duration: 0.35, ease: EASE_OUT } },
};

/** Angka kecil di dialog Waktu Habis: naik pelan. */
export const tickerNumber: Variants = {
  hidden: { opacity: 0, y: 6 },
  shown: { opacity: 1, y: 0, transition: transition.base },
  gone: { opacity: 0, y: -6, transition: transition.fast },
};

/** #5 Kilatan shutter. Dengan reduced motion kilatannya lebih redup. */
export function shutterFlash(reduced: boolean): Variants {
  return {
    hidden: { opacity: reduced ? 0.35 : 0.9 },
    shown: { opacity: 0, transition: transition.slow },
  };
}

/**
 * S-02 Pilih Paket: kartu yang diketuk tertekan lalu kembali rata dan menggelap,
 * kartu lain mundur dan memudar. Halaman bayar dibuka setelah `PICK_HOLD_MS`.
 */
export const packageCard: Variants = {
  idle: { opacity: 1, scale: 1 },
  picked: {
    opacity: 1,
    scale: [1, 0.97, 1],
    transition: { duration: duration.slow, ease: EASE_OUT, times: [0, 0.3, 1] },
  },
  dismissed: { opacity: 0.3, scale: 0.97, transition: transition.base },
};
export const PICK_HOLD_MS = 480;

/** #7 Satu lembar Hasil Akhir keluar dari slot printer dalam `seconds` detik. */
export function printEmerge(seconds: number): Variants {
  return {
    hidden: { y: "-100%" },
    shown: { y: 0, transition: { duration: seconds, ease: EASE_OUT } },
  };
}

/** Isian progress bar cetak. */
export const progressFill: Transition = transition.slow;

/** START: petunjuk "Sentuh layar" muncul setelah judul terbaca. */
export const lateHint: Variants = {
  hidden: { opacity: 0 },
  shown: { opacity: 1, transition: { ...transition.slow, delay: 1.2 } },
};

/**
 * #8 START: kolase photo strip melayang sangat pelan. Siklusnya 14 dtk ke atas
 * supaya tidak mengganggu.
 */
export function slowFloat({ rotate, drift, index, delay }: { rotate: number; drift: number; index: number; delay: number }): Variants {
  return {
    hidden: { opacity: 0, y: 24, rotate },
    still: { opacity: 1, y: 0, rotate, transition: { duration: 0.8, delay: 0.2 + delay } },
    floating: {
      opacity: 1,
      y: [0, drift, 0],
      rotate: [rotate, rotate + 0.8, rotate],
      transition: {
        opacity: { duration: 0.8, delay: 0.2 + delay },
        y: { duration: 14 + index * 3, repeat: Infinity, ease: "easeInOut", delay },
        rotate: { duration: 18 + index * 2, repeat: Infinity, ease: "easeInOut" },
      },
    },
  };
}

/** Fade biasa untuk elemen yang muncul/hilang karena status (tombol, panel status). */
export const fade: Variants = {
  hidden: { opacity: 0 },
  shown: { opacity: 1, transition: transition.base },
  gone: { opacity: 0, transition: transition.fast },
};

/** Status baru naik sedikit (mis. "Pembayaran Berhasil"). */
export const rise: Variants = {
  hidden: { opacity: 0, y: 8 },
  shown: { opacity: 1, y: 0, transition: transition.base },
};
