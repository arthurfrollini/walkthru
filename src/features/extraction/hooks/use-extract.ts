"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { extract } from "../api/extract";
import type { Stage } from "../types";

export type StageAt = { stage: Stage; at: number };

/** The extraction request; `stage` says where the server is, and since when, while it runs. */
export function useExtract() {
  const [stage, setStage] = useState<StageAt | null>(null);
  const mutation = useMutation({
    mutationKey: ["extract"],
    mutationFn: (video: File) => extract(video, (next) => setStage({ stage: next, at: Date.now() })),
    onSettled: () => setStage(null),
  });
  return { ...mutation, stage };
}
