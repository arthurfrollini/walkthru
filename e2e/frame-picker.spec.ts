import { expect, test } from "@playwright/test";
import { loadScript, steps } from "./support";

test("re-picks a step's screenshot from another moment and boxes the click", async ({ page }) => {
  await loadScript(page);
  const step = steps(page).first();
  const before = await step.getByRole("img").getAttribute("src");

  await step.getByRole("button", { name: "Change screenshot for step 1" }).click();
  const dialog = page.getByRole("dialog", { name: "Screenshot for step 1" });
  await expect(dialog).toBeVisible();

  const position = dialog.getByRole("slider", { name: "Video position" });
  await position.focus();
  for (let i = 0; i < 20; i++) await page.keyboard.press("ArrowRight");
  await expect(position).toHaveAttribute("aria-valuetext", "00:03");
  await dialog.getByRole("button", { name: "+0.5s" }).click();

  const area = dialog.getByTestId("highlight-area");
  const box = (await area.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.4, { steps: 5 });
  await page.mouse.up();
  await expect(dialog.getByTestId("highlight-box")).toBeVisible();

  await dialog.getByRole("button", { name: "Use this frame" }).click();
  await expect(dialog).toBeHidden();
  await expect(step.getByText("00:03", { exact: true })).toBeVisible();
  await expect(step.getByTestId("highlight-box")).toBeVisible();
  await expect(step.getByRole("img")).not.toHaveAttribute("src", before!);
  await expect(step.getByRole("button", { name: "Change screenshot for step 1" })).toBeFocused();
});

test("cancelling keeps the screenshot as it was", async ({ page }) => {
  await loadScript(page);
  const step = steps(page).first();
  const before = await step.getByRole("img").getAttribute("src");

  await step.getByRole("button", { name: "Change screenshot for step 1" }).click();
  const dialog = page.getByRole("dialog", { name: "Screenshot for step 1" });
  await dialog.getByRole("button", { name: "+0.5s" }).click();
  await page.keyboard.press("Escape");

  await expect(dialog).toBeHidden();
  await expect(step.getByRole("img")).toHaveAttribute("src", before!);
  await expect(step.getByText("00:01", { exact: true })).toBeVisible();
});
