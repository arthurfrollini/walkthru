import { TEST_KEY } from "./gemini";
import { expect, fixture, steps, test, upload } from "./support";

test("turns a recording into steps with screenshots, sending the key only to Google", async ({ page }) => {
  const keyedHosts = new Set<string>();
  page.on("request", (r) => {
    if (r.headers()["x-goog-api-key"] === TEST_KEY) keyedHosts.add(new URL(r.url()).host);
  });
  await page.goto("/");
  await upload(page, "recording.mp4");

  await expect(page.getByRole("status")).toContainText(/Uploading|Gemini|AI is watching|Checking|screenshots|ready/);

  const rows = steps(page);
  await expect(rows).toHaveCount(3);
  await expect(page.getByLabel("Test script title")).toHaveValue("Create a purchase order");
  await expect(rows.first().getByLabel("Action", { exact: true })).toHaveValue('Click "New order"');
  await expect(rows.first().getByRole("img")).toHaveAttribute("src", /^data:image\/jpeg/);
  await expect(page.getByText("00:05", { exact: true })).toBeVisible();
  expect([...keyedHosts]).toEqual(["generativelanguage.googleapis.com"]);
});

test("asks for a Gemini key before the first upload, and a rejected key says so", async ({ page, gemini }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Upload a recording" }).click();
  const dialog = page.getByRole("dialog", { name: "Upload a screen recording" });
  await dialog.getByRole("button", { name: "Remove key" }).click();
  await expect(dialog.getByRole("button", { name: "Choose a video" })).toBeHidden();
  await expect(dialog.getByRole("link", { name: "Get a free key in Google AI Studio" })).toHaveAttribute("href", /aistudio\.google\.com/);

  await dialog.getByLabel("Gemini API key").fill("not-a-real-key");
  await dialog.getByRole("button", { name: "Save key" }).click();
  await expect(dialog.getByRole("button", { name: "Choose a video" })).toBeVisible();

  gemini.answer({ error: { status: 400, message: "API key not valid. Please pass a valid API key." } });
  await dialog.getByTestId("video-input").setInputFiles(fixture("recording.mp4"));
  await expect(page.getByRole("alert").filter({ hasText: "Gemini rejected your API key." })).toBeVisible();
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
    if (r.url().includes("generativelanguage.googleapis.com")) uploaded = true;
  });
  await page.goto("/");
  await upload(page, "notes.txt");
  await expect(page.getByRole("alert").filter({ hasText: '"notes.txt" is not a video' })).toBeVisible();
  expect(uploaded).toBe(false);
  await expect(page.getByRole("button", { name: "Choose a video" })).toBeVisible();
});

test("shows Gemini's error and lets the user try again", async ({ page, gemini }) => {
  gemini.answer({ error: { status: 503, message: "The model is overloaded." } });
  await page.goto("/");
  await upload(page, "recording.mp4");
  await expect(page.getByRole("alert").filter({ hasText: "Gemini is having trouble right now." })).toBeVisible();

  gemini.answer({});
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(steps(page)).toHaveCount(3);
});

test("while it works, shows the video and the time so far, then says Done before opening the script", async ({ page, gemini }) => {
  gemini.answer({ delay: { at: "generate", ms: 1500 } });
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
