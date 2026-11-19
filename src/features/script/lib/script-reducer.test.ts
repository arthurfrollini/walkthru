import { describe, expect, it } from "vitest";
import { scriptReducer } from "./script-reducer";
import type { Script } from "./steps";

const script: Script = {
  title: "Order",
  steps: [
    { id: "a", time: 1, action: "Click", description: "", expectedResult: "" },
    { id: "b", time: 2, action: "Type", description: "", expectedResult: "" },
  ],
};

describe("scriptReducer", () => {
  it("loads a script", () => {
    expect(scriptReducer(null, { type: "load", script })).toBe(script);
  });

  it("ignores edits before a script is loaded", () => {
    expect(scriptReducer(null, { type: "setTitle", title: "x" })).toBeNull();
  });

  it("edits one step's text", () => {
    const next = scriptReducer(script, { type: "updateStep", id: "b", patch: { action: "Type the name" } })!;
    expect(next.steps[1].action).toBe("Type the name");
    expect(next.steps[0]).toBe(script.steps[0]);
  });

  it("replaces a step's screenshot and time", () => {
    const next = scriptReducer(script, { type: "setScreenshot", id: "a", time: 1.5, screenshot: "data:x" })!;
    expect(next.steps[0]).toMatchObject({ time: 1.5, screenshot: "data:x" });
  });
});
