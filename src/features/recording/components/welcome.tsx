"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { Button } from "@/shared/ui/button";
import { UploadDialog } from "./upload-dialog";

const HOW = [
  ["Upload a recording", "Under 3 minutes, one process from start to finish."],
  ["AI writes the steps", "Each click becomes a step with an expected result and a screenshot."],
  ["Review and export", "Fix the text, swap a frame, box the click, then export to Word."],
] as const;

type Props = { art: ReactNode; notice?: ReactNode; onPick: (file: File) => void };

export function Welcome({ art, notice, onPick }: Props) {
  return (
    <section className="grid items-center gap-12 py-6 lg:min-h-[calc(100vh-9rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
      <motion.div
        className="grid justify-items-start gap-7"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <h1 className="text-5xl leading-[1.02] font-bold tracking-[-0.03em] text-balance sm:text-6xl xl:text-7xl">
          Screen recording in. Test script out<span className="text-brand">.</span>
        </h1>
        <div className="grid max-w-xl gap-4 text-lg leading-relaxed font-light text-pretty text-ink/80">
          <p>
            Record a process once, like creating a purchase order in your ERP. The AI watches it and writes the test
            script: every click becomes a step with what to do, what should happen, and a screenshot of that moment.
          </p>
          <p>Fix what it got wrong, swap any screenshot for a better frame, box what was clicked, and export to Word, ready for UAT.</p>
        </div>

        {notice}

        <UploadDialog onPick={onPick} trigger={<Button variant="primary">Continue</Button>} />

        <ol className="grid w-full gap-4 border-t border-line pt-7 sm:grid-cols-3">
          {HOW.map(([title, text], i) => (
            <li key={title} className="grid content-start gap-1">
              <span className="font-mono text-sm text-brand">{i + 1}</span>
              <span className="font-medium">{title}</span>
              <span className="text-sm font-light text-ink-soft">{text}</span>
            </li>
          ))}
        </ol>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut", delay: 0.15 }}
      >
        {art}
      </motion.div>
    </section>
  );
}
