import { STORY_OUTPUTS } from "../prompts/__fixtures__/storyOutputs";
import { createJsonLinesParser, parseJsonLines } from "./jsonLines";

const types = (text: string) =>
  parseJsonLines(text).map((item) => (item.ok ? (item.value as { type: string }).type : "invalid"));

describe("parseJsonLines", () => {
  it("reads one object per line", () => {
    expect(types(STORY_OUTPUTS.valid)).toEqual([
      "title",
      "pitch",
      "step",
      "step",
      "step",
      "conclusion",
    ]);
  });

  it("ignores Markdown fences and prose around the objects", () => {
    expect(types(STORY_OUTPUTS.markdown)).toEqual(types(STORY_OUTPUTS.valid));
  });

  it("reports a truncated trailing object as invalid", () => {
    const items = parseJsonLines(STORY_OUTPUTS.truncated);
    expect(items.map((item) => item.ok)).toEqual([true, true, true, false]);
  });

  it("handles objects sharing a line, spanning lines or separated by commas", () => {
    expect(types(STORY_OUTPUTS.disordered)).toEqual([
      "conclusion",
      "step",
      "title",
      "step",
      "step",
      "step",
      "pitch",
    ]);
  });

  it("keeps braces and escaped quotes inside strings", () => {
    const [item] = parseJsonLines('{"type":"title","text":"Le \\"coffre\\" {secret}"}');
    expect(item).toEqual({ ok: true, value: { type: "title", text: 'Le "coffre" {secret}' } });
  });

  it("gives the same result whatever the chunk boundaries", () => {
    const text = STORY_OUTPUTS.disordered;
    const parser = createJsonLinesParser();
    const items = [...text].flatMap((char) => parser.push(char)).concat(parser.flush());
    expect(items).toEqual(parseJsonLines(text));
  });
});
