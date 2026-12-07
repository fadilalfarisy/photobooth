"use client";

import { motion } from "motion/react";
import { pageEnter } from "@/components/motion";

// #1 Transisi masuk antar halaman. Hanya animasi masuk: App Router tidak mendukung animasi keluar dengan rapi.
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div variants={pageEnter} initial="hidden" animate="shown" className="flex flex-1 flex-col">
      {children}
    </motion.div>
  );
}
