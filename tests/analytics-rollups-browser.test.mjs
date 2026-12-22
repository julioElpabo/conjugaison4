import assert from 'node:assert/strict'
import { mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import { launchBrowser, connect, waitFor } from './helpers/feedback-browser.mjs'
const require = createRequire(import.meta.url)
const root = fileURLToPath(new URL('..', import.meta.url))

test('préparation des statistiques dans Chrome : progression, erreur, clavier, mobile, sombre et absence de secret', { skip: process.env.FEEDBACK_BROWSER_TESTS !== '1', timeout: 45000 }, async () => {
  const directory = await mkdtemp(join(tmpdir(), 'tatitotu-rollups-browser-'))
  const { build } = require('esbuild')
  const { parse, compileScript, compileStyle } = require('@vue/compiler-sfc')
  await build({ stdin: { contents: `
    import {createApp,h,ref,nextTick} from 'vue';
    import Preparation from '${root}/app/components/admin/AdminAnalyticsPreparation.vue';
    import '${root}/app/assets/css/main.css';import '${root}/app/assets/css/dark-theme.css';
    window.errors=[];window.requests=[];window.mode='pending';window.late=[];
    const start=ref('2026-11-23');const end=ref('2026-12-22');
    window.$fetch=async(url,options)=>{
      window.requests.push({url,query:options.query,method:options.method||'GET'});
      if(window.mode==='error')throw {data:{statusMessage:'Simulation indisponible'}};
      if(window.mode==='late')return new Promise(resolve=>window.late.push(resolve));
      return {totalDays:29,readyDays:window.mode==='ready'?29:3,pendingDays:window.mode==='ready'?0:26,processedEvents:12000,lastActivity:'2026-12-22T11:00:00Z',hasError:false,launcherReady:true};
    };
    window.changeRange=async(mode,value)=>{window.mode=mode;start.value=value;await nextTick()};
    const app=createApp({render:()=>h('div',{class:'challenge-page admin-gate'},[h(Preparation,{start:start.value,end:end.value})])});
    app.config.errorHandler=error=>window.errors.push(String(error));app.mount('#app');
  `, resolveDir: root, sourcefile: 'rollups-harness.js' }, absWorkingDir: root,
    bundle: true, format: 'iife', outfile: join(directory, 'harness.js'), alias: { '~': join(root, 'app') },
    define: { 'process.env.NODE_ENV': '"development"' },
    plugins: [{ name: 'real-preparation-component', setup(builder) {
      builder.onLoad({ filter: /useAdminAuth\.ts$/ }, () => ({ contents: "export const useAdminAuth=()=>({handleUnauthorized:()=>false});export const getAdminErrorMessage=(e,f)=>e.data?.statusMessage||f;", loader: 'js' }))
      builder.onLoad({ filter: /\.vue$/ }, async args => {
        const { descriptor } = parse(await readFile(args.path, 'utf8'), { filename: args.path })
        const id = 'data-v-rollups-browser'
        const script = compileScript(descriptor, { id, inlineTemplate: true })
        const css = descriptor.styles.map(style => compileStyle({ source: style.content, filename: args.path, id, scoped: true }).code).join('\n')
        return { contents: "import {ref,watch,onBeforeUnmount} from 'vue';import {useAdminAuth} from '~/composables/useAdminAuth';const $fetch=(...args)=>window.$fetch(...args);\n" + script.content.replace('export default', 'const __component =') +
          `\n__component.__scopeId=${JSON.stringify(id)};const style=document.createElement('style');style.textContent=${JSON.stringify(css)};document.head.append(style);export default __component;`, loader: 'ts', resolveDir: dirname(args.path) }
      })
    } }],
  })
  const boundary = parse(await readFile(join(root, 'app/components/admin/AdminAuthBoundary.vue'), 'utf8'))
  const layout = parse(await readFile(join(root, 'app/layouts/default.vue'), 'utf8'))
  const boundaryCss = [...boundary.descriptor.styles, ...layout.descriptor.styles].map(style => style.content).join('\n')
  await writeFile(join(directory, 'boundary.css'), boundaryCss)
  await writeFile(join(directory, 'index.html'), '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="harness.css"><link rel="stylesheet" href="boundary.css"></head><body><div id="app"></div><script src="harness.js"></script></body></html>')
  const browser = await launchBrowser()
  assert.ok(browser.debuggerAddress, browser.unavailable)
  const page = await connect(browser.debuggerAddress, `file://${directory}`)
  const enter = async () => {
    await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' })
    await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 })
  }
  try {
    await page.navigate('/index.html')
    assert.ok(await waitFor(page, "document.body.innerText.includes('3 / 29 journées prêtes')"))
    await page.evaluate("document.querySelector('summary').focus()")
    await enter()
    assert.equal(await page.evaluate("document.querySelector('details').open"), true)
    assert.match(await page.evaluate('document.body.innerText'), /Run a PHP script/)
    assert.match(await page.evaluate('document.body.innerText'), /run-analytics-cron\.php/)
    assert.match(await page.evaluate('document.body.innerText'), /--daily/)
    assert.match(await page.evaluate('document.body.innerText'), /Daily/)
    assert.match(await page.evaluate('document.body.innerText'), /tatitotu-ch/)
    await page.evaluate("window.mode='ready';document.querySelector('button').focus()")
    await enter()
    assert.ok(await waitFor(page, "document.body.innerText.includes('29 / 29 journées prêtes')"))
    await page.evaluate("window.mode='error';document.querySelector('button').click()")
    assert.ok(await waitFor(page, "document.body.innerText.includes('Simulation indisponible')"))
    await page.evaluate("changeRange('late','2026-11-01')")
    await waitFor(page, 'window.late.length===1')
    await page.evaluate("changeRange('pending','2026-10-01')")
    await waitFor(page, "document.body.innerText.includes('3 / 29 journées prêtes')")
    await page.evaluate("window.late[0]({totalDays:1,readyDays:999,pendingDays:0});new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))")
    assert.doesNotMatch(await page.evaluate('document.body.innerText'), /999/)
    for (const dark of [false, true]) {
      await page.send('Emulation.setDeviceMetricsOverride', { width: 320, height: 1000, deviceScaleFactor: 1, mobile: true })
      await page.evaluate(`document.documentElement.dataset.theme='${dark ? 'dark' : 'light'}'`)
      assert.equal(await page.evaluate('document.documentElement.scrollWidth>innerWidth'), false)
      const readable = await page.evaluate(`(()=>{const style=getComputedStyle(document.querySelector('summary'));return {color:style.color,font:style.fontFamily}})()` )
      assert.match(readable.font,/Funnel Sans/)
      assert.equal(readable.color, dark ? 'rgb(196, 223, 234)' : 'rgb(24, 59, 82)')
      assert.equal(await page.evaluate("getComputedStyle(document.querySelector('.analytics-preparation__body p')).color"), dark ? 'rgb(220, 232, 230)' : 'rgb(36, 50, 71)')
      const shot = await page.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true })
      await writeFile(join(directory, `preparation-320-${dark ? 'dark' : 'light'}.png`), Buffer.from(shot.data, 'base64'))
    }
    assert.equal(await page.evaluate("window.requests.every(request=>request.method==='GET'&&request.url==='/api/admin/analytics-preparation')"), true)
    assert.doesNotMatch(await page.evaluate('document.body.innerHTML'), /Bearer |analytics-cron\.json|[a-f0-9]{64}/)
    assert.deepEqual(await page.evaluate('window.errors'), [])
    console.log(JSON.stringify({ artifacts: directory, keyboard: true, mobile320: true, dark: true, noSecrets: true }))
  } finally { await page.close(); await browser.close() }
})
