# Walkthru

Upload a screen recording of a business process and get back a test script: one step per action, each with an action, a description, an expected result and a screenshot. Fix what the model got wrong, then export it to Word.

Consultants write these scripts by hand for user acceptance testing (UAT) and training. Walkthru drafts one from a single recording of the process.

**Try it:** [walkthru-six.vercel.app](https://walkthru-six.vercel.app), with your own [Gemini API key](https://aistudio.google.com/apikey).

![The landing page](docs/landing.png)

![The editor with the steps Gemini wrote for a recorded purchase order](docs/editor.png)

## Running it

```bash
npm install
npm run dev                 # http://localhost:3000
```

The app asks for a Gemini API key the first time you upload; you can get a free one in [Google AI Studio](https://aistudio.google.com/apikey). The key stays in your browser's localStorage and is sent only to Google.

No recording at hand? `node scripts/record-sample.mjs` records a short fake ERP session (creating a purchase order) with Playwright, to `samples/purchase-order.webm`.

| Command | What it runs |
|---|---|
| `npm test` | Vitest unit tests |
| `npm run e2e` | Playwright on a production build, with Google's API mocked and an axe audit |
| `npm run lint`, `npm run typecheck` | ESLint, TypeScript |

`NEXT_PUBLIC_GEMINI_MODEL` changes the model (default `gemini-3.8-flash`).

## Using it

1. **Upload a recording** opens a dialog. The first time, it asks for your Gemini key. The file is checked in the browser first: type, size, length (four minutes) and whether it plays.
2. **The analysis** runs in the same dialog. The message changes with each stage, with a progress bar and the elapsed time. Closing asks first, because it cancels the analysis.
3. **Done:** a check draws itself, then the dialog grows into the editor at `/script`.
4. **The editor:**
   - edit the title and every field;
   - add, delete (with confirmation) and reorder steps: drag them by their handle, or use Move up/down and Alt+↑/↓;
   - click a screenshot to pick another moment of the video, and drag over it to box what was clicked.
5. **Export to Word:** a table with #, Step, Expected result and an empty Pass / Fail column for the tester. Each screenshot sits under its step, with the box drawn into it.
6. **The work is kept** in the browser. A reload restores it. Back on the landing, a card shows the script in progress with Open and Start over.

## How it works

Everything runs in the browser. There is no backend: the Next.js app is static, and the browser talks to Gemini directly with the visitor's key.

```
browser                                                          Gemini API
check the file (type, size, length, plays)
files.upload (resumable) ──────────────────────────────────────→ store
poll files.get until ACTIVE
generateContent (2 fps, JSON schema) ──────────────────────────→ steps + MM:SS
files.delete
validate the answer with zod
seek a <video> to each timestamp, draw it on a canvas → screenshot
editor (reducer) ⇄ draft in IndexedDB
.docx built in the browser
```

Stack: Next.js 16, React 19, TypeScript, TanStack Query, Radix (`radix-ui`), Motion, Tailwind 4, `@google/genai`, `docx`, zod, `idb-keyval`.

### Feature folders

```
src/
  app/                  layout, pages (/ and /script), landing art
  features/
    recording/          the use case: landing, workspace dialog, progress, Done, resume, start over
    extraction/         API key, upload zone, the Gemini calls and their errors, the answer's schema
    video/              probe, frame capture, frame picker, highlight
    script/             step model, reducer, editor
    export/             Word document
    draft/              IndexedDB persistence
  shared/               hooks, small libs, buttons and dialogs
```

- Each feature has an `index.ts`. An ESLint rule rejects imports of another feature's internals.
- Dependencies point one way: `recording` composes the others, `export` and `extraction` use `script`, `script` uses `video`, and `video` uses only `shared`.

### State

| State | Owner |
|---|---|
| Probe, extraction, screenshots, export | TanStack Query mutations (pending, error, data) |
| The loaded video | the probe mutation's `data`, or the restored draft's |
| Current stage and when it began | derived from the mutations; the hook records when each Gemini stage started |
| The script being edited | a reducer behind two contexts (state, dispatch); rows dispatch directly |
| Stored draft | a query read once per page load, plus a debounced autosave |
| The Gemini key | localStorage, read with `useSyncExternalStore` |
| Which screen is open | the path (`/script`) for the editor; local state for the upload dialog |

## Decisions and trade-offs

- **The visitor brings their own key.**
  - Gains: no server, no shared quota to abuse, and no 4.5 MB request limit when hosted on Vercel, since the video never passes through a function.
  - Costs: the key lives in the browser. That is fine for a personal tool; a product with accounts would proxy the calls or use short-lived tokens.
- **Screenshots come from the browser.** No ffmpeg and no image storage. Re-picking a frame is the same function with another time. The video has to stay in the browser, which the draft needs anyway.
- **Gemini gives times, not pictures.** At its default of one frame a second, a timestamp can land a second off. Sampling at 2 fps, a prompt asking for the moment the target is visible, and the frame picker narrow that.
- **Files API rather than inline video.** Inline requests top out around 20 MB, which three minutes of video can pass. The file is deleted after the call.
- **Structured output** validated with zod, so a malformed answer becomes a clear error rather than a broken table.
- **Stopping cancels the work:** polling and generateContent take the abort signal. An upload already in flight finishes, then nothing else runs and the file is deleted.
- **The progress percentage is an estimate.** Each stage owns a slice of the bar and slows near its end. It stops at 99 until the steps arrive.
- **`/script` is set with `history.pushState`**, so nothing remounts; a reload there restores the draft.
- **No database, no accounts.** One draft per browser.

## Error handling

| What goes wrong | What the user sees |
|---|---|
| Not a video, too large, too long, empty, will not play | Rejected before upload, with what to do instead |
| A file that never opens | Times out after 15 seconds, suggests MP4 |
| No connection | "Could not reach Gemini" |
| A rejected key | "Gemini rejected your API key", with Remove key below |
| Gemini cannot process the video, takes too long, is rate limited or down | A message for each, with Try again |
| A malformed answer from the model | A clear message, with Try again |
| A recording with no actions | Gemini's reason, and Start over |
| Screenshots or the Word export fail | A message, with Try again |
| Leaving during the analysis | The browser asks to confirm |

## Accessibility

- Radix dialogs, alert dialogs and the slider bring focus trapping, Escape and arrow keys.
- Every field has a label.
- Each stage is announced once in a live region; the rotating messages stay visual.
- The e2e suite runs an axe audit (WCAG 2.1 A and AA) on the landing, upload, analysis, editor and frame picker.
- Motion follows the system's reduced-motion setting.

## Tests

- **Vitest:** timestamp parsing and turning the model's answer into steps, the reducer and the highlight geometry, the progress estimate, Gemini error messages, and the Word document, unzipped to check its text and images.
- **Playwright** on a production build, with `e2e/gemini.ts` standing in for Google's API (upload, status, generateContent, delete):
  - the key form, a rejected key, and the key reaching only Google's host;
  - upload, the analysis, Done, editing, deleting;
  - reordering by drag and by keyboard;
  - re-picking a frame with a highlight;
  - exporting and opening the .docx;
  - reload and resume, start over, stopping the analysis;
  - error and empty paths, and the axe audit.
- **Against the real API:** the recorded ERP sample gives five correct steps in about 20 seconds with `gemini-3.8-flash`.

## Known limits and next steps

- **Custom columns:** the client's own columns and Word template.
- **Model-drawn boxes:** ask Gemini for the clicked element's box to pre-fill the highlight.
- **Keyboard:** the box can only be drawn with a pointer.
- **Unsaved edits:** an edit made in the last 400 ms before closing the tab is not saved.
- **Escape with stacked dialogs:** with a dialog open over the workspace, Radix sends Escape to the workspace layer. The stacked dialogs close themselves on their own keydown to work around it.

## How this was built

With Claude Code as the coding agent: an RFC first (`docs/rfc/0001-process-recording.md`, written under the working name Process Recording), then one pull request per point, with atomic commits and tests. I set the direction and reviewed the result in the browser as it went: scope, feature folders and where each kind of state lives; TanStack Query, Radix and Motion; the look, and the flow from landing to dialog to editor.
