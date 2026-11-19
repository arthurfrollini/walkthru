import type { ExtractEvent } from "@/features/extraction";
import { ExtractionError, extractSteps } from "@/features/extraction/server";
import { MAX_VIDEO_BYTES } from "@/shared/lib/limits";

export const maxDuration = 300;

// Streams newline-delimited JSON so the page can show which stage the
// video is in; the whole request takes 20 to 60 seconds.
export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const video = form?.get("video");
  if (!(video instanceof File)) return Response.json({ message: "Send the video as the \"video\" field." }, { status: 400 });
  if (!video.type.startsWith("video/")) return Response.json({ message: "That file is not a video." }, { status: 415 });
  if (video.size > MAX_VIDEO_BYTES) return Response.json({ message: "The video is too large." }, { status: 413 });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      // The browser may have gone (the user stopped the analysis); writing then would throw.
      const send = (event: ExtractEvent) => {
        if (!request.signal.aborted) controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
      };
      try {
        const extraction = await extractSteps(video, video.type, (stage) => send({ type: "stage", stage }), request.signal);
        send({ type: "result", extraction });
      } catch (error) {
        if (request.signal.aborted) return;
        console.error("extract failed", error);
        const message =
          error instanceof ExtractionError ? error.message : "Something went wrong while analyzing the video. Try again.";
        send({ type: "error", message });
      } finally {
        if (!request.signal.aborted) controller.close();
      }
    },
  });

  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson", "Cache-Control": "no-store" } });
}
