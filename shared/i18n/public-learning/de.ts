import type { LessonTranslations } from './types'

export default {
  'indicatif:present': {
    uses: ['Eine Handlung, die gerade stattfindet', 'Eine Gewohnheit oder Wiederholung', 'Eine allgemeine Wahrheit'],
    contexts: ['Die Person beschreibt ihre Handlung genau im Moment des Sprechens.', '„Chaque matin“ weist auf eine Gewohnheit hin.', 'Es handelt sich um eine allgemeine wissenschaftliche Tatsache.'],
    reasons: ['Der Indicatif stellt die Handlung als wirklich dar; das Présent lässt sie gleichzeitig mit dem Sprechen stattfinden.', 'Das Présent passt zu einer Handlung, die sich regelmässig wiederholt.', 'Das Présent für allgemeine Wahrheiten ist nicht an einen bestimmten Zeitpunkt gebunden.'],
  },
  'indicatif:imparfait': {
    uses: ['Die Umgebung und Umstände einer Erzählung', 'Eine frühere Gewohnheit', 'Eine laufende Handlung, die unterbrochen wird'],
    contexts: ['Die erzählende Person beschreibt die Umgebung vor den Ereignissen.', '„Tous les mercredis“ bezeichnet eine Wiederholung in der Vergangenheit.', 'Die Vorbereitung lief bereits, als der Anruf kam.'],
    reasons: ['Das Imparfait beschreibt einen anhaltenden Zustand im Hintergrund der Erzählung.', 'Das Imparfait drückt eine frühere Gewohnheit ohne genaue zeitliche Grenzen aus.', 'Das Imparfait beschreibt die laufende Handlung; das Passé composé bezeichnet das unterbrechende Ereignis.'],
  },
  'indicatif:passe-compose': {
    uses: ['Ein abgeschlossenes Ereignis', 'Eine Folge von Handlungen im Vordergrund', 'Ein Ergebnis, das jetzt noch sichtbar ist'],
    contexts: ['Das Abschicken ist abgeschlossen und der Zeitpunkt ist angegeben.', 'Die Handlungen bringen die Erzählung nacheinander voran.', 'Der frühere Verlust hat eine gegenwärtige Folge.'],
    reasons: ['Der Indicatif bestätigt die Tatsache; das Passé composé stellt die Handlung als abgeschlossen dar.', 'Das Passé composé passt zu aufeinanderfolgenden Ereignissen im Vordergrund.', 'Das Passé composé verbindet das abgeschlossene Ereignis mit seinem gegenwärtigen Ergebnis.'],
  },
  'indicatif:plus-que-parfait': {
    uses: ['Eine Handlung vor einer anderen vergangenen Handlung', 'Eine bereits eingetretene Ursache', 'Eine Rückblende in einer Erzählung'],
    contexts: ['Der Kauf der Fahrkarten erfolgt vor der Ankunft des Zuges.', 'Der Erhalt der Antwort erklärt einen später empfundenen Zustand.', 'Die Erzählung blickt auf einen früheren Zeitraum zurück.'],
    reasons: ['Das Plus-que-parfait macht deutlich, welches von zwei vergangenen Ereignissen früher liegt.', 'Die Zeitform stellt die Ursache als vor ihrer vergangenen Folge abgeschlossen dar.', 'Das Plus-que-parfait eröffnet eine Rückblende gegenüber dem erzählten Zeitpunkt.'],
  },
  'indicatif:passe-simple': {
    uses: ['Die Haupthandlungen einer schriftlichen Erzählung', 'Ein kurzes, zeitlich begrenztes Ereignis', 'Eine Folge abgeschlossener Handlungen'],
    contexts: ['Eine schriftliche Erzählung verbindet zwei kurze Handlungen.', '„Soudain“ kündigt eine plötzliche Unterbrechung an.', 'Mehrere aufeinanderfolgende Schritte gliedern die Erzählung.'],
    reasons: ['Das Passé simple bringt die Geschichte mit abgeschlossenen Ereignissen voran.', 'Das Passé simple hebt dieses Ereignis vom im Imparfait beschriebenen Hintergrund ab.', 'Jedes Verb im Passé simple stellt einen vollständigen Schritt dar.'],
  },
  'indicatif:passe-anterieur': {
    uses: ['Eine Handlung unmittelbar vor einer Handlung im Passé simple', 'Eine vor der Fortsetzung der Erzählung abgeschlossene Handlung', 'Nebensätze mit quand, dès que oder après que'],
    contexts: ['Das Schliessen der Tür ist vor dem Aufbruch vollständig abgeschlossen.', 'Der Beginn wartet auf die abgeschlossene Ankunft.', 'Das erneute Lesen geht dem Unterschreiben voraus.'],
    reasons: ['Das Passé antérieur ordnet zwei eng aufeinanderfolgende Handlungen in einer Erzählung im Passé simple.', 'Die Zeitform betont, dass die erste Handlung vor der zweiten abgeschlossen ist.', 'In diesem schriftlichen Register bezeichnet das Passé antérieur diese unmittelbare Vorzeitigkeit.'],
  },
  'indicatif:futur-simple': {
    uses: ['Eine Vorhersage', 'Ein Versprechen oder eine Verpflichtung', 'Ein zukünftiges Ereignis mit Zeitangabe'],
    contexts: ['„Demain“ legt den Aufbruch eindeutig nach den gegenwärtigen Moment.', 'Die Person verpflichtet sich zu etwas für später.', 'Es handelt sich um eine auf Informationen gestützte Vorhersage.'],
    reasons: ['Der Indicatif kündigt den Aufbruch als geplant an; das Futur simple legt ihn in die Zukunft.', 'Das Futur simple verleiht dem Versprechen einen direkten und sicheren Ausdruck.', 'Die Zukunftsform passt zu einer erwarteten, aber noch nicht eingetretenen Tatsache.'],
  },
  'indicatif:futur-anterieur': {
    uses: ['Eine vor einer anderen zukünftigen Handlung abgeschlossene Handlung', 'Eine Bilanz zu einem Stichtag', 'Eine Vermutung über ein vergangenes Ereignis'],
    contexts: ['Das Ende der Vorbereitung wird vor der Ankunft liegen.', 'Ein zukünftiger Stichtag dient dazu, eine Bilanz zu ziehen.', 'Die sprechende Person formuliert eine wahrscheinliche Erklärung für eine gegenwärtige Situation.'],
    reasons: ['Das Futur antérieur bezeichnet den Abschluss vor dem zweiten zukünftigen Bezugspunkt.', 'Die Zeitform stellt die Strecke zu diesem zukünftigen Zeitpunkt als vollständig zurückgelegt dar.', 'Das Futur antérieur kann eine Vermutung darüber ausdrücken, was geschehen ist.'],
  },
  'indicatif:futur-proche': {
    uses: ['Eine unmittelbar bevorstehende Handlung', 'Eine bereits beschlossene Absicht', 'Eine sichtbare Folge'],
    contexts: ['Die Situation zeigt, dass das Glas gleich herunterfallen wird.', 'Das Vorhaben ist beschlossen und vorbereitet.', 'Die Wolken sind ein jetzt beobachtbares Anzeichen.'],
    reasons: ['Das Futur proche verbindet die Vorhersage unmittelbar mit gegenwärtigen Anzeichen.', 'Diese Form passt zu einer konkreten Absicht nahe an der Gegenwart.', 'Die Wahl des Futur proche betont die erwartete Folge der gegenwärtigen Anzeichen.'],
  },
  'subjonctif:present': {
    uses: ['Eine Notwendigkeit', 'Ein Wunsch oder Wille', 'Ein Zweifel oder Gefühl'],
    contexts: ['„Il faut que“ drückt eine Notwendigkeit aus.', 'Der Erfolg ist gewünscht, wird aber nicht als Tatsache dargestellt.', 'Die sprechende Person hält ihr Wissen nicht für sicher.'],
    reasons: ['Die Notwendigkeit verlangt den Subjonctif; das Présent bezieht sich auf ein noch nicht erfolgtes Kommen.', 'Der Wunsch löst den Subjonctif présent aus.', 'Der Zweifel führt zum Subjonctif statt zum Indicatif.'],
  },
  'subjonctif:passe': {
    uses: ['Eine Beurteilung einer abgeschlossenen Handlung', 'Ein Bedauern oder Gefühl mit Vergangenheitsbezug', 'Ein Zweifel an einem früheren Ereignis'],
    contexts: ['Der Erfolg ist bereits eingetreten und löst ein gegenwärtiges Gefühl aus.', 'Der Aufbruch ist vor dem ausgedrückten Bedauern abgeschlossen.', 'Der mögliche Empfang liegt vor dem gegenwärtigen Zweifel.'],
    reasons: ['Das Gefühl verlangt den Subjonctif, und die Vorzeitigkeit erfordert seine Vergangenheitsform.', 'Der Subjonctif passé verbindet eine subjektive Sicht mit einer abgeschlossenen Handlung.', 'Der Zweifel verlangt den Subjonctif; die Vergangenheitsform legt den Empfang vor diesen Zweifel.'],
  },
  'subjonctif:imparfait': {
    uses: ['Literarische Zeitenfolge nach einem Verb in der Vergangenheit', 'Ein Wunsch oder eine Notwendigkeit in einer gehobenen Erzählung', 'Eine aus der Vergangenheit betrachtete, noch nicht abgeschlossene Handlung'],
    contexts: ['Die Erzählung spielt in der Vergangenheit und verwendet ein literarisches Register.', 'Eine frühere Notwendigkeit betrifft einen damals noch bevorstehenden Aufbruch.', 'Eine Befürchtung wird in einer vergangenen Erzählung wiedergegeben.'],
    reasons: ['Der Wille verlangt den Subjonctif; das Imparfait folgt der gehobenen Zeitenfolge mit „voulait“.', 'Der Subjonctif imparfait ordnet diese abhängige Handlung aus einem vergangenen Blickwinkel ein.', 'Die Befürchtung verlangt den Subjonctif; das literarische Register wählt das Imparfait.'],
  },
  'subjonctif:plus-que-parfait': {
    uses: ['Eine frühere Handlung, die von einem vergangenen Gefühl abhängt', 'Ein Zweifel oder Bedauern in einer gehobenen Erzählung', 'Literarische Zeitenfolge'],
    contexts: ['Der Aufbruch liegt vor dem Bedauern; beides liegt in der Vergangenheit.', 'Der frühere Zweifel betrifft ein noch früheres Verstehen.', 'Die Zustimmung lag bereits vor, als er diese Freude empfand.'],
    reasons: ['Der Subjonctif drückt das Bedauern aus; das Plus-que-parfait bezeichnet die Vorzeitigkeit.', 'Die zusammengesetzte Form ordnet die beiden Zeitpunkte in einem literarischen Register.', 'Das Gefühl verlangt den Subjonctif; die Vorzeitigkeit erfordert das Plus-que-parfait.'],
  },
  'conditionnel:present': {
    uses: ['Die Folge einer Bedingung', 'Eine höfliche Bitte', 'Eine unbestätigte Information'],
    contexts: ['Das Kommen hängt von einer nicht erfüllten Bedingung ab.', 'Die Person äussert eine Bitte, ohne einen direkten Befehl zu geben.', 'Die Quelle wird genannt, aber die Information ist nicht bestätigt.'],
    reasons: ['Das Conditionnel stellt die Folge als lediglich möglich dar.', 'Das Conditionnel mildert die Bitte und macht sie höflicher.', 'Das Conditionnel kennzeichnet die Distanz der sprechenden Person zur Meldung.'],
  },
  'conditionnel:passe-premiere-forme': {
    uses: ['Die irreale Folge einer vergangenen Bedingung', 'Ein Bedauern oder Vorwurf', 'Eine unbestätigte Information über die Vergangenheit'],
    contexts: ['Die Einladung wurde nicht empfangen; deshalb fand der Besuch nicht statt.', 'Die sprechende Person wirft jemandem eine unterlassene Handlung vor.', 'Die Information ist im Umlauf, muss aber noch überprüft werden.'],
    reasons: ['Das Conditionnel passé drückt eine in der Vergangenheit nicht eingetretene Folge aus.', 'Diese Form beurteilt rückblickend eine frühere Möglichkeit.', 'Das Conditionnel passé signalisiert Vorbehalt gegenüber einem angeblich abgeschlossenen Ereignis.'],
  },
  'conditionnel:passe-deuxieme-forme': {
    uses: ['Eine irreale vergangene Folge in literarischem Stil', 'Ein Bedauern in einer gehobenen Erzählung', 'Eine stilistische Variante des Conditionnel passé'],
    contexts: ['Die Bitte erfolgte nicht; die Zustimmung bleibt vorgestellt.', 'Das Gewitter verhinderte einen beabsichtigten Aufbruch.', 'Der Wunsch wurde in der Vergangenheit nicht erfüllt.'],
    reasons: ['Die zweite Form drückt die Irrealität der Vergangenheit mit literarischer Färbung aus.', 'Der irreale Kontext verlangt das Conditionnel passé; diese Form kennzeichnet ein gehobenes Register.', 'Die literarische Form betont hier das Bedauern über eine verlorene Möglichkeit.'],
  },
  'imperatif:present': {
    uses: ['Ein Befehl oder Verbot', 'Ein Rat', 'Eine Einladung oder Anweisung'],
    contexts: ['Die sprechende Person fordert eine andere direkt zum Handeln auf.', 'Eine Lehrperson gibt mehreren Lernenden einen Rat oder spricht eine Person höflich an.', 'Die Person schliesst sich selbst in den Vorschlag ein.'],
    reasons: ['Der Impératif passt zur Anweisung; das Présent zielt auf eine unmittelbare Ausführung.', 'Der Impératif kann einen Rat geben, ohne einen autoritären Befehl auszudrücken.', 'Die Form mit „nous“ macht aus dem Impératif eine gemeinsame Einladung.'],
  },
  'imperatif:passe': {
    uses: ['Eine Aufgabe, die vor einem bestimmten Zeitpunkt abzuschliessen ist', 'Eine auf ein Ergebnis gerichtete Anweisung', 'Eine Aufforderung zur vorherigen Erledigung'],
    contexts: ['Bis Mittag muss das Ergebnis bereits erreicht sein.', 'Die Rückkehr muss beim Einbruch der Nacht abgeschlossen sein.', 'Die sprechende Person schliesst sich in eine gemeinsame, zu beendende Aufgabe ein.'],
    reasons: ['Der Impératif gibt die Anweisung; seine Vergangenheitsform betont den Abschluss vor der Frist.', 'Der Impératif passé legt die Handlung vor diesen zukünftigen Bezugspunkt.', 'Die zusammengesetzte Form legt das vor der Ankunft erwartete Ergebnis fest.'],
  },
  'participe:present': {
    uses: ['Ein Nomen durch eine Handlung näher bestimmen', 'Zwei gleichzeitige Handlungen ausdrücken', 'Einen Relativsatz verkürzen'],
    contexts: ['Die Gruppe wird durch das Wissen bestimmt.', 'Das Wahrnehmen des Regens begleitet und begründet die Rückkehr.', 'Die Handlung bestimmt unmittelbar das Nomen „eau“.'],
    reasons: ['Das Participe présent ersetzt hier „qui connaissent“ und bleibt unveränderlich.', 'Die infinite Form verbindet die beiden Handlungen ohne einen weiteren vollständigen Teilsatz.', 'Das Participe présent behält eine verbale Funktion und wird nicht wie ein Adjektiv angeglichen.'],
  },
  'participe:passe': {
    uses: ['Eine zusammengesetzte Zeitform bilden', 'Das Ergebnis einer Handlung beschreiben', 'Das Passiv bilden'],
    contexts: ['„Terminé“ ergänzt das Hilfsverb avoir.', '„Ouvertes“ beschreibt den Zustand der Fenster.', 'Der Satz betont die Strasse, die von der Handlung betroffen ist.'],
    reasons: ['Das Participe passé dient hier zur Bildung des Passé composé.', 'Als Adjektiv verwendet, wird das Partizip an das feminine Nomen im Plural angeglichen.', 'Être und das Participe passé bilden das Passiv; „bloquée“ wird an „route“ angeglichen.'],
  },
  'participe:gerondif-present': {
    uses: ['Zwei gleichzeitige Handlungen', 'Die Art und Weise oder das Mittel', 'Eine Bedingung'],
    contexts: ['Dieselbe Person hört Musik und arbeitet gleichzeitig.', 'Das Üben ist das Mittel, um Fortschritte zu erzielen.', 'Der sofortige Aufbruch ist die Bedingung für eine pünktliche Ankunft.'],
    reasons: ['Das Gérondif bezeichnet Gleichzeitigkeit bei gemeinsamem Subjekt.', 'Das Gérondif beantwortet hier die Frage „wie?“.', 'Das Gérondif drückt eine Bedingung ohne einen mit „si“ eingeleiteten Teilsatz aus.'],
  },
  'participe:gerondif-passe': {
    uses: ['Eine vor der Haupthandlung abgeschlossene Handlung', 'Eine Ursache aus einem früheren Ereignis', 'Eine vorherige Handlung, die zu einem Ergebnis führt'],
    contexts: ['Sie wird zuerst fertig und kann sich dann der Gruppe anschliessen.', 'Der Aufbruch liegt vor der Fahrt ohne Stau.', 'Die Kontrolle ist vor ihrer beruhigenden Wirkung abgeschlossen.'],
    reasons: ['Das Gérondif passé bezeichnet die Vorzeitigkeit und erklärt die darauffolgende Möglichkeit.', 'Die Vergangenheitsform stellt diese frühere Entscheidung als Ursache des Ergebnisses dar.', 'Das Gérondif passé verbindet die vorherige Handlung mit dem Ergebnis bei demselben Subjekt „il“.'],
  },
} satisfies LessonTranslations
