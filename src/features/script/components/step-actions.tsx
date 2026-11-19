"use client";

import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { useScriptDispatch } from "../context/script-context";

type Props = { id: string; number: number; isFirst: boolean; isLast: boolean };

export function StepActions({ id, number, isFirst, isLast }: Props) {
  const dispatch = useScriptDispatch();
  const button = "rounded border px-2 py-1 text-sm disabled:opacity-40";

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={`Step ${number} actions`}>
      <button type="button" className={button} disabled={isFirst} onClick={() => dispatch({ type: "moveStep", id, by: -1 })}>
        Move up
      </button>
      <button type="button" className={button} disabled={isLast} onClick={() => dispatch({ type: "moveStep", id, by: 1 })}>
        Move down
      </button>
      <button
        type="button"
        className={button}
        onClick={() => dispatch({ type: "addStep", afterId: id, id: crypto.randomUUID() })}
      >
        Add step below
      </button>
      <ConfirmDialog
        trigger={
          <button type="button" className={button}>
            Delete
          </button>
        }
        title={`Delete step ${number}?`}
        description="The step and its screenshot are removed from the test script."
        confirmLabel="Delete step"
        onConfirm={() => dispatch({ type: "removeStep", id })}
      />
    </div>
  );
}
