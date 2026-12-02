import { retryImport } from './load-failure'

const loadSonner = retryImport(() => import('sonner'))

/** Toasts load with Sonner on demand; nothing ships until the first one. Never throws. */
export async function notify(message: string) {
  try {
    const { toast } = await loadSonner()
    toast(message)
  } catch {
    // A toast is confirmation, not content: if it can't load, the action still happened.
  }
}
