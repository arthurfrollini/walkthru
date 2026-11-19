"use client";

import { useRef, useState } from "react";
import { buttonClass } from "@/shared/ui/button";

type Props = { onPick: (file: File) => void };

export function UploadZone({ onPick }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) onPick(file);
      }}
      className={`grid gap-8 rounded-lg border-2 border-dashed p-6 transition-colors sm:p-10 md:grid-cols-[1fr_minmax(0,20rem)] ${
        dragging ? "border-mark bg-brand-wash" : "border-line bg-surface"
      }`}
    >
      <div className="grid content-center justify-items-start gap-4">
        <p className="text-lg">Drop a screen recording here, or</p>
        <button type="button" className={buttonClass("primary")} onClick={() => input.current?.click()}>
          Choose a video
        </button>
        <p className="text-sm text-ink-soft">MP4, MOV or WebM, under 3 minutes.</p>
      </div>
      <div className="border-line md:border-l md:pl-8">
        <p className="mb-2 text-sm font-semibold">For clear screenshots</p>
        <ul className="grid gap-2 text-sm text-ink-soft">
          <li>Record one process from start to finish.</li>
          <li>Pause for a second after each click, so every step gets a clear frame.</li>
          <li>On a Mac: QuickTime Player, File, New Screen Recording.</li>
        </ul>
      </div>
      <input
        ref={input}
        type="file"
        accept="video/*"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        data-testid="video-input"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) onPick(file);
        }}
      />
    </div>
  );
}
