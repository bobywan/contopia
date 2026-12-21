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

/**
 * Commits now instead of on the next idle turn, which a page being reloaded or closed never gets:
 * without it, an edit flushed while the page unloads is lost. Older browsers lack commit().
 */
function commitNow(tx: { commit?: () => void; done: Promise<void> }): Promise<void> {
  tx.commit?.();
  return tx.done;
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
    const tx = (await db()).transaction("hunts", "readwrite");
    await Promise.all([
      tx.store.put({
        id: hunt.id,
        schemaVersion: hunt.schemaVersion,
        updatedAt: hunt.updatedAt,
        summary: summarizeHunt(hunt),
        document: hunt,
      }),
      commitNow(tx),
    ]);
  },

  async remove(id) {
    const database = await db();
    const tx = database.transaction(["hunts", "playSessions"], "readwrite");
    await Promise.all([
      tx.objectStore("hunts").delete(id),
      tx.objectStore("playSessions").delete(id),
      commitNow(tx),
    ]);
  },

  async getPlaySession(huntId) {
    const row = await (await db()).get("playSessions", huntId);
    return row ? parsePlaySession(row.document) : null;
  },

  async savePlaySession(session: PlaySession) {
    const tx = (await db()).transaction("playSessions", "readwrite");
    await Promise.all([tx.store.put({ huntId: session.huntId, document: session }), commitNow(tx)]);
  },
};
