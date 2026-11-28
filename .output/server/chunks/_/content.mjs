import { w as withDutchVariants } from '../nitro/nitro.mjs';
import { m as modeTensePedagogy } from './mode-tense-pedagogy.mjs';
import { p as publicLearningCopy, A as withSiteBrand } from '../build/server.mjs';

const imperfectEndings = [
  { label: "Tous les groupes", endings: "-ais \xB7 -ais \xB7 -ait \xB7 -ions \xB7 -iez \xB7 -aient", example: "je parlais \xB7 nous finissions \xB7 ils prenaient", note: "Les terminaisons sont identiques ; c\u2019est le radical, tir\xE9 de \xAB nous \xBB au pr\xE9sent, qui change." }
];
const futureEndings = [
  { label: "Tous les groupes", endings: "-ai \xB7 -as \xB7 -a \xB7 -ons \xB7 -ez \xB7 -ont", example: "je parlerai \xB7 nous finirons \xB7 ils prendront", note: "Les terminaisons sont communes. Les verbes en -re perdent leur e final et certains verbes ont un radical irr\xE9gulier." }
];
const compoundGroups = (auxiliaryTense, avoir, etre) => [
  { label: `Auxiliaire avoir \u2014 ${auxiliaryTense}`, endings: avoir, example: "j\u2019ai parl\xE9 \xB7 nous avons fini" },
  { label: `Auxiliaire \xEAtre \u2014 ${auxiliaryTense}`, endings: etre, example: "elle est partie \xB7 ils sont venus", note: "Avec \xEAtre, le participe pass\xE9 s\u2019accorde g\xE9n\xE9ralement avec le sujet." },
  { label: "Participe pass\xE9 du verbe", endings: "1er groupe : -\xE9 \xB7 2e groupe : -i \xB7 3e groupe : formes variables", example: "parl\xE9 \xB7 fini \xB7 pris / venu / fait", note: "Le groupe aide \xE0 pr\xE9voir les formes r\xE9guli\xE8res, mais le 3e groupe doit souvent \xEAtre appris par familles." }
];
const subjunctivePresentGroups = [
  { label: "1er groupe", endings: "-e \xB7 -es \xB7 -e \xB7 -ions \xB7 -iez \xB7 -ent", example: "que je parle \xB7 que nous parlions \xB7 qu\u2019ils parlent" },
  { label: "2e groupe", endings: "-isse \xB7 -isses \xB7 -isse \xB7 -issions \xB7 -issiez \xB7 -issent", example: "que je finisse \xB7 que nous finissions \xB7 qu\u2019ils finissent" },
  { label: "3e groupe", endings: "-e \xB7 -es \xB7 -e \xB7 -ions \xB7 -iez \xB7 -ent", example: "que je prenne \xB7 que nous prenions \xB7 qu\u2019ils prennent", note: "Les terminaisons sont r\xE9guli\xE8res, mais les radicaux sont souvent variables. \xCAtre, avoir, aller, faire, pouvoir, savoir et vouloir ont notamment des formes particuli\xE8res." }
];
const endings = {
  "indicatif:present": {
    intro: "Au pr\xE9sent, les terminaisons d\xE9pendent r\xE9ellement du groupe du verbe.",
    groups: [
      { label: "1er groupe \u2014 verbes en -er", endings: "-e \xB7 -es \xB7 -e \xB7 -ons \xB7 -ez \xB7 -ent", example: "je parle \xB7 tu parles \xB7 nous parlons" },
      { label: "2e groupe \u2014 verbes r\xE9guliers en -ir", endings: "-is \xB7 -is \xB7 -it \xB7 -issons \xB7 -issez \xB7 -issent", example: "je finis \xB7 nous finissons \xB7 ils finissent" },
      { label: "3e groupe", endings: "-s \xB7 -s \xB7 -t/-d \xB7 -ons \xB7 -ez \xB7 -ent", example: "je prends \xB7 il prend \xB7 vous prenez", note: "Ce sont des terminaisons fr\xE9quentes, pas une r\xE8gle unique. Partir, prendre, pouvoir ou venir ne se construisent pas exactement de la m\xEAme fa\xE7on." }
    ]
  },
  "indicatif:imparfait": { intro: "\xC0 l\u2019imparfait, les trois groupes partagent la m\xEAme s\xE9rie de terminaisons.", groups: imperfectEndings },
  "indicatif:passe-compose": { intro: "Le pass\xE9 compos\xE9 n\u2019ajoute pas une terminaison au verbe principal : il combine un auxiliaire au pr\xE9sent et un participe pass\xE9.", groups: compoundGroups("pr\xE9sent", "ai \xB7 as \xB7 a \xB7 avons \xB7 avez \xB7 ont", "suis \xB7 es \xB7 est \xB7 sommes \xB7 \xEAtes \xB7 sont") },
  "indicatif:plus-que-parfait": { intro: "Le plus-que-parfait combine un auxiliaire \xE0 l\u2019imparfait et le participe pass\xE9 du verbe.", groups: compoundGroups("imparfait", "avais \xB7 avais \xB7 avait \xB7 avions \xB7 aviez \xB7 avaient", "\xE9tais \xB7 \xE9tais \xB7 \xE9tait \xB7 \xE9tions \xB7 \xE9tiez \xB7 \xE9taient") },
  "indicatif:passe-simple": {
    intro: "Au pass\xE9 simple, le groupe permet de rep\xE9rer les grandes s\xE9ries, mais le 3e groupe comprend plusieurs familles.",
    groups: [
      { label: "1er groupe", endings: "-ai \xB7 -as \xB7 -a \xB7 -\xE2mes \xB7 -\xE2tes \xB7 -\xE8rent", example: "je parlai \xB7 nous parl\xE2mes \xB7 ils parl\xE8rent" },
      { label: "2e groupe", endings: "-is \xB7 -is \xB7 -it \xB7 -\xEEmes \xB7 -\xEEtes \xB7 -irent", example: "je finis \xB7 nous fin\xEEmes \xB7 ils finirent" },
      { label: "3e groupe \u2014 s\xE9rie en -i-", endings: "-is \xB7 -is \xB7 -it \xB7 -\xEEmes \xB7 -\xEEtes \xB7 -irent", example: "je pris \xB7 il prit \xB7 ils prirent" },
      { label: "3e groupe \u2014 s\xE9rie en -u-", endings: "-us \xB7 -us \xB7 -ut \xB7 -\xFBmes \xB7 -\xFBtes \xB7 -urent", example: "je pus \xB7 il put \xB7 ils purent" },
      { label: "Venir et tenir", endings: "-ins \xB7 -ins \xB7 -int \xB7 -\xEEnmes \xB7 -\xEEntes \xB7 -inrent", example: "je vins \xB7 il vint \xB7 ils vinrent", note: "Les formes du radical sont \xE0 apprendre par familles de verbes." }
    ]
  },
  "indicatif:passe-anterieur": { intro: "Le pass\xE9 ant\xE9rieur combine un auxiliaire au pass\xE9 simple et un participe pass\xE9.", groups: compoundGroups("pass\xE9 simple", "eus \xB7 eus \xB7 eut \xB7 e\xFBmes \xB7 e\xFBtes \xB7 eurent", "fus \xB7 fus \xB7 fut \xB7 f\xFBmes \xB7 f\xFBtes \xB7 furent") },
  "indicatif:futur-simple": { intro: "Au futur simple, les terminaisons sont communes aux trois groupes ; les diff\xE9rences concernent surtout le radical.", groups: futureEndings },
  "indicatif:futur-anterieur": { intro: "Le futur ant\xE9rieur combine un auxiliaire au futur simple et un participe pass\xE9.", groups: compoundGroups("futur simple", "aurai \xB7 auras \xB7 aura \xB7 aurons \xB7 aurez \xB7 auront", "serai \xB7 seras \xB7 sera \xB7 serons \xB7 serez \xB7 seront") },
  "indicatif:futur-proche": {
    intro: "Le futur proche se construit avec aller au pr\xE9sent. Le verbe principal reste \xE0 l\u2019infinitif : son groupe ne change donc pas la construction.",
    groups: [
      { label: "Aller au pr\xE9sent", endings: "vais \xB7 vas \xB7 va \xB7 allons \xB7 allez \xB7 vont", example: "je vais parler \xB7 nous allons finir \xB7 ils vont partir" },
      { label: "Verbe principal", endings: "infinitif inchang\xE9", example: "parler \xB7 finir \xB7 prendre" }
    ]
  },
  "subjonctif:present": { intro: "Les terminaisons du subjonctif pr\xE9sent sont largement communes, mais les radicaux r\xE9v\xE8lent certaines diff\xE9rences entre groupes.", groups: subjunctivePresentGroups },
  "subjonctif:passe": { intro: "Le subjonctif pass\xE9 combine un auxiliaire au subjonctif pr\xE9sent et un participe pass\xE9.", groups: compoundGroups("subjonctif pr\xE9sent", "aie \xB7 aies \xB7 ait \xB7 ayons \xB7 ayez \xB7 aient", "sois \xB7 sois \xB7 soit \xB7 soyons \xB7 soyez \xB7 soient") },
  "subjonctif:imparfait": {
    intro: "Le subjonctif imparfait se rattache aux familles du pass\xE9 simple.",
    groups: [
      { label: "1er groupe", endings: "-asse \xB7 -asses \xB7 -\xE2t \xB7 -assions \xB7 -assiez \xB7 -assent", example: "que je parlasse \xB7 qu\u2019il parl\xE2t \xB7 qu\u2019ils parlassent" },
      { label: "2e groupe", endings: "-isse \xB7 -isses \xB7 -\xEEt \xB7 -issions \xB7 -issiez \xB7 -issent", example: "que je finisse \xB7 qu\u2019il fin\xEEt \xB7 qu\u2019ils finissent" },
      { label: "3e groupe \u2014 s\xE9rie en -i-", endings: "-isse \xB7 -isses \xB7 -\xEEt \xB7 -issions \xB7 -issiez \xB7 -issent", example: "que je prisse \xB7 qu\u2019il pr\xEEt \xB7 qu\u2019ils prissent" },
      { label: "3e groupe \u2014 s\xE9rie en -u-", endings: "-usse \xB7 -usses \xB7 -\xFBt \xB7 -ussions \xB7 -ussiez \xB7 -ussent", example: "que je pusse \xB7 qu\u2019il p\xFBt \xB7 qu\u2019ils pussent" },
      { label: "Venir et tenir", endings: "-insse \xB7 -insses \xB7 -\xEEnt \xB7 -inssions \xB7 -inssiez \xB7 -inssent", example: "que je vinsse \xB7 qu\u2019il v\xEEnt \xB7 qu\u2019ils vinssent", note: "La voyelle d\xE9pend de la forme du pass\xE9 simple du verbe." }
    ]
  },
  "subjonctif:plus-que-parfait": { intro: "Cette forme litt\xE9raire combine un auxiliaire au subjonctif imparfait et un participe pass\xE9.", groups: compoundGroups("subjonctif imparfait", "eusse \xB7 eusses \xB7 e\xFBt \xB7 eussions \xB7 eussiez \xB7 eussent", "fusse \xB7 fusses \xB7 f\xFBt \xB7 fussions \xB7 fussiez \xB7 fussent") },
  "conditionnel:present": { intro: "Les trois groupes prennent les terminaisons de l\u2019imparfait sur le radical du futur.", groups: imperfectEndings.map((group) => ({ ...group, example: "je parlerais \xB7 nous finirions \xB7 ils viendraient", note: "Le radical suit les m\xEAmes r\xE8gles et les m\xEAmes irr\xE9gularit\xE9s qu\u2019au futur simple." })) },
  "conditionnel:passe-premiere-forme": { intro: "La premi\xE8re forme combine un auxiliaire au conditionnel pr\xE9sent et un participe pass\xE9.", groups: compoundGroups("conditionnel pr\xE9sent", "aurais \xB7 aurais \xB7 aurait \xB7 aurions \xB7 auriez \xB7 auraient", "serais \xB7 serais \xB7 serait \xB7 serions \xB7 seriez \xB7 seraient") },
  "conditionnel:passe-deuxieme-forme": { intro: "La deuxi\xE8me forme combine un auxiliaire au subjonctif imparfait et un participe pass\xE9.", groups: compoundGroups("subjonctif imparfait", "eusse \xB7 eusses \xB7 e\xFBt \xB7 eussions \xB7 eussiez \xB7 eussent", "fusse \xB7 fusses \xB7 f\xFBt \xB7 fussions \xB7 fussiez \xB7 fussent") },
  "imperatif:present": {
    intro: "L\u2019imp\xE9ratif n\u2019existe qu\u2019\xE0 trois personnes : tu, nous et vous. Le pronom sujet n\u2019est pas exprim\xE9.",
    groups: [
      { label: "1er groupe", endings: "-e \xB7 -ons \xB7 -ez", example: "parle \xB7 parlons \xB7 parlez", note: "\xC0 la forme affirmative devant \xAB en \xBB ou \xAB y \xBB, le -s r\xE9appara\xEEt : \xAB vas-y \xBB, \xAB parles-en \xBB." },
      { label: "2e groupe", endings: "-is \xB7 -issons \xB7 -issez", example: "finis \xB7 finissons \xB7 finissez" },
      { label: "3e groupe", endings: "-s/-x \xB7 -ons \xB7 -ez", example: "prends \xB7 prenons \xB7 prenez", note: "Les radicaux et certaines terminaisons varient. \xCAtre, avoir, savoir et vouloir ont des formes particuli\xE8res." }
    ]
  },
  "imperatif:passe": { intro: "L\u2019imp\xE9ratif pass\xE9 combine l\u2019auxiliaire \xE0 l\u2019imp\xE9ratif pr\xE9sent et un participe pass\xE9 ; seules les personnes tu, nous et vous existent.", groups: [
    { label: "Auxiliaire avoir", endings: "aie \xB7 ayons \xB7 ayez", example: "aie termin\xE9 \xB7 ayons termin\xE9 \xB7 ayez termin\xE9" },
    { label: "Auxiliaire \xEAtre", endings: "sois \xB7 soyons \xB7 soyez", example: "sois revenu \xB7 soyons partis \xB7 soyez arriv\xE9s", note: "Le participe pass\xE9 s\u2019accorde avec le sujet sous-entendu." }
  ] },
  "participe:present": {
    intro: "Le participe pr\xE9sent a une seule terminaison. Le groupe aide surtout \xE0 retrouver le radical.",
    groups: [
      { label: "Tous les groupes", endings: "-ant sur le radical de \xAB nous \xBB au pr\xE9sent", example: "parlant \xB7 finissant \xB7 prenant" },
      { label: "Exceptions", endings: "ayant \xB7 \xE9tant \xB7 sachant", example: "avoir \u2192 ayant \xB7 \xEAtre \u2192 \xE9tant \xB7 savoir \u2192 sachant" }
    ]
  },
  "participe:passe": {
    intro: "C\u2019est ici que la relation avec le groupe est la plus utile pour les verbes r\xE9guliers.",
    groups: [
      { label: "1er groupe", endings: "-\xE9", example: "parler \u2192 parl\xE9 \xB7 aimer \u2192 aim\xE9" },
      { label: "2e groupe", endings: "-i", example: "finir \u2192 fini \xB7 choisir \u2192 choisi" },
      { label: "3e groupe", endings: "-i, -u, -is, -it\u2026", example: "parti \xB7 venu \xB7 pris \xB7 \xE9crit", note: "Il n\u2019existe pas de terminaison unique : les formes s\u2019apprennent par familles." }
    ]
  },
  "participe:gerondif-present": {
    intro: "Le g\xE9rondif pr\xE9sent ajoute \xAB en \xBB devant le participe pr\xE9sent ; sa terminaison ne varie pas selon la personne.",
    groups: [
      { label: "Tous les groupes", endings: "en + radical de \xAB nous \xBB + -ant", example: "en parlant \xB7 en finissant \xB7 en prenant" },
      { label: "Exceptions", endings: "en ayant \xB7 en \xE9tant \xB7 en sachant", example: "en ayant du temps \xB7 en \xE9tant pr\xEAt \xB7 en sachant cela" }
    ]
  },
  "participe:gerondif-passe": {
    intro: "Le g\xE9rondif pass\xE9 combine \xAB en \xBB, un auxiliaire au participe pr\xE9sent et le participe pass\xE9 du verbe.",
    groups: [
      { label: "Avec avoir", endings: "en ayant + participe pass\xE9", example: "en ayant parl\xE9 \xB7 en ayant fini \xB7 en ayant compris" },
      { label: "Avec \xEAtre", endings: "en \xE9tant + participe pass\xE9", example: "en \xE9tant parti \xB7 en \xE9tant arriv\xE9e", note: "Avec \xEAtre, le participe pass\xE9 s\u2019accorde avec le sujet." }
    ]
  }
};
function modeTenseEndings(mode, tenseSlug) {
  return endings[`${mode}:${tenseSlug}`];
}

