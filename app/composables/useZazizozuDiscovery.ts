import type { Ref } from 'vue'
import { nextZazizozuDiscoveryVisit, rememberZazizozuDiscoveryClick, isZazizozuDiscoveryPaused, ZAZIZOZU_CLICKED_KEY } from '~~/shared/utils/zazizozu-discovery'

export function useZazizozuDiscovery(eligible: Ref<boolean>) {
  const mounted = ref(false)
  const selected = ref(false)
  const { clicked, rememberClick } = useZazizozuDiscoveryClick()

  watch([mounted, eligible, clicked], ([ready, allowed, paused]) => {
    selected.value = false
    if (!ready || !allowed || paused) return
    try { selected.value = nextZazizozuDiscoveryVisit(window.localStorage) } catch {
      // L’accès au stockage lui-même peut être bloqué.
    }
  })

  onMounted(() => { mounted.value = true })
  return { visible: computed(() => eligible.value && selected.value && !clicked.value), rememberClick }
}

/** Les liens de l'accueil et du footer partagent la même pause, même entre onglets. */
export function useZazizozuDiscoveryClick() {
  const clicked = useState('zazizozu-discovery-clicked', () => false)
  function refreshPause() {
    try { clicked.value = isZazizozuDiscoveryPaused(window.localStorage) } catch { clicked.value = true }
  }
  function onStorage(event: StorageEvent) {
    if (event.key === ZAZIZOZU_CLICKED_KEY || event.key === null) refreshPause()
  }
  function onVisibility() { if (!document.hidden) refreshPause() }
  function rememberClick() {
    clicked.value = true
    try { rememberZazizozuDiscoveryClick(window.localStorage) } catch { /* Navigation toujours possible. */ }
  }
  onMounted(() => {
    refreshPause()
    window.addEventListener('storage', onStorage)
    window.addEventListener('pageshow', refreshPause)
    document.addEventListener('visibilitychange', onVisibility)
  })
  onBeforeUnmount(() => {
    window.removeEventListener('storage', onStorage)
    window.removeEventListener('pageshow', refreshPause)
    document.removeEventListener('visibilitychange', onVisibility)
  })
  return { clicked, rememberClick }
}
