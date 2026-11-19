"use client";

import { useScript, useScriptDispatch } from "../context/script-context";
import { StepRow } from "./step-row";

export function ScriptEditor() {
  const script = useScript();
  const dispatch = useScriptDispatch();
  if (!script) return null;

  return (
    <section aria-label="Test script">
      <div className="grid gap-1">
        <label htmlFor="script-title" className="text-sm font-medium">
          Test script title
        </label>
        <input
          id="script-title"
          value={script.title}
          onChange={(e) => dispatch({ type: "setTitle", title: e.target.value })}
          className="rounded border p-2 text-lg"
        />
      </div>
      {script.steps.length === 0 ? (
        <div className="grid justify-items-start gap-2 py-6">
          <p className="text-gray-600">This test script has no steps yet.</p>
          <button
            type="button"
            className="rounded border px-3 py-1"
            onClick={() => dispatch({ type: "addStep", afterId: null, id: crypto.randomUUID() })}
          >
            Add a step
          </button>
        </div>
      ) : (
        <>
          <p className="mt-2 text-sm text-gray-500">Tip: Alt+↑ and Alt+↓ move the step you are editing.</p>
          <ol aria-label="Steps">
            {script.steps.map((step, index) => (
              <StepRow key={step.id} step={step} index={index} isLast={index === script.steps.length - 1} />
            ))}
          </ol>
        </>
      )}
    </section>
  );
}