const de = {
  "indicatif:present": {
    uses: ["Eine Handlung, die gerade stattfindet", "Eine Gewohnheit oder Wiederholung", "Eine allgemeine Wahrheit"],
    contexts: ["Die Person beschreibt ihre Handlung genau im Moment des Sprechens.", "\u201EChaque matin\u201C weist auf eine Gewohnheit hin.", "Es handelt sich um eine allgemeine wissenschaftliche Tatsache."],
    reasons: ["Der Indicatif stellt die Handlung als wirklich dar; das Pr\xE9sent l\xE4sst sie gleichzeitig mit dem Sprechen stattfinden.", "Das Pr\xE9sent passt zu einer Handlung, die sich regelm\xE4ssig wiederholt.", "Das Pr\xE9sent f\xFCr allgemeine Wahrheiten ist nicht an einen bestimmten Zeitpunkt gebunden."]
  },
  "indicatif:imparfait": {
    uses: ["Die Umgebung und Umst\xE4nde einer Erz\xE4hlung", "Eine fr\xFChere Gewohnheit", "Eine laufende Handlung, die unterbrochen wird"],
    contexts: ["Die erz\xE4hlende Person beschreibt die Umgebung vor den Ereignissen.", "\u201ETous les mercredis\u201C bezeichnet eine Wiederholung in der Vergangenheit.", "Die Vorbereitung lief bereits, als der Anruf kam."],
    reasons: ["Das Imparfait beschreibt einen anhaltenden Zustand im Hintergrund der Erz\xE4hlung.", "Das Imparfait dr\xFCckt eine fr\xFChere Gewohnheit ohne genaue zeitliche Grenzen aus.", "Das Imparfait beschreibt die laufende Handlung; das Pass\xE9 compos\xE9 bezeichnet das unterbrechende Ereignis."]
  },
  "indicatif:passe-compose": {
    uses: ["Ein abgeschlossenes Ereignis", "Eine Folge von Handlungen im Vordergrund", "Ein Ergebnis, das jetzt noch sichtbar ist"],
    contexts: ["Das Abschicken ist abgeschlossen und der Zeitpunkt ist angegeben.", "Die Handlungen bringen die Erz\xE4hlung nacheinander voran.", "Der fr\xFChere Verlust hat eine gegenw\xE4rtige Folge."],
    reasons: ["Der Indicatif best\xE4tigt die Tatsache; das Pass\xE9 compos\xE9 stellt die Handlung als abgeschlossen dar.", "Das Pass\xE9 compos\xE9 passt zu aufeinanderfolgenden Ereignissen im Vordergrund.", "Das Pass\xE9 compos\xE9 verbindet das abgeschlossene Ereignis mit seinem gegenw\xE4rtigen Ergebnis."]
  },
  "indicatif:plus-que-parfait": {
    uses: ["Eine Handlung vor einer anderen vergangenen Handlung", "Eine bereits eingetretene Ursache", "Eine R\xFCckblende in einer Erz\xE4hlung"],
    contexts: ["Der Kauf der Fahrkarten erfolgt vor der Ankunft des Zuges.", "Der Erhalt der Antwort erkl\xE4rt einen sp\xE4ter empfundenen Zustand.", "Die Erz\xE4hlung blickt auf einen fr\xFCheren Zeitraum zur\xFCck."],
    reasons: ["Das Plus-que-parfait macht deutlich, welches von zwei vergangenen Ereignissen fr\xFCher liegt.", "Die Zeitform stellt die Ursache als vor ihrer vergangenen Folge abgeschlossen dar.", "Das Plus-que-parfait er\xF6ffnet eine R\xFCckblende gegen\xFCber dem erz\xE4hlten Zeitpunkt."]
  },
  "indicatif:passe-simple": {
    uses: ["Die Haupthandlungen einer schriftlichen Erz\xE4hlung", "Ein kurzes, zeitlich begrenztes Ereignis", "Eine Folge abgeschlossener Handlungen"],
    contexts: ["Eine schriftliche Erz\xE4hlung verbindet zwei kurze Handlungen.", "\u201ESoudain\u201C k\xFCndigt eine pl\xF6tzliche Unterbrechung an.", "Mehrere aufeinanderfolgende Schritte gliedern die Erz\xE4hlung."],
    reasons: ["Das Pass\xE9 simple bringt die Geschichte mit abgeschlossenen Ereignissen voran.", "Das Pass\xE9 simple hebt dieses Ereignis vom im Imparfait beschriebenen Hintergrund ab.", "Jedes Verb im Pass\xE9 simple stellt einen vollst\xE4ndigen Schritt dar."]
  },
  "indicatif:passe-anterieur": {
    uses: ["Eine Handlung unmittelbar vor einer Handlung im Pass\xE9 simple", "Eine vor der Fortsetzung der Erz\xE4hlung abgeschlossene Handlung", "Nebens\xE4tze mit quand, d\xE8s que oder apr\xE8s que"],
    contexts: ["Das Schliessen der T\xFCr ist vor dem Aufbruch vollst\xE4ndig abgeschlossen.", "Der Beginn wartet auf die abgeschlossene Ankunft.", "Das erneute Lesen geht dem Unterschreiben voraus."],
    reasons: ["Das Pass\xE9 ant\xE9rieur ordnet zwei eng aufeinanderfolgende Handlungen in einer Erz\xE4hlung im Pass\xE9 simple.", "Die Zeitform betont, dass die erste Handlung vor der zweiten abgeschlossen ist.", "In diesem schriftlichen Register bezeichnet das Pass\xE9 ant\xE9rieur diese unmittelbare Vorzeitigkeit."]
  },
  "indicatif:futur-simple": {
    uses: ["Eine Vorhersage", "Ein Versprechen oder eine Verpflichtung", "Ein zuk\xFCnftiges Ereignis mit Zeitangabe"],
    contexts: ["\u201EDemain\u201C legt den Aufbruch eindeutig nach den gegenw\xE4rtigen Moment.", "Die Person verpflichtet sich zu etwas f\xFCr sp\xE4ter.", "Es handelt sich um eine auf Informationen gest\xFCtzte Vorhersage."],
    reasons: ["Der Indicatif k\xFCndigt den Aufbruch als geplant an; das Futur simple legt ihn in die Zukunft.", "Das Futur simple verleiht dem Versprechen einen direkten und sicheren Ausdruck.", "Die Zukunftsform passt zu einer erwarteten, aber noch nicht eingetretenen Tatsache."]
  },
  "indicatif:futur-anterieur": {
    uses: ["Eine vor einer anderen zuk\xFCnftigen Handlung abgeschlossene Handlung", "Eine Bilanz zu einem Stichtag", "Eine Vermutung \xFCber ein vergangenes Ereignis"],
    contexts: ["Das Ende der Vorbereitung wird vor der Ankunft liegen.", "Ein zuk\xFCnftiger Stichtag dient dazu, eine Bilanz zu ziehen.", "Die sprechende Person formuliert eine wahrscheinliche Erkl\xE4rung f\xFCr eine gegenw\xE4rtige Situation."],
    reasons: ["Das Futur ant\xE9rieur bezeichnet den Abschluss vor dem zweiten zuk\xFCnftigen Bezugspunkt.", "Die Zeitform stellt die Strecke zu diesem zuk\xFCnftigen Zeitpunkt als vollst\xE4ndig zur\xFCckgelegt dar.", "Das Futur ant\xE9rieur kann eine Vermutung dar\xFCber ausdr\xFCcken, was geschehen ist."]
  },
  "indicatif:futur-proche": {
    uses: ["Eine unmittelbar bevorstehende Handlung", "Eine bereits beschlossene Absicht", "Eine sichtbare Folge"],
    contexts: ["Die Situation zeigt, dass das Glas gleich herunterfallen wird.", "Das Vorhaben ist beschlossen und vorbereitet.", "Die Wolken sind ein jetzt beobachtbares Anzeichen."],
    reasons: ["Das Futur proche verbindet die Vorhersage unmittelbar mit gegenw\xE4rtigen Anzeichen.", "Diese Form passt zu einer konkreten Absicht nahe an der Gegenwart.", "Die Wahl des Futur proche betont die erwartete Folge der gegenw\xE4rtigen Anzeichen."]
  },
  "subjonctif:present": {
    uses: ["Eine Notwendigkeit", "Ein Wunsch oder Wille", "Ein Zweifel oder Gef\xFChl"],
    contexts: ["\u201EIl faut que\u201C dr\xFCckt eine Notwendigkeit aus.", "Der Erfolg ist gew\xFCnscht, wird aber nicht als Tatsache dargestellt.", "Die sprechende Person h\xE4lt ihr Wissen nicht f\xFCr sicher."],
    reasons: ["Die Notwendigkeit verlangt den Subjonctif; das Pr\xE9sent bezieht sich auf ein noch nicht erfolgtes Kommen.", "Der Wunsch l\xF6st den Subjonctif pr\xE9sent aus.", "Der Zweifel f\xFChrt zum Subjonctif statt zum Indicatif."]
  },
  "subjonctif:passe": {
    uses: ["Eine Beurteilung einer abgeschlossenen Handlung", "Ein Bedauern oder Gef\xFChl mit Vergangenheitsbezug", "Ein Zweifel an einem fr\xFCheren Ereignis"],
    contexts: ["Der Erfolg ist bereits eingetreten und l\xF6st ein gegenw\xE4rtiges Gef\xFChl aus.", "Der Aufbruch ist vor dem ausgedr\xFCckten Bedauern abgeschlossen.", "Der m\xF6gliche Empfang liegt vor dem gegenw\xE4rtigen Zweifel."],
    reasons: ["Das Gef\xFChl verlangt den Subjonctif, und die Vorzeitigkeit erfordert seine Vergangenheitsform.", "Der Subjonctif pass\xE9 verbindet eine subjektive Sicht mit einer abgeschlossenen Handlung.", "Der Zweifel verlangt den Subjonctif; die Vergangenheitsform legt den Empfang vor diesen Zweifel."]
  },
  "subjonctif:imparfait": {
    uses: ["Literarische Zeitenfolge nach einem Verb in der Vergangenheit", "Ein Wunsch oder eine Notwendigkeit in einer gehobenen Erz\xE4hlung", "Eine aus der Vergangenheit betrachtete, noch nicht abgeschlossene Handlung"],
    contexts: ["Die Erz\xE4hlung spielt in der Vergangenheit und verwendet ein literarisches Register.", "Eine fr\xFChere Notwendigkeit betrifft einen damals noch bevorstehenden Aufbruch.", "Eine Bef\xFCrchtung wird in einer vergangenen Erz\xE4hlung wiedergegeben."],
    reasons: ["Der Wille verlangt den Subjonctif; das Imparfait folgt der gehobenen Zeitenfolge mit \u201Evoulait\u201C.", "Der Subjonctif imparfait ordnet diese abh\xE4ngige Handlung aus einem vergangenen Blickwinkel ein.", "Die Bef\xFCrchtung verlangt den Subjonctif; das literarische Register w\xE4hlt das Imparfait."]
  },
  "subjonctif:plus-que-parfait": {
    uses: ["Eine fr\xFChere Handlung, die von einem vergangenen Gef\xFChl abh\xE4ngt", "Ein Zweifel oder Bedauern in einer gehobenen Erz\xE4hlung", "Literarische Zeitenfolge"],
    contexts: ["Der Aufbruch liegt vor dem Bedauern; beides liegt in der Vergangenheit.", "Der fr\xFChere Zweifel betrifft ein noch fr\xFCheres Verstehen.", "Die Zustimmung lag bereits vor, als er diese Freude empfand."],
    reasons: ["Der Subjonctif dr\xFCckt das Bedauern aus; das Plus-que-parfait bezeichnet die Vorzeitigkeit.", "Die zusammengesetzte Form ordnet die beiden Zeitpunkte in einem literarischen Register.", "Das Gef\xFChl verlangt den Subjonctif; die Vorzeitigkeit erfordert das Plus-que-parfait."]
  },
  "conditionnel:present": {
    uses: ["Die Folge einer Bedingung", "Eine h\xF6fliche Bitte", "Eine unbest\xE4tigte Information"],
    contexts: ["Das Kommen h\xE4ngt von einer nicht erf\xFCllten Bedingung ab.", "Die Person \xE4ussert eine Bitte, ohne einen direkten Befehl zu geben.", "Die Quelle wird genannt, aber die Information ist nicht best\xE4tigt."],
    reasons: ["Das Conditionnel stellt die Folge als lediglich m\xF6glich dar.", "Das Conditionnel mildert die Bitte und macht sie h\xF6flicher.", "Das Conditionnel kennzeichnet die Distanz der sprechenden Person zur Meldung."]
  },
  "conditionnel:passe-premiere-forme": {
    uses: ["Die irreale Folge einer vergangenen Bedingung", "Ein Bedauern oder Vorwurf", "Eine unbest\xE4tigte Information \xFCber die Vergangenheit"],
    contexts: ["Die Einladung wurde nicht empfangen; deshalb fand der Besuch nicht statt.", "Die sprechende Person wirft jemandem eine unterlassene Handlung vor.", "Die Information ist im Umlauf, muss aber noch \xFCberpr\xFCft werden."],
    reasons: ["Das Conditionnel pass\xE9 dr\xFCckt eine in der Vergangenheit nicht eingetretene Folge aus.", "Diese Form beurteilt r\xFCckblickend eine fr\xFChere M\xF6glichkeit.", "Das Conditionnel pass\xE9 signalisiert Vorbehalt gegen\xFCber einem angeblich abgeschlossenen Ereignis."]
  },
  "conditionnel:passe-deuxieme-forme": {
    uses: ["Eine irreale vergangene Folge in literarischem Stil", "Ein Bedauern in einer gehobenen Erz\xE4hlung", "Eine stilistische Variante des Conditionnel pass\xE9"],
    contexts: ["Die Bitte erfolgte nicht; die Zustimmung bleibt vorgestellt.", "Das Gewitter verhinderte einen beabsichtigten Aufbruch.", "Der Wunsch wurde in der Vergangenheit nicht erf\xFCllt."],
    reasons: ["Die zweite Form dr\xFCckt die Irrealit\xE4t der Vergangenheit mit literarischer F\xE4rbung aus.", "Der irreale Kontext verlangt das Conditionnel pass\xE9; diese Form kennzeichnet ein gehobenes Register.", "Die literarische Form betont hier das Bedauern \xFCber eine verlorene M\xF6glichkeit."]
  },
  "imperatif:present": {
    uses: ["Ein Befehl oder Verbot", "Ein Rat", "Eine Einladung oder Anweisung"],
    contexts: ["Die sprechende Person fordert eine andere direkt zum Handeln auf.", "Eine Lehrperson gibt mehreren Lernenden einen Rat oder spricht eine Person h\xF6flich an.", "Die Person schliesst sich selbst in den Vorschlag ein."],
    reasons: ["Der Imp\xE9ratif passt zur Anweisung; das Pr\xE9sent zielt auf eine unmittelbare Ausf\xFChrung.", "Der Imp\xE9ratif kann einen Rat geben, ohne einen autorit\xE4ren Befehl auszudr\xFCcken.", "Die Form mit \u201Enous\u201C macht aus dem Imp\xE9ratif eine gemeinsame Einladung."]
  },
  "imperatif:passe": {
    uses: ["Eine Aufgabe, die vor einem bestimmten Zeitpunkt abzuschliessen ist", "Eine auf ein Ergebnis gerichtete Anweisung", "Eine Aufforderung zur vorherigen Erledigung"],
    contexts: ["Bis Mittag muss das Ergebnis bereits erreicht sein.", "Die R\xFCckkehr muss beim Einbruch der Nacht abgeschlossen sein.", "Die sprechende Person schliesst sich in eine gemeinsame, zu beendende Aufgabe ein."],
    reasons: ["Der Imp\xE9ratif gibt die Anweisung; seine Vergangenheitsform betont den Abschluss vor der Frist.", "Der Imp\xE9ratif pass\xE9 legt die Handlung vor diesen zuk\xFCnftigen Bezugspunkt.", "Die zusammengesetzte Form legt das vor der Ankunft erwartete Ergebnis fest."]
  },
  "participe:present": {
    uses: ["Ein Nomen durch eine Handlung n\xE4her bestimmen", "Zwei gleichzeitige Handlungen ausdr\xFCcken", "Einen Relativsatz verk\xFCrzen"],
    contexts: ["Die Gruppe wird durch das Wissen bestimmt.", "Das Wahrnehmen des Regens begleitet und begr\xFCndet die R\xFCckkehr.", "Die Handlung bestimmt unmittelbar das Nomen \u201Eeau\u201C."],
    reasons: ["Das Participe pr\xE9sent ersetzt hier \u201Equi connaissent\u201C und bleibt unver\xE4nderlich.", "Die infinite Form verbindet die beiden Handlungen ohne einen weiteren vollst\xE4ndigen Teilsatz.", "Das Participe pr\xE9sent beh\xE4lt eine verbale Funktion und wird nicht wie ein Adjektiv angeglichen."]
  },
  "participe:passe": {
    uses: ["Eine zusammengesetzte Zeitform bilden", "Das Ergebnis einer Handlung beschreiben", "Das Passiv bilden"],
    contexts: ["\u201ETermin\xE9\u201C erg\xE4nzt das Hilfsverb avoir.", "\u201EOuvertes\u201C beschreibt den Zustand der Fenster.", "Der Satz betont die Strasse, die von der Handlung betroffen ist."],
    reasons: ["Das Participe pass\xE9 dient hier zur Bildung des Pass\xE9 compos\xE9.", "Als Adjektiv verwendet, wird das Partizip an das feminine Nomen im Plural angeglichen.", "\xCAtre und das Participe pass\xE9 bilden das Passiv; \u201Ebloqu\xE9e\u201C wird an \u201Eroute\u201C angeglichen."]
  },
  "participe:gerondif-present": {
    uses: ["Zwei gleichzeitige Handlungen", "Die Art und Weise oder das Mittel", "Eine Bedingung"],
    contexts: ["Dieselbe Person h\xF6rt Musik und arbeitet gleichzeitig.", "Das \xDCben ist das Mittel, um Fortschritte zu erzielen.", "Der sofortige Aufbruch ist die Bedingung f\xFCr eine p\xFCnktliche Ankunft."],
    reasons: ["Das G\xE9rondif bezeichnet Gleichzeitigkeit bei gemeinsamem Subjekt.", "Das G\xE9rondif beantwortet hier die Frage \u201Ewie?\u201C.", "Das G\xE9rondif dr\xFCckt eine Bedingung ohne einen mit \u201Esi\u201C eingeleiteten Teilsatz aus."]
  },
  "participe:gerondif-passe": {
    uses: ["Eine vor der Haupthandlung abgeschlossene Handlung", "Eine Ursache aus einem fr\xFCheren Ereignis", "Eine vorherige Handlung, die zu einem Ergebnis f\xFChrt"],
    contexts: ["Sie wird zuerst fertig und kann sich dann der Gruppe anschliessen.", "Der Aufbruch liegt vor der Fahrt ohne Stau.", "Die Kontrolle ist vor ihrer beruhigenden Wirkung abgeschlossen."],
    reasons: ["Das G\xE9rondif pass\xE9 bezeichnet die Vorzeitigkeit und erkl\xE4rt die darauffolgende M\xF6glichkeit.", "Die Vergangenheitsform stellt diese fr\xFChere Entscheidung als Ursache des Ergebnisses dar.", "Das G\xE9rondif pass\xE9 verbindet die vorherige Handlung mit dem Ergebnis bei demselben Subjekt \u201Eil\u201C."]
  }
};

