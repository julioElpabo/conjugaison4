import type { LessonTranslations } from './types'

export default {
  'indicatif:present': {
    uses: ['Een handeling die nu plaatsvindt', 'Een gewoonte of herhaling', 'Een algemene waarheid'],
    contexts: ['De persoon beschrijft de handeling precies op het moment van spreken.', '“Chaque matin” wijst op een gewoonte.', 'Het gaat om een algemeen wetenschappelijk feit.'],
    reasons: ['De indicatif stelt de handeling als werkelijk voor; de présent laat ze samenvallen met het spreken.', 'De présent past bij een handeling die regelmatig terugkeert.', 'De présent voor een algemene waarheid is niet aan een bepaald moment gebonden.'],
  },
  'indicatif:imparfait': {
    uses: ['De achtergrond en omstandigheden van een verhaal', 'Een vroegere gewoonte', 'Een lopende handeling die wordt onderbroken'],
    contexts: ['De verteller schetst de achtergrond vóór de gebeurtenissen.', '“Tous les mercredis” duidt op herhaling in het verleden.', 'De voorbereiding was al bezig toen de oproep kwam.'],
    reasons: ['De imparfait beschrijft een aanhoudende toestand op de achtergrond van het verhaal.', 'De imparfait drukt een vroegere gewoonte uit zonder duidelijke tijdsgrenzen.', 'De imparfait beschrijft de lopende handeling; de passé composé geeft de onderbrekende gebeurtenis aan.'],
  },
  'indicatif:passe-compose': {
    uses: ['Een afgeronde gebeurtenis', 'Een reeks handelingen op de voorgrond', 'Een resultaat dat nu nog zichtbaar is'],
    contexts: ['Het versturen is afgerond en het tijdstip is aangegeven.', 'De handelingen brengen het verhaal na elkaar vooruit.', 'Het vroegere verlies heeft een gevolg in het heden.'],
    reasons: ['De indicatif bevestigt het feit; de passé composé stelt de handeling als afgerond voor.', 'De passé composé past bij opeenvolgende gebeurtenissen op de voorgrond.', 'De passé composé verbindt de afgeronde gebeurtenis op natuurlijke wijze met het huidige resultaat.'],
  },
  'indicatif:plus-que-parfait': {
    uses: ['Een handeling vóór een andere handeling in het verleden', 'Een oorzaak die al had plaatsgevonden', 'Een terugblik in een verhaal'],
    contexts: ['Het kopen gaat vooraf aan de aankomst van de trein.', 'Het ontvangen van het antwoord verklaart een later gevoelde toestand.', 'Het verhaal keert terug naar een eerdere periode.'],
    reasons: ['De plus-que-parfait maakt duidelijk welk van twee feiten in het verleden eerst plaatsvond.', 'Deze tijd stelt de oorzaak als afgerond voor vóór het gevolg in het verleden.', 'De plus-que-parfait opent een terugblik ten opzichte van het vertelde moment.'],
  },
  'indicatif:passe-simple': {
    uses: ['De belangrijkste handelingen in een geschreven verhaal', 'Een korte, afgebakende gebeurtenis', 'Een opeenvolging van afgeronde handelingen'],
    contexts: ['Een geschreven verhaal verbindt twee korte handelingen.', '“Soudain” kondigt een plotselinge onderbreking aan.', 'Verschillende opeenvolgende stappen geven het verhaal structuur.'],
    reasons: ['De passé simple brengt het verhaal vooruit met afgeronde gebeurtenissen.', 'De passé simple onderscheidt deze gebeurtenis van de achtergrond in de imparfait.', 'Elk werkwoord in de passé simple stelt een volledige stap voor.'],
  },
  'indicatif:passe-anterieur': {
    uses: ['Een handeling vlak vóór een handeling in de passé simple', 'Een handeling die afgerond is vóór het verhaal verdergaat', 'Bijzinnen met quand, dès que of après que'],
    contexts: ['Het sluiten van de deur is volledig afgerond vóór het vertrek.', 'Het begin wacht tot hun aankomst voltooid is.', 'Het herlezen gaat noodzakelijk vooraf aan het ondertekenen.'],
    reasons: ['De passé antérieur ordent twee kort opeenvolgende handelingen in een verhaal in de passé simple.', 'Deze tijd benadrukt dat de eerste handeling vóór de tweede voltooid is.', 'In dit geschreven register duidt de passé antérieur die onmiddellijke voortijdigheid aan.'],
  },
  'indicatif:futur-simple': {
    uses: ['Een voorspelling', 'Een belofte of toezegging', 'Een toekomstige gebeurtenis met een tijdsaanduiding'],
    contexts: ['“Demain” plaatst het vertrek duidelijk na het huidige moment.', 'De persoon doet een toezegging voor later.', 'Het gaat om een voorspelling op basis van informatie.'],
    reasons: ['De indicatif kondigt het vertrek als gepland aan; de futur simple plaatst het in de toekomst.', 'De futur simple geeft de belofte een direct en zeker karakter.', 'De toekomstige tijd past bij een verwacht feit dat nog niet is gebeurd.'],
  },
  'indicatif:futur-anterieur': {
    uses: ['Een handeling die vóór een andere toekomstige handeling voltooid is', 'Een balans op een einddatum', 'Een vermoeden over een feit in het verleden'],
    contexts: ['Het afronden van de voorbereiding zal aan de aankomst voorafgaan.', 'Een toekomstige einddatum dient om de balans op te maken.', 'De spreker geeft een waarschijnlijke verklaring voor een huidige situatie.'],
    reasons: ['De futur antérieur duidt voltooiing vóór het tweede toekomstige referentiepunt aan.', 'Deze tijd stelt de afstand op dat toekomstige moment als volledig afgelegd voor.', 'De futur antérieur kan een vermoeden uitdrukken over wat er gebeurd is.'],
  },
  'indicatif:futur-proche': {
    uses: ['Een handeling die op het punt staat te gebeuren', 'Een al vastgelegd voornemen', 'Een zichtbaar gevolg'],
    contexts: ['De situatie toont dat het glas zo zal vallen.', 'Het plan is besloten en voorbereid.', 'De wolken zijn een teken dat nu waarneembaar is.'],
    reasons: ['De futur proche verbindt de voorspelling rechtstreeks met huidige aanwijzingen.', 'Deze vorm past bij een concreet voornemen dicht bij het heden.', 'De keuze voor de futur proche benadrukt het verwachte gevolg van de huidige aanwijzingen.'],
  },
  'subjonctif:present': {
    uses: ['Een noodzaak', 'Een wens of wil', 'Een twijfel of gevoel'],
    contexts: ['“Il faut que” drukt een noodzaak uit.', 'Het succes is gewenst, maar wordt niet als feit voorgesteld.', 'De spreker beschouwt haar kennis niet als zeker.'],
    reasons: ['De noodzaak vereist de subjonctif; de présent verwijst naar een komst die nog niet heeft plaatsgevonden.', 'De wens leidt tot de subjonctif présent.', 'De twijfel leidt tot de subjonctif in plaats van de indicatif.'],
  },
  'subjonctif:passe': {
    uses: ['Een oordeel over een afgeronde handeling', 'Spijt of een emotie verbonden met het verleden', 'Twijfel over een eerder feit'],
    contexts: ['Het succes heeft al plaatsgevonden en veroorzaakt een huidige emotie.', 'Het vertrek is afgerond vóór de geuite spijt.', 'De mogelijke ontvangst gaat vooraf aan de huidige twijfel.'],
    reasons: ['Het gevoel vraagt om de subjonctif en de voortijdigheid vereist de verleden vorm.', 'De subjonctif passé verbindt een subjectieve blik met een afgeronde handeling.', 'De twijfel vereist de subjonctif; de verleden vorm plaatst de ontvangst vóór die twijfel.'],
  },
  'subjonctif:imparfait': {
    uses: ['Literaire tijdsovereenkomst na een werkwoord in het verleden', 'Een wens of noodzaak in een formeel verhaal', 'Een onvoltooide handeling gezien vanuit het verleden'],
    contexts: ['Het verhaal staat in het verleden en heeft een literair register.', 'Een vroegere noodzaak betreft een vertrek dat op dat moment nog moest gebeuren.', 'Een angst wordt weergegeven in een verhaal in het verleden.'],
    reasons: ['De wil vereist de subjonctif; de imparfait volgt de formele tijdsovereenkomst met “voulait”.', 'De subjonctif imparfait plaatst deze afhankelijke handeling vanuit het vroegere gezichtspunt.', 'De angst vraagt om de subjonctif en het literaire register kiest de imparfait.'],
  },
  'subjonctif:plus-que-parfait': {
    uses: ['Een eerdere handeling die afhangt van een gevoel in het verleden', 'Twijfel of spijt in een formeel verhaal', 'Literaire tijdsovereenkomst'],
    contexts: ['Het vertrek gaat vooraf aan de spijt; beide liggen in het verleden.', 'De vroegere twijfel betreft een nog eerder begrijpen.', 'De instemming was al gegeven toen hij die vreugde voelde.'],
    reasons: ['De subjonctif drukt de spijt uit en de plus-que-parfait geeft de voortijdigheid aan.', 'De samengestelde vorm ordent beide momenten in een literair register.', 'De emotie vereist de subjonctif; de voortijdigheid vraagt om de plus-que-parfait.'],
  },
  'conditionnel:present': {
    uses: ['Het gevolg van een voorwaarde', 'Een beleefd verzoek', 'Onbevestigde informatie'],
    contexts: ['Het komen hangt af van een niet-vervulde voorwaarde.', 'De persoon formuleert een verzoek zonder een rechtstreeks bevel te geven.', 'De bron wordt genoemd, maar de informatie is niet bevestigd.'],
    reasons: ['De conditionnel stelt het gevolg als slechts mogelijk voor.', 'De conditionnel verzacht het verzoek en maakt het beleefder.', 'De conditionnel geeft de afstand van de spreker tot het bericht aan.'],
  },
  'conditionnel:passe-premiere-forme': {
    uses: ['Het onwerkelijke gevolg van een vroegere voorwaarde', 'Spijt of een verwijt', 'Onbevestigde informatie over het verleden'],
    contexts: ['De uitnodiging is niet ontvangen en het bezoek heeft dus niet plaatsgevonden.', 'De spreker verwijt iemand een niet-uitgevoerde handeling.', 'De informatie doet de ronde, maar moet nog gecontroleerd worden.'],
    reasons: ['De conditionnel passé drukt een gevolg uit dat in het verleden niet is gebeurd.', 'Deze vorm geeft achteraf een oordeel over een vroegere mogelijkheid.', 'De conditionnel passé duidt op voorbehoud bij een gebeurtenis die zou hebben plaatsgevonden.'],
  },
  'conditionnel:passe-deuxieme-forme': {
    uses: ['Een onwerkelijk gevolg in het verleden in literaire stijl', 'Spijt in een formeel verhaal', 'Een stilistische variant van de conditionnel passé'],
    contexts: ['Het verzoek is niet gedaan; de instemming blijft denkbeeldig.', 'Het onweer verhinderde een gepland vertrek.', 'De wens is in het verleden niet vervuld.'],
    reasons: ['De tweede vorm drukt het onwerkelijke verleden uit met een literaire toon.', 'De onwerkelijke context vraagt om de conditionnel passé; deze vorm duidt een formeel register aan.', 'De literaire vorm benadrukt hier de spijt over een verloren mogelijkheid.'],
  },
  'imperatif:present': {
    uses: ['Een bevel of verbod', 'Een advies', 'Een uitnodiging of instructie'],
    contexts: ['De spreker vraagt rechtstreeks aan één persoon om te handelen.', 'Een leerkracht geeft meerdere leerlingen advies of spreekt één persoon beleefd aan.', 'De persoon betrekt zichzelf bij het voorstel.'],
    reasons: ['De impératif past bij de instructie en de présent richt zich op onmiddellijke uitvoering.', 'De impératif kan advies geven zonder een autoritair bevel uit te drukken.', 'De vorm met “nous” maakt van de impératif een gezamenlijke uitnodiging.'],
  },
  'imperatif:passe': {
    uses: ['Een taak die vóór een bepaald moment klaar moet zijn', 'Een instructie gericht op een resultaat', 'Een opdracht om iets vooraf af te ronden'],
    contexts: ['Tegen de middag moet het resultaat al bereikt zijn.', 'De terugkeer moet voltooid zijn wanneer de nacht begint.', 'De spreker betrekt zichzelf bij een gezamenlijke taak die af moet.'],
    reasons: ['De impératif geeft de instructie; de verleden vorm benadrukt de voltooiing vóór de deadline.', 'De impératif passé plaatst de handeling vóór dit toekomstige referentiepunt.', 'De samengestelde vorm bepaalt het verwachte resultaat vóór de aankomst.'],
  },
  'participe:present': {
    uses: ['Een zelfstandig naamwoord nader bepalen door een handeling', 'Twee gelijktijdige handelingen uitdrukken', 'Een betrekkelijke bijzin verkorten'],
    contexts: ['De groep wordt bepaald door het kennen van het antwoord.', 'Het zien van de regen begeleidt en motiveert de terugkeer.', 'De handeling bepaalt rechtstreeks het zelfstandig naamwoord “eau”.'],
    reasons: ['Het participe présent vervangt hier “qui connaissent” en blijft onveranderlijk.', 'De onpersoonlijke vorm verbindt de twee handelingen zonder een nieuwe volledige bijzin.', 'Het participe présent behoudt een werkwoordelijke functie en wordt niet als een bijvoeglijk naamwoord aangepast.'],
  },
  'participe:passe': {
    uses: ['Een samengestelde tijd vormen', 'Het resultaat van een handeling beschrijven', 'De lijdende vorm maken'],
    contexts: ['“Terminé” vult het hulpwerkwoord avoir aan.', '“Ouvertes” beschrijft de toestand van de ramen.', 'De zin legt de nadruk op de weg die de handeling ondergaat.'],
    reasons: ['Het participe passé vormt hier samen met het hulpwerkwoord de passé composé.', 'Als bijvoeglijk naamwoord stemt het deelwoord overeen met het vrouwelijke zelfstandig naamwoord in het meervoud.', 'Être en het participe passé vormen de lijdende vorm; “bloquée” stemt overeen met “route”.'],
  },
  'participe:gerondif-present': {
    uses: ['Twee gelijktijdige handelingen', 'De manier of het middel', 'Een voorwaarde'],
    contexts: ['Dezelfde persoon luistert en werkt op hetzelfde moment.', 'Oefenen is het middel om vooruitgang te boeken.', 'Onmiddellijk vertrekken is de voorwaarde om op tijd aan te komen.'],
    reasons: ['De gérondif duidt gelijktijdigheid aan met een gemeenschappelijk onderwerp.', 'De gérondif beantwoordt hier de vraag “hoe?”.', 'De gérondif drukt een voorwaarde uit zonder een bijzin met “si”.'],
  },
  'participe:gerondif-passe': {
    uses: ['Een handeling die vóór de hoofdhandeling voltooid is', 'Een oorzaak uit een eerder feit', 'Een eerdere handeling die een resultaat mogelijk maakt'],
    contexts: ['Ze rondt eerst af en kan daarna bij de groep aansluiten.', 'Het vertrek gaat vooraf aan de rit zonder files.', 'De controle is afgerond vóór het geruststellende effect.'],
    reasons: ['De gérondif passé geeft voortijdigheid aan en verklaart de mogelijkheid die volgt.', 'De verleden vorm stelt deze eerdere keuze als oorzaak van het resultaat voor.', 'De gérondif passé verbindt de eerdere handeling met het resultaat, met hetzelfde onderwerp “il”.'],
  },
} satisfies LessonTranslations
