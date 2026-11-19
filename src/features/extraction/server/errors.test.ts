import { ApiError } from "@google/genai";
import { describe, expect, it } from "vitest";
import { describeFailure, ExtractionError } from "./errors";

describe("describeFailure", () => {
  it("passes our own messages through", () => {
    expect(describeFailure(new ExtractionError("Gemini could not read this video."))).toBe("Gemini could not read this video.");
  });

  it("explains Gemini's rate limit and outages", () => {
    expect(describeFailure(new ApiError({ message: "quota", status: 429 }))).toMatch(/rate limit/);
    expect(describeFailure(new ApiError({ message: "down", status: 503 }))).toMatch(/having trouble/);
  });

  it("keeps anything else generic, without leaking details", () => {
    expect(describeFailure(new ApiError({ message: "API key not valid", status: 400 }))).toBe(
      "Something went wrong while analyzing the video. Try again.",
    );
    expect(describeFailure(new TypeError("boom"))).toBe("Something went wrong while analyzing the video. Try again.");
  });
});
