import type { Hunt, PlaySession } from "@/domain/types";
import type { HuntRepository } from "@/services/persistence/types";
import { CATALOG } from "@/test/factories";
import { startAutosave } from "./autosave";
import { useHuntDraft } from "./huntDraftStore";

const stored = new Map<string, string>();
const mockRepository: HuntRepository = {
  list: async () => [],
  get: async (id) => {
    const json = stored.get(id);
    return json ? (JSON.parse(json) as Hunt) : null;
  },
  save: async (hunt) => {
    stored.set(hunt.id, JSON.stringify(hunt));
  },
  remove: async (id) => {
    stored.delete(id);
  },
  getPlaySession: async (): Promise<PlaySession | null> => null,
  savePlaySession: async () => {},
};

jest.mock("@/services/persistence/huntRepository", () => ({
  get huntRepository() {
    return mockRepository;
  },
}));
jest.mock("expo-crypto", () => ({ randomUUID: () => "uuid-1" }));

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("hunt draft lifecycle", () => {
  let stop: () => void;
  beforeEach(() => {
    stored.clear();
    stop = startAutosave(10_000);
  });
  afterEach(() => stop());

  it("creates, edits, closes and reopens an identical hunt", async () => {
    const store = useHuntDraft.getState();
    const id = await store.createDraft();
    expect(stored.has(id)).toBe(true);

    store.selectSetupOption("theme", { kind: "catalog", optionId: "pirates" }, CATALOG);
    store.setAgeBand("age7to9");
    expect(useHuntDraft.getState().saveState).toBe("pending");
    const edited = useHuntDraft.getState().hunt;

    useHuntDraft.getState().closeHunt();
    await settle();
    expect(useHuntDraft.getState().hunt).toBeNull();

    await useHuntDraft.getState().openHunt(id);
    expect(useHuntDraft.getState().hunt).toEqual(edited);
    expect(useHuntDraft.getState().hunt?.setup.theme).toEqual({
      kind: "catalog",
      optionId: "pirates",
    });
  });

  it("reports a missing hunt", async () => {
    await useHuntDraft.getState().openHunt("ghost");
    expect(useHuntDraft.getState().loadState).toBe("notFound");
  });
});
