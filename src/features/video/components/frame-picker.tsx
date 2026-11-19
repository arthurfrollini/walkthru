"use client";

import { Dialog, Slider } from "radix-ui";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { formatTime } from "@/shared/lib/time";
import { buttonClass } from "@/shared/ui/button";
import { useVideo } from "../context/video-context";
import { drawFrame } from "../lib/capture-frame";
import { boxBetween, isUsable, type Highlight } from "../lib/highlight";

export type PickedFrame = { time: number; screenshot: string; highlight?: Highlight };

type Props = {
  title: string;
  time: number;
  highlight?: Highlight;
  trigger: ReactNode;
  onPick: (frame: PickedFrame) => void;
};

/** Pick another moment of the recording for a screenshot and, optionally, box what was clicked. */
export function FramePicker({ title, time, highlight, trigger, onPick }: Props) {
  const [open, setOpen] = useState(false);
  const video = useVideo();
  if (!video) return <>{trigger}</>;

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px]" />
        <Dialog.Content
          data-dialog="frame-picker"
          // Over the workspace dialog, Radix can route Escape to the workspace instead; close here too.
          onKeyDown={(event) => {
            if (event.key === "Escape") setOpen(false);
          }}
          className="fixed top-1/2 left-1/2 z-50 grid max-h-[95vh] w-[min(64rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 gap-4 overflow-auto rounded-2xl border border-line bg-surface p-5 shadow-xl sm:p-6">
          <Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title>
          <Dialog.Description className="text-sm text-ink-soft">
            Move to the moment that shows the action, then drag over the screen to box what was clicked.
          </Dialog.Description>
          <FrameEditor
            url={video.url}
            duration={video.duration}
            initialTime={time}
            initialHighlight={highlight}
            onDone={(frame) => {
              onPick(frame);
              setOpen(false);
            }}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

type EditorProps = {
  url: string;
  duration: number;
  initialTime: number;
  initialHighlight?: Highlight;
  onDone: (frame: PickedFrame) => void;
};

const NUDGE = 0.5;

// Mounted only while the dialog is open, so its state starts from the step each time.
function FrameEditor({ url, duration, initialTime, initialHighlight, onDone }: EditorProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const [time, setTime] = useState(initialTime);
  const [box, setBox] = useState<Highlight | undefined>(initialHighlight);
  const max = Math.max(duration - 0.05, 0);

  function seek(to: number) {
    const next = Math.min(Math.max(to, 0), max);
    setTime(next);
    if (videoRef.current) videoRef.current.currentTime = next;
  }

  function point(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height };
  }

  async function useFrame() {
    const element = videoRef.current;
    if (!element) return;
    if (element.seeking) await new Promise((r) => element.addEventListener("seeked", r, { once: true }));
    onDone({ time, screenshot: drawFrame(element), highlight: box && isUsable(box) ? box : undefined });
  }

  return (
    <div className="grid gap-4">
      <div className="relative">
        <video
          ref={videoRef}
          src={url}
          muted
          playsInline
          preload="auto"
          onLoadedData={(e) => (e.currentTarget.currentTime = time)}
          className="max-h-[60vh] w-full rounded-md bg-black object-contain"
          aria-label={`Recording at ${formatTime(time)}`}
        />
        <div
          className="absolute inset-0 cursor-crosshair touch-none"
          data-testid="highlight-area"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            dragStart.current = point(e);
            setBox(undefined);
          }}
          onPointerMove={(e) => {
            if (dragStart.current) setBox(boxBetween(dragStart.current, point(e)));
          }}
          onPointerUp={() => (dragStart.current = null)}
        >
          {box && isUsable(box) && <HighlightBox box={box} />}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button type="button" className={buttonClass("secondary", "sm")} onClick={() => seek(time - NUDGE)}>
          −0.5s
        </button>
        <Slider.Root
          className="relative flex h-5 flex-1 cursor-grab touch-none items-center select-none active:cursor-grabbing"
          min={0}
          max={max}
          step={0.1}
          value={[time]}
          onValueChange={([value]) => seek(value)}
        >
          <Slider.Track className="relative h-1 grow rounded-full bg-line">
            <Slider.Range className="absolute h-full rounded-full bg-brand" />
          </Slider.Track>
          <Slider.Thumb
            className="block h-6 w-1.5 cursor-grab rounded-sm bg-brand shadow active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-bright"
            aria-label="Video position"
            aria-valuetext={formatTime(time)}
          />
        </Slider.Root>
        <button type="button" className={buttonClass("secondary", "sm")} onClick={() => seek(time + NUDGE)}>
          +0.5s
        </button>
        <span className="rounded bg-brand-wash px-1.5 py-0.5 text-sm font-mono text-brand">
          {formatTime(time)}
        </span>
      </div>

      <div className="flex flex-wrap justify-end gap-3">
        {box && (
          <button type="button" className={`mr-auto ${buttonClass("quiet")}`} onClick={() => setBox(undefined)}>
            Clear highlight
          </button>
        )}
        <Dialog.Close className={buttonClass("secondary")}>Cancel</Dialog.Close>
        <button type="button" className={buttonClass("primary")} onClick={useFrame}>
          Use this frame
        </button>
      </div>
    </div>
  );
}

export function HighlightBox({ box }: { box: Highlight }) {
  return (
    <div
      aria-hidden
      data-testid="highlight-box"
      className="pointer-events-none absolute rounded-sm border-[3px] border-mark shadow-[0_0_0_9999px_rgb(15_23_42/0.35)]"
      style={{ left: `${box.x * 100}%`, top: `${box.y * 100}%`, width: `${box.w * 100}%`, height: `${box.h * 100}%` }}
    />
  );
}
