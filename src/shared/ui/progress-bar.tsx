"use client";

import { motion } from "motion/react";

type Props = { value: number; label: string };

/** A slim bar with the percentage beside it; a sheen runs through the filled part while it works. */
export function ProgressBar({ value, label }: Props) {
  // An estimate: it reaches 100 only when the work is done and the bar is gone.
  const percent = Math.min(99, Math.round(value * 100));
  return (
    <div className="grid gap-2">
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <span className="text-ink-soft">{label}</span>
        <span className="font-mono text-ink tabular-nums">{percent}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-2 overflow-hidden rounded-full bg-brand-wash"
      >
        <motion.div
          className="relative h-full overflow-hidden rounded-full bg-brand"
          initial={false}
          animate={{ width: `${percent}%` }}
          transition={{ type: "spring", stiffness: 60, damping: 20 }}
        >
          <motion.span
            aria-hidden
            className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent"
            initial={{ x: "-100%" }}
            animate={{ x: "200%" }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
          />
        </motion.div>
      </div>
    </div>
  );
}
