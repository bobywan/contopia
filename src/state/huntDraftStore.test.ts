import type { Hunt, PlaySession } from "@/domain/types";
import type { HuntRepository } from "@/services/persistence/types";
import { buildHunt, buildStepContent } from "@/test/factories";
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

    store.selectSetupOption("theme", { kind: "catalog", optionId: "pirates" });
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

  it("keeps steps in sync with the route and becomes ready once everything is validated", async () => {
    const hunt = { ...buildHunt(3, true), child: { firstName: "Léa" } };
    stored.set(hunt.id, JSON.stringify(hunt));
    await useHuntDraft.getState().openHunt(hunt.id);
    const store = useHuntDraft.getState();

    store.removeRouteStop("spot-1");
    let story = useHuntDraft.getState().hunt?.story;
    expect(story?.steps.map((s) => [s.targetSpotId, s.status])).toEqual([
      ["spot-2", "stale"],
      ["spot-3", "stale"],
    ]);
    expect(story?.title.status).toBe("generated");

    store.addRouteStop("spot-1");
    story = useHuntDraft.getState().hunt?.story;
    expect(story?.steps.map((s) => [s.targetSpotId, s.status])).toEqual([
      ["spot-2", "stale"],
      ["spot-1", "pending"],
      ["spot-3", "stale"],
    ]);

    store.editBlock({ kind: "title", text: "Le trésor de Léa" });
    expect(useHuntDraft.getState().hunt?.story?.title.text).toBe("Le trésor de [[HERO]]");

    store.applyGenerated({ kind: "step", index: 1, content: buildStepContent() });
    store.validateBlock({ kind: "step", index: 0 });
    store.validateBlock({ kind: "step", index: 2 });
    store.validateAll();
    expect(useHuntDraft.getState().hunt?.status).toBe("ready");
  });

  it("reports a missing hunt", async () => {
    await useHuntDraft.getState().openHunt("ghost");
    expect(useHuntDraft.getState().loadState).toBe("notFound");
  });
});
