import Phaser from 'phaser'
import { Princess } from '../entities/Princess'
import { Vehicle } from '../entities/Vehicle'
import { TrappedPrincess } from '../entities/TrappedPrincess'
import { CatFriend } from '../entities/CatFriend'
import { CoopCamera } from '../camera/CoopCamera'
import { state } from '../state/GameState'
import {
  TILE, WORLD_COLS, WORLD_ROWS,
  INTERACT_DISTANCE, TOTAL_PRINCESSES, CAT_NAMES,
} from '../constants'

/**
 * WorldScene: the main open world.
 * Contains vehicles, trapped princesses, and cat friends.
 * Camera is managed by CoopCamera (zoom-out + snap safety net).
 */
export class WorldScene extends Phaser.Scene {
  private players: Princess[] = []
  private vehicles: Vehicle[] = []
  private trappedPrincesses: TrappedPrincess[] = []
  private catFriends: CatFriend[] = []
  private coopCamera!: CoopCamera

  /** Whether the active player is carrying a key */
  private hasKey = false
  private keySprite: Phaser.GameObjects.Sprite | null = null

  /** HUD text showing rescue progress */
  private hudText!: Phaser.GameObjects.Text

  constructor() {
    super('World')
  }

  create() {
    const worldW = WORLD_COLS * TILE
    const worldH = WORLD_ROWS * TILE

    this.physics.world.setBounds(0, 0, worldW, worldH)

    this.buildTerrain(worldW, worldH)
    this.spawnPlayers()
    this.spawnVehicles()
    this.spawnTrappedPrincesses()
    this.spawnCatFriends()
    this.spawnKey()
    this.setupCamera(worldW, worldH)
    this.setupHUD()
    this.setupVehicleInteraction()
    this.setupP2Join()
  }

  // ─── Terrain ────────────────────────────────────────────────────────────────

  private buildTerrain(worldW: number, worldH: number) {
    // Simple coloured background zones — replace with Tilemaps when art is ready
    const bg = this.add.graphics()

    // Meadow (whole world base)
    bg.fillStyle(0x99dd77)
    bg.fillRect(0, 0, worldW, worldH)

    // Sea (right third)
    bg.fillStyle(0x55aaff)
    bg.fillRect(worldW * 0.7, 0, worldW * 0.3, worldH)

    // Castle grounds (top-left)
    bg.fillStyle(0xddaacc)
    bg.fillRect(0, 0, 480, 480)

    // Road (horizontal band through centre)
    bg.fillStyle(0xccbbaa)
    bg.fillRect(0, worldH * 0.5 - 64, worldW * 0.7, 128)

    // Train tracks (lower band)
    bg.fillStyle(0x997755)
    bg.fillRect(0, worldH * 0.75 - 16, worldW * 0.7, 32)
  }

  // ─── Players ────────────────────────────────────────────────────────────────

  private spawnPlayers() {
    const p1 = new Princess(this, 300, 300, 1)
    this.players.push(p1)
  }

  private spawnVehicles() {
    const worldH = WORLD_ROWS * TILE

    const car = new Vehicle(this, 800, worldH * 0.5, 'car')
    const train = new Vehicle(this, 600, worldH * 0.75, 'train')
    const ship = new Vehicle(this, WORLD_COLS * TILE * 0.8, worldH * 0.4, 'ship')

    this.vehicles.push(car, train, ship)
  }

  // ─── Trapped Princesses ──────────────────────────────────────────────────────

  private spawnTrappedPrincesses() {
    const positions: [number, number, boolean][] = [
      [900, 400, false],
      [1400, 600, true],   // needs key
      [2000, 500, false],
      [2600, 800, false],
      [3200, 400, true],   // needs key
      [3800, 700, false],
      [4200, 300, false],
      [700,  2200, false],
      [1800, 2500, true],  // needs key
      [2900, 2100, false],
    ]

    for (let i = 0; i < TOTAL_PRINCESSES; i++) {
      const [x, y, needsKey] = positions[i]
      const tp = new TrappedPrincess(this, x, y, i, needsKey)
      this.trappedPrincesses.push(tp)
    }
  }

  // ─── Cat Friends ─────────────────────────────────────────────────────────────

  private spawnCatFriends() {
    const positions = [
      [1100, 350], [1700, 900], [2400, 650], [3000, 1100], [3600, 500],
    ]
    for (let i = 0; i < 5; i++) {
      const [x, y] = positions[i]
      const cat = new CatFriend(this, x, y, CAT_NAMES[i])
      this.catFriends.push(cat)
    }
  }

  // ─── Key Item ────────────────────────────────────────────────────────────────

