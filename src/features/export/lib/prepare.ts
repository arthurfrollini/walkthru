import type { Script } from "@/features/script";
import { burnHighlight } from "@/features/video";
import type { DocScript, DocStep } from "./build-docx";

async function toImage(dataUrl: string): Promise<NonNullable<DocStep["image"]>> {
  const image = new Image();
  image.src = dataUrl;
  await image.decode();
  const data = await (await fetch(dataUrl)).arrayBuffer();
  return { data, width: image.naturalWidth, height: image.naturalHeight };
}

/** Turns the editor's script into document input: highlights drawn into the screenshots. */
export async function prepareScript(script: Script): Promise<DocScript> {
  const steps = await Promise.all(
    script.steps.map(async (step): Promise<DocStep> => {
      const screenshot =
        step.screenshot && step.highlight ? await burnHighlight(step.screenshot, step.highlight) : step.screenshot;
      return {
        action: step.action,
        description: step.description,
        expectedResult: step.expectedResult,
        image: screenshot ? await toImage(screenshot) : undefined,
      };
    }),
  );
  return { title: script.title, steps };
}
