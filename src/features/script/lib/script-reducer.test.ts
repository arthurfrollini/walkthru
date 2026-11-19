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

  it("adds a step after another, starting from its moment and screenshot", () => {
    const withShot = scriptReducer(script, { type: "setScreenshot", id: "a", time: 1, screenshot: "data:a" })!;
    const next = scriptReducer(withShot, { type: "addStep", afterId: "a", id: "new" })!;
    expect(next.steps.map((s) => s.id)).toEqual(["a", "new", "b"]);
    expect(next.steps[1]).toMatchObject({ time: 1, screenshot: "data:a", action: "" });
  });

  it("adds the first step to an empty script", () => {
    const next = scriptReducer({ title: "", steps: [] }, { type: "addStep", afterId: null, id: "new" })!;
    expect(next.steps).toEqual([{ id: "new", time: 0, action: "", description: "", expectedResult: "" }]);
  });

  it("removes a step", () => {
    const next = scriptReducer(script, { type: "removeStep", id: "a" })!;
    expect(next.steps.map((s) => s.id)).toEqual(["b"]);
  });

  it("moves a step and stops at the edges", () => {
    const down = scriptReducer(script, { type: "moveStep", id: "a", by: 1 })!;
    expect(down.steps.map((s) => s.id)).toEqual(["b", "a"]);
    expect(scriptReducer(script, { type: "moveStep", id: "a", by: -1 })).toBe(script);
    expect(scriptReducer(script, { type: "moveStep", id: "b", by: 1 })).toBe(script);
  });
});
