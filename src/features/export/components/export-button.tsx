"use client";

import { useScript } from "@/features/script";
import { Button } from "@/shared/ui/button";
import { Dots } from "@/shared/ui/dots";
import { useExportDocx } from "../hooks/use-export-docx";

export function ExportButton() {
  const script = useScript();
  const exportDocx = useExportDocx();
  if (!script) return null;

  return (
    <>
      {exportDocx.isError && (
        <p role="alert" className="text-sm text-fail">
          Could not create the Word file. Try again.
        </p>
      )}
      <Button
        variant="primary"
        disabled={exportDocx.isPending || script.steps.length === 0}
        onClick={() => exportDocx.mutate(script)}
      >
        {exportDocx.isPending ? (
          <span>
            Preparing the Word file
            <Dots />
          </span>
        ) : (
          "Export to Word"
        )}
      </Button>
    </>
  );
}
