# Space Invaders

A faithful recreation of the classic arcade game with a neon/synthwave aesthetic. Built with React 19, TypeScript, and Canvas 2D rendering.

![Space Invaders Screenshot](screenshot.png)

## Features

- **Classic gameplay** — 11×5 alien grid, destructible shields, UFO bonus targets
- **Progressive difficulty** — aliens march 15% faster each wave; pace accelerates as the swarm thins
- **Power-ups** — Rapid Fire, Triple Shot, and Shield drop from defeated aliens (15% chance)
- **Particle effects** — explosion bursts on every kill
- **Persistent high score** — saved to `localStorage`
- **Web Audio API sounds** — shoot, explosion, march, UFO, and power-up SFX
- **Extra life** — awarded at every 1500-point milestone

## Controls

| Action | Keys |
|--------|------|
| Move   | ← → or A D |
| Shoot  | Space or ↑ |
| Pause  | Esc |

## Scoring

| Enemy   | Points |
|---------|--------|
| Squid   | 30     |
| Crab    | 20     |
| Octopus | 10     |
| UFO     | 50–300 (random) |

## Tech Stack

- **React 19** + **TypeScript** — UI shell and HUD only; game logic is framework-free
- **Vite** — dev server and bundler
- **Canvas 2D** — all game rendering via imperative `fillRect` pixel art
- **Web Audio API** — procedural sound effects
- **Tailwind CSS v4** + **Shadcn/UI** — UI components

## Getting Started

```bash
npm install
npm run dev       # http://localhost:5173
```

```bash
npm run build     # Production build (tsc + vite)
npm run preview   # Preview production build
npm run lint      # ESLint
```

## Architecture

All mutable game data lives in a single `useRef<GameState>` — mutations happen directly on the ref, never triggering React re-renders. The HUD reads a separate `UIState` (`useState`) that is populated by `syncUI()`, called at ~10 fps from inside the game loop.

```
GameState (useRef — mutated every frame)
  └─ UIState (useState — updated ~10fps via syncUI)
```

Each animation frame: input → swarm update → bullet movement → alien shooting → collision → power-ups → UFO → particles → wave/game-over checks → `render()`.

### Key directories

| Path | Purpose |
|------|---------|
| `src/types/game.ts` | All interfaces and const-enum-style types |
| `src/constants/game.ts` | All numeric/string constants |
| `src/game/` | Pure TS game logic — no React, no DOM |
| `src/hooks/useGameLoop.ts` | Main RAF loop; orchestrates all per-frame updates |
| `src/hooks/useGameState.ts` | `gameStateRef` + `UIState` + `syncUI` + `startGame` |
| `src/rendering/` | Canvas draw functions, one file per entity |
| `src/components/GameScreen.tsx` | Root game component; wires all hooks together |
