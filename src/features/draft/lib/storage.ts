import { createStore, delMany, get, set, type UseStore } from "idb-keyval";
import type { Script } from "@/features/script";

// The video is stored once when it is picked; the script on every edit.
// Keeping them apart avoids rewriting a large blob on each keystroke.
const SCRIPT = "script";
const VIDEO = "video";

let store: UseStore | undefined;
const db = () => (store ??= createStore("process-recording", "draft"));

export type StoredDraft = { script: Script; video: File };

export async function readDraft(): Promise<StoredDraft | null> {
  const [script, video] = await Promise.all([get<Script>(SCRIPT, db()), get<File>(VIDEO, db())]);
  return script && video ? { script, video } : null;
}

export const saveScript = (script: Script) => set(SCRIPT, script, db());
export const saveVideo = (video: File) => set(VIDEO, video, db());
export const clearDraft = () => delMany([SCRIPT, VIDEO], db());
