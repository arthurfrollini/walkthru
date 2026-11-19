import { expect, type Page } from "@playwright/test";
import { resolve } from "node:path";

export const fixture = (name: string) => resolve(__dirname, "fixtures", name);

/** Uploads the fixture recording and waits for the fake Gemini's three steps. */
export async function loadScript(page: Page) {
  await page.goto("/");
  await page.getByTestId("video-input").setInputFiles(fixture("recording.mp4"));
  await expect(steps(page)).toHaveCount(3);
}

export const steps = (page: Page) => page.getByRole("list", { name: "Steps" }).getByRole("listitem");
export const actions = (page: Page) => steps(page).getByLabel("Action", { exact: true });
