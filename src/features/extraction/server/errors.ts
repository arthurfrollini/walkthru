import { ApiError } from "@google/genai";

/** Thrown with a message the user can act on; anything else becomes a generic one. */
export class ExtractionError extends Error {}

/** What to tell the user when the extraction fails. */
export function describeFailure(error: unknown): string {
  if (error instanceof ExtractionError) return error.message;
  if (error instanceof ApiError) {
    if (error.status === 429) return "Gemini is over its rate limit right now. Wait a minute, then try again.";
    if (error.status >= 500) return "Gemini is having trouble right now. Try again in a moment.";
  }
  return "Something went wrong while analyzing the video. Try again.";
}
