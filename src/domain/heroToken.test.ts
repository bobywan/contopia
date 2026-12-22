import { buildHunt, CATALOG } from "@/test/factories";
import { containsHeroToken, heroAddress, retokenizeHero, substituteHero } from "./heroToken";

describe("heroAddress", () => {
  it("uses the character's address, a custom role, or nothing", () => {
    const hunt = buildHunt(3);
    const withCharacter = (character: typeof hunt.setup.character) => ({
      ...hunt,
      setup: { ...hunt.setup, character },
    });
    expect(heroAddress(withCharacter({ kind: "catalog", optionId: "cabin-boy" }), CATALOG)).toBe(
      "moussaillon",
    );
    expect(heroAddress(withCharacter({ kind: "custom", label: "Pilote" }), CATALOG)).toBe("Pilote");
    expect(
      heroAddress(withCharacter({ kind: "catalog", optionId: "explorer" }), CATALOG),
    ).toBeNull();
    expect(heroAddress(withCharacter(null), CATALOG)).toBeNull();
  });
});

describe("retokenizeHero", () => {
  it("replaces the whole-word first name, whatever its case or accents", () => {
    expect(retokenizeHero("Léa, bravo ! LEA et lea gagnent.", "Léa")).toBe(
      "[[HERO]], bravo ! [[HERO]] et [[HERO]] gagnent.",
    );
  });

  it("accepts another hyphen, space or apostrophe than the one in the name", () => {
    expect(retokenizeHero("Bravo Anne Lise !", "Anne-Lise")).toBe("Bravo [[HERO]] !");
    expect(retokenizeHero("Bravo N’Golo !", "N'Golo")).toBe("Bravo [[HERO]] !");
  });

  it("leaves words that merely contain the name and empty names alone", () => {
    expect(retokenizeHero("Le Léandre de Léa", "Léa")).toBe("Le Léandre de [[HERO]]");
    expect(retokenizeHero("Bravo Léa", null)).toBe("Bravo Léa");
    expect(retokenizeHero("Bravo A", "A")).toBe("Bravo A");
  });

  it("is the inverse of substituteHero", () => {
    const text = "[[HERO]], cherche sous le lit.";
    expect(retokenizeHero(substituteHero(text, "Tom", "x"), "Tom")).toBe(text);
  });
});

describe("substituteHero", () => {
  it("uses the first name when given", () => {
    expect(substituteHero("Bravo [[HERO]] !", "Léa", "moussaillon")).toBe("Bravo Léa !");
  });

  it("falls back to the character address and capitalises at sentence start", () => {
    expect(
      substituteHero("[[HERO]], regarde. [[HERO]] avance vers [[HERO]].", null, "moussaillon"),
    ).toBe("Moussaillon, regarde. Moussaillon avance vers moussaillon.");
    expect(substituteHero("« [[HERO]] ! »", "  ", "moussaillon")).toBe("« Moussaillon ! »");
  });

  it("tolerates case and spacing slips from the model", () => {
    expect(substituteHero("Salut [[ hero ]] et [[Hero]]", "Tom", "x")).toBe("Salut Tom et Tom");
    expect(containsHeroToken("Salut [[ hero ]]")).toBe(true);
    expect(containsHeroToken("Salut Tom")).toBe(false);
  });
});
