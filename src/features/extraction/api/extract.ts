import { readApiKey } from "../lib/api-key";
import { describeFailure } from "../lib/errors";
import type { Extraction } from "../lib/schema";
import type { Stage } from "../types";
import { extractSteps } from "./gemini";

export class ExtractRequestError extends Error {}

/** Sends the video to Gemini with the saved key; failures become messages the user can act on. */
export async function extract(video: File, onStage: (stage: Stage) => void, signal?: AbortSignal): Promise<Extraction> {
  const apiKey = readApiKey();
  if (!apiKey) throw new ExtractRequestError("Add your Gemini API key first.");
  try {
    return await extractSteps(video, video.type, apiKey, onStage, signal);
  } catch (error) {
    if (signal?.aborted) throw error;
    console.error("extract failed", error);
    throw new ExtractRequestError(describeFailure(error));
  }
}
