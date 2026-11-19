import {
  BorderStyle,
  Document,
  HeadingLevel,
  ImageRun,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";

/** A step ready for the document: its screenshot already has the highlight drawn in. */
export type DocStep = {
  action: string;
  description: string;
  expectedResult: string;
  image?: { data: ArrayBuffer | Uint8Array; width: number; height: number };
};

export type DocScript = { title: string; steps: DocStep[] };

// Width of the screenshot in the document, in pixels at 96 dpi: fits the table on an A4 page with default margins.
const IMAGE_WIDTH = 560;
const HEADER_FILL = "E5E7EB";
const COLUMNS = ["#", "Step", "Expected result", "Pass / Fail"];
const COLUMN_WIDTHS = [6, 47, 35, 12];

const border = { style: BorderStyle.SINGLE, size: 4, color: "9CA3AF" };
const borders = { top: border, bottom: border, left: border, right: border };

function cell(children: Paragraph[], width: number, columnSpan?: number, fill?: string) {
  return new TableCell({
    children,
    columnSpan,
    borders,
    width: { size: width, type: WidthType.PERCENTAGE },
    margins: { top: 80, bottom: 80, left: 100, right: 100 },
    shading: fill ? { type: ShadingType.CLEAR, fill, color: "auto" } : undefined,
  });
}

function text(value: string, bold = false) {
  return new Paragraph({ children: [new TextRun({ text: value, bold })] });
}

function stepRows(step: DocStep, number: number): TableRow[] {
  const rows = [
    new TableRow({
      cantSplit: true,
      children: [
        cell([text(String(number), true)], COLUMN_WIDTHS[0]),
        cell([text(step.action || "(no action)", true), ...(step.description ? [text(step.description)] : [])], COLUMN_WIDTHS[1]),
        cell([text(step.expectedResult)], COLUMN_WIDTHS[2]),
        cell([text("")], COLUMN_WIDTHS[3]),
      ],
    }),
  ];
  if (step.image) {
    const height = Math.round((IMAGE_WIDTH * step.image.height) / step.image.width);
    rows.push(
      new TableRow({
        cantSplit: true,
        children: [
          cell(
            [new Paragraph({ children: [new ImageRun({ type: "jpg", data: step.image.data, transformation: { width: IMAGE_WIDTH, height } })] })],
            100,
            COLUMNS.length,
          ),
        ],
      }),
    );
  }
  return rows;
}

export function buildDocument(script: DocScript): Document {
  const header = new TableRow({
    tableHeader: true,
    children: COLUMNS.map((name, i) => cell([text(name, true)], COLUMN_WIDTHS[i], undefined, HEADER_FILL)),
  });
  return new Document({
    title: script.title,
    creator: "Process Recording",
    sections: [
      {
        children: [
          new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(script.title || "Test script")] }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [header, ...script.steps.flatMap((step, i) => stepRows(step, i + 1))],
          }),
        ],
      },
    ],
  });
}

export function toDocxBlob(script: DocScript): Promise<Blob> {
  return Packer.toBlob(buildDocument(script));
}

/** "Create a purchase order" → "create-a-purchase-order.docx". */
export function fileName(title: string): string {
  const slug = title
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${slug || "test-script"}.docx`;
}
