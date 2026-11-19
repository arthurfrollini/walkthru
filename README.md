# Process Recording

Upload a screen recording of a business process and get back a test script: one step per action, each with an action, a description, an expected result and a screenshot. Fix what the model got wrong, then export it to Word.

Consultants write these scripts by hand for user acceptance testing and training. A two-minute process can take 45 minutes to document; here it takes the length of the recording plus the analysis.

## Running it

```bash
npm install
echo "GEMINI_API_KEY=..." > .env.local
npm run dev                 # http://localhost:3000
```

No recording at hand? `node scripts/record-sample.mjs` records a short fake ERP session (creating a purchase order) to `samples/purchase-order.webm`.

| Command | What it runs |
|---|---|
| `npm test` | Vitest unit tests |
| `npm run e2e` | Playwright against a production build, with a fake Gemini |
| `npm run lint`, `npm run typecheck` | ESLint, TypeScript |

Environment: `GEMINI_API_KEY` (required), `GEMINI_MODEL` (default `gemini-3.8-flash`), `GEMINI_FAKE=1` to answer with a fixture instead of calling Gemini.

## What it does

1. **Check the video in the browser.** Type, size, whether it plays and its length are checked before anything is uploaded.
2. **Extract the steps on the server.** `POST /api/extract` uploads the video to Gemini's Files API, waits until it is processed, asks for steps as JSON (a schema generated from the same zod schema that validates the answer) at 2 frames per second, then deletes the file. The stages stream back as newline-delimited JSON, so the page can say what is happening.
3. **Take the screenshots in the browser.** For each step's timestamp, a `<video>` element seeks to it and the frame is drawn on a canvas.
4. **Edit.**
   - Text, title.
   - Add, delete (with confirmation) and reorder steps, also with Alt+↑/↓.
   - Re-pick a screenshot from any moment of the video, and draw a box around what was clicked.
5. **Export to Word.** A table with #, Step, Expected result and an empty Pass / Fail column, each screenshot under its step, highlights drawn into the images.
6. **Keep the work.** The script and the video live in IndexedDB; a reload restores them. Start over clears them.

## How it is built

Next.js 16 (App Router), React 19, TypeScript, TanStack Query, Radix (`radix-ui`), Tailwind, `@google/genai`, `docx`, zod, `idb-keyval`.

### Feature folders

```
src/
  app/                  layout, page, providers, /api/extract
  features/
    recording/          the use case: probe, extract, capture, edit, start over
    extraction/         upload zone, request, stages, Gemini schema; server/ for the API call
    video/              probe, frame capture, frame picker, highlight
    script/             step model, reducer, editor
    export/             Word document
    draft/              IndexedDB persistence
  shared/               hooks, small libs, Radix confirm dialog
```

- Each feature exposes an `index.ts`. An ESLint rule rejects importing another feature's internals.
- Dependencies point one way:
  - `recording` composes the others;
  - `export` and `extraction` use `script`;
  - `script` uses `video`;
  - `video` depends on nothing but `shared`.

### State

| State | Owner |
|---|---|
| Probe, extraction, screenshots, export | TanStack Query mutations (pending, error, data) |
| The loaded video | the probe mutation's `data`, or the restored draft's |
| Extraction stage | callback from the stream reader into the hook |
| The script being edited | a reducer behind two contexts, state and dispatch; rows dispatch directly, no props threaded through |
| Stored draft | a TanStack query read once per page load, plus a debounced autosave |
| Dialog open, drag in progress | local component state |

## Decisions and trade-offs

- **Screenshots come from the browser, not the server.**
  - Gains: no ffmpeg and no image storage. Re-picking a frame is the same function with another time, and the server only ever sees the video once.
  - Costs: the video has to stay in the browser, which the draft already needs, and screenshots are JPEG data URLs in memory.
- **Gemini gives times, not pictures.** At its default of 1 frame per second, a timestamp can land up to a second off. Three things narrow that:
  - sampling at 2 fps;
  - a prompt that asks for the moment the target element is visible;
  - the frame picker for whatever remains.
- **Files API rather than inline video.** Inline requests are limited to about 20 MB, which a three-minute recording can exceed. The uploaded file is deleted right after the call.
- **Structured output**, validated with zod on the way back. A malformed answer becomes a clear error instead of a broken table.
- **Streaming stages over a single request** instead of a job queue with polling. Simpler for videos under three minutes; a queue would be the next step for longer ones or many users.
- **No database, no accounts.** One draft per browser. Sharing and several scripts per person are the next step.
- **The Pass / Fail column** is there because test scripts are run by testers during UAT; the exported document is ready to fill in.

## Known limits and next steps

- **Deploying to Vercel:** a function accepts at most 4.5 MB of body, so the browser would upload straight to storage (Vercel Blob, or Gemini's resumable upload through a server-issued URL) instead of through the route.
- **Client templates:** custom columns and the client's own Word template.
- **Faster highlighting:** ask the model for the clicked element's box to pre-fill the highlight.
- **Cancelling:** an analysis cannot be cancelled once started, and an edit made in the last 400 ms before closing the tab is not saved.
- **Keyboard:** the highlight box is drawn with a pointer only.

## Tests

- **Vitest** covers the logic in isolation:
  - timestamp parsing and mapping the model's answer to steps;
  - the stream reader, the script reducer and the highlight geometry;
  - the Word document, unzipped to check its text and embedded images.
- **Playwright** runs the app against a production build with `GEMINI_FAKE=1`:
  - extraction, editing, reordering by keyboard and deleting;
  - re-picking a frame with a highlight, and exporting and opening the .docx;
  - restoring after a reload, starting over, and the error and empty paths.
- **Against the real API:** the recorded ERP sample gave five correct steps in about 21 seconds with `gemini-3.8-flash`.

## How this was built

With Claude Code as the coding agent.

- First an RFC (`docs/rfc/0001-process-recording.md`). Then one pull request per point, each with atomic commits and tests.
- I set the direction: the scope, feature folders, which state goes where, TanStack Query for async state, Radix for accessibility. The agent wrote the code and merged each PR once lint, types, unit and e2e tests passed locally.
- The e2e tests caught real issues along the way:
  - labels that made each field's accessible name include its value;
  - a "start over" that a quick reload could undo.
