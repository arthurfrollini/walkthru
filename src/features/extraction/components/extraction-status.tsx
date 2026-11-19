"use client";

import { useNow } from "@/shared/hooks/use-now";
import type { Stage } from "../types";

const LABELS: Record<Stage, string> = {
  uploading: "Uploading the video...",
  processing: "Gemini is preparing the video...",
  analyzing: "AI is watching the recording and writing the steps...",
};

type Props = { stage: Stage | null; startedAt: number };

export function ExtractionStatus({ stage, startedAt }: Props) {
  const now = useNow(true);
  const seconds = Math.max(0, Math.round((now - startedAt) / 1000));
  return (
    <div>
      <p>{stage ? LABELS[stage] : "Sending the video..."}</p>
      {/* Hidden from the live region, or screen readers would announce every second. */}
      <p className="text-sm text-gray-500" aria-hidden>
        {seconds}s. This usually takes 20 to 60 seconds.
      </p>
    </div>
  );
}
