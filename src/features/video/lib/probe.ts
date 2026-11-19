import { MAX_VIDEO_BYTES, MAX_VIDEO_SECONDS } from "@/shared/lib/limits";

export type VideoInfo = { duration: number; width: number; height: number };

export type LoadedVideo = VideoInfo & { file: File; url: string };

export class VideoProblem extends Error {}

const OPEN_TIMEOUT_MS = 15_000;

export function checkFile(file: File): void {
  if (!file.type.startsWith("video/")) throw new VideoProblem(`"${file.name}" is not a video. Choose a screen recording (MP4, MOV or WebM).`);
  if (file.size > MAX_VIDEO_BYTES) throw new VideoProblem("This video is larger than 500 MB. Trim it or record a shorter one.");
}

/** Loads the video's metadata in the browser, so a bad file fails before it is uploaded. */
export async function probeVideo(file: File, url: string): Promise<VideoInfo> {
  checkFile(file);
  const video = document.createElement("video");
  video.preload = "metadata";
  video.muted = true;
  video.src = url;

  await new Promise<void>((resolve, reject) => {
    // A file the browser can neither read nor reject would otherwise leave "Checking" up forever.
    const timer = setTimeout(() => reject(new VideoProblem("This video takes too long to open. Export it as MP4 and try again.")), OPEN_TIMEOUT_MS);
    video.onloadedmetadata = () => {
      clearTimeout(timer);
      resolve();
    };
    video.onerror = () => reject(new VideoProblem("This video cannot be played. Check that it opens on your computer, or export it as MP4."));
  });

  let duration = video.duration;
  // Recordings made with MediaRecorder report Infinity until the end is reached.
  if (!Number.isFinite(duration)) {
    duration = await new Promise<number>((resolve) => {
      video.ontimeupdate = () => {
        video.ontimeupdate = null;
        resolve(video.duration);
      };
      video.currentTime = Number.MAX_SAFE_INTEGER;
    });
  }

  if (!Number.isFinite(duration) || duration <= 0) throw new VideoProblem("This video seems to be empty.");
  if (duration > MAX_VIDEO_SECONDS) {
    throw new VideoProblem(`This video is ${Math.ceil(duration / 60)} minutes long. Record one process at a time, under 3 minutes.`);
  }
  return { duration, width: video.videoWidth, height: video.videoHeight };
}

/** Probes the file and keeps an object URL to it; the URL is revoked if the file is rejected. */
export async function loadVideo(file: File): Promise<LoadedVideo> {
  const url = URL.createObjectURL(file);
  try {
    return { ...(await probeVideo(file, url)), file, url };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}
