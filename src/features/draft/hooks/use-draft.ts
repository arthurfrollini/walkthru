"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import type { Script } from "@/features/script";
import { loadVideo } from "@/features/video";
import { clearDraft, readDraft, saveScript, saveVideo } from "../lib/storage";

const KEY = ["draft"];
const SAVE_DELAY_MS = 400;

/** The last session's script and video, checked again as if just picked. Read once per page load. */
export function useStoredDraft() {
  return useQuery({
    queryKey: KEY,
    queryFn: async () => {
      const draft = await readDraft();
      if (!draft) return null;
      const video = await loadVideo(draft.video).catch(() => null);
      if (!video) {
        await clearDraft();
        return null;
      }
      return { script: draft.script, video };
    },
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

/** Saves the script shortly after each edit, once the stored draft has been read. */
export function useAutosave(script: Script | null, ready: boolean) {
  useEffect(() => {
    if (!ready || !script) return;
    const timer = setTimeout(() => void saveScript(script), SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [script, ready]);
}

export function useDraftStorage() {
  const client = useQueryClient();
  return {
    startNew: async (video: File) => {
      await clearDraft();
      await saveVideo(video);
    },
    discard: async () => {
      client.setQueryData(KEY, null);
      await clearDraft();
    },
  };
}
