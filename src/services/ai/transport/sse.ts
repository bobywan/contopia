export interface SseParser {
  /** Feeds decoded text and returns the `data` payload of every event completed by it. */
  push(text: string): string[];
  /** Returns the payload of a trailing event not terminated by a blank line. */
  flush(): string[];
}

export function createSseParser(): SseParser {
  let pending = "";
  let dataLines: string[] = [];

  const dispatch = (out: string[]) => {
    if (dataLines.length > 0) {
      out.push(dataLines.join("\n"));
      dataLines = [];
    }
  };

  const consumeLine = (line: string, out: string[]) => {
    if (line === "") {
      dispatch(out);
      return;
    }
    if (line.startsWith(":")) return;
    const colon = line.indexOf(":");
    const field = colon === -1 ? line : line.slice(0, colon);
    let value = colon === -1 ? "" : line.slice(colon + 1);
    if (value.startsWith(" ")) value = value.slice(1);
    if (field === "data") dataLines.push(value);
  };

  return {
    push(text) {
      const out: string[] = [];
      let buffer = pending + text;
      // A CR at the very end may be the first half of a CRLF split across chunks.
      if (buffer.endsWith("\r")) {
        pending = "\r";
        buffer = buffer.slice(0, -1);
      } else {
        pending = "";
      }
      const lines = buffer.replace(/\r\n|\r/g, "\n").split("\n");
      pending = (lines.pop() ?? "") + pending;
      for (const line of lines) consumeLine(line, out);
      return out;
    },
    flush() {
      const out: string[] = [];
      const rest = pending.replace(/\r$/, "");
      pending = "";
      if (rest !== "") consumeLine(rest, out);
      dispatch(out);
      return out;
    },
  };
}

export async function* readSseData(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  const parser = createSseParser();
  let finished = false;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      yield* parser.push(decoder.decode(value, { stream: true }));
    }
    finished = true;
    yield* parser.push(decoder.decode());
    yield* parser.flush();
  } finally {
    if (!finished) await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}
