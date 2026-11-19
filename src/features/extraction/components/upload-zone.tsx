"use client";

import { useRef, useState } from "react";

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
      className={`rounded border-2 border-dashed p-10 text-center ${dragging ? "border-blue-500" : "border-gray-300"}`}
    >
      <p className="mb-3">Drop a screen recording here, under 3 minutes.</p>
      <button type="button" className="rounded bg-black px-4 py-2 text-white" onClick={() => input.current?.click()}>
        Choose a video
      </button>
      <ul className="mx-auto mt-4 max-w-md list-disc text-left text-sm text-gray-600">
        <li>Record one process from start to finish.</li>
        <li>Pause for a second after each click, so every step gets a clear screenshot.</li>
        <li>MP4, MOV or WebM. On a Mac: QuickTime Player, File, New Screen Recording.</li>
      </ul>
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
