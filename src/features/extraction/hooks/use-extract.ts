"use client";

import { useMutation } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { extract } from "../api/extract";
import type { Stage } from "../types";

export type StageAt = { stage: Stage; at: number };

/** The extraction request; `stage` says where the server is, and since when, while it runs. */
export function useExtract() {
  const [stage, setStage] = useState<StageAt | null>(null);
  const controller = useRef<AbortController | null>(null);
  const mutation = useMutation({
    mutationKey: ["extract"],
    mutationFn: (video: File) => {
      controller.current = new AbortController();
      return extract(video, (next) => setStage({ stage: next, at: Date.now() }), controller.current.signal);
    },
    onSettled: () => setStage(null),
  });
  /** Stops the request in flight; the server stops streaming and the mutation rejects. */
  const abort = () => controller.current?.abort();
  return { ...mutation, stage, abort };
}
