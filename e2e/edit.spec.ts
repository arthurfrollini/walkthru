import { expect, test } from "@playwright/test";
import { actions, fixture, loadScript } from "./support";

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
  await expect(page.getByRole("listitem")).toHaveCount(4);
  const added = page.getByRole("listitem").nth(2);
  await expect(added.getByLabel("Action", { exact: true })).toHaveValue("");
  await expect(added.getByRole("img")).toHaveAttribute("src", /^data:image\/jpeg/);
});

test("asks before deleting a step", async ({ page }) => {
  await loadScript(page);
  const deleteStep = page.getByRole("group", { name: "Step 1 actions" }).getByRole("button", { name: "Delete" });

  await deleteStep.click();
  await expect(page.getByRole("alertdialog", { name: "Delete step 1?" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listitem")).toHaveCount(3);
  await expect(deleteStep).toBeFocused();

  await deleteStep.click();
  await page.getByRole("button", { name: "Delete step" }).click();
  await expect(page.getByRole("listitem")).toHaveCount(2);
  await expect(actions(page).first()).toHaveValue('Type "Screws" in "Product"');
});

test("explains an empty result and lets the user write steps by hand", async ({ page }) => {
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
  await page.getByTestId("video-input").setInputFiles(fixture("recording.mp4"));
  await expect(page.getByRole("alert").filter({ hasText: "No steps found. The video shows a static slide." })).toBeVisible();

  await page.getByRole("button", { name: "Add a step" }).click();
  await expect(page.getByRole("listitem")).toHaveCount(1);
});
