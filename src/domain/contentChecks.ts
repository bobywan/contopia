import type { AgeProfile, Issue, StepContent } from "./types";

export type TextBlockKind = "title" | "pitch" | "conclusion";

const MAX_WORDS: Record<TextBlockKind, "titleMaxWords" | "pitchMaxWords" | "conclusionMaxWords"> = {
  title: "titleMaxWords",
  pitch: "pitchMaxWords",
  conclusion: "conclusionMaxWords",
};

const MARKUP = /```|\*\*|__|^#{1,6}\s|^\s*[-*]\s|<\/?[a-z][^>]*>/m;
const UNKNOWN_PLACEHOLDER = /\[\[(?!\s*hero\s*\]\])[^\]]*\]\]|\{\{[^}]*\}\}/i;

export function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function fold(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function checkText(text: string, maxWords: number, path: Issue["path"]): Issue[] {
  if (text.trim() === "") return [{ code: "content.empty", path, params: {} }];
  const issues: Issue[] = [];
  const count = countWords(text);
  if (count > maxWords) {
    issues.push({ code: "content.tooLong", path, params: { max: maxWords, count } });
  }
  if (MARKUP.test(text)) issues.push({ code: "content.markup", path, params: {} });
  if (UNKNOWN_PLACEHOLDER.test(text)) {
    issues.push({ code: "content.unknownPlaceholder", path, params: {} });
  }
  return issues;
}

export function checkTextBlock(kind: TextBlockKind, text: string, profile: AgeProfile): Issue[] {
  return checkText(text, profile[MAX_WORDS[kind]], [kind]);
}

/** `spotLabel` is the target hiding spot: the riddle must point to it without naming it. */
export function checkStepContent(
  content: StepContent,
  profile: AgeProfile,
  spotLabel: string,
): Issue[] {
  const issues = checkText(content.riddle, profile.riddleMaxWords, ["riddle"]);
  if (!profile.allowedRiddleKinds.includes(content.kind)) {
    issues.push({ code: "content.kindNotAllowed", path: ["kind"], params: { kind: content.kind } });
  }
  const label = fold(spotLabel.trim());
  if (label.length > 2 && fold(content.riddle).includes(label)) {
    issues.push({ code: "content.answerInRiddle", path: ["riddle"], params: {} });
  }
  content.hints.forEach((hint, index) => {
    if (hint.level !== index + 1) {
      issues.push({ code: "content.hintOrder", path: ["hints", index], params: {} });
    }
    issues.push(...checkText(hint.text, profile.hintMaxWords, ["hints", index]));
  });
  if (content.answer.trim() === "") {
    issues.push({ code: "content.empty", path: ["answer"], params: {} });
  }
  return issues;
}
