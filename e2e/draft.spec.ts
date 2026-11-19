import { expect, test } from "@playwright/test";
import { actions, loadScript, steps } from "./support";

test("a reload brings back the script, its screenshots and the video", async ({ page }) => {
  await loadScript(page);
  await page.getByLabel("Test script title").fill("Criar pedido de compra");
  await actions(page).first().fill('Click "Novo pedido"');
  await page.waitForTimeout(600);

  await page.reload();
  await expect(page.getByLabel("Test script title")).toHaveValue("Criar pedido de compra");
  await expect(steps(page)).toHaveCount(3);
  await expect(actions(page).first()).toHaveValue('Click "Novo pedido"');
  await expect(steps(page).first().getByRole("img")).toHaveAttribute("src", /^data:image\/jpeg/);

  // The restored video still feeds the frame picker.
  await page.getByRole("button", { name: "Change screenshot for step 1" }).click();
  const picker = page.getByRole("dialog", { name: "Screenshot for step 1" });
  await picker.getByRole("button", { name: "+0.5s" }).click();
  await page.getByRole("button", { name: "Use this frame" }).click();
  await expect(picker).toBeHidden();
});

test("start over asks first, then clears the draft", async ({ page }) => {
  await loadScript(page);
  await page.waitForTimeout(600);

  await page.getByRole("button", { name: "Start over" }).click();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(steps(page)).toHaveCount(3);

  await page.getByRole("button", { name: "Start over" }).click();
  await page.getByRole("button", { name: "Delete and start over" }).click();
  await expect(page.getByRole("button", { name: "Choose a video" })).toBeVisible();
  await expect(steps(page)).toHaveCount(0);

  await page.reload();
  await expect(page.getByRole("button", { name: "Upload a recording" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Test script in progress" })).toBeHidden();
  await expect(steps(page)).toHaveCount(0);
});
