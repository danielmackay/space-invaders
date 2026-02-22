# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Dev server at localhost:5173
npm run build    # tsc -b && vite build
npm run lint     # ESLint
npm run preview  # Preview production build
```

No test suite is configured.

## Architecture

Classic Space Invaders with neon/synthwave aesthetic. Stack: React 19 + TypeScript + Vite + Tailwind CSS v4 + Shadcn/UI. Rendering is Canvas 2D; audio uses Web Audio API.

### State Model

All mutable game data lives in a single `useRef<GameState>` — mutations happen directly on the ref object, never triggering React re-renders. Only the HUD reads React state (`UIState`), populated by `syncUI()` which is called at ~10 fps from inside the game loop.

```
GameState (ref, mutated every frame)
  └─ UIState (useState, updated ~10fps via syncUI)
```

### Data flow / lifecycle

1. `useGameState` owns `gameStateRef`, `uiState`, `syncUI`, `startGame`.
2. `useGameLoop` receives those refs and returns `startLoop`/`stopLoop`. The loop does **not** auto-start — the hook only provides the functions.
3. `GameScreen` calls `startGame()` then `startLoop()` in its mount `useEffect`.
4. Each RAF tick: input → swarm update → bullet movement → alien shooting → collision → power-ups → UFO → particles → wave/game-over checks → `render()` → conditional `syncUI()`.

### Key directories

| Path | Purpose |
|---|---|
| `src/types/game.ts` | All interfaces and const-enum-style types |
| `src/constants/game.ts` | All numeric/string constants (speeds, colors, timings) |
| `src/game/` | Pure TS game logic — no React, no DOM |
| `src/hooks/useGameLoop.ts` | Main RAF loop; orchestrates all per-frame updates |
| `src/hooks/useGameState.ts` | `gameStateRef` + `UIState` + `syncUI` + `startGame` |
| `src/rendering/` | Canvas draw functions, one file per entity type |
| `src/components/GameScreen.tsx` | Root game component; wires all hooks together |
| `src/components/screens/` | `StartScreen`, `GameOverScreen`, `PauseOverlay` |
| `src/components/hud/` | `HUD`, `PowerUpTimers` |

### TypeScript constraints

`erasableSyntaxOnly: true` is set — **do not use `enum`**. Use const objects + type unions:

```ts
export const GamePhase = { START: 'START', PLAYING: 'PLAYING' } as const;
export type GamePhase = typeof GamePhase[keyof typeof GamePhase];
```

`noUnusedLocals` and `noUnusedParameters` are enforced. Import `RefObject` directly from `'react'`, not as `React.RefObject`.

Path alias `@/*` maps to `./src/*`.

### Rendering

`src/rendering/renderer.ts` → `render(ctx, state)` is the single entry point; it calls each `draw*` function in z-order. All drawing is imperative canvas commands — pixel art rendered via `fillRect` patterns.

### Audio

`useAudio` (Web Audio API) exposes: `playShoot`, `playExplosion`, `playMarch`, `playPowerUp`, `playExtraLife`, `startUFO`, `stopUFO`. UFO audio is a looping oscillator managed via `ufoActiveRef` in the game loop.

### Persistence

High score is stored in `localStorage` under key `'spaceInvadersHiScore'`.
