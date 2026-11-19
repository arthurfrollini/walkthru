"use client";

import type { KeyboardEvent } from "react";
import { useScriptDispatch } from "../context/script-context";
import { formatTime, type Step } from "../lib/steps";
import { StepActions } from "./step-actions";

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
      <figure>
        {step.screenshot ? (
          // eslint-disable-next-line @next/next/no-img-element -- data URL taken in the browser
          <img
            src={step.screenshot}
            alt={`Screenshot for step ${index + 1} at ${formatTime(step.time)}`}
            className="w-full rounded border"
          />
        ) : (
          <div className="flex aspect-video items-center justify-center rounded border text-sm text-gray-500">
            No screenshot
          </div>
        )}
        <figcaption className="mt-1 text-sm text-gray-500">
          Step {index + 1} at {formatTime(step.time)}
        </figcaption>
      </figure>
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
