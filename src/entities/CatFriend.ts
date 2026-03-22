import Phaser from 'phaser'
import { INTERACT_DISTANCE } from '../constants'
import { Princess } from './Princess'

/**
 * A collectible Hello-Kitty-style cat companion.
 * Once collected it travels to the castle.
 */
export class CatFriend extends Phaser.Physics.Arcade.Sprite {
  readonly catName: string
  private collected = false

  constructor(scene: Phaser.Scene, x: number, y: number, catName: string) {
    super(scene, x, y, 'cat')
    this.catName = catName

    scene.add.existing(this)
    scene.physics.add.existing(this)
    ;(this.body as Phaser.Physics.Arcade.Body).setImmovable(true)

    // Idle wiggle
    scene.tweens.add({
      targets: this,
      angle: 10,
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })
  }

  isCollected() {
    return this.collected
  }

  tryCollect(players: Princess[]): boolean {
    if (this.collected) return false

    for (const p of players) {
      const dist = Phaser.Math.Distance.Between(p.x, p.y, this.x, this.y)
      if (dist < INTERACT_DISTANCE) {
        this.collect()
        return true
      }
    }
    return false
  }

  private collect() {
    this.collected = true
    this.scene.tweens.add({
      targets: this,
      y: this.y - 60,
      alpha: 0,
      duration: 500,
      ease: 'Back.easeIn',
      onComplete: () => this.destroy(),
    })
  }
}
