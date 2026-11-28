import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createSSRApp } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { createHead, renderSSRHead } from '@unhead/vue/server'
import { decodeHTML } from 'entities'
import { SUPPORTED_LOCALES, localeLanguageTag, localizePath } from '../shared/i18n/locales.ts'
import { modeTensePages } from '../shared/data/mode-tense-pages.ts'
import { modeTensePedagogy } from '../shared/data/mode-tense-pedagogy.ts'
import { modeTenseEndings } from '../shared/data/mode-tense-endings.ts'
import { TENSE_EXERCISE_PAGES } from '../shared/data/tense-exercise-pages.ts'
import { localizedLesson, localizedEndings, localizedExercise, lessonTranslations } from '../shared/i18n/public-learning/content.ts'
import { endingTranslations } from '../shared/i18n/public-learning/endings.ts'
import { publicLearningCopy, withSiteBrand } from '../shared/i18n/public-learning/copy.ts'
import { compilePublicPages } from './helpers/public-learning-harness.mjs'

const lessons = ['indicatif', 'subjonctif', 'conditionnel', 'imperatif', 'participe']
  .flatMap(mode => modeTensePages(mode).map(tense => ({ mode, tense: tense.slug })))

test('toutes les leçons publiques sont traduites sans modifier les exemples ou les aides des exercices', () => {
  assert.equal(lessons.length, 22)
  for (const { mode, tense } of lessons) {
    const original = modeTensePedagogy(mode, tense)
    const snapshot = structuredClone(original)
    for (const locale of SUPPORTED_LOCALES) {
      const translated = localizedLesson(mode, tense, locale)
      assert.deepEqual(translated.examples.map(e => e.sentence), original.examples.map(e => e.sentence))
      if (locale === 'fr') {
        assert.deepEqual(translated, { uses: original.uses, examples: original.examples })
      } else {
        assert.ok(lessonTranslations[locale][`${mode}:${tense}`])
        assert.equal(translated.uses.length, 3)
        translated.uses.forEach((text, index) => { assert.ok(text); assert.notEqual(text, original.uses[index]) })
        translated.examples.forEach((example, index) => {
          for (const key of ['context', 'reason']) {
            assert.ok(example[key])
            assert.notEqual(example[key], original.examples[index][key], `${locale}/${mode}/${tense}/${index}/${key}`)
          }
        })
      }
    }
    assert.deepEqual(modeTensePedagogy(mode, tense), snapshot, 'les aides des exercices restent intactes')
  }
  const english = localizedLesson('indicatif', 'imparfait', 'en')
  assert.equal(english.examples[2].sentence, 'Je préparais le repas quand tu as appelé.')
  assert.equal(english.examples[2].reason, 'The imparfait describes the ongoing action; the passé composé marks the event that interrupts it.')
  assert.ok(!english.examples.some(e => e.reason.includes('L’imparfait porte l’action longue')))
  assert.equal(localizedLesson('indicatif', 'inconnu', 'en'), undefined)
})

test('chaque introduction, note et libellé des terminaisons a une traduction explicite', () => {
  for (const { mode, tense } of lessons) {
    const original = modeTenseEndings(mode, tense)
    const snapshot = structuredClone(original)
    const texts = [original.intro, ...original.groups.flatMap(g => [g.label.replace(/ — .+$/u, g.label.startsWith('Auxiliaire') ? '' : '$&'), g.note]).filter(Boolean)]
    for (const text of texts) assert.ok(endingTranslations[text], `texte non couvert : ${text}`)
    for (const group of original.groups) {
      if (/groupe|participe|radical|infinitif/u.test(group.endings)) assert.ok(endingTranslations[group.endings], group.endings)
    }
    for (const locale of SUPPORTED_LOCALES) {
      const guide = localizedEndings(mode, tense, locale)
      assert.deepEqual(guide.groups.map(g => g.example), original.groups.map(g => g.example))
      if (locale !== 'fr') {
        assert.notEqual(guide.intro, original.intro)
        original.groups.forEach((group, index) => {
          if (group.note) assert.notEqual(guide.groups[index].note, group.note)
          if (!/groupe|participe|radical|infinitif/u.test(group.endings)) assert.equal(guide.groups[index].endings, group.endings)
        })
      }
    }
    assert.deepEqual(modeTenseEndings(mode, tense), snapshot)
  }
})

test('les 12 parcours gardent leurs paramètres français et traduisent leurs textes dans les sept langues', () => {
  assert.equal(TENSE_EXERCISE_PAGES.length, 12)
  for (const page of TENSE_EXERCISE_PAGES) for (const locale of SUPPORTED_LOCALES) {
    const translated = localizedExercise(page, locale)
    for (const key of ['slug', 'mode', 'queryTense', 'related', 'label']) assert.deepEqual(translated[key], page[key])
    if (locale !== 'fr') for (const key of ['title', 'h1', 'description', 'intro', 'explanation', 'linkLabel']) {
      assert.ok(translated[key]); assert.notEqual(translated[key], page[key], `${locale}/${page.slug}/${key}`)
    }
  }
  assert.match(localizedExercise(TENSE_EXERCISE_PAGES.find(p => p.slug === 'conditionnel-passe'), 'en').intro, /first form/u)
})