const en = {
  "indicatif:present": {
    uses: ["An action happening now", "A habit or repeated action", "A general truth"],
    contexts: ["The person describes the action at the very moment of speaking.", "\u201CChaque matin\u201D indicates a habit.", "This is a general scientific fact."],
    reasons: ["The indicative presents the action as real; the present places it at the time of speaking.", "The present suits an action that is repeated regularly.", "The present expressing a general truth is not tied to a specific moment."]
  },
  "indicatif:imparfait": {
    uses: ["The setting and circumstances of a story", "A past habit", "An ongoing action that is interrupted"],
    contexts: ["The narrator sets the scene before the events.", "\u201CTous les mercredis\u201D indicates repetition in the past.", "The preparation was already in progress when the call came."],
    reasons: ["The imparfait describes a lasting state in the background of the story.", "The imparfait expresses a past habit without precise boundaries.", "The imparfait describes the ongoing action; the pass\xE9 compos\xE9 marks the event that interrupts it."]
  },
  "indicatif:passe-compose": {
    uses: ["A completed event", "A sequence of foreground actions", "A result still visible now"],
    contexts: ["The sending is complete and the time is identified.", "The actions move the story forward one after another.", "The past loss has a present consequence."],
    reasons: ["The indicative asserts the fact; the pass\xE9 compos\xE9 presents the action as completed.", "The pass\xE9 compos\xE9 suits successive events in the foreground.", "The pass\xE9 compos\xE9 naturally connects the completed event to its present result."]
  },
  "indicatif:plus-que-parfait": {
    uses: ["An action before another past action", "A cause that had already occurred", "A flashback in a story"],
    contexts: ["Buying the tickets comes before the arrival of the train.", "Receiving the reply explains a state felt afterwards.", "The story looks back to an earlier period."],
    reasons: ["The plus-que-parfait clearly shows which of two past events came first.", "This tense presents the cause as completed before its past consequence.", "The plus-que-parfait introduces a flashback from the point being narrated."]
  },
  "indicatif:passe-simple": {
    uses: ["The main actions in a written story", "A brief, bounded event", "A sequence of completed actions"],
    contexts: ["A written story links two brief actions.", "\u201CSoudain\u201D announces a sudden break.", "Several successive stages structure the story."],
    reasons: ["The pass\xE9 simple moves the story forward through completed events.", "The pass\xE9 simple sets this event apart from the background described in the imparfait.", "Each verb in the pass\xE9 simple presents a complete stage."]
  },
  "indicatif:passe-anterieur": {
    uses: ["An action immediately before one in the pass\xE9 simple", "An action completed before the next events in a story", "Clauses introduced by quand, d\xE8s que or apr\xE8s que"],
    contexts: ["Closing the door is fully completed before leaving.", "The start waits until their arrival is complete.", "Rereading necessarily precedes signing."],
    reasons: ["The pass\xE9 ant\xE9rieur orders two closely linked actions in a story told in the pass\xE9 simple.", "This tense stresses that the first action is completed before the second.", "In this written register, the pass\xE9 ant\xE9rieur marks that immediately preceding action."]
  },
  "indicatif:futur-simple": {
    uses: ["A prediction", "A promise or commitment", "A future event with a specified time"],
    contexts: ["\u201CDemain\u201D clearly places the departure after the present moment.", "The person makes a commitment for later.", "This is a prediction based on information."],
    reasons: ["The indicative announces the departure as planned; the futur simple places it in the future.", "The futur simple gives the promise a direct, assured quality.", "The future suits an expected event that has not yet happened."]
  },
  "indicatif:futur-anterieur": {
    uses: ["An action completed before another future action", "A result assessed at a deadline", "A supposition about a past event"],
    contexts: ["Finishing the preparation will come before the arrival.", "A future deadline is used to assess the result.", "The speaker offers a probable explanation for a present situation."],
    reasons: ["The futur ant\xE9rieur marks completion before the second future reference point.", "This tense presents the distance as fully covered by that future moment.", "The futur ant\xE9rieur can express a supposition about what has happened."]
  },
  "indicatif:futur-proche": {
    uses: ["An imminent action", "An intention already decided on", "A visible consequence"],
    contexts: ["The situation shows that the fall is imminent.", "The project has been decided on and prepared.", "The clouds are a sign observable right now."],
    reasons: ["The futur proche directly links the prediction to present evidence.", "This form suits a concrete intention close to the present.", "Choosing the futur proche stresses the expected consequence of the present evidence."]
  },
  "subjonctif:present": {
    uses: ["A necessity", "A wish or intention", "A doubt or feeling"],
    contexts: ["\u201CIl faut que\u201D expresses a necessity.", "Success is desired, but is not presented as a fact.", "The speaker does not consider her knowledge certain."],
    reasons: ["The necessity requires the subjunctive; the present refers to an arrival that has not yet happened.", "The wish triggers the present subjunctive.", "The doubt leads to using the subjunctive rather than the indicative."]
  },
  "subjonctif:passe": {
    uses: ["A judgement about a completed action", "Regret or emotion connected to the past", "Doubt about an earlier event"],
    contexts: ["The success has already happened and causes a present emotion.", "The departure is complete before the regret is expressed.", "The possible receipt of the message comes before the current doubt."],
    reasons: ["The feeling calls for the subjunctive, and the earlier timing requires its past form.", "The past subjunctive combines a subjective view with a completed action.", "Doubt requires the subjunctive; the past form places receipt before that doubt."]
  },
  "subjonctif:imparfait": {
    uses: ["Literary tense agreement after a past-tense verb", "A wish or necessity in a formal narrative", "An uncompleted action viewed from the past"],
    contexts: ["The story is in the past and uses a literary register.", "A past necessity concerns a departure that was still to come at that time.", "A fear is reported in a past narrative."],
    reasons: ["The intention requires the subjunctive; the imparfait follows formal tense agreement with \u201Cvoulait\u201D.", "The imperfect subjunctive places this dependent action within a past viewpoint.", "Fear calls for the subjunctive, and the literary register selects the imperfect."]
  },
  "subjonctif:plus-que-parfait": {
    uses: ["An earlier action dependent on a past feeling", "Doubt or regret in a formal narrative", "Literary tense agreement"],
    contexts: ["The departure precedes the regret; both are in the past.", "The past doubt concerns an even earlier understanding.", "The acceptance had already occurred when he felt this joy."],
    reasons: ["The subjunctive conveys regret, and the pluperfect marks the earlier timing.", "The compound form orders the two moments in a literary register.", "The emotion requires the subjunctive; the earlier timing calls for the pluperfect."]
  },
  "conditionnel:present": {
    uses: ["The consequence of a condition", "A polite request", "Unconfirmed information"],
    contexts: ["Coming depends on a condition that is not fulfilled.", "The person makes a request without giving a direct order.", "The source is given, but the information is not confirmed."],
    reasons: ["The conditional presents the consequence as merely possible.", "The conditional softens the request and makes it more polite.", "The conditional signals the speaker\u2019s distance from the announcement."]
  },
  "conditionnel:passe-premiere-forme": {
    uses: ["The unreal consequence of a past condition", "Regret or reproach", "Unconfirmed information about the past"],
    contexts: ["The invitation was not received, so the visit did not happen.", "The speaker reproaches someone for an action not taken.", "The information is circulating, but still needs checking."],
    reasons: ["The past conditional expresses a consequence that did not happen in the past.", "This form gives a retrospective judgement on a past possibility.", "The past conditional signals caution about an event said to have happened."]
  },
  "conditionnel:passe-deuxieme-forme": {
    uses: ["An unreal past consequence in literary style", "Regret in a formal narrative", "A stylistic variant of the past conditional"],
    contexts: ["The request was not made; the acceptance remains imaginary.", "The storm prevented a planned departure.", "The wish was not fulfilled in the past."],
    reasons: ["The second form expresses an unreal past situation with a literary tone.", "The unreal context calls for the past conditional; this form marks a formal register.", "The literary form here stresses regret over a lost possibility."]
  },
  "imperatif:present": {
    uses: ["An order or prohibition", "Advice", "An invitation or instruction"],
    contexts: ["The speaker directly asks one person to act.", "A teacher advises several pupils or addresses one person formally.", "The person includes themself in the proposal."],
    reasons: ["The imperative suits the instruction, and the present aims at immediate action.", "The imperative can give advice without expressing an authoritarian order.", "The \u201Cnous\u201D form turns the imperative into a collective invitation."]
  },
  "imperatif:passe": {
    uses: ["A task to finish before a given time", "An instruction focused on a result", "An instruction requiring earlier completion"],
    contexts: ["By noon, the result must already have been achieved.", "The return must be complete when night begins.", "The speaker includes themself in a collective task to finish."],
    reasons: ["The imperative gives the instruction; its past form stresses completion before the deadline.", "The past imperative places the action before this future reference point.", "The compound form specifies the result expected before the arrival."]
  },
  "participe:present": {
    uses: ["Describing a noun through an action", "Expressing two simultaneous actions", "Shortening a relative clause"],
    contexts: ["The group is defined by the action of knowing.", "Seeing the rain accompanies and motivates the return.", "The action directly describes the noun \u201Ceau\u201D."],
    reasons: ["The present participle replaces \u201Cqui connaissent\u201D here and remains invariable.", "The non-finite form connects the two actions without another complete clause.", "The present participle retains a verbal function and does not agree like an adjective."]
  },
  "participe:passe": {
    uses: ["Forming a compound tense", "Describing the result of an action", "Forming the passive voice"],
    contexts: ["\u201CTermin\xE9\u201D completes the auxiliary avoir.", "\u201COuvertes\u201D describes the state of the windows.", "The sentence focuses on the road affected by the action."],
    reasons: ["The past participle is used here to form the pass\xE9 compos\xE9.", "Used as an adjective, the participle agrees with the feminine plural noun.", "\xCAtre and the past participle form the passive voice; \u201Cbloqu\xE9e\u201D agrees with \u201Croute\u201D."]
  },
  "participe:gerondif-present": {
    uses: ["Two simultaneous actions", "Manner or means", "A condition"],
    contexts: ["The same person listens and works at the same time.", "Practice is the means of making progress.", "Leaving immediately is the condition for arriving on time."],
    reasons: ["The g\xE9rondif marks simultaneous actions with a shared subject.", "The g\xE9rondif here answers the question \u201Chow?\u201D.", "The g\xE9rondif expresses a condition without a clause introduced by \u201Csi\u201D."]
  },
  "participe:gerondif-passe": {
    uses: ["An action completed before the main action", "A cause arising from an earlier event", "An earlier action that leads to a result"],
    contexts: ["She finishes first, then she can join the group.", "The departure comes before the journey without traffic jams.", "The checking is complete before its reassuring effect."],
    reasons: ["The past g\xE9rondif marks the earlier timing and explains the possibility that follows.", "The past form presents this earlier choice as the cause of the result.", "The past g\xE9rondif links the prior action to the result, with the same subject \u201Cil\u201D."]
  }
};

const it = {
  "indicatif:present": {
    uses: ["Un\u2019azione in corso adesso", "Un\u2019abitudine o una ripetizione", "Una verit\xE0 generale"],
    contexts: ["La persona descrive il gesto nel momento stesso in cui parla.", "\xAB Chaque matin \xBB indica un\u2019abitudine.", "Si tratta di un fatto scientifico generale."],
    reasons: ["L\u2019indicativo presenta il gesto come reale; il presente lo rende simultaneo al momento in cui si parla.", "Il presente \xE8 adatto a un\u2019azione che si ripete regolarmente.", "Il presente di verit\xE0 generale non dipende da un momento preciso."]
  },
  "indicatif:imparfait": {
    uses: ["L\u2019ambientazione e le circostanze di un racconto", "Un\u2019abitudine passata", "Un\u2019azione in corso che viene interrotta"],
    contexts: ["Il narratore presenta l\u2019ambientazione prima degli eventi.", "\xAB Tous les mercredis \xBB indica una ripetizione nel passato.", "La preparazione era gi\xE0 in corso al momento della telefonata."],
    reasons: ["L\u2019imparfait descrive uno stato duraturo sullo sfondo del racconto.", "L\u2019imparfait esprime un\u2019abitudine passata senza limiti precisi.", "L\u2019imparfait descrive l\u2019azione in corso; il pass\xE9 compos\xE9 segnala l\u2019evento che la interrompe."]
  },
  "indicatif:passe-compose": {
    uses: ["Un evento concluso", "Una sequenza di azioni in primo piano", "Un risultato ancora visibile adesso"],
    contexts: ["L\u2019invio \xE8 concluso e il momento \xE8 indicato.", "Le azioni fanno avanzare il racconto una dopo l\u2019altra.", "La perdita passata ha una conseguenza presente."],
    reasons: ["L\u2019indicativo afferma il fatto; il pass\xE9 compos\xE9 presenta l\u2019azione come compiuta.", "Il pass\xE9 compos\xE9 \xE8 adatto agli eventi successivi in primo piano.", "Il pass\xE9 compos\xE9 collega naturalmente l\u2019evento compiuto al suo risultato attuale."]
  },
  "indicatif:plus-que-parfait": {
    uses: ["Un\u2019azione anteriore a un\u2019altra azione passata", "Una causa gi\xE0 realizzata", "Un ritorno al passato in un racconto"],
    contexts: ["L\u2019acquisto precede l\u2019arrivo del treno.", "La ricezione della risposta spiega uno stato provato in seguito.", "Il racconto ritorna a un periodo precedente."],
    reasons: ["Il plus-que-parfait indica chiaramente l\u2019anteriorit\xE0 fra due fatti passati.", "Questo tempo presenta la causa come compiuta prima della sua conseguenza passata.", "Il plus-que-parfait introduce un ritorno al passato rispetto al momento narrato."]
  },
  "indicatif:passe-simple": {
    uses: ["Le azioni principali di un racconto scritto", "Un evento breve e delimitato", "Una successione di azioni concluse"],
    contexts: ["Un racconto scritto collega due azioni brevi.", "\xAB Soudain \xBB annuncia un\u2019interruzione improvvisa.", "Diverse tappe successive strutturano il racconto."],
    reasons: ["Il pass\xE9 simple fa progredire la storia attraverso eventi compiuti.", "Il pass\xE9 simple distingue questo evento dallo sfondo descritto all\u2019imparfait.", "Ogni verbo al pass\xE9 simple presenta una tappa completa."]
  },
  "indicatif:passe-anterieur": {
    uses: ["Un\u2019azione immediatamente anteriore a una al pass\xE9 simple", "Un\u2019azione compiuta prima della continuazione del racconto", "Proposizioni introdotte da quand, d\xE8s que o apr\xE8s que"],
    contexts: ["La chiusura della porta \xE8 completamente terminata prima della partenza.", "L\u2019inizio attende che il loro arrivo sia compiuto.", "La rilettura precede necessariamente la firma."],
    reasons: ["Il pass\xE9 ant\xE9rieur ordina due azioni ravvicinate in un racconto al pass\xE9 simple.", "Questo tempo sottolinea che la prima azione \xE8 compiuta prima della seconda.", "In questo registro scritto, il pass\xE9 ant\xE9rieur indica l\u2019anteriorit\xE0 immediata."]
  },
  "indicatif:futur-simple": {
    uses: ["Una previsione", "Una promessa o un impegno", "Un evento futuro con un riferimento temporale"],
    contexts: ["\xAB Demain \xBB colloca chiaramente la partenza dopo il momento presente.", "La persona assume un impegno per pi\xF9 tardi.", "Si tratta di una previsione basata su informazioni."],
    reasons: ["L\u2019indicativo annuncia la partenza come prevista; il futur simple la colloca nel futuro.", "Il futur simple d\xE0 alla promessa un valore diretto e sicuro.", "Il futuro \xE8 adatto a un fatto atteso ma non ancora realizzato."]
  },
  "indicatif:futur-anterieur": {
    uses: ["Un\u2019azione compiuta prima di un\u2019altra azione futura", "Un bilancio a una scadenza", "Una supposizione su un fatto passato"],
    contexts: ["La fine della preparazione preceder\xE0 l\u2019arrivo.", "Ci si colloca a una scadenza per fare un bilancio.", "Chi parla formula una spiegazione probabile di una situazione presente."],
    reasons: ["Il futur ant\xE9rieur indica il compimento prima del secondo riferimento futuro.", "Questo tempo presenta la distanza come interamente percorsa in quel momento futuro.", "Il futur ant\xE9rieur pu\xF2 esprimere una supposizione su quanto \xE8 accaduto."]
  },
  "indicatif:futur-proche": {
    uses: ["Un\u2019azione imminente", "Un\u2019intenzione gi\xE0 decisa", "Una conseguenza visibile"],
    contexts: ["La situazione mostra che la caduta \xE8 imminente.", "Il progetto \xE8 deciso e preparato.", "Le nuvole sono un segnale osservabile adesso."],
    reasons: ["Il futur proche collega direttamente la previsione agli indizi presenti.", "Questa forma \xE8 adatta a un\u2019intenzione concreta vicina al presente.", "La scelta del futur proche sottolinea la conseguenza attesa degli indizi presenti."]
  },
  "subjonctif:present": {
    uses: ["Una necessit\xE0", "Un desiderio o una volont\xE0", "Un dubbio o un sentimento"],
    contexts: ["\xAB Il faut que \xBB esprime una necessit\xE0.", "Il successo \xE8 desiderato, ma non \xE8 presentato come un fatto.", "Chi parla non considera certa la sua conoscenza."],
    reasons: ["La necessit\xE0 richiede il congiuntivo; il presente riguarda una venuta non ancora realizzata.", "Il desiderio richiede il subjonctif pr\xE9sent.", "Il dubbio porta a usare il congiuntivo anzich\xE9 l\u2019indicativo."]
  },
  "subjonctif:passe": {
    uses: ["Un giudizio su un\u2019azione conclusa", "Un rimpianto o un\u2019emozione legati al passato", "Un dubbio su un fatto anteriore"],
    contexts: ["Il successo \xE8 gi\xE0 avvenuto e provoca un\u2019emozione presente.", "La partenza \xE8 conclusa prima del rimpianto espresso.", "L\u2019eventuale ricezione precede il dubbio attuale."],
    reasons: ["Il sentimento richiede il congiuntivo e l\u2019anteriorit\xE0 esige la sua forma passata.", "Il subjonctif pass\xE9 combina il punto di vista soggettivo e l\u2019azione compiuta.", "Il dubbio richiede il congiuntivo; il passato colloca la ricezione prima del dubbio."]
  },
  "subjonctif:imparfait": {
    uses: ["La concordanza letteraria dopo un verbo al passato", "Un desiderio o una necessit\xE0 in un racconto formale", "Un\u2019azione non compiuta vista dal passato"],
    contexts: ["Il racconto \xE8 al passato e adotta un registro letterario.", "Una necessit\xE0 passata riguarda una partenza ancora futura in quel momento.", "Una paura \xE8 riferita in un racconto al passato."],
    reasons: ["La volont\xE0 richiede il congiuntivo; l\u2019imparfait rispetta la concordanza formale con \xAB voulait \xBB.", "Il subjonctif imparfait colloca l\u2019azione dipendente dal punto di vista del passato.", "La paura richiede il congiuntivo e il registro letterario sceglie l\u2019imparfait."]
  },
  "subjonctif:plus-que-parfait": {
    uses: ["Un\u2019azione anteriore dipendente da un sentimento passato", "Un dubbio o un rimpianto in un racconto formale", "La concordanza letteraria dei tempi"],
    contexts: ["La partenza precede il rimpianto, entrambi nel passato.", "Il dubbio passato riguarda una comprensione ancora anteriore.", "L\u2019accettazione era gi\xE0 avvenuta quando ha provato quella gioia."],
    reasons: ["Il congiuntivo esprime il rimpianto e il plus-que-parfait indica l\u2019anteriorit\xE0.", "La forma composta ordina i due momenti in un registro letterario.", "L\u2019emozione richiede il congiuntivo; l\u2019anteriorit\xE0 richiede il plus-que-parfait."]
  },
  "conditionnel:present": {
    uses: ["La conseguenza di una condizione", "Una richiesta cortese", "Un\u2019informazione non confermata"],
    contexts: ["La venuta dipende da una condizione non soddisfatta.", "La persona formula una richiesta senza dare un ordine diretto.", "La fonte \xE8 citata, ma l\u2019informazione non \xE8 confermata."],
    reasons: ["Il condizionale presenta la conseguenza come soltanto possibile.", "Il condizionale attenua la richiesta e la rende pi\xF9 cortese.", "Il condizionale indica la distanza di chi parla rispetto alla notizia."]
  },
  "conditionnel:passe-premiere-forme": {
    uses: ["La conseguenza irreale di una condizione passata", "Un rimpianto o un rimprovero", "Un\u2019informazione passata non confermata"],
    contexts: ["L\u2019invito non \xE8 stato ricevuto e quindi la visita non \xE8 avvenuta.", "Chi parla rimprovera un\u2019azione non compiuta.", "L\u2019informazione circola, ma resta da verificare."],
    reasons: ["Il conditionnel pass\xE9 esprime una conseguenza non realizzata nel passato.", "Questa forma d\xE0 un giudizio retrospettivo su una possibilit\xE0 passata.", "Il conditionnel pass\xE9 segnala una riserva su un evento che si suppone avvenuto."]
  },
  "conditionnel:passe-deuxieme-forme": {
    uses: ["Una conseguenza passata irreale in stile letterario", "Un rimpianto in un racconto formale", "Una variante stilistica del conditionnel pass\xE9"],
    contexts: ["La richiesta non \xE8 stata fatta; l\u2019accettazione resta immaginaria.", "Il temporale ha impedito una partenza prevista.", "Il desiderio non \xE8 stato realizzato nel passato."],
    reasons: ["La seconda forma esprime l\u2019irrealt\xE0 del passato con una tonalit\xE0 letteraria.", "Il contesto irreale richiede il conditionnel pass\xE9; questa forma indica un registro formale.", "La forma letteraria sottolinea qui il rimpianto per una possibilit\xE0 perduta."]
  },
  "imperatif:present": {
    uses: ["Un ordine o un divieto", "Un consiglio", "Un invito o un\u2019istruzione"],
    contexts: ["Chi parla chiede direttamente a una persona di agire.", "Un insegnante d\xE0 un consiglio a pi\xF9 alunni o si rivolge formalmente a una persona.", "La persona include s\xE9 stessa nella proposta."],
    reasons: ["L\u2019imperativo \xE8 adatto all\u2019istruzione e il presente mira a un\u2019esecuzione immediata.", "L\u2019imperativo pu\xF2 consigliare senza esprimere un ordine autoritario.", "La forma con \xAB nous \xBB trasforma l\u2019imperativo in un invito collettivo."]
  },
  "imperatif:passe": {
    uses: ["Un compito da finire prima di un momento dato", "Un\u2019istruzione che riguarda un risultato", "Un\u2019ingiunzione a completare prima"],
    contexts: ["A mezzogiorno il risultato dovr\xE0 essere gi\xE0 ottenuto.", "Il ritorno deve essere compiuto quando inizier\xE0 la notte.", "Chi parla si include in un compito collettivo da finire."],
    reasons: ["L\u2019imperativo d\xE0 l\u2019istruzione; la forma passata insiste sul compimento prima della scadenza.", "L\u2019imp\xE9ratif pass\xE9 colloca l\u2019azione prima di quel riferimento futuro.", "La forma composta fissa il risultato atteso prima dell\u2019arrivo."]
  },
  "participe:present": {
    uses: ["Caratterizzare un nome con un\u2019azione", "Esprimere due azioni simultanee", "Accorciare una proposizione relativa"],
    contexts: ["Il gruppo \xE8 definito dall\u2019azione di conoscere.", "La percezione della pioggia accompagna e motiva il ritorno.", "L\u2019azione caratterizza direttamente il nome \xAB eau \xBB."],
    reasons: ["Il participe pr\xE9sent sostituisce qui \xAB qui connaissent \xBB e resta invariabile.", "La forma non personale collega le due azioni senza una nuova proposizione completa.", "Il participe pr\xE9sent conserva un valore verbale e non si accorda come un aggettivo."]
  },
  "participe:passe": {
    uses: ["Formare un tempo composto", "Caratterizzare il risultato di un\u2019azione", "Costruire la forma passiva"],
    contexts: ["\xAB Termin\xE9 \xBB completa l\u2019ausiliare avoir.", "\xAB Ouvertes \xBB descrive lo stato delle finestre.", "La frase mette in risalto la strada che subisce l\u2019azione."],
    reasons: ["Il participe pass\xE9 permette qui di costruire il pass\xE9 compos\xE9.", "Usato come aggettivo, il participio si accorda con il nome femminile plurale.", "\xCAtre e il participe pass\xE9 costruiscono la forma passiva; \xAB bloqu\xE9e \xBB si accorda con \xAB route \xBB."]
  },
  "participe:gerondif-present": {
    uses: ["Due azioni simultanee", "Il modo o il mezzo", "Una condizione"],
    contexts: ["La stessa persona ascolta e lavora nello stesso momento.", "La pratica \xE8 il mezzo per progredire.", "La partenza immediata \xE8 la condizione per arrivare in orario."],
    reasons: ["Il g\xE9rondif indica simultaneit\xE0 con un soggetto comune.", "Il g\xE9rondif risponde qui alla domanda \xAB come? \xBB.", "Il g\xE9rondif esprime una condizione senza una proposizione con \xAB si \xBB."]
  },
  "participe:gerondif-passe": {
    uses: ["Un\u2019azione compiuta prima dell\u2019azione principale", "La causa derivante da un fatto anteriore", "Un\u2019azione anteriore che permette un risultato"],
    contexts: ["Prima finisce, poi pu\xF2 raggiungere il gruppo.", "La partenza precede il tragitto senza ingorghi.", "La verifica \xE8 conclusa prima del suo effetto rassicurante."],
    reasons: ["Il g\xE9rondif pass\xE9 indica l\u2019anteriorit\xE0 e spiega la possibilit\xE0 successiva.", "La forma passata presenta questa scelta anteriore come causa del risultato.", "Il g\xE9rondif pass\xE9 collega l\u2019azione precedente al risultato, con lo stesso soggetto \xAB il \xBB."]
  }
};

