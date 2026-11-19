"use client";

import { Button } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { useScriptDispatch } from "../context/script-context";

type Props = { id: string; number: number; isFirst: boolean; isLast: boolean };

export function StepActions({ id, number, isFirst, isLast }: Props) {
  const dispatch = useScriptDispatch();

  return (
    <div className="flex flex-wrap gap-1 border-t border-line pt-3" role="group" aria-label={`Step ${number} actions`}>
      <Button variant="quiet" size="sm" disabled={isFirst} onClick={() => dispatch({ type: "moveStep", id, by: -1 })}>
        Move up
      </Button>
      <Button variant="quiet" size="sm" disabled={isLast} onClick={() => dispatch({ type: "moveStep", id, by: 1 })}>
        Move down
      </Button>
      <Button variant="quiet" size="sm" onClick={() => dispatch({ type: "addStep", afterId: id, id: crypto.randomUUID() })}>
        Add step below
      </Button>
      <ConfirmDialog
        trigger={
          <Button variant="quiet" size="sm" className="ml-auto hover:text-fail">
            Delete
          </Button>
        }
        title={`Delete step ${number}?`}
        description="The step and its screenshot are removed from the test script."
        confirmLabel="Delete step"
        onConfirm={() => dispatch({ type: "removeStep", id })}
      />
    </div>
  );
}
