import type { ExerciseQuestion } from '../types/public-api'
import { buildRadicalReference } from '../../shared/utils/radical-reference'
import { hasVariableAuxiliary, prefersEtreWithoutComplement } from '../../shared/utils/variable-auxiliary'

export interface NonFiniteVerbSource {
  id: number
  infinitif: string
  participe_present: string
  participe_passe: string
  auxiliaire_infinitif?: string | null
  auxiliaire_participe_present: string | null
  present_nous?: string | null
}

export interface NonFiniteTenseSource {
  id: number
  name: string
  code?: ExerciseQuestion['tenseCode']
  mode_name: string
  mode_code?: ExerciseQuestion['modeCode']
  is_compound?: number
}

function normalized(value: string) {
  return value.trim().toLocaleLowerCase('fr-CH')
}

function upperFirst(value: string) {
  return value ? value.charAt(0).toLocaleUpperCase('fr-CH') + value.slice(1) : value
}

function variants(value: string) {
  return [...new Set(value.split('-').map(part => part.trim()).filter(part => part && part !== '-'))]
}

function hasPresentParticiple(verb: NonFiniteVerbSource) {
  return variants(verb.participe_present).length > 0
}

export function formatNonFiniteQuestion(
  verb: NonFiniteVerbSource,
  tense: NonFiniteTenseSource,
): ExerciseQuestion | null {
  const mode = normalized(tense.mode_name)
  const tenseName = normalized(tense.name)
  const infinitive = upperFirst(verb.infinitif)
  let label: string
  let answers: string[]

  if (mode === 'participe' && tenseName === 'présent') {
    label = 'Le participe présent'
    answers = variants(verb.participe_present).map(upperFirst)
  } else if (mode === 'participe' && tenseName === 'passé') {
    label = 'Le participe passé'
    answers = variants(verb.participe_passe).map(upperFirst)
  } else if (mode === 'gérondif' && tenseName === 'présent' && hasPresentParticiple(verb)) {
    label = 'Le gérondif présent'
    answers = variants(verb.participe_present).map(form => `En ${form}`)
  } else if (mode === 'gérondif' && tenseName === 'passé'
      && hasPresentParticiple(verb) && verb.auxiliaire_participe_present) {
    label = 'Le gérondif passé'
    answers = variants(verb.participe_passe)
      .map(form => `En ${verb.auxiliaire_participe_present} ${form}`)
  } else if (mode === 'infinitif' && tenseName === 'présent') {
    label = 'L’infinitif présent'
    answers = [upperFirst(verb.infinitif)]
  } else if (mode === 'infinitif' && tenseName === 'passé' && verb.auxiliaire_infinitif) {
    label = 'L’infinitif passé'
    const auxiliary = /^s[’']|^se\s/u.test(normalized(verb.infinitif))
      ? "s’être"
      : normalized(verb.auxiliaire_infinitif)
    answers = variants(verb.participe_passe).map(form => upperFirst(`${auxiliary} ${form}`))
  } else {
    return null
  }
  if (answers.length === 0) return null

  const variableAuxiliary = hasVariableAuxiliary(verb.infinitif)
    && tenseName === 'passé' && ['infinitif', 'gérondif'].includes(mode)
  if (variableAuxiliary) {
    answers = variants(verb.participe_passe).flatMap(participle => [
      upperFirst(`${mode === 'gérondif' ? 'en ayant' : 'avoir'} ${participle}`),
      ...['', 'e', 's', 'es'].map(ending => upperFirst(`${mode === 'gérondif' ? 'en étant' : 'être'} ${participle}${ending}`)),
    ])
  }

  const preferredAuxiliary = variableAuxiliary && prefersEtreWithoutComplement(verb.infinitif) ? 'être' as const : undefined
  if (preferredAuxiliary) answers = [...answers.filter(answer => /^(?:Être|En étant) /u.test(answer)), ...answers.filter(answer => !/^(?:Être|En étant) /u.test(answer))]

  const radicalReference = buildRadicalReference({
    infinitive: verb.infinitif,
    mode: tense.mode_name,
    tense: tense.name,
    personId: null,
    conjugation: answers[0]!,
    isCompound: Boolean(tense.is_compound) && !(mode === 'participe' && tenseName === 'passé'),
  }, verb.present_nous ? [{ mode: 'indicatif', tense: 'présent', personId: 7, pronoun: 'nous', form: verb.present_nous }] : [])

  return {
    id: `n-${verb.id}-${tense.id}`,
    verbeId: Number(verb.id),
    tenseId: Number(tense.id),
    personId: null,
    titre: infinitive,
    consigne: `${label} de ${infinitive}`,
    reponses: answers,
    reponsesPourCorrige: preferredAuxiliary ? answers.filter(answer => /^(?:Être|En étant) /u.test(answer)) : answers,
    ...(preferredAuxiliary ? { preferredAuxiliary } : {}),
    infinitif: verb.infinitif,
    temps: tense.name,
    mode: tense.mode_name,
    ...(tense.code ? { tenseCode: tense.code } : {}),
    ...(tense.mode_code ? { modeCode: tense.mode_code } : {}),
    isCompound: Boolean(tense.is_compound) && !(mode === 'participe' && tenseName === 'passé'),
    ...(variableAuxiliary ? { auxiliaryChoices: ['avoir', 'être'] as const } : {}),
    conjugaison1: answers[0]!,
    conjugaison2: answers[1] || '',
    conjugaison3: answers[2] || '',
    ...(radicalReference ? { radicalReference } : {}),
  }
}
