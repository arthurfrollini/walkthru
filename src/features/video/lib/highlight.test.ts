import { describe, expect, it } from "vitest";
import { boxBetween, isUsable } from "./highlight";

describe("boxBetween", () => {
  it("works whichever corner the drag starts from", () => {
    expect(boxBetween({ x: 0.6, y: 0.5 }, { x: 0.2, y: 0.1 })).toEqual({
      x: 0.2,
      y: 0.1,
      w: expect.closeTo(0.4),
      h: expect.closeTo(0.4),
    });
  });

  it("keeps the box inside the frame", () => {
    expect(boxBetween({ x: -0.2, y: 0.5 }, { x: 1.3, y: 1.2 })).toEqual({ x: 0, y: 0.5, w: 1, h: 0.5 });
  });
});

describe("isUsable", () => {
  it("treats a click without a drag as no box", () => {
    expect(isUsable({ x: 0.5, y: 0.5, w: 0, h: 0.2 })).toBe(false);
    expect(isUsable({ x: 0.5, y: 0.5, w: 0.1, h: 0.1 })).toBe(true);
  });
});
