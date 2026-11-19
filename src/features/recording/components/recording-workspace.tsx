"use client";

import { ExportButton } from "@/features/export";
import { ExtractionStatus, UploadZone } from "@/features/extraction";
import { ScriptEditor, ScriptProvider, useScript } from "@/features/script";
import { VideoContext, VideoPreview } from "@/features/video";
import { useConfirmLeave } from "@/shared/hooks/use-confirm-leave";
import { useRecording } from "../hooks/use-recording";
import { StartOverButton } from "./start-over-button";

export function RecordingWorkspace() {
  return (
    <ScriptProvider>
      <Flow />
    </ScriptProvider>
  );
}

function Flow() {
  const recording = useRecording();
  const script = useScript();
  const { probe, extraction, capture } = recording;
  const working = extraction.isPending || capture.isPending;
  useConfirmLeave(working);

  return (
    <VideoContext value={recording.video}>
      <div className="grid gap-6">
        {!recording.busy && !script && <UploadZone onPick={recording.start} />}

        <div role="status" aria-live="polite">
          {recording.restoring && <p>Restoring your last test script...</p>}
          {probe.isPending && <p>Checking the video...</p>}
          {extraction.isPending && <ExtractionStatus stage={extraction.stage} startedAt={extraction.submittedAt} />}
          {capture.isPending && <p>Taking the screenshots...</p>}
          {capture.isSuccess && script && (
            <p className="sr-only">Test script ready with {script.steps.length} steps.</p>
          )}
        </div>

        {working && <VideoPreview />}

        {recording.error && (
          <div role="alert" className="grid gap-2">
            <p>{recording.error.message}</p>
            {extraction.isError && (
              <button type="button" className="justify-self-start underline" onClick={recording.retry}>
                Try again
              </button>
            )}
          </div>
        )}

        {recording.noSteps !== null && <p role="alert">No steps found. {recording.noSteps}</p>}

        {script && (
          <div className="flex justify-end gap-3">
            <StartOverButton onConfirm={recording.reset} />
            <ExportButton />
          </div>
        )}
        <ScriptEditor />
      </div>
    </VideoContext>
  );
}
