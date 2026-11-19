import JSZip from "jszip";
import { Packer } from "docx";
import { describe, expect, it } from "vitest";
import { buildDocument, fileName, type DocScript } from "./build-docx";

// The document only embeds the bytes; docx stores identical images once, so each differs.
const jpeg = (n: number) => ({ data: new Uint8Array([0xff, 0xd8, n, 0xff, 0xd9]), width: 1280, height: 720 });

async function unpack(script: DocScript) {
  const zip = await JSZip.loadAsync(await Packer.toBuffer(buildDocument(script)));
  const xml = await zip.file("word/document.xml")!.async("string");
  const media = Object.keys(zip.files).filter((name) => name.startsWith("word/media/"));
  return { xml, media };
}

describe("buildDocument", () => {
  it("writes the title, the header and one row per step with its text", async () => {
    const { xml } = await unpack({
      title: "Create a purchase order",
      steps: [
        { action: 'Click "New order"', description: "Open the form.", expectedResult: "The form opens." },
        { action: 'Click "Save"', description: "", expectedResult: "Order created." },
      ],
    });
    for (const expected of ["Create a purchase order", "Expected result", "Pass / Fail", "Click &quot;New order&quot;", "Open the form.", "Order created."]) {
      expect(xml).toContain(expected);
    }
  });

  it("embeds one image per step that has a screenshot", async () => {
    const { media } = await unpack({
      title: "t",
      steps: [
        { action: "a", description: "", expectedResult: "", image: jpeg(1) },
        { action: "b", description: "", expectedResult: "" },
        { action: "c", description: "", expectedResult: "", image: jpeg(2) },
      ],
    });
    expect(media).toHaveLength(2);
  });
});

describe("fileName", () => {
  it("slugs the title and falls back when it is empty", () => {
    expect(fileName("Criar pedido de compra (SAP)")).toBe("criar-pedido-de-compra-sap.docx");
    expect(fileName("  ")).toBe("test-script.docx");
  });
});
