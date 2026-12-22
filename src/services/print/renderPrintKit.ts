import { heroAddress, substituteHero } from "@/domain/heroToken";
import { spotLabel } from "@/domain/hunt";
import { writtenHints } from "@/domain/storyEdits";
import type { CatalogOption, Hunt, SetupChoice, Step } from "@/domain/types";
import { fr } from "@/i18n/fr";

export interface PrintParts {
  cards: boolean;
  roadmap: boolean;
  diploma: boolean;
  alignment: boolean;
}

export const ALL_PARTS: PrintParts = { cards: true, roadmap: true, diploma: true, alignment: true };

const CARDS_PER_SHEET = 4;
// ponytail: fixed-height sheets; at most 3 roadmap entries fit with the longest hints (25 words each).
const STEPS_PER_ROADMAP_SHEET = 3;

export const cardPageCount = (steps: number) => Math.ceil(steps / CARDS_PER_SHEET);

const escapeHtml = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

function chunk<T>(items: readonly T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, i) =>
    items.slice(i * size, (i + 1) * size),
  );
}

function choiceLabel(choice: SetupChoice | null, catalog: readonly CatalogOption[]): string {
  if (!choice) return "";
  if (choice.kind === "custom") return choice.label;
  return catalog.find((o) => o.id === choice.optionId)?.label ?? "";
}

// Sheets are exactly A4 with no page margin, so 2 × 2 cards are true A6 (105 × 148.5 mm).
const STYLE = `
@page { size: A4; margin: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { font-family: -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; color: #1F2933;
  -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.sheet { width: 210mm; height: 297mm; overflow: hidden; position: relative; break-after: page; page-break-after: always; }
.sheet:last-child { break-after: auto; page-break-after: auto; }
.cards .card { position: absolute; width: 105mm; height: 148.5mm; padding: 9mm; border: 0.3mm dashed #9AA5B1; }
.cards .card:nth-child(2) { left: 105mm; }
.cards .card:nth-child(3) { top: 148.5mm; }
.cards .card:nth-child(4) { left: 105mm; top: 148.5mm; }
.band { background: #1F3A5F; color: #FFF8EC; border-radius: 3mm; padding: 2.5mm 4mm; font-weight: 700; font-size: 11pt; }
.riddle { margin: 8mm 0 0; line-height: 1.45; }
.riddle.lg { font-size: 17pt; } .riddle.md { font-size: 14pt; } .riddle.sm { font-size: 12pt; }
.signature { margin-top: 5mm; font-style: italic; font-size: 11pt; color: #1F3A5F; }
.number { position: absolute; right: 9mm; bottom: 7mm; font-size: 7pt; color: #9AA5B1; }
.doc { padding: 15mm; }
h1 { font-size: 20pt; color: #1F3A5F; margin: 0 0 4mm; }
h2 { font-size: 12pt; color: #1F3A5F; margin: 0 0 2mm; }
.note { font-size: 10pt; margin: 0 0 6mm; }
.box { border: 0.3mm solid #E7ECF2; border-radius: 3mm; padding: 4mm; margin-bottom: 5mm; font-size: 11pt; line-height: 1.4; break-inside: avoid; }
.box p { margin: 1mm 0; }
.box .strong { font-weight: 700; }
.diploma { display: block; text-align: center; padding: 40mm 20mm; }
.diploma .frame { border: 2mm double #E0A526; border-radius: 6mm; padding: 25mm 12mm; height: 210mm; }
.diploma .bravo { font-size: 30pt; font-weight: 700; color: #1F3A5F; margin: 18mm 0 10mm; }
.diploma .quest { font-size: 15pt; margin: 0 0 30mm; }
.square { width: 100mm; height: 100mm; border: 0.4mm solid #1F2933; margin: 12mm auto; }
.ruler { width: 100mm; height: 8mm; margin: 0 auto; border: 0.4mm solid #1F2933; border-top: none;
  background: repeating-linear-gradient(to right, #1F2933 0, #1F2933 0.3mm, transparent 0.3mm, transparent 10mm); }
`;

function riddleSize(text: string): "lg" | "md" | "sm" {
  const words = text.split(/\s+/).length;
  return words <= 25 ? "lg" : words <= 45 ? "md" : "sm";
}

