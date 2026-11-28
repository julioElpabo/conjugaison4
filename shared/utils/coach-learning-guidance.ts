import type { AppLocale } from '../i18n/locales'
import { withDutchVariants } from '../i18n/dutch-variants'
import { isUiMessage, translateUiMessage, type UiMessage } from '../i18n/ui-messages'
import type { CoachHelpBlock } from '../types/coach'
import type { ConjugationTense, ExerciseQuestion, Verb } from '../types/conjugation'
import { compoundSimpleTense } from './compound-auxiliaries'
import { condensedConjugationExample } from './condensed-conjugation-example'
import { conjugationRequiresSubjectPronoun } from './answer'
import { inferCompoundAuxiliary } from './conjugation-help'
import { hasMultipleAuxiliaryModels } from './variable-auxiliary'

const copy = withDutchVariants({
  fr: {
    title: 'Une étape à la fois', subject: 'Repère la personne :', compound: 'Cette forme a deux parties.',
    auxiliary: 'Conjugue {verb} au temps {tense}, avec {subject}.', participle: 'Ajoute le participe passé de {verb}.',
    reference: 'Pars de la forme repère :', remove: 'Enlève {ending}.', add: 'Ajoute la terminaison de {subject}.',
    irregular: 'Cette forme est à apprendre par cœur. Consulte le verbe pour la retrouver.',
    practice: 'Observe cet exemple avec un autre verbe, puis essaie avec le verbe demandé.',
    example: 'Exemple avec un autre verbe', nonfinite: 'Écris seulement la forme demandée, sans pronom sujet.',
    passive: 'Conjugue être au temps demandé. Ajoute le participe passé. Accorde-le avec le sujet.',
    agreement: 'Avec être, le participe passé s’accorde avec le sujet.',
    before: 'Avec avoir, accorde le participe passé avec le complément placé avant : {complement}.',
    pronominal: 'Avec un verbe en se, vérifie le rôle de se avant de faire l’accord.',
    after: 'Avec avoir, le participe passé ne s’accorde pas avec le sujet.',
    identification: 'Reconnaître le mode et le temps', times: 'Trouver le temps',
    method: 'Cherche d’abord le mode. Observe ensuite les terminaisons et les petits verbes avoir ou être.',
    comparison: 'Compare ces formes', simple: 'Un verbe conjugué', composed: 'Avoir ou être + participe passé',
    warning: 'Une terminaison seule ne suffit pas toujours. Compare aussi le début du verbe.',
  },
  en: {
    title: 'One step at a time', subject: 'Find the person:', compound: 'This form has two parts.',
    auxiliary: 'Conjugate {verb} in {tense}, with {subject}.', participle: 'Add the past participle of {verb}.',
    reference: 'Start with the reference form:', remove: 'Remove {ending}.', add: 'Add the ending for {subject}.',
    irregular: 'Learn this form by heart. Look up the verb to find it.', practice: 'Look at this example with another verb, then try the requested verb.',
    example: 'Example with another verb', nonfinite: 'Write only the requested form, without a subject pronoun.',
    passive: 'Conjugate être in the requested tense. Add the past participle. Make it agree with the subject.',
    agreement: 'With être, the past participle agrees with the subject.', before: 'With avoir, make the past participle agree with the object placed before it: {complement}.',
    pronominal: 'With a verb using se, check the role of se before making an agreement.', after: 'With avoir, the past participle does not agree with the subject.',
    identification: 'Recognise the mood and tense', times: 'Find the tense', method: 'Find the mood first. Then look at the endings and the small verbs avoir or être.',
    comparison: 'Compare these forms', simple: 'One conjugated verb', composed: 'Avoir or être + past participle', warning: 'An ending alone is not always enough. Compare the start of the verb too.',
  },
  de: {
    title: 'Ein Schritt nach dem anderen', subject: 'Bestimme die Person:', compound: 'Diese Form besteht aus zwei Teilen.',
    auxiliary: 'Konjugiere {verb} in {tense} mit {subject}.', participle: 'Füge das Partizip von {verb} hinzu.',
    reference: 'Beginne mit der Referenzform:', remove: 'Entferne {ending}.', add: 'Füge die Endung für {subject} hinzu.',
    irregular: 'Lerne diese Form auswendig. Schlage das Verb nach.', practice: 'Betrachte dieses Beispiel mit einem anderen Verb. Versuche es dann mit dem verlangten Verb.',
    example: 'Beispiel mit einem anderen Verb', nonfinite: 'Schreibe nur die verlangte Form, ohne Subjektpronomen.',
    passive: 'Konjugiere être in der verlangten Zeit. Füge das Partizip hinzu und gleiche es an das Subjekt an.',
    agreement: 'Mit être wird das Partizip an das Subjekt angeglichen.', before: 'Mit avoir wird das Partizip an das vorangestellte direkte Objekt angeglichen: {complement}.',
    pronominal: 'Prüfe bei einem Verb mit se zuerst die Funktion von se.', after: 'Mit avoir wird das Partizip nicht an das Subjekt angeglichen.',
    identification: 'Modus und Zeitform erkennen', times: 'Die Zeitform finden', method: 'Bestimme zuerst den Modus. Beachte dann die Endungen und die kleinen Verben avoir oder être.',
    comparison: 'Vergleiche diese Formen', simple: 'Ein konjugiertes Verb', composed: 'Avoir oder être + Partizip', warning: 'Eine Endung allein reicht nicht immer. Vergleiche auch den Verbanfang.',
  },
  it: {
    title: 'Un passo alla volta', subject: 'Trova la persona:', compound: 'Questa forma ha due parti.',
    auxiliary: 'Coniuga {verb} al tempo {tense}, con {subject}.', participle: 'Aggiungi il participio passato di {verb}.',
    reference: 'Parti dalla forma di riferimento:', remove: 'Togli {ending}.', add: 'Aggiungi la desinenza di {subject}.',
    irregular: 'Impara questa forma a memoria. Consulta il verbo per ritrovarla.', practice: 'Osserva questo esempio con un altro verbo, poi prova con il verbo richiesto.',
    example: 'Esempio con un altro verbo', nonfinite: 'Scrivi solo la forma richiesta, senza pronome soggetto.',
    passive: 'Coniuga être al tempo richiesto. Aggiungi il participio passato e concordalo con il soggetto.',
    agreement: 'Con être, il participio passato concorda con il soggetto.', before: 'Con avoir, concorda il participio passato con il complemento oggetto che lo precede: {complement}.',
    pronominal: 'Con un verbo in se, verifica il ruolo di se prima della concordanza.', after: 'Con avoir, il participio passato non concorda con il soggetto.',
    identification: 'Riconoscere modo e tempo', times: 'Trovare il tempo', method: 'Trova prima il modo. Poi osserva le desinenze e i piccoli verbi avoir o être.',
    comparison: 'Confronta queste forme', simple: 'Un verbo coniugato', composed: 'Avoir o être + participio passato', warning: 'Una desinenza da sola non basta sempre. Confronta anche l’inizio del verbo.',
  },
  es: {
    title: 'Un paso a la vez', subject: 'Busca la persona:', compound: 'Esta forma tiene dos partes.',
    auxiliary: 'Conjuga {verb} en {tense}, con {subject}.', participle: 'Añade el participio pasado de {verb}.',
    reference: 'Parte de la forma de referencia:', remove: 'Quita {ending}.', add: 'Añade la terminación de {subject}.',
    irregular: 'Aprende esta forma de memoria. Consulta el verbo para encontrarla.', practice: 'Observa este ejemplo con otro verbo y después prueba con el verbo pedido.',
    example: 'Ejemplo con otro verbo', nonfinite: 'Escribe solo la forma pedida, sin pronombre sujeto.',
    passive: 'Conjuga être en el tiempo pedido. Añade el participio pasado y hazlo concordar con el sujeto.',
    agreement: 'Con être, el participio pasado concuerda con el sujeto.', before: 'Con avoir, haz concordar el participio pasado con el objeto directo situado antes: {complement}.',
    pronominal: 'Con un verbo en se, comprueba la función de se antes de la concordancia.', after: 'Con avoir, el participio pasado no concuerda con el sujeto.',
    identification: 'Reconocer modo y tiempo', times: 'Encontrar el tiempo', method: 'Busca primero el modo. Después observa las terminaciones y los pequeños verbos avoir o être.',
    comparison: 'Compara estas formas', simple: 'Un verbo conjugado', composed: 'Avoir o être + participio pasado', warning: 'Una terminación sola no siempre basta. Compara también el principio del verbo.',
  },
  nl: {
    title: 'Eén stap tegelijk', subject: 'Zoek de persoon:', compound: 'Deze vorm bestaat uit twee delen.',
    auxiliary: 'Vervoeg {verb} in {tense}, met {subject}.', participle: 'Voeg het voltooid deelwoord van {verb} toe.',
    reference: 'Begin met de basisvorm:', remove: 'Haal {ending} weg.', add: 'Voeg de uitgang voor {subject} toe.',
    irregular: 'Leer deze vorm uit het hoofd. Zoek het werkwoord op.', practice: 'Bekijk dit voorbeeld met een ander werkwoord. Probeer dan het gevraagde werkwoord.',
    example: 'Voorbeeld met een ander werkwoord', nonfinite: 'Schrijf alleen de gevraagde vorm, zonder onderwerp.',
    passive: 'Vervoeg être in de gevraagde tijd. Voeg het voltooid deelwoord toe en pas het aan het onderwerp aan.',
    agreement: 'Met être komt het voltooid deelwoord overeen met het onderwerp.', before: 'Met avoir komt het voltooid deelwoord overeen met het voorafgaande lijdend voorwerp: {complement}.',
    pronominal: 'Controleer bij een werkwoord met se eerst de functie van se.', after: 'Met avoir komt het voltooid deelwoord niet overeen met het onderwerp.',
    identification: 'De wijs en de tijd herkennen', times: 'De tijd vinden', method: 'Zoek eerst de wijs. Bekijk daarna de uitgangen en de kleine werkwoorden avoir of être.',
    comparison: 'Vergelijk deze vormen', simple: 'Eén vervoegd werkwoord', composed: 'Avoir of être + voltooid deelwoord', warning: 'Eén uitgang is niet altijd voldoende. Vergelijk ook het begin van het werkwoord.',
  },
})
const escape = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;')
const norm = (value = '') => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('fr').trim()
const block = (id: number, title: string, content: string): CoachHelpBlock => ({ id, type: 'normal', title, content, explanationApproach: 'cif-falc', profileId: 'complete', isActive: true, sortOrder: id, children: [] })
const nonPersonalCopy = withDutchVariants({
  fr: ['Recopie la forme du dictionnaire indiquée dans la question.', 'Utilise avoir ou être à l’infinitif, puis le participe passé.', 'Pars de nous au présent. Enlève -ons et ajoute -ant. Avoir, être et savoir ont des formes particulières.', 'Retrouve le participe passé dans les formes apprises.', 'Place en devant le participe présent.', 'Place en devant ayant ou étant, puis ajoute le participe passé. Vérifie son accord.'],
  en: ['Copy the dictionary form shown in the question.', 'Use avoir or être in the infinitive, then the past participle.', 'Start with nous in the present. Remove -ons and add -ant. Avoir, être and savoir have special forms.', 'Find the past participle among the forms you have learnt.', 'Put en before the present participle.', 'Put en before ayant or étant, then add the past participle. Check its agreement.'],
  de: ['Schreibe die Wörterbuchform aus der Frage ab.', 'Verwende avoir oder être im Infinitiv und danach das Partizip.', 'Beginne mit nous im Präsens. Entferne -ons und füge -ant hinzu. Avoir, être und savoir haben besondere Formen.', 'Erinnere dich an das gelernte Partizip.', 'Setze en vor das Partizip Präsens.', 'Setze en vor ayant oder étant und füge das Partizip hinzu. Prüfe seine Angleichung.'],
  it: ['Ricopia la forma del dizionario indicata nella domanda.', 'Usa avoir o être all’infinito, poi il participio passato.', 'Parti da nous al presente. Togli -ons e aggiungi -ant. Avoir, être e savoir hanno forme particolari.', 'Ritrova il participio passato tra le forme imparate.', 'Metti en davanti al participio presente.', 'Metti en davanti ad ayant o étant, poi aggiungi il participio passato. Verifica la concordanza.'],
  es: ['Copia la forma del diccionario indicada en la pregunta.', 'Usa avoir o être en infinitivo, después el participio pasado.', 'Parte de nous en presente. Quita -ons y añade -ant. Avoir, être y savoir tienen formas especiales.', 'Busca el participio pasado entre las formas aprendidas.', 'Pon en delante del participio presente.', 'Pon en delante de ayant o étant y añade el participio pasado. Comprueba la concordancia.'],
  nl: ['Schrijf de woordenboekvorm uit de vraag over.', 'Gebruik avoir of être in de infinitief en daarna het voltooid deelwoord.', 'Begin met nous in de tegenwoordige tijd. Haal -ons weg en voeg -ant toe. Avoir, être en savoir hebben bijzondere vormen.', 'Zoek het voltooid deelwoord tussen de geleerde vormen.', 'Zet en voor het tegenwoordig deelwoord.', 'Zet en voor ayant of étant en voeg het voltooid deelwoord toe. Controleer de overeenkomst.'],
})
const variableAuxiliaryCopy = withDutchVariants({
  fr: 'Choisis avoir ou être selon le sens du verbe. Avec être, accorde avec le sujet. Avec avoir, cherche le complément direct placé avant.',
  en: 'Choose avoir or être according to the meaning. With être, agree with the subject. With avoir, look for a direct object before the verb.',
  de: 'Wähle avoir oder être je nach Bedeutung. Mit être erfolgt die Angleichung an das Subjekt. Mit avoir suche das vorangestellte direkte Objekt.',
  it: 'Scegli avoir o être secondo il significato. Con être concorda con il soggetto. Con avoir cerca il complemento oggetto che precede il verbo.',
  es: 'Elige avoir o être según el sentido. Con être concuerda con el sujeto. Con avoir busca el objeto directo anterior al verbo.',
  nl: 'Kies avoir of être volgens de betekenis. Met être pas je de vorm aan het onderwerp aan. Met avoir zoek je het voorafgaande lijdend voorwerp.',
})

