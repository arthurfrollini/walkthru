"use client";

import { Reorder, useDragControls } from "motion/react";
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
  // Only the handle starts a drag, so selecting text in the fields still works.
  const drag = useDragControls();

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
    <Reorder.Item
      as="li"
      value={step}
      dragListener={false}
      dragControls={drag}
      // The closed hand stays while dragging, even when the pointer leaves the handle.
      onDragStart={() => document.documentElement.classList.add("cursor-grabbing")}
      onDragEnd={() => document.documentElement.classList.remove("cursor-grabbing")}
      layout="position"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0, marginTop: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 36 }}
      className="grid gap-5 rounded-lg border border-line bg-surface p-4 sm:p-5 lg:grid-cols-[3rem_minmax(0,22rem)_1fr]"
      aria-label={`Step ${index + 1}`}
      onKeyDown={onKeyDown}
    >
      <div className="flex items-start gap-2 lg:flex-col lg:items-center">
        <span aria-hidden className="text-3xl leading-none font-semibold text-ink-soft/60 tabular-nums">
          {index + 1}
        </span>
        {/* Drag to reorder; with the keyboard, the arrow keys move the step from here. */}
        <button
          type="button"
          aria-label={`Drag to reorder step ${index + 1}, or use the arrow keys`}
          className="grid size-8 cursor-grab touch-none place-items-center rounded-md text-ink-soft hover:bg-ink/5 hover:text-ink active:cursor-grabbing"
          onPointerDown={(event) => drag.start(event)}
          onKeyDown={(event) => {
            if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
            event.preventDefault();
            const handle = event.currentTarget;
            dispatch({ type: "moveStep", id: step.id, by: event.key === "ArrowUp" ? -1 : 1 });
            requestAnimationFrame(() => handle.focus());
          }}
        >
          <svg aria-hidden viewBox="0 0 12 18" className="h-4 w-3 fill-current">
            {[3, 9].flatMap((x) => [3, 9, 15].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.5" />))}
          </svg>
        </button>
      </div>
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
    </Reorder.Item>
  );
}
