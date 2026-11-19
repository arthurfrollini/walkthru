"use client";

import { useVideo } from "../context/video-context";

/** The recording being processed, so the user can check it is the right one. */
export function VideoPreview() {
  const video = useVideo();
  if (!video) return null;
  return (
    <figure className="grid max-w-md gap-1">
      <video src={video.url} controls muted playsInline className="w-full rounded border" />
      <figcaption className="text-sm text-gray-500">{video.file.name}</figcaption>
    </figure>
  );
}
