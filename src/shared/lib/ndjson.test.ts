import { describe, expect, it } from "vitest";
import { readNdjson } from "./ndjson";

function streamOf(chunks: string[]): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
      controller.close();
    },
  });
}

describe("readNdjson", () => {
  it("parses lines split across chunks", async () => {
    const lines: unknown[] = [];
    await readNdjson(streamOf(['{"a":', "1}\n{\"b\"", ":2}\n"]), (l) => lines.push(l));
    expect(lines).toEqual([{ a: 1 }, { b: 2 }]);
  });

  it("reads a last line with no newline and skips blank ones", async () => {
    const lines: unknown[] = [];
    await readNdjson(streamOf(['\n{"a":1}\n\n', '{"b":2}']), (l) => lines.push(l));
    expect(lines).toEqual([{ a: 1 }, { b: 2 }]);
  });
});
