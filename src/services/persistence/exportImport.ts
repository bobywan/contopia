import type { Hunt, Id, IsoDateTime } from "@/domain/types";
import { migrateHunt } from "./migrations";
import { HuntDocumentError } from "./types";

const EXPORT_FORMAT = "contopia-hunt";

/** The export holds the hunt document only: never settings, provider or key. */
export function serializeHuntExport(hunt: Hunt): string {
  return JSON.stringify(
    { format: EXPORT_FORMAT, schemaVersion: hunt.schemaVersion, hunt },
    null,
    2,
  );
}

/**
 * Imported hunts get a fresh id so an import can never overwrite an existing hunt.
 * Play sessions are not exported.
 */
export function parseHuntExport(text: string, newId: Id, now: IsoDateTime): Hunt {
  let payload: unknown;
  try {
    payload = JSON.parse(text);
  } catch {
    throw new HuntDocumentError("invalidExport");
  }
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("format" in payload) ||
    payload.format !== EXPORT_FORMAT ||
    !("hunt" in payload)
  ) {
    throw new HuntDocumentError("invalidExport");
  }
  return { ...migrateHunt(payload.hunt), id: newId, updatedAt: now };
}

export function exportFileName(hunt: Hunt): string {
  const slug = (hunt.story?.title.text ?? "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${slug || "chasse"}-${hunt.updatedAt.slice(0, 10)}.contopia.json`;
}
