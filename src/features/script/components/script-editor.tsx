"use client";

import { useScript, useScriptDispatch } from "../context/script-context";
import { StepRow } from "./step-row";

export function ScriptEditor() {
  const script = useScript();
  const dispatch = useScriptDispatch();
  if (!script) return null;

  return (
    <section aria-label="Test script">
      <label className="grid gap-1">
        <span className="text-sm font-medium">Test script title</span>
        <input
          value={script.title}
          onChange={(e) => dispatch({ type: "setTitle", title: e.target.value })}
          className="rounded border p-2 text-lg"
        />
      </label>
      {script.steps.length === 0 ? (
        <p className="py-6 text-gray-600">No steps yet.</p>
      ) : (
        <ol>
          {script.steps.map((step, index) => (
            <StepRow key={step.id} step={step} index={index} />
          ))}
        </ol>
      )}
    </section>
  );
}
