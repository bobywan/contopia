# AGENTS.md

Expo app (Web PWA, iOS, Android) to build a home treasure hunt for a child: setup tree, house map,
story co-written with an LLM, parent game-master mode, printable kit. French product, English code.
Created from `boby-boilerplate` (AI environment, Biome, CI); the Next.js parts of the boilerplate do not apply.

## Project memory

Before proposing structural changes, read:

- `.ai/project-context.md` — objective, stack, constraints
- `.ai/decisions.md` — past architecture decisions (don't re-open without reason)
- `docs/roadmap.md` — current sprint
- `src/domain/types.ts` and `src/services/ai/types.ts` — core contracts

## Hard rules

- Offline-first; only AI generation needs the network.
- No API key anywhere in the repo or bundle. Only `StoryContext` goes to the model.
- Do not add out-of-scope features (accounts, sync, backend, analytics, images).
- Expo changes every SDK: read the docs of the installed major (`https://docs.expo.dev/versions/v57.0.0/`)
  instead of relying on memory. Add dependencies with `npx expo install`.

## Project rules

Folder-by-folder rules (architecture layers, privacy, domain, state, persistence, AI services, prompts,
print, UI, tests) are in [`docs/project-rules.md`](docs/project-rules.md). Read the section for the folder
you touch. Example: when you touch `src/domain/`, keep it pure and bump `HUNT_SCHEMA_VERSION` on any
`Hunt` change.

- UI strings, stories and PDF are French; code, identifiers and code comments are English.
- Layers: `app` > `features` > `state` > `services` > `domain`; imports only go down.
- Biome is the only lint and format tool (never add ESLint or Prettier); it also enforces the layer boundaries.

## Commands (Node 24 LTS)

```bash
npm run web | ios | android   # dev server
npm run check                 # Biome lint + format + imports (autofix)
npm run verify                # typecheck + biome ci + tests
npm run build                 # web export
```

Run `npm run check` then `npm run verify` before finishing a task and fix every failure.
