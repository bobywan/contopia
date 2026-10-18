import { buildHunt, LATER } from "@/test/factories";
import v1Fixture from "./__fixtures__/hunt-v1.json";
import { parseHuntExport, serializeHuntExport } from "./exportImport";
import { migrateHunt, parsePlaySession } from "./migrations";
import { HuntDocumentError } from "./types";

function errorCode(run: () => unknown): string | null {
  try {
    run();
    return null;
  } catch (error) {
    return error instanceof HuntDocumentError ? error.code : "other";
  }
}

describe("migrateHunt", () => {
  it("reads the v1 fixture", () => {
    const hunt = migrateHunt(v1Fixture);
    expect(hunt.route).toEqual(["spot-1", "spot-2", "spot-3"]);
    expect(hunt.story?.steps).toHaveLength(3);
  });

  it("rejects garbage and documents from a newer app", () => {
    expect(errorCode(() => migrateHunt(null))).toBe("unreadable");
    expect(errorCode(() => migrateHunt({ schemaVersion: 1, id: "x" }))).toBe("unreadable");
    expect(errorCode(() => migrateHunt({ ...v1Fixture, schemaVersion: 99 }))).toBe("futureVersion");
  });
});

describe("export / import", () => {
  it("round-trips a hunt under a fresh id", () => {
    const hunt = buildHunt(4, true);
    const imported = parseHuntExport(serializeHuntExport(hunt), "hunt-2", LATER);
    expect(imported).toEqual({ ...hunt, id: "hunt-2", updatedAt: LATER });
  });

  it("rejects files that are not Contopia exports", () => {
    expect(errorCode(() => parseHuntExport("not json", "x", LATER))).toBe("invalidExport");
    expect(errorCode(() => parseHuntExport('{"format":"other","hunt":{}}', "x", LATER))).toBe(
      "invalidExport",
    );
  });
});

it("ignores an unreadable play session", () => {
  expect(parsePlaySession({ huntId: "x" })).toBeNull();
});
