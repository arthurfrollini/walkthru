"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { ExportButton } from "@/features/export";
import { ApiKeyForm, ApiKeyStatus, UploadZone, useApiKey } from "@/features/extraction";
import { ScriptEditor, ScriptProvider, useScript } from "@/features/script";
import { VideoContext } from "@/features/video";
import { useConfirmLeave } from "@/shared/hooks/use-confirm-leave";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { useRecording } from "../hooks/use-recording";
import { DonePanel } from "./done-panel";
import { ProcessingPanel } from "./processing-panel";
import { ResumeCard } from "./resume-card";
import { StartOverButton } from "./start-over-button";
import { Welcome } from "./welcome";
import { WorkspaceDialog } from "./workspace-dialog";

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

const SCRIPT_PATH = "/script";
// Long enough to see the check draw itself before the editor takes over.
const DONE_MS = 1200;

// The native history API updates usePathname without a navigation, so the page, its mutations
// and the video stay mounted while the address follows the work.
const go = (path: string) => window.history.pushState(null, "", path);

function Flow({ art }: Props) {
  const recording = useRecording();
  const script = useScript();
  const pathname = usePathname();
  const apiKey = useApiKey();
  const { extraction, capture, phase } = recording;
  useConfirmLeave(extraction.isPending || capture.isPending);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [confirmingStop, setConfirmingStop] = useState(false);
  // True for the short "Done" moment between the analysis and the editor.
  const [done, setDone] = useState(false);

  const onScript = pathname === SCRIPT_PATH;
  const open = onScript ? Boolean(script) : uploadOpen || Boolean(phase);
  const view =
    onScript && script
      ? "editor"
      : done
        ? "done"
        : phase
          ? "processing"
          : recording.noSteps !== null
            ? "empty"
            : "upload";

  // /script with nothing to show (no draft, or it was cleared elsewhere) falls back to the landing.
  useEffect(() => {
    if (onScript && !recording.restoring && !script && !phase) window.history.replaceState(null, "", "/");
  }, [onScript, recording.restoring, script, phase]);

  async function run(work: Promise<boolean>) {
    if (!(await work)) return;
    setDone(true);
    await new Promise((resolve) => setTimeout(resolve, DONE_MS));
    setDone(false);
    setUploadOpen(false);
    go(SCRIPT_PATH);
  }

  function requestClose() {
    if (phase) setConfirmingStop(true);
    else if (onScript) go("/");
    else setUploadOpen(false);
  }

  async function startOver() {
    await recording.reset();
    if (onScript) go("/");
    setUploadOpen(true);
  }

  return (
    <VideoContext value={recording.video}>
      {/* Screen readers hear each phase once; the rotating messages are visual only. */}
      <div role="status" aria-live="polite" className="sr-only">
        {recording.restoring && "Restoring your last test script."}
        {phase && ANNOUNCEMENTS[phase.phase]}
        {done && script && `Done. ${script.steps.length} steps ready to review.`}
      </div>

      <Welcome
        art={art}
        onUpload={() => setUploadOpen(true)}
        resume={script && !open ? <ResumeCard onOpen={() => go(SCRIPT_PATH)} onStartOver={startOver} /> : undefined}
      />

      <WorkspaceDialog
        open={open}
        onRequestClose={requestClose}
        expanded={view === "editor"}
        title={
          view === "editor"
            ? "Test script"
            : view === "done"
              ? "Analysis complete"
              : view === "empty"
                ? "No steps found"
              : view === "processing"
                ? "Analyzing the recording"
                : "Upload a screen recording"
        }
        hideTitle={view === "editor"}
        description={view === "upload" ? "One process per video. The analysis starts as soon as you drop it." : undefined}
      >
        {view === "upload" && (
          <div className="grid gap-4">
            {recording.error && (
              <div role="alert" className="grid justify-items-start gap-3 rounded-xl border border-fail/30 bg-fail-wash p-4">
                <p className="font-medium text-fail">{recording.error.message}</p>
                {(extraction.isError || capture.isError) && (
                  <Button variant="secondary" size="sm" onClick={() => run(recording.retry())}>
                    Try again
                  </Button>
                )}
              </div>
            )}
            {apiKey ? (
              <>
                <UploadZone onPick={(file) => run(recording.start(file))} />
                <ApiKeyStatus />
              </>
            ) : (
              <ApiKeyForm />
            )}
          </div>
        )}

        {view === "done" && <DonePanel />}

        {view === "empty" && (
          <div className="grid justify-items-start gap-4">
            <div role="alert" className="w-full rounded-xl border border-mark/40 bg-mark/10 p-4">
              <p className="font-medium">The AI could not find any steps in this video.</p>
              {recording.noSteps && <p className="text-ink-soft">{recording.noSteps}</p>}
            </div>
            <p className="text-sm text-ink-soft">
              Record one process in a business application, with the clicks on screen, then upload it again.
            </p>
            <Button variant="primary" onClick={startOver}>
              Start over
            </Button>
          </div>
        )}

        {phase && (
          <ProcessingPanel phase={phase.phase} since={phase.since} startedAt={recording.startedAt} />
        )}

        {view === "editor" && (
          <div className="grid gap-4">
            <ScriptEditor
              actions={
                <>
                  <StartOverButton onConfirm={startOver} />
                  <ExportButton />
                </>
              }
            />
          </div>
        )}

        <ConfirmDialog
          open={confirmingStop}
          onOpenChange={setConfirmingStop}
          title="Stop the analysis?"
          description="Closing stops the analysis of this video. To get its steps, you will need to upload it again."
          confirmLabel="Stop and close"
          onConfirm={async () => {
            await recording.reset();
            setUploadOpen(false);
          }}
        />
      </WorkspaceDialog>
    </VideoContext>
  );
}
