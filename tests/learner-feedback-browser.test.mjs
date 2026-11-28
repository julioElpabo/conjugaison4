import assert from 'node:assert/strict'
import { mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import { launchBrowser, connect, waitFor } from './helpers/feedback-browser.mjs'

const root = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '')
const require = createRequire(import.meta.url)
const enabled = process.env.FEEDBACK_BROWSER_TESTS === '1'
let baseUrl = ''
async function buildHarness(directory, progressive) {
  const { build } = require('esbuild')
  const { parse, compileScript, compileStyle } = require('@vue/compiler-sfc')
  const entry = `
    import {createApp, h, reactive, ref, nextTick} from 'vue';
    import Feedback from '${root}/app/components/exercise/LearnerErrorFeedback.vue';
    import {learnerFeedbackCases as cases} from '${root}/tests/fixtures/learner-feedback-cases.mjs';
    import {learnerErrorDetails,concealLearnerErrorDetail} from '${root}/shared/utils/learner-error-diagnostics.ts';
    import {validateConjugationAnswer} from '${root}/shared/utils/answer.ts';
    import {auditRenderedLearnerFeedback} from '${root}/shared/utils/learner-feedback-audit.ts';
    import {SUPPORTED_LOCALES} from '${root}/shared/i18n/locales.ts';
    import {COACH_HELP_PROFILES} from '${root}/shared/data/coach-help-profiles.ts';
    import '${root}/app/assets/css/main.css';
    import '${root}/app/assets/css/dark-theme.css';
    window.feedbackLocale=ref('fr');
    const state=reactive({details:[]}); let current;
    window.nextRender=nextTick;
    window.cases=cases;window.locales=SUPPORTED_LOCALES;window.profiles=Object.values(COACH_HELP_PROFILES);
    window.validationForCase=(index)=>validateConjugationAnswer(cases[index].answer,cases[index].question);
    window.renderCase=async(index,locale='fr',revealsAnswers=true)=>{
      window.feedbackLocale.value=locale;
      const example=cases[index];const detected=learnerErrorDetails(example.answer,example.question);
      state.details=revealsAnswers?detected:detected.map(concealLearnerErrorDetail);
      current={...example,details:state.details,locale,revealsAnswers};await nextTick();
    };
    window.auditCurrent=()=>auditRenderedLearnerFeedback({...current,renderedText:document.querySelector('.learner-error-feedback').innerText});
    createApp({render:()=>h('main',{style:'max-width:800px;margin:auto;padding:12px'},h(Feedback,{details:state.details}))}).mount('#app');
    window.ready=true;
  `
  await build({
    stdin: { contents: entry, resolveDir: root, sourcefile: 'feedback-harness.js' },
    absWorkingDir: root, bundle: true, format: 'iife', outfile: join(directory, 'harness.js'),
    nodePaths: [join(root, 'node_modules')], alias: { '~~': root, '~': join(root, 'app') },
    define: { 'process.env.NODE_ENV': '"development"' },
    plugins: [{ name: 'actual-vue-components', setup(builder) {
      builder.onLoad({ filter: /feature-flags\.ts$/ }, async args => ({
        contents: (await readFile(args.path, 'utf8')).replace('PROGRESSIVE_ERROR_FEEDBACK_ENABLED = true', `PROGRESSIVE_ERROR_FEEDBACK_ENABLED = ${progressive}`), loader: 'ts',
      }))
      builder.onLoad({ filter: /\.vue$/ }, async args => {
        const source = await readFile(args.path, 'utf8')
        const { descriptor } = parse(source, { filename: args.path })
        const id = args.path.includes('DetailMessage') ? 'data-v-feedback-message-test' : 'data-v-feedback-test'
        const script = compileScript(descriptor, { id, inlineTemplate: true })
        const css = descriptor.styles.map(style => compileStyle({ source: style.content, filename: args.path, id, scoped: style.scoped }).code).join('\n')
        const globals = `import {computed,ref,watch} from 'vue'; const useLanguagePreferences=()=>({interfaceLocale:window.feedbackLocale});\n`
        return {
          contents: globals + script.content.replace('export default', 'const __component =') +
            `\n__component.__scopeId=${JSON.stringify(id)};const style=document.createElement('style');style.textContent=${JSON.stringify(css)};document.head.append(style);export default __component;`,
          loader: 'ts', resolveDir: fileURLToPath(new URL('.', `file://${args.path}`)),
        }
      })
    } }],
  })
  const layout = parse(await readFile(join(root, 'app/layouts/default.vue'), 'utf8'))
  const layoutCss = layout.descriptor.styles.map(style => style.content).join('\n')
  await writeFile(join(directory, 'index.html'), `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="harness.css"><style>${layoutCss}</style></head><body><div id="app"></div><script src="harness.js"></script></body></html>`)
}

