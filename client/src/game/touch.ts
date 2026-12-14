// Touch controls state: the on-screen analog stick writes here, the engine reads it every frame.
// Kept as a plain mutable object (like state/live.ts) so the joystick never triggers React renders.

export const touch = {
  /** Stick direction, each axis -1..1 (length ≤ 1). */
  x: 0,
  y: 0,
  /** Set by the Ⓐ button; consumed once by the engine (sit / stand / scooter / talk to NPC). */
  action: false,
};

export function consumeTouchAction() {
  if (!touch.action) return false;
  touch.action = false;
  return true;
}

/** Phones and tablets: a coarse pointer (finger) with no fine pointer (mouse) as the primary input. */
export const isTouchDevice = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window) &&
  !window.matchMedia?.('(pointer: fine)').matches;