const es = {
  "indicatif:present": {
    uses: ["Una acci\xF3n que sucede ahora", "Un h\xE1bito o una repetici\xF3n", "Una verdad general"],
    contexts: ["La persona describe su gesto en el mismo momento en que habla.", "\xAB Chaque matin \xBB indica un h\xE1bito.", "Se trata de un hecho cient\xEDfico general."],
    reasons: ["El indicativo presenta el gesto como real; el presente lo hace simult\xE1neo al momento de hablar.", "El presente es adecuado para una acci\xF3n que se repite regularmente.", "El presente de verdad general no depende de un momento concreto."]
  },
  "indicatif:imparfait": {
    uses: ["El escenario y las circunstancias de un relato", "Un h\xE1bito pasado", "Una acci\xF3n en curso que se interrumpe"],
    contexts: ["El narrador presenta el escenario antes de los acontecimientos.", "\xAB Tous les mercredis \xBB indica una repetici\xF3n en el pasado.", "La preparaci\xF3n ya estaba en curso cuando lleg\xF3 la llamada."],
    reasons: ["El imparfait describe un estado duradero en el trasfondo del relato.", "El imparfait expresa un h\xE1bito pasado sin l\xEDmites precisos.", "El imparfait describe la acci\xF3n en curso; el pass\xE9 compos\xE9 se\xF1ala el acontecimiento que la interrumpe."]
  },
  "indicatif:passe-compose": {
    uses: ["Un acontecimiento terminado", "Una secuencia de acciones en primer plano", "Un resultado todav\xEDa visible ahora"],
    contexts: ["El env\xEDo est\xE1 terminado y el momento est\xE1 indicado.", "Las acciones hacen avanzar el relato una tras otra.", "La p\xE9rdida pasada tiene una consecuencia presente."],
    reasons: ["El indicativo afirma el hecho; el pass\xE9 compos\xE9 presenta la acci\xF3n como terminada.", "El pass\xE9 compos\xE9 es adecuado para los acontecimientos sucesivos en primer plano.", "El pass\xE9 compos\xE9 relaciona naturalmente el acontecimiento terminado con su resultado actual."]
  },
  "indicatif:plus-que-parfait": {
    uses: ["Una acci\xF3n anterior a otra acci\xF3n pasada", "Una causa ya realizada", "Un retroceso temporal en un relato"],
    contexts: ["La compra precede a la llegada del tren.", "La recepci\xF3n de la respuesta explica un estado sentido despu\xE9s.", "El relato vuelve a un periodo anterior."],
    reasons: ["El plus-que-parfait indica claramente la anterioridad entre dos hechos pasados.", "Este tiempo presenta la causa como terminada antes de su consecuencia pasada.", "El plus-que-parfait introduce un retroceso respecto al momento narrado."]
  },
  "indicatif:passe-simple": {
    uses: ["Las acciones principales de un relato escrito", "Un acontecimiento breve y delimitado", "Una sucesi\xF3n de acciones terminadas"],
    contexts: ["Un relato escrito enlaza dos acciones breves.", "\xAB Soudain \xBB anuncia una ruptura puntual.", "Varias etapas sucesivas estructuran el relato."],
    reasons: ["El pass\xE9 simple hace avanzar la historia con acontecimientos terminados.", "El pass\xE9 simple distingue este acontecimiento del escenario descrito en imparfait.", "Cada verbo en pass\xE9 simple presenta una etapa completa."]
  },
  "indicatif:passe-anterieur": {
    uses: ["Una acci\xF3n inmediatamente anterior a otra en pass\xE9 simple", "Una acci\xF3n terminada antes de continuar el relato", "Oraciones introducidas por quand, d\xE8s que o apr\xE8s que"],
    contexts: ["El cierre de la puerta ha terminado por completo antes de la salida.", "El comienzo espera a que su llegada est\xE9 completada.", "La relectura precede necesariamente a la firma."],
    reasons: ["El pass\xE9 ant\xE9rieur ordena dos acciones pr\xF3ximas en un relato en pass\xE9 simple.", "Este tiempo subraya que la primera acci\xF3n termina antes de la segunda.", "En este registro escrito, el pass\xE9 ant\xE9rieur indica la anterioridad inmediata."]
  },
  "indicatif:futur-simple": {
    uses: ["Una previsi\xF3n", "Una promesa o un compromiso", "Un acontecimiento futuro con referencia temporal"],
    contexts: ["\xAB Demain \xBB sit\xFAa claramente la salida despu\xE9s del momento presente.", "La persona asume un compromiso para m\xE1s tarde.", "Se trata de una previsi\xF3n basada en informaci\xF3n."],
    reasons: ["El indicativo anuncia la salida como prevista; el futur simple la sit\xFAa en el futuro.", "El futur simple da a la promesa un valor directo y seguro.", "El futuro es adecuado para un hecho esperado que todav\xEDa no ha ocurrido."]
  },
  "indicatif:futur-anterieur": {
    uses: ["Una acci\xF3n terminada antes de otra acci\xF3n futura", "Un balance en una fecha l\xEDmite", "Una suposici\xF3n sobre un hecho pasado"],
    contexts: ["El final de la preparaci\xF3n preceder\xE1 a la llegada.", "Se toma una fecha l\xEDmite como referencia para hacer un balance.", "Quien habla formula una explicaci\xF3n probable de una situaci\xF3n presente."],
    reasons: ["El futur ant\xE9rieur indica la finalizaci\xF3n antes del segundo punto de referencia futuro.", "Este tiempo presenta la distancia como completamente recorrida en ese momento futuro.", "El futur ant\xE9rieur puede expresar una suposici\xF3n sobre lo que ha ocurrido."]
  },
  "indicatif:futur-proche": {
    uses: ["Una acci\xF3n inminente", "Una intenci\xF3n ya decidida", "Una consecuencia visible"],
    contexts: ["La situaci\xF3n muestra que la ca\xEDda es inminente.", "El proyecto est\xE1 decidido y preparado.", "Las nubes son una se\xF1al observable ahora."],
    reasons: ["El futur proche relaciona directamente la predicci\xF3n con los indicios presentes.", "Esta forma es adecuada para una intenci\xF3n concreta cercana al presente.", "La elecci\xF3n del futur proche destaca la consecuencia esperada de los indicios presentes."]
  },
  "subjonctif:present": {
    uses: ["Una necesidad", "Un deseo o una voluntad", "Una duda o un sentimiento"],
    contexts: ["\xAB Il faut que \xBB expresa una necesidad.", "El \xE9xito es deseado, pero no se presenta como un hecho.", "Quien habla no considera seguro su conocimiento."],
    reasons: ["La necesidad exige el subjuntivo; el presente se refiere a una llegada todav\xEDa no realizada.", "El deseo requiere el subjonctif pr\xE9sent.", "La duda lleva a presentar la acci\xF3n en subjuntivo en lugar de indicativo."]
  },
  "subjonctif:passe": {
    uses: ["Un juicio sobre una acci\xF3n terminada", "Un arrepentimiento o una emoci\xF3n ligados al pasado", "Una duda sobre un hecho anterior"],
    contexts: ["El \xE9xito ya ha ocurrido y provoca una emoci\xF3n presente.", "La salida est\xE1 terminada antes de expresar el arrepentimiento.", "La posible recepci\xF3n precede a la duda actual."],
    reasons: ["El sentimiento requiere el subjuntivo y la anterioridad exige su forma pasada.", "El subjonctif pass\xE9 combina el punto de vista subjetivo con la acci\xF3n terminada.", "La duda exige el subjuntivo; el pasado sit\xFAa la recepci\xF3n antes de esa duda."]
  },
  "subjonctif:imparfait": {
    uses: ["La concordancia literaria despu\xE9s de un verbo en pasado", "Un deseo o una necesidad en un relato formal", "Una acci\xF3n no terminada vista desde el pasado"],
    contexts: ["El relato est\xE1 en pasado y adopta un registro literario.", "Una necesidad pasada afecta a una salida todav\xEDa futura en aquel momento.", "Se relata un temor en una narraci\xF3n en pasado."],
    reasons: ["La voluntad exige el subjuntivo; el imparfait respeta la concordancia formal con \xAB voulait \xBB.", "El subjonctif imparfait sit\xFAa esta acci\xF3n dependiente desde el punto de vista pasado.", "El temor requiere el subjuntivo y el registro literario elige el imparfait."]
  },
  "subjonctif:plus-que-parfait": {
    uses: ["Una acci\xF3n anterior dependiente de un sentimiento pasado", "Una duda o un arrepentimiento en un relato formal", "La concordancia literaria de los tiempos"],
    contexts: ["La salida precede al arrepentimiento; ambos est\xE1n en el pasado.", "La duda pasada se refiere a una comprensi\xF3n todav\xEDa anterior.", "La aceptaci\xF3n ya hab\xEDa ocurrido cuando sinti\xF3 esa alegr\xEDa."],
    reasons: ["El subjuntivo expresa el arrepentimiento y el plus-que-parfait indica la anterioridad.", "La forma compuesta ordena los dos momentos en un registro literario.", "La emoci\xF3n exige el subjuntivo; la anterioridad requiere el plus-que-parfait."]
  },
  "conditionnel:present": {
    uses: ["La consecuencia de una condici\xF3n", "Una petici\xF3n cort\xE9s", "Una informaci\xF3n no confirmada"],
    contexts: ["La llegada depende de una condici\xF3n que no se cumple.", "La persona formula una petici\xF3n sin dar una orden directa.", "Se cita la fuente, pero la informaci\xF3n no est\xE1 confirmada."],
    reasons: ["El condicional presenta la consecuencia como meramente posible.", "El condicional suaviza la petici\xF3n y la hace m\xE1s cort\xE9s.", "El condicional marca la distancia de quien habla respecto a la noticia."]
  },
  "conditionnel:passe-premiere-forme": {
    uses: ["La consecuencia irreal de una condici\xF3n pasada", "Un arrepentimiento o un reproche", "Una informaci\xF3n pasada no confirmada"],
    contexts: ["La invitaci\xF3n no se recibi\xF3 y, por tanto, la visita no ocurri\xF3.", "Quien habla reprocha una acci\xF3n no realizada.", "La informaci\xF3n circula, pero a\xFAn debe comprobarse."],
    reasons: ["El conditionnel pass\xE9 expresa una consecuencia no realizada en el pasado.", "Esta forma da un juicio retrospectivo sobre una posibilidad pasada.", "El conditionnel pass\xE9 se\xF1ala una reserva sobre un acontecimiento supuestamente ocurrido."]
  },
  "conditionnel:passe-deuxieme-forme": {
    uses: ["Una consecuencia pasada irreal en estilo literario", "Un arrepentimiento en un relato formal", "Una variante estil\xEDstica del conditionnel pass\xE9"],
    contexts: ["La petici\xF3n no se hizo; la aceptaci\xF3n sigue siendo imaginaria.", "La tormenta impidi\xF3 una salida prevista.", "El deseo no se cumpli\xF3 en el pasado."],
    reasons: ["La segunda forma expresa la irrealidad del pasado con un tono literario.", "El contexto irreal requiere el conditionnel pass\xE9; esta forma indica un registro formal.", "La forma literaria destaca aqu\xED el pesar por una posibilidad perdida."]
  },
  "imperatif:present": {
    uses: ["Una orden o una prohibici\xF3n", "Un consejo", "Una invitaci\xF3n o una instrucci\xF3n"],
    contexts: ["Quien habla pide directamente a una persona que act\xFAe.", "Un docente aconseja a varios alumnos o trata de usted a una persona.", "La persona se incluye en la propuesta."],
    reasons: ["El imperativo es adecuado para la instrucci\xF3n y el presente busca una ejecuci\xF3n inmediata.", "El imperativo puede aconsejar sin expresar una orden autoritaria.", "La forma con \xAB nous \xBB convierte el imperativo en una invitaci\xF3n colectiva."]
  },
  "imperatif:passe": {
    uses: ["Una tarea que debe terminar antes de un momento dado", "Una instrucci\xF3n centrada en un resultado", "Una orden de finalizaci\xF3n previa"],
    contexts: ["Al mediod\xEDa, el resultado ya deber\xE1 haberse obtenido.", "El regreso debe estar completado cuando empiece la noche.", "Quien habla se incluye en una tarea colectiva que hay que terminar."],
    reasons: ["El imperativo da la instrucci\xF3n; su forma pasada insiste en terminar antes del plazo.", "El imp\xE9ratif pass\xE9 sit\xFAa la acci\xF3n antes de ese punto de referencia futuro.", "La forma compuesta fija el resultado esperado antes de la llegada."]
  },
  "participe:present": {
    uses: ["Caracterizar un nombre mediante una acci\xF3n", "Expresar dos acciones simult\xE1neas", "Acortar una oraci\xF3n de relativo"],
    contexts: ["El grupo se define por la acci\xF3n de conocer.", "La percepci\xF3n de la lluvia acompa\xF1a y motiva el regreso.", "La acci\xF3n caracteriza directamente al nombre \xAB eau \xBB."],
    reasons: ["El participe pr\xE9sent sustituye aqu\xED a \xAB qui connaissent \xBB y permanece invariable.", "La forma no personal relaciona las dos acciones sin otra oraci\xF3n completa.", "El participe pr\xE9sent conserva un valor verbal y no concuerda como un adjetivo."]
  },
  "participe:passe": {
    uses: ["Formar un tiempo compuesto", "Caracterizar el resultado de una acci\xF3n", "Construir la voz pasiva"],
    contexts: ["\xAB Termin\xE9 \xBB completa el auxiliar avoir.", "\xAB Ouvertes \xBB describe el estado de las ventanas.", "La frase destaca la carretera que recibe la acci\xF3n."],
    reasons: ["El participe pass\xE9 permite formar aqu\xED el pass\xE9 compos\xE9.", "Usado como adjetivo, el participio concuerda con el nombre femenino plural.", "\xCAtre y el participe pass\xE9 forman la voz pasiva; \xAB bloqu\xE9e \xBB concuerda con \xAB route \xBB."]
  },
  "participe:gerondif-present": {
    uses: ["Dos acciones simult\xE1neas", "La manera o el medio", "Una condici\xF3n"],
    contexts: ["La misma persona escucha y trabaja al mismo tiempo.", "La pr\xE1ctica es el medio para progresar.", "La salida inmediata es la condici\xF3n para llegar a tiempo."],
    reasons: ["El g\xE9rondif indica simultaneidad con un sujeto com\xFAn.", "El g\xE9rondif responde aqu\xED a la pregunta \xAB \xBFc\xF3mo? \xBB.", "El g\xE9rondif expresa una condici\xF3n sin una oraci\xF3n introducida por \xAB si \xBB."]
  },
  "participe:gerondif-passe": {
    uses: ["Una acci\xF3n terminada antes de la acci\xF3n principal", "La causa derivada de un hecho anterior", "Una acci\xF3n anterior que permite obtener un resultado"],
    contexts: ["Primero termina y despu\xE9s puede unirse al grupo.", "La salida precede al trayecto sin atascos.", "La comprobaci\xF3n termina antes de su efecto tranquilizador."],
    reasons: ["El g\xE9rondif pass\xE9 indica anterioridad y explica la posibilidad posterior.", "La forma pasada presenta esa elecci\xF3n anterior como causa del resultado.", "El g\xE9rondif pass\xE9 relaciona la acci\xF3n previa con el resultado, con el mismo sujeto \xAB il \xBB."]
  }
};