export function identificationHelpTitle(locale: AppLocale) { return copy[locale].identification }

/** Complément du guide des modes, réservé aux questions qui demandent aussi le temps. */
export function identificationTenseHelpBlock(locale: AppLocale): CoachHelpBlock {
  const c = copy[locale]
  const rows = [
    ['indicatif · présent', 'il chante'], ['indicatif · imparfait', 'il chantait'],
    ['indicatif · futur', 'il chantera'], ['conditionnel · présent', 'il chanterait'],
    ['indicatif · passé simple', 'il chanta'], ['indicatif · passé composé', 'il a chanté'],
    ['indicatif · plus-que-parfait', 'il avait chanté'], ['indicatif · futur antérieur', 'il aura chanté'],
    ['indicatif · passé antérieur', 'il eut chanté'], ['subjonctif · présent', 'qu’il chante'],
    ['subjonctif · passé', 'qu’il ait chanté'], ['subjonctif · imparfait', 'qu’il chantât'],
    ['subjonctif · plus-que-parfait', 'qu’il eût chanté'], ['conditionnel · passé 1', 'il aurait chanté'],
    ['conditionnel · passé 2', 'il eût chanté'], ['impératif · présent', 'chante !'], ['impératif · passé', 'aie chanté !'],
  ]
  const labelText = (label: string) => label.split(' · ').map(word => isUiMessage(word) ? translateUiMessage(locale, word) : word).join(' · ')
  return block(-8250, c.times, `<p>${c.method}</p><p><strong>${c.comparison}</strong></p><table><tbody>${rows.map(([label, form]) => `<tr><th>${labelText(label!)}</th><td>${form}</td></tr>`).join('')}</tbody></table><p>${c.warning}</p>`)
}

