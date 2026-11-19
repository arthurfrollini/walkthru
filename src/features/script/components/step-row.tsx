"use client";

import { useScriptDispatch } from "../context/script-context";
import { formatTime, type Step } from "../lib/steps";

type Props = { step: Step; index: number };

const FIELDS = [
  ["action", "Action"],
  ["description", "Description"],
  ["expectedResult", "Expected result"],
] as const;

export function StepRow({ step, index }: Props) {
  const dispatch = useScriptDispatch();
  return (
    <li className="grid gap-4 border-b py-4 md:grid-cols-[320px_1fr]" aria-label={`Step ${index + 1}`}>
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
        {FIELDS.map(([field, label]) => (
          <label key={field} className="grid gap-1 text-sm">
            <span className="font-medium">{label}</span>
            <textarea
              value={step[field]}
              rows={field === "action" ? 1 : 2}
              onChange={(e) => dispatch({ type: "updateStep", id: step.id, patch: { [field]: e.target.value } })}
              className="rounded border p-2"
            />
          </label>
        ))}
      </div>
    </li>
  );
}
