/**
 * The last way the user drove the UI. Keyboard-initiated changes snap or move fast: they repeat
 * often, and animation on them reads as lag.
 */
let last: 'keyboard' | 'pointer' = 'pointer'

if (typeof window !== 'undefined') {
  window.addEventListener('keydown', () => (last = 'keyboard'), true)
  window.addEventListener('pointerdown', () => (last = 'pointer'), true)
}

export function viaKeyboard(): boolean {
  return last === 'keyboard'
}
