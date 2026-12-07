"use client";

import { useSyncExternalStore } from "react";
import { readApiKey, subscribeApiKey } from "../lib/api-key";

/** The saved Gemini key; empty before hydration and when none is saved. */
export function useApiKey() {
  return useSyncExternalStore(subscribeApiKey, readApiKey, () => "");
}
