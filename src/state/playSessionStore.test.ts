import type { PlaySession } from "@/domain/types";
import { usePlaySession } from "./playSessionStore";

const mockSaved: PlaySession[] = [];
let mockFailNextSave = false;

jest.mock("@/services/persistence/huntRepository", () => ({
  huntRepository: {
    getPlaySession: async () => mockSaved.at(-1) ?? null,
    savePlaySession: async (session: PlaySession) => {
      if (mockFailNextSave) {
        mockFailNextSave = false;
        throw new Error("disk full");
      }
      mockSaved.push(session);
    },
  },
}));
jest.spyOn(console, "error").mockImplementation(() => {});

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("play session store", () => {
  it("saves every action in order and resumes from the last one", async () => {
    const store = usePlaySession.getState();
    await store.load("h1");
    expect(usePlaySession.getState().session).toBeNull();

    store.start("h1");
    store.revealHint("step-a");
    store.next(3);
    store.next(3);
    store.next(3);
    await settle();
    expect(mockSaved.map((s) => s.currentStepIndex)).toEqual([0, 0, 1, 2]);
    expect(mockSaved[1]?.revealedHintLevels).toEqual({ "step-a": 1 });

    usePlaySession.setState({ session: null, loadedHuntId: null });
    await usePlaySession.getState().load("h1");
    expect(usePlaySession.getState().session?.currentStepIndex).toBe(2);
  });

  it("reports a failed save and keeps the progress in memory", async () => {
    mockFailNextSave = true;
    usePlaySession.getState().previous(3);
    await settle();
    expect(usePlaySession.getState().saveFailed).toBe(true);
    expect(usePlaySession.getState().session?.currentStepIndex).toBe(1);
    usePlaySession.getState().finish();
    await settle();
    expect(usePlaySession.getState().saveFailed).toBe(false);
    expect(mockSaved.at(-1)?.finishedAt).not.toBeNull();
  });
});