  private spawnKey() {
    this.keySprite = this.add.sprite(1200, 900, 'key')

    this.tweens.add({
      targets: this.keySprite,
      y: this.keySprite.y - 10,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })
  }

  private checkKeyPickup() {
    if (this.hasKey || !this.keySprite) return

    for (const p of this.players) {
      const dist = Phaser.Math.Distance.Between(p.x, p.y, this.keySprite.x, this.keySprite.y)
      if (dist < INTERACT_DISTANCE) {
        this.hasKey = true
        this.showSparkle(this.keySprite.x, this.keySprite.y)
        this.keySprite.destroy()
        this.keySprite = null
        this.updateHUD()
        break
      }
    }
  }

  // ─── Camera ──────────────────────────────────────────────────────────────────

  private setupCamera(worldW: number, worldH: number) {
    this.cameras.main.setBounds(0, 0, worldW, worldH)
    this.coopCamera = new CoopCamera(this, this.cameras.main, (x, y) => this.showSparkle(x, y))
    this.coopCamera.followSingle(this.players[0])
  }

  // ─── HUD ─────────────────────────────────────────────────────────────────────

  private setupHUD() {
    this.hudText = this.add
      .text(16, 16, '', { fontSize: '20px', color: '#ffffff', backgroundColor: '#00000066', padding: { x: 8, y: 4 } })
      .setScrollFactor(0)
      .setDepth(10)
    this.updateHUD()
  }

  private updateHUD() {
    const rescued = state.rescuedPrincesses.size
    const cats = state.collectedCats.size
    this.hudText.setText(
      `👸 ${rescued}/${TOTAL_PRINCESSES}   🐱 ${cats}/${CAT_NAMES.length}` +
      (this.hasKey ? '  🗝️' : '')
    )
  }

  // ─── Vehicle Interaction ──────────────────────────────────────────────────────

  private setupVehicleInteraction() {
    // Space = board nearest vehicle OR disembark
    if (!this.input.keyboard) return

    this.input.keyboard.on('keydown-SPACE', () => {
      const driver = this.players[0]

      if (driver.vehicle) {
        ;(driver.vehicle as Vehicle).disembark()
        return
      }

      // Find nearest vehicle
      let nearest: Vehicle | null = null
      let nearestDist = INTERACT_DISTANCE

      for (const v of this.vehicles) {
        const d = Phaser.Math.Distance.Between(driver.x, driver.y, v.x, v.y)
        if (d < nearestDist) {
          nearestDist = d
          nearest = v
        }
      }

      if (nearest) {
        nearest.board(driver)
        if (this.players[1]) nearest.board(this.players[1])
      }
    })
  }

  // ─── P2 Join ─────────────────────────────────────────────────────────────────

  private setupP2Join() {
    if (!this.input.keyboard) return

    // Player 2 joins by pressing Enter
    this.input.keyboard.once('keydown-ENTER', () => {
      if (this.players.length < 2) {
        const p2 = new Princess(this, this.players[0].x + 50, this.players[0].y, 2)
        this.players.push(p2)
        state.player2Active = true
        this.coopCamera.switchToCoopMode()
      }
    })
  }

  // ─── Sparkle Effect ───────────────────────────────────────────────────────────

  private showSparkle(x: number, y: number) {
    const count = 12
    for (let i = 0; i < count; i++) {
      const star = this.add.star(x, y, 4, 4, 10, 0xffd700)
      const angle = (i / count) * Math.PI * 2
      this.tweens.add({
        targets: star,
        x: x + Math.cos(angle) * 60,
        y: y + Math.sin(angle) * 60,
        alpha: 0,
        duration: 500,
        ease: 'Quad.easeOut',
        onComplete: () => star.destroy(),
      })
    }
  }

  // ─── Update ───────────────────────────────────────────────────────────────────

  update() {
    for (const p of this.players) p.update()
    for (const v of this.vehicles) v.update()
    this.coopCamera.update(this.players)
    this.checkKeyPickup()

    // Check rescue
    for (const tp of this.trappedPrincesses) {
      if (!tp.isFreed() && tp.tryFree(this.players, this.hasKey)) {
        state.rescuedPrincesses.add(tp.id)
        this.showSparkle(tp.x, tp.y)
        this.updateHUD()

        // Check if castle scene should open
        if (state.rescuedPrincesses.size === TOTAL_PRINCESSES) {
          this.scene.start('Castle')
        }
      }
    }

    // Check cat collection
    for (const cat of this.catFriends) {
      if (!cat.isCollected() && cat.tryCollect(this.players)) {
        state.collectedCats.add(cat.catName)
        this.showSparkle(cat.x, cat.y)
        this.updateHUD()
      }
    }
  }
}
