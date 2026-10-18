import { huntSchema, playSessionSchema } from "@/domain/schemas";
import type { Hunt, PlaySession } from "@/domain/types";
import { HUNT_SCHEMA_VERSION } from "@/domain/types";
import { HuntDocumentError } from "./types";

type RawDocument = Record<string, unknown>;

/** `MIGRATIONS[n]` turns a version n document into version n + 1. Never edit a shipped one. */
const MIGRATIONS: Readonly<Record<number, (doc: RawDocument) => RawDocument>> = {};

function isRecord(value: unknown): value is RawDocument {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function migrateHunt(raw: unknown): Hunt {
  if (!isRecord(raw) || typeof raw.schemaVersion !== "number") {
    throw new HuntDocumentError("unreadable");
  }
  if (raw.schemaVersion > HUNT_SCHEMA_VERSION) throw new HuntDocumentError("futureVersion");

  let doc = raw;
  for (let version = raw.schemaVersion; version < HUNT_SCHEMA_VERSION; version++) {
    const step = MIGRATIONS[version];
    if (!step) throw new HuntDocumentError("unreadable");
    doc = { ...step(doc), schemaVersion: version + 1 };
  }

  const parsed = huntSchema.safeParse(doc);
  if (!parsed.success) throw new HuntDocumentError("unreadable");
  return parsed.data;
}

/** Play sessions are disposable: an unreadable one is simply ignored. */
export function parsePlaySession(raw: unknown): PlaySession | null {
  const parsed = playSessionSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}
