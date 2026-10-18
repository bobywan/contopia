import type { StoryContext } from "@/domain/types";
import { STORY_OUTPUTS } from "./prompts/__fixtures__/storyOutputs";
import { PROVIDER_CONFIG } from "./providers/config";
import { createStoryService } from "./storyService";
import {
  type CompletionRequest,
  type CompletionResult,
  LlmError,
  type LlmProvider,
  type StoryGenerationEvent,
  type StreamChunk,
} from "./types";

const CONTEXT: StoryContext = {
  theme: "Pirates",
  character: "Moussaillon",
  companion: "Perroquet",
  quest: "Retrouver le trésor",
  tone: "adventure",
  ageBand: "age4to6",
  terrain: "indoor",
  route: [
    {
      position: 1,
      zoneLabel: "Salon",
      hidingSpotLabel: "Canapé",
      location: "indoor",
      isTreasure: false,
    },
    {
      position: 2,
      zoneLabel: "Cuisine",
      hidingSpotLabel: "Réfrigérateur",
      location: "indoor",
      isTreasure: false,
    },
    {
      position: 3,
      zoneLabel: "Chambre",
      hidingSpotLabel: "Lit",
      location: "indoor",
      isTreasure: true,
    },
  ],
};

const ACTIVE = { providerId: "gemini", modelId: "test-model" } as const;

type Step = () => Promise<string> | string;

/** Streams each answer in small chunks; a step that throws simulates a failed request. */
function fakeProvider(streams: Step[], completions: Step[] = []) {
  const requests: CompletionRequest[] = [];
  const provider: LlmProvider = {
    descriptor: PROVIDER_CONFIG.gemini,
    async *streamText(request): AsyncGenerator<StreamChunk> {
      requests.push(request);
      const next = streams.shift();
      if (!next) throw new Error("unexpected stream call");
      const text = await next();
      for (let i = 0; i < text.length; i += 7) yield { kind: "delta", text: text.slice(i, i + 7) };
      yield { kind: "done", finishReason: "stop", usage: null };
    },
    async completeText(request): Promise<CompletionResult> {
      requests.push(request);
      const next = completions.shift();
      if (!next) throw new Error("unexpected completion call");
      return { text: await next(), finishReason: "stop", usage: null };
    },
    async checkCredentials() {},
  };
  return { provider, requests };
}

function service(provider: LlmProvider, sleeps: number[] = []) {
  return createStoryService({
    getProvider: () => provider,
    loadCredentials: async () => ({ apiKey: "test-key" }),
    sleep: async (ms) => {
      sleeps.push(ms);
    },
  });
}

async function collect(events: AsyncIterable<StoryGenerationEvent>) {
  const out: StoryGenerationEvent[] = [];
  for await (const event of events) out.push(event);
  return out;
}

const summary = (events: StoryGenerationEvent[]) =>
  events.map((event) => {
    if (event.type === "line") {
      return event.line.type === "step" ? `step${event.line.position}` : event.line.type;
    }
    if (event.type === "lineRejected") return `rejected:${event.issues.join(",")}`;
    if (event.type === "completed") return `completed:${event.missingPositions.join(",")}`;
    return event.type;
  });

const rateLimited = () => {
  throw new LlmError({ code: "rateLimited", providerId: "gemini", retryAfterMs: 1500 });
};
const unavailable = () => {
  throw new LlmError({ code: "providerUnavailable", providerId: "gemini" });
};

