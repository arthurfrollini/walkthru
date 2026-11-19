"use client";

import { AnimatePresence, Reorder } from "motion/react";
import type { ReactNode } from "react";
import { Button } from "@/shared/ui/button";
import { useScript, useScriptDispatch } from "../context/script-context";
import { StepRow } from "./step-row";

type Props = { actions?: ReactNode };

export function ScriptEditor({ actions }: Props) {
  const script = useScript();
  const dispatch = useScriptDispatch();
  if (!script) return null;

  return (
    <section aria-label="Test script" className="grid gap-4">
      <div className="sticky top-0 z-10 -mx-5 flex flex-wrap items-center gap-3 border-b border-line bg-canvas/90 py-3 pr-14 pl-5 backdrop-blur sm:-mx-8 sm:pr-16 sm:pl-8">
        <div className="min-w-[min(100%,18rem)] flex-1">
          <label htmlFor="script-title" className="sr-only">
            Test script title
          </label>
          <input
            id="script-title"
            value={script.title}
            placeholder="Untitled test script"
            onChange={(e) => dispatch({ type: "setTitle", title: e.target.value })}
            className="w-full rounded-md border border-transparent bg-transparent px-2 py-1 text-2xl font-semibold tracking-tight hover:border-line focus:border-ink-soft focus:bg-surface focus:outline-none"
          />
          <p className="px-2 text-sm text-ink-soft">
            {script.steps.length} {script.steps.length === 1 ? "step" : "steps"}
            <span className="hidden sm:inline">. Alt+↑ and Alt+↓ move the step you are editing.</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">{actions}</div>
      </div>

      {script.steps.length === 0 ? (
        <div className="grid justify-items-start gap-3 rounded-lg border border-dashed border-line bg-surface p-8">
          <p className="text-ink-soft">This test script has no steps yet.</p>
          <Button onClick={() => dispatch({ type: "addStep", afterId: null, id: crypto.randomUUID() })}>Add a step</Button>
        </div>
      ) : (
        <Reorder.Group
          as="ol"
          axis="y"
          values={script.steps}
          onReorder={(steps) => dispatch({ type: "reorder", ids: steps.map((s) => s.id) })}
          aria-label="Steps"
          className="grid gap-4"
        >
          <AnimatePresence initial={false}>
            {script.steps.map((step, index) => (
              <StepRow key={step.id} step={step} index={index} isLast={index === script.steps.length - 1} />
            ))}
          </AnimatePresence>
        </Reorder.Group>
      )}
    </section>
  );
}
