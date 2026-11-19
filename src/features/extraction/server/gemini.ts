import "server-only";
import { GoogleGenAI, FileState, createPartFromUri } from "@google/genai";
import { extractionJsonSchema, extractionSchema, type Extraction } from "../lib/schema";
import type { Stage } from "../types";
import { ExtractionError } from "./errors";
import { fakeExtraction } from "./fake";

export const MODEL = process.env.GEMINI_MODEL ?? "gemini-3.8-flash";

// Two frames a second: clicks in business apps are quick, and the default of
// one frame a second puts timestamps up to a second off. Videos are under
// three minutes, so the token cost stays small.
const FPS = 2;
const POLL_MS = 1500;
const PROCESSING_TIMEOUT_MS = 120_000;

const PROMPT = `You are documenting a business process from a screen recording, for a "test script":
a list of steps another person follows to repeat the process in the same software.

Return one step per user action that moves the process forward: a click on a button, link, tab or menu item,
typing into a field, choosing an option, submitting a form. Merge trivial sub-actions (clicking into a field and then typing)
into one step. Skip idle mouse movement, scrolling with no purpose and accidental clicks that were undone.

For each step:
- timestamp: "MM:SS.s", the moment the action happens, when the target element is visible on screen
  (just before the click lands, or once the typed value is fully visible). This frame becomes the step's screenshot.
- action: short imperative instruction naming the exact UI label in quotes, e.g. Click "Create Purchase Order".
- description: what to do in detail, including any values typed or selected, exactly as shown on screen.
- expectedResult: what the software shows after the action, e.g. The "Purchase Order" form opens.

title: a short name for the whole process, e.g. "Create a purchase order".

If the video is not a screen recording of someone using software, or shows no actions, set isScreenRecording
accordingly, return no steps and explain why in problem.`;


export async function extractSteps(
  video: Blob,
  mimeType: string,
  onStage: (stage: Stage) => void,
  signal?: AbortSignal,
): Promise<Extraction> {
  if (process.env.GEMINI_FAKE === "1") return fakeExtraction(onStage);

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new ExtractionError("The server is missing GEMINI_API_KEY.");
  const ai = new GoogleGenAI({ apiKey });

  onStage("uploading");
  const uploaded = await ai.files.upload({ file: video, config: { mimeType } });
  const name = uploaded.name!;

  try {
    onStage("processing");
    let file = uploaded;
    const started = Date.now();
    while (file.state === FileState.PROCESSING) {
      if (Date.now() - started > PROCESSING_TIMEOUT_MS) {
        throw new ExtractionError("Gemini took too long to process the video. Try again.");
      }
      await new Promise((r) => setTimeout(r, POLL_MS));
      signal?.throwIfAborted();
      file = await ai.files.get({ name });
    }
    if (file.state === FileState.FAILED) {
      throw new ExtractionError("Gemini could not read this video. Check that it plays, then try again.");
    }

    signal?.throwIfAborted();
    onStage("analyzing");
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [
        {
          role: "user",
          parts: [
            { ...createPartFromUri(file.uri!, file.mimeType ?? mimeType), videoMetadata: { fps: FPS } },
            { text: PROMPT },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseJsonSchema: extractionJsonSchema,
        temperature: 0.2,
        abortSignal: signal,
      },
    });

    const text = response.text;
    if (!text) throw new ExtractionError("Gemini returned an empty answer. Try again.");
    let json: unknown;
    try {
      json = JSON.parse(text);
    } catch {
      throw new ExtractionError("Gemini returned steps in an unexpected shape. Try again.");
    }
    const parsed = extractionSchema.safeParse(json);
    if (!parsed.success) throw new ExtractionError("Gemini returned steps in an unexpected shape. Try again.");
    return parsed.data;
  } finally {
    // The video is only needed for this one call.
    await ai.files.delete({ name }).catch(() => {});
  }
}