function heroName(hunt: Hunt, catalog: readonly CatalogOption[]): string {
  return hunt.child.firstName?.trim() || heroAddress(hunt, catalog) || fr.story.heroFallback;
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Pure: what the on-screen preview may show. Riddles only, never answers, hints or hiding spots. */
export function previewKit(hunt: Hunt, catalog: readonly CatalogOption[]) {
  const name = heroName(hunt, catalog);
  const hero = (text: string) => substituteHero(text, hunt.child.firstName, name);
  return {
    title: hero(hunt.story?.title.text ?? ""),
    cards: (hunt.story?.steps ?? []).map((step, i) => ({
      position: i + 1,
      riddle: hero(step.riddle),
    })),
    bravoName: capitalize(name),
  };
}

/** Pure: the complete printable kit as one HTML document. Child cards never carry answers or hints. */
export function renderPrintKit(
  hunt: Hunt,
  catalog: readonly CatalogOption[],
  parts: PrintParts,
): string {
  const story = hunt.story;
  const name = heroName(hunt, catalog);
  const hero = (text: string) => escapeHtml(substituteHero(text, hunt.child.firstName, name));
  const title = hero(story?.title.text ?? "");
  const steps: readonly Step[] = story?.steps ?? [];
  const companion = escapeHtml(choiceLabel(hunt.setup.companion, catalog));
  const place = (spotId: string) => escapeHtml(spotLabel(hunt, spotId));
  const sheets: string[] = [];

  if (parts.cards) {
    for (const [sheet, group] of chunk(steps, CARDS_PER_SHEET).entries()) {
      const cards = group.map((step, i) => {
        const position = sheet * CARDS_PER_SHEET + i + 1;
        return `<div class="card"><div class="band">${title}</div><p class="riddle ${riddleSize(step.riddle)}">${hero(step.riddle)}</p>${companion ? `<p class="signature">— ${companion}</p>` : ""}<span class="number">${position}</span></div>`;
      });
      sheets.push(`<section class="sheet cards">${cards.join("")}</section>`);
    }
  }

  if (parts.roadmap && story) {
    const entry = (step: Step, index: number) => {
      const previous = steps[index - 1];
      const where = previous ? fr.print.hideAt(place(previous.targetSpotId)) : fr.print.handToChild;
      const hints = writtenHints(step)
        .map((text, i) => `<p>${fr.print.hint(i + 1, hero(text))}</p>`)
        .join("");
      return `<div class="box"><h2>${fr.print.cardNumber(index + 1)}</h2><p class="strong">${where}</p><p>${fr.print.leadsTo(place(step.targetSpotId))}</p>${step.answer.trim() ? `<p>${fr.print.answer(hero(step.answer))}</p>` : ""}${hints}</div>`;
    };
    sheets.push(
      `<section class="sheet doc"><h1>${fr.print.roadmapTitle} · ${title}</h1><p class="note">${fr.print.roadmapIntro}</p><div class="box"><h2>${fr.print.readAtStart}</h2><p>${hero(story.pitch.text)}</p></div><div class="box"><h2>${fr.print.readAtEnd}</h2><p>${hero(story.conclusion.text)}</p></div></section>`,
    );
    const indexed = steps.map((step, index) => ({ step, index }));
    for (const group of chunk(indexed, STEPS_PER_ROADMAP_SHEET)) {
      sheets.push(
        `<section class="sheet doc">${group.map(({ step, index }) => entry(step, index)).join("")}</section>`,
      );
    }
  }

  if (parts.diploma) {
    const quest = escapeHtml(choiceLabel(hunt.setup.quest, catalog));
    const bravo = escapeHtml(capitalize(name));
    sheets.push(
      `<section class="sheet diploma"><div class="frame"><h1>${fr.print.diplomaTitle}</h1><p class="bravo">${fr.print.diplomaBravo(bravo)}</p>${quest ? `<p class="quest">${fr.print.diplomaQuest(quest)}</p>` : ""}<p>${fr.print.diplomaDate}</p></div></section>`,
    );
  }

  if (parts.alignment) {
    sheets.push(
      `<section class="sheet doc"><h1>${fr.print.alignmentTitle}</h1><p class="note">${fr.print.alignmentHelp}</p><div class="square"></div><div class="ruler"></div></section>`,
    );
  }

  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${fr.print.documentTitle(title)}</title><style>${STYLE}</style></head><body>${sheets.join("")}</body></html>`;
}
