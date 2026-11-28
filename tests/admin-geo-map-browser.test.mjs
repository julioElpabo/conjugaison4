import assert from 'node:assert/strict'
import { mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import { launchBrowser, connect, waitFor } from './helpers/feedback-browser.mjs'

const root = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/u, '')
const require = createRequire(import.meta.url)

async function buildHarness(directory) {
  const { build } = require('esbuild')
  const { parse, compileScript, compileStyle } = require('@vue/compiler-sfc')
  const entry = `
    import {createApp,h,reactive,nextTick} from 'vue';
    import Map from '${root}/app/components/admin/AdminGeoActivityMap.vue';
    import world from '@svg-maps/world';
    import '${root}/app/assets/css/main.css';
    import '${root}/app/assets/css/dark-theme.css';
    const state=reactive({countries:[],regions:[],cities:[],mode:'count',version:0});
    window.errors=[];window.requests=[];window.failCantons=false;
    window.swissPath=world.locations.find(location=>location.id==='ch').path;
    let resolveCantons;
    window.$fetch=async(url,options)=>{
      window.requests.push({url,body:options?.body});
      if(url==='/api/admin/swiss-cantons'){
        if(window.failCantons)throw new Error('Simulated unavailability');
        return new Promise(resolve=>resolveCantons=resolve);
      }
      if(url==='/api/admin/swiss-city-cantons')return {locations:{Lausanne:{code:'VD',latitude:46.5197,longitude:6.6323}}};
      if(url==='/api/admin/city-locations')return {locations:{}};
      if(url==='/api/admin/world-regions')return {regions:[]};
      throw new Error('Unexpected endpoint: '+url);
    };
    window.resolveCantons=()=>resolveCantons({viewBox:'0 0 980 600',cantons:[
      {code:'VD',name:'Vaud',path:'M100,100L400,100L400,400L100,400Z',viewBox:'80 80 340 340',x:250,y:250},
      {code:'ZH',name:'Zurich',path:'M600,100L800,100L800,300L600,300Z',viewBox:'580 80 240 240',x:700,y:200}
    ]});
    window.loadStats=async()=>{state.countries=[{code:'CH',label:'Switzerland',value:12},{code:'FR',label:'France',value:4}];state.cities=[{label:'Lausanne',country:'Switzerland',countryCode:'CH',region:'Vaud',value:12}];await nextTick()};
    window.clearSwissStats=async()=>{state.countries=[{code:'FR',label:'France',value:4}];state.cities=[];await nextTick()};
    window.displayMode=async mode=>{state.mode=mode;await nextTick()};
    window.reset=async fail=>{window.failCantons=fail;state.version++;await nextTick()};
    const app=createApp({render:()=>h('main',{'class':'maps'},['world','central-europe','switzerland'].map(view=>h('section',{'data-view':view,key:view+state.version},[h('h2',view),h(Map,{countries:state.countries,regions:state.regions,cities:state.cities,initialView:view,displayMode:state.mode})])))});
    app.config.errorHandler=error=>window.errors.push(String(error));app.mount('#app');window.ready=true;
  `
  await build({ stdin: { contents: entry, resolveDir: root, sourcefile: 'admin-map-harness.js' }, absWorkingDir: root,
    bundle: true, format: 'iife', outfile: join(directory, 'harness.js'), nodePaths: [join(root, 'node_modules')],
    define: { 'process.env.NODE_ENV': '"development"', 'import.meta.client': 'true' },
    plugins: [{ name: 'real-map-component', setup(builder) {
      builder.onLoad({ filter: /\.vue$/ }, async args => {
        const { descriptor } = parse(await readFile(args.path, 'utf8'), { filename: args.path })
        const id = 'data-v-admin-map-test'
        const script = compileScript(descriptor, { id, inlineTemplate: true })
        const css = descriptor.styles.map(style => compileStyle({ source: style.content, filename: args.path, id, scoped: style.scoped }).code).join('\n')
        return { contents: "import {ref,computed,watch,nextTick,onMounted,onBeforeUnmount,useId,useTemplateRef} from 'vue';const $fetch=(...args)=>window.$fetch(...args);\n" +
          script.content.replace('export default', 'const __component =') + `\n__component.__scopeId=${JSON.stringify(id)};const style=document.createElement('style');style.textContent=${JSON.stringify(css)};document.head.append(style);export default __component;`, loader: 'ts', resolveDir: dirname(args.path) }
      })
    } }],
  })
  await writeFile(join(directory, 'index.html'), '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="harness.css"><style>body{margin:0}.maps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;padding:12px}section{min-width:0}@media(max-width:700px){.maps{grid-template-columns:1fr}}</style></head><body><div id="app"></div><script src="harness.js"></script></body></html>')
}

