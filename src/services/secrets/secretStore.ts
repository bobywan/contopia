import { type DBSchema, type IDBPDatabase, openDB } from "idb";
import { parseCredential, type SecretStore, type StoredCredential } from "./types";

// Web: the credential is AES-GCM encrypted with a non-extractable CryptoKey kept in IndexedDB,
// so the raw key never sits in storage and the CryptoKey cannot be exported by script.
// ponytail: this protects the key at rest, not against script running in this origin (the CSP does).

interface VaultDb extends DBSchema {
  vault: {
    key: "wrappingKey" | "credential";
    value: CryptoKey | { iv: Uint8Array<ArrayBuffer>; data: ArrayBuffer };
  };
}

let dbPromise: Promise<IDBPDatabase<VaultDb>> | null = null;
let sessionCredential: StoredCredential | null = null;

function db(): Promise<IDBPDatabase<VaultDb>> {
  dbPromise ??= openDB<VaultDb>("contopia-secrets", 1, {
    upgrade(database) {
      database.createObjectStore("vault");
    },
  });
  return dbPromise;
}

async function wrappingKey(): Promise<CryptoKey> {
  const database = await db();
  const existing = await database.get("vault", "wrappingKey");
  if (existing instanceof CryptoKey) return existing;
  const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, [
    "encrypt",
    "decrypt",
  ]);
  await database.put("vault", key, "wrappingKey");
  return key;
}

export const secretStore: SecretStore = {
  async load() {
    if (sessionCredential) return sessionCredential;
    const record = await (await db()).get("vault", "credential");
    if (!record || record instanceof CryptoKey) return null;
    try {
      const plain = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: record.iv },
        await wrappingKey(),
        record.data,
      );
      return parseCredential(new TextDecoder().decode(plain));
    } catch {
      return null;
    }
  },

  async save(credential, { remember }) {
    await this.clear();
    if (!remember) {
      sessionCredential = credential;
      return;
    }
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      await wrappingKey(),
      new TextEncoder().encode(JSON.stringify(credential)),
    );
    await (await db()).put("vault", { iv, data }, "credential");
  },

  async clear() {
    sessionCredential = null;
    await (await db()).delete("vault", "credential");
  },
};
