import type { ExerciseQuestion } from '../types/conjugation'
import type { AppLocale } from '../i18n/locales'
import { withDutchVariants } from '../i18n/dutch-variants'
import { conjugationRequiresSubjectPronoun } from './answer'

const copy = withDutchVariants({
  fr: {
    subject: 'Écris le pronom sujet et le verbe conjugué.',
    imperative: 'Écris le verbe sans pronom sujet. Garde les pronoms nécessaires, comme dans « lève-toi ».',
    nonpersonal: 'Écris seulement la forme demandée, sans pronom sujet.',
    other: 'Écris la forme verbale demandée.',
    complement: 'Le complément déjà affiché est facultatif dans ta réponse.',
  },
  en: {
    subject: 'Write the subject pronoun and the conjugated verb.',
    imperative: 'Write the verb without a subject pronoun. Keep necessary pronouns, as in “lève-toi”.',
    nonpersonal: 'Write only the requested form, without a subject pronoun.',
    other: 'Write the requested verb form.',
    complement: 'The object or phrase already shown is optional in your answer.',
  },
  de: {
    subject: 'Schreibe das Subjektpronomen und das konjugierte Verb.',
    imperative: 'Schreibe das Verb ohne Subjektpronomen. Behalte nötige Pronomen wie in „lève-toi“.',
    nonpersonal: 'Schreibe nur die verlangte Form, ohne Subjektpronomen.',
    other: 'Schreibe die verlangte Verbform.',
    complement: 'Die bereits angezeigte Ergänzung ist in deiner Antwort freiwillig.',
  },
  it: {
    subject: 'Scrivi il pronome soggetto e il verbo coniugato.',
    imperative: 'Scrivi il verbo senza pronome soggetto. Mantieni i pronomi necessari, come in « lève-toi ».',
    nonpersonal: 'Scrivi solo la forma richiesta, senza pronome soggetto.',
    other: 'Scrivi la forma verbale richiesta.',
    complement: 'Il complemento già mostrato è facoltativo nella tua risposta.',
  },
  es: {
    subject: 'Escribe el pronombre sujeto y el verbo conjugado.',
    imperative: 'Escribe el verbo sin pronombre sujeto. Conserva los pronombres necesarios, como en « lève-toi ».',
    nonpersonal: 'Escribe solo la forma pedida, sin pronombre sujeto.',
    other: 'Escribe la forma verbal pedida.',
    complement: 'El complemento ya mostrado es opcional en tu respuesta.',
  },
  nl: {
    subject: 'Schrijf het onderwerpelijk voornaamwoord en het vervoegde werkwoord.',
    imperative: 'Schrijf het werkwoord zonder onderwerp. Behoud noodzakelijke voornaamwoorden, zoals in “lève-toi”.',
    nonpersonal: 'Schrijf alleen de gevraagde vorm, zonder onderwerp.',
    other: 'Schrijf de gevraagde werkwoordsvorm.',
    complement: 'Het al getoonde zinsdeel is niet verplicht in je antwoord.',
  },
})

/** Consigne persistante près du champ, indépendante du profil d’aide et des redémarrages. */
export function conjugationInputGuidance(question: ExerciseQuestion, locale: AppLocale): string {
  const c = copy[locale]
  const mode = (question.mode || '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('fr').trim()
  const instruction = mode === 'imperatif' ? c.imperative
    : ['participe', 'infinitif', 'gerondif'].includes(mode) ? c.nonpersonal
      : conjugationRequiresSubjectPronoun(question) ? c.subject : c.other
  return `${instruction}${question.complement ? ` ${c.complement}` : ''}`
}
