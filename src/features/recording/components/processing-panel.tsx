"use client";

import { AnimatePresence, motion } from "motion/react";
import { VideoPreview } from "@/features/video";
import { useNow } from "@/shared/hooks/use-now";
import { estimateProgress, type Phase } from "@/shared/lib/progress";
import { Dots } from "@/shared/ui/dots";
import { ProgressTimeline } from "@/shared/ui/progress-timeline";

// What the user reads while each phase runs; the next line shows every few
// seconds and the last one stays, so a slow run ends on "just a little longer".
const MESSAGES: Record<Phase, string[]> = {
  checking: ["Checking the video"],
  uploading: ["Uploading the recording", "Sending it to Gemini"],
  processing: ["Gemini is preparing the video", "Getting the frames ready"],
  analyzing: [
    "AI is watching the recording",
    "Finding each click and keystroke",
    "Reading the labels on screen",
    "Writing the expected results",
    "Almost there",
    "Just a little longer",
  ],
  capturing: ["Taking the screenshots"],
};
const MESSAGE_MS = 5_000;

type Props = { phase: Phase; since: number; startedAt: number };

export function ProcessingPanel({ phase, since, startedAt }: Props) {
  const now = useNow(true, 250);
  const inPhase = now - since;
  const messages = MESSAGES[phase];
  const message = messages[Math.min(Math.floor(inPhase / MESSAGE_MS), messages.length - 1)];
  const seconds = Math.max(0, Math.round((now - startedAt) / 1000));

  return (
    <section
      aria-label="Analyzing the recording"
      className="grid gap-6 rounded-lg border border-line bg-surface p-5 sm:p-6 md:grid-cols-[minmax(0,18rem)_1fr] md:items-center"
    >
      <VideoPreview />
      <div className="grid gap-4">
        <div className="h-8 overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={message}
              className="text-xl font-medium"
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -12, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              {message}
              <Dots />
            </motion.p>
          </AnimatePresence>
        </div>
        <ProgressTimeline value={estimateProgress(phase, inPhase)} label="Analysis progress" />
        <p className="text-sm text-ink-soft tabular-nums">
          {seconds} seconds so far. It usually takes 20 to 60.
        </p>
      </div>
    </section>
  );
}