test('la vue Suisse reste locale avant GA4, après son arrivée, sans visites et en cas d’échec des cantons', { skip: process.env.ADMIN_MAP_BROWSER_TESTS !== '1', timeout: 45_000 }, async () => {
  const directory = await mkdtemp(join(tmpdir(), 'tatitotu-admin-map-test-'))
  await buildHarness(directory)
  const browser = await launchBrowser()
  assert.ok(browser.debuggerAddress, browser.unavailable)
  const page = await connect(browser.debuggerAddress, `file://${directory}`)
  const swiss = "document.querySelector('[data-view=switzerland]')"
  const current = view => `document.querySelector('[data-view=${view}] .geo-zoom__breadcrumb [aria-current=page]').textContent`
  try {
    await page.navigate('/index.html')
    assert.ok(await waitFor(page, `window.ready && ${swiss}.querySelector('.geo-zoom__breadcrumb [aria-current=page]').textContent==='Suisse'`))
    assert.equal(await page.evaluate(`${swiss}.querySelector('svg[role=img] .geo-zoom__area').getAttribute('d')===window.swissPath`), true)
    assert.equal(await page.evaluate(`${swiss}.querySelectorAll('.geo-zoom__marker').length`), 0)
    assert.ok(await page.evaluate(`Number(${swiss}.querySelector('svg[role=img]').getAttribute('viewBox').split(' ')[2])<100`))
    assert.equal(await page.evaluate(current('world')), 'Monde')
    assert.equal(await page.evaluate(current('central-europe')), 'Monde')
    const overviewBounds = await page.evaluate("['world','central-europe'].map(v=>document.querySelector('[data-view='+v+'] svg[role=img]').getAttribute('viewBox'))")
    const fallback = await page.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true })
    await writeFile(join(directory, 'switzerland-before-statistics.png'), Buffer.from(fallback.data, 'base64'))

    await page.evaluate('loadStats()')
    assert.equal(await page.evaluate(current('switzerland')), 'Switzerland')
    assert.equal(await page.evaluate(`${swiss}.querySelectorAll('.geo-zoom__marker').length`), 0, 'pas de marqueur national géant sur le contour de repli')
    assert.ok(await waitFor(page, "window.requests.some(r=>r.url==='/api/admin/swiss-city-cantons'&&r.body.cities.includes('Lausanne'))"), 'les villes arrivées après le montage sont localisées')
    await page.evaluate('resolveCantons()')
    assert.ok(await waitFor(page, `${swiss}.querySelector('svg[aria-label="Carte des cantons suisses"]')`))
    assert.equal(await page.evaluate(`${swiss}.querySelectorAll('svg[role=img] .geo-zoom__area').length`), 2)
    assert.ok(await page.evaluate(`${swiss}.querySelectorAll('.geo-zoom__marker').length>0`))
    for (const mode of ['activity', 'count', 'activity']) {
      await page.evaluate(`displayMode('${mode}')`)
      assert.ok(await page.evaluate(`${swiss}.querySelector('svg[aria-label="Carte des cantons suisses"]')`))
      assert.equal(await page.evaluate(`${swiss}.querySelector('.geo-zoom__marker-layer').classList.contains('is-additive')`), mode === 'activity')
    }
    assert.deepEqual(await page.evaluate("['world','central-europe'].map(v=>document.querySelector('[data-view='+v+'] svg[role=img]').getAttribute('viewBox'))"), overviewBounds)
    await page.evaluate('clearSwissStats()')
    assert.equal(await page.evaluate(current('switzerland')), 'Suisse')
    assert.ok(await page.evaluate(`${swiss}.querySelector('svg[aria-label="Carte des cantons suisses"]')`))
    await page.send('Emulation.setDeviceMetricsOverride', { width: 320, height: 900, deviceScaleFactor: 1, mobile: true })
    assert.equal(await page.evaluate('document.documentElement.scrollWidth>innerWidth'), false)
    await page.evaluate('reset(true)')
    assert.ok(await waitFor(page, `${swiss}.innerText.includes('momentanément indisponible')`))
    assert.equal(await page.evaluate(`${swiss}.querySelector('svg[role=img] .geo-zoom__area').getAttribute('d')===window.swissPath`), true)
    assert.ok(await page.evaluate(`Number(${swiss}.querySelector('svg[role=img]').getAttribute('viewBox').split(' ')[2])<100`))
    await page.evaluate(`${swiss}.querySelector('.geo-zoom__breadcrumb button').click()`)
    await page.evaluate('loadStats()')
    assert.equal(await page.evaluate(current('switzerland')), 'Monde', 'un retour manuel au monde est conservé')
    assert.deepEqual(await page.evaluate('window.errors'), [])
    console.log(JSON.stringify({ delayedGa4: true, emptyPeriod: true, cantonFailure: true, modes: true, mobile320: true, manualNavigation: true, artifacts: directory }))
  } finally { await page.close(); await browser.close() }
})
