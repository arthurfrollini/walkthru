"use client";

import { useMutation } from "@tanstack/react-query";
import { useEffect } from "react";
import { useAutosave, useDraftStorage, useStoredDraft } from "@/features/draft";
import type { Phase } from "@/shared/lib/progress";
import { toSteps, useExtract, type Extraction } from "@/features/extraction";
import { useScript, useScriptDispatch } from "@/features/script";
import { captureFrames, loadVideo, type LoadedVideo } from "@/features/video";

/**
 * The use case: check the video in the browser, extract the steps on the
 * server, take the screenshots in the browser, hand the script to the editor.
 * Each stage is a mutation, so pending and error states come from TanStack
 * Query; the video is the probe's data, or the stored draft's after a reload.
 */
export function useRecording() {
  const script = useScript();
  const dispatch = useScriptDispatch();
  const draft = useStoredDraft();
  const storage = useDraftStorage();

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
    onSuccess: (loaded) => dispatch({ type: "load", script: loaded }),
  });

  // The stored draft is read once; loading it into the editor is the only sync between the two.
  useEffect(() => {
    if (draft.data) dispatch({ type: "load", script: draft.data.script });
  }, [draft.data, dispatch]);

  useAutosave(script, draft.isFetched);

  const video = probe.data ?? draft.data?.video ?? null;

  // Where the run is, and since when; derived from the mutations, not stored.
  const phase: { phase: Phase; since: number } | null = probe.isPending
    ? { phase: "checking", since: probe.submittedAt }
    : extraction.isPending
      ? (extraction.stage ? { phase: extraction.stage.stage, since: extraction.stage.at } : { phase: "uploading", since: extraction.submittedAt })
      : capture.isPending
        ? { phase: "capturing", since: capture.submittedAt }
        : null;

  // The stored draft goes first: if the page were left right after the screen
  // cleared, an unfinished delete would bring the old script back.
  async function reset() {
    extraction.abort();
    await storage.discard();
    if (video) URL.revokeObjectURL(video.url);
    probe.reset();
    extraction.reset();
    capture.reset();
    dispatch({ type: "clear" });
  }

  /**
   * Runs the whole flow; true once the script is in the editor. Nothing is stored until there is
   * a script with steps: a failed or empty analysis leaves no draft behind.
   */
  async function start(file: File): Promise<boolean> {
    await reset();
    const loaded = await probe.mutateAsync(file).catch(() => null);
    if (!loaded) return false;
    const result = await extraction.mutateAsync(loaded.file).catch(() => null);
    if (!result || result.steps.length === 0) return false;
    const captured = await capture.mutateAsync({ video: loaded, extraction: result }).then(
      () => true,
      () => false,
    );
    if (captured) await storage.startNew(file);
    return captured;
  }

  return {
    start,
    reset,
    retry: () => (video ? start(video.file) : Promise.resolve(false)),
    video,
    // Until the stored script is in the editor, not just until it has been read.
    restoring: draft.isPending || Boolean(draft.data && !script),
    phase,
    startedAt: probe.submittedAt,
    probe,
    extraction,
    capture,
    busy: draft.isPending || probe.isPending || extraction.isPending || capture.isPending,
    error: probe.error ?? extraction.error ?? capture.error,
    noSteps: extraction.data?.steps.length === 0 ? (extraction.data.problem ?? "") : null,
  };
}
