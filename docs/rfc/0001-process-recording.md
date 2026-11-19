# RFC 0001: Process Recording

Status: proposed. Author: Arthur Frollini. Date: 2026-11-19.

## Context

Consultants at system integrators write "test scripts": a list of steps, each with a screenshot, that tells someone how to repeat a process such as creating a purchase order. Today they write them by hand, and one two-minute process takes up to 45 minutes to document.

This app takes a screen recording (under three minutes), asks Gemini's video understanding API for the steps and their timestamps, and gives the consultant an editable test script with a screenshot per step, ready to export to Word.

## Goals

1. Upload a recording and get back an editable list of steps: action, description, expected result, screenshot.
2. Fix what the model got wrong without leaving the app: edit text, add, remove and reorder steps, re-pick a screenshot from another moment of the video, highlight the clicked element.
3. Get the result into the client's document: export to Word (.docx) with the screenshots inline.
4. Never lose work: a refresh restores the draft, video included.
5. Handle the unhappy paths: wrong file, too long, video Gemini cannot read, a recording with no actions, API failures.
6. Accessible and keyboard friendly: every action reachable by keyboard, dialogs that trap focus.

## Non-goals

Accounts, sharing and a server-side database; editing the video; custom columns and client templates (next step, see Future work); deploying to Vercel during the exercise (see Risks).

## Architecture

```
browser                                      Next.js route handler              Gemini
───────                                      ─────────────────────              ──────
pick video → probe (type, duration ≤ 3 min)
POST /api/extract (multipart) ─────────────→ validate type and size
                                             files.upload ─────────────────────→ store
  ← NDJSON {stage: uploading|processing|analyzing}
                                             poll files.get until ACTIVE
                                             generateContent (fps 2, JSON schema) → steps + MM:SS
                                             files.delete
  ← NDJSON {result} or {error}
seek <video> to each timestamp → canvas → JPEG screenshot
editor (reducer) ⇄ draft in IndexedDB
export → .docx built in the browser
```

### Decisions

- **Screenshots are taken in the browser.** The video is already there: seek a `<video>` element, draw the frame on a canvas, keep a JPEG. No ffmpeg on the server, no image storage, and re-picking a frame is the same function with another time. Cost: the video has to stay in the browser, which the IndexedDB draft already requires.
- **Files API, not inline video.** Inline data is limited to about 20 MB per request; a three-minute recording can be larger. The uploaded file is deleted right after the call.
- **Structured output.** `responseJsonSchema` generated from the zod schema the server validates against, so the model's answer is parsed, not scraped.
- **Two frames a second.** Gemini samples video at 1 fps by default, so a timestamp can be a second away from the click. 2 fps halves that for a small token cost on short videos. The prompt asks for the moment the target element is visible, and re-picking covers the rest.
- **Streaming stages.** The request takes 20 to 60 seconds. The route streams newline-delimited JSON so the page shows where it is (uploading, processing, analyzing) instead of a bare spinner.
- **Model** `gemini-3.8-flash` by default, `GEMINI_MODEL` to switch; compared against `gemini-4-hydrogen` on the sample videos.
- **The API key stays on the server** (`.env.local`, never `NEXT_PUBLIC_`).

### State

Each kind of state has one owner:

| State | Owner |
|---|---|
| Extraction request (pending, error, result) | TanStack Query `useMutation` |
| Extraction stage | callback from the NDJSON reader into the hook |
| The test script being edited | `useReducer` in `script/hooks/use-script.ts` |
| Draft persistence | IndexedDB (`idb-keyval`), restored on load, saved with a debounce |
| Screen phase | derived: empty → validating → extracting → capturing → editing, or error |
| Dialog open, hover, focus | local component state |

### Folders

Feature-based, each feature with `api/`, `hooks/`, `components/` and `lib/` as needed:

```
src/
  app/                    routes, layout, providers, /api/extract
  features/
    extraction/           upload, request, stages; server/gemini.ts
    video/                probe, frame capture, frame picker, highlight
    script/               steps model, reducer, draft, editor UI
    export/               docx builder
  shared/                 ui (buttons, Radix wrappers), lib (limits, utils)
```

### Accessibility

Radix (`radix-ui`) for Dialog (frame picker), AlertDialog (start over, delete step) and Slider (video position): focus trap, Escape, ARIA and arrow keys come with them. Native form controls with labels for every field; the upload zone is a button that also accepts drops; stage changes are announced in a live region.

## UX

- **Empty:** what the app does, one button to choose a video, drag and drop.
- **Extracting:** the stage and the elapsed time; the video is visible so the user knows it is the right one.
- **Errors:** say what happened and what to do, with "Try again" and "Choose another video". Too long or not a video is caught before upload.
- **No steps found:** Gemini's reason, plus "Add a step manually".
- **Editor:** title, then one row per step: number, screenshot (click to re-pick and highlight), action, description, expected result, move up/down, delete. Add a step after any row.
- **Keyboard:** Tab through fields; `Alt+↑/↓` moves the focused step.

## Testing

- **Unit (Vitest):** timestamp parsing, `toSteps` (clamping, ordering), the script reducer, the NDJSON reader, the docx builder (produces a document with one image per step).
- **E2E (Playwright):** upload a small fixture video, see the stages, edit a step, re-pick a frame, export a .docx, reload and find the draft, bad file and API error paths. The route runs against a fake Gemini (`GEMINI_FAKE=1` returns a fixture) so the suite is fast and deterministic. One manual run against the real API with the sample videos.

## Delivery

Private GitHub repository, one PR per point, atomic commits:

1. Scaffold and this RFC.
2. Core: upload, Gemini extraction, step list with screenshots.
3. Editing: text, add, remove, reorder.
4. Re-pick a frame and highlight.
5. Export to Word.
6. Draft persistence and start over.
7. Polish: errors, empty states, keyboard, live region.
8. E2E suite and README with tradeoffs.

## Risks

- **Timestamp accuracy.** Mitigated by 2 fps, the prompt and re-picking.
- **Vercel body limit (4.5 MB).** A real deploy would upload the video straight to storage (Vercel Blob or a resumable Gemini upload) instead of through the function.
- **Large drafts in IndexedDB.** One video and a few dozen JPEGs; fine for one draft, would need cleanup for many.

## Future work

Custom columns and client templates for the export, several scripts per user, sharing a script for review, detecting the clicked element's box from the model to pre-fill the highlight.
