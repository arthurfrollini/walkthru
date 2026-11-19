"use client";

import { motion } from "motion/react";

type Props = { value: number; label: string };

/** A progress bar drawn as a video timeline: frame ticks, the part already watched, and a playhead. */
export function ProgressTimeline({ value, label }: Props) {
  const percent = `${Math.round(value * 1000) / 10}%`;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      className="relative h-9"
    >
      <div className="timeline-ticks absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 rounded-sm" />
      <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-line" />
      <motion.div
        className="absolute top-1/2 left-0 h-1 -translate-y-1/2 rounded-full bg-brand"
        initial={false}
        animate={{ width: percent }}
        transition={{ type: "spring", stiffness: 60, damping: 20 }}
      />
      <motion.div
        className="absolute top-0 bottom-0 w-0.5 -translate-x-1/2 bg-brand"
        initial={false}
        animate={{ left: percent }}
        transition={{ type: "spring", stiffness: 60, damping: 20 }}
      >
        <span className="absolute -top-1 left-1/2 size-2.5 -translate-x-1/2 rotate-45 bg-brand" />
      </motion.div>
    </div>
  );
}
