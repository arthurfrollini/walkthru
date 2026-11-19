"use client";

import { useVideo } from "../context/video-context";

/** The recording being processed, so the user can check it is the right one. */
export function VideoPreview() {
  const video = useVideo();
  if (!video) return null;
  return (
    <figure className="grid gap-2">
      <video
        src={video.url}
        controls
        muted
        playsInline
        aria-label={`Recording being analyzed: ${video.file.name}`}
        className="w-full rounded-md bg-black"
      />
      <figcaption className="truncate text-sm text-ink-soft">{video.file.name}</figcaption>
    </figure>
  );
}
