import { f as condensedConjugationExample, w as withoutIndicativeMode, g as literaryIdentificationCoachHelpBlocks, v as visibleCoachHelpBlocks, h as areOnlyIndicativeTenses, c as coachHelpQuestionVariables, l as localizedCoachVerbDefinition, s as sanitizeCoachHtml, _ as __nuxt_component_0 } from './CoachHelpPanel-Cf5l2r2n.mjs';
import { defineComponent, computed, ref, shallowRef, watch, markRaw, reactive, useTemplateRef, unref, createVNode, resolveDynamicComponent, nextTick, useSSRContext } from 'vue';
import { ssrRenderTeleport, ssrRenderStyle, ssrRenderClass, ssrRenderAttr, ssrInterpolate, ssrRenderList, ssrRenderComponent, ssrIncludeBooleanAttr, ssrRenderVNode } from 'vue/server-renderer';
import { b8 as compoundSimpleTense, b3 as conjugationRequiresSubjectPronoun, b5 as hasMultipleAuxiliaryModels, w as withDutchVariants, bt as SUBJECT_PRONOUN_PLACEHOLDER, aa as questionExerciseKind, be as providedSubjunctiveInputPrefix, bd as conjugationAnswerPlaceholder, as as learnerErrorDetailText } from '../nitro/nitro.mjs';
import { c as conjugationInputGuidance, L as LearnerErrorFeedback, I as InfinitiveCoachHelp, S as ShareExerciseSummaryDialog, V as VerbConsultationModal } from '../_/conjugation-input-guidance.mjs';
import { faStop, faBullhorn, faSpinner, faVolume, faArrowUpFromBracket, faPrint } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { u as useLearnerProgress, A as AUDIO_READING_ENABLED } from './main-CsjvkeiV.mjs';
import { d as coachMediaRule, a as createVariedCoachReaction, e as coachMediaCooldownKey, b as createCoachDialogueState } from '../_/coach-dialogue.mjs';
import { y as isUiMessage, z as translateUiMessage, a as useLanguagePreferences } from './server.mjs';
import { i as inferCompoundAuxiliary, c as coachHelpProfile, d as buildTargetedConjugationHelp } from '../_/coach-help-audit.mjs';
import { w as withSentenceTerminalMark } from '../_/sentence-punctuation.mjs';
import { i as identificationFormParts } from '../_/identification-form.mjs';
import { i as isNearFutureTense } from '../_/near-future.mjs';
import { u as useSiteAnalytics } from './useSiteAnalytics-B3_coq30.mjs';
import { _ as _export_sfc } from './_plugin-vue_export-helper-1tPrXgE0.mjs';
import '../_/coach.mjs';
import '../_/coach-ui.mjs';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';
import 'web-push';
import 'mysql2/promise';
import 'node:fs/promises';
import 'node:url';
import '../_/infinitive-identification2.mjs';
import '../_/conjugation-display.mjs';
import '../_/learner-question-snapshot.mjs';
import '../_/radical-reference.mjs';
import './useLearnerAuth-tqISusbB.mjs';
import '../routes/renderer.mjs';
import 'vue-bundle-renderer/runtime';
import 'unhead/server';
import 'devalue';
import 'unhead/plugins';
import 'unhead/utils';
import 'vue-router';
import '../_/impersonal-verbs.mjs';
import '../_/analytics-consent.mjs';

const CHAT_BUBBLE_DELAY_MS = 1e3;
const CHAT_INCORRECT_DELAY_MS = 3e3;
const INCORRECT_REACTION_EVENTS = /* @__PURE__ */ new Set(["incorrect", "cod-before", "cod-after", "coi", "encouragement"]);
function chatReactionAllowsMedia(eventType, cooledDown, hasIncorrectMedia) {
  if (!cooledDown || eventType === "encouragement") return false;
  return !INCORRECT_REACTION_EVENTS.has(eventType) || hasIncorrectMedia;
}
function chatMessageHasVisibleContent(message) {
  var _a, _b, _c;
  return Boolean(
    ((_a = message.text) == null ? void 0 : _a.trim()) || message.media || message.answerComparison || message.literaryCitation || message.identificationForm || ((_b = message.spokenAnswer) == null ? void 0 : _b.trim()) || ((_c = message.errorDetails) == null ? void 0 : _c.length)
  );
}
function coachReactionText(text, requiredText = "", fallbackText = "", valueAlreadyCovered = "") {
  const primaryText = text.trim() || fallbackText.trim();
  const visiblePrimaryText = primaryText.replace(/<[^>]*>/gu, " ").replace(/\s+/gu, " ").trim();
  const effectiveRequiredText = valueAlreadyCovered.trim() && visiblePrimaryText.includes(valueAlreadyCovered.trim()) ? "" : requiredText.trim();
  return [primaryText, effectiveRequiredText].filter(Boolean).join(" ");
}

function coachHelpProgressionNotice(locale, revealed) {
  const notices = {
    fr: ["Essaie d\u2019abord : la r\xE9ponse sera disponible dans cette aide apr\xE8s une erreur.", "La r\xE9ponse est maintenant disponible dans cette aide."],
    en: ["Try first: the answer will be available in this help after an incorrect attempt.", "The answer is now available in this help."],
    de: ["Versuche es zuerst: Nach einer falschen Antwort wird die L\xF6sung in dieser Hilfe angezeigt.", "Die L\xF6sung ist jetzt in dieser Hilfe verf\xFCgbar."],
    it: ["Prova prima: la risposta sar\xE0 disponibile in questo aiuto dopo un errore.", "La risposta \xE8 ora disponibile in questo aiuto."],
    es: ["Int\xE9ntalo primero: la respuesta estar\xE1 disponible en esta ayuda despu\xE9s de un error.", "La respuesta ya est\xE1 disponible en esta ayuda."],
    nl: ["Probeer het eerst: na een fout antwoord verschijnt de oplossing in deze hulp.", "De oplossing is nu beschikbaar in deze hulp."]
  };
  return notices[locale === "nl-NL" ? "nl" : locale][revealed ? 1 : 0];
}

