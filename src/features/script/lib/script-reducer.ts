import type { Script, Step } from "./steps";

export type ScriptAction =
  | { type: "load"; script: Script }
  | { type: "setTitle"; title: string }
  | { type: "updateStep"; id: string; patch: Partial<Pick<Step, "action" | "description" | "expectedResult">> }
  | { type: "setScreenshot"; id: string; time: number; screenshot: string };

export function scriptReducer(state: Script | null, action: ScriptAction): Script | null {
  if (action.type === "load") return action.script;
  if (!state) return state;
  switch (action.type) {
    case "setTitle":
      return { ...state, title: action.title };
    case "updateStep":
      return { ...state, steps: state.steps.map((s) => (s.id === action.id ? { ...s, ...action.patch } : s)) };
    case "setScreenshot":
      return {
        ...state,
        steps: state.steps.map((s) => (s.id === action.id ? { ...s, time: action.time, screenshot: action.screenshot } : s)),
      };
  }
}