test('commentaires rendus : toutes les langues et tous les profils, mobile, sombre, clavier et repli', { skip: !enabled, timeout: 120_000 }, async () => {
  const directory = await mkdtemp(join(tmpdir(), 'tatitotu-feedback-browser-'))
  baseUrl = `file://${directory}`
  await buildHarness(directory, true)
  const browser = await launchBrowser()
  assert.ok(browser.debuggerAddress, browser.unavailable)
  const page = await connect(browser.debuggerAddress, baseUrl)
  try {
    await page.navigate('/index.html')
    assert.ok(await waitFor(page, 'window.ready'))
    const audited = await page.evaluate(`(async()=>{
      let count=0;
      for(const locale of window.locales) for(const profile of window.profiles) for(let index=0;index<window.cases.length;index++){
        await renderCase(index,locale,profile.revealsAnswers);
        const button=document.querySelector('.learner-error-feedback__more');if(button){button.click();await nextRender()}
        const audit=auditCurrent();if(audit.status!=='passed')throw new Error(JSON.stringify({locale,profile:profile.id,index,audit}));count++;
      }
      return count;
    })()`)
    assert.equal(audited, await page.evaluate('cases.length*locales.length*profiles.length'))
    for (const index of [8, 9, 10]) {
      assert.equal(await page.evaluate(`validationForCase(${index}).isCorrect`), false)
      await page.evaluate(`renderCase(${index},'fr',true)`)
      const text = await page.evaluate('document.body.innerText')
      assert.doesNotMatch(text, /confondu|Bravo|terminaison/u)
      assert.match(text, index === 8 ? /élision/u : /espaces/u)
    }
    await page.evaluate("renderCase(1,'fr',true)")
    assert.ok((await page.evaluate('document.body.innerText')).includes('Vérifie le pronom'))
    assert.ok(!(await page.evaluate('document.body.innerText')).includes('confondu la personne'))
    await page.evaluate("renderCase(7,'fr',true)")
    assert.equal(await page.evaluate("document.querySelector('button').getAttribute('aria-expanded')"), 'false')
    assert.equal(await page.evaluate("[...document.querySelectorAll('li')].filter(li=>getComputedStyle(li).display!=='none').length"), 1)
    await page.send('Page.bringToFront')
    await page.evaluate("document.querySelector('button').focus()")
    await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r', unmodifiedText: '\r' })
    await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 })
    await page.evaluate('nextRender()')
    assert.equal(await page.evaluate("document.querySelector('button').getAttribute('aria-expanded')"), 'true')
    assert.equal(await page.evaluate('auditCurrent().status'), 'passed')
    for (const [label, width, dark] of [['desktop', 1440, false], ['mobile', 320, false], ['mobile-dark', 320, true]]) {
      await page.send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 500 })
      await page.evaluate(`document.documentElement.dataset.theme='${dark ? 'dark' : 'light'}'`)
      assert.equal(await page.evaluate('document.documentElement.scrollWidth>innerWidth'), false, label)
      if (dark) {
        assert.equal(await page.evaluate("getComputedStyle(document.documentElement).backgroundColor"), 'rgb(17, 27, 28)')
        assert.equal(await page.evaluate("getComputedStyle(document.querySelector('.learner-error-feedback')).backgroundColor"), 'rgb(59, 41, 41)')
        assert.equal(await page.evaluate("getComputedStyle(document.querySelector('.learner-error-feedback')).color"), 'rgb(220, 232, 230)')
      }
      const screenshot = await page.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true })
      await writeFile(join(directory, `${label}.png`), Buffer.from(screenshot.data, 'base64'))
    }
    await page.evaluate("renderCase(7,'en',true)")
    assert.equal(await page.evaluate("document.querySelector('button').getAttribute('aria-expanded')"), 'false')
    await buildHarness(directory, false)
    await page.navigate('/index.html')
    assert.ok(await waitFor(page, 'window.ready'))
    await page.evaluate("renderCase(7,'fr',true)")
    assert.equal(await page.evaluate("Boolean(document.querySelector('.learner-error-feedback__more'))"), false)
    assert.equal(await page.evaluate("[...document.querySelectorAll('li')].filter(li=>getComputedStyle(li).display!=='none').length"), 2)
    console.log(JSON.stringify({ audited, keyboard: true, desktop: true, mobile320: true, dark: true, rollback: true, artifacts: directory }))
  }
  finally {
    await page.close()
    await browser.close()
  }
})
