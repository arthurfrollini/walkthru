import { ApiError } from "@google/genai";

/** Thrown with a message the user can act on; anything else becomes a generic one. */
export class ExtractionError extends Error {}

/** What to tell the user when the extraction fails. */
export function describeFailure(error: unknown): string {
  if (error instanceof ExtractionError) return error.message;
  if (error instanceof ApiError) {
    if (error.status === 429) return "Your Gemini key is over its rate limit. Wait a minute, then try again.";
    if (error.status >= 500) return "Gemini is having trouble right now. Try again in a moment.";
    if (error.status === 401 || error.status === 403 || /api key/i.test(error.message)) {
      return "Gemini rejected your API key. Remove it, paste a valid one, then try again.";
    }
  }
  // fetch rejects with a TypeError when the network is down or the request is blocked.
  if (error instanceof TypeError && /fetch|network|load failed/i.test(error.message)) {
    return "Could not reach Gemini. Check your connection and try again.";
  }
  return "Something went wrong while analyzing the video. Try again.";
}
