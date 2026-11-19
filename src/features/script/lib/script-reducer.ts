import type { Highlight } from "@/features/video";
import type { Script, Step } from "./steps";

export type ScriptAction =
  | { type: "load"; script: Script }
  | { type: "clear" }
  | { type: "setTitle"; title: string }
  | { type: "updateStep"; id: string; patch: Partial<Pick<Step, "action" | "description" | "expectedResult">> }
  | { type: "setScreenshot"; id: string; time: number; screenshot: string; highlight?: Highlight }
  | { type: "addStep"; afterId: string | null; id: string }
  | { type: "removeStep"; id: string }
  | { type: "moveStep"; id: string; by: -1 | 1 }
  | { type: "reorder"; ids: string[] };

function mapStep(state: Script, id: string, change: (step: Step) => Step): Script {
  return { ...state, steps: state.steps.map((s) => (s.id === id ? change(s) : s)) };
}

export function scriptReducer(state: Script | null, action: ScriptAction): Script | null {
  if (action.type === "load") return action.script;
  if (action.type === "clear") return null;
  if (!state) return state;
  switch (action.type) {
    case "setTitle":
      return { ...state, title: action.title };
    case "updateStep":
      return mapStep(state, action.id, (s) => ({ ...s, ...action.patch }));
    case "setScreenshot":
      return mapStep(state, action.id, (s) => {
        const next: Step = { ...s, time: action.time, screenshot: action.screenshot };
        if (action.highlight) next.highlight = action.highlight;
        else delete next.highlight;
        return next;
      });
    case "addStep": {
      const index = state.steps.findIndex((s) => s.id === action.afterId);
      const previous = state.steps[index];
      // A new step starts at the previous one's moment, so it has a screenshot to re-pick from.
      const step: Step = { id: action.id, time: previous?.time ?? 0, action: "", description: "", expectedResult: "" };
      if (previous?.screenshot) step.screenshot = previous.screenshot;
      const steps = [...state.steps];
      steps.splice(index + 1, 0, step);
      return { ...state, steps };
    }
    case "removeStep":
      return { ...state, steps: state.steps.filter((s) => s.id !== action.id) };
    case "reorder": {
      const byId = new Map(state.steps.map((s) => [s.id, s]));
      return { ...state, steps: action.ids.flatMap((id) => byId.get(id) ?? []) };
    }
    case "moveStep": {
      const from = state.steps.findIndex((s) => s.id === action.id);
      const to = from + action.by;
      if (from < 0 || to < 0 || to >= state.steps.length) return state;
      const steps = [...state.steps];
      [steps[from], steps[to]] = [steps[to], steps[from]];
      return { ...state, steps };
    }
  }
}
