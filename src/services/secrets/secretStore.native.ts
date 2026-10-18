import * as SecureStore from "expo-secure-store";
import { parseCredential, type SecretStore, type StoredCredential } from "./types";

const ITEM = "contopia.aiCredential";
// Keychain/Keystore item that is never migrated to another device by a backup.
const OPTIONS = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };

let sessionCredential: StoredCredential | null = null;

export const secretStore: SecretStore = {
  async load() {
    return sessionCredential ?? parseCredential(await SecureStore.getItemAsync(ITEM, OPTIONS));
  },

  async save(credential, { remember }) {
    await this.clear();
    if (remember) await SecureStore.setItemAsync(ITEM, JSON.stringify(credential), OPTIONS);
    else sessionCredential = credential;
  },

  async clear() {
    sessionCredential = null;
    await SecureStore.deleteItemAsync(ITEM, OPTIONS);
  },
};
