import Phaser from 'phaser'
import { INTERACT_DISTANCE } from '../constants'
import { Princess } from './Princess'

/**
 * A princess waiting to be rescued.
 * requiresKey=true means the player must carry a key item first.
 */
export class TrappedPrincess extends Phaser.Physics.Arcade.Sprite {
  readonly id: number
  readonly requiresKey: boolean
  private freed = false
  private sparkles: Phaser.GameObjects.Particles.ParticleEmitter | null = null

  constructor(scene: Phaser.Scene, x: number, y: number, id: number, requiresKey = false) {
    super(scene, x, y, 'trapped-princess')
    this.id = id
    this.requiresKey = requiresKey

    scene.add.existing(this)
    scene.physics.add.existing(this)
    ;(this.body as Phaser.Physics.Arcade.Body).setImmovable(true)

    // Gentle bob animation
    scene.tweens.add({
      targets: this,
      y: y - 8,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })
  }

  isFreed() {
    return this.freed
  }

  /**
   * Check if any princess is close enough to free this one.
   * Returns true when newly freed.
   */
  tryFree(players: Princess[], hasKey: boolean): boolean {
    if (this.freed) return false
    if (this.requiresKey && !hasKey) return false

    for (const p of players) {
      const dist = Phaser.Math.Distance.Between(p.x, p.y, this.x, this.y)
      if (dist < INTERACT_DISTANCE) {
        this.free()
        return true
      }
    }
    return false
  }

  private free() {
    this.freed = true
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      scaleX: 2,
      scaleY: 2,
      duration: 600,
      onComplete: () => this.destroy(),
    })
  }
}
