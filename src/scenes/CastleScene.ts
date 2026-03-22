import Phaser from 'phaser'
import { state } from '../state/GameState'
import { TOTAL_PRINCESSES, CAT_NAMES } from '../constants'

/**
 * CastleScene: shown when the player returns to the home base or wins.
 * The castle visually grows based on how many princesses have been rescued.
 * Collected cats patrol the walls.
 */
export class CastleScene extends Phaser.Scene {
  constructor() {
    super('Castle')
  }

  create() {
    const { width, height } = this.scale

    // Sky gradient background
    const sky = this.add.graphics()
    sky.fillGradientStyle(0xffc8f0, 0xffc8f0, 0xc8a0f8, 0xc8a0f8, 1)
    sky.fillRect(0, 0, width, height)

    this.drawCastle(width, height)
    this.spawnCats(width, height)
    this.showPrincesses(width, height)
    this.addReturnButton()
  }

  private drawCastle(w: number, h: number) {
    const rescued = state.rescuedPrincesses.size
    const progress = rescued / TOTAL_PRINCESSES // 0..1

    const g = this.add.graphics()

    // Base wall — always present
    g.fillStyle(0xddaacc)
    g.fillRect(w * 0.2, h * 0.35, w * 0.6, h * 0.5)

    // Gate
    g.fillStyle(0xbb88aa)
    g.fillRoundedRect(w * 0.45, h * 0.6, w * 0.1, h * 0.25, 8)

    // Main tower (grows with progress)
    const towerH = 80 + progress * 220
    g.fillStyle(0xcc99bb)
    g.fillRect(w * 0.47, h * 0.35 - towerH, w * 0.06, towerH)

    // Tower roof
    g.fillStyle(0xff99cc)
    g.fillTriangle(
      w * 0.47, h * 0.35 - towerH,
      w * 0.53, h * 0.35 - towerH,
      w * 0.5, h * 0.35 - towerH - 60,
    )

    // Side towers (appear at 50%+ progress)
    if (progress >= 0.5) {
      for (const side of [-1, 1]) {
        const tx = w * 0.5 + side * w * 0.22
        g.fillStyle(0xcc99bb)
        g.fillRect(tx - 20, h * 0.35 - 80, 40, 80 + (progress - 0.5) * 140)
        g.fillStyle(0xff99cc)
        g.fillTriangle(tx - 20, h * 0.35 - 80, tx + 20, h * 0.35 - 80, tx, h * 0.35 - 130)
      }
    }

    // Flags at full rescue
    if (progress === 1) {
      g.fillStyle(0xffd700)
      g.fillRect(w * 0.5 - 2, h * 0.35 - towerH - 60, 2, 30)
      g.fillTriangle(w * 0.5, h * 0.35 - towerH - 60, w * 0.5 + 20, h * 0.35 - towerH - 48, w * 0.5, h * 0.35 - towerH - 36)
    }

    // Progress label (icon-only)
    this.add.text(w * 0.5, h * 0.05, `👸 ${state.rescuedPrincesses.size}/${TOTAL_PRINCESSES}   🐱 ${state.collectedCats.size}/${CAT_NAMES.length}`, {
      fontSize: '28px',
      color: '#ffffff',
    }).setOrigin(0.5)
  }

  private spawnCats(w: number, h: number) {
    let x = w * 0.18
    for (const name of state.collectedCats) {
      const cat = this.add.sprite(x, h * 0.33, 'cat').setScale(0.8)

      // Patrol back and forth on the wall
      this.tweens.add({
        targets: cat,
        x: x + 40,
        duration: 1000 + Math.random() * 500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      })

      // Name tag (no text — future: swap with icon)
      x += 52
      if (x > w * 0.82) break
    }
  }

  private showPrincesses(w: number, h: number) {
    const count = state.rescuedPrincesses.size
    const startX = w * 0.3
    const spacing = Math.min(40, (w * 0.4) / Math.max(count, 1))

    for (let i = 0; i < count; i++) {
      const px = startX + i * spacing
      const py = h * 0.72
      const princess = this.add.sprite(px, py, 'princess').setScale(0.7)

      this.tweens.add({
        targets: princess,
        y: py - 8,
        duration: 800 + i * 100,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      })
    }
  }

  private addReturnButton() {
    const { width, height } = this.scale

    const btn = this.add
      .text(width * 0.5, height * 0.92, '▶  Back to World', {
        fontSize: '24px',
        color: '#ffffff',
        backgroundColor: '#cc55aa',
        padding: { x: 20, y: 10 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })

    btn.on('pointerdown', () => this.scene.start('World'))
    btn.on('pointerover', () => btn.setAlpha(0.8))
    btn.on('pointerout', () => btn.setAlpha(1))
  }
}
