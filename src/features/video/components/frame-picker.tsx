"use client";

import { Dialog, Slider } from "radix-ui";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { formatTime } from "@/shared/lib/time";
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
        <Dialog.Overlay className="fixed inset-0 bg-black/50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 grid max-h-[95vh] w-[min(64rem,95vw)] -translate-x-1/2 -translate-y-1/2 gap-4 overflow-auto rounded bg-white p-6">
          <Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title>
          <Dialog.Description className="text-sm text-gray-600">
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
          className="w-full rounded border"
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
        <button type="button" className="rounded border px-2 py-1 text-sm" onClick={() => seek(time - NUDGE)}>
          −0.5s
        </button>
        <Slider.Root
          className="relative flex h-5 flex-1 touch-none items-center select-none"
          min={0}
          max={max}
          step={0.1}
          value={[time]}
          onValueChange={([value]) => seek(value)}
        >
          <Slider.Track className="relative h-1 grow rounded bg-gray-300">
            <Slider.Range className="absolute h-full rounded bg-black" />
          </Slider.Track>
          <Slider.Thumb
            className="block size-4 rounded-full border-2 border-black bg-white focus:outline-2 focus:outline-blue-500"
            aria-label="Video position"
            aria-valuetext={formatTime(time)}
          />
        </Slider.Root>
        <button type="button" className="rounded border px-2 py-1 text-sm" onClick={() => seek(time + NUDGE)}>
          +0.5s
        </button>
        <span className="w-12 text-sm tabular-nums">{formatTime(time)}</span>
      </div>

      <div className="flex flex-wrap justify-end gap-3">
        {box && (
          <button type="button" className="mr-auto rounded border px-3 py-2" onClick={() => setBox(undefined)}>
            Clear highlight
          </button>
        )}
        <Dialog.Close className="rounded border px-3 py-2">Cancel</Dialog.Close>
        <button type="button" className="rounded bg-black px-3 py-2 text-white" onClick={useFrame}>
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
      className="pointer-events-none absolute border-[3px] border-rose-600"
      style={{ left: `${box.x * 100}%`, top: `${box.y * 100}%`, width: `${box.w * 100}%`, height: `${box.h * 100}%` }}
    />
  );
}
