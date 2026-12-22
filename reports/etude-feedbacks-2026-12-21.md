# Étude des feedbacks utilisateurs — 21 décembre 2026

Mise en œuvre ultérieure : voir les [corrections et validations](../docs/feedbacks-2026-12-21.md). Le présent rapport conserve les constats faits avant modification.

## Conclusion

Les commentaires les plus exploitables sont **#924 et #1007** (des réponses justes refusées pour leur ponctuation), **#920** (consignes de saisie insuffisantes), **#1045** (confusion entre forme verbale correcte et respect du sujet demandé) et **#1087** (envoi ressenti comme trop rapide, à reproduire). **#976** est également intéressant pour le choix du vocabulaire, même si l’affirmation « douer n’existe pas » est fausse.

Ces avis ne justifient pas une refonte générale. Ils suggèrent d’abord de rendre la validation plus juste et les consignes plus explicites. Les demandes de jeux et de GIFs constituent des pistes secondaires de motivation.

**Cette étude ne corrige aucun comportement.** Seul ce rapport est ajouté. Aucun code applicatif, réglage, média ou enregistrement en base n’a été modifié ; aucune publication n’a eu lieu.

## Corpus et méthode

Le fichier transmis contient 201 feedbacks distincts, du 17 novembre au 21 décembre 2026, numérotés de #829 à #1110 avec des interruptions dans la numérotation.

| Étiquette enregistrée | Nombre |
| --- | ---: |
| Utile | 171 |
| Pas clair | 13 |
| Remarque | 11 |
| Erreur | 6 |
| Total | 201 |

Les 171 « Utile » représentent 85,1 % des retours du fichier. Ce pourcentage n’est pas un taux de satisfaction de tous les utilisateurs : le fichier ne donne ni le nombre d’utilisateurs distincts ni celui de toutes les consultations d’aide. Aucun « Utile » ne comporte de commentaire écrit. Parmi les 30 autres avis, 26 comportent un texte, parfois hors sujet.

Les 73 premiers retours, jusqu’à #918, correspondent au corpus déjà documenté dans `docs/feedbacks-2026-11-28.md`. Les 128 suivants apportent 114 « Utile » et 14 autres avis. Les anciens problèmes ne doivent donc pas être annoncés comme de nouvelles découvertes.

L’étude confronte les commentaires aux réponses admises, aux tentatives précédentes, au chat et au texte de l’aide réellement enregistré. C’est essentiel : plusieurs utilisateurs signalent un problème survenu à la question précédente. Les cas déterminants ont ensuite été rejoués avec les fonctions actuelles du dépôt, sans connexion à la base.

Les constats concernent le fichier fourni et le code local au 21 décembre. Ils ne constituent pas une vérification de la version actuellement déployée ni une nouvelle campagne de tests dans le navigateur.

## 1. Priorité forte : accepter les bonnes formes malgré la ponctuation finale

### #924 — « J’ai mis un point il dit que c’est faux »

**Signalement confirmé dans l’historique et reproduit dans le code actuel.** Le feedback est attaché à « vous mettiez », mais l’historique contient bien la réponse précédente « Nous avons pris. », marquée incorrecte. Les variantes admises étaient « nous avons pris » et « nous avons pris une canne ».

Le rejeu actuel accepte les deux variantes sans point et refuse les deux avec point. Le commentaire obtenu parle d’une apostrophe ou d’un trait d’union incorrect : il explique mal cette situation.

**Amélioration proposée :** pour les exercices de conjugaison, tolérer la ponctuation terminale facultative et éviter qu’un point final transforme une bonne conjugaison en mauvaise réponse. Conserver le contrôle des accents, des apostrophes grammaticales, des traits d’union et des véritables frontières entre mots.

### #1007 — « Dors! » refusé sans espace avant « ! »

**Signalement confirmé dans l’historique et reproduit dans le code actuel.** Le feedback est attaché à « ils auront sacré », mais une tentative précédente porte exactement sur l’impératif de dormir.

| Réponse rejouée | Résultat actuel |
| --- | --- |
| `dors` | Acceptée |
| `Dors!` | Refusée : espaces entre les mots |
| `Dors !` | Acceptée |
| `Dors !` avec espace insécable | Acceptée |
| `Dors !` avec espace fine insécable | Acceptée |
| `dort !` | Refusée : terminaison incorrecte |

