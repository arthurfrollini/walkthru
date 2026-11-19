/** A box on a frame, in fractions of its width and height (0 to 1). */
export type Highlight = { x: number; y: number; w: number; h: number };

type Point = { x: number; y: number };

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/** The box between two corners, in any order, kept inside the frame. */
export function boxBetween(a: Point, b: Point): Highlight {
  const x1 = clamp(Math.min(a.x, b.x));
  const y1 = clamp(Math.min(a.y, b.y));
  const x2 = clamp(Math.max(a.x, b.x));
  const y2 = clamp(Math.max(a.y, b.y));
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}

/** A drag shorter than this is a click, not a box. */
export function isUsable(box: Highlight): boolean {
  return box.w > 0.01 && box.h > 0.01;
}

const STROKE = "#e11d48";

/** Draws the box onto the screenshot itself, for exports that cannot overlay it. */
export async function burnHighlight(screenshot: string, box: Highlight): Promise<string> {
  const image = new Image();
  image.src = screenshot;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d")!;
  context.drawImage(image, 0, 0);
  context.strokeStyle = STROKE;
  context.lineWidth = Math.max(3, Math.round(canvas.width / 300));
  context.strokeRect(box.x * canvas.width, box.y * canvas.height, box.w * canvas.width, box.h * canvas.height);
  return canvas.toDataURL("image/jpeg", 0.9);
}
