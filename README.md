<p align="center">
  <img src="public/assets/logo.svg" alt="maiste logo" width="480"/>
</p>

<p align="center">
  <strong>A cozy open-world browser game for girls 4+</strong><br/>
  Rescue princesses · Collect Hello-Kitty cats · Build your castle
</p>

<p align="center">
  <a href="https://karma-works.github.io/maiste/"><strong>▶ Play Live Demo</strong></a>
  &nbsp;·&nbsp;
  <a href="docs/game-design.md">Game Design Document</a>
  &nbsp;·&nbsp;
  <a href="LICENSE">MIT License</a>
</p>

---

<p align="center">
  <img src="docs/screenshot.svg" alt="maiste screenshot" width="800"/>
</p>

---

## About

**maiste** is a cozy, no-fail browser game inspired by *Prinzessin Lilifee* and the visual style of *Supertruck*.
There is no game over — only exploration, friendship, and sparkles.

- **Rescue** trapped princesses scattered across the open world
- **Collect** up to 10 named Hello-Kitty-style cat companions
- **Drive** a car, train, and ship — hop on and off freely
- **Build** your home castle, which grows as you rescue more princesses
- **Play together** with a sibling in local co-op (Press Enter for Player 2)
- **No reading required** — designed for children aged 4 and up

## Controls

| Action | Player 1 | Player 2 |
|---|---|---|
| Move | `WASD` | `↑ ↓ ← →` |
| Board / disembark vehicle | `Space` | `Space` |
| Join game (P2) | — | `Enter` |

## Tech Stack

| | |
|---|---|
| **Engine** | [Phaser 3](https://phaser.io/) |
| **Language** | TypeScript |
| **Bundler** | Vite |
| **Package manager** | pnpm |

See [docs/tech-decision.md](docs/tech-decision.md) for the full architecture decision record.

## Getting Started

```bash
# Install dependencies
pnpm install

# Start dev server (http://localhost:5173)
pnpm dev

# Typecheck
pnpm typecheck

# Production build
pnpm build
```

## Project Structure

```
maiste/
├── public/assets/        SVG sprites (princess, cat, car, train, ship, …)
├── docs/                 Game design doc, tech decision, screenshot
├── src/
│   ├── main.ts           Phaser.Game bootstrap
│   ├── constants.ts      World sizes, speeds, tuning values
│   ├── state/            Shared game state (rescued princesses, cats)
│   ├── camera/           CoopCamera — dynamic zoom + snap for local co-op
│   ├── entities/         Princess, Vehicle, TrappedPrincess, CatFriend
│   └── scenes/           Boot → Preload → World → Castle
└── .github/workflows/    CI/CD → GitHub Pages
```

## License

[MIT](LICENSE) © 2026 karma-works
