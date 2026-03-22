# Maiste — Game Design Document

> Interview conducted: 2026-03-22

---

## 1. Overview

**Maiste** is a cozy, open-world browser game for girls aged 4 and up.
The player controls a princess who explores a big magical land, rescues other trapped princesses, collects Hello-Kitty-style cat friends, and builds up a home castle over time — all without reading a single word.

---

## 2. Target Audience

| Attribute     | Detail                          |
|---------------|---------------------------------|
| Primary age   | 4–8 years                       |
| Gender focus  | Girls                           |
| Reference IPs | Prinzessin Lilifee, Disney Princesses, Doctor Puppies |
| Skill level   | Pre-reader, first-time gamers   |
| Players       | 1–2 (local co-op, shared screen) |

---

## 3. Art Style & Tone

- **Reference show:** *Supertruck* (rounded shapes, bold outlines, saturated but friendly colors)
- **Aesthetic:** Prinzessin Lilifee — soft pastel pinks, purples, and gold; sparkles; big eyes; fairy-tale storybook feel
- **Mood:** Cozy and calm — no fail states, no timers, no danger. Everything is a friend.
- **UI language:** Icon- and animation-only. Zero reading required.

---

## 4. Core Game Loop

```
Explore world → find trapped princess → find key (if needed) → rescue her
                                                              ↓
                                               Princess joins player / castle grows
                                                              ↓
                                              Collect cat friends → castle guarded
                                                              ↓
                                                   Hop on vehicle → new area
```

---

## 5. World

- **Type:** Single seamless open world (no loading screens between areas)
- **Areas include:**
  - Forest / meadow (starting area)
  - Sea / harbor (ship area)
  - Train station / countryside (train area)
  - Town roads (car area)
  - The Castle (home base, center of the world)
- **Exploration:** Player freely roams. New areas become reachable as more princesses are rescued and the castle grows.

---

## 6. Characters

### The Player Princess
- Controlled by player 1 (and optionally player 2 in local co-op)
- Moves by walking, or by riding vehicles

### Rescued Princesses
- Scattered around the world, each in a cute little trap (a locked cage, a tangled vine, a bubble)
- Some require finding a key item first; others are freed immediately on touch
- After rescue they follow the player home and contribute to the castle

### Hello-Kitty Cat Friends
- 5–10 named, collectible cat companions (Hello-Kitty style: white, round, big bow, no mouth)
- Found while exploring — approach them and they join
- Once collected, cats live at the castle and guard it (seen patrolling the walls, waving from towers)
- Each cat has a distinct color/accessory so they are visually unique and collectable

---

## 7. Vehicles

All vehicles are **drivable / rideable**. The player can hop on and hop off freely.

| Vehicle | Location        | Feel                              |
|---------|-----------------|-----------------------------------|
| Car     | Town roads      | Bouncy, cheerful, small and round |
| Train   | Countryside     | Rhythmic, chugging, passengers wave |
| Ship    | Sea / harbor    | Gentle bobbing, seagulls, sparkly water |

- Vehicles help the player reach new parts of the world faster
- Local co-op: both players can ride together on the same vehicle
- Vehicles are always available — they don't need to be unlocked, just found

---

## 8. The Castle (Home Base)

- Starts as a small, simple tower
- Grows automatically as more princesses are rescued — new rooms, towers, and decorations appear
- The player can tap any empty spot on the castle grounds to place a house/room instantly (no complex building UI)
- Rescued princesses and collected cats populate the castle over time
- The castle is the visual progress meter — seeing it grow is the reward

---

## 9. Local Multiplayer

- Two players on one screen (shared camera or split view, TBD)
- Player 2 joins by pressing a button / tapping the screen — no menus
- Suggested input: keyboard (WASD + arrows), gamepad, or touch (two separate touch zones)
- Both players are princesses; they cooperate — no competition

---

## 10. No-Language Design Principles

- All interactions triggered by proximity + tap/click — no dialog boxes
- Progress shown via castle growth, sparkle effects, and character animations
- Tutorial: a friendly cat guides the player via gestures and pointing (no speech bubbles with text)
- Key items highlighted with a soft glow / sparkle so 4-year-olds can find them

---

## 11. Technology Recommendation

### Recommended Stack: **Phaser 3 + TypeScript + Vite**

#### Why Phaser 3?

| Requirement                     | Phaser 3 Support |
|---------------------------------|------------------|
| Browser-native 2D game          | Native target    |
| Open world / tilemap            | Tilemap + Camera system built-in |
| Vehicle physics (hop on/off)    | Arcade Physics, easy to configure |
| Local multiplayer input         | Multi-input manager (keyboard, gamepad, touch) |
| Sprite animation                | Full animation state machine |
| Particle effects (sparkles)     | Built-in particle system |
| TypeScript                      | Full TS support  |
| Large community + examples      | Largest 2D browser game community |

#### Why Vite?
- Instant dev server, fast hot-reload
- Simple TypeScript + asset pipeline
- Small production bundles

#### Alternatives Considered

| Engine       | Verdict |
|--------------|---------|
| Kaplay (Kaboom) | Simpler API but less mature for open-world + tilemap use cases |
| PixiJS       | Rendering only — too low-level, requires building too much from scratch |
| Excalibur.js | TypeScript-first and clean, but smaller community and ecosystem |
| Unity WebGL  | Overkill; large bundle size; worse for a lightweight browser game |

#### Suggested Project Setup

```bash
npm create vite@latest maiste -- --template vanilla-ts
npm install phaser
```

Or use the community Phaser 3 + Vite + TypeScript starter:
```bash
npx degit phaserjs/phaser3-vite-template maiste
```

---

## 12. Open Questions / Next Steps

- [ ] Define the exact number of princesses to rescue (suggest 8–12 for a full playthrough)
- [ ] Decide camera behavior for local co-op (shared scrolling vs. soft split)
- [ ] Choose a tileset / art asset source (custom art vs. licensed asset packs)
- [ ] Define the world map layout and area connections
- [ ] Name the 5–10 cat companions
