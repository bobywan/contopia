import type { Hunt, HuntSummary, Id, PlaySession } from "@/domain/types";

export interface HuntRepository {
  list(): Promise<HuntSummary[]>;
  /** Throws `HuntDocumentError` when the stored document cannot be read; it is left in place. */
  get(id: Id): Promise<Hunt | null>;
  save(hunt: Hunt): Promise<void>;
  remove(id: Id): Promise<void>;
  getPlaySession(huntId: Id): Promise<PlaySession | null>;
  savePlaySession(session: PlaySession): Promise<void>;
}

export type HuntDocumentErrorCode = "unreadable" | "futureVersion" | "invalidExport";

export class HuntDocumentError extends Error {
  constructor(readonly code: HuntDocumentErrorCode) {
    super(`Hunt document error: ${code}`);
    this.name = "HuntDocumentError";
  }
}
