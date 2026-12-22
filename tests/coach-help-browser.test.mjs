import assert from 'node:assert/strict'
import { mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import { launchBrowser, connect, waitFor } from './helpers/feedback-browser.mjs'

const require = createRequire(import.meta.url)
const root = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/u, '')
const enabled = process.env.FEEDBACK_BROWSER_TESTS === '1'

async function buildChatHarness(directory) {
  const { build } = require('esbuild')
  const { parse, compileScript, compileStyle } = require('@vue/compiler-sfc')
  const entry = `
    import {createApp,h,reactive,ref,nextTick} from 'vue';
    import Chat from '${root}/app/components/exercise/ChatExercise.vue';
    import Classic from '${root}/app/components/exercise/ClassicExercise.vue';
    import Panel from '${root}/app/components/coach/CoachHelpPanel.vue';
    import Block from '${root}/app/components/coach/CoachHelpBlockView.vue';
    import Allophone from '${root}/app/components/coach/CoachAllophoneHelpContent.vue';
    import previousFixtures from '${root}/tests/fixtures/feedback-2026-11-28.json';
    import latestFixtures from '${root}/tests/fixtures/feedback-2026-12-21.json';
    const fixtures={...previousFixtures,...latestFixtures};
    import {SUPPORTED_LOCALES} from '${root}/shared/i18n/locales.ts';
    import '${root}/app/assets/css/main.css';
    import '${root}/app/assets/css/dark-theme.css';
    window.testLocale=ref('fr');window.locales=SUPPORTED_LOCALES;window.writes=[];window.errors=[];window.analytics=[];
    window.addEventListener('error',e=>window.errors.push(e.message));
    window.addEventListener('unhandledrejection',e=>window.errors.push(String(e.reason)));
    window.$fetch=async(url,options)=>{
      if(options?.method && options.method!=='GET'){window.writes.push(url);throw new Error('Unexpected write: '+url)}
      if(url==='/api/coaches')return {coaches:[]};
      if(url.startsWith('/api/conjugaisons/'))return {verb:{infinitif:'payer'},conjugations:[]};
      throw new Error('Unexpected request: '+url);
    };
    window.fetch=async()=>{throw new Error('No network writes in the browser test')};
    const state=reactive({id:879,profile:'tres-condensee',version:0,demo:true,view:'chat'});
    const replies=['introduction','question','correct','incorrect','encouragement','finish','streak'].map((eventType,i)=>({id:i+1,eventType,content:eventType==='incorrect'?'Essaie encore.':'Continuons !',weight:1,isActive:true}));
    const media=[{id:1,name:'Animation',filePath:'file://${root}/public/coach-media/animations/happy/happy4.webp',mediaType:'animation',category:'success',rightsStatus:'verified',safetyStatus:'approved',isActive:true,altText:'Bravo'}];
    const coach=()=>({id:1,slug:'test',firstName:'Test',lastName:'',gender:'female',themeColor:'#536f9a',avatarPath:'',status:'published',caractereName:'Test',helpApproach:state.profile,replies,media,assignments:[{mediaId:1,eventType:'correct',weight:1,isActive:true},{mediaId:1,eventType:'incorrect',weight:1,isActive:true}],rules:['correct','incorrect','finish'].map(eventType=>({eventType,mediaProbability:1,animationProbability:1,emojiProbability:0,cooldownQuestions:eventType==='incorrect'?1:0}))});
    window.mountCase=async(id,profile='tres-condensee',locale='fr',demo=true,view='chat')=>{state.id=id;state.profile=profile;state.demo=demo;state.view=view;window.analytics=[];window.testLocale.value=locale;state.version++;await nextTick()};
    window.nextRender=nextTick;
    const app=createApp({render(){const f=fixtures[state.id];return h(state.view==='classic'?Classic:Chat,{key:state.version,questions:[f.currentQuestion],verbs:[f.currentVerb],tenses:[f.currentTense],coach:coach(),exerciseKind:state.id===918?'tense-identification':'conjugation',regenerateQuestions:async()=>{},tourDemo:state.demo})}});
    app.component('CoachHelpPanel',Panel);app.component('CoachHelpBlockView',Block);app.component('CoachAllophoneHelpContent',Allophone);
    app.config.errorHandler=error=>window.errors.push(String(error));app.mount('#app');window.ready=true;
  `
  await build({
    stdin: { contents: entry, resolveDir: root, sourcefile: 'coach-help-harness.js' }, absWorkingDir: root,
    bundle: true, format: 'iife', outfile: join(directory, 'harness.js'), nodePaths: [join(root, 'node_modules')],
    alias: { '~~': root, '~': join(root, 'app') }, define: { 'process.env.NODE_ENV': '"development"', 'import.meta.client': 'true' },
    plugins: [{ name: 'actual-chat-and-help-components', setup(builder) {
      builder.onLoad({ filter: /\.vue$/ }, async args => {
        // Ces dialogues ne sont pas ouverts dans les scénarios testés.
        if (/\/(?:ShareExerciseSummaryDialog|VerbConsultationModal|InfinitiveCoachHelp|ExerciseSummaryPrintPreview)\.vue$/u.test(args.path)) return { contents: 'export default {render(){return null}}', loader: 'js' }
        const source = await readFile(args.path, 'utf8')
        const { descriptor } = parse(source, { filename: args.path })
        const id = `data-v-test-${args.path.split('/').at(-1).replace(/\W/gu, '')}`
        const script = compileScript(descriptor, { id, inlineTemplate: true })
        const css = descriptor.styles.map(style => compileStyle({ source: style.content, filename: args.path, id, scoped: style.scoped }).code).join('\n')
        const globals = `
          import {computed,ref,reactive,shallowRef,markRaw,watch,nextTick,onMounted,onBeforeUnmount,useTemplateRef} from 'vue';
          import {useDialogFocus} from '${root}/app/composables/useDialogFocus.ts';
          import {isUiMessage,translateUiMessage} from '${root}/shared/i18n/ui-messages.ts';
          const useLanguagePreferences=()=>({interfaceLocale:window.testLocale,ui:(text,params)=>isUiMessage(text)?translateUiMessage(window.testLocale.value,text,params):text,uiLabel:text=>isUiMessage(text)?translateUiMessage(window.testLocale.value,text):text||''});
          const useState=(key,init)=>ref(init());
          const useSiteAnalytics=()=>({track(event){window.analytics.push(event)}});const useLearnerProgress=()=>({recordAttempt:async()=>{},recordQuestionPlan:async()=>{}});
          const $fetch=(...args)=>window.$fetch(...args);
        `
        return { contents: globals + script.content.replace('export default', 'const __component =') +
          `\n__component.__scopeId=${JSON.stringify(id)};const style=document.createElement('style');style.textContent=${JSON.stringify(css)};document.head.append(style);export default __component;`, loader: 'ts', resolveDir: dirname(args.path) }
      })
      builder.onLoad({ filter: /useDialogFocus\.ts$/ }, async args => ({ contents: "import {onMounted,onBeforeUnmount,nextTick} from 'vue';\n" + await readFile(args.path, 'utf8'), loader: 'ts' }))
    } }],
  })
  const layout = parse(await readFile(join(root, 'app/layouts/default.vue'), 'utf8'))
  const layoutCss = layout.descriptor.styles.map(style => style.content).join('\n')
  await writeFile(join(directory, 'index.html'), `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="harness.css"><style>${layoutCss}</style></head><body><div id="app"></div><script src="harness.js"></script></body></html>`)
}

