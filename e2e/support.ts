import { expect, type Page } from "@playwright/test";
import { resolve } from "node:path";

export const fixture = (name: string) => resolve(__dirname, "fixtures", name);

/** Uploads the fixture recording and waits for the fake Gemini's three steps. */
export async function loadScript(page: Page) {
  await page.goto("/");
  await page.getByTestId("video-input").setInputFiles(fixture("recording.mp4"));
  await expect(page.getByRole("listitem")).toHaveCount(3);
}

export const actions = (page: Page) => page.getByRole("listitem").getByLabel("Action", { exact: true });
