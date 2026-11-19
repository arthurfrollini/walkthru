"use client";

import { motion } from "motion/react";
import type { KeyboardEvent } from "react";
import { useScriptDispatch } from "../context/script-context";
import type { Step } from "../lib/steps";
import { StepActions } from "./step-actions";
import { StepScreenshot } from "./step-screenshot";

type Props = { step: Step; index: number; isLast: boolean };

const FIELDS = [
  ["action", "Action", 1, "font-medium"],
  ["description", "Description", 2, ""],
  ["expectedResult", "Expected result", 2, ""],
] as const;

export function StepRow({ step, index, isLast }: Props) {
  const dispatch = useScriptDispatch();

  // Alt+Up/Down moves the step from any of its fields; focus stays in the field that was moved.
  function onKeyDown(event: KeyboardEvent<HTMLLIElement>) {
    if (!event.altKey || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return;
    // Key events bubble here from the frame picker's portal too; only the row's own fields count.
    if (!event.currentTarget.contains(event.target as Node)) return;
    event.preventDefault();
    const focused = document.activeElement as HTMLElement | null;
    dispatch({ type: "moveStep", id: step.id, by: event.key === "ArrowUp" ? -1 : 1 });
    requestAnimationFrame(() => focused?.focus());
  }

  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0, marginTop: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 36 }}
      className="grid gap-5 rounded-lg border border-line bg-surface p-4 sm:p-5 lg:grid-cols-[3rem_minmax(0,22rem)_1fr]"
      aria-label={`Step ${index + 1}`}
      onKeyDown={onKeyDown}
    >
      <span aria-hidden className="text-3xl leading-none font-semibold text-ink-soft/60 tabular-nums">
        {index + 1}
      </span>
      <StepScreenshot step={step} number={index + 1} />
      <div className="grid content-start gap-3">
        {FIELDS.map(([field, label, rows, weight]) => (
          <div key={field} className="grid gap-1">
            <label htmlFor={`${step.id}-${field}`} className="text-sm text-ink-soft">
              {label}
            </label>
            <textarea
              id={`${step.id}-${field}`}
              value={step[field]}
              rows={rows}
              onChange={(e) => dispatch({ type: "updateStep", id: step.id, patch: { [field]: e.target.value } })}
              className={`field-sizing-content min-h-10 resize-none rounded-md border border-line bg-surface px-3 py-2 focus:border-ink-soft focus:outline-none ${weight}`}
            />
          </div>
        ))}
        <StepActions id={step.id} number={index + 1} isFirst={index === 0} isLast={isLast} />
      </div>
    </motion.li>
  );
}