**Amélioration proposée :** traiter l’espace devant la ponctuation finale comme une question typographique, sans pénaliser la conjugaison. Le contrôle des espaces entre les mots doit rester actif : accepter « Dors! » ne doit pas conduire à accepter des mots soudés.

Ces deux retours relèvent d’une même politique pédagogique, mais de deux étapes techniques : comparaison de la réponse et vérification des espaces. Une correction devra couvrir les deux et supprimer les diagnostics inadaptés.

Repères : `shared/utils/answer.ts`, notamment `normalizeAnswer`, `findConjugationSpacingIssue` et `validateConjugationAnswer` ; `shared/utils/learner-error-diagnostics.ts`.

## 2. Priorité forte : expliquer exactement ce qu’il faut saisir

### #920 — « elle précise pas si il faut mettre le pronom »

**Retour précis et pertinent.** La question est à l’impératif passé : « nous | aimer », avec « ayons aimé les livres ! » comme correction. L’aide condensée décrit l’auxiliaire et le participe, mais ne dit pas explicitement de ne pas écrire le sujet.

Le chat enregistré commence par « Nouveau départ » ; aucun rappel du pronom n’y apparaît. Le code actuel sait produire le bon rappel à l’impératif, mais ne l’ajoute qu’à l’introduction, pas au redémarrage. L’aide condensée du passé de l’impératif reste également sans cette instruction explicite. Le rappel existant couvre donc une partie du parcours.

**Amélioration proposée :** mettre une courte consigne au voisinage du champ, adaptée à la question : écrire le pronom et le verbe lorsque le sujet est demandé ; écrire la forme sans pronom sujet à l’impératif ; écrire seulement la forme demandée pour un participe ou un infinitif. Préciser le rôle des compléments déjà affichés. Maintenir cette information après un redémarrage et lors d’un changement de type de question.

Pour les verbes pronominaux, distinguer le sujet omis et le pronom réfléchi nécessaire : « Lève-toi ! » contient bien un pronom. Une règle « aucun pronom » serait erronée.

Repères : `ChatExercise.vue`, `runChatOpening` ; `shared/utils/coach-learning-guidance.ts`, `conjugationOpeningReminder` ; `shared/data/coach-condensed-tense-rules.ts`.

## 3. Priorité forte : distinguer conjugaison et respect du sujet demandé

### #1045 — « il au lieu d’elle peux choisir il ou elle »

**Retour intéressant, avec une demande à nuancer.** L’utilisateur avait répondu « il dormît » alors que la question demandait « qu’elle ». La forme « dormît » est correcte pour les deux sujets. Le refus est cohérent avec une activité qui impose le sujet ; le message « La forme verbale correspond à “elle”, mais tu as écrit le pronom “il” » peut en revanche laisser croire que les conjugaisons diffèrent.

Le refus et ce diagnostic sont reproduits dans le code actuel.

**Amélioration proposée :** reconnaître ce qui est juste : « La conjugaison est correcte. La consigne demande le sujet “elle” : reprends ce sujet. » Une possibilité de rectifier sans pénalisation immédiate serait pédagogiquement cohérente, mais constituerait une évolution distincte du barème.

Ne pas accepter automatiquement tous les échanges de sujets : cela changerait l’objectif de l’exercice et pourrait masquer des erreurs d’accord aux temps composés. Un éventuel choix libre de « il/elle » devrait être annoncé dans la consigne.

Repère : `shared/utils/subject-pronoun-feedback.ts`, `subjectPronounFeedback`.

## 4. Investigation prioritaire : l’envoi ressenti comme trop rapide

### #1087 — « l’envoi se déclenche trop vite lorsqu’on tape »

**Signalement clair, potentiellement important pour l’utilisabilité, mais cause non établie.** L’historique contient des réponses complètes ; il ne journalise ni les frappes ni l’événement qui a déclenché l’envoi. La dernière réponse « Il faudrait » a été acceptée.

Dans le chat actuel, la saisie texte est liée à un formulaire : l’envoi vient de sa soumission, notamment par le bouton ou la touche Entrée. Aucun mécanisme d’envoi sur chaque frappe ou après une temporisation de saisie n’a été trouvé. Les boutons d’identification constituent un autre parcours et soumettent leurs choix explicitement.

