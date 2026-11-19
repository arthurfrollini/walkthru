"use client";

import { FramePicker, HighlightBox } from "@/features/video";
import { formatTime } from "@/shared/lib/time";
import { useScriptDispatch } from "../context/script-context";
import type { Step } from "../lib/steps";

type Props = { step: Step; number: number };

export function StepScreenshot({ step, number }: Props) {
  const dispatch = useScriptDispatch();

  return (
    <figure className="grid content-start gap-2">
      <FramePicker
        title={`Screenshot for step ${number}`}
        time={step.time}
        highlight={step.highlight}
        onPick={(frame) => dispatch({ type: "setScreenshot", id: step.id, ...frame })}
        trigger={
          <button
            type="button"
            className="group relative block w-full overflow-hidden rounded-md border border-line text-left"
            aria-label={`Change screenshot for step ${number}`}
          >
            {step.screenshot ? (
              // eslint-disable-next-line @next/next/no-img-element -- data URL taken in the browser
              <img src={step.screenshot} alt={`Screenshot for step ${number} at ${formatTime(step.time)}`} className="w-full" />
            ) : (
              <span className="flex aspect-video items-center justify-center bg-canvas text-sm text-ink-soft">No screenshot</span>
            )}
            {step.highlight && <HighlightBox box={step.highlight} />}
            <span className="absolute inset-0 flex items-center justify-center bg-ink/55 font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              Change screenshot
            </span>
          </button>
        }
      />
      <figcaption className="flex items-center gap-2 text-sm text-ink-soft">
        <span className="rounded bg-brand-wash px-1.5 py-0.5 font-mono text-brand">
          {formatTime(step.time)}
        </span>
        <span>in the recording</span>
      </figcaption>
    </figure>
  );
}
