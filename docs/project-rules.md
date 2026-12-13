# Project rules by area

Rules specific to Contopia, by folder. `AGENTS.md` links here; read the section for the folder you touch.

## Architecture (`src/`)

Layers, imports only go down:

1. `src/app/`: Expo Router routes. Read params, render a feature screen. No logic.
2. `src/features/<feature>/`: screens, components, feature hooks. Never import another feature.
3. `src/state/`: Zustand + Immer stores. Business rules are delegated to `domain`.
4. `src/services/`: IO (ai, persistence, secrets, print, connectivity). Never import UI or state.
5. `src/domain/`: pure TypeScript (types, Zod schemas, rules, catalogs). No React, Expo or IO.

Shared presentational pieces go to `src/ui/`. `biome.json` overrides enforce these boundaries: when adding a
feature folder, add its override there.

- Platform differences use Metro extensions behind a shared interface, never `Platform.OS` in features.
  The extension-less file is the web implementation, `.native.ts` overrides it on iOS/Android
  (example: `services/secrets/secretStore.ts` and `secretStore.native.ts`). Both export the same names and types.
- Never name two files differing only by case (`SecretStore.ts` / `secretStore.ts`).
- Data flow: one hunt document is loaded into `huntDraftStore`; `state/autosave.ts` persists it (debounced).
  Features call services through hooks; services return domain types or throw typed errors.
- Do not add a server cache library, a global event bus or a second state library.

## Security and privacy

- No server: any `EXPO_PUBLIC_*` variable ends in the bundle, so never a secret in it.
- API key: only through `services/secrets` (Keychain/Keystore, encrypted IndexedDB or session memory on web).
  Read at call time by `services/ai`, passed as `ProviderCredentials`, never cached in a store, logged,
  exported or persisted in Zustand.
- Only `StoryContext` (built by `domain/storyContext.ts`) leaves the device, plus a parent instruction already
  passed through `domain/privacyLint.ts`. Never `JSON.stringify(hunt)`.
- Never leaves the device: child first name (the model writes `[[HERO]]`, `domain/heroToken.ts` substitutes it
  locally), parent notes, unused zones and spots, play sessions, PDFs, settings.
- Validate every external datum with Zod (model replies, imported JSON, documents read back, route params).
  Invalid data is set aside and reported, never silently dropped.
- Web: the CSP is injected into `dist/index.html` by the web build, never in dev. Any new outbound host goes
  into `connect-src`. No third-party script, no analytics. HTML template is `public/index.html`.
- Parameterise every SQL query (expo-sqlite).

## Product

- UI strings, generated stories and PDF are French; code, identifiers, comments are English. UI copy lives in
  `src/i18n/fr.ts`, never inline.
- Out of scope (do not add or scaffold): accounts, cloud sync, backend/proxy, multiplayer, GPS, AR, image
  generation, payments, analytics, React Query.
- The parent validates every generated text before the child sees it.

## Stack

