import { describe, expect, it } from "vitest";
import { estimateProgress } from "./progress";

describe("estimateProgress", () => {
  it("starts each phase where the previous one ends", () => {
    expect(estimateProgress("uploading", 0)).toBe(0.05);
    expect(estimateProgress("analyzing", 0)).toBe(0.4);
  });

  it("moves forward with time but never leaves its phase", () => {
    const early = estimateProgress("analyzing", 5_000);
    const late = estimateProgress("analyzing", 120_000);
    expect(early).toBeGreaterThan(0.4);
    expect(late).toBeGreaterThan(early);
    expect(late).toBeLessThan(0.92);
  });

  it("treats a clock running backwards as no time", () => {
    expect(estimateProgress("processing", -100)).toBe(0.25);
  });
});
