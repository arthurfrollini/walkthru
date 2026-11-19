"use client";

import { useScript } from "@/features/script";
import { useExportDocx } from "../hooks/use-export-docx";

export function ExportButton() {
  const script = useScript();
  const exportDocx = useExportDocx();
  if (!script) return null;

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
        disabled={exportDocx.isPending || script.steps.length === 0}
        onClick={() => exportDocx.mutate(script)}
      >
        {exportDocx.isPending ? "Preparing the Word file..." : "Export to Word"}
      </button>
      {exportDocx.isError && (
        <p role="alert" className="text-sm text-red-700">
          Could not create the Word file. Try again.
        </p>
      )}
    </div>
  );
}
