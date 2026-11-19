"use client";

import { ConfirmDialog } from "@/shared/ui/confirm-dialog";

export function StartOverButton({ onConfirm }: { onConfirm: () => void }) {
  return (
    <ConfirmDialog
      trigger={
        <button type="button" className="rounded border px-4 py-2">
          Start over
        </button>
      }
      title="Start over with a new video?"
      description="This test script and its screenshots are deleted. Export it to Word first if you need it."
      confirmLabel="Delete and start over"
      onConfirm={onConfirm}
    />
  );
}