const nl = {
  "indicatif:present": {
    uses: ["Een handeling die nu plaatsvindt", "Een gewoonte of herhaling", "Een algemene waarheid"],
    contexts: ["De persoon beschrijft de handeling precies op het moment van spreken.", "\u201CChaque matin\u201D wijst op een gewoonte.", "Het gaat om een algemeen wetenschappelijk feit."],
    reasons: ["De indicatif stelt de handeling als werkelijk voor; de pr\xE9sent laat ze samenvallen met het spreken.", "De pr\xE9sent past bij een handeling die regelmatig terugkeert.", "De pr\xE9sent voor een algemene waarheid is niet aan een bepaald moment gebonden."]
  },
  "indicatif:imparfait": {
    uses: ["De achtergrond en omstandigheden van een verhaal", "Een vroegere gewoonte", "Een lopende handeling die wordt onderbroken"],
    contexts: ["De verteller schetst de achtergrond v\xF3\xF3r de gebeurtenissen.", "\u201CTous les mercredis\u201D duidt op herhaling in het verleden.", "De voorbereiding was al bezig toen de oproep kwam."],
    reasons: ["De imparfait beschrijft een aanhoudende toestand op de achtergrond van het verhaal.", "De imparfait drukt een vroegere gewoonte uit zonder duidelijke tijdsgrenzen.", "De imparfait beschrijft de lopende handeling; de pass\xE9 compos\xE9 geeft de onderbrekende gebeurtenis aan."]
  },
  "indicatif:passe-compose": {
    uses: ["Een afgeronde gebeurtenis", "Een reeks handelingen op de voorgrond", "Een resultaat dat nu nog zichtbaar is"],
    contexts: ["Het versturen is afgerond en het tijdstip is aangegeven.", "De handelingen brengen het verhaal na elkaar vooruit.", "Het vroegere verlies heeft een gevolg in het heden."],
    reasons: ["De indicatif bevestigt het feit; de pass\xE9 compos\xE9 stelt de handeling als afgerond voor.", "De pass\xE9 compos\xE9 past bij opeenvolgende gebeurtenissen op de voorgrond.", "De pass\xE9 compos\xE9 verbindt de afgeronde gebeurtenis op natuurlijke wijze met het huidige resultaat."]
  },
  "indicatif:plus-que-parfait": {
    uses: ["Een handeling v\xF3\xF3r een andere handeling in het verleden", "Een oorzaak die al had plaatsgevonden", "Een terugblik in een verhaal"],
    contexts: ["Het kopen gaat vooraf aan de aankomst van de trein.", "Het ontvangen van het antwoord verklaart een later gevoelde toestand.", "Het verhaal keert terug naar een eerdere periode."],
    reasons: ["De plus-que-parfait maakt duidelijk welk van twee feiten in het verleden eerst plaatsvond.", "Deze tijd stelt de oorzaak als afgerond voor v\xF3\xF3r het gevolg in het verleden.", "De plus-que-parfait opent een terugblik ten opzichte van het vertelde moment."]
  },
  "indicatif:passe-simple": {
    uses: ["De belangrijkste handelingen in een geschreven verhaal", "Een korte, afgebakende gebeurtenis", "Een opeenvolging van afgeronde handelingen"],
    contexts: ["Een geschreven verhaal verbindt twee korte handelingen.", "\u201CSoudain\u201D kondigt een plotselinge onderbreking aan.", "Verschillende opeenvolgende stappen geven het verhaal structuur."],
    reasons: ["De pass\xE9 simple brengt het verhaal vooruit met afgeronde gebeurtenissen.", "De pass\xE9 simple onderscheidt deze gebeurtenis van de achtergrond in de imparfait.", "Elk werkwoord in de pass\xE9 simple stelt een volledige stap voor."]
  },
  "indicatif:passe-anterieur": {
    uses: ["Een handeling vlak v\xF3\xF3r een handeling in de pass\xE9 simple", "Een handeling die afgerond is v\xF3\xF3r het verhaal verdergaat", "Bijzinnen met quand, d\xE8s que of apr\xE8s que"],
    contexts: ["Het sluiten van de deur is volledig afgerond v\xF3\xF3r het vertrek.", "Het begin wacht tot hun aankomst voltooid is.", "Het herlezen gaat noodzakelijk vooraf aan het ondertekenen."],
    reasons: ["De pass\xE9 ant\xE9rieur ordent twee kort opeenvolgende handelingen in een verhaal in de pass\xE9 simple.", "Deze tijd benadrukt dat de eerste handeling v\xF3\xF3r de tweede voltooid is.", "In dit geschreven register duidt de pass\xE9 ant\xE9rieur die onmiddellijke voortijdigheid aan."]
  },
  "indicatif:futur-simple": {
    uses: ["Een voorspelling", "Een belofte of toezegging", "Een toekomstige gebeurtenis met een tijdsaanduiding"],
    contexts: ["\u201CDemain\u201D plaatst het vertrek duidelijk na het huidige moment.", "De persoon doet een toezegging voor later.", "Het gaat om een voorspelling op basis van informatie."],
    reasons: ["De indicatif kondigt het vertrek als gepland aan; de futur simple plaatst het in de toekomst.", "De futur simple geeft de belofte een direct en zeker karakter.", "De toekomstige tijd past bij een verwacht feit dat nog niet is gebeurd."]
  },
  "indicatif:futur-anterieur": {
    uses: ["Een handeling die v\xF3\xF3r een andere toekomstige handeling voltooid is", "Een balans op een einddatum", "Een vermoeden over een feit in het verleden"],
    contexts: ["Het afronden van de voorbereiding zal aan de aankomst voorafgaan.", "Een toekomstige einddatum dient om de balans op te maken.", "De spreker geeft een waarschijnlijke verklaring voor een huidige situatie."],
    reasons: ["De futur ant\xE9rieur duidt voltooiing v\xF3\xF3r het tweede toekomstige referentiepunt aan.", "Deze tijd stelt de afstand op dat toekomstige moment als volledig afgelegd voor.", "De futur ant\xE9rieur kan een vermoeden uitdrukken over wat er gebeurd is."]
  },
  "indicatif:futur-proche": {
    uses: ["Een handeling die op het punt staat te gebeuren", "Een al vastgelegd voornemen", "Een zichtbaar gevolg"],
    contexts: ["De situatie toont dat het glas zo zal vallen.", "Het plan is besloten en voorbereid.", "De wolken zijn een teken dat nu waarneembaar is."],
    reasons: ["De futur proche verbindt de voorspelling rechtstreeks met huidige aanwijzingen.", "Deze vorm past bij een concreet voornemen dicht bij het heden.", "De keuze voor de futur proche benadrukt het verwachte gevolg van de huidige aanwijzingen."]
  },
  "subjonctif:present": {
    uses: ["Een noodzaak", "Een wens of wil", "Een twijfel of gevoel"],
    contexts: ["\u201CIl faut que\u201D drukt een noodzaak uit.", "Het succes is gewenst, maar wordt niet als feit voorgesteld.", "De spreker beschouwt haar kennis niet als zeker."],
    reasons: ["De noodzaak vereist de subjonctif; de pr\xE9sent verwijst naar een komst die nog niet heeft plaatsgevonden.", "De wens leidt tot de subjonctif pr\xE9sent.", "De twijfel leidt tot de subjonctif in plaats van de indicatif."]
  },
  "subjonctif:passe": {
    uses: ["Een oordeel over een afgeronde handeling", "Spijt of een emotie verbonden met het verleden", "Twijfel over een eerder feit"],
    contexts: ["Het succes heeft al plaatsgevonden en veroorzaakt een huidige emotie.", "Het vertrek is afgerond v\xF3\xF3r de geuite spijt.", "De mogelijke ontvangst gaat vooraf aan de huidige twijfel."],
    reasons: ["Het gevoel vraagt om de subjonctif en de voortijdigheid vereist de verleden vorm.", "De subjonctif pass\xE9 verbindt een subjectieve blik met een afgeronde handeling.", "De twijfel vereist de subjonctif; de verleden vorm plaatst de ontvangst v\xF3\xF3r die twijfel."]
  },
  "subjonctif:imparfait": {
    uses: ["Literaire tijdsovereenkomst na een werkwoord in het verleden", "Een wens of noodzaak in een formeel verhaal", "Een onvoltooide handeling gezien vanuit het verleden"],
    contexts: ["Het verhaal staat in het verleden en heeft een literair register.", "Een vroegere noodzaak betreft een vertrek dat op dat moment nog moest gebeuren.", "Een angst wordt weergegeven in een verhaal in het verleden."],
    reasons: ["De wil vereist de subjonctif; de imparfait volgt de formele tijdsovereenkomst met \u201Cvoulait\u201D.", "De subjonctif imparfait plaatst deze afhankelijke handeling vanuit het vroegere gezichtspunt.", "De angst vraagt om de subjonctif en het literaire register kiest de imparfait."]
  },
  "subjonctif:plus-que-parfait": {
    uses: ["Een eerdere handeling die afhangt van een gevoel in het verleden", "Twijfel of spijt in een formeel verhaal", "Literaire tijdsovereenkomst"],
    contexts: ["Het vertrek gaat vooraf aan de spijt; beide liggen in het verleden.", "De vroegere twijfel betreft een nog eerder begrijpen.", "De instemming was al gegeven toen hij die vreugde voelde."],
    reasons: ["De subjonctif drukt de spijt uit en de plus-que-parfait geeft de voortijdigheid aan.", "De samengestelde vorm ordent beide momenten in een literair register.", "De emotie vereist de subjonctif; de voortijdigheid vraagt om de plus-que-parfait."]
  },
  "conditionnel:present": {
    uses: ["Het gevolg van een voorwaarde", "Een beleefd verzoek", "Onbevestigde informatie"],
    contexts: ["Het komen hangt af van een niet-vervulde voorwaarde.", "De persoon formuleert een verzoek zonder een rechtstreeks bevel te geven.", "De bron wordt genoemd, maar de informatie is niet bevestigd."],
    reasons: ["De conditionnel stelt het gevolg als slechts mogelijk voor.", "De conditionnel verzacht het verzoek en maakt het beleefder.", "De conditionnel geeft de afstand van de spreker tot het bericht aan."]
  },
  "conditionnel:passe-premiere-forme": {
    uses: ["Het onwerkelijke gevolg van een vroegere voorwaarde", "Spijt of een verwijt", "Onbevestigde informatie over het verleden"],
    contexts: ["De uitnodiging is niet ontvangen en het bezoek heeft dus niet plaatsgevonden.", "De spreker verwijt iemand een niet-uitgevoerde handeling.", "De informatie doet de ronde, maar moet nog gecontroleerd worden."],
    reasons: ["De conditionnel pass\xE9 drukt een gevolg uit dat in het verleden niet is gebeurd.", "Deze vorm geeft achteraf een oordeel over een vroegere mogelijkheid.", "De conditionnel pass\xE9 duidt op voorbehoud bij een gebeurtenis die zou hebben plaatsgevonden."]
  },
  "conditionnel:passe-deuxieme-forme": {
    uses: ["Een onwerkelijk gevolg in het verleden in literaire stijl", "Spijt in een formeel verhaal", "Een stilistische variant van de conditionnel pass\xE9"],
    contexts: ["Het verzoek is niet gedaan; de instemming blijft denkbeeldig.", "Het onweer verhinderde een gepland vertrek.", "De wens is in het verleden niet vervuld."],
    reasons: ["De tweede vorm drukt het onwerkelijke verleden uit met een literaire toon.", "De onwerkelijke context vraagt om de conditionnel pass\xE9; deze vorm duidt een formeel register aan.", "De literaire vorm benadrukt hier de spijt over een verloren mogelijkheid."]
  },
  "imperatif:present": {
    uses: ["Een bevel of verbod", "Een advies", "Een uitnodiging of instructie"],
    contexts: ["De spreker vraagt rechtstreeks aan \xE9\xE9n persoon om te handelen.", "Een leerkracht geeft meerdere leerlingen advies of spreekt \xE9\xE9n persoon beleefd aan.", "De persoon betrekt zichzelf bij het voorstel."],
    reasons: ["De imp\xE9ratif past bij de instructie en de pr\xE9sent richt zich op onmiddellijke uitvoering.", "De imp\xE9ratif kan advies geven zonder een autoritair bevel uit te drukken.", "De vorm met \u201Cnous\u201D maakt van de imp\xE9ratif een gezamenlijke uitnodiging."]
  },
  "imperatif:passe": {
    uses: ["Een taak die v\xF3\xF3r een bepaald moment klaar moet zijn", "Een instructie gericht op een resultaat", "Een opdracht om iets vooraf af te ronden"],
    contexts: ["Tegen de middag moet het resultaat al bereikt zijn.", "De terugkeer moet voltooid zijn wanneer de nacht begint.", "De spreker betrekt zichzelf bij een gezamenlijke taak die af moet."],
    reasons: ["De imp\xE9ratif geeft de instructie; de verleden vorm benadrukt de voltooiing v\xF3\xF3r de deadline.", "De imp\xE9ratif pass\xE9 plaatst de handeling v\xF3\xF3r dit toekomstige referentiepunt.", "De samengestelde vorm bepaalt het verwachte resultaat v\xF3\xF3r de aankomst."]
  },
  "participe:present": {
    uses: ["Een zelfstandig naamwoord nader bepalen door een handeling", "Twee gelijktijdige handelingen uitdrukken", "Een betrekkelijke bijzin verkorten"],
    contexts: ["De groep wordt bepaald door het kennen van het antwoord.", "Het zien van de regen begeleidt en motiveert de terugkeer.", "De handeling bepaalt rechtstreeks het zelfstandig naamwoord \u201Ceau\u201D."],
    reasons: ["Het participe pr\xE9sent vervangt hier \u201Cqui connaissent\u201D en blijft onveranderlijk.", "De onpersoonlijke vorm verbindt de twee handelingen zonder een nieuwe volledige bijzin.", "Het participe pr\xE9sent behoudt een werkwoordelijke functie en wordt niet als een bijvoeglijk naamwoord aangepast."]
  },
  "participe:passe": {
    uses: ["Een samengestelde tijd vormen", "Het resultaat van een handeling beschrijven", "De lijdende vorm maken"],
    contexts: ["\u201CTermin\xE9\u201D vult het hulpwerkwoord avoir aan.", "\u201COuvertes\u201D beschrijft de toestand van de ramen.", "De zin legt de nadruk op de weg die de handeling ondergaat."],
    reasons: ["Het participe pass\xE9 vormt hier samen met het hulpwerkwoord de pass\xE9 compos\xE9.", "Als bijvoeglijk naamwoord stemt het deelwoord overeen met het vrouwelijke zelfstandig naamwoord in het meervoud.", "\xCAtre en het participe pass\xE9 vormen de lijdende vorm; \u201Cbloqu\xE9e\u201D stemt overeen met \u201Croute\u201D."]
  },
  "participe:gerondif-present": {
    uses: ["Twee gelijktijdige handelingen", "De manier of het middel", "Een voorwaarde"],
    contexts: ["Dezelfde persoon luistert en werkt op hetzelfde moment.", "Oefenen is het middel om vooruitgang te boeken.", "Onmiddellijk vertrekken is de voorwaarde om op tijd aan te komen."],
    reasons: ["De g\xE9rondif duidt gelijktijdigheid aan met een gemeenschappelijk onderwerp.", "De g\xE9rondif beantwoordt hier de vraag \u201Choe?\u201D.", "De g\xE9rondif drukt een voorwaarde uit zonder een bijzin met \u201Csi\u201D."]
  },
  "participe:gerondif-passe": {
    uses: ["Een handeling die v\xF3\xF3r de hoofdhandeling voltooid is", "Een oorzaak uit een eerder feit", "Een eerdere handeling die een resultaat mogelijk maakt"],
    contexts: ["Ze rondt eerst af en kan daarna bij de groep aansluiten.", "Het vertrek gaat vooraf aan de rit zonder files.", "De controle is afgerond v\xF3\xF3r het geruststellende effect."],
    reasons: ["De g\xE9rondif pass\xE9 geeft voortijdigheid aan en verklaart de mogelijkheid die volgt.", "De verleden vorm stelt deze eerdere keuze als oorzaak van het resultaat voor.", "De g\xE9rondif pass\xE9 verbindt de eerdere handeling met het resultaat, met hetzelfde onderwerp \u201Cil\u201D."]
  }
};

