import assert from 'node:assert/strict'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { compilePublicPages } from './helpers/public-learning-harness.mjs'
import { launchBrowser, connect, waitFor } from './helpers/feedback-browser.mjs'
import { SUPPORTED_LOCALES, localeLanguageTag } from '../shared/i18n/locales.ts'
import { publicLearningCopy } from '../shared/i18n/public-learning/copy.ts'
import { localizedLesson, localizedExercise } from '../shared/i18n/public-learning/content.ts'
import { TENSE_EXERCISE_PAGES } from '../shared/data/tense-exercise-pages.ts'

test('pages publiques en Chrome : changement de langue sans remontage, métadonnées, mobile et clavier', {
  skip: process.env.FEEDBACK_BROWSER_TESTS !== '1', timeout: 60_000,
}, async () => {
  const directory = await mkdtemp(join(tmpdir(), 'tatitotu-public-learning-'))
  await compilePublicPages({ browserDirectory: directory })
  await writeFile(join(directory, 'index.html'), '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="harness.css"></head><body><div id="app"></div><script src="harness.js"></script></body></html>')
  const browser = await launchBrowser()
  assert.ok(browser.debuggerAddress, browser.unavailable)
  const page = await connect(browser.debuggerAddress, `file://${directory}`)
  async function localized(locale, text) {
    assert.ok(await waitFor(page, `document.documentElement.lang===${JSON.stringify(localeLanguageTag(locale))} && document.body.innerText.includes(${JSON.stringify(text)})`), `${locale}: texte traduit`)
    assert.equal(await page.evaluate('document.title.match(/tatitotu/gi)?.length'), 1)
    assert.equal(await page.evaluate('document.querySelectorAll("link[rel=alternate]").length'), 8)
    assert.equal(await page.evaluate('JSON.parse(document.querySelector("script[type=\\"application/ld+json\\"]").textContent).inLanguage'), localeLanguageTag(locale))
    assert.deepEqual(await page.evaluate('window.errors'), [])
  }
  async function show(kind, path, params) {
    await page.evaluate(`showPage(${JSON.stringify(kind)},${JSON.stringify(path)},${JSON.stringify(params)})`)
  }
  async function capture(name) {
    const shot = await page.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true })
    await writeFile(join(directory, name), Buffer.from(shot.data, 'base64'))
  }
  try {
    await page.navigate('/index.html')
    assert.ok(await waitFor(page, 'window.ready && document.querySelector(".tense-page")'))
    await capture('lesson-desktop-de.png')
    // The component key omits the locale, as in the real app. All fields must react.
    await page.evaluate('window.originalLesson=document.querySelector(".tense-page")')
    for (const locale of SUPPORTED_LOCALES) {
      await page.evaluate(`changeLocale(${JSON.stringify(locale)})`)
      const lesson = localizedLesson('indicatif', 'present', locale)
      await localized(locale, lesson.examples[0].reason)
      assert.equal(await page.evaluate('document.querySelector(".tense-page")===window.originalLesson'), true)
      assert.equal(await page.evaluate('document.querySelector("blockquote").lang'), 'fr')
      assert.equal(await page.evaluate('document.querySelector("blockquote").textContent'), 'Je ferme la fenêtre maintenant.')
      assert.equal(await page.evaluate('document.querySelector("link[rel=canonical]").href'), `https://conjugaison.tatitotu.ch/${locale}/indicatif/present`)
      if (locale !== 'fr') assert.equal(await page.evaluate('document.body.innerText.includes("La personne décrit son geste au moment même où elle parle.")'), false)
    }
    await page.send('Emulation.setDeviceMetricsOverride', { width: 320, height: 900, deviceScaleFactor: 1, mobile: true })
    for (const locale of SUPPORTED_LOCALES) {
      const copy = publicLearningCopy(locale)
      for (const [mode, tense] of [['indicatif', 'passe-compose'], ['participe', 'gerondif-passe']]) {
        await show('lesson', `/${locale}/${mode}/${tense}`, { mode, temps: tense })
        await localized(locale, localizedLesson(mode, tense, locale).examples[2].reason)
        assert.equal(await page.evaluate('document.documentElement.scrollWidth>innerWidth'), false, `${locale}/${mode}/${tense}: débordement mobile`)
      }
      const source = TENSE_EXERCISE_PAGES.find(p => p.slug === 'conditionnel-passe')
      const translated = localizedExercise(source, locale)
      await show('exercise', `/${locale}/exercices/conditionnel-passe`, { parcours: 'conditionnel-passe' })
      await localized(locale, translated.explanation)
      assert.equal(await page.evaluate('document.documentElement.scrollWidth>innerWidth'), false)
      const link = new URL(await page.evaluate('document.querySelector(".exercise-landing__primary").getAttribute("href")'), 'https://conjugaison.tatitotu.ch')
      assert.equal(link.pathname, `/${locale}/exercices-de-conjugaison`)
      assert.equal(link.searchParams.get('mode'), 'conditionnel')
      assert.equal(link.searchParams.get('temps'), 'passé première forme')
      await show('general', `/${locale}/exercices-de-conjugaison`, {})
      await localized(locale, copy.tenseLinks)
      assert.ok(await waitFor(page, `document.title===${JSON.stringify(copy.exercisesTitle)}`))
      assert.equal(await page.evaluate('document.querySelectorAll(".tense-links a").length'), 12)
      if (locale !== 'fr') assert.equal(await page.evaluate('document.querySelector(".tense-links").innerText.includes("Exercices par temps")'), false)
    }
    await show('lesson', '/nl-NL/indicatif/passe-compose', { mode: 'indicatif', temps: 'passe-compose' })
    await localized('nl-NL', localizedLesson('indicatif', 'passe-compose', 'nl-NL').examples[0].reason)
    await page.evaluate('document.documentElement.dataset.theme="dark";document.activeElement?.blur()')
    await page.evaluate('Promise.all(document.getAnimations().filter(a=>Number.isFinite(a.effect.getTiming().iterations)).map(a=>a.finished.catch(()=>{})))')
    assert.equal(await page.evaluate('getComputedStyle(document.querySelector(".tense-page__hero h1")).color'), 'rgb(165, 221, 210)')
    assert.equal(await page.evaluate('getComputedStyle(document.querySelector(".mountain-backdrop")).backgroundColor'), 'rgb(7, 17, 31)')
    await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
    await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
    assert.equal(await page.evaluate('document.activeElement.tagName'), 'A')
    await capture('lesson-mobile-nl-dark.png')
    await show('exercise', '/de/exercices/conditionnel-passe', { parcours: 'conditionnel-passe' })
    await localized('de', localizedExercise(TENSE_EXERCISE_PAGES.find(p => p.slug === 'conditionnel-passe'), 'de').explanation)
    assert.equal(await page.evaluate('getComputedStyle(document.querySelector(".tense-exercise-page__hero h1")).color'), 'rgb(165, 221, 210)')
    await capture('exercise-mobile-de-dark.png')
    assert.deepEqual(await page.evaluate('window.errors'), [])
  } finally {
    await page.close()
    await browser.close()
  }
})
