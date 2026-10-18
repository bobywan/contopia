import { containsHeroToken, substituteHero } from "./heroToken";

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