const exerciseTranslations = {
  de: {
    "present-indicatif": ["\xDCbe das Pr\xE9sent de l\u2019indicatif mit Verben deiner Wahl. Die Zeitform ist bereits ausgew\xE4hlt: Passe die Fragen an und beginne direkt online.", "Das Pr\xE9sent dr\xFCckt eine gegenw\xE4rtige Handlung, eine Gewohnheit oder eine allgemeine Wahrheit aus. Es kann auch eine Erz\xE4hlung lebendiger machen."],
    imparfait: ["Wiederhole das Imparfait mit einer pers\xF6nlichen \xDCbung. Die Zeitform ist vorausgew\xE4hlt; du w\xE4hlst die Verben und passenden Optionen.", "Das Imparfait beschreibt oft eine Gewohnheit, eine laufende Handlung oder den Hintergrund einer vergangenen Erz\xE4hlung. Seine Endungen sind -ais, -ais, -ait, -ions, -iez und -aient."],
    "passe-compose": ["\xDCbe die Bildung des Pass\xE9 compos\xE9 mit Verben deiner Wahl. Die richtige Zeitform ist im \xDCbungsgenerator bereits ausgew\xE4hlt.", "Das Pass\xE9 compos\xE9 verbindet avoir oder \xEAtre im Pr\xE9sent mit einem Participe pass\xE9. Es dr\xFCckt meist eine abgeschlossene Handlung aus; achte auf die Wahl des Hilfsverbs und die Angleichung."],
    "plus-que-parfait": ["Festige das Plus-que-parfait mit einer gezielten \xDCbung. Der Generator w\xE4hlt diese Zeitform f\xFCr dich aus; du bestimmst die Verben.", "Das Plus-que-parfait legt eine Handlung vor eine andere vergangene Handlung. Es wird mit avoir oder \xEAtre im Imparfait und dem Participe pass\xE9 gebildet."],
    "futur-simple": ["Bereite mit wenigen Klicks eine \xDCbung zum Futur simple vor. Die Zeitform ist vorausgew\xE4hlt; die Verben bleiben frei w\xE4hlbar.", "Das Futur simple dr\xFCckt ein zuk\xFCnftiges Ereignis, eine Vorhersage oder ein Versprechen aus. Die Endungen sind -ai, -as, -a, -ons, -ez und -ont; manche St\xE4mme sind unregelm\xE4ssig."],
    "futur-anterieur": ["\xDCbe das Futur ant\xE9rieur mit einer passenden Auswahl an Verben. Die \xDCbung \xF6ffnet sich mit dieser bereits ausgew\xE4hlten Zeitform.", "Das Futur ant\xE9rieur stellt eine Handlung dar, die vor einer anderen zuk\xFCnftigen Handlung abgeschlossen sein wird. Es verwendet avoir oder \xEAtre im Futur simple und das Participe pass\xE9."],
    "passe-simple": ["\xDCbe die Formen des Pass\xE9 simple gezielt. Die Zeitform ist schon ausgew\xE4hlt, damit du dich auf die passenden Verben konzentrieren kannst.", "Das Pass\xE9 simple erz\xE4hlt abgeschlossene Handlungen, die eine Geschichte voranbringen, vor allem in geschriebenen Texten. St\xE4mme und Endungen unterscheiden sich je nach Verbfamilie."],
    "passe-anterieur": ["Wiederhole das Pass\xE9 ant\xE9rieur, ohne den ganzen Generator neu einzustellen. Die Zeitform ist vorausgew\xE4hlt; Verben und Optionen bestimmst du.", "Das Pass\xE9 ant\xE9rieur bezeichnet eine Handlung, die unmittelbar vor einer anderen Handlung im Pass\xE9 simple abgeschlossen ist. Es wird mit avoir oder \xEAtre im Pass\xE9 simple und einem Participe pass\xE9 gebildet."],
    "conditionnel-present": ["Erstelle eine \xDCbung zum Conditionnel pr\xE9sent. Modus und Zeitform sind bereits ausgew\xE4hlt; w\xE4hle nur noch die Verben, die du \xFCben m\xF6chtest.", "Das Conditionnel pr\xE9sent dr\xFCckt eine Annahme, einen Wunsch oder eine abgeschw\xE4chte Bitte aus. Es verwendet oft den Futurstamm und die Endungen des Imparfait."],
    "conditionnel-passe": ["\xDCbe das Conditionnel pass\xE9 mit einer anpassbaren \xDCbung. Die h\xE4ufigere erste Form ist im Generator vorausgew\xE4hlt.", "Das Conditionnel pass\xE9 dr\xFCckt unter anderem eine nicht verwirklichte M\xF6glichkeit, ein Bedauern oder eine unbest\xE4tigte Information aus. Es verbindet das Hilfsverb im Conditionnel pr\xE9sent mit dem Participe pass\xE9."],
    "subjonctif-present": ["\xDCbe den Subjonctif pr\xE9sent mit Verben deiner Wahl. Der Generator bereitet eine Auswahl f\xFCr diesen Modus und diese Zeitform vor.", "Der Subjonctif pr\xE9sent steht oft nach einem Ausdruck des Willens, der Notwendigkeit, des Zweifels oder eines Gef\xFChls. Er wird h\xE4ufig durch \u201Eque\u201C eingeleitet."],
    "subjonctif-passe": ["Konzentriere deine \xDCbung auf den Subjonctif pass\xE9. Die richtige Zeitform ist vorausgew\xE4hlt; danach kannst du Verben und Optionen anpassen.", "Der Subjonctif pass\xE9 dr\xFCckt eine abgeschlossene Handlung aus, die mit Zweifel, Willen, Urteil oder Gef\xFChl betrachtet wird. Er wird mit avoir oder \xEAtre im Subjonctif pr\xE9sent und dem Participe pass\xE9 gebildet."]
  },
  en: {
    "present-indicatif": ["Practise the present indicative with your choice of verbs. The tense is already selected: adjust the questions, then start directly online.", "The present expresses a current action, a habit or a general truth. It can also make a narrative more vivid."],
    imparfait: ["Revise the imparfait with a personalised exercise. The tense is preselected; simply choose the verbs and options that suit you.", "The imparfait often describes a habit, an ongoing action or the background of a past story. Its endings are -ais, -ais, -ait, -ions, -iez and -aient."],
    "passe-compose": ["Practise forming the pass\xE9 compos\xE9 with your choice of verbs. The correct tense is already selected in the exercise generator.", "The pass\xE9 compos\xE9 combines avoir or \xEAtre in the present with a past participle. It usually expresses a completed action; pay attention to the auxiliary and agreement."],
    "plus-que-parfait": ["Build confidence with the plus-que-parfait through a focused exercise. The generator selects this tense for you and lets you choose the verbs.", "The plus-que-parfait places an action before another past action. It is formed with avoir or \xEAtre in the imparfait followed by the past participle."],
    "futur-simple": ["Prepare a futur simple exercise in a few clicks. The tense is preselected and the choice of verbs remains fully customisable.", "The futur simple expresses a future event, a prediction or a promise. Its endings are -ai, -as, -a, -ons, -ez and -ont, with some irregular stems."],
    "futur-anterieur": ["Practise the futur ant\xE9rieur with a selection of verbs that suits your needs. The exercise opens with this tense already selected.", "The futur ant\xE9rieur presents an action that will be completed before another future action. It uses avoir or \xEAtre in the futur simple followed by the past participle."],
    "passe-simple": ["Practise pass\xE9 simple forms in a focused exercise. The tense is already selected so you can concentrate on useful verbs.", "The pass\xE9 simple tells of completed actions that move a story forward, mainly in writing. Its stems and endings vary by verb family."],
    "passe-anterieur": ["Revise the pass\xE9 ant\xE9rieur without setting up the whole generator again: this tense is preselected, and you control the verbs and options.", "The pass\xE9 ant\xE9rieur marks an action completed just before another action in the pass\xE9 simple. It is formed with avoir or \xEAtre in the pass\xE9 simple and a past participle."],
    "conditionnel-present": ["Create an exercise on the present conditional. The mood and tense are already chosen; simply select the verbs you want to revise.", "The present conditional expresses a hypothesis, a wish or a softened request. It often uses the future stem with the imparfait endings."],
    "conditionnel-passe": ["Practise the past conditional with a customisable exercise. Its first form, the more common one, is preselected in the generator.", "The past conditional can express an unrealised possibility, regret or unconfirmed information. It combines an auxiliary in the present conditional with the past participle."],
    "subjonctif-present": ["Practise the present subjunctive with your choice of verbs. The generator prepares a selection focused on this mood and tense.", "The present subjunctive often follows an expression of intention, necessity, doubt or emotion. It is frequently introduced by \u201Cque\u201D."],
    "subjonctif-passe": ["Focus your practice on the past subjunctive. The correct tense is preselected; you can then adjust the verbs and options.", "The past subjunctive expresses a completed action viewed with doubt, intention, judgement or emotion. It is formed with avoir or \xEAtre in the present subjunctive and the past participle."]
  },
  it: {
    "present-indicatif": ["Esercitati al presente indicativo con i verbi che preferisci. Il tempo \xE8 gi\xE0 selezionato: puoi adattare le domande e iniziare direttamente online.", "Il presente esprime un\u2019azione attuale, un\u2019abitudine o una verit\xE0 generale. Permette anche di rendere pi\xF9 vivace un racconto."],
    imparfait: ["Ripassa l\u2019imparfait con un esercizio personalizzato. Il tempo \xE8 preselezionato; scegli i verbi e le opzioni adatti a te.", "L\u2019imparfait descrive spesso un\u2019abitudine, un\u2019azione in corso o lo sfondo di un racconto passato. Le desinenze sono -ais, -ais, -ait, -ions, -iez e -aient."],
    "passe-compose": ["Esercitati a formare il pass\xE9 compos\xE9 con i verbi che preferisci. Il tempo corretto \xE8 gi\xE0 selezionato nel generatore di esercizi.", "Il pass\xE9 compos\xE9 unisce avoir o \xEAtre al presente a un participio passato. Esprime generalmente un\u2019azione conclusa; occorre controllare la scelta dell\u2019ausiliare e gli accordi."],
    "plus-que-parfait": ["Consolida il plus-que-parfait con un esercizio mirato. Il generatore seleziona il tempo per te e ti lascia scegliere i verbi.", "Il plus-que-parfait colloca un\u2019azione prima di un\u2019altra azione passata. Si forma con avoir o \xEAtre all\u2019imparfait, seguiti dal participio passato."],
    "futur-simple": ["Prepara un esercizio sul futur simple in pochi clic. Il tempo \xE8 preselezionato e la scelta dei verbi rimane completamente personalizzabile.", "Il futur simple esprime un fatto futuro, una previsione o una promessa. Le desinenze sono -ai, -as, -a, -ons, -ez e -ont, con alcuni temi irregolari."],
    "futur-anterieur": ["Esercitati al futur ant\xE9rieur con una selezione di verbi adatta alle tue esigenze. L\u2019esercizio si apre con il tempo gi\xE0 scelto.", "Il futur ant\xE9rieur presenta un\u2019azione che sar\xE0 conclusa prima di un\u2019altra azione futura. Usa avoir o \xEAtre al futur simple, poi il participio passato."],
    "passe-simple": ["Allena le forme del pass\xE9 simple in un esercizio mirato. Il tempo \xE8 gi\xE0 selezionato per concentrarti sui verbi utili.", "Il pass\xE9 simple racconta azioni concluse che fanno progredire una narrazione, soprattutto scritta. Temi e desinenze variano secondo le famiglie di verbi."],
    "passe-anterieur": ["Ripassa il pass\xE9 ant\xE9rieur senza riconfigurare tutto il generatore: il tempo \xE8 preselezionato e controlli tu verbi e opzioni.", "Il pass\xE9 ant\xE9rieur indica un\u2019azione compiuta subito prima di un\u2019altra al pass\xE9 simple. Si forma con avoir o \xEAtre al pass\xE9 simple e un participio passato."],
    "conditionnel-present": ["Crea un esercizio sul condizionale presente. Modo e tempo sono gi\xE0 scelti; seleziona soltanto i verbi da ripassare.", "Il condizionale presente esprime un\u2019ipotesi, un desiderio o una richiesta attenuata. Riprende spesso il tema del futuro e le desinenze dell\u2019imparfait."],
    "conditionnel-passe": ["Esercitati al condizionale passato con un esercizio personalizzabile. La prima forma, la pi\xF9 comune, \xE8 preselezionata nel generatore.", "Il condizionale passato esprime, fra l\u2019altro, una possibilit\xE0 non realizzata, un rimpianto o un\u2019informazione non confermata. Unisce l\u2019ausiliare al condizionale presente al participio passato."],
    "subjonctif-present": ["Esercitati al congiuntivo presente con i verbi che preferisci. Il generatore prepara una selezione mirata a questo modo e tempo.", "Il subjonctif pr\xE9sent compare spesso dopo un\u2019espressione di volont\xE0, necessit\xE0, dubbio o emozione. \xC8 spesso introdotto da \xAB que \xBB."],
    "subjonctif-passe": ["Concentra l\u2019allenamento sul congiuntivo passato. Il tempo corretto \xE8 preselezionato; poi puoi adattare verbi e opzioni.", "Il subjonctif pass\xE9 esprime un\u2019azione compiuta vista con dubbio, volont\xE0, giudizio o emozione. Si forma con avoir o \xEAtre al subjonctif pr\xE9sent e il participio passato."]
  },
  es: {
    "present-indicatif": ["Practica el presente de indicativo con los verbos que prefieras. El tiempo ya est\xE1 seleccionado: adapta las preguntas y empieza directamente online.", "El presente expresa una acci\xF3n actual, un h\xE1bito o una verdad general. Tambi\xE9n permite dar m\xE1s viveza a una narraci\xF3n."],
    imparfait: ["Repasa el imparfait con un ejercicio personalizado. El tiempo est\xE1 preseleccionado; elige los verbos y las opciones que te convengan.", "El imparfait suele describir un h\xE1bito, una acci\xF3n en curso o el escenario de un relato pasado. Sus terminaciones son -ais, -ais, -ait, -ions, -iez y -aient."],
    "passe-compose": ["Practica la formaci\xF3n del pass\xE9 compos\xE9 con los verbos que prefieras. El tiempo correcto ya est\xE1 seleccionado en el generador de ejercicios.", "El pass\xE9 compos\xE9 combina avoir o \xEAtre en presente con un participio pasado. Suele expresar una acci\xF3n terminada; hay que vigilar el auxiliar y las concordancias."],
    "plus-que-parfait": ["Afianza el plus-que-parfait con un ejercicio espec\xEDfico. El generador selecciona este tiempo y te deja elegir los verbos.", "El plus-que-parfait sit\xFAa una acci\xF3n antes de otra acci\xF3n pasada. Se forma con avoir o \xEAtre en imparfait seguidos del participio pasado."],
    "futur-simple": ["Prepara un ejercicio sobre el futur simple en unos clics. El tiempo est\xE1 preseleccionado y la elecci\xF3n de verbos sigue siendo personalizable.", "El futur simple expresa un hecho futuro, una previsi\xF3n o una promesa. Sus terminaciones son -ai, -as, -a, -ons, -ez y -ont, con algunas ra\xEDces irregulares."],
    "futur-anterieur": ["Practica el futur ant\xE9rieur con una selecci\xF3n de verbos adaptada a ti. El ejercicio se abre con este tiempo ya elegido.", "El futur ant\xE9rieur presenta una acci\xF3n que estar\xE1 terminada antes de otra acci\xF3n futura. Usa avoir o \xEAtre en futur simple y el participio pasado."],
    "passe-simple": ["Practica las formas del pass\xE9 simple en un ejercicio espec\xEDfico. El tiempo ya est\xE1 seleccionado para que te concentres en los verbos \xFAtiles.", "El pass\xE9 simple relata acciones terminadas que hacen avanzar una narraci\xF3n, sobre todo escrita. Sus ra\xEDces y terminaciones var\xEDan seg\xFAn las familias de verbos."],
    "passe-anterieur": ["Repasa el pass\xE9 ant\xE9rieur sin configurar de nuevo todo el generador: este tiempo est\xE1 preseleccionado y t\xFA controlas los verbos y las opciones.", "El pass\xE9 ant\xE9rieur indica una acci\xF3n terminada justo antes de otra en pass\xE9 simple. Se forma con avoir o \xEAtre en pass\xE9 simple y un participio pasado."],
    "conditionnel-present": ["Crea un ejercicio sobre el condicional presente. El modo y el tiempo ya est\xE1n elegidos; selecciona los verbos que quieras repasar.", "El condicional presente expresa una hip\xF3tesis, un deseo o una petici\xF3n atenuada. Suele usar la ra\xEDz del futuro y las terminaciones del imparfait."],
    "conditionnel-passe": ["Practica el condicional pasado con un ejercicio personalizable. Su primera forma, la m\xE1s habitual, est\xE1 preseleccionada en el generador.", "El condicional pasado expresa, entre otros usos, una posibilidad no realizada, un arrepentimiento o una informaci\xF3n no confirmada. Combina el auxiliar en condicional presente con el participio pasado."],
    "subjonctif-present": ["Practica el subjuntivo presente con los verbos que prefieras. El generador prepara una selecci\xF3n centrada en este modo y tiempo.", "El subjonctif pr\xE9sent suele aparecer despu\xE9s de una expresi\xF3n de voluntad, necesidad, duda o emoci\xF3n. Con frecuencia lo introduce \xAB que \xBB."],
    "subjonctif-passe": ["Centra la pr\xE1ctica en el subjuntivo pasado. El tiempo correcto est\xE1 preseleccionado; despu\xE9s puedes adaptar los verbos y las opciones.", "El subjonctif pass\xE9 expresa una acci\xF3n terminada vista con duda, voluntad, juicio o emoci\xF3n. Se forma con avoir o \xEAtre en subjonctif pr\xE9sent y el participio pasado."]
  },
  nl: {
    "present-indicatif": ["Oefen de pr\xE9sent de l\u2019indicatif met werkwoorden naar keuze. De tijd is al geselecteerd: pas de vragen aan en begin meteen online.", "De pr\xE9sent drukt een huidige handeling, een gewoonte of een algemene waarheid uit. Hij kan een verhaal ook levendiger maken."],
    imparfait: ["Herhaal de imparfait met een oefening op maat. De tijd is vooraf geselecteerd; kies de werkwoorden en opties die bij je passen.", "De imparfait beschrijft vaak een gewoonte, een lopende handeling of de achtergrond van een verhaal in het verleden. De uitgangen zijn -ais, -ais, -ait, -ions, -iez en -aient."],
    "passe-compose": ["Oefen het vormen van de pass\xE9 compos\xE9 met werkwoorden naar keuze. De juiste tijd is al geselecteerd in de oefeningengenerator.", "De pass\xE9 compos\xE9 combineert avoir of \xEAtre in de pr\xE9sent met een voltooid deelwoord. Hij drukt meestal een afgeronde handeling uit; let op het hulpwerkwoord en de overeenkomst."],
    "plus-que-parfait": ["Versterk je kennis van de plus-que-parfait met een gerichte oefening. De generator selecteert de tijd en laat je de werkwoorden kiezen.", "De plus-que-parfait plaatst een handeling v\xF3\xF3r een andere handeling in het verleden. Hij wordt gevormd met avoir of \xEAtre in de imparfait, gevolgd door het voltooid deelwoord."],
    "futur-simple": ["Maak in enkele klikken een oefening op de futur simple. De tijd is vooraf geselecteerd en je kiest zelf de werkwoorden.", "De futur simple drukt een toekomstig feit, een voorspelling of een belofte uit. De uitgangen zijn -ai, -as, -a, -ons, -ez en -ont, met enkele onregelmatige stammen."],
    "futur-anterieur": ["Oefen de futur ant\xE9rieur met een passende selectie werkwoorden. De oefening opent met deze tijd al geselecteerd.", "De futur ant\xE9rieur stelt een handeling voor die v\xF3\xF3r een andere toekomstige handeling afgerond zal zijn. Hij gebruikt avoir of \xEAtre in de futur simple en het voltooid deelwoord."],
    "passe-simple": ["Oefen de vormen van de pass\xE9 simple in een gerichte oefening. De tijd is al geselecteerd zodat je je op nuttige werkwoorden kunt concentreren.", "De pass\xE9 simple vertelt afgeronde handelingen die een verhaal vooruitbrengen, vooral in geschreven taal. Stammen en uitgangen vari\xEBren per werkwoordfamilie."],
    "passe-anterieur": ["Herhaal de pass\xE9 ant\xE9rieur zonder de hele generator opnieuw in te stellen: de tijd is vooraf geselecteerd en jij bepaalt de werkwoorden en opties.", "De pass\xE9 ant\xE9rieur duidt een handeling aan die vlak v\xF3\xF3r een andere handeling in de pass\xE9 simple voltooid is. Hij wordt gevormd met avoir of \xEAtre in de pass\xE9 simple en een voltooid deelwoord."],
    "conditionnel-present": ["Maak een oefening op de conditionnel pr\xE9sent. De wijs en tijd zijn al gekozen; selecteer alleen de werkwoorden die je wilt herhalen.", "De conditionnel pr\xE9sent drukt een veronderstelling, een wens of een verzacht verzoek uit. Hij gebruikt vaak de toekomststam met de uitgangen van de imparfait."],
    "conditionnel-passe": ["Oefen de conditionnel pass\xE9 met een oefening op maat. De eerste en meest gebruikelijke vorm is vooraf geselecteerd in de generator.", "De conditionnel pass\xE9 drukt onder meer een niet-vervulde mogelijkheid, spijt of onbevestigde informatie uit. Hij combineert het hulpwerkwoord in de conditionnel pr\xE9sent met het voltooid deelwoord."],
    "subjonctif-present": ["Oefen de subjonctif pr\xE9sent met werkwoorden naar keuze. De generator maakt een selectie gericht op deze wijs en tijd.", "De subjonctif pr\xE9sent volgt vaak op een uitdrukking van wil, noodzaak, twijfel of emotie. Hij wordt vaak ingeleid door \u201Cque\u201D."],
    "subjonctif-passe": ["Richt je oefening op de subjonctif pass\xE9. De juiste tijd is vooraf geselecteerd; daarna kun je de werkwoorden en opties aanpassen.", "De subjonctif pass\xE9 drukt een afgeronde handeling uit die met twijfel, wil, een oordeel of emotie wordt bekeken. Hij wordt gevormd met avoir of \xEAtre in de subjonctif pr\xE9sent en het voltooid deelwoord."]
  }
};