test('aides et saisie réelles dans Chrome : #879, profils, langues, clavier, mobile et GIFs', { skip: !enabled, timeout: 120_000 }, async () => {
  const directory = await mkdtemp(join(tmpdir(), 'tatitotu-coach-help-browser-'))
  await buildChatHarness(directory)
  const browser = await launchBrowser()
  assert.ok(browser.debuggerAddress, browser.unavailable)
  const page = await connect(browser.debuggerAddress, `file://${directory}`)
  const ready = () => waitFor(page, "document.querySelector('#chat-answer') && document.querySelectorAll('.chat-message--instruction').length >= 2 && !document.querySelector('.chat-composer button[type=submit]').textContent.includes('Question')", 8000)
  try {
    await page.navigate('/index.html')
    assert.ok(await ready(), JSON.stringify(await page.evaluate('window.errors')))
    for (const [width, height, dark] of [[1316, 688, false], [320, 900, false], [320, 900, true]]) {
      await page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 500 })
      await page.evaluate(`document.documentElement.dataset.theme='${dark ? 'dark' : 'light'}';mountCase(879)`)
      assert.ok(await ready())
      assert.doesNotMatch(await page.evaluate('document.body.innerText'), /N’oublie pas le pronom|N'oublie pas le pronom/u)
      const point = await page.evaluate(`(()=>{const input=document.querySelector('#chat-answer');const r=input.getBoundingClientRect();const x=r.x+r.width/2,y=r.y+r.height/2;return {x,y,visible:y>=0&&y<innerHeight,accessible:document.elementFromPoint(x,y)===input}})()`)
      assert.equal(point.visible, true, `${width}px : champ visible`)
      assert.equal(point.accessible, true, `${width}px : champ accessible au clic`)
      await page.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: point.x, y: point.y, button: 'left', clickCount: 1 })
      await page.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: point.x, y: point.y, button: 'left', clickCount: 1 })
      await page.send('Input.insertText', { text: 'fini' })
      assert.equal(await page.evaluate("document.querySelector('#chat-answer').value"), 'fini', `${width}px`)
      assert.equal(await page.evaluate("document.querySelector('#chat-answer').disabled"), false)
      assert.equal(await page.evaluate('document.documentElement.scrollWidth > innerWidth'), false)
      await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' })
      await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 })
      assert.ok(await waitFor(page, "document.querySelector('.chat-message--success') || document.querySelector('.chat-summary')"))
      const screenshot = await page.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true })
      await writeFile(join(directory, `saisie-${width}-${dark ? 'dark' : 'light'}.png`), Buffer.from(screenshot.data, 'base64'))
    }
    await page.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false })
    let rendered = 0
    for (const locale of await page.evaluate('window.locales')) for (const profile of ['tres-condensee', 'complete', 'complete-avec-reponses', 'allophone']) {
      await page.evaluate(`mountCase(887,${JSON.stringify(profile)},${JSON.stringify(locale)})`)
      assert.ok(await ready())
      assert.ok(await waitFor(page, "document.querySelector('.coach-help-content')"))
      const text = await page.evaluate("document.querySelector('.coach-help-content').innerText")
      assert.doesNotMatch(text, /elles ont payé|Apprends cette forme comme un modèle.*forme à trouver/u)
      if (profile === 'allophone') assert.equal(await page.evaluate("document.querySelector('.coach-help-content ol').children.length <= 6"), true)
      if (profile === 'allophone' && locale === 'fr') {
        const screenshot = await page.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true })
        await writeFile(join(directory, 'allophone-avant-erreur.png'), Buffer.from(screenshot.data, 'base64'))
      }
      rendered++
    }
    await page.evaluate("mountCase(918,'allophone','fr')")
    assert.ok(await ready())
    assert.match(await page.evaluate("document.querySelector('.coach-help-content').innerText"), /il chantait[\s\S]*il chantera[\s\S]*il chanterait/u)
    assert.doesNotMatch(await page.evaluate("document.querySelector('.coach-help-content').innerText"), /ils iraient/u)
    await page.send('Emulation.setDeviceMetricsOverride', { width: 320, height: 900, deviceScaleFactor: 1, mobile: true })
    assert.equal(await page.evaluate('document.documentElement.scrollWidth > innerWidth'), false)
    await page.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false })
    // Après une erreur, le profil allophone retrouve bien la solution et son panneau audio.
    await page.evaluate("mountCase(887,'allophone','fr')")
    assert.ok(await ready())
    await page.evaluate("document.querySelector('#chat-answer').focus()")
    await page.send('Input.insertText', { text: 'elles a payé' })
    await page.evaluate("document.querySelector('.chat-composer').requestSubmit()")
    assert.ok(await waitFor(page, "document.querySelector('.coach-help-revealed-answers')?.innerText.includes('elles ont payé')"))
    assert.ok(await waitFor(page, "document.querySelector('.coach-allophone-help') || document.body.innerText.includes('La réponse est maintenant disponible')"))
    // Une vraie conversation (hors visite guidée) anime la réussite puis le bilan.
    await page.evaluate("mountCase(879,'tres-condensee','fr',false)")
    assert.ok(await ready())
    await page.evaluate("document.querySelector('#chat-answer').focus()")
    await page.send('Input.insertText', { text: 'fini' })
    await page.evaluate("document.querySelector('.chat-composer').requestSubmit()")
    assert.ok(await waitFor(page, "document.querySelector('.chat-restart-prompt')", 15000))
    assert.equal(await page.evaluate("document.querySelectorAll('.chat-message img[alt=Bravo]').length"), 2)
    assert.deepEqual(await page.evaluate('window.writes'), [])
    assert.deepEqual(await page.evaluate('window.errors'), [])
    console.log(JSON.stringify({ rendered, typing879: true, keyboard: true, mobile320: true, dark: true, noWrites: true, artifacts: directory }))
  } finally { await page.close(); await browser.close() }
})

