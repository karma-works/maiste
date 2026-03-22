# Technology Decision — Maiste

**Date:** 2026-03-22
**Status:** Accepted

---

## Decision

**Phaser 3 + TypeScript + Vite**

## Context

Maiste is a cozy 2D open-world browser game for girls 4+. It requires:

- Sprite-based 2D rendering with particle effects (sparkles)
- Arcade physics for vehicle movement and player walking
- Multi-input management for local co-op (keyboard player 1 + player 2)
- A large scrolling open world with a camera that follows the player
- No backend; runs entirely in the browser

## Why Phaser 3

| Requirement | How Phaser 3 covers it |
|---|---|
| 2D sprites + animation | Built-in animation state machine |
| Open world / scrolling camera | `Camera.startFollow()` + world bounds |
| Vehicle physics (hop on/off) | Arcade Physics — simple, zero-config |
| Local co-op inputs | Multi-key manager; gamepad API |
| Sparkle / particle effects | Built-in `ParticleEmitter` |
| TypeScript | Full TS types included (`@types/phaser` bundled) |
| Large community | Most-used 2D browser game framework |

## Why Vite

- Fastest dev-server HMR for a smooth iteration loop
- Zero-config TypeScript support
- Produces small, tree-shaken bundles for the browser

## Alternatives Rejected

| Option | Reason rejected |
|---|---|
| **Kaplay (Kaboom)** | Simpler API but fewer built-ins for tilemap + open world |
| **PixiJS** | Rendering library only; physics, camera, input all DIY |
| **Excalibur.js** | TypeScript-first and clean, but smaller ecosystem |
| **Unity WebGL** | Bundle size (10–50 MB) unacceptable for a browser-first kids game |
| **Custom engine** | Out of scope; reinventing well-solved problems |

## Project Structure

```
maiste/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── docs/
│   ├── game-design.md    ← full design document
│   └── tech-decision.md  ← this file
└── src/
    ├── main.ts            ← Phaser.Game bootstrap
    ├── constants.ts       ← world sizes, speeds, tuning values
    ├── state/
    │   └── GameState.ts   ← shared mutable state (rescued princesses, cats)
    ├── entities/
    │   ├── Princess.ts        ← player character (P1 + P2)
    │   ├── Vehicle.ts         ← car / train / ship (hop on/off)
    │   ├── TrappedPrincess.ts ← rescue target
    │   └── CatFriend.ts       ← collectible Hello-Kitty companion
    └── scenes/
        ├── BootScene.ts     ← entry point, chains to Preload
        ├── PreloadScene.ts  ← asset loading (placeholder textures today)
        ├── WorldScene.ts    ← main open world
        └── CastleScene.ts   ← home base, grows with progress
```
