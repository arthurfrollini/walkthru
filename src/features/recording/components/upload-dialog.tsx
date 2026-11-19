"use client";

import { Dialog } from "radix-ui";
import { useState, type ReactNode } from "react";
import { UploadZone } from "@/features/extraction";

type Props = { trigger: ReactNode; onPick: (file: File) => void };

export function UploadDialog({ trigger, onPick }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 grid max-h-[95vh] w-[min(52rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 gap-5 overflow-auto rounded-2xl border border-line bg-surface p-5 shadow-2xl sm:p-8">
          <div className="grid gap-1">
            <Dialog.Title className="text-2xl font-bold tracking-tight">Upload a screen recording</Dialog.Title>
            <Dialog.Description className="font-light text-ink-soft">
              One process per video. The analysis starts as soon as you drop it.
            </Dialog.Description>
          </div>
          <UploadZone
            onPick={(file) => {
              setOpen(false);
              onPick(file);
            }}
          />
          <Dialog.Close className="absolute top-4 right-4 grid size-9 place-items-center rounded-full text-ink-soft hover:bg-ink/5 hover:text-ink">
            <span aria-hidden>✕</span>
            <span className="sr-only">Close</span>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
