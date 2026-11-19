"use client";

import { motion } from "motion/react";
import { useScript } from "@/features/script";

/** The moment between the analysis and the editor: a check drawing itself, and how many steps came out. */
export function DonePanel() {
  const script = useScript();
  const count = script?.steps.length ?? 0;

  return (
    <div className="grid justify-items-center gap-4 py-6 text-center">
      <motion.svg
        viewBox="0 0 52 52"
        className="size-16"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 18 }}
        aria-hidden
      >
        <circle cx="26" cy="26" r="25" className="fill-brand" />
        <motion.path
          d="M15 27 l7 7 l15 -16"
          fill="none"
          stroke="white"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.45, delay: 0.15, ease: "easeOut" }}
        />
      </motion.svg>
      <div className="grid gap-1">
        <p className="text-xl font-semibold">Done</p>
        <p className="text-ink-soft">
          {count} {count === 1 ? "step" : "steps"} ready to review.
        </p>
      </div>
    </div>
  );
}
