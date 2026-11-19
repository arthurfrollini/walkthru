"use client";

import { createContext, useContext } from "react";
import type { LoadedVideo } from "../lib/probe";

/** The recording being documented; frame capture and the frame picker read it from here. */
export const VideoContext = createContext<LoadedVideo | null>(null);

export function useVideo(): LoadedVideo | null {
  return useContext(VideoContext);
}
