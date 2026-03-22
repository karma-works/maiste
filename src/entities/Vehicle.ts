import Phaser from 'phaser'
import { Princess } from './Princess'

export type VehicleType = 'car' | 'train' | 'ship'

const SPEED: Record<VehicleType, number> = {
  car: 340,
  train: 260,
  ship: 200,
}

/**
 * A drivable vehicle.
 * Passengers (princesses) are carried along; hop-on / hop-off via Space / Enter.
 */
export class Vehicle extends Phaser.Physics.Arcade.Sprite {
  readonly vehicleType: VehicleType
  readonly passengers: Set<Princess> = new Set()

  /** The first passenger to board is the driver and controls steering. */
  private driver: Princess | null = null

  constructor(scene: Phaser.Scene, x: number, y: number, type: VehicleType) {
    super(scene, x, y, type)
    this.vehicleType = type

    scene.add.existing(this)
    scene.physics.add.existing(this)

    ;(this.body as Phaser.Physics.Arcade.Body).setCollideWorldBounds(true)
  }

  /** Called by WorldScene when a princess boards this vehicle. */
  board(princess: Princess) {
    if (this.passengers.size === 0) this.driver = princess  // first aboard drives
    princess.vehicle = this
    this.passengers.add(princess)
    princess.setVisible(false) // princess "sits inside"
  }

  /** Eject all passengers at current vehicle position. */
  disembark() {
    let offsetX = 60
    for (const princess of this.passengers) {
      princess.setPosition(this.x + offsetX, this.y)
      princess.setVisible(true)
      princess.vehicle = null
      offsetX += 48  // space passengers out so they don't stack
    }
    this.passengers.clear()
    this.driver = null
  }

  update() {
    if (!this.driver) return

    const dir = this.driver.getInputDirection()
    const speed = SPEED[this.vehicleType]

    // Trains only move horizontally (rails)
    const vx = dir.x * speed
    const vy = this.vehicleType === 'train' ? 0 : dir.y * speed

    ;(this.body as Phaser.Physics.Arcade.Body).setVelocity(vx, vy)
    if (vx < 0) this.setFlipX(true)
    else if (vx > 0) this.setFlipX(false)
  }
}
