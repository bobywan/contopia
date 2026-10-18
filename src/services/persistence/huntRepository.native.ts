import { openDatabaseAsync, type SQLiteDatabase } from "expo-sqlite";
import { summarizeHunt } from "@/domain/hunt";
import { huntSummarySchema } from "@/domain/schemas";
import { migrateHunt, parsePlaySession } from "./migrations";
import type { HuntRepository } from "./types";

let dbPromise: Promise<SQLiteDatabase> | null = null;

function db(): Promise<SQLiteDatabase> {
  dbPromise ??= openDatabaseAsync("contopia.db").then(async (database) => {
    await database.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS hunts (
        id TEXT PRIMARY KEY NOT NULL,
        schema_version INTEGER NOT NULL,
        updated_at TEXT NOT NULL,
        summary_json TEXT NOT NULL,
        document_json TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS play_sessions (
        hunt_id TEXT PRIMARY KEY NOT NULL,
        document_json TEXT NOT NULL
      );
    `);
    return database;
  });
  return dbPromise;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export const huntRepository: HuntRepository = {
  async list() {
    const rows = await (await db()).getAllAsync<{ summary_json: string }>(
      "SELECT summary_json FROM hunts ORDER BY updated_at DESC",
      [],
    );
    return rows.flatMap((row) => {
      const summary = huntSummarySchema.safeParse(parseJson(row.summary_json));
      return summary.success ? [summary.data] : [];
    });
  },

  async get(id) {
    const row = await (await db()).getFirstAsync<{ document_json: string }>(
      "SELECT document_json FROM hunts WHERE id = ?",
      [id],
    );
    return row ? migrateHunt(parseJson(row.document_json)) : null;
  },

  async save(hunt) {
    await (await db()).runAsync(
      `INSERT INTO hunts (id, schema_version, updated_at, summary_json, document_json)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         schema_version = excluded.schema_version,
         updated_at = excluded.updated_at,
         summary_json = excluded.summary_json,
         document_json = excluded.document_json`,
      [
        hunt.id,
        hunt.schemaVersion,
        hunt.updatedAt,
        JSON.stringify(summarizeHunt(hunt)),
        JSON.stringify(hunt),
      ],
    );
  },

  async remove(id) {
    const database = await db();
    await database.withTransactionAsync(async () => {
      await database.runAsync("DELETE FROM play_sessions WHERE hunt_id = ?", [id]);
      await database.runAsync("DELETE FROM hunts WHERE id = ?", [id]);
    });
  },

  async getPlaySession(huntId) {
    const row = await (await db()).getFirstAsync<{ document_json: string }>(
      "SELECT document_json FROM play_sessions WHERE hunt_id = ?",
      [huntId],
    );
    return row ? parsePlaySession(parseJson(row.document_json)) : null;
  },

  async savePlaySession(session) {
    await (await db()).runAsync(
      `INSERT INTO play_sessions (hunt_id, document_json) VALUES (?, ?)
       ON CONFLICT(hunt_id) DO UPDATE SET document_json = excluded.document_json`,
      [session.huntId, JSON.stringify(session)],
    );
  },
};
