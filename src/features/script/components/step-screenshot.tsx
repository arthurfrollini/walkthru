"use client";

import { FramePicker, HighlightBox } from "@/features/video";
import { formatTime } from "@/shared/lib/time";
import { useScriptDispatch } from "../context/script-context";
import type { Step } from "../lib/steps";

type Props = { step: Step; number: number };

export function StepScreenshot({ step, number }: Props) {
  const dispatch = useScriptDispatch();

  return (
    <figure className="grid gap-1">
      <FramePicker
        title={`Screenshot for step ${number}`}
        time={step.time}
        highlight={step.highlight}
        onPick={(frame) => dispatch({ type: "setScreenshot", id: step.id, ...frame })}
        trigger={
          <button type="button" className="group relative block w-full text-left" aria-label={`Change screenshot for step ${number}`}>
            {step.screenshot ? (
              // eslint-disable-next-line @next/next/no-img-element -- data URL taken in the browser
              <img
                src={step.screenshot}
                alt={`Screenshot for step ${number} at ${formatTime(step.time)}`}
                className="w-full rounded border"
              />
            ) : (
              <span className="flex aspect-video items-center justify-center rounded border text-sm text-gray-500">
                No screenshot
              </span>
            )}
            {step.highlight && <HighlightBox box={step.highlight} />}
            <span className="absolute right-2 bottom-2 rounded bg-black/70 px-2 py-1 text-xs text-white">
              Change screenshot
            </span>
          </button>
        }
      />
      <figcaption className="text-sm text-gray-500">
        Step {number} at {formatTime(step.time)}
      </figcaption>
    </figure>
  );
}
