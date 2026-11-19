import { expect, test } from "@playwright/test";
import { actions, loadScript, steps, upload } from "./support";

test("the script gets its own address, and closing returns to the landing with a way back", async ({ page }) => {
  await loadScript(page);
  await expect(page).toHaveURL(/\/script$/);
  await actions(page).first().fill('Click "Novo pedido"');

  await page.getByRole("dialog", { name: "Test script" }).getByRole("button", { name: "Close" }).click();
  await expect(page).toHaveURL(/\/$/);
  const resume = page.getByRole("region", { name: "Test script in progress" });
  await expect(resume).toContainText("Create a purchase order");
  await expect(resume).toContainText("3 steps");

  await resume.getByRole("button", { name: "Open test script" }).click();
  await expect(page).toHaveURL(/\/script$/);
  await expect(actions(page).first()).toHaveValue('Click "Novo pedido"');
});

test("clicking outside the workspace closes it", async ({ page }) => {
  await loadScript(page);
  await page.mouse.click(4, 4);
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("region", { name: "Test script in progress" })).toBeVisible();
});

test("start over from the landing clears the script", async ({ page }) => {
  await loadScript(page);
  await page.mouse.click(4, 4);
  await page.getByRole("region", { name: "Test script in progress" }).getByRole("button", { name: "Start over" }).click();
  await page.getByRole("button", { name: "Delete and start over" }).click();
  await expect(page.getByRole("dialog", { name: "Upload a screen recording" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Upload a recording" })).toBeVisible();
});

test("closing during the analysis asks first, and stopping cancels the request", async ({ page }) => {
  let aborted = false;
  page.on("requestfailed", (request) => {
    if (request.url().endsWith("/api/extract")) aborted = true;
  });
  await page.route("/api/extract", async (route) => {
    await new Promise((r) => setTimeout(r, 4000));
    await route.continue().catch(() => {});
  });
  await page.goto("/");
  await upload(page, "recording.mp4");
  const workspace = page.getByRole("dialog", { name: "Analyzing the recording" });
  await expect(workspace).toBeVisible();
  await expect(workspace.getByRole("button", { name: "Close" })).toBeFocused();

  await page.keyboard.press("Escape");
  const confirm = page.getByRole("alertdialog", { name: "Stop the analysis?" });
  await expect(confirm).toBeVisible();
  await confirm.getByRole("button", { name: "Cancel" }).click();
  await expect(workspace).toBeVisible();

  await page.mouse.click(4, 4);
  await expect(confirm).toBeVisible();
  await confirm.getByRole("button", { name: "Stop and close" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("button", { name: "Upload a recording" })).toBeVisible();
  await expect(steps(page)).toHaveCount(0);
  await expect.poll(() => aborted).toBe(true);
});

test("a reload at /script with no script goes back to the landing", async ({ page }) => {
  await page.goto("/script");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("button", { name: "Upload a recording" })).toBeVisible();
});
