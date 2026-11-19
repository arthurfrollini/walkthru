import type { Extraction } from "./lib/schema";

export type Stage = "uploading" | "processing" | "analyzing";

/** One line of the NDJSON stream /api/extract answers with. */
export type ExtractEvent =
  | { type: "stage"; stage: Stage }
  | { type: "result"; extraction: Extraction }
  | { type: "error"; message: string };
