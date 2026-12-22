# Corrections des feedbacks — 21 décembre 2026

L’étude initiale est conservée dans `reports/etude-feedbacks-2026-12-21.md`. Les modifications ci-dessous ont été réalisées après autorisation de l’utilisateur. Aucun déploiement n’est effectué par cette intervention.

## Réponses et diagnostics

- **#924 / #1007 : ponctuation terminale facultative.** Le validateur de conjugaison accepte désormais les formes avec ou sans point, point d’exclamation, point d’interrogation ou points de suspension, ainsi que les espaces ordinaires ou insécables devant ces signes. « Nous avons pris. » et « Dors! » sont acceptés, sans diagnostic erroné sur une apostrophe, un trait d’union ou une séparation entre mots. La tolérance porte uniquement sur la fin de la phrase ; les accents, apostrophes grammaticales, traits d’union et frontières entre mots restent contrôlés. Le validateur générique des exercices d’identification conserve son comportement.
- La comparaison des confusions de temps et du pronom bénéficie de la même tolérance terminale. Les mots soudés sont diagnostiqués comme un problème d’espacement, au lieu de déclencher à tort le parcours « pronom absent ».
- **#1045 : bonne forme verbale, sujet différent de la consigne.** Le site conserve l’exigence du sujet demandé et le barème. Le commentaire reconnaît la partie verbale correcte et demande de reprendre le sujet imposé. Il ne suggère plus que « dormît » serait une forme propre à « elle ». Les sept langues sont couvertes ; une faute d’accent ou d’accord ne peut pas être masquée par ce diagnostic.

## Consignes et aide

- **#920 : consigne persistante près du champ**, en chat et en questionnaire classique. Elle distingue le sujet à écrire, l’impératif sans pronom sujet et les formes non personnelles. À l’impératif, elle rappelle que les pronoms nécessaires, comme dans « lève-toi », restent présents. Le complément déjà affiché est indiqué comme facultatif. Le texte est associé au champ par `aria-describedby` et traduit dans les sept langues.
- Le rappel du pronom en début de conversation fonctionne aussi au redémarrage. La consigne près du champ se recalcule avec la question et ne dépend pas du profil d’aide.
- **#976 : définition accessible dans l’aide condensée**, dans un volet ouvrable au clavier, sans retirer le verbe « douer » ni modifier le niveau du lexique.
- Les exemples condensés du subjonctif présent respectent la personne demandée et le radical du modèle, y compris les différences entre « ils prennent » et « nous prenons ». L’imparfait du subjonctif reçoit aussi des exemples à la bonne personne pour les quatre séries du passé simple. Les exemples utilisent un autre verbe et ne donnent pas la réponse de l’exercice.
- **Prolongement de #1041 / #855 / #905 : forme repère masquée.** Si la réponse recherchée est elle-même la forme repère, l’aide conseille de consulter le verbe, de mémoriser la forme et de la réécrire de mémoire. Elle ne demande plus d’apprendre « J’ forme à trouver ». Les autres personnes du tableau et les démonstrations restent présentes.

## #1087 : envoi prématuré et composition au clavier

Une frappe progressive et l’insertion de texte ne déclenchent aucun envoi dans les deux formulaires testés. Une autre situation a été reproduite dans le vrai composant de chat sous Chrome : après `Input.imeSetComposition`, Entrée arrive avec `isComposing=true` et soumet le formulaire alors que la composition n’est pas terminée.

Les champs du chat et les trois variantes du questionnaire classique empêchent désormais cette soumission lorsqu’Entrée intervient pendant la composition. Le code IME 229 est aussi pris en compte pour les claviers qui n’exposent pas correctement `isComposing`. Après la fin de composition, une nouvelle pression sur Entrée envoie normalement la réponse. Aucun délai artificiel n’est ajouté.

Le test Chrome reproduit cette séquence pour le chat et le questionnaire classique, vérifie l’absence de tentative pendant la composition, puis l’acceptation de la réponse après un envoi explicite. Ce cas technique est corrigé ; l’instantané du feedback ne permet pas de prouver qu’il s’agissait exactement du clavier utilisé par l’auteur de #1087.

## Tests permanents et attentes anciennes

