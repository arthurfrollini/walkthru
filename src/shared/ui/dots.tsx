"use client";

import { motion } from "motion/react";

/** An ellipsis whose dots light up one after another. */
export function Dots() {
  return (
    <span aria-hidden className="inline-flex">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0.15 }}
          animate={{ opacity: [0.15, 1, 0.15] }}
          transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2, ease: "easeInOut" }}
        >
          .
        </motion.span>
      ))}
    </span>
  );
}
