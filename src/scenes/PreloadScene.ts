import Phaser from 'phaser'

/**
 * PreloadScene: rasterises all SVG assets before the game starts.
 * Each SVG is loaded at 2× its natural sprite size for crisp rendering.
 */
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('Preload')
  }

  preload() {
    // Characters
    this.load.svg('princess',        'assets/princess.svg',        { width: 96,  height: 112 })
    this.load.svg('cat',             'assets/cat.svg',             { width: 96,  height: 96  })
    this.load.svg('trapped-princess','assets/trapped-princess.svg',{ width: 96,  height: 112 })

    // Vehicles
    this.load.svg('car',   'assets/car.svg',   { width: 160, height: 128 })
    this.load.svg('train', 'assets/train.svg', { width: 192, height: 128 })
    this.load.svg('ship',  'assets/ship.svg',  { width: 256, height: 144 })

    // Items
    this.load.svg('key', 'assets/key.svg', { width: 80, height: 56 })

    // Tiles (loaded at natural size — tiled across the world)
    this.load.svg('castle-tile', 'assets/castle-tile.svg', { width: 64, height: 64 })
    this.load.svg('ground-tile', 'assets/ground-tile.svg', { width: 64, height: 64 })
    this.load.svg('water-tile',  'assets/water-tile.svg',  { width: 64, height: 64 })

    // Simple loading bar
    const bar = this.add.graphics()
    this.load.on('progress', (v: number) => {
      bar.clear()
      bar.fillStyle(0xfde68a)
      bar.fillRoundedRect(
        this.scale.width * 0.2,
        this.scale.height * 0.5 - 12,
        this.scale.width * 0.6 * v,
        24,
        12,
      )
    })
    this.load.on('complete', () => bar.destroy())
  }

  create() {
    this.scene.start('World')
  }
}
