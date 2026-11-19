"use client";

import { useScript } from "@/features/script";
import { Button } from "@/shared/ui/button";
import { StartOverButton } from "./start-over-button";

type Props = { onOpen: () => void; onStartOver: () => void };

/** On the landing, the test script still in progress: open it again, or start over. */
export function ResumeCard({ onOpen, onStartOver }: Props) {
  const script = useScript();
  if (!script) return null;
  const count = script.steps.length;

  return (
    <section
      aria-label="Test script in progress"
      className="grid w-full gap-4 rounded-xl border border-brand/20 bg-brand-wash p-5"
    >
      <div className="min-w-0">
        <p className="text-sm text-brand">Test script in progress</p>
        <p className="font-semibold text-pretty">{script.title || "Untitled test script"}</p>
        <p className="text-sm text-ink-soft">
          {count} {count === 1 ? "step" : "steps"}, saved in this browser.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <StartOverButton onConfirm={onStartOver} />
        <Button variant="primary" onClick={onOpen}>
          Open test script
        </Button>
      </div>
    </section>
  );
}
