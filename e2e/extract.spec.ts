import { expect, test } from "@playwright/test";
import { resolve } from "node:path";

const fixture = (name: string) => resolve(__dirname, "fixtures", name);

test("turns a recording into steps with screenshots", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("video-input").setInputFiles(fixture("recording.mp4"));

  await expect(page.getByRole("status")).toContainText(/Uploading|Gemini|AI is watching|Checking|screenshots/);

  const steps = page.getByRole("listitem");
  await expect(steps).toHaveCount(3);
  await expect(page.getByLabel("Test script title")).toHaveValue("Create a purchase order");
  await expect(steps.first().getByLabel("Action")).toHaveValue('Click "New order"');
  await expect(steps.first().getByRole("img")).toHaveAttribute("src", /^data:image\/jpeg/);
  await expect(page.getByText("Step 3 at 00:05")).toBeVisible();
});

test("lets the user fix a step's text", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("video-input").setInputFiles(fixture("recording.mp4"));
  const action = page.getByRole("listitem").nth(1).getByLabel("Action");
  await action.fill('Type "M6 screws" in "Product"');
  await expect(action).toHaveValue('Type "M6 screws" in "Product"');
});

test("rejects a file that is not a video before uploading it", async ({ page }) => {
  let uploaded = false;
  page.on("request", (r) => {
    if (r.url().endsWith("/api/extract")) uploaded = true;
  });
  await page.goto("/");
  await page.getByTestId("video-input").setInputFiles(fixture("notes.txt"));
  await expect(page.getByRole("alert").filter({ hasText: '"notes.txt" is not a video' })).toBeVisible();
  expect(uploaded).toBe(false);
  await expect(page.getByRole("button", { name: "Choose a video" })).toBeVisible();
});

test("shows the server's error and lets the user try again", async ({ page }) => {
  await page.route("/api/extract", (route) =>
    route.fulfill({ contentType: "application/x-ndjson", body: '{"type":"stage","stage":"uploading"}\n{"type":"error","message":"Gemini could not read this video."}\n' }),
  );
  await page.goto("/");
  await page.getByTestId("video-input").setInputFiles(fixture("recording.mp4"));
  await expect(page.getByRole("alert").filter({ hasText: "Gemini could not read this video." })).toBeVisible();

  await page.unroute("/api/extract");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("listitem")).toHaveCount(3);
});
