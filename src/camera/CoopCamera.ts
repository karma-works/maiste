import Phaser from 'phaser'
import { Princess } from '../entities/Princess'

/**
 * CoopCamera — keeps all active players visible at all times.
 *
 * Mechanism A — dynamic zoom + midpoint follow:
 *   The camera tracks the midpoint between both players and zooms out
 *   proportionally as their distance grows, down to MIN_ZOOM.
 *
 * Mechanism C — snap safety net:
 *   If the required zoom would drop below MIN_ZOOM the players are too far
 *   apart to show even at maximum zoom-out. P2 is teleported next to P1
 *   with a sparkle burst to mask the jump.
 */
export class CoopCamera {
  /** Zoom when both players are close together */
  static readonly MAX_ZOOM = 1.0
  /** Hard floor — world gets no smaller than this */
  static readonly MIN_ZOOM = 0.45
  /** Extra margin (world px) kept around the outermost players */
  static readonly PADDING = 180
  /** How quickly zoom and scroll lerp toward their targets (0–1 per frame) */
  static readonly LERP = 0.08

  private cam: Phaser.Cameras.Scene2D.Camera
  private scene: Phaser.Scene
  private onSnap: (x: number, y: number) => void

  constructor(
    scene: Phaser.Scene,
    cam: Phaser.Cameras.Scene2D.Camera,
    /** Called whenever a snap teleport fires — use to show a sparkle */
    onSnap: (x: number, y: number) => void,
  ) {
    this.scene = scene
    this.cam = cam
    this.onSnap = onSnap
  }

  /**
   * Call once when P1 is the only player — simple follow mode.
   */
  followSingle(p1: Princess) {
    this.cam.startFollow(p1, true, CoopCamera.LERP, CoopCamera.LERP)
    this.cam.setZoom(CoopCamera.MAX_ZOOM)
  }

  /**
   * Call once when P2 joins to hand control to manual update().
   */
  switchToCoopMode() {
    this.cam.stopFollow()
  }

  /**
   * Must be called every frame from WorldScene.update() when ≥ 2 players exist.
   */
  update(players: Princess[]) {
    if (players.length < 2) return

    const p1 = players[0]
    const p2 = players[1]

    // ── 1. Midpoint ───────────────────────────────────────────────────────────
    const midX = (p1.x + p2.x) / 2
    const midY = (p1.y + p2.y) / 2

    // ── 2. Required zoom to fit both players ─────────────────────────────────
    const dx = Math.abs(p1.x - p2.x) + CoopCamera.PADDING * 2
    const dy = Math.abs(p1.y - p2.y) + CoopCamera.PADDING * 2

    const zoomX = this.cam.width / dx
    const zoomY = this.cam.height / dy
    const targetZoom = Phaser.Math.Clamp(
      Math.min(zoomX, zoomY),
      CoopCamera.MIN_ZOOM,
      CoopCamera.MAX_ZOOM,
    )

    // ── 3. Mechanism C — snap before players fall off the edge of max zoom-out
    const maxVisibleW = this.cam.width / CoopCamera.MIN_ZOOM
    const maxVisibleH = this.cam.height / CoopCamera.MIN_ZOOM
    const snapLimit = Math.min(maxVisibleW, maxVisibleH) - CoopCamera.PADDING * 2

    const dist = Phaser.Math.Distance.Between(p1.x, p1.y, p2.x, p2.y)
    if (dist > snapLimit) {
      // Teleport P2 next to P1 with a small offset so they don't overlap
      p2.setPosition(p1.x + 60, p1.y)
      this.onSnap(p1.x + 30, p1.y)
      return // skip scroll update this frame — camera will correct next frame
    }

    // ── 4. Smooth scroll toward midpoint ─────────────────────────────────────
    const targetScrollX = midX - this.cam.width / (2 * targetZoom)
    const targetScrollY = midY - this.cam.height / (2 * targetZoom)

    const bounds = this.cam.getBounds()
    const clampedScrollX = Phaser.Math.Clamp(targetScrollX, bounds.x, bounds.right - this.cam.width / targetZoom)
    const clampedScrollY = Phaser.Math.Clamp(targetScrollY, bounds.y, bounds.bottom - this.cam.height / targetZoom)

    this.cam.scrollX = Phaser.Math.Linear(this.cam.scrollX, clampedScrollX, CoopCamera.LERP)
    this.cam.scrollY = Phaser.Math.Linear(this.cam.scrollY, clampedScrollY, CoopCamera.LERP)
    this.cam.setZoom(Phaser.Math.Linear(this.cam.zoom, targetZoom, CoopCamera.LERP))
  }
}
