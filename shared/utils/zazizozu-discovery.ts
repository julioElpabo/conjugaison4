export const ZAZIZOZU_CLICKED_KEY = 'tatitotu.zazizozu.clicked'
export const ZAZIZOZU_ROTATION_KEY = 'tatitotu.zazizozu.rotation'
export const ZAZIZOZU_DISCOVERY_PAUSE_MS = 21 * 24 * 60 * 60 * 1000

interface DiscoveryStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

/** Les anciens clics sans date démarrent une pause unique de trois semaines. */
export function isZazizozuDiscoveryPaused(storage: DiscoveryStorage, now = Date.now()): boolean {
  try {
    const saved = storage.getItem(ZAZIZOZU_CLICKED_KEY)
    if (!saved) return false
    if (saved === '1') {
      storage.setItem(ZAZIZOZU_CLICKED_KEY, String(now))
      return true
    }
    const clickedAt = Number(saved)
    if (!Number.isSafeInteger(clickedAt) || clickedAt <= 0) return false
    // Un recul de l'horloge ne doit pas créer une pause sans fin.
    if (clickedAt > now) {
      storage.setItem(ZAZIZOZU_CLICKED_KEY, String(now))
      return true
    }
    if (now - clickedAt < ZAZIZOZU_DISCOVERY_PAUSE_MS) return true
    storage.setItem(ZAZIZOZU_CLICKED_KEY, '')
    storage.setItem(ZAZIZOZU_ROTATION_KEY, '0')
    return false
  } catch {
    // Sans stockage fiable, ne pas répéter le bandeau.
    return true
  }
}

/** Une apparition, trois visites sans bandeau, et une pause après un clic. */
export function nextZazizozuDiscoveryVisit(storage: DiscoveryStorage, now = Date.now()): boolean {
  try {
    if (isZazizozuDiscoveryPaused(storage, now)) return false
    const saved = storage.getItem(ZAZIZOZU_ROTATION_KEY) ?? '0'
    const rotation = /^[0-3]$/u.test(saved) ? Number(saved) : 0
    storage.setItem(ZAZIZOZU_ROTATION_KEY, String((rotation + 1) % 4))
    return rotation === 0
  } catch {
    return false
  }
}

export function rememberZazizozuDiscoveryClick(storage: DiscoveryStorage, now = Date.now()): void {
  try { storage.setItem(ZAZIZOZU_CLICKED_KEY, String(now)) } catch {
    // Le lien reste utilisable même si le navigateur bloque le stockage.
  }
}
