"use client";

import { createContext, useContext, useReducer, type Dispatch, type ReactNode } from "react";
import { scriptReducer, type ScriptAction } from "../lib/script-reducer";
import type { Script } from "../lib/steps";

// State and dispatch live in separate contexts: components that only edit
// do not re-render when the script changes.
const ScriptStateContext = createContext<Script | null>(null);
const ScriptDispatchContext = createContext<Dispatch<ScriptAction> | null>(null);

export function ScriptProvider({ children }: { children: ReactNode }) {
  const [script, dispatch] = useReducer(scriptReducer, null);
  return (
    <ScriptDispatchContext value={dispatch}>
      <ScriptStateContext value={script}>{children}</ScriptStateContext>
    </ScriptDispatchContext>
  );
}

export function useScript(): Script | null {
  return useContext(ScriptStateContext);
}

export function useScriptDispatch(): Dispatch<ScriptAction> {
  const dispatch = useContext(ScriptDispatchContext);
  if (!dispatch) throw new Error("useScriptDispatch must be used inside ScriptProvider");
  return dispatch;
}
