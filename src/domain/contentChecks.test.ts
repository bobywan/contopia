import { buildStepContent } from "@/test/factories";
import { getAgeProfile } from "./ageProfiles";
import { checkStepContent, checkTextBlock, countWords } from "./contentChecks";

const young = getAgeProfile("age4to6");
const codes = (issues: { code: string }[]) => issues.map((i) => i.code);

describe("checkTextBlock", () => {
  it("accepts a short plain title", () => {
    expect(checkTextBlock("title", "Le trésor de [[HERO]]", young)).toEqual([]);
  });

  it("flags empty, too long, markup and unknown placeholders", () => {
    expect(codes(checkTextBlock("title", "  ", young))).toEqual(["content.empty"]);
    expect(checkTextBlock("title", "un deux trois quatre cinq six sept", young)).toEqual([
      { code: "content.tooLong", path: ["title"], params: { max: 6, count: 7 } },
    ]);
    expect(codes(checkTextBlock("pitch", "**Attention** matelot", young))).toEqual([
      "content.markup",
    ]);
    expect(codes(checkTextBlock("pitch", "Bonjour [[NAME]]", young))).toEqual([
      "content.unknownPlaceholder",
    ]);
  });
});

describe("checkStepContent", () => {
  it("accepts a well-formed step", () => {
    expect(checkStepContent(buildStepContent(), young, "Bibliothèque")).toEqual([]);
  });

  it("flags a riddle kind too hard for the age band", () => {
    expect(codes(checkStepContent(buildStepContent({ kind: "simpleCipher" }), young, "x"))).toEqual(
      ["content.kindNotAllowed"],
    );
  });

  it("flags a riddle that names its own hiding spot", () => {
    const content = buildStepContent({ riddle: "Va voir sous le CANAPÉ du salon." });
    expect(codes(checkStepContent(content, young, "canape"))).toEqual(["content.answerInRiddle"]);
  });

  it("flags hints out of order and an empty answer", () => {
    const base = buildStepContent();
    const [h1, h2, h3] = base.hints;
    const content = { ...base, hints: [h2, h1, h3] as typeof base.hints, answer: "" };
    expect(codes(checkStepContent(content, young, "x"))).toEqual([
      "content.hintOrder",
      "content.hintOrder",
      "content.empty",
    ]);
  });
});

it("counts words on any whitespace", () => {
  expect(countWords("  un\ndeux\t trois ")).toBe(3);
});
