/**
 * Keyboard play: alternating left and right keys counts as one stroke across
 * the orb. Faster alternation means a faster stroke, so the same speed rules
 * apply as for a finger or a mouse.
 */

/** Length of one keyboard stroke, in CSS pixels. */
export const KEY_STROKE_PX = 160;
/** Strokes never count as faster than this, however quick the keys. */
export const KEY_MAX_SPEED = 2400;
/** Gap assumed for the first stroke after a pause. */
export const KEY_IDLE_GAP_MS = 400;

const MIN_GAP_MS = 20;

export type KeySide = -1 | 1;

export type KeyRubState = {
  /** Side of the last stroke, 0 before the first one. */
  side: KeySide | 0;
  /** Time of the last stroke in milliseconds. */
  at: number;
};

export type KeyStroke = {
  side: KeySide;
  distance: number;
  /** Pixels per second. */
  speed: number;
  dtSec: number;
};

export const KEY_RUB_IDLE: KeyRubState = { side: 0, at: 0 };

/** Which side of the orb a key rubs toward, or 0 when it is not a rub key. */
export function keySide(key: string): KeySide | 0 {
  switch (key) {
    case "ArrowLeft":
    case "ArrowUp":
    case "a":
    case "A":
      return -1;
    case "ArrowRight":
    case "ArrowDown":
    case "d":
    case "D":
      return 1;
    default:
      return 0;
  }
}

/**
 * Advance the keyboard state for a key press. Only a change of side makes a
 * stroke, so holding or mashing one key earns nothing.
 */
export function keyStroke(
  prev: KeyRubState,
  side: KeySide,
  nowMs: number,
): { state: KeyRubState; stroke: KeyStroke | null } {
  if (side === prev.side) return { state: prev, stroke: null };

  const gapMs =
    prev.side === 0
      ? KEY_IDLE_GAP_MS
      : Math.min(KEY_IDLE_GAP_MS, Math.max(MIN_GAP_MS, nowMs - prev.at));
  const dtSec = gapMs / 1000;

  return {
    state: { side, at: nowMs },
    stroke: {
      side,
      distance: KEY_STROKE_PX,
      speed: Math.min(KEY_MAX_SPEED, KEY_STROKE_PX / dtSec),
      dtSec,
    },
  };
}
