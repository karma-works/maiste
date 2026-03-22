import Phaser from 'phaser'
import { WALK_SPEED } from '../constants'

export type PlayerIndex = 1 | 2

/**
 * The player-controlled princess.
 * Handles keyboard movement for both player 1 and player 2.
 */
export class Princess extends Phaser.Physics.Arcade.Sprite {
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys | null = null
  private wasd: {
    up: Phaser.Input.Keyboard.Key
    down: Phaser.Input.Keyboard.Key
    left: Phaser.Input.Keyboard.Key
    right: Phaser.Input.Keyboard.Key
  } | null = null

  /** Vehicle this princess is currently riding, or null if on foot */
  public vehicle: Phaser.GameObjects.GameObject | null = null

  readonly playerIndex: PlayerIndex

  constructor(scene: Phaser.Scene, x: number, y: number, playerIndex: PlayerIndex) {
    super(scene, x, y, 'princess')
    this.playerIndex = playerIndex

    scene.add.existing(this)
    scene.physics.add.existing(this)

    this.setCollideWorldBounds(true)
    this.setTint(playerIndex === 2 ? 0xaaddff : 0xffffff)

    if (scene.input.keyboard) {
      if (playerIndex === 1) {
        this.cursors = scene.input.keyboard.createCursorKeys()
      } else {
        this.wasd = {
          up: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
          down: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
          left: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
          right: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        }
      }
    }
  }

  /** Returns the normalised input direction for this player's keys (range -1..1 per axis). */
  getInputDirection(): { x: number; y: number } {
    let x = 0
    let y = 0

    if (this.wasd) {
      if (this.wasd.left.isDown) x = -1
      else if (this.wasd.right.isDown) x = 1
      if (this.wasd.up.isDown) y = -1
      else if (this.wasd.down.isDown) y = 1
    }

    if (this.cursors) {
      if (this.cursors.left.isDown) x = -1
      else if (this.cursors.right.isDown) x = 1
      if (this.cursors.up.isDown) y = -1
      else if (this.cursors.down.isDown) y = 1
    }

    // Normalise diagonal
    if (x !== 0 && y !== 0) {
      x *= 0.707
      y *= 0.707
    }

    return { x, y }
  }

  update() {
    // While riding a vehicle the vehicle controls movement
    if (this.vehicle) {
      this.setVelocity(0, 0)
      return
    }

    const { x, y } = this.getInputDirection()
    const vx = x * WALK_SPEED
    const vy = y * WALK_SPEED

    ;(this.body as Phaser.Physics.Arcade.Body).setVelocity(vx, vy)
    if (vx < 0) this.setFlipX(true)
    else if (vx > 0) this.setFlipX(false)
  }
}
