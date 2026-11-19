import { expect, test } from "@playwright/test";
import { actions, loadScript, steps, upload } from "./support";

test("moves steps with the buttons and with Alt+arrows, keeping focus", async ({ page }) => {
  await loadScript(page);
  await page.getByRole("group", { name: "Step 1 actions" }).getByRole("button", { name: "Move down" }).click();
  await expect(actions(page).nth(0)).toHaveValue('Type "Screws" in "Product"');
  await expect(actions(page).nth(1)).toHaveValue('Click "New order"');

  await actions(page).nth(1).focus();
  await page.keyboard.press("Alt+ArrowUp");
  await expect(actions(page).nth(0)).toHaveValue('Click "New order"');
  await expect(actions(page).nth(0)).toBeFocused();
});

test("adds a step below another, with that step's screenshot", async ({ page }) => {
  await loadScript(page);
  await page.getByRole("group", { name: "Step 2 actions" }).getByRole("button", { name: "Add step below" }).click();
  await expect(steps(page)).toHaveCount(4);
  const added = steps(page).nth(2);
  await expect(added.getByLabel("Action", { exact: true })).toHaveValue("");
  await expect(added.getByRole("img")).toHaveAttribute("src", /^data:image\/jpeg/);
});

test("asks before deleting a step", async ({ page }) => {
  await loadScript(page);
  const deleteStep = page.getByRole("group", { name: "Step 1 actions" }).getByRole("button", { name: "Delete" });

  await deleteStep.click();
  await expect(page.getByRole("alertdialog", { name: "Delete step 1?" })).toBeVisible();
  // Radix listens for Escape once the dialog has taken focus; a key pressed earlier is not for it.
  await expect(page.getByRole("button", { name: "Cancel" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(steps(page)).toHaveCount(3);
  await expect(deleteStep).toBeFocused();

  await deleteStep.click();
  await page.getByRole("button", { name: "Delete step" }).click();
  await expect(steps(page)).toHaveCount(2);
  await expect(actions(page).first()).toHaveValue('Type "Screws" in "Product"');
});

test("an empty result is an error: it explains why, offers Start over and saves nothing", async ({ page }) => {
  await page.route("/api/extract", (route) =>
    route.fulfill({
      contentType: "application/x-ndjson",
      body:
        JSON.stringify({
          type: "result",
          extraction: { title: "", isScreenRecording: false, problem: "The video shows a static slide.", steps: [] },
        }) + "\n",
    }),
  );
  await page.goto("/");
  await upload(page, "recording.mp4");

  const dialog = page.getByRole("dialog", { name: "No steps found" });
  await expect(dialog.getByRole("alert")).toContainText("The video shows a static slide.");
  await expect(page).toHaveURL(/\/$/);

  await dialog.getByRole("button", { name: "Start over" }).click();
  await expect(page.getByRole("dialog", { name: "Upload a screen recording" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("button", { name: "Upload a recording" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Test script in progress" })).toBeHidden();
});

test("drags a step to a new place by its handle, or moves it with the arrow keys there", async ({ page }) => {
  await loadScript(page);
  const handle = page.getByRole("button", { name: /Drag to reorder step 1/ });
  const from = (await handle.boundingBox())!;
  const target = (await steps(page).nth(2).boundingBox())!;

  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2, target.y + target.height / 2, { steps: 20 });
  await page.mouse.up();
  await expect(actions(page).nth(2)).toHaveValue('Click "New order"');

  const moved = page.getByRole("button", { name: /Drag to reorder step 3/ });
  await moved.focus();
  await page.keyboard.press("ArrowUp");
  await expect(actions(page).nth(1)).toHaveValue('Click "New order"');
  await expect(page.getByRole("button", { name: /Drag to reorder step 2/ })).toBeFocused();
});
