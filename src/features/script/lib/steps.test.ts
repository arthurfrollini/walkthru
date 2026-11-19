import { describe, expect, it } from "vitest";
import { formatTime } from "./steps";

describe("formatTime", () => {
  it("pads minutes and seconds and drops fractions", () => {
    expect(formatTime(65.7)).toBe("01:05");
    expect(formatTime(-3)).toBe("00:00");
  });
});
