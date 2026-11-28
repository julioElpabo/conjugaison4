import type { LessonTranslations } from './types'

export default {
  'indicatif:present': {
    uses: ['Un’azione in corso adesso', 'Un’abitudine o una ripetizione', 'Una verità generale'],
    contexts: ['La persona descrive il gesto nel momento stesso in cui parla.', '« Chaque matin » indica un’abitudine.', 'Si tratta di un fatto scientifico generale.'],
    reasons: ['L’indicativo presenta il gesto come reale; il presente lo rende simultaneo al momento in cui si parla.', 'Il presente è adatto a un’azione che si ripete regolarmente.', 'Il presente di verità generale non dipende da un momento preciso.'],
  },
  'indicatif:imparfait': {
    uses: ['L’ambientazione e le circostanze di un racconto', 'Un’abitudine passata', 'Un’azione in corso che viene interrotta'],
    contexts: ['Il narratore presenta l’ambientazione prima degli eventi.', '« Tous les mercredis » indica una ripetizione nel passato.', 'La preparazione era già in corso al momento della telefonata.'],
    reasons: ['L’imparfait descrive uno stato duraturo sullo sfondo del racconto.', 'L’imparfait esprime un’abitudine passata senza limiti precisi.', 'L’imparfait descrive l’azione in corso; il passé composé segnala l’evento che la interrompe.'],
  },
  'indicatif:passe-compose': {
    uses: ['Un evento concluso', 'Una sequenza di azioni in primo piano', 'Un risultato ancora visibile adesso'],
    contexts: ['L’invio è concluso e il momento è indicato.', 'Le azioni fanno avanzare il racconto una dopo l’altra.', 'La perdita passata ha una conseguenza presente.'],
    reasons: ['L’indicativo afferma il fatto; il passé composé presenta l’azione come compiuta.', 'Il passé composé è adatto agli eventi successivi in primo piano.', 'Il passé composé collega naturalmente l’evento compiuto al suo risultato attuale.'],
  },
  'indicatif:plus-que-parfait': {
    uses: ['Un’azione anteriore a un’altra azione passata', 'Una causa già realizzata', 'Un ritorno al passato in un racconto'],
    contexts: ['L’acquisto precede l’arrivo del treno.', 'La ricezione della risposta spiega uno stato provato in seguito.', 'Il racconto ritorna a un periodo precedente.'],
    reasons: ['Il plus-que-parfait indica chiaramente l’anteriorità fra due fatti passati.', 'Questo tempo presenta la causa come compiuta prima della sua conseguenza passata.', 'Il plus-que-parfait introduce un ritorno al passato rispetto al momento narrato.'],
  },
  'indicatif:passe-simple': {
    uses: ['Le azioni principali di un racconto scritto', 'Un evento breve e delimitato', 'Una successione di azioni concluse'],
    contexts: ['Un racconto scritto collega due azioni brevi.', '« Soudain » annuncia un’interruzione improvvisa.', 'Diverse tappe successive strutturano il racconto.'],
    reasons: ['Il passé simple fa progredire la storia attraverso eventi compiuti.', 'Il passé simple distingue questo evento dallo sfondo descritto all’imparfait.', 'Ogni verbo al passé simple presenta una tappa completa.'],
  },
  'indicatif:passe-anterieur': {
    uses: ['Un’azione immediatamente anteriore a una al passé simple', 'Un’azione compiuta prima della continuazione del racconto', 'Proposizioni introdotte da quand, dès que o après que'],
    contexts: ['La chiusura della porta è completamente terminata prima della partenza.', 'L’inizio attende che il loro arrivo sia compiuto.', 'La rilettura precede necessariamente la firma.'],
    reasons: ['Il passé antérieur ordina due azioni ravvicinate in un racconto al passé simple.', 'Questo tempo sottolinea che la prima azione è compiuta prima della seconda.', 'In questo registro scritto, il passé antérieur indica l’anteriorità immediata.'],
  },
  'indicatif:futur-simple': {
    uses: ['Una previsione', 'Una promessa o un impegno', 'Un evento futuro con un riferimento temporale'],
    contexts: ['« Demain » colloca chiaramente la partenza dopo il momento presente.', 'La persona assume un impegno per più tardi.', 'Si tratta di una previsione basata su informazioni.'],
    reasons: ['L’indicativo annuncia la partenza come prevista; il futur simple la colloca nel futuro.', 'Il futur simple dà alla promessa un valore diretto e sicuro.', 'Il futuro è adatto a un fatto atteso ma non ancora realizzato.'],
  },
  'indicatif:futur-anterieur': {
    uses: ['Un’azione compiuta prima di un’altra azione futura', 'Un bilancio a una scadenza', 'Una supposizione su un fatto passato'],
    contexts: ['La fine della preparazione precederà l’arrivo.', 'Ci si colloca a una scadenza per fare un bilancio.', 'Chi parla formula una spiegazione probabile di una situazione presente.'],
    reasons: ['Il futur antérieur indica il compimento prima del secondo riferimento futuro.', 'Questo tempo presenta la distanza come interamente percorsa in quel momento futuro.', 'Il futur antérieur può esprimere una supposizione su quanto è accaduto.'],
  },
  'indicatif:futur-proche': {
    uses: ['Un’azione imminente', 'Un’intenzione già decisa', 'Una conseguenza visibile'],
    contexts: ['La situazione mostra che la caduta è imminente.', 'Il progetto è deciso e preparato.', 'Le nuvole sono un segnale osservabile adesso.'],
    reasons: ['Il futur proche collega direttamente la previsione agli indizi presenti.', 'Questa forma è adatta a un’intenzione concreta vicina al presente.', 'La scelta del futur proche sottolinea la conseguenza attesa degli indizi presenti.'],
  },
  'subjonctif:present': {
    uses: ['Una necessità', 'Un desiderio o una volontà', 'Un dubbio o un sentimento'],
    contexts: ['« Il faut que » esprime una necessità.', 'Il successo è desiderato, ma non è presentato come un fatto.', 'Chi parla non considera certa la sua conoscenza.'],
    reasons: ['La necessità richiede il congiuntivo; il presente riguarda una venuta non ancora realizzata.', 'Il desiderio richiede il subjonctif présent.', 'Il dubbio porta a usare il congiuntivo anziché l’indicativo.'],
  },
  'subjonctif:passe': {
    uses: ['Un giudizio su un’azione conclusa', 'Un rimpianto o un’emozione legati al passato', 'Un dubbio su un fatto anteriore'],
    contexts: ['Il successo è già avvenuto e provoca un’emozione presente.', 'La partenza è conclusa prima del rimpianto espresso.', 'L’eventuale ricezione precede il dubbio attuale.'],
    reasons: ['Il sentimento richiede il congiuntivo e l’anteriorità esige la sua forma passata.', 'Il subjonctif passé combina il punto di vista soggettivo e l’azione compiuta.', 'Il dubbio richiede il congiuntivo; il passato colloca la ricezione prima del dubbio.'],
  },
  'subjonctif:imparfait': {
    uses: ['La concordanza letteraria dopo un verbo al passato', 'Un desiderio o una necessità in un racconto formale', 'Un’azione non compiuta vista dal passato'],
    contexts: ['Il racconto è al passato e adotta un registro letterario.', 'Una necessità passata riguarda una partenza ancora futura in quel momento.', 'Una paura è riferita in un racconto al passato.'],
    reasons: ['La volontà richiede il congiuntivo; l’imparfait rispetta la concordanza formale con « voulait ».', 'Il subjonctif imparfait colloca l’azione dipendente dal punto di vista del passato.', 'La paura richiede il congiuntivo e il registro letterario sceglie l’imparfait.'],
  },
  'subjonctif:plus-que-parfait': {
    uses: ['Un’azione anteriore dipendente da un sentimento passato', 'Un dubbio o un rimpianto in un racconto formale', 'La concordanza letteraria dei tempi'],
    contexts: ['La partenza precede il rimpianto, entrambi nel passato.', 'Il dubbio passato riguarda una comprensione ancora anteriore.', 'L’accettazione era già avvenuta quando ha provato quella gioia.'],
    reasons: ['Il congiuntivo esprime il rimpianto e il plus-que-parfait indica l’anteriorità.', 'La forma composta ordina i due momenti in un registro letterario.', 'L’emozione richiede il congiuntivo; l’anteriorità richiede il plus-que-parfait.'],
  },
  'conditionnel:present': {
    uses: ['La conseguenza di una condizione', 'Una richiesta cortese', 'Un’informazione non confermata'],
    contexts: ['La venuta dipende da una condizione non soddisfatta.', 'La persona formula una richiesta senza dare un ordine diretto.', 'La fonte è citata, ma l’informazione non è confermata.'],
    reasons: ['Il condizionale presenta la conseguenza come soltanto possibile.', 'Il condizionale attenua la richiesta e la rende più cortese.', 'Il condizionale indica la distanza di chi parla rispetto alla notizia.'],
  },
  'conditionnel:passe-premiere-forme': {
    uses: ['La conseguenza irreale di una condizione passata', 'Un rimpianto o un rimprovero', 'Un’informazione passata non confermata'],
    contexts: ['L’invito non è stato ricevuto e quindi la visita non è avvenuta.', 'Chi parla rimprovera un’azione non compiuta.', 'L’informazione circola, ma resta da verificare.'],
    reasons: ['Il conditionnel passé esprime una conseguenza non realizzata nel passato.', 'Questa forma dà un giudizio retrospettivo su una possibilità passata.', 'Il conditionnel passé segnala una riserva su un evento che si suppone avvenuto.'],
  },
  'conditionnel:passe-deuxieme-forme': {
    uses: ['Una conseguenza passata irreale in stile letterario', 'Un rimpianto in un racconto formale', 'Una variante stilistica del conditionnel passé'],
    contexts: ['La richiesta non è stata fatta; l’accettazione resta immaginaria.', 'Il temporale ha impedito una partenza prevista.', 'Il desiderio non è stato realizzato nel passato.'],
    reasons: ['La seconda forma esprime l’irrealtà del passato con una tonalità letteraria.', 'Il contesto irreale richiede il conditionnel passé; questa forma indica un registro formale.', 'La forma letteraria sottolinea qui il rimpianto per una possibilità perduta.'],
  },
  'imperatif:present': {
    uses: ['Un ordine o un divieto', 'Un consiglio', 'Un invito o un’istruzione'],
    contexts: ['Chi parla chiede direttamente a una persona di agire.', 'Un insegnante dà un consiglio a più alunni o si rivolge formalmente a una persona.', 'La persona include sé stessa nella proposta.'],
    reasons: ['L’imperativo è adatto all’istruzione e il presente mira a un’esecuzione immediata.', 'L’imperativo può consigliare senza esprimere un ordine autoritario.', 'La forma con « nous » trasforma l’imperativo in un invito collettivo.'],
  },
  'imperatif:passe': {
    uses: ['Un compito da finire prima di un momento dato', 'Un’istruzione che riguarda un risultato', 'Un’ingiunzione a completare prima'],
    contexts: ['A mezzogiorno il risultato dovrà essere già ottenuto.', 'Il ritorno deve essere compiuto quando inizierà la notte.', 'Chi parla si include in un compito collettivo da finire.'],
    reasons: ['L’imperativo dà l’istruzione; la forma passata insiste sul compimento prima della scadenza.', 'L’impératif passé colloca l’azione prima di quel riferimento futuro.', 'La forma composta fissa il risultato atteso prima dell’arrivo.'],
  },
  'participe:present': {
    uses: ['Caratterizzare un nome con un’azione', 'Esprimere due azioni simultanee', 'Accorciare una proposizione relativa'],
    contexts: ['Il gruppo è definito dall’azione di conoscere.', 'La percezione della pioggia accompagna e motiva il ritorno.', 'L’azione caratterizza direttamente il nome « eau ».'],
    reasons: ['Il participe présent sostituisce qui « qui connaissent » e resta invariabile.', 'La forma non personale collega le due azioni senza una nuova proposizione completa.', 'Il participe présent conserva un valore verbale e non si accorda come un aggettivo.'],
  },
  'participe:passe': {
    uses: ['Formare un tempo composto', 'Caratterizzare il risultato di un’azione', 'Costruire la forma passiva'],
    contexts: ['« Terminé » completa l’ausiliare avoir.', '« Ouvertes » descrive lo stato delle finestre.', 'La frase mette in risalto la strada che subisce l’azione.'],
    reasons: ['Il participe passé permette qui di costruire il passé composé.', 'Usato come aggettivo, il participio si accorda con il nome femminile plurale.', 'Être e il participe passé costruiscono la forma passiva; « bloquée » si accorda con « route ».'],
  },
  'participe:gerondif-present': {
    uses: ['Due azioni simultanee', 'Il modo o il mezzo', 'Una condizione'],
    contexts: ['La stessa persona ascolta e lavora nello stesso momento.', 'La pratica è il mezzo per progredire.', 'La partenza immediata è la condizione per arrivare in orario.'],
    reasons: ['Il gérondif indica simultaneità con un soggetto comune.', 'Il gérondif risponde qui alla domanda « come? ».', 'Il gérondif esprime una condizione senza una proposizione con « si ».'],
  },
  'participe:gerondif-passe': {
    uses: ['Un’azione compiuta prima dell’azione principale', 'La causa derivante da un fatto anteriore', 'Un’azione anteriore che permette un risultato'],
    contexts: ['Prima finisce, poi può raggiungere il gruppo.', 'La partenza precede il tragitto senza ingorghi.', 'La verifica è conclusa prima del suo effetto rassicurante.'],
    reasons: ['Il gérondif passé indica l’anteriorità e spiega la possibilità successiva.', 'La forma passata presenta questa scelta anteriore come causa del risultato.', 'Il gérondif passé collega l’azione precedente al risultato, con lo stesso soggetto « il ».'],
  },
} satisfies LessonTranslations