describe("storyService.generateStory", () => {
  it("emits every validated line as it arrives", async () => {
    const { provider, requests } = fakeProvider([() => STORY_OUTPUTS.valid]);
    const events = await collect(
      service(provider).generateStory({ context: CONTEXT, provider: ACTIVE }),
    );
    expect(summary(events)).toEqual([
      "started",
      "title",
      "pitch",
      "step1",
      "step2",
      "step3",
      "conclusion",
      "completed:",
    ]);
    const prompt = requests[0]?.messages.map((message) => message.content).join("\n") ?? "";
    expect(prompt).toContain('cachette "Réfrigérateur"');
    expect(prompt).toContain("[[HERO]]");
  });

  it("accepts lines in any order and rejects invalid duplicates", async () => {
    const { provider } = fakeProvider([() => STORY_OUTPUTS.disordered]);
    const events = await collect(
      service(provider).generateStory({ context: CONTEXT, provider: ACTIVE }),
    );
    expect(summary(events)).toEqual([
      "started",
      "conclusion",
      "step3",
      "title",
      "step1",
      "step2",
      "rejected:invalidLine",
      "pitch",
      "completed:",
    ]);
  });

  it("reports the steps lost in a truncated output", async () => {
    const { provider } = fakeProvider([() => STORY_OUTPUTS.truncated]);
    const events = await collect(
      service(provider).generateStory({ context: CONTEXT, provider: ACTIVE }),
    );
    expect(summary(events)).toEqual([
      "started",
      "title",
      "pitch",
      "step1",
      "rejected:invalidJson",
      "completed:2,3",
    ]);
  });

  it("rejects a riddle that names its hiding spot", async () => {
    const line = JSON.stringify({
      type: "step",
      position: 1,
      kind: "rhyme",
      riddle: "Regarde sous le canapé du salon.",
      hints: ["Le salon.", "Là où l'on s'assoit.", "Sous le coussin."],
      answer: "Canapé",
    });
    const { provider } = fakeProvider([() => `${line}\n${STORY_OUTPUTS.valid}`]);
    const events = await collect(
      service(provider).generateStory({ context: CONTEXT, provider: ACTIVE }),
    );
    expect(summary(events).slice(0, 2)).toEqual(["started", "rejected:content.answerInRiddle"]);
    expect(events.at(-1)).toMatchObject({ type: "completed", missingPositions: [] });
  });

  it("waits for retryAfterMs then retries a rate-limited stream", async () => {
    const sleeps: number[] = [];
    const { provider } = fakeProvider([rateLimited, () => STORY_OUTPUTS.valid]);
    const events = await collect(
      service(provider, sleeps).generateStory({ context: CONTEXT, provider: ACTIVE }),
    );
    expect(sleeps).toEqual([1500]);
    expect(events.at(-1)).toEqual({ type: "completed", usage: null, missingPositions: [] });
  });

  it("falls back to a non-streaming call when streaming fails before any line", async () => {
    const { provider } = fakeProvider([unavailable], [() => STORY_OUTPUTS.markdown]);
    const events = await collect(
      service(provider).generateStory({ context: CONTEXT, provider: ACTIVE }),
    );
    expect(summary(events).filter((entry) => entry.startsWith("step"))).toEqual([
      "step1",
      "step2",
      "step3",
    ]);
  });

  it("throws invalidOutput when nothing usable came back", async () => {
    const { provider } = fakeProvider([() => "Désolé, je ne peux pas."]);
    await expect(
      collect(service(provider).generateStory({ context: CONTEXT, provider: ACTIVE })),
    ).rejects.toMatchObject({ detail: { code: "invalidOutput" } });
  });
});

describe("storyService single-line tasks", () => {
  const step2 = STORY_OUTPUTS.valid.split("\n")[3] ?? "";

  it("retries an invalid answer and returns the requested step", async () => {
    const { provider, requests } = fakeProvider([], [() => '{"type":"step"}', () => step2]);
    const line = await service(provider).regenerateStep({
      context: CONTEXT,
      provider: ACTIVE,
      position: 2,
      pitch: "Un perroquet a perdu sa carte.",
      previous: null,
      next: null,
      rejectedRiddle: "Ancienne énigme",
    });
    expect(line.position).toBe(2);
    expect(requests).toHaveLength(2);
    expect(requests[0]?.responseFormat.kind).toBe("jsonSchema");
  });

  it("refuses a step for another position", async () => {
    const { provider } = fakeProvider([], [() => step2, () => step2, () => step2]);
    const current = JSON.parse(STORY_OUTPUTS.valid.split("\n")[2] ?? "");
    await expect(
      service(provider).refineStep({
        context: CONTEXT,
        provider: ACTIVE,
        current,
        instruction: "Plus drôle",
      }),
    ).rejects.toMatchObject({ detail: { code: "invalidOutput" } });
  });
});
