import type { Extraction } from "../lib/schema";
import { readNdjson } from "@/shared/lib/ndjson";
import type { ExtractEvent, Stage } from "../types";

export class ExtractRequestError extends Error {}

export async function extract(video: File, onStage: (stage: Stage) => void, signal?: AbortSignal): Promise<Extraction> {
  const body = new FormData();
  body.append("video", video);

  let response: Response;
  try {
    response = await fetch("/api/extract", { method: "POST", body, signal });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ExtractRequestError("Could not reach the server. Check your connection and try again.");
  }
  if (!response.ok || !response.body) {
    const data = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new ExtractRequestError(data?.message ?? "The server could not take this video. Try again.");
  }

  let result: Extraction | undefined;
  let failure: string | undefined;
  await readNdjson<ExtractEvent>(response.body, (event) => {
    if (event.type === "stage") onStage(event.stage);
    else if (event.type === "result") result = event.extraction;
    else failure = event.message;
  });

  if (failure) throw new ExtractRequestError(failure);
  if (!result) throw new ExtractRequestError("The analysis stopped before it finished. Try again.");
  return result;
}
