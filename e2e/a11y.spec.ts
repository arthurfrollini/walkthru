import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { loadScript, upload } from "./support";

// WCAG 2.1 A and AA rules, on every screen a user goes through. With a dialog open, only the
// top dialog is checked: the page behind sits under the overlay, inert, and axe would measure its
// contrast through the dimmed backdrop.
async function violations(page: Page, within?: string) {
  const builder = new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]);
  if (within) builder.include(within);
  const { violations } = await builder.analyze();
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
}

test("the landing has no accessibility violations", async ({ page }) => {
  await page.goto("/");
  // Let the entrance fade finish; mid-fade the text is half transparent.
  await page.waitForTimeout(1200);
  expect(await violations(page)).toEqual([]);
});

test("the upload dialog has no accessibility violations", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Upload a recording" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(await violations(page, '[role="dialog"]')).toEqual([]);
});

test("the analysis has no accessibility violations", async ({ page }) => {
  await page.route("/api/extract", async (route) => {
    await new Promise((r) => setTimeout(r, 3000));
    await route.continue().catch(() => {});
  });
  await page.goto("/");
  await upload(page, "recording.mp4");
  await expect(page.getByRole("progressbar", { name: "Analysis progress" })).toBeVisible();
  // The stage message cross-fades (250 ms) when the stage changes, and Motion runs the fade
  // outside the style attribute; mid-fade, axe would measure a half-transparent colour.
  await expect(page.getByText("Uploading the recording")).toBeVisible();
  await page.waitForTimeout(600);
  expect(await violations(page, '[role="dialog"]')).toEqual([]);
  await expect(page.getByLabel("Recording being analyzed: recording.mp4")).toBeVisible();
});

test("the editor and the frame picker have no accessibility violations", async ({ page }) => {
  await loadScript(page);
  expect(await violations(page, '[role="dialog"]')).toEqual([]);
  await page.getByRole("button", { name: "Change screenshot for step 1" }).click();
  await expect(page.getByRole("dialog", { name: "Screenshot for step 1" })).toBeVisible();
  expect(await violations(page, '[data-dialog="frame-picker"]')).toEqual([]);
});

test("buttons show the pointer cursor", async ({ page }) => {
  await page.goto("/");
  const cursor = await page.getByRole("button", { name: "Upload a recording" }).evaluate((el) => getComputedStyle(el).cursor);
  expect(cursor).toBe("pointer");
});

test("drag handles show the open hand", async ({ page }) => {
  await loadScript(page);
  const cursor = await page.getByRole("button", { name: /Drag to reorder step 1/ }).evaluate((el) => getComputedStyle(el).cursor);
  expect(cursor).toBe("grab");
});
