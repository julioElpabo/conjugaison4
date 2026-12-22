import { AUXILIARY_SIMPLE_TENSES, compoundSimpleTense } from './compound-auxiliaries'

interface ExampleVerb { infinitif: string, groupeConjugaison?: 1 | 2 | 3 | null, auxiliaire?: string | null, typePronominal?: string | null }

const normalize = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('fr').trim()
const pronouns = ['je', 'tu', 'il', 'nous', 'vous', 'ils']
const models = {
  chanter: { present: ['chante', 'chantes', 'chante', 'chantons', 'chantez', 'chantent'], future: 'chanter', imperfect: 'chant', group: 1 },
  parler: { present: ['parle', 'parles', 'parle', 'parlons', 'parlez', 'parlent'], future: 'parler', imperfect: 'parl', group: 1 },
  jeter: { present: ['jette', 'jettes', 'jette', 'jetons', 'jetez', 'jettent'], future: 'jetter', imperfect: 'jet', group: 1 },
  appeler: { present: ['appelle', 'appelles', 'appelle', 'appelons', 'appelez', 'appellent'], future: 'appeller', imperfect: 'appel', group: 1 },
  grandir: { present: ['grandis', 'grandis', 'grandit', 'grandissons', 'grandissez', 'grandissent'], future: 'grandir', imperfect: 'grandiss', group: 2 },
  finir: { present: ['finis', 'finis', 'finit', 'finissons', 'finissez', 'finissent'], future: 'finir', imperfect: 'finiss', group: 2 },
  prendre: { present: ['prends', 'prends', 'prend', 'prenons', 'prenez', 'prennent'], future: 'prendr', imperfect: 'pren', group: 3 },
  apprendre: { present: ['apprends', 'apprends', 'apprend', 'apprenons', 'apprenez', 'apprennent'], future: 'apprendr', imperfect: 'appren', group: 3 },
  tenir: { present: ['tiens', 'tiens', 'tient', 'tenons', 'tenez', 'tiennent'], future: 'tiendr', imperfect: 'ten', group: 3 },
  venir: { present: ['viens', 'viens', 'vient', 'venons', 'venez', 'viennent'], future: 'viendr', imperfect: 'ven', group: 3 },
} as const

