import { createSseParser, readSseData } from "./sse";

describe("createSseParser", () => {
  it("emits one payload per blank-line-terminated event", () => {
    const parser = createSseParser();
    expect(parser.push('data: {"a":1}\n\ndata: {"b":2}\n\n')).toEqual(['{"a":1}', '{"b":2}']);
  });

  it("joins multi-line data and ignores comments and other fields", () => {
    const parser = createSseParser();
    expect(
      parser.push(": keep-alive\nevent: message\nid: 7\ndata: first\ndata: second\n\n"),
    ).toEqual(["first\nsecond"]);
  });

  it("reassembles events split across chunks", () => {
    const parser = createSseParser();
    expect(parser.push("da")).toEqual([]);
    expect(parser.push("ta: hel")).toEqual([]);
    expect(parser.push("lo\n")).toEqual([]);
    expect(parser.push("\n")).toEqual(["hello"]);
  });

  it("handles CRLF split between two chunks without emitting an empty event", () => {
    const parser = createSseParser();
    expect(parser.push("data: x\r")).toEqual([]);
    expect(parser.push("\n\r\n")).toEqual(["x"]);
  });

  it("flushes a trailing event without final blank line", () => {
    const parser = createSseParser();
    expect(parser.push("data: tail")).toEqual([]);
    expect(parser.flush()).toEqual(["tail"]);
  });
});

describe("readSseData", () => {
  const streamOf = (chunks: string[]) => {
    const encoder = new TextEncoder();
    return new ReadableStream<Uint8Array>({
      start(controller) {
        for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
        controller.close();
      },
    });
  };

  it("yields payloads from a byte stream, including multi-byte characters split across chunks", async () => {
    const bytes = new TextEncoder().encode("data: trésor\n\n");
    const splitAt = bytes.indexOf(0xc3) + 1;
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(bytes.slice(0, splitAt));
        controller.enqueue(bytes.slice(splitAt));
        controller.close();
      },
    });
    const out: string[] = [];
    for await (const data of readSseData(body)) out.push(data);
    expect(out).toEqual(["trésor"]);
  });

  it("stops cleanly when the consumer breaks early", async () => {
    const out: string[] = [];
    for await (const data of readSseData(streamOf(["data: 1\n\n", "data: 2\n\n"]))) {
      out.push(data);
      break;
    }
    expect(out).toEqual(["1"]);
  });
});
