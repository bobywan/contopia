import type { Issue, IssueCode } from "./types";

// ponytail: French-oriented regex heuristics; they warn the parent, they are not a PII classifier.
const PATTERNS: readonly [IssueCode, RegExp][] = [
  ["privacy.email", /[^\s@]+@[^\s@]+\.[^\s@]+/],
  ["privacy.phone", /(?:\+33\s?|\b0)[1-9](?:[\s.-]?\d{2}){4}\b/],
  [
    "privacy.postalAddress",
    /\b\d{1,4}\s*(?:bis|ter)?\s*,?\s*(?:rue|avenue|av\.|boulevard|bd|chemin|allée|impasse|place|route|quai|cours|lieu-dit)\b/i,
  ],
  ["privacy.postalCode", /\b\d{5}\b/],
];

function fold(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function containsFirstName(text: string, firstName: string | null): boolean {
  const name = fold(firstName?.trim() ?? "");
  if (name.length < 2) return false;
  return new RegExp(`(^|[^\\p{L}])${escapeRegExp(name)}($|[^\\p{L}])`, "u").test(fold(text));
}

/** Flags personal data in free text typed by the parent before it can reach the model. */
export function lintPrivacy(
  text: string,
  firstName: string | null,
  path: Issue["path"] = [],
): Issue[] {
  const issues: Issue[] = PATTERNS.filter(([, pattern]) => pattern.test(text)).map(([code]) => ({
    code,
    path,
    params: {},
  }));
  if (containsFirstName(text, firstName)) {
    issues.push({ code: "privacy.firstName", path, params: {} });
  }
  return issues;
}
