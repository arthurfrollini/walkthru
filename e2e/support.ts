import { expect, test as base, type Page } from "@playwright/test";
import { resolve } from "node:path";
import { mockGemini, TEST_KEY } from "./gemini";

export { expect };

/** Every test starts with a saved Gemini key and a stand-in for Google's API. */
export const test = base.extend<{ gemini: Awaited<ReturnType<typeof mockGemini>> }>({
  gemini: [
    async ({ page }, use) => {
      await page.addInitScript((key) => localStorage.setItem("walkthru:gemini-api-key", key), TEST_KEY);
      await use(await mockGemini(page));
    },
    { auto: true },
  ],
});

export const fixture = (name: string) => resolve(__dirname, "fixtures", name);

/** Opens the upload dialog from the landing and picks a file. */
export async function upload(page: Page, name: string) {
  await page.getByRole("button", { name: "Upload a recording" }).click();
  await page.getByRole("dialog", { name: "Upload a screen recording" }).getByTestId("video-input").setInputFiles(fixture(name));
}

/** Uploads the fixture recording and waits for the three steps. */
export async function loadScript(page: Page) {
  await page.goto("/");
  await upload(page, "recording.mp4");
  await expect(steps(page)).toHaveCount(3);
}

export const steps = (page: Page) => page.getByRole("list", { name: "Steps" }).getByRole("listitem");
export const actions = (page: Page) => steps(page).getByLabel("Action", { exact: true });
