import { expect, test } from "@playwright/test";
import JSZip from "jszip";
import { readFile } from "node:fs/promises";
import { actions, loadScript } from "./support";

test("exports the edited script to Word with one screenshot per step", async ({ page }) => {
  await loadScript(page);
  await page.getByLabel("Test script title").fill("Criar pedido de compra");
  await actions(page).nth(1).fill('Type "M6 screws" in "Product"');

  const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export to Word" }).click()]);
  expect(file.suggestedFilename()).toBe("criar-pedido-de-compra.docx");

  const zip = await JSZip.loadAsync(await readFile(await file.path()));
  const xml = await zip.file("word/document.xml")!.async("string");
  expect(xml).toContain("Criar pedido de compra");
  expect(xml).toContain("Type &quot;M6 screws&quot; in &quot;Product&quot;");
  expect(xml).toContain("Pass / Fail");
  expect(Object.keys(zip.files).filter((name) => name.startsWith("word/media/"))).toHaveLength(3);
});
