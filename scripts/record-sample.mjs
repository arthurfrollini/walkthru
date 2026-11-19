// Records a fake "create a purchase order" screen recording with Playwright,
// for trying the app without the example videos.
import { chromium } from "@playwright/test";
import { copyFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

const out = resolve(process.argv[2] ?? "samples/purchase-order.webm");
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: "samples/.raw", size: { width: 1280, height: 720 } } });
const page = await context.newPage();
await page.goto("file://" + resolve("e2e/fixtures/app/erp.html"));
const wait = (ms) => page.waitForTimeout(ms);
await wait(1200);
await page.click("#purchasing"); await wait(1200);
await page.click("#new"); await wait(1500);
await page.selectOption("#supplier", { label: "Bolt & Nut Co." }); await wait(1200);
await page.click("#product"); await page.keyboard.type("M6 screws", { delay: 120 }); await wait(1000);
await page.click("#qty"); await page.keyboard.type("500", { delay: 150 }); await wait(1000);
await page.click("#save"); await wait(2500);
const video = page.video();
await context.close();
mkdirSync("samples", { recursive: true });
copyFileSync(await video.path(), out);
await browser.close();
console.log(out);
