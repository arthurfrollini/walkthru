import type { Page, Route } from "@playwright/test";

// The app calls Gemini straight from the browser, so the tests stand in for Google's API:
// the resumable upload, the file status, generateContent and the delete.
const ORIGIN = "https://generativelanguage.googleapis.com";

export const TEST_KEY = "test-gemini-key";

const SCRIPT = {
  title: "Create a purchase order",
  isScreenRecording: true,
  steps: [
    { timestamp: "00:01", action: 'Click "New order"', description: "Open the new purchase order form.", expectedResult: 'The "New order" form opens.' },
    { timestamp: "00:03", action: 'Type "Screws" in "Product"', description: 'Type "Screws" in the Product field.', expectedResult: "The field shows Screws." },
    { timestamp: "00:05", action: 'Click "Save"', description: "Save the purchase order.", expectedResult: 'The message "Order created" appears.' },
  ],
};

export type GeminiAnswer = {
  /** What generateContent returns; the three-step script by default. */
  result?: unknown;
  /** An API error from generateContent instead of a result. */
  error?: { status: number; message: string };
  /** Holds the upload or the analysis for a while. */
  delay?: { at: "upload" | "generate"; ms: number };
};

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "*",
  "access-control-allow-methods": "GET, POST, DELETE, OPTIONS",
  "access-control-expose-headers": "x-goog-upload-url, x-goog-upload-status",
};

const FILE = { name: "files/test-video", uri: `${ORIGIN}/v1beta/files/test-video`, mimeType: "video/mp4", state: "ACTIVE" };

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Answers every Gemini call on the page; `answer` can be changed between uploads. */
export async function mockGemini(page: Page) {
  let answer: GeminiAnswer = {};

  const json = (route: Route, status: number, body: unknown, headers: Record<string, string> = {}) =>
    route.fulfill({ status, headers: { ...CORS, ...headers, "content-type": "application/json" }, body: JSON.stringify(body) });

  await page.route(`${ORIGIN}/**`, async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    // A stopped analysis aborts the request; fulfilling it then throws.
    const reply = (...args: Parameters<typeof json>) => json(...args).catch(() => {});

    if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS }).catch(() => {});
    if (url.pathname === "/upload/v1beta/files") {
      if (request.headers()["x-goog-upload-command"] === "start") {
        return reply(route, 200, {}, { "x-goog-upload-url": `${ORIGIN}/upload/v1beta/files?upload_id=test` });
      }
      if (answer.delay?.at === "upload") await pause(answer.delay.ms);
      return reply(route, 200, { file: FILE }, { "x-goog-upload-status": "final" });
    }
    if (url.pathname.endsWith(":generateContent")) {
      if (answer.delay?.at === "generate") await pause(answer.delay.ms);
      if (answer.error) return reply(route, answer.error.status, { error: { code: answer.error.status, message: answer.error.message } });
      const text = JSON.stringify(answer.result ?? SCRIPT);
      return reply(route, 200, { candidates: [{ content: { role: "model", parts: [{ text }] }, finishReason: "STOP" }] });
    }
    if (url.pathname.startsWith("/v1beta/files/")) return reply(route, 200, request.method() === "DELETE" ? {} : FILE);
    return reply(route, 404, { error: { code: 404, message: "Not mocked" } });
  });

  return {
    answer: (next: GeminiAnswer) => {
      answer = next;
    },
  };
}
