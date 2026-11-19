"use client";

import { motion } from "motion/react";

/**
 * An ellipsis whose dots light up one after another. Drawn as shapes, not "." characters: faded
 * text would read as low-contrast text to an accessibility audit, though it is only decoration.
 */
export function Dots() {
  return (
    <span aria-hidden className="ml-0.5 inline-flex items-end gap-[0.18em] pb-[0.2em] align-baseline">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="size-[0.16em] rounded-full bg-current"
          initial={{ opacity: 0.15 }}
          animate={{ opacity: [0.15, 1, 0.15] }}
          transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2, ease: "easeInOut" }}
        />
      ))}
    </span>
  );
}