const endingTranslations = {
  "Au pr\xE9sent, les terminaisons d\xE9pendent r\xE9ellement du groupe du verbe.": ["Im Pr\xE9sent h\xE4ngen die Endungen von der Verbgruppe ab.", "In the present, the endings depend on the verb group.", "Al presente le desinenze dipendono dal gruppo del verbo.", "En presente, las terminaciones dependen del grupo del verbo.", "In de pr\xE9sent hangen de uitgangen af van de werkwoordgroep."],
  "1er groupe \u2014 verbes en -er": ["1. Gruppe \u2014 Verben auf -er", "1st group \u2014 verbs ending in -er", "1\xBA gruppo \u2014 verbi in -er", "1.er grupo \u2014 verbos en -er", "1e groep \u2014 werkwoorden op -er"],
  "2e groupe \u2014 verbes r\xE9guliers en -ir": ["2. Gruppe \u2014 regelm\xE4ssige Verben auf -ir", "2nd group \u2014 regular verbs ending in -ir", "2\xBA gruppo \u2014 verbi regolari in -ir", "2.\xBA grupo \u2014 verbos regulares en -ir", "2e groep \u2014 regelmatige werkwoorden op -ir"],
  "3e groupe": ["3. Gruppe", "3rd group", "3\xBA gruppo", "3.er grupo", "3e groep"],
  "Ce sont des terminaisons fr\xE9quentes, pas une r\xE8gle unique. Partir, prendre, pouvoir ou venir ne se construisent pas exactement de la m\xEAme fa\xE7on.": ["Dies sind h\xE4ufige Endungen, keine einheitliche Regel. Partir, prendre, pouvoir und venir werden nicht genau gleich gebildet.", "These are common endings, not a single rule. Partir, prendre, pouvoir and venir are not formed in exactly the same way.", "Sono desinenze frequenti, non una regola unica. Partir, prendre, pouvoir e venir non si formano esattamente allo stesso modo.", "Son terminaciones frecuentes, no una regla \xFAnica. Partir, prendre, pouvoir y venir no se forman exactamente igual.", "Dit zijn veelvoorkomende uitgangen, geen algemene regel. Partir, prendre, pouvoir en venir worden niet precies op dezelfde manier gevormd."],
  "\xC0 l\u2019imparfait, les trois groupes partagent la m\xEAme s\xE9rie de terminaisons.": ["Im Imparfait haben alle drei Gruppen dieselbe Reihe von Endungen.", "In the imparfait, all three groups share the same set of endings.", "All\u2019imparfait i tre gruppi condividono la stessa serie di desinenze.", "En imparfait, los tres grupos comparten las mismas terminaciones.", "In de imparfait delen de drie groepen dezelfde reeks uitgangen."],
  "Tous les groupes": ["Alle Gruppen", "All groups", "Tutti i gruppi", "Todos los grupos", "Alle groepen"],
  "Les terminaisons sont identiques ; c\u2019est le radical, tir\xE9 de \xAB nous \xBB au pr\xE9sent, qui change.": ["Die Endungen sind gleich; der aus der Nous-Form im Pr\xE9sent gewonnene Stamm \xE4ndert sich.", "The endings are identical; the stem, taken from the present nous form, changes.", "Le desinenze sono identiche; cambia il tema, ricavato dalla forma nous del presente.", "Las terminaciones son id\xE9nticas; cambia la ra\xEDz, tomada de la forma nous del presente.", "De uitgangen zijn gelijk; de stam, afgeleid van de nous-vorm in de pr\xE9sent, verandert."],
  "Le pass\xE9 compos\xE9 n\u2019ajoute pas une terminaison au verbe principal : il combine un auxiliaire au pr\xE9sent et un participe pass\xE9.": ["Das Pass\xE9 compos\xE9 f\xFCgt dem Hauptverb keine Endung hinzu: Es verbindet ein Hilfsverb im Pr\xE9sent mit einem Participe pass\xE9.", "The pass\xE9 compos\xE9 does not add an ending to the main verb: it combines a present auxiliary with a past participle.", "Il pass\xE9 compos\xE9 non aggiunge una desinenza al verbo principale: combina un ausiliare al presente e un participio passato.", "El pass\xE9 compos\xE9 no a\xF1ade una terminaci\xF3n al verbo principal: combina un auxiliar en presente y un participio pasado.", "De pass\xE9 compos\xE9 voegt geen uitgang aan het hoofdwerkwoord toe: hij combineert een hulpwerkwoord in de pr\xE9sent met een voltooid deelwoord."],
  "Avec \xEAtre, le participe pass\xE9 s\u2019accorde g\xE9n\xE9ralement avec le sujet.": ["Mit \xEAtre wird das Participe pass\xE9 in der Regel an das Subjekt angeglichen.", "With \xEAtre, the past participle generally agrees with the subject.", "Con \xEAtre, il participio passato si accorda generalmente con il soggetto.", "Con \xEAtre, el participio pasado concuerda generalmente con el sujeto.", "Bij \xEAtre stemt het voltooid deelwoord doorgaans overeen met het onderwerp."],
  "Participe pass\xE9 du verbe": ["Participe pass\xE9 des Verbs", "Past participle of the verb", "Participio passato del verbo", "Participio pasado del verbo", "Voltooid deelwoord van het werkwoord"],
  "Le groupe aide \xE0 pr\xE9voir les formes r\xE9guli\xE8res, mais le 3e groupe doit souvent \xEAtre appris par familles.": ["Die Gruppe hilft bei regelm\xE4ssigen Formen; die 3. Gruppe muss jedoch oft nach Verbfamilien gelernt werden.", "The group helps predict regular forms, but the 3rd group often needs to be learnt by verb families.", "Il gruppo aiuta a prevedere le forme regolari, ma il 3\xBA gruppo va spesso imparato per famiglie.", "El grupo ayuda a prever las formas regulares, pero el 3.er grupo suele aprenderse por familias.", "De groep helpt regelmatige vormen te voorspellen, maar de 3e groep moet vaak per werkwoordfamilie geleerd worden."],
  "1er groupe : -\xE9 \xB7 2e groupe : -i \xB7 3e groupe : formes variables": ["1. Gruppe: -\xE9 \xB7 2. Gruppe: -i \xB7 3. Gruppe: unterschiedliche Formen", "1st group: -\xE9 \xB7 2nd group: -i \xB7 3rd group: variable forms", "1\xBA gruppo: -\xE9 \xB7 2\xBA gruppo: -i \xB7 3\xBA gruppo: forme variabili", "1.er grupo: -\xE9 \xB7 2.\xBA grupo: -i \xB7 3.er grupo: formas variables", "1e groep: -\xE9 \xB7 2e groep: -i \xB7 3e groep: wisselende vormen"],
  "Le plus-que-parfait combine un auxiliaire \xE0 l\u2019imparfait et le participe pass\xE9 du verbe.": ["Das Plus-que-parfait verbindet ein Hilfsverb im Imparfait mit dem Participe pass\xE9 des Verbs.", "The plus-que-parfait combines an auxiliary in the imparfait with the past participle of the verb.", "Il plus-que-parfait combina un ausiliare all\u2019imparfait e il participio passato del verbo.", "El plus-que-parfait combina un auxiliar en imparfait y el participio pasado del verbo.", "De plus-que-parfait combineert een hulpwerkwoord in de imparfait met het voltooid deelwoord van het werkwoord."],
  "Au pass\xE9 simple, le groupe permet de rep\xE9rer les grandes s\xE9ries, mais le 3e groupe comprend plusieurs familles.": ["Im Pass\xE9 simple zeigt die Gruppe die wichtigsten Reihen; die 3. Gruppe umfasst jedoch mehrere Familien.", "In the pass\xE9 simple, the group helps identify the main patterns, but the 3rd group includes several families.", "Al pass\xE9 simple il gruppo indica le serie principali, ma il 3\xBA gruppo comprende diverse famiglie.", "En pass\xE9 simple, el grupo permite identificar las series principales, pero el 3.er grupo incluye varias familias.", "In de pass\xE9 simple helpt de groep de belangrijkste reeksen te herkennen, maar de 3e groep omvat meerdere families."],
  "1er groupe": ["1. Gruppe", "1st group", "1\xBA gruppo", "1.er grupo", "1e groep"],
  "2e groupe": ["2. Gruppe", "2nd group", "2\xBA gruppo", "2.\xBA grupo", "2e groep"],
  "3e groupe \u2014 s\xE9rie en -i-": ["3. Gruppe \u2014 Reihe mit -i-", "3rd group \u2014 pattern with -i-", "3\xBA gruppo \u2014 serie in -i-", "3.er grupo \u2014 serie en -i-", "3e groep \u2014 reeks met -i-"],
  "3e groupe \u2014 s\xE9rie en -u-": ["3. Gruppe \u2014 Reihe mit -u-", "3rd group \u2014 pattern with -u-", "3\xBA gruppo \u2014 serie in -u-", "3.er grupo \u2014 serie en -u-", "3e groep \u2014 reeks met -u-"],
  "Venir et tenir": ["Venir und tenir", "Venir and tenir", "Venir e tenir", "Venir y tenir", "Venir en tenir"],
  "Les formes du radical sont \xE0 apprendre par familles de verbes.": ["Die Stammformen m\xFCssen nach Verbfamilien gelernt werden.", "The stem forms need to be learnt by verb families.", "Le forme del tema vanno imparate per famiglie di verbi.", "Las formas de la ra\xEDz deben aprenderse por familias de verbos.", "De stamvormen moeten per werkwoordfamilie geleerd worden."],
  "Le pass\xE9 ant\xE9rieur combine un auxiliaire au pass\xE9 simple et un participe pass\xE9.": ["Das Pass\xE9 ant\xE9rieur verbindet ein Hilfsverb im Pass\xE9 simple mit einem Participe pass\xE9.", "The pass\xE9 ant\xE9rieur combines an auxiliary in the pass\xE9 simple with a past participle.", "Il pass\xE9 ant\xE9rieur combina un ausiliare al pass\xE9 simple e un participio passato.", "El pass\xE9 ant\xE9rieur combina un auxiliar en pass\xE9 simple y un participio pasado.", "De pass\xE9 ant\xE9rieur combineert een hulpwerkwoord in de pass\xE9 simple met een voltooid deelwoord."],
  "Au futur simple, les terminaisons sont communes aux trois groupes ; les diff\xE9rences concernent surtout le radical.": ["Im Futur simple haben alle drei Gruppen dieselben Endungen; die Unterschiede betreffen vor allem den Stamm.", "In the futur simple, all three groups share the same endings; the differences mainly concern the stem.", "Al futur simple le desinenze sono comuni ai tre gruppi; le differenze riguardano soprattutto il tema.", "En futur simple, las terminaciones son comunes a los tres grupos; las diferencias afectan sobre todo a la ra\xEDz.", "In de futur simple delen de drie groepen dezelfde uitgangen; de verschillen zitten vooral in de stam."],
  "Les terminaisons sont communes. Les verbes en -re perdent leur e final et certains verbes ont un radical irr\xE9gulier.": ["Die Endungen sind gleich. Verben auf -re verlieren das letzte e, und manche Verben haben einen unregelm\xE4ssigen Stamm.", "The endings are shared. Verbs ending in -re lose their final e, and some verbs have an irregular stem.", "Le desinenze sono comuni. I verbi in -re perdono la e finale e alcuni verbi hanno un tema irregolare.", "Las terminaciones son comunes. Los verbos en -re pierden la e final y algunos tienen una ra\xEDz irregular.", "De uitgangen zijn gemeenschappelijk. Werkwoorden op -re verliezen hun laatste e en sommige werkwoorden hebben een onregelmatige stam."],
  "Le futur ant\xE9rieur combine un auxiliaire au futur simple et un participe pass\xE9.": ["Das Futur ant\xE9rieur verbindet ein Hilfsverb im Futur simple mit einem Participe pass\xE9.", "The futur ant\xE9rieur combines an auxiliary in the futur simple with a past participle.", "Il futur ant\xE9rieur combina un ausiliare al futur simple e un participio passato.", "El futur ant\xE9rieur combina un auxiliar en futur simple y un participio pasado.", "De futur ant\xE9rieur combineert een hulpwerkwoord in de futur simple met een voltooid deelwoord."],
  "Le futur proche se construit avec aller au pr\xE9sent. Le verbe principal reste \xE0 l\u2019infinitif : son groupe ne change donc pas la construction.": ["Das Futur proche wird mit aller im Pr\xE9sent gebildet. Das Hauptverb bleibt im Infinitiv; seine Gruppe \xE4ndert die Konstruktion daher nicht.", "The futur proche is formed with aller in the present. The main verb stays in the infinitive, so its group does not change the construction.", "Il futur proche si forma con aller al presente. Il verbo principale resta all\u2019infinito: il suo gruppo non cambia la costruzione.", "El futur proche se forma con aller en presente. El verbo principal permanece en infinitivo: su grupo no cambia la construcci\xF3n.", "De futur proche wordt gevormd met aller in de pr\xE9sent. Het hoofdwerkwoord blijft in de infinitief: de groep verandert de constructie dus niet."],
  "Aller au pr\xE9sent": ["Aller im Pr\xE9sent", "Aller in the present", "Aller al presente", "Aller en presente", "Aller in de pr\xE9sent"],
  "Verbe principal": ["Hauptverb", "Main verb", "Verbo principale", "Verbo principal", "Hoofdwerkwoord"],
  "infinitif inchang\xE9": ["unver\xE4nderter Infinitiv", "unchanged infinitive", "infinito invariato", "infinitivo sin cambios", "ongewijzigde infinitief"],
  "Les terminaisons du subjonctif pr\xE9sent sont largement communes, mais les radicaux r\xE9v\xE8lent certaines diff\xE9rences entre groupes.": ["Die Endungen des Subjonctif pr\xE9sent sind weitgehend gleich; die St\xE4mme zeigen jedoch Unterschiede zwischen den Gruppen.", "The present subjunctive endings are largely shared, but the stems show some differences between groups.", "Le desinenze del subjonctif pr\xE9sent sono in gran parte comuni, ma i temi mostrano alcune differenze fra i gruppi.", "Las terminaciones del subjonctif pr\xE9sent son en gran parte comunes, pero las ra\xEDces muestran diferencias entre los grupos.", "De uitgangen van de subjonctif pr\xE9sent zijn grotendeels gelijk, maar de stammen tonen verschillen tussen de groepen."],
  "Les terminaisons sont r\xE9guli\xE8res, mais les radicaux sont souvent variables. \xCAtre, avoir, aller, faire, pouvoir, savoir et vouloir ont notamment des formes particuli\xE8res.": ["Die Endungen sind regelm\xE4ssig, die St\xE4mme aber oft unterschiedlich. Insbesondere \xEAtre, avoir, aller, faire, pouvoir, savoir und vouloir haben besondere Formen.", "The endings are regular, but the stems often vary. \xCAtre, avoir, aller, faire, pouvoir, savoir and vouloir in particular have special forms.", "Le desinenze sono regolari, ma i temi variano spesso. \xCAtre, avoir, aller, faire, pouvoir, savoir e vouloir hanno in particolare forme proprie.", "Las terminaciones son regulares, pero las ra\xEDces suelen variar. \xCAtre, avoir, aller, faire, pouvoir, savoir y vouloir tienen formas particulares.", "De uitgangen zijn regelmatig, maar de stammen wisselen vaak. Vooral \xEAtre, avoir, aller, faire, pouvoir, savoir en vouloir hebben bijzondere vormen."],
  "Le subjonctif pass\xE9 combine un auxiliaire au subjonctif pr\xE9sent et un participe pass\xE9.": ["Der Subjonctif pass\xE9 verbindet ein Hilfsverb im Subjonctif pr\xE9sent mit einem Participe pass\xE9.", "The past subjunctive combines an auxiliary in the present subjunctive with a past participle.", "Il subjonctif pass\xE9 combina un ausiliare al subjonctif pr\xE9sent e un participio passato.", "El subjonctif pass\xE9 combina un auxiliar en subjonctif pr\xE9sent y un participio pasado.", "De subjonctif pass\xE9 combineert een hulpwerkwoord in de subjonctif pr\xE9sent met een voltooid deelwoord."],
  "Le subjonctif imparfait se rattache aux familles du pass\xE9 simple.": ["Der Subjonctif imparfait richtet sich nach den Familien des Pass\xE9 simple.", "The imperfect subjunctive follows the verb families of the pass\xE9 simple.", "Il subjonctif imparfait si collega alle famiglie del pass\xE9 simple.", "El subjonctif imparfait sigue las familias del pass\xE9 simple.", "De subjonctif imparfait sluit aan bij de families van de pass\xE9 simple."],
  "La voyelle d\xE9pend de la forme du pass\xE9 simple du verbe.": ["Der Vokal h\xE4ngt von der Pass\xE9-simple-Form des Verbs ab.", "The vowel depends on the pass\xE9 simple form of the verb.", "La vocale dipende dalla forma del pass\xE9 simple del verbo.", "La vocal depende de la forma del pass\xE9 simple del verbo.", "De klinker hangt af van de vorm van het werkwoord in de pass\xE9 simple."],
  "Cette forme litt\xE9raire combine un auxiliaire au subjonctif imparfait et un participe pass\xE9.": ["Diese literarische Form verbindet ein Hilfsverb im Subjonctif imparfait mit einem Participe pass\xE9.", "This literary form combines an auxiliary in the imperfect subjunctive with a past participle.", "Questa forma letteraria combina un ausiliare al subjonctif imparfait e un participio passato.", "Esta forma literaria combina un auxiliar en subjonctif imparfait y un participio pasado.", "Deze literaire vorm combineert een hulpwerkwoord in de subjonctif imparfait met een voltooid deelwoord."],
  "Les trois groupes prennent les terminaisons de l\u2019imparfait sur le radical du futur.": ["Alle drei Gruppen verwenden die Endungen des Imparfait am Futurstamm.", "All three groups add the imparfait endings to the future stem.", "I tre gruppi usano le desinenze dell\u2019imparfait sul tema del futuro.", "Los tres grupos a\xF1aden las terminaciones del imparfait a la ra\xEDz del futuro.", "De drie groepen voegen de uitgangen van de imparfait aan de toekomststam toe."],
  "Le radical suit les m\xEAmes r\xE8gles et les m\xEAmes irr\xE9gularit\xE9s qu\u2019au futur simple.": ["Der Stamm folgt denselben Regeln und Unregelm\xE4ssigkeiten wie im Futur simple.", "The stem follows the same rules and irregularities as in the futur simple.", "Il tema segue le stesse regole e irregolarit\xE0 del futur simple.", "La ra\xEDz sigue las mismas reglas e irregularidades que en futur simple.", "De stam volgt dezelfde regels en onregelmatigheden als in de futur simple."],
  "La premi\xE8re forme combine un auxiliaire au conditionnel pr\xE9sent et un participe pass\xE9.": ["Die erste Form verbindet ein Hilfsverb im Conditionnel pr\xE9sent mit einem Participe pass\xE9.", "The first form combines an auxiliary in the present conditional with a past participle.", "La prima forma combina un ausiliare al conditionnel pr\xE9sent e un participio passato.", "La primera forma combina un auxiliar en conditionnel pr\xE9sent y un participio pasado.", "De eerste vorm combineert een hulpwerkwoord in de conditionnel pr\xE9sent met een voltooid deelwoord."],
  "La deuxi\xE8me forme combine un auxiliaire au subjonctif imparfait et un participe pass\xE9.": ["Die zweite Form verbindet ein Hilfsverb im Subjonctif imparfait mit einem Participe pass\xE9.", "The second form combines an auxiliary in the imperfect subjunctive with a past participle.", "La seconda forma combina un ausiliare al subjonctif imparfait e un participio passato.", "La segunda forma combina un auxiliar en subjonctif imparfait y un participio pasado.", "De tweede vorm combineert een hulpwerkwoord in de subjonctif imparfait met een voltooid deelwoord."],
  "L\u2019imp\xE9ratif n\u2019existe qu\u2019\xE0 trois personnes : tu, nous et vous. Le pronom sujet n\u2019est pas exprim\xE9.": ["Der Imp\xE9ratif hat nur drei Personen: tu, nous und vous. Das Subjektpronomen wird nicht ausgedr\xFCckt.", "The imperative has only three persons: tu, nous and vous. The subject pronoun is not expressed.", "L\u2019imperativo ha solo tre persone: tu, nous e vous. Il pronome soggetto non viene espresso.", "El imperativo solo tiene tres personas: tu, nous y vous. No se expresa el pronombre sujeto.", "De imp\xE9ratif heeft slechts drie personen: tu, nous en vous. Het onderwerp wordt niet als voornaamwoord uitgedrukt."],
  "\xC0 la forme affirmative devant \xAB en \xBB ou \xAB y \xBB, le -s r\xE9appara\xEEt : \xAB vas-y \xBB, \xAB parles-en \xBB.": ["In der bejahten Form steht vor \u201Een\u201C oder \u201Ey\u201C wieder ein -s: \u201Evas-y\u201C, \u201Eparles-en\u201C.", "In the affirmative before \u201Cen\u201D or \u201Cy\u201D, the -s reappears: \u201Cvas-y\u201D, \u201Cparles-en\u201D.", "Alla forma affermativa, davanti a \xAB en \xBB o \xAB y \xBB, la -s ricompare: \xAB vas-y \xBB, \xAB parles-en \xBB.", "En afirmativo, delante de \xAB en \xBB o \xAB y \xBB, reaparece la -s: \xAB vas-y \xBB, \xAB parles-en \xBB.", "In de bevestigende vorm v\xF3\xF3r \u201Cen\u201D of \u201Cy\u201D verschijnt de -s opnieuw: \u201Cvas-y\u201D, \u201Cparles-en\u201D."],
  "Les radicaux et certaines terminaisons varient. \xCAtre, avoir, savoir et vouloir ont des formes particuli\xE8res.": ["Die St\xE4mme und manche Endungen variieren. \xCAtre, avoir, savoir und vouloir haben besondere Formen.", "The stems and some endings vary. \xCAtre, avoir, savoir and vouloir have special forms.", "I temi e alcune desinenze variano. \xCAtre, avoir, savoir e vouloir hanno forme particolari.", "Las ra\xEDces y algunas terminaciones var\xEDan. \xCAtre, avoir, savoir y vouloir tienen formas particulares.", "De stammen en sommige uitgangen vari\xEBren. \xCAtre, avoir, savoir en vouloir hebben bijzondere vormen."],
  "L\u2019imp\xE9ratif pass\xE9 combine l\u2019auxiliaire \xE0 l\u2019imp\xE9ratif pr\xE9sent et un participe pass\xE9 ; seules les personnes tu, nous et vous existent.": ["Der Imp\xE9ratif pass\xE9 verbindet das Hilfsverb im Imp\xE9ratif pr\xE9sent mit einem Participe pass\xE9; es gibt nur die Personen tu, nous und vous.", "The past imperative combines an auxiliary in the present imperative with a past participle; only tu, nous and vous exist.", "L\u2019imp\xE9ratif pass\xE9 combina l\u2019ausiliare all\u2019imp\xE9ratif pr\xE9sent e un participio passato; esistono solo tu, nous e vous.", "El imp\xE9ratif pass\xE9 combina el auxiliar en imp\xE9ratif pr\xE9sent y un participio pasado; solo existen tu, nous y vous.", "De imp\xE9ratif pass\xE9 combineert een hulpwerkwoord in de imp\xE9ratif pr\xE9sent met een voltooid deelwoord; alleen tu, nous en vous bestaan."],
  "Le participe pass\xE9 s\u2019accorde avec le sujet sous-entendu.": ["Das Participe pass\xE9 wird an das mitgedachte Subjekt angeglichen.", "The past participle agrees with the implied subject.", "Il participio passato si accorda con il soggetto sottinteso.", "El participio pasado concuerda con el sujeto impl\xEDcito.", "Het voltooid deelwoord stemt overeen met het verzwegen onderwerp."],
  "Le participe pr\xE9sent a une seule terminaison. Le groupe aide surtout \xE0 retrouver le radical.": ["Das Participe pr\xE9sent hat nur eine Endung. Die Gruppe hilft vor allem dabei, den Stamm zu finden.", "The present participle has a single ending. The group mainly helps identify the stem.", "Il participe pr\xE9sent ha una sola desinenza. Il gruppo aiuta soprattutto a trovare il tema.", "El participe pr\xE9sent tiene una sola terminaci\xF3n. El grupo ayuda sobre todo a encontrar la ra\xEDz.", "Het participe pr\xE9sent heeft \xE9\xE9n uitgang. De groep helpt vooral om de stam te vinden."],
  "-ant sur le radical de \xAB nous \xBB au pr\xE9sent": ["-ant am Stamm der Nous-Form im Pr\xE9sent", "-ant added to the stem of the present nous form", "-ant sul tema della forma nous al presente", "-ant a\xF1adido a la ra\xEDz de la forma nous del presente", "-ant aan de stam van de nous-vorm in de pr\xE9sent"],
  "Exceptions": ["Ausnahmen", "Exceptions", "Eccezioni", "Excepciones", "Uitzonderingen"],
  "C\u2019est ici que la relation avec le groupe est la plus utile pour les verbes r\xE9guliers.": ["Hier ist die Zuordnung zur Gruppe f\xFCr regelm\xE4ssige Verben besonders hilfreich.", "This is where the verb group is most helpful for regular verbs.", "Qui il legame con il gruppo \xE8 particolarmente utile per i verbi regolari.", "Aqu\xED la relaci\xF3n con el grupo es especialmente \xFAtil para los verbos regulares.", "Hier is het verband met de groep het nuttigst voor regelmatige werkwoorden."],
  "Il n\u2019existe pas de terminaison unique : les formes s\u2019apprennent par familles.": ["Es gibt keine einheitliche Endung: Die Formen werden nach Familien gelernt.", "There is no single ending: the forms are learnt by families.", "Non esiste una desinenza unica: le forme si imparano per famiglie.", "No existe una terminaci\xF3n \xFAnica: las formas se aprenden por familias.", "Er is geen enkele vaste uitgang: de vormen worden per familie geleerd."],
  "Le g\xE9rondif pr\xE9sent ajoute \xAB en \xBB devant le participe pr\xE9sent ; sa terminaison ne varie pas selon la personne.": ["Das G\xE9rondif pr\xE9sent setzt \u201Een\u201C vor das Participe pr\xE9sent; seine Endung \xE4ndert sich nicht nach der Person.", "The present g\xE9rondif adds \u201Cen\u201D before the present participle; its ending does not vary by person.", "Il g\xE9rondif pr\xE9sent aggiunge \xAB en \xBB davanti al participio presente; la desinenza non varia secondo la persona.", "El g\xE9rondif pr\xE9sent a\xF1ade \xAB en \xBB delante del participio presente; su terminaci\xF3n no var\xEDa seg\xFAn la persona.", "De g\xE9rondif pr\xE9sent plaatst \u201Cen\u201D v\xF3\xF3r het participe pr\xE9sent; de uitgang verandert niet per persoon."],
  "en + radical de \xAB nous \xBB + -ant": ["en + Stamm der Nous-Form + -ant", "en + stem of the nous form + -ant", "en + tema della forma nous + -ant", "en + ra\xEDz de la forma nous + -ant", "en + stam van de nous-vorm + -ant"],
  "Le g\xE9rondif pass\xE9 combine \xAB en \xBB, un auxiliaire au participe pr\xE9sent et le participe pass\xE9 du verbe.": ["Das G\xE9rondif pass\xE9 verbindet \u201Een\u201C, ein Hilfsverb im Participe pr\xE9sent und das Participe pass\xE9 des Verbs.", "The past g\xE9rondif combines \u201Cen\u201D, an auxiliary in the present participle and the past participle of the verb.", "Il g\xE9rondif pass\xE9 combina \xAB en \xBB, un ausiliare al participio presente e il participio passato del verbo.", "El g\xE9rondif pass\xE9 combina \xAB en \xBB, un auxiliar en participio presente y el participio pasado del verbo.", "De g\xE9rondif pass\xE9 combineert \u201Cen\u201D, een hulpwerkwoord als participe pr\xE9sent en het voltooid deelwoord van het werkwoord."],
  "Avec avoir": ["Mit avoir", "With avoir", "Con avoir", "Con avoir", "Met avoir"],
  "en ayant + participe pass\xE9": ["en ayant + Participe pass\xE9", "en ayant + past participle", "en ayant + participio passato", "en ayant + participio pasado", "en ayant + voltooid deelwoord"],
  "Avec \xEAtre": ["Mit \xEAtre", "With \xEAtre", "Con \xEAtre", "Con \xEAtre", "Met \xEAtre"],
  "Avec \xEAtre, le participe pass\xE9 s\u2019accorde avec le sujet.": ["Mit \xEAtre wird das Participe pass\xE9 an das Subjekt angeglichen.", "With \xEAtre, the past participle agrees with the subject.", "Con \xEAtre, il participio passato si accorda con il soggetto.", "Con \xEAtre, el participio pasado concuerda con el sujeto.", "Bij \xEAtre stemt het voltooid deelwoord overeen met het onderwerp."],
  "en \xE9tant + participe pass\xE9": ["en \xE9tant + Participe pass\xE9", "en \xE9tant + past participle", "en \xE9tant + participio passato", "en \xE9tant + participio pasado", "en \xE9tant + voltooid deelwoord"],
  "Auxiliaire avoir": ["Hilfsverb avoir", "Auxiliary avoir", "Ausiliare avoir", "Auxiliar avoir", "Hulpwerkwoord avoir"],
  "Auxiliaire \xEAtre": ["Hilfsverb \xEAtre", "Auxiliary \xEAtre", "Ausiliare \xEAtre", "Auxiliar \xEAtre", "Hulpwerkwoord \xEAtre"]
};
function translateEndingText(text, locale) {
  var _a, _b;
  if (locale === "fr") return text;
  const index = { de: 0, en: 1, it: 2, es: 3, nl: 4, "nl-NL": 4 }[locale];
  const auxiliary = /^(Auxiliaire avoir|Auxiliaire être)( — .+)$/u.exec(text);
  if (auxiliary) return `${translateEndingText(auxiliary[1], locale)}${auxiliary[2]}`;
  return (_b = (_a = endingTranslations[text]) == null ? void 0 : _a[index]) != null ? _b : text;
}

