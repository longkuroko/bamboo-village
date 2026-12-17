# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

"Bamboo Village — Thủ Thành Làng Tre": a browser tower-defense game (Vietnamese folk theme, Đông Hồ art style). Vite + TypeScript + Canvas 2D, no runtime game dependencies. All graphics are drawn in code, audio is synthesized with Web Audio, fonts are bundled (no external network calls). Docs, comments, UI strings and commit messages are mostly in Vietnamese; follow the existing language of the file you edit.

## Commands

```bash
npm run dev          # Vite dev server (http://localhost:5173); add ?debug=1 for the debug panel
npm run typecheck    # tsc --noEmit
npm test             # vitest run (all tests in tests/)
npx vitest run tests/path.test.ts            # single test file
npx vitest run -t "test name substring"      # single test by name
npm run sim -- --level 2,4,9-12 --difficulty all --bot all --runs 50 --diag   # headless balance sim (scripts/sim.ts)
#   deterministic: --seed 1 is the default (--seed random = old behaviour); also --blessings, --barracks, --no-region-tools
#   baseline to compare against: docs/it/balance/baseline-2026-12-15.md
npm run check        # full gate: typecheck + test + server check + vite build + check:art + sim --smoke
npm run check:art    # image-size budgets (src/data/art.ts defines the caps)
npm run check:server # server/ typecheck + tests (separate package: `cd server && npm ci`)
```

`npm run check` must be green before declaring work done. Release scripts (`deploy:*`, `itch:push`) are owner-run; see `docs/RELEASE.md`. Docker (`make up/dev/down/psql`, needs a filled `.env`) runs web + Hono/Postgres `api` and is only needed for the accounts feature.

## Architecture

- **`src/game/` — simulation, no DOM.** `Game` (`game.ts`) is a thin orchestrator implementing the `BattleContext` interface (`battle-context.ts`); subsystems depend on that interface, not on `Game`: `BuildingSystem`, `Combat`, `EnemyFactory`, `EnemyMovement`, `Navigator` (pathfinding over `Grid`; walls are bamboo structures that bend enemy routes — `path.ts`, `grid.ts`), `SkillSystem`, `MilitiaSystem`, `WaveSpawner`, boss logic (`boss-abilities.ts`, `boss-scheduler.ts`). Rendering (`render.ts`, `*-sprites.ts`, `terrain.ts`, `scenery/`) is separate from simulation. Enemies are keyed by `def.isBoss` / `broodKind`, not hard-coded kinds.
- **`src/data/` — pure data tables:** towers, enemies, levels, difficulty, blessings, story, scenes, config, art registry. Levels are split per region (`levels.ts`, `levels-mountain.ts`, `levels-river.ts`, `levels-ancient.ts`) and assembled by `buildLevels` into `LEVELS`; scenes follow the same split (`scenes*.ts`). Adding content usually means touching data + sprites + intro/tips/how-to-play tables.
- **`src/data/features.ts` — feature flags** (`FEATURES`). Flags can disable a feature without code changes (e.g. `riceRepair` and `accounts` are off for the static release; `mapSelectPainting` is off). Check the flag before assuming a feature is live.
- **`src/ui/` + `src/main.ts` — DOM layer:** menu, level select (region tabs), `game-screen.ts` (HUD, build bar, fixed-step game loop), overlays (result, story, blessing, jade-seal), debug panel.
- **`src/core/`:** `save.ts` (localStorage key `thu-thanh-lang-tre:save:v2`; backward-compatible padding of older saves up to `LEVEL_COUNT`, v1 → v2 migration), `progress-merge.ts`/`progress-sync.ts`/`account-*.ts` (optional account sync), `audio.ts` (synthesized SFX).
- **`server/`:** separate npm package (Hono + PostgreSQL) for accounts/progress sync; SQL migrations in `db/migrations/` are forward-only (fix mistakes with a new file).
- **Determinism:** the sim uses a fixed 60 tick/s step and `tests/golden-game.test.ts` holds golden-master results — changing balance, RNG use or spawn order will break it and must be updated deliberately. Long-term design (seeded RNG, replay verification) is in `docs/product/architecture/adr/0003-*.md` and not yet implemented.
- **Art:** external images live in `public/art/<group>/<group>-<id>-v<N>.webp`, registered in `src/data/art.ts` with size budgets. Never overwrite a deployed file — add a new `-vN` and update the registry. Flag `externalArt` off falls back to code-drawn graphics.

## Workflow notes

- `docs/PROGRESS.md` is the living progress log and records scope decisions (e.g. the v1.0 feature freeze: only bug fixes/balance/stability) — read it before adding features. The `feature/v1.1-dev` branch holds post-v1.0 content (regions 3–4, Jade Seal, blessings).
- Commit style: small commits with an AC code in the message, e.g. `feat(V1-DIFF-02): …`, `fix(V1-FIX-01): …`.
- `dist/` is built with relative paths (`base: './'`) and committed output should not be hand-edited.
