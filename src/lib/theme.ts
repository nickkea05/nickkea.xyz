import { useSyncExternalStore } from 'react'
import { viaKeyboard } from './input-modality'

export type ThemePreference = 'system' | 'light' | 'dark'
export type ResolvedTheme = 'light' | 'dark'

const STORAGE_KEY = 'theme'
const media = window.matchMedia('(prefers-color-scheme: dark)')
const listeners = new Set<() => void>()

function readPreference(): ThemePreference {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    if (value === 'light' || value === 'dark') return value
  } catch {
    // Storage can be unavailable (private mode, blocked cookies).
  }
  return 'system'
}

let preference = readPreference()

function resolve(pref: ThemePreference): ResolvedTheme {
  if (pref === 'system') return media.matches ? 'dark' : 'light'
  return pref
}

/** Browser chrome and the status bar follow the page background, including explicit overrides. */
function syncThemeColor() {
  let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (!meta) {
    meta = document.createElement('meta')
    meta.name = 'theme-color'
    document.head.append(meta)
  }
  meta.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()
}

syncThemeColor()

function apply() {
  const next = resolve(preference)
  const root = document.documentElement
  if (root.dataset.theme === next) return

  const swap = () => {
    root.dataset.theme = next
    syncThemeColor()
  }
  // A short cross-fade instead of an abrupt brightness jump. Opacity only, so it is safe for
  // reduced motion. Keyboard-driven changes (palette, arrow keys) snap.
  if (document.startViewTransition && document.visibilityState === 'visible' && !viaKeyboard()) {
    document.startViewTransition(swap)
  } else {
    swap()
  }
}

function emit() {
  apply()
  listeners.forEach((listener) => listener())
}

media.addEventListener('change', () => {
  if (preference === 'system') emit()
})

window.addEventListener('storage', (event) => {
  if (event.key !== STORAGE_KEY) return
  preference = readPreference()
  emit()
})

export function setThemePreference(next: ThemePreference) {
  preference = next
  try {
    if (next === 'system') localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // Preference still applies for this session.
  }
  emit()
}

export function getThemePreference(): ThemePreference {
  return preference
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useTheme() {
  const pref = useSyncExternalStore(subscribe, getThemePreference)
  const resolved = useSyncExternalStore(subscribe, () => resolve(preference))
  return { preference: pref, resolved, setPreference: setThemePreference }
}