**Suite proposée :** reproduire avec clavier physique et virtuel, suggestions de mots et saisie composée ; vérifier aussi une possible confusion entre envoi et passage à la question suivante. L’instantané contient une configuration d’écran compatible avec une tablette, sans permettre d’identifier sûrement l’appareil.

Ne pas annoncer ce problème corrigé et ne pas ajouter un délai arbitraire avant d’avoir identifié le déclencheur.

## 5. Intérêt pédagogique : familiarité du vocabulaire

### #976 — « le verbe douer n’existe pas »

**L’affirmation est fausse, mais le ressenti est utile.** « Douer » figure dans le [Dictionnaire de l’Académie française](https://www.dictionnaire-academie.fr/article/A9D3151), qui fournit aussi sa [conjugaison](https://www.dictionnaire-academie.fr/conjuguer/A9D3151). Le supprimer comme verbe inexistant serait une erreur.

Le contexte enregistré le classe B2 / 10H. La définition existe dans les données, mais n’apparaît pas dans le texte de l’aide condensée capturé. Un mot peu familier peut donc ajouter une difficulté lexicale à la difficulté de conjugaison.

**Amélioration proposée :** rendre la définition facilement accessible, fournir un contexte d’usage et vérifier l’adéquation du vocabulaire au parcours choisi. Le feedback ne suffit pas à établir que le filtre de niveau est défectueux.

**Constat complémentaire :** l’aide condensée de cette question à « il » montre « que nous chantions ». Le rejeu actuel confirme ce décalage : le générateur d’exemples contextualisés ne prend pas en charge le subjonctif présent et revient à un exemple générique. L’exemple est grammaticalement juste, mais moins facile à transposer. L’amélioration de novembre sur la personne des exemples ne couvre donc pas encore tous les modes.

## Autres observations utiles, à ne pas confondre avec des urgences

- **#1041 et #1044, trop de réponses / trop d’aide :** le besoin de doser l’aide est recevable. Pour #1041, l’aide condensée enregistrée montre « je chanterai », pas la réponse « j’achèterai » : aucune révélation directe n’est démontrée. Pour #1044, le profil choisi révèle les réponses et la capture suit déjà une tentative ; la solution affichée est donc attendue. Mieux expliquer les niveaux d’aide paraît plus justifié que retirer des réponses à tous les profils.
- **Constat complémentaire lors du rejeu de #1041 :** l’aide complète actuelle contient encore « Apprends-la par cœur […] J’ forme à trouver ». Ce chemin laisse une instruction inutilisable lorsque le modèle est masqué. C’est un prolongement à examiner du problème déjà traité pour #855/#905, distinct de l’aide condensée critiquée ici.
- **#978, des jeux vidéo :** demande compréhensible de variété et de motivation, sans bug associé. À traiter après la fiabilité et les consignes, en évaluant les possibilités ludiques déjà présentes dans le produit.
- **#856, d’autres GIFs :** avis précis mais isolé. Le travail de novembre documente déjà une amélioration des fréquences et de la rotation. Le fichier ne démontre pas un nouveau défaut de sélection des médias. Diversifier des médias validés peut être un enrichissement ultérieur.
- **#1066, « ça me sert à rien » :** exprime une insatisfaction, sans préciser ce qui bloque. Le rapprocher du besoin de clarté, sans inventer une erreur grammaticale ou une correction particulière.

## Classement exhaustif des 30 avis autres que « Utile »

| Feedback | Décision issue de l’étude |
| --- | --- |
| #831 | Pertinent ; mauvais exemple de personne traité en novembre, test actuel réussi. |
| #838 | Commentaire sur le nom du coach ; aucun bug pédagogique décrit. |
| #839 | Signal faible sans texte ; amélioration de la démonstration déjà testée. |
| #841 | Insatisfaction « nul » ; aucune correction précise déductible. |
| #855 | Commentaire positif malgré l’étiquette ; ancien problème de forme masquée traité. |
| #856 | Suggestion de diversité des GIFs ; priorité secondaire, travail antérieur à préserver. |
| #861 | « finit/finis » : règle évoquée juste, erreur alléguée non confirmée dans le contexte joint. |
| #867 | Propos visant le coach ; aucune erreur de conjugaison démontrée. |
| #879 | Blocage de saisie toujours non confirmé ; rappel du pronom et aide du participe déjà traités. |
| #887 | Difficulté allophone pertinente ; aide simplifiée déjà présente et testée. |
| #889 | Texte inexploitable ; aucune modification justifiée. |
| #891 | Sans commentaire ; exemple de temps composé à la bonne personne déjà protégé. |
| #895 | Sans commentaire ; démonstration sur un autre verbe déjà protégée. |
| #904 | Difficulté de compréhension pertinente ; amélioration antérieure vérifiée. |
| #905 | Sans commentaire ; ancienne instruction sur une forme masquée déjà protégée. |
| #918 | Besoin de facilité pertinent ; repères de mode et temps déjà ajoutés et testés. |
| #920 | À traiter : consigne explicite et persistante sur ce qu’il faut saisir. |
| #923 | Commentaire hors sujet ; l’étiquette « Erreur » n’établit aucun bug. |
| #924 | À traiter en premier : point final refusé, défaut reproduit. |
| #947 | Texte inexploitable ; aucune modification justifiée. |
| #967 | Compliment malgré « Pas clair » ; à conserver comme retour positif. |
| #976 | Verbe réel ; améliorer l’accompagnement lexical, examiner le modèle au subjonctif. |
| #978 | Piste de motivation par le jeu, priorité secondaire. |
| #1007 | À traiter en premier : espace devant « ! », défaut reproduit. |
| #1041 | Besoin possible de doser l’aide ; aucune fuite démontrée dans l’aide condensée. |
| #1044 | Doser et expliquer les profils ; réponse révélée conformément au profil après tentative. |
| #1045 | À traiter : distinguer bonne forme verbale et sujet imposé ; pas de libre substitution générale. |
| #1066 | Insatisfaction vague, à surveiller ; pas de bug précis démontré. |
| #1087 | À investiguer en priorité ; déclencheur de l’envoi non reproduit. |
| #1089 | Demande de conversation hors thème ; ne justifie pas d’élargir le coach. |

## Comportements à préserver

Les « Utile » concernent plusieurs profils d’aide et des formes simples ou composées. Ils donnent une raison de conserver la variété des niveaux, les démonstrations, les formes repères et l’accès aux conjugaisons. Ils ne prouvent pas individuellement que chaque règle est parfaite.

Préserver aussi les exigences grammaticales : accents, terminaisons, auxiliaires, accords, apostrophes et pronoms réfléchis. Les nouvelles tolérances doivent porter sur la typographie facultative. Les corrections de novembre sur les personnes des exemples, l’aide allophone, l’identification des temps et le participe passé disposent déjà de cas permanents.

## Vérifications effectuées et suite proposée

- Extraction des 201 blocs et classement des 30 avis autres que « Utile », en tenant compte du texte plutôt que de la seule étiquette.
- Lecture ciblée des contextes, tentatives, chats et aides enregistrées ; vérification des chemins actuels concernés.
- Rejeu de 15 variantes sur les trois situations #924/#1007/#1045. Les défauts de ponctuation et le diagnostic sur le sujet sont toujours présents. Ces replays sont des observations d’audit, pas des attentes de tests validant les défauts.
- Rejeu des aides actuelles pour #920/#976/#1041/#1066.
- `node --import tsx --test tests/feedback-20261128.test.mjs tests/answer.test.mjs tests/pronoun-missing-flow.test.mjs` : **57 tests réussis, aucun échec ni test ignoré**.

Ces tests ciblés ne constituent pas le contrôle complet `npm run test:feedback`. Aucune nouvelle vérification Chrome ou de production n’a été faite pour cette étude.

Ordre conseillé pour une mise en œuvre ultérieure :

1. Corriger ensemble #924/#1007 et leurs diagnostics, sur toutes les situations équivalentes.
2. Rendre les consignes de saisie persistantes (#920) et reformuler le diagnostic du sujet (#1045).
3. Compléter l’audit des exemples au subjonctif et des instructions portant sur une forme masquée.
4. Reproduire #1087 avant de choisir une correction ; vérifier la présentation du lexique pour #976.
5. Examiner ensuite la motivation et la lisibilité du choix des niveaux d’aide.

Toute correction devra ajouter un cas permanent avec le comportement pédagogique attendu et l’absence du diagnostic erroné. Ajouter les fichiers concernés au manifeste de `scripts/lib/feedback-test-gate.mjs`, conserver les anciens cas, puis exécuter `npm run test:feedback` complet, y compris Chrome, langues, profils, clavier et mobile. Les signalements non reproduits doivent rester documentés comme non corrigés.