const copy = withDutchVariants({
  fr: {
    title: "Une \xE9tape \xE0 la fois",
    subject: "Rep\xE8re la personne :",
    compound: "Cette forme a deux parties.",
    auxiliary: "Conjugue {verb} au temps {tense}, avec {subject}.",
    participle: "Ajoute le participe pass\xE9 de {verb}.",
    reference: "Pars de la forme rep\xE8re :",
    remove: "Enl\xE8ve {ending}.",
    add: "Ajoute la terminaison de {subject}.",
    irregular: "Cette forme est \xE0 apprendre par c\u0153ur. Consulte le verbe pour la retrouver.",
    practice: "Observe cet exemple avec un autre verbe, puis essaie avec le verbe demand\xE9.",
    example: "Exemple avec un autre verbe",
    nonfinite: "\xC9cris seulement la forme demand\xE9e, sans pronom sujet.",
    passive: "Conjugue \xEAtre au temps demand\xE9. Ajoute le participe pass\xE9. Accorde-le avec le sujet.",
    agreement: "Avec \xEAtre, le participe pass\xE9 s\u2019accorde avec le sujet.",
    before: "Avec avoir, accorde le participe pass\xE9 avec le compl\xE9ment plac\xE9 avant : {complement}.",
    pronominal: "Avec un verbe en se, v\xE9rifie le r\xF4le de se avant de faire l\u2019accord.",
    after: "Avec avoir, le participe pass\xE9 ne s\u2019accorde pas avec le sujet.",
    identification: "Reconna\xEEtre le mode et le temps",
    times: "Trouver le temps",
    method: "Cherche d\u2019abord le mode. Observe ensuite les terminaisons et les petits verbes avoir ou \xEAtre.",
    comparison: "Compare ces formes",
    simple: "Un verbe conjugu\xE9",
    composed: "Avoir ou \xEAtre + participe pass\xE9",
    warning: "Une terminaison seule ne suffit pas toujours. Compare aussi le d\xE9but du verbe."
  },
  en: {
    title: "One step at a time",
    subject: "Find the person:",
    compound: "This form has two parts.",
    auxiliary: "Conjugate {verb} in {tense}, with {subject}.",
    participle: "Add the past participle of {verb}.",
    reference: "Start with the reference form:",
    remove: "Remove {ending}.",
    add: "Add the ending for {subject}.",
    irregular: "Learn this form by heart. Look up the verb to find it.",
    practice: "Look at this example with another verb, then try the requested verb.",
    example: "Example with another verb",
    nonfinite: "Write only the requested form, without a subject pronoun.",
    passive: "Conjugate \xEAtre in the requested tense. Add the past participle. Make it agree with the subject.",
    agreement: "With \xEAtre, the past participle agrees with the subject.",
    before: "With avoir, make the past participle agree with the object placed before it: {complement}.",
    pronominal: "With a verb using se, check the role of se before making an agreement.",
    after: "With avoir, the past participle does not agree with the subject.",
    identification: "Recognise the mood and tense",
    times: "Find the tense",
    method: "Find the mood first. Then look at the endings and the small verbs avoir or \xEAtre.",
    comparison: "Compare these forms",
    simple: "One conjugated verb",
    composed: "Avoir or \xEAtre + past participle",
    warning: "An ending alone is not always enough. Compare the start of the verb too."
  },
  de: {
    title: "Ein Schritt nach dem anderen",
    subject: "Bestimme die Person:",
    compound: "Diese Form besteht aus zwei Teilen.",
    auxiliary: "Konjugiere {verb} in {tense} mit {subject}.",
    participle: "F\xFCge das Partizip von {verb} hinzu.",
    reference: "Beginne mit der Referenzform:",
    remove: "Entferne {ending}.",
    add: "F\xFCge die Endung f\xFCr {subject} hinzu.",
    irregular: "Lerne diese Form auswendig. Schlage das Verb nach.",
    practice: "Betrachte dieses Beispiel mit einem anderen Verb. Versuche es dann mit dem verlangten Verb.",
    example: "Beispiel mit einem anderen Verb",
    nonfinite: "Schreibe nur die verlangte Form, ohne Subjektpronomen.",
    passive: "Konjugiere \xEAtre in der verlangten Zeit. F\xFCge das Partizip hinzu und gleiche es an das Subjekt an.",
    agreement: "Mit \xEAtre wird das Partizip an das Subjekt angeglichen.",
    before: "Mit avoir wird das Partizip an das vorangestellte direkte Objekt angeglichen: {complement}.",
    pronominal: "Pr\xFCfe bei einem Verb mit se zuerst die Funktion von se.",
    after: "Mit avoir wird das Partizip nicht an das Subjekt angeglichen.",
    identification: "Modus und Zeitform erkennen",
    times: "Die Zeitform finden",
    method: "Bestimme zuerst den Modus. Beachte dann die Endungen und die kleinen Verben avoir oder \xEAtre.",
    comparison: "Vergleiche diese Formen",
    simple: "Ein konjugiertes Verb",
    composed: "Avoir oder \xEAtre + Partizip",
    warning: "Eine Endung allein reicht nicht immer. Vergleiche auch den Verbanfang."
  },
  it: {
    title: "Un passo alla volta",
    subject: "Trova la persona:",
    compound: "Questa forma ha due parti.",
    auxiliary: "Coniuga {verb} al tempo {tense}, con {subject}.",
    participle: "Aggiungi il participio passato di {verb}.",
    reference: "Parti dalla forma di riferimento:",
    remove: "Togli {ending}.",
    add: "Aggiungi la desinenza di {subject}.",
    irregular: "Impara questa forma a memoria. Consulta il verbo per ritrovarla.",
    practice: "Osserva questo esempio con un altro verbo, poi prova con il verbo richiesto.",
    example: "Esempio con un altro verbo",
    nonfinite: "Scrivi solo la forma richiesta, senza pronome soggetto.",
    passive: "Coniuga \xEAtre al tempo richiesto. Aggiungi il participio passato e concordalo con il soggetto.",
    agreement: "Con \xEAtre, il participio passato concorda con il soggetto.",
    before: "Con avoir, concorda il participio passato con il complemento oggetto che lo precede: {complement}.",
    pronominal: "Con un verbo in se, verifica il ruolo di se prima della concordanza.",
    after: "Con avoir, il participio passato non concorda con il soggetto.",
    identification: "Riconoscere modo e tempo",
    times: "Trovare il tempo",
    method: "Trova prima il modo. Poi osserva le desinenze e i piccoli verbi avoir o \xEAtre.",
    comparison: "Confronta queste forme",
    simple: "Un verbo coniugato",
    composed: "Avoir o \xEAtre + participio passato",
    warning: "Una desinenza da sola non basta sempre. Confronta anche l\u2019inizio del verbo."
  },
  es: {
    title: "Un paso a la vez",
    subject: "Busca la persona:",
    compound: "Esta forma tiene dos partes.",
    auxiliary: "Conjuga {verb} en {tense}, con {subject}.",
    participle: "A\xF1ade el participio pasado de {verb}.",
    reference: "Parte de la forma de referencia:",
    remove: "Quita {ending}.",
    add: "A\xF1ade la terminaci\xF3n de {subject}.",
    irregular: "Aprende esta forma de memoria. Consulta el verbo para encontrarla.",
    practice: "Observa este ejemplo con otro verbo y despu\xE9s prueba con el verbo pedido.",
    example: "Ejemplo con otro verbo",
    nonfinite: "Escribe solo la forma pedida, sin pronombre sujeto.",
    passive: "Conjuga \xEAtre en el tiempo pedido. A\xF1ade el participio pasado y hazlo concordar con el sujeto.",
    agreement: "Con \xEAtre, el participio pasado concuerda con el sujeto.",
    before: "Con avoir, haz concordar el participio pasado con el objeto directo situado antes: {complement}.",
    pronominal: "Con un verbo en se, comprueba la funci\xF3n de se antes de la concordancia.",
    after: "Con avoir, el participio pasado no concuerda con el sujeto.",
    identification: "Reconocer modo y tiempo",
    times: "Encontrar el tiempo",
    method: "Busca primero el modo. Despu\xE9s observa las terminaciones y los peque\xF1os verbos avoir o \xEAtre.",
    comparison: "Compara estas formas",
    simple: "Un verbo conjugado",
    composed: "Avoir o \xEAtre + participio pasado",
    warning: "Una terminaci\xF3n sola no siempre basta. Compara tambi\xE9n el principio del verbo."
  },
  nl: {
    title: "E\xE9n stap tegelijk",
    subject: "Zoek de persoon:",
    compound: "Deze vorm bestaat uit twee delen.",
    auxiliary: "Vervoeg {verb} in {tense}, met {subject}.",
    participle: "Voeg het voltooid deelwoord van {verb} toe.",
    reference: "Begin met de basisvorm:",
    remove: "Haal {ending} weg.",
    add: "Voeg de uitgang voor {subject} toe.",
    irregular: "Leer deze vorm uit het hoofd. Zoek het werkwoord op.",
    practice: "Bekijk dit voorbeeld met een ander werkwoord. Probeer dan het gevraagde werkwoord.",
    example: "Voorbeeld met een ander werkwoord",
    nonfinite: "Schrijf alleen de gevraagde vorm, zonder onderwerp.",
    passive: "Vervoeg \xEAtre in de gevraagde tijd. Voeg het voltooid deelwoord toe en pas het aan het onderwerp aan.",
    agreement: "Met \xEAtre komt het voltooid deelwoord overeen met het onderwerp.",
    before: "Met avoir komt het voltooid deelwoord overeen met het voorafgaande lijdend voorwerp: {complement}.",
    pronominal: "Controleer bij een werkwoord met se eerst de functie van se.",
    after: "Met avoir komt het voltooid deelwoord niet overeen met het onderwerp.",
    identification: "De wijs en de tijd herkennen",
    times: "De tijd vinden",
    method: "Zoek eerst de wijs. Bekijk daarna de uitgangen en de kleine werkwoorden avoir of \xEAtre.",
    comparison: "Vergelijk deze vormen",
    simple: "E\xE9n vervoegd werkwoord",
    composed: "Avoir of \xEAtre + voltooid deelwoord",
    warning: "E\xE9n uitgang is niet altijd voldoende. Vergelijk ook het begin van het werkwoord."
  }
});
const escape = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
const norm = (value = "") => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("fr").trim();
const block = (id, title, content) => ({ id, type: "normal", title, content, explanationApproach: "cif-falc", profileId: "complete", isActive: true, sortOrder: id, children: [] });
const nonPersonalCopy = withDutchVariants({
  fr: ["Recopie la forme du dictionnaire indiqu\xE9e dans la question.", "Utilise avoir ou \xEAtre \xE0 l\u2019infinitif, puis le participe pass\xE9.", "Pars de nous au pr\xE9sent. Enl\xE8ve -ons et ajoute -ant. Avoir, \xEAtre et savoir ont des formes particuli\xE8res.", "Retrouve le participe pass\xE9 dans les formes apprises.", "Place en devant le participe pr\xE9sent.", "Place en devant ayant ou \xE9tant, puis ajoute le participe pass\xE9. V\xE9rifie son accord."],
  en: ["Copy the dictionary form shown in the question.", "Use avoir or \xEAtre in the infinitive, then the past participle.", "Start with nous in the present. Remove -ons and add -ant. Avoir, \xEAtre and savoir have special forms.", "Find the past participle among the forms you have learnt.", "Put en before the present participle.", "Put en before ayant or \xE9tant, then add the past participle. Check its agreement."],
  de: ["Schreibe die W\xF6rterbuchform aus der Frage ab.", "Verwende avoir oder \xEAtre im Infinitiv und danach das Partizip.", "Beginne mit nous im Pr\xE4sens. Entferne -ons und f\xFCge -ant hinzu. Avoir, \xEAtre und savoir haben besondere Formen.", "Erinnere dich an das gelernte Partizip.", "Setze en vor das Partizip Pr\xE4sens.", "Setze en vor ayant oder \xE9tant und f\xFCge das Partizip hinzu. Pr\xFCfe seine Angleichung."],
  it: ["Ricopia la forma del dizionario indicata nella domanda.", "Usa avoir o \xEAtre all\u2019infinito, poi il participio passato.", "Parti da nous al presente. Togli -ons e aggiungi -ant. Avoir, \xEAtre e savoir hanno forme particolari.", "Ritrova il participio passato tra le forme imparate.", "Metti en davanti al participio presente.", "Metti en davanti ad ayant o \xE9tant, poi aggiungi il participio passato. Verifica la concordanza."],
  es: ["Copia la forma del diccionario indicada en la pregunta.", "Usa avoir o \xEAtre en infinitivo, despu\xE9s el participio pasado.", "Parte de nous en presente. Quita -ons y a\xF1ade -ant. Avoir, \xEAtre y savoir tienen formas especiales.", "Busca el participio pasado entre las formas aprendidas.", "Pon en delante del participio presente.", "Pon en delante de ayant o \xE9tant y a\xF1ade el participio pasado. Comprueba la concordancia."],
  nl: ["Schrijf de woordenboekvorm uit de vraag over.", "Gebruik avoir of \xEAtre in de infinitief en daarna het voltooid deelwoord.", "Begin met nous in de tegenwoordige tijd. Haal -ons weg en voeg -ant toe. Avoir, \xEAtre en savoir hebben bijzondere vormen.", "Zoek het voltooid deelwoord tussen de geleerde vormen.", "Zet en voor het tegenwoordig deelwoord.", "Zet en voor ayant of \xE9tant en voeg het voltooid deelwoord toe. Controleer de overeenkomst."]
});
const variableAuxiliaryCopy = withDutchVariants({
  fr: "Choisis avoir ou \xEAtre selon le sens du verbe. Avec \xEAtre, accorde avec le sujet. Avec avoir, cherche le compl\xE9ment direct plac\xE9 avant.",
  en: "Choose avoir or \xEAtre according to the meaning. With \xEAtre, agree with the subject. With avoir, look for a direct object before the verb.",
  de: "W\xE4hle avoir oder \xEAtre je nach Bedeutung. Mit \xEAtre erfolgt die Angleichung an das Subjekt. Mit avoir suche das vorangestellte direkte Objekt.",
  it: "Scegli avoir o \xEAtre secondo il significato. Con \xEAtre concorda con il soggetto. Con avoir cerca il complemento oggetto che precede il verbo.",
  es: "Elige avoir o \xEAtre seg\xFAn el sentido. Con \xEAtre concuerda con el sujeto. Con avoir busca el objeto directo anterior al verbo.",
  nl: "Kies avoir of \xEAtre volgens de betekenis. Met \xEAtre pas je de vorm aan het onderwerp aan. Met avoir zoek je het voorafgaande lijdend voorwerp."
});
function identificationHelpTitle(locale) {
  return copy[locale].identification;
}
function identificationTenseHelpBlock(locale) {
  const c = copy[locale];
  const rows = [
    ["indicatif \xB7 pr\xE9sent", "il chante"],
    ["indicatif \xB7 imparfait", "il chantait"],
    ["indicatif \xB7 futur", "il chantera"],
    ["conditionnel \xB7 pr\xE9sent", "il chanterait"],
    ["indicatif \xB7 pass\xE9 simple", "il chanta"],
    ["indicatif \xB7 pass\xE9 compos\xE9", "il a chant\xE9"],
    ["indicatif \xB7 plus-que-parfait", "il avait chant\xE9"],
    ["indicatif \xB7 futur ant\xE9rieur", "il aura chant\xE9"],
    ["indicatif \xB7 pass\xE9 ant\xE9rieur", "il eut chant\xE9"],
    ["subjonctif \xB7 pr\xE9sent", "qu\u2019il chante"],
    ["subjonctif \xB7 pass\xE9", "qu\u2019il ait chant\xE9"],
    ["subjonctif \xB7 imparfait", "qu\u2019il chant\xE2t"],
    ["subjonctif \xB7 plus-que-parfait", "qu\u2019il e\xFBt chant\xE9"],
    ["conditionnel \xB7 pass\xE9 1", "il aurait chant\xE9"],
    ["conditionnel \xB7 pass\xE9 2", "il e\xFBt chant\xE9"],
    ["imp\xE9ratif \xB7 pr\xE9sent", "chante !"],
    ["imp\xE9ratif \xB7 pass\xE9", "aie chant\xE9 !"]
  ];
  const labelText = (label) => label.split(" \xB7 ").map((word) => isUiMessage(word) ? translateUiMessage(locale, word) : word).join(" \xB7 ");
  return block(-8250, c.times, `<p>${c.method}</p><p><strong>${c.comparison}</strong></p><table><tbody>${rows.map(([label, form]) => `<tr><th>${labelText(label)}</th><td>${form}</td></tr>`).join("")}</tbody></table><p>${c.warning}</p>`);
}
function allophoneAdviceHelpBlocks(question, verb, tense, locale) {
  var _a, _b, _c, _d;
  const c = copy[locale];
  const value = (text, values) => text.replace(/\{(\w+)\}/gu, (_, key) => `<strong>${escape(values[key] || "")}</strong>`);
  const mode = question.mode || ((_a = tense == null ? void 0 : tense.mode) == null ? void 0 : _a.name) || "";
  const time = question.temps || (tense == null ? void 0 : tense.name) || "";
  const infinitive = question.infinitif || (verb == null ? void 0 : verb.infinitif) || "";
  const subject = question.pronom || question.saisiePrefixe || "";
  const nonfinite = ["participe", "infinitif", "gerondif"].includes(norm(mode));
  const simple = compoundSimpleTense(mode, time);
  const steps = [];
  if (conjugationRequiresSubjectPronoun(question)) steps.push(`${c.subject} <strong>${escape(subject)}</strong>`);
  if (question.voice === "passive") steps.push(c.passive);
  else if (simple && !nonfinite) {
    const auxiliary = inferCompoundAuxiliary(question, verb);
    const variable = hasMultipleAuxiliaryModels(question);
    steps.push(c.compound);
    if (variable) steps.push(variableAuxiliaryCopy[locale]);
    else steps.push(value(c.auxiliary, { verb: auxiliary, tense: simple.mode === "indicatif" ? simple.tense : `${simple.tense} (${simple.mode})`, subject }));
    steps.push(value(c.participle, { verb: infinitive }));
    const pronominal = /^(?:se\s|s['’])/u.test(infinitive) || Boolean((verb == null ? void 0 : verb.typePronominal) && verb.typePronominal !== "aucun");
    if (!variable) steps.push(pronominal ? c.pronominal : auxiliary === "\xEAtre" ? c.agreement : ((_b = question.agreementReminder) == null ? void 0 : _b.kind) === "cod-before" || question.complementFunction === "cod" && question.complementPosition === "before" ? value(c.before, { complement: question.complement || ((_c = question.agreementReminder) == null ? void 0 : _c.complement) || "" }) : c.after);
  } else if (nonfinite) {
    const index = norm(mode) === "infinitif" ? 0 : norm(mode) === "participe" ? 2 : 4;
    steps.push(c.nonfinite, nonPersonalCopy[locale][index + (norm(time) === "passe" ? 1 : 0)]);
  } else {
    const reference = question.radicalReference;
    const target = [question.conjugaison1, question.conjugaison2, question.conjugaison3].filter(Boolean).map((item) => norm(item));
    if (reference && reference.validated !== false && !target.includes(norm(reference.form))) {
      steps.push(`${c.reference} <strong>${escape(reference.referenceSubject || "")} ${escape(reference.form)}</strong>`);
      if (reference.removableEnding) steps.push(value(c.remove, { ending: `-${reference.removableEnding}` }));
      steps.push(value(c.add, { subject }));
    } else steps.push(c.irregular);
  }
  const example = verb && !nonfinite && question.voice !== "passive" ? condensedConjugationExample(mode, time, verb, subject, ((_d = question.radicalReference) == null ? void 0 : _d.kind) === "past-simple-il" && question.radicalReference.validated !== false ? question.radicalReference.form : void 0) : null;
  const nonPersonalExample = nonfinite && norm(mode) === "participe" && norm(time) === "passe" ? norm(infinitive) === "chanter" ? "parler \u2192 parl\xE9" : "chanter \u2192 chant\xE9" : "";
  return [block(-8260, "", "{definitionHelp}"), block(
    -8261,
    c.title,
    `<ol>${steps.map((step) => `<li>${step}</li>`).join("")}</ol>${example || nonPersonalExample ? `<p><strong>${c.example}</strong></p><p><code>${escape((example == null ? void 0 : example.example) || nonPersonalExample)}</code></p>` : ""}`
  )];
}

const SIMPLE_TENSE_BLANK = "________________________";
const SUBJECT_PRONOUN_BLANK = SUBJECT_PRONOUN_PLACEHOLDER;
const COMPOUND_TENSE_GAP = "\xA0".repeat(8);
function sentenceCase(value) {
  return value ? `${value.charAt(0).toLocaleUpperCase("fr")}${value.slice(1)}` : value;
}
function normalized(value) {
  return (value || "").normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLocaleLowerCase("fr-CH");
}
function subjunctiveLead(tense) {
  const pastContext = ["imparfait", "plus-que-parfait"].includes(normalized(tense));
  return pastContext ? "Il fallait" : "Il faut";
}
function startsWithVowelSound(value) {
  return /^[aeiouyhéèêëîïôöùûü]|^on\b/iu.test(value.trim());
}
function subjunctiveSubject(question) {
  var _a;
  const pronoun = ((_a = question.pronom) == null ? void 0 : _a.trim()) || "";
  const lead = subjunctiveLead(question.temps);
  if (!pronoun) return `${lead} que`;
  return startsWithVowelSound(pronoun) ? `${lead} qu'${pronoun}` : `${lead} que ${pronoun}`;
}
function contextualizeSubjunctiveTemplate(template, question) {
  var _a, _b;
  const pronoun = ((_a = question.pronom) == null ? void 0 : _a.trim()) || "";
  const contextualSubject = subjunctiveSubject(question);
  if (!pronoun) return `${contextualSubject} ${template}`;
  const lowerTemplate = template.toLocaleLowerCase("fr-CH");
  const inputPrefix = ((_b = question.saisiePrefixe) == null ? void 0 : _b.trim()) || "";
  const elidedFirstPerson = normalized(pronoun) === "je" ? ["que j'", "que j\u2019"] : [];
  const candidates = [inputPrefix, ...elidedFirstPerson, `que ${pronoun}`, `qu'${pronoun}`, `qu\u2019${pronoun}`, pronoun].filter(Boolean).sort((left, right) => right.length - left.length);
  const matchedPrefix = candidates.find((candidate) => lowerTemplate.startsWith(candidate.toLocaleLowerCase("fr-CH")));
  return matchedPrefix ? `${contextualSubject}${template.slice(matchedPrefix.length)}` : `${subjunctiveLead(question.temps)} que ${template}`;
}
function expectedAnswerWordCount(question) {
  var _a, _b, _c;
  const displayedForm = (_a = question.conjugaison1) == null ? void 0 : _a.trim();
  if (displayedForm) return displayedForm.split(/\s+/u).length;
  const mode = ((_b = question.mode) == null ? void 0 : _b.trim().toLocaleLowerCase("fr-CH")) || "";
  const tense = ((_c = question.temps) == null ? void 0 : _c.trim().toLocaleLowerCase("fr-CH")) || "";
  if (mode === "g\xE9rondif") return tense === "pass\xE9" ? 3 : 2;
  return question.isCompound ? 2 : 1;
}
function answerBlank(wordCount) {
  if (wordCount <= 1) return SIMPLE_TENSE_BLANK;
  return Array.from({ length: wordCount }, (_, index) => index === wordCount - 1 ? "_______________________" : "____________").join(COMPOUND_TENSE_GAP);
}
function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
}
function templateWithInputPrefix(template, question) {
  var _a, _b;
  const pronoun = ((_a = question.pronom) == null ? void 0 : _a.trim()) || "";
  const inputPrefix = ((_b = question.saisiePrefixe) == null ? void 0 : _b.trim()) || "";
  if (!pronoun || !inputPrefix || normalized(pronoun) === normalized(inputPrefix)) return template;
  return template.replace(
    new RegExp(`^${escapeRegExp(pronoun)}(?=\\s|\u2026|\\.)`, "iu"),
    inputPrefix
  );
}
function withMaskedSubject(sentence, question) {
  var _a, _b;
  if (normalized(question.mode) === "imperatif") return sentence;
  const pronoun = ((_a = question.pronom) == null ? void 0 : _a.trim()) || "";
  const candidates = [
    (_b = question.saisiePrefixe) == null ? void 0 : _b.trim(),
    pronoun && startsWithVowelSound(pronoun) ? `qu'${pronoun}` : pronoun ? `que ${pronoun}` : "",
    pronoun
  ].filter((value) => Boolean(value)).sort((left, right) => right.length - left.length);
  for (const candidate of candidates) {
    const escapedCandidate = escapeRegExp(candidate).replace(/[’']/gu, "[\u2019']");
    const pattern = new RegExp(`(?<![\\p{L}\\p{N}])${escapedCandidate}(?![\\p{L}\\p{N}])`, "giu");
    const matches = [...sentence.matchAll(pattern)];
    const match = matches.at(-1);
    if (!match || match.index === void 0) continue;
    const replacement = /^(?:que\s+|qu['’])/iu.test(candidate) ? `que ${SUBJECT_PRONOUN_BLANK}` : SUBJECT_PRONOUN_BLANK;
    return `${sentence.slice(0, match.index)}${replacement}${sentence.slice(match.index + match[0].length)}`;
  }
  return sentence;
}
function coachQuestionBubbles(question, options = {}) {
  var _a, _b;
  if (question.exerciseKind && question.exerciseKind !== "conjugation") return { formula: question.consigne };
  const sentenceTemplate = templateWithInputPrefix(
    ((_a = question.consigne.split("|")[0]) == null ? void 0 : _a.trim()) || "",
    question
  );
  const formulaPronoun = question.pronom;
  const answerPronoun = normalized(question.mode) === "imperatif" ? "" : (_b = question.saisiePrefixe) != null ? _b : question.pronom;
  const modeAndTense = [options.omitIndicativeMode ? "" : question.mode, question.temps].filter(Boolean).join(" ");
  const formula = [formulaPronoun, question.infinitif, modeAndTense].filter(Boolean).join(" | ");
  if (!formula) return { formula: question.consigne };
  const answerWordCount = expectedAnswerWordCount(question);
  const blank = answerBlank(answerWordCount);
  const hasBlank = /(?:…|\.{3,})/u.test(sentenceTemplate);
  const normalizedSentenceTemplate = sentenceTemplate.replace(/\s+/gu, " ").trim();
  const blankPrefix = answerPronoun ? COMPOUND_TENSE_GAP : "";
  let sentence = hasBlank ? normalizedSentenceTemplate.replace(/\s*(?:…|\.{3,})/gu, `${blankPrefix}${blank}`).trimStart() : `${answerPronoun || ""}${blankPrefix}${blank}`.trimStart();
  if (normalized(question.mode) === "subjonctif") {
    const alreadyContextualizedRelative = question.complementPosition === "before" && /^(?:c['’]est|ce sont)\b/iu.test(sentence);
    sentence = alreadyContextualizedRelative ? sentence : hasBlank ? contextualizeSubjunctiveTemplate(sentence, question) : `${subjunctiveSubject(question)}${blankPrefix}${blank}`;
  }
  sentence = withMaskedSubject(sentence, question);
  if (question.complementFunction === "cod" || question.complementFunction === "coi") {
    sentence = withSentenceTerminalMark(sentence, question.mode);
  }
  return {
    formula: options.omitIndicativeMode ? withoutIndicativeMode(formula) : formula,
    sentence: sentenceCase(sentence)
  };
}

const CHAT_HELP_REMINDER_DELAY_MS = 3e4;

const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "ChatExercise",
  __ssrInlineRender: true,
  props: {
    questions: {},
    exerciseKind: {},
    coach: {},
    verbs: {},
    helpVerbs: {},
    tenses: {},
    identificationTenses: {},
    regenerateQuestions: { type: Function },
    tourDemo: { type: Boolean },
    trackingContext: {},
    learningSupportMode: {},
    requireSuccess: { type: Boolean },
    canSaveChallenge: { type: Boolean },
    analyticsMetadata: {}
  },
  emits: ["close", "changeCoach", "saveChallenge"],
  setup(__props, { expose: __expose, emit: __emit }) {
    const { interfaceLocale, ui, uiLabel } = useLanguagePreferences();
    const props = __props;
    const audioReadingEnabled = AUDIO_READING_ENABLED;
    const usesCifFleSupport = computed(() => props.learningSupportMode === "cif-fle" || props.trackingContext?.challenge.learningSupportMode === "cif-fle");
    const coachMessageAudioEnabled = computed(() => usesCifFleSupport.value);
    const restartCoachMessage = computed(() => ({
      id: -1,
      author: "coach",
      text: ui("Tu veux refaire ce défi ?")
    }));
    const emit = __emit;
    const { track } = useSiteAnalytics();
    useLearnerProgress();
    const exerciseAnalyticsMetadata = computed(() => ({
      ...props.analyticsMetadata,
      presentation: "chat",
      exerciseKind: props.exerciseKind || props.trackingContext?.challenge.exerciseKind || "conjugation",
      coach: props.coach.id
    }));
    function changeCoachFromHelp(coach) {
      track("coach_selected", { coach: coach.id, previousCoach: props.coach.id, source: "help_recommendation" });
      emit("changeCoach", coach);
    }
    const activeExerciseKind = computed(() => questionExerciseKind(currentQuestion.value, props.exerciseKind || props.trackingContext?.challenge.exerciseKind));
    const isInfinitiveIdentificationExercise = computed(() => activeExerciseKind.value === "infinitive-identification");
    const helpIsInfinitive = computed(() => questionExerciseKind(helpQuestion.value, props.exerciseKind || props.trackingContext?.challenge.exerciseKind) === "infinitive-identification");
    const isModeIdentificationExercise = computed(() => activeExerciseKind.value === "mode-identification");
    const isIdentificationExercise = computed(() => activeExerciseKind.value === "tense-identification" || isModeIdentificationExercise.value || isInfinitiveIdentificationExercise.value);
    const isSmallScreen = ref(false);
    const modeAnswerChoices = computed(() => [
      { value: "indicatif", label: ui("Indicatif") },
      { value: "impératif", label: ui("Impératif") },
      { value: "subjonctif", label: ui("Subjonctif") },
      { value: "conditionnel", label: ui("Conditionnel") },
      { value: "infinitif", label: ui("Infinitif") }
    ]);
    const chatAnswerPlaceholder = computed(() => isInfinitiveIdentificationExercise.value ? ui("Écris l’infinitif") : isSmallScreen.value ? ui("Écris ta réponse") : isModeIdentificationExercise.value ? ui("Écris ta réponse ou clique directement sur le mode correct") : activeExerciseKind.value === "tense-identification" ? ui("Écris ta réponse ou clique directement sur le mode puis sur le temps correct") : helpOpen.value ? ui("Écris ta réponse…") : ui("Écris ta réponse ou « Aide »…"));
    function coachColorHue(hexColor) {
      const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/iu.exec(hexColor.trim());
      if (!match) return 195;
      const [red, green, blue] = match.slice(1).map((value) => Number.parseInt(value, 16) / 255);
      const maximum = Math.max(red, green, blue);
      const minimum = Math.min(red, green, blue);
      const delta = maximum - minimum;
      if (delta === 0) return 195;
      const hue = maximum === red ? (green - blue) / delta % 6 : maximum === green ? (blue - red) / delta + 2 : (red - green) / delta + 4;
      return Math.round((hue * 60 + 360) % 360);
    }
    const coachChatStyle = computed(() => {
      const hue = coachColorHue(props.coach.themeColor);
      return {
        "--coach-color": props.coach.themeColor,
        "--coach-message-bg": `hsl(${hue} 62% 89%)`,
        "--coach-message-border": `hsl(${hue} 50% 76%)`,
        "--coach-message-text": `hsl(${hue} 38% 24%)`,
        "--coach-instruction-accent": `hsl(${hue} 58% 43%)`
      };
    });
    const currentIndex = ref(0);
    const answer = ref("");
    const selectedIdentificationMode = ref("");
    const attempts = ref([]);
    ref([]);
    ref([]);
    const messages = ref([]);
    const visibleMessages = computed(() => messages.value.filter(chatMessageHasVisibleContent));
    const waitingForNext = ref(false);
    ref(CHAT_INCORRECT_DELAY_MS);
    const deliveringFeedback = ref(false);
    const posingQuestion = ref(false);
    const consecutiveCorrectCount = ref(0);
    ref(0);
    const answerHeardBeforeSubmission = ref(false);
    const speechSupported = ref(false);
    const speakingMessageId = ref(null);
    const coachAudioLoadingMessageId = ref(null);
    const coachAudioPlayingMessageId = ref(null);
    const coachAudioErrorMessageId = ref(null);
    const finished = ref(false);
    const finalSummaryPreparing = ref(false);
    const finalSummaryVisible = ref(false);
    const regeneratingQuestions = ref(false);
    ref(false);
    const restartError = ref("");
    const printSummaryOpen = ref(false);
    const printSummaryComponent = shallowRef(null);
    watch(printSummaryOpen, async (open) => {
      if (!open || printSummaryComponent.value) return;
      printSummaryComponent.value = markRaw((await import('./ExerciseSummaryPrintPreview-BsG0jGRd.mjs')).default);
    });
    const shareSummaryOpen = ref(false);
    const closeConfirmationOpen = ref(false);
    const consultationVerbId = ref(null);
    const helpOpen = ref(Boolean(props.tourDemo));
    const helpQuestionIndex = ref(null);
    const failedQuestionIndexes = reactive(/* @__PURE__ */ new Set());
    const revealedQuestionIndexes = reactive(/* @__PURE__ */ new Set());
    const helpConsultationOfferedQuestions = /* @__PURE__ */ new Set();
    const tourDemoReady = ref(!props.tourDemo);
    const sequence = ref(0);
    const lastMediaQuestion = /* @__PURE__ */ new Map();
    const allowMotion = ref(true);
    const autoFollowThread = ref(true);
    const chatSessionId = ref("");
    const exerciseRunId = ref("");
    const input = useTemplateRef("chat-answer");
    useTemplateRef("keep-chat-button");
    const thread = useTemplateRef("chat-thread");
    useTemplateRef("chat-summary");
    useTemplateRef("chat-dialogs");
    let coachQueue = Promise.resolve();
    let lastCoachBubbleAt = 0;
    let dialogueState = createCoachDialogueState();
    let programmaticScrollTimer = null;
    let helpReminderTimer = null;
    const currentQuestion = computed(() => props.questions[currentIndex.value]);
    const currentInputGuidance = computed(() => currentQuestion.value && !isIdentificationExercise.value ? conjugationInputGuidance(currentQuestion.value, interfaceLocale.value) : "");
    const currentSubjectMustBeTyped = computed(() => Boolean(
      currentQuestion.value && !isIdentificationExercise.value && conjugationRequiresSubjectPronoun(currentQuestion.value)
    ));
    const providedAnswerPrefix = computed(() => currentQuestion.value && !isIdentificationExercise.value ? providedSubjunctiveInputPrefix(currentQuestion.value) : "");
    const currentAnswerPlaceholder = computed(() => currentQuestion.value ? conjugationAnswerPlaceholder(currentQuestion.value) : "");
    const questionNumberOffset = computed(() => props.trackingContext?.questionIndexOffset || 0);
    const displayedQuestionNumber = computed(() => questionNumberOffset.value + currentIndex.value + 1);
    const displayedQuestionCount = computed(() => questionNumberOffset.value ? props.trackingContext?.challenge.questionCount || props.questions.length : props.questions.length);
    const helpQuestion = computed(() => props.questions[helpQuestionIndex.value ?? currentIndex.value]);
    const helpVerb = computed(() => {
      const question = helpQuestion.value;
      if (!question) return void 0;
      return props.verbs.find((verb) => verb.id === question.verbeId) || props.verbs.find((verb) => normalizedInfinitive(verb.infinitif) === normalizedInfinitive(question.infinitif));
    });
    const helpConsultVerbId = computed(() => helpIsInfinitive.value ? void 0 : helpQuestion.value?.verbeId ?? helpVerb.value?.id);
    const helpConsultVerbLabel = computed(() => helpIsInfinitive.value ? "" : helpQuestion.value?.infinitif || helpVerb.value?.infinitif || "");
    const helpTense = computed(() => {
      const question = helpQuestion.value;
      if (!question) return void 0;
      return props.tenses.find((tense) => tense.id === question.tenseId) || props.tenses.find((tense) => normalizedInfinitive(tense.name) === normalizedInfinitive(question.temps));
    });
    const usesIdentificationHelp = computed(() => helpQuestion.value?.exerciseKind ? helpQuestion.value.exerciseKind !== "conjugation" : questionExerciseKind(helpQuestion.value, props.exerciseKind || props.trackingContext?.challenge.exerciseKind) !== "conjugation");
    const selectedCoachHelpProfile = computed(() => coachHelpProfile(props.coach.helpApproach));
    const infinitiveHelpAllowsAnswer = computed(() => usesCifFleSupport.value || selectedCoachHelpProfile.value.revealsAnswers);
    function markInfinitiveAnswerRevealed() {
      const index = helpQuestionIndex.value ?? currentIndex.value;
      if (index !== currentIndex.value || attempts.value.some((attempt) => attempt.question === helpQuestion.value)) return;
      answerHeardBeforeSubmission.value = true;
      revealedQuestionIndexes.add(index);
      track("feature_selected", { ...exerciseAnalyticsMetadata.value, feature: "chat.answer-reveal" });
    }
    const helpAnswersRevealed = computed(() => selectedCoachHelpProfile.value.revealsAnswers && failedQuestionIndexes.has(helpQuestionIndex.value ?? currentIndex.value));
    const helpProgressionDescription = computed(() => selectedCoachHelpProfile.value.revealsAnswers ? `<p>${coachHelpProgressionNotice(interfaceLocale.value, helpAnswersRevealed.value)}</p>` : "");
    const effectiveHelpApproach = computed(() => selectedCoachHelpProfile.value.revealsAnswers && !helpAnswersRevealed.value ? "complete" : props.coach.helpApproach);
    const usesAllophoneHelp = computed(() => effectiveHelpApproach.value === "allophone" && !usesIdentificationHelp.value);
    const usesAllophoneAdvice = computed(() => props.coach.helpApproach === "allophone" && !helpAnswersRevealed.value && !usesIdentificationHelp.value && !isNearFutureTense({ code: helpQuestion.value?.tenseCode, name: helpQuestion.value?.temps }));
    const helpIdentificationIncludesTense = computed(() => questionExerciseKind(helpQuestion.value, props.exerciseKind || props.trackingContext?.challenge.exerciseKind) === "tense-identification" || /mode et le temps/u.test(helpQuestion.value?.instruction || ""));
    const identificationTitle = computed(() => helpIdentificationIncludesTense.value ? identificationHelpTitle(interfaceLocale.value) : ui("Reconnaître les modes"));
    computed(() => helpAnswersRevealed.value && (props.coach.helpApproach === "complete-avec-reponses" || props.coach.helpApproach === "allophone"));
    const usesDelayedAnswerAudio = computed(() => helpAnswersRevealed.value && props.coach.helpApproach === "tres-condensee");
    const targetedHelp = computed(() => helpQuestion.value ? buildTargetedConjugationHelp(helpQuestion.value, helpVerb.value, helpTense.value, {
      tense: uiLabel(helpQuestion.value.temps || helpTense.value?.name),
      mode: uiLabel(helpQuestion.value.mode || helpTense.value?.mode?.name)
    }) : null);
    const helpBlocks = computed(() => usesIdentificationHelp.value ? [...literaryIdentificationCoachHelpBlocks(), ...helpIdentificationIncludesTense.value ? [identificationTenseHelpBlock(interfaceLocale.value)] : []] : usesAllophoneAdvice.value && helpQuestion.value ? allophoneAdviceHelpBlocks(helpQuestion.value, helpVerb.value, helpTense.value, interfaceLocale.value) : visibleCoachHelpBlocks(effectiveHelpApproach.value, helpQuestion.value));
    function displayedChatAnswer(question, expectedAnswer) {
      return question.complementFunction === "cod" || question.complementFunction === "coi" ? withSentenceTerminalMark(expectedAnswer, question.mode) : expectedAnswer;
    }
    const revealedHelpAnswers = computed(() => helpAnswersRevealed.value ? [...new Set(helpQuestion.value?.reponsesPourCorrige.map((item) => displayedChatAnswer(helpQuestion.value, item)).filter(Boolean) || [])] : []);
    const correctCount = computed(() => attempts.value.filter((item) => item.status === "correct" && !item.answerWasHeard).length);
    const score = computed(() => attempts.value.length ? Math.round(correctCount.value / attempts.value.length * 100) : 0);
    const omitIndicativeMode = computed(() => areOnlyIndicativeTenses(props.tenses));
    const attemptSummaries = computed(() => attempts.value.map((attempt, index) => {
      const bubbles = coachQuestionBubbles(attempt.question, {
        omitIndicativeMode: omitIndicativeMode.value
      });
      const formula = omitIndicativeMode.value ? withoutIndicativeMode(bubbles.formula) : bubbles.formula;
      return {
        index: index + 1,
        questionIndex: index,
        status: attempt.status,
        answerWasHeard: attempt.answerWasHeard,
        questionLabel: formula,
        learnerAnswer: attempt.answer,
        expectedAnswer: (attempt.question.reponsesPourCorrige.length ? attempt.question.reponsesPourCorrige : attempt.question.reponses).map((answer2) => displayedChatAnswer(attempt.question, answer2)).join(` ${ui("ou")} `),
        errorLabels: attempt.errorLabels || [],
        errorDetails: attempt.errorDetails || [],
        attemptNumber: attempt.attemptNumber,
        verbId: attempt.question.verbeId,
        verbLabel: attempt.question.infinitif,
        identificationForm: (attempt.question.exerciseKind ? attempt.question.exerciseKind !== "conjugation" : isIdentificationExercise.value) && attempt.status === "incorrect" ? identificationFormParts(attempt.question) : null,
        literaryCitation: attempt.question.literaryCitation
      };
    }));
    const hasIncorrectMedia = computed(() => props.coach.assignments.some((assignment) => assignment.isActive && assignment.eventType === "incorrect" && props.coach.media.some((item) => item.id === assignment.mediaId && item.isActive && item.category === "encouragement" && (item.mediaType === "animation" || item.mediaType === "emoji"))));
    function normalizedInfinitive(value) {
      return (value || "").normalize("NFD").replace(new RegExp("\\p{Diacritic}", "gu"), "").trim().toLocaleLowerCase("fr");
    }
    function coachMessageSpeechText(message) {
      if (message.errorDetails?.length) {
        return message.errorDetails.map((detail) => learnerErrorDetailText(detail, interfaceLocale.value)).join(" ");
      }
      if (message.literaryCitation) {
        const citation = message.literaryCitation;
        return `${citation.before}${citation.target}${citation.after}. ${citation.author}, ${citation.work}.`;
      }
      if (message.identificationForm) {
        return `${message.identificationForm.before}${message.identificationForm.target}${message.identificationForm.after}`;
      }
      if (message.answerComparison) {
        const introduction = message.answerComparison.mode === "focused" ? ui("Regarde où ça change :") : ui("Repars de la correction complète :");
        return `${introduction} ${ui("Correction")} : ${message.answerComparison.expectedAnswer}`;
      }
      return message.text || message.media?.altText || "";
    }
    function coachMessageCanBeRead(message) {
      if (message.author !== "coach" || message.mobileHelpHint || message.speechOnly) return false;
      if (message.answerLine) return Boolean(message.speechToken);
      return Boolean(message.speechToken || coachMessageSpeechText(message).trim());
    }
    function answerLineParts(value) {
      return value.split(/(_{2,})/gu).filter(Boolean).map((text) => ({
        text,
        isLine: /^_{2,}$/u.test(text)
      }));
    }
    function openVerbConsultation(id) {
      consultationVerbId.value = id;
      track("chat_conjugation_opened", exerciseAnalyticsMetadata.value);
    }
    const helpScrollTracked = ref(false);
    function trackHelpScroll() {
      if (helpScrollTracked.value) return;
      helpScrollTracked.value = true;
      track("help_scrolled", exerciseAnalyticsMetadata.value);
    }
    function closeVerbConsultation() {
      consultationVerbId.value = null;
    }
    const displayedIdentificationModeChoices = computed(() => modeAnswerChoices.value);
    const selectedModeTenses = computed(() => {
      const tenses = /* @__PURE__ */ new Map();
      for (const tense of props.identificationTenses?.length ? props.identificationTenses : props.tenses) {
        if (normalizedInfinitive(tense.mode?.name) !== normalizedInfinitive(selectedIdentificationMode.value)) continue;
        const key = normalizedInfinitive(tense.name);
        if (key === "futur proche") continue;
        if (!tenses.has(key)) tenses.set(key, {
          ...tense
        });
      }
      return [...tenses.values()];
    });
    const selectedModeTenseRows = computed(() => pairChatTenseChoices(
      selectedIdentificationMode.value,
      selectedModeTenses.value
    ));
    function pairChatTenseChoices(mode, choices) {
      const pairsByMode = {
        indicatif: [
          ["present", "passe compose"],
          ["imparfait", "plus-que-parfait"],
          ["passe simple", "passe anterieur"],
          ["futur", "futur anterieur"]
        ],
        imperatif: [["present", "passe"]],
        subjonctif: [
          ["present", "passe"],
          ["imparfait", "plus-que-parfait"]
        ],
        conditionnel: [
          ["present", "passe 1"],
          [null, "passe 2"]
        ]
      };
      const byName = new Map(choices.map((choice) => [normalizedInfinitive(choice.name), choice]));
      const used = /* @__PURE__ */ new Set();
      const rows = [];
      for (const [simpleName, compoundName] of pairsByMode[normalizedInfinitive(mode)] || []) {
        const simple = simpleName ? byName.get(simpleName) || null : null;
        const compound = compoundName ? byName.get(compoundName) || null : null;
        if (!simple && !compound) continue;
        if (simpleName && simple) used.add(simpleName);
        if (compoundName && compound) used.add(compoundName);
        rows.push({ key: `${simpleName || "empty"}:${compoundName || "empty"}`, simple, compound });
      }
      for (const choice of choices) {
        const key = normalizedInfinitive(choice.name);
        if (used.has(key)) continue;
        rows.push({
          key,
          simple: choice.isCompound ? null : choice,
          compound: choice.isCompound ? choice : null
        });
      }
      return rows;
    }
    function compactVerb(verb) {
      return {
        id: verb.id,
        infinitif: verb.infinitif,
        meaning: verb.meaning,
        auxiliaire: verb.auxiliaire,
        participePasse: verb.participePasse,
        groupeConjugaison: verb.groupeConjugaison,
        familleConjugaison: verb.familleConjugaison,
        particularites: verb.particularites
      };
    }
    function compactTense(tense) {
      return {
        id: tense.id,
        name: tense.name,
        code: tense.code,
        modeId: tense.modeId,
        mode: tense.mode,
        isCompound: tense.isCompound,
        selected: tense.selected
      };
    }
    const helpValues = computed(() => {
      if (!helpQuestion.value) return { coach: props.coach };
      const values = coachHelpQuestionVariables(helpQuestion.value, helpVerb.value, helpTense.value, interfaceLocale.value);
      return {
        coach: props.coach,
        ...values,
        ...!helpAnswersRevealed.value ? {
          correctAnswers: "",
          auxiliaryAnswer: "",
          pastParticipleAnswer: ""
        } : {},
        definition: localizedCoachVerbDefinition(helpVerb.value, interfaceLocale.value) || targetedHelp.value?.meaning || "",
        helpTitle: usesIdentificationHelp.value ? identificationTitle.value : targetedHelp.value?.title || "",
        omitIndicativeMode: omitIndicativeMode.value
      };
    });
    const helpDefinition = computed(() => helpQuestion.value ? localizedCoachVerbDefinition(helpVerb.value, interfaceLocale.value) || targetedHelp.value?.meaning || "" : "");
    const helpFeedbackContext = computed(() => {
      const questionIndex = helpQuestionIndex.value ?? currentIndex.value;
      const question = helpQuestion.value;
      return {
        sessionId: chatSessionId.value,
        exerciseRunId: exerciseRunId.value,
        capturedAt: (/* @__PURE__ */ new Date()).toISOString(),
        coachId: props.coach.id,
        coachName: props.coach.firstName,
        coach: {
          id: props.coach.id,
          slug: props.coach.slug,
          firstName: props.coach.firstName,
          caractereId: props.coach.caractereId,
          caractereName: props.coach.caractereName,
          pedagogicalStyle: props.coach.pedagogicalStyle,
          helpApproach: props.coach.helpApproach,
          themeColor: props.coach.themeColor
        },
        caractereId: props.coach.caractereId,
        caractereName: props.coach.caractereName,
        helpApproach: props.coach.helpApproach,
        helpName: `Aide automatique — ${props.coach.caractereName}`,
        questionNumber: question ? questionNumberOffset.value + questionIndex + 1 : void 0,
        questionIndex: questionNumberOffset.value + questionIndex,
        questionCount: displayedQuestionCount.value,
        verbId: question?.verbeId,
        verb: question?.infinitif,
        tenseId: question?.tenseId,
        tense: question?.temps,
        mode: question?.mode,
        person: question?.pronom || question?.saisiePrefixe,
        expectedAnswer: question?.reponsesPourCorrige.join(` ${ui("ou")} `),
        currentAnswerDraft: answer.value,
        currentQuestion: question || null,
        currentVerb: helpVerb.value || null,
        currentTense: helpTense.value || null,
        exerciseContext: {
          currentIndex: currentIndex.value,
          questionCount: props.questions.length,
          questions: props.questions,
          selectedVerbs: props.verbs.map(compactVerb),
          selectedTenses: props.tenses.map(compactTense),
          omitIndicativeMode: omitIndicativeMode.value,
          score: score.value,
          correctCount: correctCount.value,
          consecutiveCorrectCount: consecutiveCorrectCount.value,
          waitingForNext: waitingForNext.value,
          finished: finished.value
        },
        attempts: attempts.value,
        messages: messages.value
      };
    });
    function showDemoHelp() {
      helpQuestionIndex.value = currentIndex.value;
      helpOpen.value = true;
      scrollThreadToBottom();
    }
    function waitUntilTourReady() {
      if (tourDemoReady.value) return Promise.resolve();
      return new Promise((resolve) => {
        const stop = watch(tourDemoReady, (ready) => {
          if (!ready) return;
          stop();
          resolve();
        });
      });
    }
    function hideDemoHelp() {
      helpOpen.value = false;
      helpQuestionIndex.value = null;
    }
    __expose({ showDemoHelp, hideDemoHelp, waitUntilTourReady });
    function closeHelp() {
      helpOpen.value = false;
      helpQuestionIndex.value = null;
      focusAnswerInput();
    }
    function focusAnswerInput() {
      void nextTick(() => {
        (void 0).requestAnimationFrame(() => input.value?.focus({ preventScroll: true }));
      });
    }
    function markProgrammaticThreadScroll() {
      if (programmaticScrollTimer !== null) (void 0).clearTimeout(programmaticScrollTimer);
      programmaticScrollTimer = (void 0).setTimeout(() => {
        programmaticScrollTimer = null;
      }, allowMotion.value ? 700 : 50);
    }
    function scrollThreadToBottom(force = false) {
      if (!force && !autoFollowThread.value) return;
      void nextTick(() => {
        (void 0).requestAnimationFrame(() => {
          (void 0).requestAnimationFrame(() => {
            const container = thread.value;
            if (!container || !force && !autoFollowThread.value) return;
            markProgrammaticThreadScroll();
            container?.scrollTo({
              top: container.scrollHeight,
              behavior: allowMotion.value ? "smooth" : "auto"
            });
          });
        });
      });
    }
    function contextFor(question, hideIdentificationAnswer = false, keepGrammarFrench = false) {
      const reminder = question?.agreementReminder;
      const displayedQuestion = question?.literaryCitation ? `${question.literaryCitation.before}【${question.literaryCitation.target}】${question.literaryCitation.after}` : question?.consigne;
      const instruction = question ? [question.instruction, displayedQuestion].filter(Boolean).join("\n") : void 0;
      const hidesAnswer = hideIdentificationAnswer && isIdentificationExercise.value;
      const questionIndex = question ? props.questions.indexOf(question) : -1;
      const mayRevealAnswer = questionIndex >= 0 && failedQuestionIndexes.has(questionIndex);
      const correctedAnswers = question?.reponsesPourCorrige.filter((value) => value.trim()) || [];
      const expectedAnswers = correctedAnswers.length ? correctedAnswers : question?.reponses.filter((value) => value.trim()) || [];
      return {
        instruction: instruction && omitIndicativeMode.value ? withoutIndicativeMode(instruction) : instruction,
        verb: question?.exerciseKind === "infinitive-identification" ? void 0 : question?.infinitif || reminder?.infinitive,
        complement: reminder?.complement || question?.complement,
        participle: mayRevealAnswer ? reminder?.participle : void 0,
        gender: reminder?.gender === "feminin" ? "féminin" : reminder?.gender === "masculin" ? "masculin" : void 0,
        number: reminder?.number || void 0,
        mode: hidesAnswer ? void 0 : keepGrammarFrench ? question?.mode : uiLabel(question?.mode),
        tense: hidesAnswer ? void 0 : keepGrammarFrench ? question?.temps : uiLabel(question?.temps),
        expectedAnswer: hidesAnswer || !mayRevealAnswer || !expectedAnswers.length || !question ? void 0 : expectedAnswers.map((answer2) => displayedChatAnswer(question, answer2)).join(" ou "),
        questionNumber: question ? displayedQuestionNumber.value : void 0
      };
    }
    function wait(milliseconds) {
      return new Promise((resolve) => (void 0).setTimeout(resolve, milliseconds));
    }
    function clearHelpReminderTimer() {
      if (helpReminderTimer === null) return;
      (void 0).clearTimeout(helpReminderTimer);
      helpReminderTimer = null;
    }
    function restartHelpReminderTimer() {
      clearHelpReminderTimer();
      if (waitingForNext.value || posingQuestion.value || finished.value || !currentQuestion.value) return;
      const questionIndex = currentIndex.value;
      helpReminderTimer = (void 0).setTimeout(() => {
        helpReminderTimer = null;
        if (questionIndex !== currentIndex.value || waitingForNext.value || posingQuestion.value || finished.value) return;
        void suggestHelp(true);
      }, CHAT_HELP_REMINDER_DELAY_MS);
    }
    function enqueueCoachBubble(createMessage) {
      coachQueue = coachQueue.then(async () => {
        const remainingDelay = props.tourDemo ? 0 : Math.max(0, CHAT_BUBBLE_DELAY_MS - (Date.now() - lastCoachBubbleAt));
        if (remainingDelay) await wait(remainingDelay);
        messages.value.push({ id: ++sequence.value, author: "coach", ...createMessage() });
        lastCoachBubbleAt = Date.now();
        scrollThreadToBottom();
      });
      return coachQueue;
    }
    async function suggestHelp(offerConsultation = false) {
      const question = currentQuestion.value;
      if (!question || finished.value) return;
      const questionIndex = currentIndex.value;
      if (offerConsultation && helpConsultationOfferedQuestions.has(questionIndex)) {
        helpQuestionIndex.value = null;
        helpOpen.value = true;
        return;
      }
      if (offerConsultation) helpConsultationOfferedQuestions.add(questionIndex);
      helpQuestionIndex.value = null;
      helpOpen.value = true;
      await nextTick();
      if (!offerConsultation) await addCoachReaction("help-announcement", contextFor(question));
      const verbId = question.verbeId ?? helpVerb.value?.id;
      const verbLabel = question.infinitif || helpVerb.value?.infinitif;
      if (offerConsultation && !isInfinitiveIdentificationExercise.value && verbId && verbLabel) {
        await enqueueCoachBubble(() => ({
          text: ui("Tu veux consulter la conjugaison du verbe {verb} ?", { verb: verbLabel }),
          consultVerbId: verbId,
          consultVerbLabel: verbLabel
        }));
      }
      const spokenAnswer = question.reponsesPourCorrige[0] || question.reponses[0];
      if (offerConsultation && usesDelayedAnswerAudio.value && speechSupported.value && !isIdentificationExercise.value && spokenAnswer) {
        await enqueueCoachBubble(() => ({
          text: ui("Tu peux aussi écouter la réponse."),
          spokenAnswer,
          questionIndex
        }));
      }
    }
    async function addCoachReaction(eventType, context, tone, requiredText = "", fallbackText = "") {
      const rule = coachMediaRule(props.coach, eventType);
      const mediaKey = coachMediaCooldownKey(eventType);
      const cooledDown = currentIndex.value - (lastMediaQuestion.get(mediaKey) ?? -100) >= (rule?.cooldownQuestions || 0);
      const reaction = createVariedCoachReaction(props.coach, eventType, context, dialogueState, {
        allowMotion: allowMotion.value,
        mediaAllowed: chatReactionAllowsMedia(eventType, cooledDown, hasIncorrectMedia.value)
      });
      const rawReactionText = omitIndicativeMode.value ? withoutIndicativeMode(reaction.text) : reaction.text;
      const reactionText = rawReactionText;
      const text = coachReactionText(reactionText, requiredText, fallbackText, context.expectedAnswer?.toString());
      if (!text.trim() && !reaction.media) return false;
      if (reaction.media) {
        lastMediaQuestion.set(mediaKey, currentIndex.value);
      }
      await enqueueCoachBubble(() => ({ text, ...{}, ...reaction.media ? { media: reaction.media } : {} }));
      return true;
    }
    return (_ctx, _push, _parent, _attrs) => {
      const _component_CoachHelpPanel = __nuxt_component_0;
      ssrRenderTeleport(_push, (_push2) => {
        _push2(`<div class="chat-overlay" data-tour="chat-exercise" style="${ssrRenderStyle(unref(tourDemoReady) ? null : { display: "none" })}" data-v-4bab43a2><div class="${ssrRenderClass([{ "chat-dialogs--with-help": unref(helpOpen), "chat-dialogs--confirming": unref(closeConfirmationOpen) }, "chat-dialogs"])}" style="${ssrRenderStyle(unref(coachChatStyle))}" role="dialog" aria-modal="true" aria-labelledby="chat-title" tabindex="-1" data-v-4bab43a2><section class="chat-dialog" data-tour="chat-dialog" role="region" aria-labelledby="chat-title" data-v-4bab43a2><header class="chat-header" data-v-4bab43a2><img class="coach-avatar"${ssrRenderAttr("src", __props.coach.avatarPath)} alt="" data-v-4bab43a2><div class="chat-header__identity" data-v-4bab43a2><h2 id="chat-title" data-v-4bab43a2>${ssrInterpolate(__props.coach.firstName)}</h2>`);
        if (__props.coach.likes) {
          _push2(`<p class="chat-header__likes" data-v-4bab43a2><strong data-v-4bab43a2>${ssrInterpolate(unref(ui)("Aime :"))}</strong> ${ssrInterpolate(__props.coach.likes)}</p>`);
        } else {
          _push2(`<!---->`);
        }
        _push2(`</div><div class="chat-header__actions" data-v-4bab43a2><button type="button" class="chat-close"${ssrRenderAttr("aria-label", unref(ui)("Quitter le chat"))} data-v-4bab43a2>×</button></div></header><div class="chat-progress"${ssrRenderAttr("aria-label", unref(ui)("Progression"))} data-v-4bab43a2><span style="${ssrRenderStyle({ width: `${unref(finished) ? 100 : (unref(questionNumberOffset) + unref(currentIndex)) / unref(displayedQuestionCount) * 100}%` })}" data-v-4bab43a2></span></div>`);
        if (!unref(finished) && unref(currentQuestion)) {
          _push2(`<div class="chat-instruction" data-v-4bab43a2><span data-v-4bab43a2>${ssrInterpolate(unref(ui)("Question {current} sur {total}", { current: unref(displayedQuestionNumber), total: unref(displayedQuestionCount) }))}</span></div>`);
        } else {
          _push2(`<!---->`);
        }
        _push2(`<div class="chat-thread" aria-live="polite" data-v-4bab43a2><!--[-->`);
        ssrRenderList(unref(visibleMessages), (message) => {
          _push2(`<div class="${ssrRenderClass([`chat-message-row--${message.author}`, "chat-message-row"])}" data-v-4bab43a2><div${ssrRenderAttr("data-chat-message-id", message.id)} class="${ssrRenderClass([[
            `chat-message--${message.author}`,
            message.tone ? `chat-message--${message.tone}` : "",
            { "chat-message--comparison": !!message.answerComparison },
            { "chat-message--identification-question": message.identificationPrompt },
            { "chat-message--instruction": message.instructionPrompt },
            { "chat-message--speech-only": message.speechOnly },
            { "chat-message--mobile-help-hint": message.mobileHelpHint },
            { "chat-message--help-link": message.author === "learner" && message.questionIndex !== void 0 },
            { "is-help-selected": unref(helpOpen) && message.questionIndex !== void 0 && message.questionIndex === unref(helpQuestionIndex) }
          ], "chat-message"])}"${ssrRenderAttr("role", message.author === "learner" && message.questionIndex !== void 0 ? "button" : void 0)}${ssrRenderAttr("tabindex", message.author === "learner" && message.questionIndex !== void 0 ? 0 : void 0)}${ssrRenderAttr("aria-label", message.author === "learner" && message.questionIndex !== void 0 ? unref(ui)("Voir l’aide de la question {number} pour la réponse {answer}", { number: message.questionIndex + 1, answer: message.text }) : void 0)} data-v-4bab43a2>`);
          if (message.errorDetails?.length) {
            _push2(ssrRenderComponent(LearnerErrorFeedback, {
              details: message.errorDetails
            }, null, _parent));
          } else if (message.literaryCitation) {
            _push2(`<div class="chat-literary-question" data-v-4bab43a2><blockquote class="chat-literary-citation" data-v-4bab43a2><p data-v-4bab43a2><span data-v-4bab43a2>${ssrInterpolate(message.literaryCitation.before)}</span><mark data-v-4bab43a2>${ssrInterpolate(message.literaryCitation.target)}</mark><span data-v-4bab43a2>${ssrInterpolate(message.literaryCitation.after)}</span></p><footer data-v-4bab43a2>${ssrInterpolate(message.literaryCitation.author)}, <cite data-v-4bab43a2>${ssrInterpolate(message.literaryCitation.work)}</cite></footer></blockquote></div>`);
          } else if (message.identificationForm) {
            _push2(`<p class="chat-identification-form" data-v-4bab43a2><span data-v-4bab43a2>${ssrInterpolate(message.identificationForm.before)}</span><mark data-v-4bab43a2>${ssrInterpolate(message.identificationForm.target)}</mark><span data-v-4bab43a2>${ssrInterpolate(message.identificationForm.after)}</span></p>`);
          } else if (message.answerComparison) {
            _push2(`<div class="answer-comparison" data-v-4bab43a2><strong data-v-4bab43a2>${ssrInterpolate(message.answerComparison.mode === "focused" ? unref(ui)("Regarde où ça change :") : unref(ui)("Repars de la correction complète :"))}</strong><div class="answer-comparison__line answer-comparison__line--learner" data-v-4bab43a2><small data-v-4bab43a2>${ssrInterpolate(unref(ui)("Ta réponse"))}</small><p data-v-4bab43a2><!--[-->`);
            ssrRenderList(message.answerComparison.learnerParts, (part, partIndex) => {
              _push2(`<span class="${ssrRenderClass(`answer-comparison__part--${part.kind}`)}" data-v-4bab43a2>${ssrInterpolate(part.text)}</span>`);
            });
            _push2(`<!--]--></p></div><div class="answer-comparison__line answer-comparison__line--expected" data-v-4bab43a2><small data-v-4bab43a2>${ssrInterpolate(unref(ui)("Correction"))}</small><p data-v-4bab43a2><!--[-->`);
            ssrRenderList(message.answerComparison.expectedParts, (part, partIndex) => {
              _push2(`<span class="${ssrRenderClass(`answer-comparison__part--${part.kind}`)}" data-v-4bab43a2>${ssrInterpolate(part.text)}</span>`);
            });
            _push2(`<!--]--></p></div>`);
            if (message.answerComparison.mode === "full") {
              _push2(`<small class="answer-comparison__guidance" data-v-4bab43a2>${ssrInterpolate(unref(ui)("Les deux réponses sont très différentes : observe d’abord la construction complète."))}</small>`);
            } else {
              _push2(`<!---->`);
            }
            _push2(`</div>`);
          } else if (message.text && message.author === "coach" && message.answerLine) {
            _push2(`<span class="chat-message__text chat-message__text--emphasis" data-v-4bab43a2><!--[-->`);
            ssrRenderList(answerLineParts(message.text), (part, partIndex) => {
              _push2(`<span class="${ssrRenderClass({ "chat-answer-line": part.isLine })}" data-v-4bab43a2>${ssrInterpolate(part.text)}</span>`);
            });
            _push2(`<!--]--></span>`);
          } else if (message.text && message.author === "coach") {
            _push2(`<span class="${ssrRenderClass([{ "chat-message__text--emphasis": message.emphasis }, "chat-message__text"])}" data-v-4bab43a2>${unref(sanitizeCoachHtml)(message.text) ?? ""}</span>`);
          } else if (message.text && message.emphasis) {
            _push2(`<strong data-v-4bab43a2>${ssrInterpolate(message.text)}</strong>`);
          } else if (message.text) {
            _push2(`<span data-v-4bab43a2>${ssrInterpolate(message.text)}</span>`);
          } else {
            _push2(`<!---->`);
          }
          if (message.consultVerbId) {
            _push2(`<button type="button" class="chat-consult-verb-link" data-v-4bab43a2>${ssrInterpolate(unref(ui)("Consulter le verbe"))}</button>`);
          } else {
            _push2(`<!---->`);
          }
          if (unref(audioReadingEnabled) && message.spokenAnswer && unref(speechSupported)) {
            _push2(`<button type="button" class="${ssrRenderClass([{ "chat-hear-answer-button--icon-only": message.speechOnly }, "chat-hear-answer-button"])}"${ssrRenderAttr("aria-label", unref(speakingMessageId) === message.id ? unref(ui)("Arrêter la lecture") : unref(ui)("Entendre la réponse"))}${ssrRenderAttr("aria-pressed", unref(speakingMessageId) === message.id)} data-v-4bab43a2>`);
            _push2(ssrRenderComponent(unref(FontAwesomeIcon), {
              icon: unref(speakingMessageId) === message.id ? unref(faStop) : unref(faBullhorn),
              "aria-hidden": "true"
            }, null, _parent));
            if (!message.speechOnly) {
              _push2(`<span data-v-4bab43a2>${ssrInterpolate(unref(speakingMessageId) === message.id ? unref(ui)("Arrêter la lecture") : unref(ui)("Entendre la réponse"))}</span>`);
            } else {
              _push2(`<!---->`);
            }
            _push2(`</button>`);
          } else {
            _push2(`<!---->`);
          }
          if (message.media?.mediaType === "video") {
            _push2(`<video${ssrRenderAttr("src", message.media.filePath)}${ssrRenderAttr("aria-label", message.media.altText)} muted playsinline controls data-v-4bab43a2></video>`);
          } else if (message.media) {
            _push2(`<img class="${ssrRenderClass({ "chat-media--emoji": message.media.mediaType === "emoji" })}"${ssrRenderAttr("src", message.media.filePath)}${ssrRenderAttr("alt", message.media.altText)} data-v-4bab43a2>`);
          } else {
            _push2(`<!---->`);
          }
          if (message.identificationPrompt && message.questionIndex === unref(currentIndex) && !unref(isInfinitiveIdentificationExercise)) {
            _push2(`<div class="chat-identification-choices" data-v-4bab43a2>`);
            if (unref(activeExerciseKind) === "tense-identification" && unref(selectedIdentificationMode)) {
              _push2(`<div class="chat-tense-choice-step" data-v-4bab43a2><div class="chat-tense-choice-step__header" data-v-4bab43a2><button type="button" data-v-4bab43a2>← ${ssrInterpolate(unref(ui)("Modes"))}</button><strong data-v-4bab43a2>${ssrInterpolate(unref(ui)("Choisis le temps"))}</strong></div><div class="chat-tense-choices" role="group"${ssrRenderAttr("aria-label", unref(ui)("Choisis le temps"))} data-v-4bab43a2><!--[-->`);
              ssrRenderList(unref(selectedModeTenseRows), (row) => {
                _push2(`<div class="chat-tense-choice-row" data-v-4bab43a2>`);
                if (row.simple) {
                  _push2(`<button type="button"${ssrIncludeBooleanAttr(unref(waitingForNext) || unref(posingQuestion) || unref(deliveringFeedback)) ? " disabled" : ""} data-v-4bab43a2>${ssrInterpolate(unref(uiLabel)(row.simple.name))}</button>`);
                } else {
                  _push2(`<span aria-hidden="true" data-v-4bab43a2></span>`);
                }
                if (row.compound) {
                  _push2(`<button type="button"${ssrIncludeBooleanAttr(unref(waitingForNext) || unref(posingQuestion) || unref(deliveringFeedback)) ? " disabled" : ""} data-v-4bab43a2>${ssrInterpolate(unref(uiLabel)(row.compound.name))}</button>`);
                } else {
                  _push2(`<span aria-hidden="true" data-v-4bab43a2></span>`);
                }
                _push2(`</div>`);
              });
              _push2(`<!--]--></div></div>`);
            } else {
              _push2(`<div class="chat-mode-choices" role="group"${ssrRenderAttr("aria-label", unref(ui)("Choisis le mode"))} data-v-4bab43a2><!--[-->`);
              ssrRenderList(unref(displayedIdentificationModeChoices), (choice) => {
                _push2(`<button type="button"${ssrIncludeBooleanAttr(unref(waitingForNext) || unref(posingQuestion) || unref(deliveringFeedback)) ? " disabled" : ""} data-v-4bab43a2>${ssrInterpolate(choice.label)}</button>`);
              });
              _push2(`<!--]--></div>`);
            }
            _push2(`</div>`);
          } else {
            _push2(`<!---->`);
          }
          _push2(`</div>`);
          if (unref(coachMessageAudioEnabled) && coachMessageCanBeRead(message)) {
            _push2(`<button type="button" class="${ssrRenderClass([{ "is-error": unref(coachAudioErrorMessageId) === message.id }, "chat-message-audio-button"])}"${ssrRenderAttr("aria-label", unref(coachAudioPlayingMessageId) === message.id || unref(coachAudioLoadingMessageId) === message.id ? unref(ui)("Arrêter la lecture") : unref(ui)("Écouter le message du coach"))}${ssrRenderAttr("aria-pressed", unref(coachAudioPlayingMessageId) === message.id)}${ssrRenderAttr("title", unref(coachAudioErrorMessageId) === message.id ? unref(ui)("La lecture audio a échoué. Réessayer.") : void 0)} data-v-4bab43a2>`);
            _push2(ssrRenderComponent(unref(FontAwesomeIcon), {
              icon: unref(coachAudioLoadingMessageId) === message.id ? unref(faSpinner) : unref(coachAudioPlayingMessageId) === message.id ? unref(faStop) : unref(faVolume),
              spin: unref(coachAudioLoadingMessageId) === message.id,
              "aria-hidden": "true"
            }, null, _parent));
            _push2(`</button>`);
          } else {
            _push2(`<!---->`);
          }
          _push2(`</div>`);
        });
        _push2(`<!--]-->`);
        if (unref(finalSummaryPreparing)) {
          _push2(`<div class="chat-summary-loading" role="status" aria-live="polite" data-v-4bab43a2><span aria-hidden="true" data-v-4bab43a2></span><strong data-v-4bab43a2>${ssrInterpolate(unref(ui)("Création du bilan"))}</strong></div>`);
        } else {
          _push2(`<!---->`);
        }
        if (unref(finalSummaryVisible)) {
          _push2(`<section class="chat-summary-tool" aria-labelledby="chat-summary-title" data-v-4bab43a2><header data-v-4bab43a2><div data-v-4bab43a2><h3 id="chat-summary-title" data-v-4bab43a2>${ssrInterpolate(unref(ui)("Bilan du défi"))}</h3></div><strong data-v-4bab43a2>${ssrInterpolate(unref(score))} %</strong></header><ol class="chat-summary-list" data-v-4bab43a2><!--[-->`);
          ssrRenderList(unref(attemptSummaries), (item) => {
            _push2(`<li class="${ssrRenderClass([`is-${item.answerWasHeard ? "heard" : item.status}`, { "is-help-selected": unref(helpOpen) && item.questionIndex === unref(helpQuestionIndex) }])}" style="${ssrRenderStyle({ "--summary-item-index": `${item.index - 1}` })}" role="button" tabindex="0"${ssrRenderAttr("aria-label", unref(ui)("Voir l’aide de la question {number} : {question}", { number: item.index, question: item.questionLabel }))} data-v-4bab43a2><span class="chat-summary-list__status" aria-hidden="true" data-v-4bab43a2>${ssrInterpolate(item.answerWasHeard ? "🔊" : item.status === "correct" ? "✓" : "×")}</span><div data-v-4bab43a2><div class="chat-summary-question-row" data-v-4bab43a2><strong class="chat-summary-list__question" data-v-4bab43a2><span data-v-4bab43a2>${ssrInterpolate(unref(ui)("Question"))} ${ssrInterpolate(item.index)}</span><span data-v-4bab43a2>${ssrInterpolate(item.questionLabel)}</span></strong>`);
            if (item.verbId) {
              _push2(`<button type="button" class="chat-summary-consult-link" data-v-4bab43a2>${ssrInterpolate(unref(ui)("Consulter"))}</button>`);
            } else {
              _push2(`<!---->`);
            }
            _push2(`</div>`);
            if (item.identificationForm) {
              _push2(`<blockquote class="chat-summary-list__citation" data-v-4bab43a2><p data-v-4bab43a2><span data-v-4bab43a2>${ssrInterpolate(item.identificationForm.before)}</span><mark data-v-4bab43a2>${ssrInterpolate(item.identificationForm.target)}</mark><span data-v-4bab43a2>${ssrInterpolate(item.identificationForm.after)}</span></p>`);
              if (item.literaryCitation) {
                _push2(`<footer data-v-4bab43a2>${ssrInterpolate(item.literaryCitation.author)}, <cite data-v-4bab43a2>${ssrInterpolate(item.literaryCitation.work)}</cite></footer>`);
              } else {
                _push2(`<!---->`);
              }
              _push2(`</blockquote>`);
            } else {
              _push2(`<!---->`);
            }
            if (item.errorDetails.length) {
              _push2(ssrRenderComponent(LearnerErrorFeedback, {
                details: item.errorDetails,
                compact: ""
              }, null, _parent));
            } else {
              _push2(`<!---->`);
            }
            _push2(`<dl data-v-4bab43a2><div data-v-4bab43a2><dt data-v-4bab43a2>${ssrInterpolate(unref(ui)("Réponse donnée"))}</dt><dd data-v-4bab43a2>${ssrInterpolate(item.learnerAnswer)}</dd></div><div data-v-4bab43a2><dt data-v-4bab43a2>${ssrInterpolate(unref(ui)("Bonne réponse"))}</dt><dd data-v-4bab43a2>${ssrInterpolate(item.expectedAnswer)}</dd></div></dl></div></li>`);
          });
          _push2(`<!--]--></ol><footer data-v-4bab43a2><strong data-v-4bab43a2>${ssrInterpolate(unref(correctCount))} / ${ssrInterpolate(unref(attempts).length)}</strong><span data-v-4bab43a2>${ssrInterpolate(unref(correctCount) === 1 ? unref(ui)("réponse juste") : unref(ui)("réponses justes"))}</span></footer></section>`);
        } else {
          _push2(`<!---->`);
        }
        if (unref(finalSummaryVisible)) {
          _push2(`<div class="chat-message-row chat-message-row--coach" data-v-4bab43a2><div class="chat-message chat-message--coach chat-restart-prompt" data-v-4bab43a2><span data-v-4bab43a2>${ssrInterpolate(unref(restartCoachMessage).text)}</span><div class="chat-restart-prompt__actions" data-v-4bab43a2><button type="button" class="chat-restart-prompt__same"${ssrIncludeBooleanAttr(unref(regeneratingQuestions)) ? " disabled" : ""} data-v-4bab43a2><span aria-hidden="true" data-v-4bab43a2>↻</span>${ssrInterpolate(unref(ui)("Avec les mêmes questions"))}</button><button type="button" class="chat-restart-prompt__new"${ssrIncludeBooleanAttr(unref(regeneratingQuestions)) ? " disabled" : ""} data-v-4bab43a2><span aria-hidden="true" data-v-4bab43a2>↻</span>${ssrInterpolate(unref(regeneratingQuestions) ? unref(ui)("Préparation…") : unref(ui)("Avec d’autres questions"))}</button>`);
          if (__props.canSaveChallenge) {
            _push2(`<button type="button" class="chat-restart-prompt__challenge-share"${ssrIncludeBooleanAttr(unref(regeneratingQuestions)) ? " disabled" : ""} data-v-4bab43a2><span aria-hidden="true" data-v-4bab43a2>`);
            _push2(ssrRenderComponent(unref(FontAwesomeIcon), { icon: unref(faArrowUpFromBracket) }, null, _parent));
            _push2(`</span>${ssrInterpolate(unref(ui)("Enregistrer / partager ce défi"))}</button>`);
          } else {
            _push2(`<!---->`);
          }
          _push2(`<button type="button" class="chat-restart-prompt__share"${ssrIncludeBooleanAttr(unref(regeneratingQuestions)) ? " disabled" : ""} data-v-4bab43a2><span aria-hidden="true" data-v-4bab43a2>`);
          _push2(ssrRenderComponent(unref(FontAwesomeIcon), { icon: unref(faArrowUpFromBracket) }, null, _parent));
          _push2(`</span>${ssrInterpolate(unref(ui)("Partager mon bilan"))}</button><button type="button" class="chat-restart-prompt__print"${ssrIncludeBooleanAttr(unref(regeneratingQuestions)) ? " disabled" : ""} data-v-4bab43a2><span aria-hidden="true" data-v-4bab43a2>`);
          _push2(ssrRenderComponent(unref(FontAwesomeIcon), { icon: unref(faPrint) }, null, _parent));
          _push2(`</span>${ssrInterpolate(unref(ui)("Imprimer mon bilan"))}</button><button type="button" class="chat-restart-prompt__quit"${ssrIncludeBooleanAttr(unref(regeneratingQuestions)) ? " disabled" : ""} data-v-4bab43a2>${ssrInterpolate(unref(ui)("Quitter le chat"))}</button></div>`);
          if (unref(restartError)) {
            _push2(`<small class="chat-restart-prompt__error" role="alert" data-v-4bab43a2>${ssrInterpolate(unref(restartError))}</small>`);
          } else {
            _push2(`<!---->`);
          }
          _push2(`</div>`);
          if (unref(coachMessageAudioEnabled)) {
            _push2(`<button type="button" class="${ssrRenderClass([{ "is-error": unref(coachAudioErrorMessageId) === unref(restartCoachMessage).id }, "chat-message-audio-button"])}"${ssrRenderAttr("aria-label", unref(coachAudioPlayingMessageId) === unref(restartCoachMessage).id || unref(coachAudioLoadingMessageId) === unref(restartCoachMessage).id ? unref(ui)("Arrêter la lecture") : unref(ui)("Écouter le message du coach"))}${ssrRenderAttr("aria-pressed", unref(coachAudioPlayingMessageId) === unref(restartCoachMessage).id)}${ssrRenderAttr("title", unref(coachAudioErrorMessageId) === unref(restartCoachMessage).id ? unref(ui)("La lecture audio a échoué. Réessayer.") : void 0)} data-v-4bab43a2>`);
            _push2(ssrRenderComponent(unref(FontAwesomeIcon), {
              icon: unref(coachAudioLoadingMessageId) === unref(restartCoachMessage).id ? unref(faSpinner) : unref(coachAudioPlayingMessageId) === unref(restartCoachMessage).id ? unref(faStop) : unref(faVolume),
              spin: unref(coachAudioLoadingMessageId) === unref(restartCoachMessage).id,
              "aria-hidden": "true"
            }, null, _parent));
            _push2(`</button>`);
          } else {
            _push2(`<!---->`);
          }
          _push2(`</div>`);
        } else {
          _push2(`<!---->`);
        }
        _push2(`</div>`);
        if (!unref(finished)) {
          _push2(`<form class="chat-composer" data-v-4bab43a2>`);
          if (unref(currentInputGuidance)) {
            _push2(`<p id="chat-answer-guidance" class="chat-composer__guidance" data-v-4bab43a2>${ssrInterpolate(unref(currentInputGuidance))}</p>`);
          } else {
            _push2(`<!---->`);
          }
          if (unref(usesCifFleSupport) && !unref(isInfinitiveIdentificationExercise)) {
            _push2(`<div class="chat-composer__help-actions" role="group"${ssrRenderAttr("aria-label", unref(ui)("Aide pour cette question"))} data-v-4bab43a2><button type="button"${ssrIncludeBooleanAttr(unref(waitingForNext) || unref(posingQuestion) || unref(deliveringFeedback) || unref(revealedQuestionIndexes).has(unref(currentIndex))) ? " disabled" : ""} data-v-4bab43a2>${ssrInterpolate(unref(ui)("Voir la réponse"))}</button></div>`);
          } else {
            _push2(`<!---->`);
          }
          _push2(`<div class="${ssrRenderClass([{ "has-prefix": unref(providedAnswerPrefix) }, "chat-answer-control"])}" data-v-4bab43a2>`);
          if (unref(providedAnswerPrefix)) {
            _push2(`<span class="chat-answer-control__prefix" data-v-4bab43a2>${ssrInterpolate(unref(providedAnswerPrefix))}</span>`);
          } else {
            _push2(`<!---->`);
          }
          _push2(`<input id="chat-answer"${ssrRenderAttr("value", unref(answer))} type="text" autocomplete="off"${ssrRenderAttr("aria-describedby", unref(currentInputGuidance) ? "chat-answer-guidance" : void 0)}${ssrRenderAttr("aria-label", unref(ui)("Ta réponse"))}${ssrIncludeBooleanAttr(unref(waitingForNext)) ? " disabled" : ""}${ssrRenderAttr("placeholder", unref(currentSubjectMustBeTyped) ? unref(currentAnswerPlaceholder) : unref(chatAnswerPlaceholder))} data-v-4bab43a2></div><button type="submit"${ssrIncludeBooleanAttr(unref(waitingForNext) || unref(posingQuestion) || unref(deliveringFeedback) || !unref(answer).trim()) ? " disabled" : ""} data-v-4bab43a2>${ssrInterpolate(unref(posingQuestion) ? unref(ui)("Question…") : unref(deliveringFeedback) ? unref(ui)("Réponse…") : unref(waitingForNext) ? unref(ui)("Suite…") : unref(ui)("Envoyer"))}</button></form>`);
        } else {
          _push2(`<!---->`);
        }
        if (unref(helpOpen) && unref(helpQuestionIndex) !== null) {
          _push2(`<button type="button" class="${ssrRenderClass([{ "chat-latest-help--above-composer": !unref(finished) }, "chat-latest-help"])}"${ssrRenderAttr("aria-label", unref(finished) ? unref(ui)("Revenir à l’aide de la dernière question") : unref(ui)("Revenir à l’aide de la question actuelle"))}${ssrRenderAttr("title", unref(finished) ? unref(ui)("Voir l’aide de la dernière question") : unref(ui)("Voir l’aide de la question actuelle"))} data-v-4bab43a2><span aria-hidden="true" data-v-4bab43a2>↓</span></button>`);
        } else {
          _push2(`<!---->`);
        }
        if (unref(closeConfirmationOpen)) {
          _push2(`<div class="chat-close-confirmation" data-v-4bab43a2><section role="alertdialog" aria-modal="true"${ssrRenderAttr("aria-label", unref(ui)("Quitter le chat ?"))} data-v-4bab43a2><div class="chat-close-confirmation__actions" data-v-4bab43a2><button class="secondary-button" type="button" data-v-4bab43a2>${ssrInterpolate(unref(ui)("Continuer l’exercice"))}</button><button class="primary-button chat-close-confirmation__leave" type="button" data-v-4bab43a2>${ssrInterpolate(unref(ui)("Quitter"))}</button></div></section></div>`);
        } else {
          _push2(`<!---->`);
        }
        _push2(`</section><template>`);
        if (unref(helpOpen) && unref(helpIsInfinitive) && unref(helpQuestion)) {
          _push2(ssrRenderComponent(InfinitiveCoachHelp, {
            question: unref(helpQuestion),
            "question-number": (unref(helpQuestionIndex) ?? unref(currentIndex)) + 1,
            coach: __props.coach,
            "learning-support-mode": unref(usesCifFleSupport) ? "cif-fle" : "normal",
            verbs: __props.helpVerbs || __props.verbs,
            "allow-answer": unref(infinitiveHelpAllowsAnswer),
            "feedback-context": unref(helpFeedbackContext),
            onChangeCoach: changeCoachFromHelp,
            onRevealAnswer: markInfinitiveAnswerRevealed,
            corrected: unref(attempts).some((attempt) => attempt.question === unref(helpQuestion)),
            onClose: closeHelp
          }, null, _parent));
        } else if (unref(helpOpen) && (unref(targetedHelp) || unref(usesIdentificationHelp))) {
          _push2(ssrRenderComponent(_component_CoachHelpPanel, {
            "active-coach": __props.coach,
            "help-approach": unref(selectedCoachHelpProfile).id,
            blocks: unref(helpBlocks),
            values: unref(helpValues),
            "header-title": "{helpTitle}",
            "header-description": unref(helpProgressionDescription),
            "question-number": (unref(helpQuestionIndex) ?? unref(currentIndex)) + 1,
            "coach-color": __props.coach.themeColor,
            "feedback-context": unref(helpFeedbackContext),
            "revealed-answers": unref(revealedHelpAnswers),
            "include-automatic-orthography": !unref(usesIdentificationHelp) && !unref(usesAllophoneHelp) && !unref(usesAllophoneAdvice),
            "enable-automatic-audit": !unref(usesIdentificationHelp) && !unref(usesAllophoneHelp) && !unref(usesAllophoneAdvice),
            "consult-verb-id": unref(helpConsultVerbId),
            "consult-verb-label": unref(helpConsultVerbLabel),
            "allophone-mode": unref(usesAllophoneHelp),
            "allophone-definition": unref(helpDefinition),
            "allophone-tenses": __props.tenses,
            "allophone-coach-id": __props.coach.id,
            "allophone-audio-enabled": unref(coachMessageAudioEnabled),
            onContentScroll: restartHelpReminderTimer,
            onUserScroll: trackHelpScroll,
            onConsultVerb: openVerbConsultation,
            onChangeCoach: changeCoachFromHelp,
            onClose: closeHelp
          }, null, _parent));
        } else {
          _push2(`<!---->`);
        }
        _push2(`</template></div>`);
        if (unref(printSummaryOpen) && unref(printSummaryComponent)) {
          ssrRenderVNode(_push2, createVNode(resolveDynamicComponent(unref(printSummaryComponent)), {
            items: unref(attemptSummaries),
            score: unref(score),
            "correct-count": unref(correctCount),
            verbs: __props.verbs.map((verb) => verb.infinitif),
            tenses: __props.tenses.map((tense) => ({ name: tense.name, mode: tense.mode?.name })),
            onClose: ($event) => printSummaryOpen.value = false
          }, null), _parent);
        } else {
          _push2(`<!---->`);
        }
        if (unref(shareSummaryOpen)) {
          _push2(ssrRenderComponent(ShareExerciseSummaryDialog, {
            presentation: "chat",
            items: unref(attemptSummaries),
            verbs: __props.verbs.map((verb) => verb.infinitif),
            tenses: __props.tenses.map((tense) => ({ name: tense.name, mode: tense.mode?.name })),
            onClose: ($event) => shareSummaryOpen.value = false
          }, null, _parent));
        } else {
          _push2(`<!---->`);
        }
        if (unref(consultationVerbId) !== null) {
          _push2(ssrRenderComponent(VerbConsultationModal, {
            "verb-id": unref(consultationVerbId),
            "header-color": __props.coach.themeColor,
            onClose: closeVerbConsultation
          }, null, _parent));
        } else {
          _push2(`<!---->`);
        }
        _push2(`</div>`);
      }, "body", false, _parent);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/exercise/ChatExercise.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const ChatExercise = /* @__PURE__ */ Object.assign(_export_sfc(_sfc_main, [["__scopeId", "data-v-4bab43a2"]]), { __name: "ExerciseChatExercise" });

export { ChatExercise as default };
//# sourceMappingURL=ChatExercise-CYufvIYS.mjs.map
