import Phaser from 'phaser'

/**
 * BootScene: runs first, sets global settings, then hands off to PreloadScene.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot')
  }

  create() {
    this.scene.start('Preload')
  }
}
