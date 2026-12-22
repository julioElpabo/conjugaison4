<script setup lang="ts">
import { getAdminErrorMessage } from '~/composables/useAdminAuth'

const props = defineProps<{ start: string, end: string }>()
const { handleUnauthorized } = useAdminAuth()
const state = ref<{ totalDays: number, readyDays: number, pendingDays: number, processedEvents: number,
  lastActivity: string | null, hasError: boolean, launcherReady: boolean } | null>(null)
const error = ref('')
let timer: ReturnType<typeof setTimeout> | undefined
let controller: AbortController | undefined
let version = 0

async function refresh() {
  const current = ++version
  controller?.abort()
  controller = new AbortController()
  if (timer) clearTimeout(timer)
  error.value = ''
  try {
    const result = await $fetch<NonNullable<typeof state.value>>('/api/admin/analytics-preparation', {
      query: { start: props.start, end: props.end }, signal: controller.signal, timeout: 15_000,
    })
    if (current !== version) return
    state.value = result
    if (result.pendingDays) timer = setTimeout(() => void refresh(), 30_000)
  } catch (caught) {
    if (current === version && !controller.signal.aborted && !handleUnauthorized(caught)) {
      error.value = getAdminErrorMessage(caught, 'Impossible de vérifier la préparation des statistiques.')
    }
  }
}
watch(() => [props.start, props.end], () => { state.value = null; void refresh() }, { immediate: true })
onBeforeUnmount(() => { version++; controller?.abort(); if (timer) clearTimeout(timer) })
</script>

<template>
  <details class="analytics-preparation admin-card">
    <summary>
      <strong>Préparation des statistiques</strong>
      <span v-if="state" role="status">{{ state.readyDays }} / {{ state.totalDays }} journées prêtes{{ state.pendingDays ? ' · journées en attente' : '' }}</span>
      <span v-else>{{ error ? 'Vérification indisponible' : 'Vérification…' }}</span>
    </summary>
    <div class="analytics-preparation__body">
      <p>Les longues périodes utilisent des résultats préparés. La journée en cours reste calculée depuis les données récentes.</p>
      <p v-if="state?.pendingDays">Il reste {{ state.pendingDays }} journée(s) à préparer. La tâche reprend automatiquement au prochain lot. Une fois la période prête, clique sur <strong>Actualiser</strong> pour afficher ses résultats.</p>
      <p v-if="state?.hasError" role="alert">Un lot a échoué. Vérifie les journaux Node.js et les notifications de la tâche Plesk ; le prochain passage reprendra le calcul.</p>
      <p v-if="state && !state.launcherReady" role="alert">Le lanceur n’est pas encore disponible. Effectue le redémarrage normal de l’application, puis vérifie les journaux Node.js.</p>
      <p v-if="error" role="alert">{{ error }}</p>
      <p v-if="state?.lastActivity">Dernière activité : {{ new Date(state.lastActivity).toLocaleString('fr-CH') }}.</p>
      <p>Dans Plesk, ouvre <strong>Scheduled Tasks → Add Task → Run a PHP script</strong>. Choisis PHP 8.3 ou plus récent, puis renseigne :</p>
      <p><strong>Script :</strong> sélectionne <code>conjugaison-production/scripts/run-analytics-cron.php</code> avec l’icône dossier. La tâche doit appartenir à l’abonnement <strong>tatitotu.ch</strong> et à l’utilisateur système <strong>tatitotu-ch</strong>.</p>
      <p><strong>With arguments :</strong> <code>--daily</code>.</p>
      <p><strong>Fréquence :</strong> <strong>Daily</strong>, à <strong>03:00</strong>. Le lanceur enchaîne les petits lots pendant cinq minutes au maximum et reprend au prochain passage s’il reste du travail. Active <strong>Errors only</strong>, puis teste avec <strong>Run Now</strong>.</p>
      <p>Le lanceur utilise sa configuration privée, créée au démarrage. Aucun mot de passe MySQL ni secret n’est à saisir dans la tâche.</p>
      <button class="admin-button admin-button--small" type="button" @click="refresh">Vérifier la préparation</button>
    </div>
  </details>
</template>

<style scoped>
.analytics-preparation{padding:12px 16px}.analytics-preparation summary{display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px;cursor:pointer;color:var(--admin-navy)}.analytics-preparation summary span{font-size:.8rem;color:var(--admin-muted)}.analytics-preparation__body{display:grid;gap:10px;margin-top:14px;font-size:.85rem;line-height:1.6}.analytics-preparation__body p{margin:0}.analytics-preparation__body code{overflow-wrap:anywhere}.analytics-preparation__body button{justify-self:start}@media(max-width:450px){.analytics-preparation summary{align-items:flex-start;flex-direction:column}}
</style>
