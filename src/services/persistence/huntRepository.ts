import { type DBSchema, type IDBPDatabase, openDB } from "idb";
import { summarizeHunt } from "@/domain/hunt";
import { huntSummarySchema } from "@/domain/schemas";
import type { Hunt, HuntSummary, PlaySession } from "@/domain/types";
import { migrateHunt, parsePlaySession } from "./migrations";
import type { HuntRepository } from "./types";

interface ContopiaDb extends DBSchema {
  hunts: {
    key: string;
    value: {
      id: string;
      schemaVersion: number;
      updatedAt: string;
      summary: unknown;
      document: unknown;
    };
  };
  playSessions: { key: string; value: { huntId: string; document: unknown } };
}

let dbPromise: Promise<IDBPDatabase<ContopiaDb>> | null = null;
let persistRequested = false;

function db(): Promise<IDBPDatabase<ContopiaDb>> {
  dbPromise ??= openDB<ContopiaDb>("contopia", 1, {
    upgrade(database) {
      database.createObjectStore("hunts", { keyPath: "id" });
      database.createObjectStore("playSessions", { keyPath: "huntId" });
    },
  });
  return dbPromise;
}

/** Asks the browser not to evict our data under storage pressure; refusal is not an error. */
function requestPersistentStorage(): void {
  if (persistRequested) return;
  persistRequested = true;
  navigator.storage?.persist?.().catch((error: unknown) => {
    console.warn("navigator.storage.persist failed", error);
  });
}

export const huntRepository: HuntRepository = {
  async list() {
    const rows = await (await db()).getAll("hunts");
    // Same validation as native: older summaries get defaults, unreadable ones are skipped (not deleted).
    const summaries: HuntSummary[] = rows.flatMap((row) => {
      const summary = huntSummarySchema.safeParse(row.summary);
      return summary.success ? [summary.data] : [];
    });
    return summaries.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },

  async get(id) {
    const row = await (await db()).get("hunts", id);
    return row ? migrateHunt(row.document) : null;
  },

  async save(hunt: Hunt) {
    requestPersistentStorage();
    await (await db()).put("hunts", {
      id: hunt.id,
      schemaVersion: hunt.schemaVersion,
      updatedAt: hunt.updatedAt,
      summary: summarizeHunt(hunt),
      document: hunt,
    });
  },

  async remove(id) {
    const database = await db();
    const tx = database.transaction(["hunts", "playSessions"], "readwrite");
    await Promise.all([
      tx.objectStore("hunts").delete(id),
      tx.objectStore("playSessions").delete(id),
      tx.done,
    ]);
  },

  async getPlaySession(huntId) {
    const row = await (await db()).get("playSessions", huntId);
    return row ? parsePlaySession(row.document) : null;
  },

  async savePlaySession(session: PlaySession) {
    await (await db()).put("playSessions", { huntId: session.huntId, document: session });
  },
};
