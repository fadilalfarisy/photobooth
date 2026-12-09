"use client";

import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { getFrame, photoCount } from "@/data";
import { guardRoute, type FlowRoute } from "@/lib/flow";
import { isComplete } from "@/lib/slots";
import { useSession } from "@/session";
import { useDemo } from "../_demo/demo-store";

const noop = () => () => {};

/** false selama render hydration (sesi dari sessionStorage belum terbaca), true setelahnya. */
export function useHydrated(): boolean {
  return useSyncExternalStore(noop, () => true, () => false);
}

/**
 * Alur customer linear (wireframes §2): rute yang dibuka tanpa pilihan sebelumnya dialihkan
 * ke langkah pertama yang belum diisi. Kembalikan `true` jika halaman boleh tampil.
 */
export function useFlowGuard(route: FlowRoute): boolean {
  const router = useRouter();
  const hydrated = useHydrated();
  const { choices, photos } = useSession();
  const { jumpTo } = useDemo();
  const leavingForDemo = jumpTo !== null && jumpTo !== route;
  const frame = getFrame(choices.frameId);
  const slotCount = frame ? photoCount(frame) : 0;

  const result =
    hydrated && !leavingForDemo
      ? guardRoute(route, {
          packageId: choices.packageId,
          paid: choices.paid,
          frameId: choices.frameId,
          photosComplete: isComplete(photos, slotCount),
          printed: choices.printed,
        })
      : null;
  const target = result?.to ?? null;

  useEffect(() => {
    if (target) router.replace(target);
  }, [target, router]);

  return hydrated && !leavingForDemo && target === null;
}
