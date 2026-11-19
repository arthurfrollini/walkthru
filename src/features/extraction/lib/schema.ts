import { z } from "zod";
import type { Step } from "@/features/script";

// What Gemini returns. Kept apart from the editable Step so the model's
// shape can change without touching the editor.
export const extractionSchema = z.object({
  title: z.string(),
  isScreenRecording: z.boolean(),
  problem: z.string().optional(),
  steps: z.array(
    z.object({
      timestamp: z.string(),
      action: z.string(),
      description: z.string(),
      expectedResult: z.string(),
    }),
  ),
});

export type Extraction = z.infer<typeof extractionSchema>;

export const extractionJsonSchema = z.toJSONSchema(extractionSchema);

/** "01:05", "1:05.5", "00:01:05" or "65" → seconds. NaN when unreadable. */
export function parseTimestamp(raw: string): number {
  const pieces = raw.trim().split(":");
  const parts = pieces.map(Number);
  if (pieces.length > 3 || pieces.some((p) => p.trim() === "") || parts.some((p) => !Number.isFinite(p) || p < 0)) {
    return Number.NaN;
  }
  return parts.reduce((total, part) => total * 60 + part, 0);
}

/** Turns the model's answer into editor steps, clamped to the video and in time order. */
export function toSteps(extraction: Extraction, duration: number): Step[] {
  return extraction.steps
    .map((s) => {
      const parsed = parseTimestamp(s.timestamp);
      const time = Number.isFinite(parsed) ? Math.min(Math.max(parsed, 0), Math.max(duration - 0.1, 0)) : 0;
      return {
        id: crypto.randomUUID(),
        time,
        action: s.action.trim(),
        description: s.description.trim(),
        expectedResult: s.expectedResult.trim(),
      };
    })
    .sort((a, b) => a.time - b.time);
}
