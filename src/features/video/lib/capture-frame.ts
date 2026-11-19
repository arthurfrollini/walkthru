const MAX_WIDTH = 1600;
const QUALITY = 0.85;

function seek(video: HTMLVideoElement, time: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const done = () => {
      video.removeEventListener("seeked", done);
      video.removeEventListener("error", fail);
      resolve();
    };
    const fail = () => reject(new Error("Could not read the video at this moment."));
    video.addEventListener("seeked", done);
    video.addEventListener("error", fail);
    video.currentTime = time;
  });
}

export function drawFrame(video: HTMLVideoElement): string {
  const scale = Math.min(1, MAX_WIDTH / video.videoWidth);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(video.videoWidth * scale);
  canvas.height = Math.round(video.videoHeight * scale);
  canvas.getContext("2d")!.drawImage(video, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", QUALITY);
}

async function loadVideo(url: string): Promise<HTMLVideoElement> {
  const video = document.createElement("video");
  video.muted = true;
  video.preload = "auto";
  video.src = url;
  await new Promise<void>((resolve, reject) => {
    video.onloadeddata = () => resolve();
    video.onerror = () => reject(new Error("Could not open the video to take screenshots."));
  });
  return video;
}

/** One JPEG data URL per time, in order, taken from one video element. */
export async function captureFrames(url: string, times: number[]): Promise<string[]> {
  const video = await loadVideo(url);
  const frames: string[] = [];
  for (const time of times) {
    await seek(video, time);
    frames.push(drawFrame(video));
  }
  video.removeAttribute("src");
  video.load();
  return frames;
}