const lessonTranslations = withDutchVariants({ de, en, it, es, nl });
function localizedLesson(mode, tense, locale) {
  const original = modeTensePedagogy(mode, tense);
  if (!original) return void 0;
  if (locale === "fr") return { uses: original.uses, examples: original.examples };
  const translation = lessonTranslations[locale][`${mode}:${tense}`];
  if (!translation) throw new Error(`Missing public lesson translation: ${locale}/${mode}/${tense}`);
  return {
    uses: [...translation.uses],
    examples: original.examples.map((example, index) => ({
      sentence: example.sentence,
      context: translation.contexts[index],
      reason: translation.reasons[index]
    }))
  };
}
function localizedEndings(mode, tense, locale) {
  const original = modeTenseEndings(mode, tense);
  if (!original) return void 0;
  return {
    intro: translateEndingText(original.intro, locale),
    groups: original.groups.map((group) => ({
      ...group,
      label: translateEndingText(group.label, locale),
      endings: translateEndingText(group.endings, locale),
      ...group.note ? { note: translateEndingText(group.note, locale) } : {}
    }))
  };
}
function localizedExercise(page, locale) {
  const copy = publicLearningCopy(locale);
  const title = withSiteBrand(copy.exerciseHeading(page.label));
  if (locale === "fr") return { ...page, title };
  const translation = exerciseTranslations[locale === "nl-NL" ? "nl" : locale][page.slug];
  if (!translation) throw new Error(`Missing public exercise translation: ${locale}/${page.slug}`);
  return {
    ...page,
    title,
    h1: copy.exerciseHeading(page.label),
    linkLabel: copy.exerciseHeading(page.label),
    description: copy.exerciseDescription(page.label),
    intro: translation[0],
    explanation: translation[1]
  };
}

export { localizedEndings as a, localizedExercise as b, localizedLesson as l };
//# sourceMappingURL=content.mjs.map
