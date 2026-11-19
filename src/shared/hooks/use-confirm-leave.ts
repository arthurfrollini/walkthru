"use client";

import { useEffect } from "react";

/** Asks the browser to confirm leaving the page while `active`, so a long request is not lost by accident. */
export function useConfirmLeave(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [active]);
}
