"use client";

import { useMutation } from "@tanstack/react-query";
import { toSteps, useExtract, type Extraction } from "@/features/extraction";
import { useScriptDispatch } from "@/features/script";
import { captureFrames, loadVideo, type LoadedVideo } from "@/features/video";

/**
 * The use case: check the video in the browser, extract the steps on the
 * server, take the screenshots in the browser, hand the script to the editor.
 * Each stage is a mutation, so pending and error states come from TanStack
 * Query and the loaded video is the probe's data, not extra state.
 */
export function useRecording() {
  const dispatch = useScriptDispatch();
  const probe = useMutation({ mutationKey: ["probe"], mutationFn: loadVideo });
  const extraction = useExtract();
  const capture = useMutation({
    mutationKey: ["capture"],
    mutationFn: async ({ video, extraction }: { video: LoadedVideo; extraction: Extraction }) => {
      const steps = toSteps(extraction, video.duration);
      const frames = await captureFrames(
        video.url,
        steps.map((s) => s.time),
      );
      return { title: extraction.title, steps: steps.map((s, i) => ({ ...s, screenshot: frames[i] })) };
    },
    onSuccess: (script) => dispatch({ type: "load", script }),
  });

  async function start(file: File) {
    if (probe.data) URL.revokeObjectURL(probe.data.url);
    extraction.reset();
    capture.reset();
    const video = await probe.mutateAsync(file).catch(() => null);
    if (!video) return;
    const result = await extraction.mutateAsync(video.file).catch(() => null);
    if (result) capture.mutate({ video, extraction: result });
  }

  return {
    start,
    retry: () => probe.data && start(probe.data.file),
    video: probe.data ?? null,
    probe,
    extraction,
    capture,
    busy: probe.isPending || extraction.isPending || capture.isPending,
    error: probe.error ?? extraction.error ?? capture.error,
    noSteps: extraction.data?.steps.length === 0 ? (extraction.data.problem ?? "") : null,
  };
}
