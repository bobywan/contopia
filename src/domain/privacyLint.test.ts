import { containsFirstName, lintPrivacy } from "./privacyLint";

const codes = (text: string, firstName: string | null = null) =>
  lintPrivacy(text, firstName).map((i) => i.code);

describe("lintPrivacy", () => {
  it("accepts ordinary hiding spot labels", () => {
    expect(codes("Sous le coussin du canapé")).toEqual([]);
    expect(codes("Tiroir n°2 de la commode")).toEqual([]);
  });

  it("flags contact data and addresses", () => {
    expect(codes("écris à papa@example.fr")).toEqual(["privacy.email"]);
    expect(codes("appelle le 06 12 34 56 78")).toEqual(["privacy.phone"]);
    expect(codes("+33 6 12 34 56 78")).toEqual(["privacy.phone"]);
    expect(codes("12 rue des Lilas")).toEqual(["privacy.postalAddress"]);
    expect(codes("75011 Paris")).toEqual(["privacy.postalCode"]);
  });

  it("flags the child's first name regardless of case and accents", () => {
    expect(codes("La chambre de Zoé", "Zoe")).toEqual(["privacy.firstName"]);
    expect(codes("la chambre de ZOÉ", "Zoé")).toEqual(["privacy.firstName"]);
    expect(codes("la chambre d’Anne Lise", "Anne-Lise")).toEqual(["privacy.firstName"]);
  });

  it("matches whole words only", () => {
    expect(containsFirstName("Le zoo du salon", "Zo")).toBe(false);
    expect(containsFirstName("Sous le lit", "Li")).toBe(false);
    expect(containsFirstName("Cadeau pour Léo.", "leo")).toBe(true);
    expect(containsFirstName("n'importe quoi", null)).toBe(false);
  });

  it("carries the given path", () => {
    expect(lintPrivacy("a@b.fr", null, ["route", 2, "spot"])[0]?.path).toEqual([
      "route",
      2,
      "spot",
    ]);
  });
});
