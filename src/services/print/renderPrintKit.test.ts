import { buildHunt, buildStep, buildStepContent, CATALOG } from "@/test/factories";
import { ALL_PARTS, cardPageCount, previewKit, renderPrintKit } from "./renderPrintKit";

const hunt = { ...buildHunt(5, true), child: { firstName: "Léa" } };
const only = (part: keyof typeof ALL_PARTS) => ({
  cards: false,
  roadmap: false,
  diploma: false,
  alignment: false,
  [part]: true,
});
const between = (html: string, start: string, end: string) =>
  html.slice(html.indexOf(start), html.indexOf(end, html.indexOf(start)));

describe("renderPrintKit", () => {
  it("renders a self-contained A4 document", () => {
    const html = renderPrintKit(hunt, CATALOG, ALL_PARTS);
    expect(html.startsWith("<!doctype html>")).toBe(true);
    expect(html).toContain("size: A4");
    expect(html).not.toMatch(/https?:\/\/|<script|<link|url\(/i);
    expect(html).toMatchSnapshot();
  });

  it("puts 4 cards per sheet and never shows answers or hints on them", () => {
    const html = renderPrintKit(hunt, CATALOG, only("cards"));
    expect(html.match(/class="card"/g)).toHaveLength(5);
    expect(html.match(/class="sheet cards"/g)).toHaveLength(cardPageCount(5));
    expect(cardPageCount(5)).toBe(2);
    const step = buildStepContent();
    expect(html).toContain(step.riddle.replace("'", "&#39;"));
    expect(html).not.toContain(step.answer);
    expect(html).not.toContain("Derrière le coussin rouge");
    for (const hint of step.hints) expect(html).not.toContain(hint.text.replace("'", "&#39;"));
  });

  it("tells the parent where each card goes and what it leads to", () => {
    const roadmap = renderPrintKit(hunt, CATALOG, only("roadmap"));
    const first = between(roadmap, "Carte 1", "Carte 2");
    expect(first).toContain("À remettre à l’enfant");
    expect(first).toContain("Elle mène à : Salon · Cachette 1");
    expect(between(roadmap, "Carte 3", "Carte 4")).toContain("À cacher : Salon · Cachette 2");
    expect(roadmap).toContain("Réponse : Bibliothèque du salon");
    expect(roadmap).toContain("Indice 3 : Sur l&#39;étagère.");
  });

  it("leaves out the hints and the answer the parent did not write", () => {
    const step = buildStep("spot-1", { answer: "" });
    step.hints[0].text = "";
    step.hints[2].text = " ";
    const partial = {
      ...hunt,
      story: hunt.story && { ...hunt.story, steps: [step] },
      route: ["spot-1"],
    };
    const html = renderPrintKit(partial, CATALOG, only("roadmap"));
    expect(html.match(/Indice \d/g)).toEqual(["Indice 1"]);
    expect(html).not.toContain("Réponse :");
  });

  it("substitutes the hero and escapes parent text", () => {
    const risky = {
      ...hunt,
      story: hunt.story && {
        ...hunt.story,
        steps: [buildStep("spot-1", { riddle: "<b>[[HERO]]</b> & le coffre" })],
      },
      route: ["spot-1"],
    };
    const html = renderPrintKit(risky, CATALOG, { ...only("cards"), diploma: true });
    expect(html).toContain("&lt;b&gt;Léa&lt;/b&gt; &amp; le coffre");
    expect(html).not.toContain("[[HERO]]");
    expect(html).toContain("Bravo Léa !");
    expect(html).toContain("Mission accomplie : Retrouver la carte");
  });

  it("uses the character's address on the diploma without a first name", () => {
    const anonymous = { ...hunt, child: { firstName: null } };
    expect(renderPrintKit(anonymous, CATALOG, only("diploma"))).toContain("Bravo Moussaillon !");
  });

  it("previews only numbers and riddles, hero token replaced", () => {
    const anonymous = {
      ...hunt,
      child: { firstName: null },
      story: hunt.story && {
        ...hunt.story,
        steps: hunt.story.steps.map((s) => ({ ...s, riddle: "[[HERO]], cherche." })),
      },
    };
    const preview = previewKit(anonymous, CATALOG);
    expect(preview.cards).toHaveLength(5);
    expect(preview.cards.map((c) => Object.keys(c))).toEqual(Array(5).fill(["position", "riddle"]));
    expect(preview.cards[0]?.riddle).toBe("Moussaillon, cherche.");
    expect(preview.bravoName).toBe("Moussaillon");
  });
});
