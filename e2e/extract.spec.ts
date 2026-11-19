import { expect, test } from "@playwright/test";
import { steps, upload } from "./support";

test("turns a recording into steps with screenshots", async ({ page }) => {
  await page.goto("/");
  await upload(page, "recording.mp4");

  await expect(page.getByRole("status")).toContainText(/Uploading|Gemini|AI is watching|Checking|screenshots|ready/);

  const rows = steps(page);
  await expect(rows).toHaveCount(3);
  await expect(page.getByLabel("Test script title")).toHaveValue("Create a purchase order");
  await expect(rows.first().getByLabel("Action", { exact: true })).toHaveValue('Click "New order"');
  await expect(rows.first().getByRole("img")).toHaveAttribute("src", /^data:image\/jpeg/);
  await expect(page.getByText("00:05", { exact: true })).toBeVisible();
});

test("lets the user fix a step's text", async ({ page }) => {
  await page.goto("/");
  await upload(page, "recording.mp4");
  const action = steps(page).nth(1).getByLabel("Action", { exact: true });
  await action.fill('Type "M6 screws" in "Product"');
  await expect(action).toHaveValue('Type "M6 screws" in "Product"');
});

test("rejects a file that is not a video before uploading it", async ({ page }) => {
  let uploaded = false;
  page.on("request", (r) => {
    if (r.url().endsWith("/api/extract")) uploaded = true;
  });
  await page.goto("/");
  await upload(page, "notes.txt");
  await expect(page.getByRole("alert").filter({ hasText: '"notes.txt" is not a video' })).toBeVisible();
  expect(uploaded).toBe(false);
  await expect(page.getByRole("button", { name: "Choose a video" })).toBeVisible();
});

test("shows the server's error and lets the user try again", async ({ page }) => {
  await page.route("/api/extract", (route) =>
    route.fulfill({ contentType: "application/x-ndjson", body: '{"type":"stage","stage":"uploading"}\n{"type":"error","message":"Gemini could not read this video."}\n' }),
  );
  await page.goto("/");
  await upload(page, "recording.mp4");
  await expect(page.getByRole("alert").filter({ hasText: "Gemini could not read this video." })).toBeVisible();

  await page.unroute("/api/extract");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(steps(page)).toHaveCount(3);
});

test("while it works, shows the video and the time so far, then says Done before opening the script", async ({ page }) => {
  await page.route("/api/extract", async (route) => {
    await new Promise((r) => setTimeout(r, 1500));
    await route.continue();
  });
  await page.goto("/");
  await upload(page, "recording.mp4");

  await expect(page.getByText("recording.mp4")).toBeVisible();
  await expect(page.getByText("It usually takes 20 to 60.")).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "Analysis progress" })).toBeVisible();
  await expect(page.getByRole("status")).toContainText("Done. 3 steps ready to review.");
  await expect(page.getByRole("dialog", { name: "Analysis complete" })).toBeVisible();
  await expect(page).toHaveURL(/\/script$/);
  await expect(page.getByText("recording.mp4")).toBeHidden();
});
