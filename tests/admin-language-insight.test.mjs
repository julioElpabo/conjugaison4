import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import { createSSRApp, h } from 'vue'
import { renderToString } from '@vue/server-renderer'

const require = createRequire(import.meta.url)
const { parse, compileScript } = require('@vue/compiler-sfc')
const { build } = require('esbuild')
const filename = fileURLToPath(new URL('../app/components/admin/AdminIntelligentDashboard.vue', import.meta.url))
const { descriptor } = parse(await readFile(filename, 'utf8'), { filename })
const script = compileScript(descriptor, { id: 'language-insight-test', inlineTemplate: true })
const result = await build({ stdin: { contents: "import {computed} from 'vue';\n" + script.content, loader: 'ts', resolveDir: fileURLToPath(new URL('..', import.meta.url)) }, bundle: true, platform: 'node', format: 'cjs', external: ['vue'], write: false })
const compiled = { exports: {} }
new Function('require', 'module', 'exports', result.outputFiles[0].text)(require, compiled, compiled.exports)
const Dashboard = compiled.exports.default

async function languageInsight(tested, used) {
  const app = createSSRApp({ render: () => h(Dashboard, {
    stats: { startDate: '2026-11-22', endDate: '2026-11-28', local: {
      eventBreakdown: [{ label: 'language_tested', value: tested }, { label: 'language_used', value: used }],
      series: {}, exerciseStarted: 0, submittedAnswers: 0, sessions: 0, completionRate: 0, exerciseCompleted: 0, correctAnswers: 0, successRate: 0,
    } },
    usage: { summary: { activeFeatureSessions: 0 }, features: [], presets: [] },
    users: { totalAccounts: 0, activeAccounts: 0, errorReviewUsers: 0, languages: [], anonymousExerciseLanguages: [], accountTotals: [] },
  }) })
  app.component('AdminFeatureUsageChart', { render: () => null })
  app.component('AdminTrendChart', { render: () => null })
  const html = await renderToString(app)
  return (html.match(/<article\b[^>]*>[\s\S]*?<\/article>/gu) || [])
    .find(article => article.includes('Choix et utilisation des langues'))
}

test('550 changements et 7671 usages sont deux volumes, pas un taux de conversion de 1394,7 %', async () => {
  const html = await languageInsight(550, 7671)
  assert.ok(html)
  assert.match(html, /550 changements de langue et 7(?:\s|&#39;|’)?671 usages de langue enregistrés/u)
  assert.match(html, /sans changement de langue, notamment avec la langue par défaut/u)
  assert.match(html, /class="is-neutral"/u)
  assert.doesNotMatch(html, /%|mènent à un usage|ensuite|langues réellement utilisées/u)
})

test('des volumes inférieurs à 100 % ne sont pas davantage interprétés comme une conversion', async () => {
  const html = await languageInsight(550, 275)
  assert.match(html, /550 changements de langue et 275 usages de langue/u)
  assert.doesNotMatch(html, /%|mènent à un usage|ensuite/u)
})

test('un usage sans changement préalable reste visible, avec les libellés au singulier', async () => {
  const html = await languageInsight(0, 1)
  assert.match(html, /0 changements de langue et 1 usage de langue/u)
  assert.doesNotMatch(html, /%/u)
  assert.match(await languageInsight(1, 0), /1 changement de langue et 0 usages de langue/u)
  assert.equal(await languageInsight(0, 0), undefined)
})
