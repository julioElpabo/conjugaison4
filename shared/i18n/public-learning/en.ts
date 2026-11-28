import type { LessonTranslations } from './types'

export default {
  'indicatif:present': {
    uses: ['An action happening now', 'A habit or repeated action', 'A general truth'],
    contexts: ['The person describes the action at the very moment of speaking.', '“Chaque matin” indicates a habit.', 'This is a general scientific fact.'],
    reasons: ['The indicative presents the action as real; the present places it at the time of speaking.', 'The present suits an action that is repeated regularly.', 'The present expressing a general truth is not tied to a specific moment.'],
  },
  'indicatif:imparfait': {
    uses: ['The setting and circumstances of a story', 'A past habit', 'An ongoing action that is interrupted'],
    contexts: ['The narrator sets the scene before the events.', '“Tous les mercredis” indicates repetition in the past.', 'The preparation was already in progress when the call came.'],
    reasons: ['The imparfait describes a lasting state in the background of the story.', 'The imparfait expresses a past habit without precise boundaries.', 'The imparfait describes the ongoing action; the passé composé marks the event that interrupts it.'],
  },
  'indicatif:passe-compose': {
    uses: ['A completed event', 'A sequence of foreground actions', 'A result still visible now'],
    contexts: ['The sending is complete and the time is identified.', 'The actions move the story forward one after another.', 'The past loss has a present consequence.'],
    reasons: ['The indicative asserts the fact; the passé composé presents the action as completed.', 'The passé composé suits successive events in the foreground.', 'The passé composé naturally connects the completed event to its present result.'],
  },
  'indicatif:plus-que-parfait': {
    uses: ['An action before another past action', 'A cause that had already occurred', 'A flashback in a story'],
    contexts: ['Buying the tickets comes before the arrival of the train.', 'Receiving the reply explains a state felt afterwards.', 'The story looks back to an earlier period.'],
    reasons: ['The plus-que-parfait clearly shows which of two past events came first.', 'This tense presents the cause as completed before its past consequence.', 'The plus-que-parfait introduces a flashback from the point being narrated.'],
  },
  'indicatif:passe-simple': {
    uses: ['The main actions in a written story', 'A brief, bounded event', 'A sequence of completed actions'],
    contexts: ['A written story links two brief actions.', '“Soudain” announces a sudden break.', 'Several successive stages structure the story.'],
    reasons: ['The passé simple moves the story forward through completed events.', 'The passé simple sets this event apart from the background described in the imparfait.', 'Each verb in the passé simple presents a complete stage.'],
  },
  'indicatif:passe-anterieur': {
    uses: ['An action immediately before one in the passé simple', 'An action completed before the next events in a story', 'Clauses introduced by quand, dès que or après que'],
    contexts: ['Closing the door is fully completed before leaving.', 'The start waits until their arrival is complete.', 'Rereading necessarily precedes signing.'],
    reasons: ['The passé antérieur orders two closely linked actions in a story told in the passé simple.', 'This tense stresses that the first action is completed before the second.', 'In this written register, the passé antérieur marks that immediately preceding action.'],
  },
  'indicatif:futur-simple': {
    uses: ['A prediction', 'A promise or commitment', 'A future event with a specified time'],
    contexts: ['“Demain” clearly places the departure after the present moment.', 'The person makes a commitment for later.', 'This is a prediction based on information.'],
    reasons: ['The indicative announces the departure as planned; the futur simple places it in the future.', 'The futur simple gives the promise a direct, assured quality.', 'The future suits an expected event that has not yet happened.'],
  },
  'indicatif:futur-anterieur': {
    uses: ['An action completed before another future action', 'A result assessed at a deadline', 'A supposition about a past event'],
    contexts: ['Finishing the preparation will come before the arrival.', 'A future deadline is used to assess the result.', 'The speaker offers a probable explanation for a present situation.'],
    reasons: ['The futur antérieur marks completion before the second future reference point.', 'This tense presents the distance as fully covered by that future moment.', 'The futur antérieur can express a supposition about what has happened.'],
  },
  'indicatif:futur-proche': {
    uses: ['An imminent action', 'An intention already decided on', 'A visible consequence'],
    contexts: ['The situation shows that the fall is imminent.', 'The project has been decided on and prepared.', 'The clouds are a sign observable right now.'],
    reasons: ['The futur proche directly links the prediction to present evidence.', 'This form suits a concrete intention close to the present.', 'Choosing the futur proche stresses the expected consequence of the present evidence.'],
  },
  'subjonctif:present': {
    uses: ['A necessity', 'A wish or intention', 'A doubt or feeling'],
    contexts: ['“Il faut que” expresses a necessity.', 'Success is desired, but is not presented as a fact.', 'The speaker does not consider her knowledge certain.'],
    reasons: ['The necessity requires the subjunctive; the present refers to an arrival that has not yet happened.', 'The wish triggers the present subjunctive.', 'The doubt leads to using the subjunctive rather than the indicative.'],
  },
  'subjonctif:passe': {
    uses: ['A judgement about a completed action', 'Regret or emotion connected to the past', 'Doubt about an earlier event'],
    contexts: ['The success has already happened and causes a present emotion.', 'The departure is complete before the regret is expressed.', 'The possible receipt of the message comes before the current doubt.'],
    reasons: ['The feeling calls for the subjunctive, and the earlier timing requires its past form.', 'The past subjunctive combines a subjective view with a completed action.', 'Doubt requires the subjunctive; the past form places receipt before that doubt.'],
  },
  'subjonctif:imparfait': {
    uses: ['Literary tense agreement after a past-tense verb', 'A wish or necessity in a formal narrative', 'An uncompleted action viewed from the past'],
    contexts: ['The story is in the past and uses a literary register.', 'A past necessity concerns a departure that was still to come at that time.', 'A fear is reported in a past narrative.'],
    reasons: ['The intention requires the subjunctive; the imparfait follows formal tense agreement with “voulait”.', 'The imperfect subjunctive places this dependent action within a past viewpoint.', 'Fear calls for the subjunctive, and the literary register selects the imperfect.'],
  },
  'subjonctif:plus-que-parfait': {
    uses: ['An earlier action dependent on a past feeling', 'Doubt or regret in a formal narrative', 'Literary tense agreement'],
    contexts: ['The departure precedes the regret; both are in the past.', 'The past doubt concerns an even earlier understanding.', 'The acceptance had already occurred when he felt this joy.'],
    reasons: ['The subjunctive conveys regret, and the pluperfect marks the earlier timing.', 'The compound form orders the two moments in a literary register.', 'The emotion requires the subjunctive; the earlier timing calls for the pluperfect.'],
  },
  'conditionnel:present': {
    uses: ['The consequence of a condition', 'A polite request', 'Unconfirmed information'],
    contexts: ['Coming depends on a condition that is not fulfilled.', 'The person makes a request without giving a direct order.', 'The source is given, but the information is not confirmed.'],
    reasons: ['The conditional presents the consequence as merely possible.', 'The conditional softens the request and makes it more polite.', 'The conditional signals the speaker’s distance from the announcement.'],
  },
  'conditionnel:passe-premiere-forme': {
    uses: ['The unreal consequence of a past condition', 'Regret or reproach', 'Unconfirmed information about the past'],
    contexts: ['The invitation was not received, so the visit did not happen.', 'The speaker reproaches someone for an action not taken.', 'The information is circulating, but still needs checking.'],
    reasons: ['The past conditional expresses a consequence that did not happen in the past.', 'This form gives a retrospective judgement on a past possibility.', 'The past conditional signals caution about an event said to have happened.'],
  },
  'conditionnel:passe-deuxieme-forme': {
    uses: ['An unreal past consequence in literary style', 'Regret in a formal narrative', 'A stylistic variant of the past conditional'],
    contexts: ['The request was not made; the acceptance remains imaginary.', 'The storm prevented a planned departure.', 'The wish was not fulfilled in the past.'],
    reasons: ['The second form expresses an unreal past situation with a literary tone.', 'The unreal context calls for the past conditional; this form marks a formal register.', 'The literary form here stresses regret over a lost possibility.'],
  },
  'imperatif:present': {
    uses: ['An order or prohibition', 'Advice', 'An invitation or instruction'],
    contexts: ['The speaker directly asks one person to act.', 'A teacher advises several pupils or addresses one person formally.', 'The person includes themself in the proposal.'],
    reasons: ['The imperative suits the instruction, and the present aims at immediate action.', 'The imperative can give advice without expressing an authoritarian order.', 'The “nous” form turns the imperative into a collective invitation.'],
  },
  'imperatif:passe': {
    uses: ['A task to finish before a given time', 'An instruction focused on a result', 'An instruction requiring earlier completion'],
    contexts: ['By noon, the result must already have been achieved.', 'The return must be complete when night begins.', 'The speaker includes themself in a collective task to finish.'],
    reasons: ['The imperative gives the instruction; its past form stresses completion before the deadline.', 'The past imperative places the action before this future reference point.', 'The compound form specifies the result expected before the arrival.'],
  },
  'participe:present': {
    uses: ['Describing a noun through an action', 'Expressing two simultaneous actions', 'Shortening a relative clause'],
    contexts: ['The group is defined by the action of knowing.', 'Seeing the rain accompanies and motivates the return.', 'The action directly describes the noun “eau”.'],
    reasons: ['The present participle replaces “qui connaissent” here and remains invariable.', 'The non-finite form connects the two actions without another complete clause.', 'The present participle retains a verbal function and does not agree like an adjective.'],
  },
  'participe:passe': {
    uses: ['Forming a compound tense', 'Describing the result of an action', 'Forming the passive voice'],
    contexts: ['“Terminé” completes the auxiliary avoir.', '“Ouvertes” describes the state of the windows.', 'The sentence focuses on the road affected by the action.'],
    reasons: ['The past participle is used here to form the passé composé.', 'Used as an adjective, the participle agrees with the feminine plural noun.', 'Être and the past participle form the passive voice; “bloquée” agrees with “route”.'],
  },
  'participe:gerondif-present': {
    uses: ['Two simultaneous actions', 'Manner or means', 'A condition'],
    contexts: ['The same person listens and works at the same time.', 'Practice is the means of making progress.', 'Leaving immediately is the condition for arriving on time.'],
    reasons: ['The gérondif marks simultaneous actions with a shared subject.', 'The gérondif here answers the question “how?”.', 'The gérondif expresses a condition without a clause introduced by “si”.'],
  },
  'participe:gerondif-passe': {
    uses: ['An action completed before the main action', 'A cause arising from an earlier event', 'An earlier action that leads to a result'],
    contexts: ['She finishes first, then she can join the group.', 'The departure comes before the journey without traffic jams.', 'The checking is complete before its reassuring effect.'],
    reasons: ['The past gérondif marks the earlier timing and explains the possibility that follows.', 'The past form presents this earlier choice as the cause of the result.', 'The past gérondif links the prior action to the result, with the same subject “il”.'],
  },
} satisfies LessonTranslations
