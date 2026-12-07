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

  it("says when the key is rejected", () => {
    expect(describeFailure(new ApiError({ message: "API key not valid. Please pass a valid API key.", status: 400 }))).toMatch(
      /rejected your API key/,
    );
    expect(describeFailure(new ApiError({ message: "permission denied", status: 403 }))).toMatch(/rejected your API key/);
  });

  it("says when Gemini cannot be reached", () => {
    expect(describeFailure(new TypeError("Failed to fetch"))).toMatch(/Could not reach Gemini/);
  });

  it("keeps anything else generic", () => {
    expect(describeFailure(new ApiError({ message: "bad request", status: 400 }))).toBe(
      "Something went wrong while analyzing the video. Try again.",
    );
    expect(describeFailure(new TypeError("boom"))).toBe("Something went wrong while analyzing the video. Try again.");
  });
});