/** Un autre verbe sert de modèle : la réponse demandée n’est jamais donnée. */
export function condensedConjugationExample(mode: string, tense: string, verb: ExampleVerb, requestedSubject?: string, pastSimpleReference = '') {
  const infinitive = normalize(verb.infinitif)
  let model: keyof typeof models = verb.groupeConjugaison === 2 ? (infinitive === 'grandir' ? 'finir' : 'grandir')
    : verb.groupeConjugaison === 3 ? (infinitive === 'prendre' ? 'apprendre' : 'prendre')
      : infinitive === 'chanter' ? 'parler' : 'chanter'
  if (['appeler', 'rappeler'].includes(infinitive)) model = 'jeter'
  if (['jeter', 'rejeter'].includes(infinitive)) model = 'appeler'
  if (infinitive.endsWith('venir')) model = 'tenir'
  if (infinitive.endsWith('tenir')) model = 'venir'
  const subject = requestedSubject?.trim() || 'nous'
  const subjectKey = ({ elle: 'il', iel: 'il', on: 'il', elles: 'ils', iels: 'ils' } as Record<string, string>)[subject] || subject
  const index = pronouns.indexOf(subjectKey)
  if (index < 0) return null
  const source = models[model]
  const key = `${normalize(mode)}:${normalize(tense)}`
  let form = ''
  let example = ''
  const phrase = (value: string) => `${subject === 'je' && /^[aeiouyéèê]/u.test(value) ? 'j’' : `${subject} `}${value}`
  if (key === 'subjonctif:present') {
    const pluralReference = index === 3 || index === 4
    const stem = pluralReference ? source.present[3].slice(0, -3) : source.present[5].slice(0, -3)
    const ending = ['e', 'es', 'e', 'ions', 'iez', 'ent'][index]!
    const referenceSubject = pluralReference ? 'nous' : 'ils'
    const referenceForm = pluralReference ? source.present[3] : source.present[5]
    const start = /^[aeiouy]/u.test(subject) ? 'qu’' : 'que '
    return { infinitive: model, group: source.group,
      example: `${referenceSubject} ${referenceForm} → ${stem}- + -${ending} = ${start}${phrase(`${stem}${ending}`)}` }
  }
  if (key === 'indicatif:passe simple' || key === 'subjonctif:imparfait') {
    const series = /int$/u.test(pastSimpleReference) || /(?:venir|tenir)$/u.test(infinitive) ? 'in'
      : /ut$/u.test(pastSimpleReference) ? 'u'
        : /a$/u.test(pastSimpleReference) || verb.groupeConjugaison === 1 || infinitive === 'aller' ? 'a' : 'i'
    const endings = {
      a: ['ai', 'as', 'a', 'âmes', 'âtes', 'èrent'],
      i: ['is', 'is', 'it', 'îmes', 'îtes', 'irent'],
      u: ['us', 'us', 'ut', 'ûmes', 'ûtes', 'urent'],
      in: ['ins', 'ins', 'int', 'înmes', 'întes', 'inrent'],
    }[series]
    const [name, stem] = series === 'a' ? (infinitive === 'chanter' ? ['parler', 'parl'] : ['chanter', 'chant'])
      : series === 'u' ? (infinitive === 'courir' ? ['boire', 'b'] : ['courir', 'cour'])
        : series === 'in' ? (infinitive.endsWith('tenir') ? ['venir', 'v'] : ['tenir', 't'])
          : infinitive === 'finir' ? ['grandir', 'grand'] : ['finir', 'fin']
    const subjunctive = key === 'subjonctif:imparfait'
    const ending = (subjunctive ? {
      a: ['asse', 'asses', 'ât', 'assions', 'assiez', 'assent'],
      i: ['isse', 'isses', 'ît', 'issions', 'issiez', 'issent'],
      u: ['usse', 'usses', 'ût', 'ussions', 'ussiez', 'ussent'],
      in: ['insse', 'insses', 'înt', 'inssions', 'inssiez', 'inssent'],
    }[series] : endings)[index]!
    const start = subjunctive ? /^[aeiouy]/u.test(subject) ? 'qu’' : 'que ' : ''
    return { infinitive: name!, group: series === 'a' ? 1 : series === 'i' ? 2 : 3,
      example: `il ${stem}${endings[2]} → ${stem}- + -${ending} = ${start}${phrase(`${stem}${ending}`)}` }
  }
  const simple = compoundSimpleTense(mode, tense)
  if (simple && !['participe', 'gerondif', 'infinitif'].includes(normalize(mode))) {
    const pronominal = /^(?:se\s|s['’])/u.test(infinitive) || Boolean(verb.typePronominal && verb.typePronominal !== 'aucun')
    if (pronominal && normalize(mode) === 'imperatif') return null
    const auxiliary = pronominal || normalize(verb.auxiliaire || '') === 'etre' ? 'être' : 'avoir'
    const table = AUXILIARY_SIMPLE_TENSES.find(item => item.mode === simple.mode && item.tense === simple.tense)
    const auxiliaryIndex = normalize(mode) === 'imperatif' ? ['tu', 'nous', 'vous'].indexOf(subjectKey) : index
    const auxiliaryForm = table?.forms[auxiliary][auxiliaryIndex]
    if (!auxiliaryForm) return null
    const name = pronominal ? (infinitive === 'se laver' ? 'se lever' : 'se laver')
      : auxiliary === 'être' ? (infinitive === 'arriver' ? 'partir' : 'arriver')
        : infinitive === 'chanter' ? 'parler' : 'chanter'
    let participle = name === 'partir' ? 'parti' : name === 'arriver' ? 'arrivé' : name === 'parler' ? 'parlé'
      : name === 'se laver' ? 'lavé' : name === 'se lever' ? 'levé' : 'chanté'
    if (auxiliary === 'être') participle += /^(?:elle|elles)$/u.test(subject) ? 'e' : ''
    if (auxiliary === 'être' && ['nous', 'vous', 'ils'].includes(subjectKey)) participle += 's'
    const reflexive = ['me', 'te', 'se', 'nous', 'vous', 'se'][index]!
    const reflexiveForm = /^[aeiouyéèê]/u.test(auxiliaryForm) && ['me', 'te', 'se'].includes(reflexive)
      ? `${reflexive[0]}’${auxiliaryForm}` : `${reflexive} ${auxiliaryForm}`
    const start = pronominal ? reflexiveForm : auxiliaryForm
    const result = normalize(mode) === 'imperatif'
      ? `${auxiliaryForm}${pronominal ? `-${subjectKey === 'tu' ? 'toi' : subjectKey}` : ''} ${participle} !`
      : `${normalize(mode) === 'subjonctif' ? (/^[aeiouy]/u.test(subject) ? 'qu’' : 'que ') : ''}${phrase(`${start} ${participle}`)}`
    const exampleStart = normalize(mode) === 'imperatif' ? auxiliaryForm
      : `${normalize(mode) === 'subjonctif' ? (/^[aeiouy]/u.test(subject) ? 'qu’' : 'que ') : ''}${phrase(start)}`
    return { infinitive: name, group: name === 'partir' ? 3 : 1, example: `${exampleStart} + ${participle} = ${result}` }
  }
  if (key === 'indicatif:present') {
    form = source.present[index]!
    example = `${subject === 'je' && /^[aeiou]/u.test(form) ? "j’" : `${subject} `}${form}`
    if (index === 3 || index === 4) {
      const stem = source.present[3].slice(0, -3)
      const ending = index === 3 ? 'ons' : 'ez'
      example = `nous ${source.present[3]} → ${stem}- + -${ending} = ${phrase(form)}`
    }
  } else if (key === 'indicatif:futur' || key === 'conditionnel:present') {
    const ending = (key === 'indicatif:futur' ? ['ai', 'as', 'a', 'ons', 'ez', 'ont'] : ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'])[index]!
    example = `${source.future}- + -${ending} = ${subject} ${source.future}${ending}`
    if (subject === 'je' && /^[aeiou]/u.test(source.future)) example = example.replace('= je ', '= j’')
  } else if (key === 'indicatif:imparfait') {
    const ending = ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'][index]!
    const prefix = subject === 'je' && /^[aeiou]/u.test(source.imperfect) ? 'j’' : `${subject} `
    example = `nous ${source.present[3]} → ${source.imperfect}- + -${ending} = ${prefix}${source.imperfect}${ending}`
  } else return null
  return { infinitive: model, example, group: source.group }
}
