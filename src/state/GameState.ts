/**
 * Central game state shared across scenes.
 * Kept simple and flat — no framework needed for this scope.
 */
export interface GameState {
  /** Indices of rescued princesses (0-based) */
  rescuedPrincesses: Set<number>
  /** Names of collected cat friends */
  collectedCats: Set<string>
  /** Whether player 2 is active */
  player2Active: boolean
}

export const state: GameState = {
  rescuedPrincesses: new Set(),
  collectedCats: new Set(),
  player2Active: false,
}