/** Le choix d’un langage simple est indépendant du dévoilement de la solution. */
export function allophoneAdviceHelpBlocks(question: ExerciseQuestion, verb: Verb | undefined, tense: ConjugationTense | undefined, locale: AppLocale): CoachHelpBlock[] {
  const c = copy[locale]
  const value = (text: string, values: Record<string, string>) => text.replace(/\{(\w+)\}/gu, (_, key: string) => `<strong>${escape(values[key] || '')}</strong>`)
  const mode = question.mode || tense?.mode?.name || ''
  const time = question.temps || tense?.name || ''
  const infinitive = question.infinitif || verb?.infinitif || ''
  const subject = question.pronom || question.saisiePrefixe || ''
  const nonfinite = ['participe', 'infinitif', 'gerondif'].includes(norm(mode))
  const simple = compoundSimpleTense(mode, time)
  const steps: string[] = []
  if (conjugationRequiresSubjectPronoun(question)) steps.push(`${c.subject} <strong>${escape(subject)}</strong>`)
  if (question.voice === 'passive') steps.push(c.passive)
  else if (simple && !nonfinite) {
    const auxiliary = inferCompoundAuxiliary(question, verb)
    const variable = hasMultipleAuxiliaryModels(question)
    steps.push(c.compound)
    if (variable) steps.push(variableAuxiliaryCopy[locale])
    else steps.push(value(c.auxiliary, { verb: auxiliary, tense: simple.mode === 'indicatif' ? simple.tense : `${simple.tense} (${simple.mode})`, subject }))
    steps.push(value(c.participle, { verb: infinitive }))
    const pronominal = /^(?:se\s|s['’])/u.test(infinitive) || Boolean(verb?.typePronominal && verb.typePronominal !== 'aucun')
    if (!variable) steps.push(pronominal ? c.pronominal : auxiliary === 'être' ? c.agreement
      : question.agreementReminder?.kind === 'cod-before' || question.complementFunction === 'cod' && question.complementPosition === 'before'
        ? value(c.before, { complement: question.complement || question.agreementReminder?.complement || '' }) : c.after)
  } else if (nonfinite) {
    const index = norm(mode) === 'infinitif' ? 0 : norm(mode) === 'participe' ? 2 : 4
    steps.push(c.nonfinite, nonPersonalCopy[locale][index + (norm(time) === 'passe' ? 1 : 0)]!)
  }
  else {
    const reference = question.radicalReference
    const target = [question.conjugaison1, question.conjugaison2, question.conjugaison3].filter(Boolean).map(item => norm(item!))
    if (reference && reference.validated !== false && !target.includes(norm(reference.form))) {
      steps.push(`${c.reference} <strong>${escape(reference.referenceSubject || '')} ${escape(reference.form)}</strong>`)
      if (reference.removableEnding) steps.push(value(c.remove, { ending: `-${reference.removableEnding}` }))
      steps.push(value(c.add, { subject }))
    } else steps.push(c.irregular)
  }
  const example = verb && !nonfinite && question.voice !== 'passive'
    ? condensedConjugationExample(mode, time, verb, subject, question.radicalReference?.kind === 'past-simple-il' && question.radicalReference.validated !== false ? question.radicalReference.form : undefined) : null
  const nonPersonalExample = nonfinite && norm(mode) === 'participe' && norm(time) === 'passe'
    ? norm(infinitive) === 'chanter' ? 'parler → parlé' : 'chanter → chanté' : ''
  return [block(-8260, '', '{definitionHelp}'), block(-8261, c.title,
    `<ol>${steps.map(step => `<li>${step}</li>`).join('')}</ol>${example || nonPersonalExample ? `<p><strong>${c.example}</strong></p><p><code>${escape(example?.example || nonPersonalExample)}</code></p>` : ''}`)]
}

export function conjugationOpeningReminder(question: ExerciseQuestion): UiMessage | '' {
  if (norm(question.mode) === 'imperatif') return "À l'impératif, la personne est indiquée, mais n'écris pas le pronom."
  return conjugationRequiresSubjectPronoun(question) ? "N'oublie pas le pronom !" : ''
}
