import type { AppLocale } from '../locales'
import { withDutchVariants } from '../dutch-variants'
import type { ModeLandingSlug } from '../../data/mode-landing-pages'
import { modeTensePedagogy } from '../../data/mode-tense-pedagogy'
import { modeTenseEndings } from '../../data/mode-tense-endings'
import type { TenseExercisePage } from '../../data/tense-exercise-pages'
import de from './de'
import en from './en'
import it from './it'
import es from './es'
import nl from './nl'
import type { LessonTranslations } from './types'
import { exerciseTranslations } from './exercises'
import { translateEndingText } from './endings'
import { publicLearningCopy, withSiteBrand } from './copy'

export const lessonTranslations = withDutchVariants({ de, en, it, es, nl })

/** Only the published lesson fields; exercise feedback keeps its existing contract. */
export function localizedLesson(mode: ModeLandingSlug, tense: string, locale: AppLocale) {
  const original = modeTensePedagogy(mode, tense)
  if (!original) return undefined
  if (locale === 'fr') return { uses: original.uses, examples: original.examples }
  const translation = (lessonTranslations[locale] as LessonTranslations)[`${mode}:${tense}`]
  if (!translation) throw new Error(`Missing public lesson translation: ${locale}/${mode}/${tense}`)
  return {
    uses: [...translation.uses],
    examples: original.examples.map((example, index) => ({
      sentence: example.sentence,
      context: translation.contexts[index]!,
      reason: translation.reasons[index]!,
    })),
  }
}

export function localizedEndings(mode: ModeLandingSlug, tense: string, locale: AppLocale) {
  const original = modeTenseEndings(mode, tense)
  if (!original) return undefined
  return {
    intro: translateEndingText(original.intro, locale),
    groups: original.groups.map(group => ({
      ...group,
      label: translateEndingText(group.label, locale),
      endings: translateEndingText(group.endings, locale),
      ...(group.note ? { note: translateEndingText(group.note, locale) } : {}),
    })),
  }
}

export function localizedExercise(page: TenseExercisePage, locale: AppLocale): TenseExercisePage {
  const copy = publicLearningCopy(locale)
  const title = withSiteBrand(copy.exerciseHeading(page.label))
  if (locale === 'fr') return { ...page, title }
  const translation = exerciseTranslations[locale === 'nl-NL' ? 'nl' : locale][page.slug]
  if (!translation) throw new Error(`Missing public exercise translation: ${locale}/${page.slug}`)
  return {
    ...page,
    title,
    h1: copy.exerciseHeading(page.label),
    linkLabel: copy.exerciseHeading(page.label),
    description: copy.exerciseDescription(page.label),
    intro: translation[0],
    explanation: translation[1],
  }
}