test('feedbacks décembre dans les vrais formulaires : ponctuation, consignes, définition et saisie progressive', { skip: !enabled, timeout: 120_000 }, async () => {
  const directory = await mkdtemp(join(tmpdir(), 'tatitotu-feedback-december-'))
  await buildChatHarness(directory)
  const browser = await launchBrowser()
  assert.ok(browser.debuggerAddress, browser.unavailable)
  const page = await connect(browser.debuggerAddress, `file://${directory}`)
  const ready = view => waitFor(page, view === 'classic' ? "document.querySelector('#exercise-answer')"
    : "document.querySelector('#chat-answer') && !document.querySelector('.chat-composer button[type=submit]').disabled", 8000)
  // Le bouton d’envoi reste désactivé tant que le champ est vide : attendre la fin de la question.
  const mounted = view => view === 'classic' ? waitFor(page, "document.querySelector('#exercise-answer')")
    : waitFor(page, "document.querySelector('#chat-answer') && document.querySelectorAll('.chat-message--instruction').length >= 2 && !document.querySelector('.chat-composer button[type=submit]').textContent.includes('Question')", 8000)
  const enter = async () => {
    await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' })
    await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 })
  }
  const clickInput = async selector => {
    await page.evaluate(`document.querySelector('${selector}').scrollIntoView({block:'center',behavior:'instant'})`)
    const point = await waitFor(page, `(()=>{const input=document.querySelector('${selector}');const r=input.getBoundingClientRect();const x=r.x+r.width/2,y=r.y+r.height/2;return y>=0&&y<innerHeight&&document.elementFromPoint(x,y)===input?{x,y}:null})()`)
    assert.ok(point, `champ accessible au clic : ${selector}`)
    await page.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: point.x, y: point.y, button: 'left', clickCount: 1 })
    await page.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: point.x, y: point.y, button: 'left', clickCount: 1 })
  }
  try {
    await page.navigate('/index.html')
    for (const view of ['chat', 'classic']) {
      for (const [width, dark] of [[1440, false], [320, false], [320, true]]) {
        await page.send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: width < 500 })
        await page.evaluate(`document.documentElement.dataset.theme='${dark ? 'dark' : 'light'}'`)
        for (const [id, answer] of [[924, 'Nous avons pris.'], [1007, 'Dors!']]) {
          await page.evaluate(`mountCase(${id},'tres-condensee','fr',true,'${view}')`)
          assert.ok(await mounted(view), JSON.stringify(await page.evaluate('window.errors')))
          const input = view === 'chat' ? '#chat-answer' : '#exercise-answer'
          const hint = view === 'chat' ? '#chat-answer-guidance' : '#exercise-answer-guidance'
          assert.match(await page.evaluate(`document.querySelector('${hint}').innerText`), id === 924 ? /pronom sujet et le verbe/u : /sans pronom sujet/u)
          assert.ok((await page.evaluate(`document.querySelector('${input}').getAttribute('aria-describedby')`)).includes(hint.slice(1)))
          await clickInput(input)
          await page.send('Input.insertText', { text: answer })
          assert.ok(await ready(view))
          await enter()
          assert.ok(await waitFor(page, "window.analytics.includes('answer_correct')"), `${view} ${answer}`)
          assert.equal(await page.evaluate("window.analytics.includes('answer_retry')"), false)
          assert.doesNotMatch(await page.evaluate('document.body.innerText'), /signe comme une apostrophe|espaces entre les mots/u)
          assert.equal(await page.evaluate('document.documentElement.scrollWidth > innerWidth'), false, `${view} ${width}px`)
        }
        await page.evaluate(`mountCase(920,'tres-condensee','fr',true,'${view}')`)
        assert.ok(await mounted(view))
        await clickInput(view === 'chat' ? '#chat-answer' : '#exercise-answer')
        await page.evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
        if (view === 'chat' && dark) {
          assert.equal(await page.evaluate("getComputedStyle(document.querySelector('#chat-answer-guidance')).color"), 'rgb(195, 216, 211)')
        }
        const screenshot = await page.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true })
        await writeFile(join(directory, `consignes-${view}-${width}-${dark ? 'dark' : 'light'}.png`), Buffer.from(screenshot.data, 'base64'))
      }
      // #1087 : écrire lentement ou accepter du texte d’un clavier ne doit pas envoyer la réponse.
      await page.evaluate(`mountCase(1087,'tres-condensee','fr',true,'${view}')`)
      assert.ok(await mounted(view))
      const input = view === 'chat' ? '#chat-answer' : '#exercise-answer'
      await clickInput(input)
      for (const text of ['Il ', 'fau', 'drait']) {
        await page.send('Input.insertText', { text })
        await page.evaluate('new Promise(resolve=>setTimeout(resolve,350))')
        assert.equal(await page.evaluate("window.analytics.includes('answer_submitted')"), false, `${view} saisie ${text}`)
      }
      assert.equal(await page.evaluate(`document.querySelector('${input}').value`), 'Il faudrait')
      await enter()
      assert.ok(await waitFor(page, "window.analytics.includes('answer_correct')"))
      // Reproduction réelle : Chrome peut soumettre le formulaire avec isComposing=true.
      await page.evaluate(`mountCase(1087,'tres-condensee','fr',true,'${view}')`)
      assert.ok(await mounted(view))
      await clickInput(input)
      await page.evaluate(`window.composingEnterObserved=false;document.querySelector('${input}').addEventListener('keydown',event=>{if(event.key==='Enter'&&event.isComposing)window.composingEnterObserved=true})`)
      await page.send('Input.imeSetComposition', { text: 'Il faudrait', selectionStart: 11, selectionEnd: 11 })
      await enter()
      assert.equal(await page.evaluate('window.composingEnterObserved'), true)
      assert.equal(await page.evaluate("window.analytics.includes('answer_submitted')"), false, `${view} : pas d’envoi pendant la composition`)
      assert.equal(await page.evaluate(`document.querySelector('${input}').value`), 'Il faudrait')
      await page.send('Input.insertText', { text: 'Il faudrait' })
      await enter()
      assert.ok(await waitFor(page, "window.analytics.includes('answer_correct')"), `${view} : envoi explicite après composition`)
    }
    await page.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false })
    for (const locale of await page.evaluate('window.locales')) {
      await page.evaluate(`mountCase(920,'tres-condensee',${JSON.stringify(locale)})`)
      assert.ok(await mounted('chat'))
      const guidance = await page.evaluate("document.querySelector('#chat-answer-guidance').innerText")
      assert.match(guidance, /lève-toi/u)
      if (locale !== 'fr') assert.doesNotMatch(guidance, /Écris|Garde les pronoms/u)
    }
    await page.evaluate("mountCase(920,'tres-condensee','fr')")
    assert.ok(await mounted('chat'))
    await page.evaluate("document.querySelector('#chat-answer').focus()")
    await page.send('Input.insertText', { text: 'ayons aimé' })
    await enter()
    assert.ok(await waitFor(page, "document.querySelector('.chat-restart-prompt__new')"))
    await page.evaluate("document.querySelector('.chat-restart-prompt__new').click()")
    assert.ok(await mounted('chat'))
    assert.ok(await waitFor(page, "document.body.innerText.includes(\"À l'impératif, la personne est indiquée, mais n'écris pas le pronom.\")"))
    assert.match(await page.evaluate("document.querySelector('#chat-answer-guidance').innerText"), /sans pronom sujet/u)
    await page.evaluate("mountCase(976,'tres-condensee','fr')")
    assert.ok(await mounted('chat'))
    assert.ok(await waitFor(page, "document.querySelector('.coach-help-definition summary')"))
    // Le montage finit avant le focus initial, programmé dans requestAnimationFrame.
    // Attendre ce focus avant de déplacer celui de l’utilisateur vers la définition.
    assert.ok(await waitFor(page, "document.activeElement === document.querySelector('#chat-answer')"), 'focus initial du chat terminé')
    await page.evaluate("document.querySelector('.coach-help-definition summary').focus()")
    await page.evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
    assert.equal(await page.evaluate("document.activeElement.matches('.coach-help-definition summary')"), true, 'la définition garde le focus clavier')
    await enter()
    assert.equal(await page.evaluate("document.querySelector('.coach-help-definition').open"), true)
    assert.match(await page.evaluate("document.querySelector('.coach-help-definition').innerText"), /Donner naturellement à une personne/u)
    await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: ' ', code: 'Space', windowsVirtualKeyCode: 32, text: ' ' })
    await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 })
    assert.equal(await page.evaluate("document.querySelector('.coach-help-definition').open"), false, 'Espace referme la définition')
    assert.equal(await page.evaluate("document.querySelector('.coach-help-definition p').checkVisibility()"), false, 'la définition repliée est masquée')
    await enter()
    assert.equal(await page.evaluate("document.querySelector('.coach-help-definition').open"), true, 'Entrée rouvre la définition')
    assert.equal(await page.evaluate("window.analytics.includes('answer_submitted')"), false, 'consulter la définition ne soumet aucune réponse')
    assert.match(await page.evaluate("document.querySelector('.coach-help-content').innerText"), /qu’il chante/u)
    assert.doesNotMatch(await page.evaluate("document.querySelector('.coach-help-content').innerText"), /que nous chantions/u)
    await page.evaluate("mountCase(1045,'complete','fr')")
    assert.ok(await mounted('chat'))
    await page.evaluate("document.querySelector('#chat-answer').focus()")
    await page.send('Input.insertText', { text: 'il dormît.' })
    await enter()
    assert.ok(await waitFor(page, "document.querySelector('.chat-thread')?.innerText.includes('La consigne demande le sujet') || document.body.innerText.includes('La consigne demande le sujet')"))
    assert.doesNotMatch(await page.evaluate('document.body.innerText'), /La forme verbale correspond à/u)
    assert.deepEqual(await page.evaluate('window.writes'), [])
    assert.deepEqual(await page.evaluate('window.errors'), [])
    console.log(JSON.stringify({ punctuation: true, persistentGuidance: true, definitionKeyboard: true, slowTyping: true, compositionEnter1087: true, mobile320: true, dark: true, noWrites: true, artifacts: directory }))
  } finally { await page.close(); await browser.close() }
})
