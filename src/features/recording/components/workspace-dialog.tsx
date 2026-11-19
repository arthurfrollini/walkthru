"use client";

import { motion } from "motion/react";
import { Dialog } from "radix-ui";
import { useRef, type ReactNode } from "react";

type Props = {
  open: boolean;
  /** Escape, the close button and a click outside all ask here; the caller decides. */
  onRequestClose: () => void;
  /** Small while it only asks for a video; nearly full screen once there is one to work on. */
  expanded: boolean;
  title: string;
  /** The editor shows its own title, so the dialog's is for screen readers only. */
  hideTitle?: boolean;
  description?: string;
  children: ReactNode;
};

/** The workspace: one dialog over the landing that grows from the upload to the editor. */
export function WorkspaceDialog({ open, onRequestClose, expanded, title, hideTitle, description, children }: Props) {
  const panel = useRef<HTMLDivElement>(null);

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onRequestClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-[2px]" />
        {/* Content spans the screen so the panel can be centred with flexbox (Motion's layout
            animation measures it, and translate(-50%) centring would fight that). A click on the
            area around the panel lands on Content itself, which is how clicking outside closes. */}
        <Dialog.Content
          {...(description ? {} : { "aria-describedby": undefined })}
          className="fixed inset-0 z-40 flex items-center justify-center p-2 sm:p-6"
          onPointerDown={(event) => {
            if (event.target === event.currentTarget) onRequestClose();
          }}
          // Escape in a dialog stacked on top (delete, frame picker) must close only that one, which
          // closes itself; Radix can still hand the key to this layer first.
          onEscapeKeyDown={(event) => {
            if (!panel.current?.contains(document.activeElement)) event.preventDefault();
          }}
        >
          <motion.div
            ref={panel}
            layout
            transition={{ type: "spring", stiffness: 260, damping: 32 }}
            className={`relative flex max-h-full flex-col overflow-hidden border border-line shadow-xl ${
              expanded ? "h-full w-full max-w-7xl rounded-2xl bg-canvas" : "w-[min(52rem,100%)] rounded-2xl bg-surface"
            }`}
          >
            {/* With the title hidden, the close button floats in the corner over the content's own header. */}
            <div className={hideTitle ? "absolute top-3 right-3 z-20" : "flex items-start gap-4 px-5 pt-5 sm:px-8 sm:pt-7"}>
              <motion.div layout="position" className={`grid flex-1 gap-1 ${hideTitle ? "sr-only" : ""}`}>
                <Dialog.Title className="text-2xl font-bold tracking-tight">{title}</Dialog.Title>
                {description && <Dialog.Description className="text-ink-soft">{description}</Dialog.Description>}
              </motion.div>
              <Dialog.Close className="ml-auto grid size-9 shrink-0 place-items-center rounded-lg text-ink-soft hover:bg-ink/5 hover:text-ink">
                <span aria-hidden>✕</span>
                <span className="sr-only">Close</span>
              </Dialog.Close>
            </div>
            <div className={`min-h-0 flex-1 overflow-auto px-5 pb-6 sm:px-8 sm:pb-8 ${hideTitle ? "" : "pt-4"}`}>
              {children}
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
