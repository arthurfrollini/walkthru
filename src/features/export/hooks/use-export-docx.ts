"use client";

import { useMutation } from "@tanstack/react-query";
import type { Script } from "@/features/script";
import { download } from "@/shared/lib/download";
import { fileName, toDocxBlob } from "../lib/build-docx";
import { prepareScript } from "../lib/prepare";

export function useExportDocx() {
  return useMutation({
    mutationKey: ["export-docx"],
    mutationFn: async (script: Script) => {
      const blob = await toDocxBlob(await prepareScript(script));
      download(blob, fileName(script.title));
    },
  });
}
