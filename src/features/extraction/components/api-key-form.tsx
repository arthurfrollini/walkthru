"use client";

import { buttonClass } from "@/shared/ui/button";
import { saveApiKey } from "../lib/api-key";

const AI_STUDIO = "https://aistudio.google.com/apikey";

/** Asks for the visitor's Gemini key before the first upload. */
export function ApiKeyForm() {
  return (
    <form
      className="grid gap-4 rounded-lg border border-line bg-surface p-6 sm:p-8"
      onSubmit={(event) => {
        event.preventDefault();
        const value = new FormData(event.currentTarget).get("key");
        if (typeof value === "string" && value.trim()) saveApiKey(value.trim());
      }}
    >
      <div className="grid gap-1">
        <h3 className="text-lg font-semibold">Add your Gemini API key</h3>
        <p className="text-sm text-ink-soft">
          Walkthru runs in your browser and sends the video straight to Google with your key. The key stays in this
          browser; there is no server in between.
        </p>
      </div>
      <div className="grid gap-1.5">
        <label htmlFor="gemini-key" className="text-sm font-medium">
          Gemini API key
        </label>
        <input
          id="gemini-key"
          name="key"
          type="password"
          required
          autoComplete="off"
          spellCheck={false}
          className="h-11 rounded-lg border border-line bg-canvas px-3 font-mono text-sm"
        />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className={buttonClass("primary")}>
          Save key
        </button>
        <a href={AI_STUDIO} target="_blank" rel="noreferrer" className="text-sm text-brand underline underline-offset-2">
          Get a free key in Google AI Studio
        </a>
      </div>
    </form>
  );
}

/** Shown under the drop zone once a key is saved. */
export function ApiKeyStatus() {
  return (
    <p className="text-sm text-ink-soft">
      Using your Gemini API key, saved in this browser.{" "}
      <button type="button" className="text-brand underline underline-offset-2" onClick={() => saveApiKey("")}>
        Remove key
      </button>
    </p>
  );
}
