import type { Extraction } from "../lib/schema";
import type { Stage } from "../types";

// GEMINI_FAKE=1 answers with this script, so end-to-end tests are fast and
// do not spend API quota. GEMINI_FAKE_RESULT=error|empty covers the bad paths.
const STEPS: Extraction["steps"] = [
  { timestamp: "00:01", action: 'Click "New order"', description: "Open the new purchase order form.", expectedResult: 'The "New order" form opens.' },
  { timestamp: "00:03", action: 'Type "Screws" in "Product"', description: 'Type "Screws" in the Product field.', expectedResult: "The field shows Screws." },
  { timestamp: "00:05", action: 'Click "Save"', description: "Save the purchase order.", expectedResult: 'The message "Order created" appears.' },
];

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function fakeExtraction(onStage: (stage: Stage) => void): Promise<Extraction> {
  for (const stage of ["uploading", "processing", "analyzing"] as const) {
    onStage(stage);
    await pause(150);
  }
  const mode = process.env.GEMINI_FAKE_RESULT;
  if (mode === "error") throw new Error("fake failure");
  if (mode === "empty") {
    return { title: "", isScreenRecording: false, problem: "The video shows a static slide with no actions.", steps: [] };
  }
  return { title: "Create a purchase order", isScreenRecording: true, steps: STEPS };
}
