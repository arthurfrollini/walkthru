"use client";

import { ExportButton } from "@/features/export";
import { ScriptEditor, ScriptProvider, useScript } from "@/features/script";
import type { ReactNode } from "react";
import { VideoContext } from "@/features/video";
import { useConfirmLeave } from "@/shared/hooks/use-confirm-leave";
import { Button } from "@/shared/ui/button";
import { useRecording } from "../hooks/use-recording";
import { ProcessingPanel } from "./processing-panel";
import { StartOverButton } from "./start-over-button";
import { Welcome } from "./welcome";

const ANNOUNCEMENTS = {
  checking: "Checking the video.",
  uploading: "Uploading the recording.",
  processing: "Gemini is preparing the video.",
  analyzing: "AI is watching the recording and writing the steps.",
  capturing: "Taking the screenshots.",
} as const;

type Props = { art: ReactNode };

export function RecordingWorkspace({ art }: Props) {
  return (
    <ScriptProvider>
      <Flow art={art} />
    </ScriptProvider>
  );
}

function Flow({ art }: Props) {
  const recording = useRecording();
  const script = useScript();
  const { extraction, capture, phase } = recording;
  useConfirmLeave(extraction.isPending || capture.isPending);
  const idle = !script && !phase && !recording.restoring;

  const failure = recording.error && (
    <div role="alert" className="grid w-full justify-items-start gap-3 rounded-xl border border-fail/30 bg-fail-wash p-5">
      <p className="font-medium text-fail">{recording.error.message}</p>
      {extraction.isError && (
        <Button variant="secondary" size="sm" onClick={recording.retry}>
          Try again
        </Button>
      )}
    </div>
  );


  return (
    <VideoContext value={recording.video}>
      <div className="grid gap-6">
        {/* Screen readers hear each phase once; the rotating messages are visual only. */}
        <div role="status" aria-live="polite" className="sr-only">
          {recording.restoring && "Restoring your last test script."}
          {phase && ANNOUNCEMENTS[phase.phase]}
          {capture.isSuccess && script && `Test script ready with ${script.steps.length} steps.`}
        </div>

        {recording.restoring && <p className="text-ink-soft">Restoring your last test script...</p>}

        {recording.noSteps !== null && (
          <div role="alert" className="rounded-xl border border-mark/40 bg-brand-wash p-5">
            <p className="font-medium">No steps found.</p>
            {recording.noSteps && <p className="text-ink-soft">{recording.noSteps}</p>}
          </div>
        )}

        {idle && <Welcome art={art} notice={failure} onPick={recording.start} />}

        {phase && <ProcessingPanel phase={phase.phase} since={phase.since} startedAt={recording.startedAt} />}

        <ScriptEditor
          actions={
            <>
              <StartOverButton onConfirm={recording.reset} />
              <ExportButton />
            </>
          }
        />
      </div>
    </VideoContext>
  );
}
