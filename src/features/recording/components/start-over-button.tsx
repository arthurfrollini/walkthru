"use client";

import { Button } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";

export function StartOverButton({ onConfirm }: { onConfirm: () => void }) {
  return (
    <ConfirmDialog
      trigger={<Button variant="quiet">Start over</Button>}
      title="Start over with a new video?"
      description="This test script and its screenshots are deleted. Export it to Word first if you need it."
      confirmLabel="Delete and start over"
      onConfirm={onConfirm}
    />
  );
}
