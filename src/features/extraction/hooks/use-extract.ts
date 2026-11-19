"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { extract } from "../api/extract";
import type { Stage } from "../types";

/** The extraction request; `stage` says where the server is while it runs. */
export function useExtract() {
  const [stage, setStage] = useState<Stage | null>(null);
  const mutation = useMutation({
    mutationKey: ["extract"],
    mutationFn: (video: File) => extract(video, setStage),
    onSettled: () => setStage(null),
  });
  return { ...mutation, stage };
}
