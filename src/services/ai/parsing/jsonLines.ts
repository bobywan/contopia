export type JsonLinesItem = { ok: true; value: unknown } | { ok: false; raw: string };

export interface JsonLinesParser {
  /** Feeds streamed text; returns every top-level object it completed. */
  push(text: string): JsonLinesItem[];
  /** Ends the stream; an unfinished object comes back as invalid (truncated output). */
  flush(): JsonLinesItem[];
}

/**
 * Scans for balanced top-level `{...}` objects instead of splitting on newlines, so Markdown
 * fences, prose, commas, pretty-printed objects and several objects per line are all tolerated.
 */
export function createJsonLinesParser(): JsonLinesParser {
  let current = "";
  let depth = 0;
  let inString = false;
  let escaped = false;

  const parse = (raw: string): JsonLinesItem => {
    try {
      return { ok: true, value: JSON.parse(raw) };
    } catch {
      return { ok: false, raw };
    }
  };

  return {
    push(text) {
      const out: JsonLinesItem[] = [];
      for (const char of text) {
        if (depth === 0) {
          if (char === "{") {
            current = char;
            depth = 1;
          }
          continue;
        }
        current += char;
        if (inString) {
          if (escaped) escaped = false;
          else if (char === "\\") escaped = true;
          else if (char === '"') inString = false;
        } else if (char === '"') inString = true;
        else if (char === "{") depth += 1;
        else if (char === "}") {
          depth -= 1;
          if (depth === 0) out.push(parse(current));
        }
      }
      return out;
    },
    flush() {
      const rest = depth > 0 ? current : "";
      current = "";
      depth = 0;
      inString = false;
      escaped = false;
      return rest ? [{ ok: false, raw: rest }] : [];
    },
  };
}

export function parseJsonLines(text: string): JsonLinesItem[] {
  const parser = createJsonLinesParser();
  return [...parser.push(text), ...parser.flush()];
}
