import { randomUUID } from "expo-crypto";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import type { HuntSummary, Id } from "@/domain/types";
import { fr } from "@/i18n/fr";
import { exportTextFile, pickTextFile } from "@/services/files/textFile";
import {
  exportFileName,
  parseHuntExport,
  serializeHuntExport,
} from "@/services/persistence/exportImport";
import { huntRepository } from "@/services/persistence/huntRepository";
import { HuntDocumentError } from "@/services/persistence/types";
import { useHuntDraft } from "@/state/huntDraftStore";

type Notice = { kind: "error" | "info"; message: string } | null;

export function useHuntLibrary() {
  const router = useRouter();
  const createDraft = useHuntDraft((s) => s.createDraft);
  const [hunts, setHunts] = useState<HuntSummary[] | null>(null);
  const [notice, setNotice] = useState<Notice>(null);

  const refresh = useCallback(async () => {
    try {
      setHunts(await huntRepository.list());
    } catch (error) {
      console.error("list hunts failed", error);
      setHunts([]);
      setNotice({ kind: "error", message: fr.home.loadError });
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  const createHunt = async () => {
    try {
      const id = await createDraft();
      router.push({ pathname: "/hunt/[huntId]/setup", params: { huntId: id } });
    } catch (error) {
      console.error("create hunt failed", error);
      setNotice({ kind: "error", message: fr.home.createError });
    }
  };

  const importHunt = async () => {
    setNotice(null);
    try {
      const text = await pickTextFile();
      if (text === null) return;
      await huntRepository.save(parseHuntExport(text, randomUUID(), new Date().toISOString()));
      setNotice({ kind: "info", message: fr.home.imported });
      await refresh();
    } catch (error) {
      console.error("import hunt failed", error);
      const futureVersion = error instanceof HuntDocumentError && error.code === "futureVersion";
      setNotice({
        kind: "error",
        message: futureVersion ? fr.home.importFutureVersion : fr.home.importError,
      });
    }
  };

  const exportHunt = async (id: Id) => {
    setNotice(null);
    try {
      const hunt = await huntRepository.get(id);
      if (hunt) await exportTextFile(exportFileName(hunt), serializeHuntExport(hunt));
    } catch (error) {
      console.error("export hunt failed", error);
      setNotice({ kind: "error", message: fr.home.exportError });
    }
  };

  return { hunts, notice, createHunt, importHunt, exportHunt };
}
