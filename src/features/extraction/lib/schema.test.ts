import { describe, expect, it } from "vitest";
import { parseTimestamp, toSteps, type Extraction } from "./schema";

describe("parseTimestamp", () => {
  it.each([
    ["00:05", 5],
    ["1:05", 65],
    ["01:05.5", 65.5],
    ["00:01:05", 65],
    ["7", 7],
  ])("reads %s as %d seconds", (raw, seconds) => {
    expect(parseTimestamp(raw)).toBe(seconds);
  });

  it.each(["", "ab:cd", "1:2:3:4", "-1:00"])("returns NaN for %j", (raw) => {
    expect(parseTimestamp(raw)).toBeNaN();
  });
});

describe("toSteps", () => {
  const extraction = (timestamps: string[]): Extraction => ({
    title: "Create an order",
    isScreenRecording: true,
    steps: timestamps.map((timestamp, i) => ({
      timestamp,
      action: ` Action ${i} `,
      description: "d",
      expectedResult: "r",
    })),
  });

  it("sorts by time and trims the text", () => {
    const steps = toSteps(extraction(["00:09", "00:02"]), 20);
    expect(steps.map((s) => s.time)).toEqual([2, 9]);
    expect(steps[0].action).toBe("Action 1");
  });

  it("keeps times inside the video, so a frame can always be taken", () => {
    const steps = toSteps(extraction(["05:00", "garbage"]), 10);
    expect(steps.map((s) => s.time)).toEqual([0, 9.9]);
  });

  it("gives every step its own id", () => {
    const steps = toSteps(extraction(["00:01", "00:01"]), 10);
    expect(new Set(steps.map((s) => s.id)).size).toBe(2);
  });
});