`tests/fixtures/feedback-2026-12-21.json` conserve sept contextes pédagogiques, sans sessions ni messages personnels. Les tests de `tests/feedback-20261221.test.mjs` couvrent les corrections et l’absence des anciens diagnostics, ainsi que les erreurs grammaticales qui doivent toujours être refusées. La suite est ajoutée au manifeste de `scripts/lib/feedback-test-gate.mjs` ; aucune ancienne suite n’est retirée.

`tests/coach-help-browser.test.mjs` ajoute des parcours dans les vrais composants Vue : clavier, composition réelle, redémarrage, définition, sept langues, desktop, mobile 320 px et thème sombre. Les champs sont réellement cliqués et leur accessibilité est vérifiée après les transitions. Les requêtes d’écriture sont interdites dans le banc d’essai.

Deux attentes existantes sont adaptées pour des raisons pédagogiques explicites :

1. `tests/user-feedback-improvements.test.mjs` attendait l’ancien texte « La forme verbale correspond à… ». Il exige désormais le nouveau message exact qui distingue la forme correcte et le sujet imposé, ainsi que l’absence de l’ancien diagnostic. La distinction entre coquille et autre sujet reste contrôlée.
2. `tests/learn-mode-exercise.test.mjs` exigeait une condition réservant le rappel à l’introduction. Cette restriction contredisait #920 après un redémarrage. Le contrôle exige maintenant le rappel après la question, l’exclusion des exercices d’identification, l’appel au redémarrage et l’absence de restriction à l’introduction. Le nouveau parcours Chrome vérifie aussi le redémarrage réel.

## Signalements sans nouvelle correction

- **#879, blocage de saisie :** l’incident original reste non confirmé ; les contrôles précédents du participe passé et de la saisie sont conservés.
- **#861, « finit/finis » :** aucun élément nouveau ne permet de confirmer le défaut allégué ; le bon modèle reste protégé.
- **#1041 / #1044, quantité d’aide :** les règles de dévoilement propres aux profils sont conservées. Les captures ne démontrent pas de révélation indue dans l’aide condensée.
- Les suggestions de jeux, de GIFs et de conversation hors thème ne sont pas transformées en modifications de produit dans cette correction de fiabilité pédagogique.

## Validation

### Stabilisation du contrôle clavier — 22 décembre 2026

Le déploiement a été bloqué par un échec intermittent lors de l’ouverture de la définition (#976). Une reproduction de 30 montages Chrome a observé un échec avec la séquence de focus `SUMMARY`, puis `chat-answer` : le test déplaçait le focus avant l’exécution du focus initial du chat, différé dans `requestAnimationFrame`. La présence du formulaire dans le DOM ne suffisait donc pas à garantir la fin de l’initialisation.

Le parcours attend désormais le focus initial avant de déplacer celui-ci vers la définition. Il vérifie ensuite que le focus reste sur le résumé pendant deux frames, qu’Entrée ouvre la définition, qu’Espace la referme et masque son texte, puis qu’Entrée la rouvre sans soumettre de réponse. Les attentes pédagogiques précédentes sont conservées. Ce changement concerne le test ; aucun comportement du produit ni contrôle de publication n’est modifié. Le fichier de test figure déjà dans le contrôle Chrome obligatoire.

Validation du 22 décembre : les 30 reproductions avec cette synchronisation ne présentent aucun échec. Le contrôle complet `npm run test:feedback` repasse avec 639 tests de non-régression et 4 suites Chrome, sans test ignoré. `git diff --check` réussit. Aucun commit ni envoi n’a été effectué.

- `npm run test:feedback` : **639 tests de non-régression et 4 suites Chrome réussis**, aucun échec, aucune annulation, aucun test ignoré. Les rendus comprennent les 308 commentaires, les 28 combinaisons langue/profil des anciennes aides et les nouveaux parcours de décembre.
- `npm run typecheck` : réussi après adaptation du type de l’événement clavier au module partagé, qui est également analysé sans bibliothèque DOM.
- `npm run build` : réussi. Les avertissements de sourcemap et de taille de certains bundles restent non bloquants.
- Huit tests complémentaires réussis pour le parcours des tentatives, les bulles de consigne et les définitions FALC.
- `git diff --check` : réussi. Captures des formulaires desktop et mobile relues, notamment la lisibilité de la nouvelle consigne dans le thème sombre.

Le test Chrome interdit les écritures réseau. Aucune migration de données ni nouvelle vérification de production n’a été réalisée. Aucun déploiement n’a été demandé ou effectué.