test('les titres distinguent accueil et personnalisation et ne répètent pas la marque', () => {
  assert.equal(publicLearningCopy('fr').homeTitle, 'TATITOTU — Exercices de conjugaison gratuits')
  assert.equal(publicLearningCopy('fr').exercisesTitle, 'Exercices de conjugaison personnalisés — TATITOTU')
  for (const locale of SUPPORTED_LOCALES) {
    const copy = publicLearningCopy(locale)
    assert.notEqual(copy.homeTitle, copy.exercisesTitle)
    for (const title of [copy.homeTitle, copy.exercisesTitle, copy.lessonSeo('présent')]) {
      assert.equal(withSiteBrand(title), title)
      assert.equal(title.match(/tatitotu/giu).length, 1)
    }
    assert.ok(copy.homeTitle.length < 65)
  }
  assert.equal(withSiteBrand('Apprendre'), 'Apprendre — TATITOTU')
  assert.equal(withSiteBrand('Exercices | Tatitotu'), 'Exercices | Tatitotu')
})

const compiled = await compilePublicPages()
async function render(kind, locale, path, params = {}) {
  const state = compiled.runtime(localizePath(path, locale), params)
  state.kind = kind
  globalThis.__publicLearning = state
  const app = createSSRApp(compiled.Root)
  app.config.warnHandler = message => { throw new Error(message) }
  const head = createHead()
  app.use(head)
  compiled.register(app, compiled.pages, state)
  const html = decodeHTML(await renderToString(app))
  const metadata = await renderSSRHead(head)
  return { html, head: decodeHTML(metadata.headTags), attrs: metadata.htmlAttrs, path: state.route.path }
}

test('rendus SSR réels : textes, titres, canoniques, hreflang et langue structurée de toutes les pages', async () => {
  for (const locale of SUPPORTED_LOCALES) {
    const copy = publicLearningCopy(locale)
    const cases = [
      ['home', '/', {}, copy.homeTitle],
      ['general', '/exercices-de-conjugaison', {}, copy.exercisesTitle],
      ...TENSE_EXERCISE_PAGES.map(p => ['exercise', `/exercices/${p.slug}`, { parcours: p.slug }, localizedExercise(p, locale).title]),
      ...lessons.map(({ mode, tense }) => ['lesson', `/${mode}/${tense}`, { mode, temps: tense }]),
    ]
    for (const [kind, path, params, title] of cases) {
      const result = await render(kind, locale, path, params)
      const actualTitle = result.head.match(/<title>(.*?)<\/title>/u)?.[1]
      if (title) assert.equal(actualTitle, title)
      assert.equal(actualTitle.match(/tatitotu/giu)?.length, 1, `${locale}/${path}`)
      assert.ok(!actualTitle.includes(' · Défis de conjugaison'))
      if (locale !== 'fr') assert.ok(!actualTitle.includes('emplois, exemples et exercices'))
      assert.ok(result.attrs.includes(`lang="${localeLanguageTag(locale)}"`))
      assert.ok(result.head.includes(`rel="canonical" href="https://conjugaison.tatitotu.ch${result.path}"`))
      assert.equal((result.head.match(/rel="alternate"/gu) || []).length, 8)
      assert.ok(result.head.includes('hreflang="x-default"'))
      for (const alternate of SUPPORTED_LOCALES) {
        assert.ok(result.head.includes(`hreflang="${localeLanguageTag(alternate)}" href="https://conjugaison.tatitotu.ch${localizePath(path, alternate)}"`))
      }
      const json = [...result.head.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gu)].map(m => JSON.parse(m[1]))
      assert.equal(json.length, 1)
      assert.equal(json[0].inLanguage, localeLanguageTag(locale))
      if (kind === 'general') assert.ok(result.html.includes(copy.tenseLinks))
      if (kind === 'exercise') {
        const page = TENSE_EXERCISE_PAGES.find(p => p.slug === params.parcours)
        const translated = localizedExercise(page, locale)
        assert.ok(result.html.includes(translated.explanation))
        assert.ok(result.html.includes(`href="/${locale}/exercices-de-conjugaison?${new URLSearchParams({ mode: page.mode, temps: page.queryTense })}"`))
        if (locale !== 'fr') assert.ok(!result.html.includes(page.explanation))
      }
      if (kind === 'lesson') {
        const translated = localizedLesson(params.mode, params.temps, locale)
        for (const example of translated.examples) {
          assert.ok(result.html.includes(`<blockquote lang="fr"`))
          assert.ok(result.html.includes(example.sentence))
          assert.ok(result.html.includes(example.context))
          assert.ok(result.html.includes(example.reason))
        }
        if (locale !== 'fr') for (const example of modeTensePedagogy(params.mode, params.temps).examples) {
          assert.ok(!result.html.includes(example.context), `${locale}/${path}: contexte français`)
          assert.ok(!result.html.includes(example.reason), `${locale}/${path}: explication française`)
        }
      }
    }
  }
})