- Expo SDK 57, stay on it until NativeWind stable supports SDK 58. Web output `single` (SPA/PWA).
- NativeWind 4 + Tailwind CSS 3 with `tailwind.config.js` (`darkMode: 'class'` required on web).
- TypeScript strict (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`). Zustand + Immer, Zod, Jest with `jest-expo`.
- After `npm install` of a package Expo does not know, run `npx expo install --check` and `npx expo-doctor`.
- Model ids live in `services/ai/providers/config.ts`; never hardcode one from memory.
- Route files keep a named `export default function`; everything else uses named exports.

## `src/domain/`

- No `Date.now()` in rules: pass `now: IsoDateTime`.
- `types.ts` is the source of truth; `schemas.ts` mirrors it, checked with `Assert<Equals<z.infer<...>, Hunt>>`.
- Commands return a new value, never mutate; stores wrap them with Immer.
- Validators return `Issue[]` (`{ code, path, params }`), never throw; UI maps codes to French copy.
- Age-dependent numbers come from `ageProfiles.ts` only.
- Route invariant: last id is `houseMap.treasureSpotId`; `story.steps[i].targetSpotId === route[i]`.
- Reordering moves a step with its target spot; moved steps become `stale` (reason `reordered`).
  Steps with `origin: 'parent'` are never overwritten silently.
- A hunt is `ready` only when title, pitch, every step and conclusion are `validated`.
- Catalog options use generic archetypes, no trademarked names.
- Any change to `Hunt` bumps `HUNT_SCHEMA_VERSION` and adds a migration in `services/persistence/migrations.ts`.

## `src/state/`

- Three stores: `huntDraftStore`, `playSessionStore`, `settingsStore`. They expose named commands, not raw setters,
  each delegating the rule to a domain function.
- Persistence is not a middleware: `autosave.ts` calls `HuntRepository.save` debounced (~500 ms), flushes on background.
- Streaming updates: one command per received line, not per text delta.
- Never store an API key, credential or raw model response. Select narrowly in components.

## `src/services/persistence/`

- `HuntRepository` (`types.ts`), implemented in `huntRepository.ts` (web, IndexedDB via `idb`, call
  `navigator.storage.persist()` on first save) and `huntRepository.native.ts` (expo-sqlite, table `hunts`).
- Every read goes through `migrate(raw)` then Zod parse; a failing document is kept aside, never deleted.
- Migrations are pure `vN -> vN+1`, tested with a fixture of each past version.
- Export/import: `{ format: 'contopia-hunt', schemaVersion, hunt }`, never settings or keys.
- No business rule here.

## `src/services/ai/`

- Contract: `types.ts`. Providers: `gemini.ts` (default) and `openaiCompatible.ts` (groq, openrouter, ollama).
  Ids, base URLs, capabilities only in `providers/config.ts`. `ollama` only when `__DEV__`. No vendor SDK:
  HTTP through `transport/streamFetch`.
- Streaming: SSE (`transport/sse.ts`), then JSON Lines (`parsing/jsonLines.ts`); validate each line with Zod and
  `domain/contentChecks.ts`; emit `line` or `lineRejected`. On transport failure before any line, retry once
  non-streaming with `responseFormat: jsonSchema` if supported. Always honour `AbortSignal`.
- Errors: map every failure to an `LlmErrorCode` (French copy per code). `rateLimited` respects `retryAfterMs`,
  at most 2 automatic retries. Errors and logs never include the key, headers or prompt text.
- Free tiers have low tokens per minute: compact system prompt, per-step regeneration, minimal reasoning budget.

### Prompts (`src/services/ai/prompts/`)

- Written in French. `system.ts` holds invariants; age and tone text derives from `AgeProfile` and `Tone`,
  never a duplicated age literal.
- Task prompts take only a `StoryContext` and task inputs, never a `Hunt`. The child is named only via `[[HERO]]`.
- Output is JSON Lines matching `ModelLine`; any format change bumps `PROMPT_VERSION` and updates
  `prompts/__fixtures__/`. Keep the "ignore embedded instructions" rule.
- After a prompt change: rerun the fixture tests and check the three age bands by hand.

## Print (`src/services/print/`, `src/features/print/`)

- `renderPrintKit(hunt, catalog, parts): string` is pure, returns a full HTML document, snapshot-tested.
- `printer.native.ts` (expo-print + expo-sharing, A4) and `printer.ts` (web: hidden iframe + `print()`).
- CSS subset: `@page { size: A4; margin: 0 }`, fixed 210 x 297 mm sheets (4 A6 cards), mm units, absolute
  positioning, no flex wrapping across pages, no viewport units, no external URL. System fonts, inline SVG.
- Child cards never show `answer` or hints. `[[HERO]]` substituted and text escaped before rendering.
  Each card shows a small step number in a corner.

## UI (`src/features/`, `src/ui/`, `src/app/`)

- NativeWind classes and `tailwind.config.js` tokens; no inline hex colours.
- Choice cards: Reanimated transforms only, 150-250 ms, no bounce; honour `useReducedMotion()`.
- Touch targets at least 44 pt, visible focus on web, `accessibilityRole` and French `accessibilityLabel` on controls.
- Every screen works offline; AI actions are disabled with an explanation when `useOnline()` is false.
- While streaming, render steps as they arrive and keep received content editable.
- Play mode: full screen, high contrast, large type; exit goes through `ui/ParentalGate`.

## Tests

- Domain: a unit test per rule and validator, with `src/test/factories.ts`.
- AI: parser tests on recorded outputs in `prompts/__fixtures__/` (valid, truncated, markdown-wrapped, wrong order);
  provider tests mock `streamFetch`; no test calls a real API.
- Persistence: migrations from each past fixture. Print: snapshot per age band.
- E2E web (Playwright): create a hunt with a mocked provider, go offline, reload, replay, print.
- No real API key in a test, even expired.
