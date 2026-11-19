"use client";

import type { KeyboardEvent } from "react";
import { useScriptDispatch } from "../context/script-context";
import type { Step } from "../lib/steps";
import { StepActions } from "./step-actions";
import { StepScreenshot } from "./step-screenshot";

type Props = { step: Step; index: number; isLast: boolean };

const FIELDS = [
  ["action", "Action"],
  ["description", "Description"],
  ["expectedResult", "Expected result"],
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
    <li
      className="grid gap-4 border-b py-4 md:grid-cols-[320px_1fr]"
      aria-label={`Step ${index + 1}`}
      onKeyDown={onKeyDown}
    >
      <StepScreenshot step={step} number={index + 1} />
      <div className="grid gap-2">
        <StepActions id={step.id} number={index + 1} isFirst={index === 0} isLast={isLast} />
        {FIELDS.map(([field, label]) => (
          <div key={field} className="grid gap-1 text-sm">
            <label htmlFor={`${step.id}-${field}`} className="font-medium">
              {label}
            </label>
            <textarea
              id={`${step.id}-${field}`}
              value={step[field]}
              rows={field === "action" ? 1 : 2}
              onChange={(e) => dispatch({ type: "updateStep", id: step.id, patch: { [field]: e.target.value } })}
              className="rounded border p-2"
            />
          </div>
        ))}
      </div>
    </li>
  );
}
