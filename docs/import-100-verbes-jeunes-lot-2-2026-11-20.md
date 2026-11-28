# Deuxième lot : 100 verbes pour un public jeune

Préparation du 20 novembre 2026. Identifiant du lot : `youth-verbs-2026-11-20`.

La [liste des 100 verbes](100-verbes-jeunes-lot-2-2026-11-20.md) exclut les 635 entrées du catalogue local, leurs graphies canoniques, les entrées archivées, les 240 emplois pronominaux et les 100 verbes du premier lot encore en attente de déploiement. L’audit de la base confirme que ces 100 verbes sont absents. Cet état décrit la base locale contrôlée ; la production sera à nouveau examinée par l’import avant toute insertion.

## Contenu et choix pédagogiques

- 100 verbes, 100 sens explicites et 9 600 coordonnées de conjugaison, avec les variantes orthographiques attestées.
- 93 constructions : 92 à COD et une à COI, « participer à ».
- 372 exemples : 368 COD et 4 COI, avec genre et nombre explicites ; 356 COD peuvent être antéposés.
- 7 verbes restent sans complément d’objet dans le sens retenu : bondir, clignoter, dialoguer, germer, jardiner, jongler et progresser.

Les définitions et les exemples concernent l’école, les jeux, les arts, la nature, la cuisine, le sport et les outils numériques. La sélection et la relecture des exemples écartent les grossièretés ainsi que les contextes violents, sexuels, humiliants ou illicites. Il s’agit du contenu de ce nouveau lot, sans modification du reste du catalogue. Un filtre lexical permanent complète la relecture pédagogique ; il ne constitue pas une certification externe du contenu. Les niveaux CECRL A2/B1 sont des estimations internes.

Quelques choix précis :

- « Composter » concerne les déchets végétaux, plutôt que la validation d’un billet.
- « Fleurir » signifie décorer avec des fleurs : on conserve « fleurissais » et « fleurissant », sans les formes du sens « prospérer ».
- Associer, assortir et multiplier gardent leur second argument après le verbe : « associer un mot à une image », « multiplier un nombre par deux ». Ces exemples ne sont pas antéposés artificiellement.
- Les objets naturellement pluriels sont conservés pour alterner, dénombrer, différencier, énumérer, espacer, regrouper, relier et trier.
- Les antécédents « l’histoire » et « l’hypothèse » respectent le h muet. La deuxième correction concerne un exemple du premier lot, également encore en attente d’import.

La [relecture complète](../reports/youth-verbs-2026-11-20-review.md) présente chaque définition et chaque exemple avec son genre, son nombre et ses sources.

## Sources et audit

Chaque verbe est rattaché à son article et à son tableau de conjugaison dans la neuvième édition du Dictionnaire de l’Académie française. Les formes simples et les participes sont comparés au lexique Morphalou 3.1 : 4 700 coordonnées comparées pour ce lot. Les temps composés sont également vérifiés par rapport aux auxiliaires et aux tableaux officiels.

Une divergence est documentée pour [fleurir](https://www.dictionnaire-academie.fr/article/A9F0993) : « fleurissais » dans le sens choisi, contre « florissais » dans la référence Morphalou. Le [tableau Larousse](https://www.larousse.fr/conjugaison/francais/fleurir/10567) corrobore le choix. Les variantes orthographiques officielles sont conservées même si Morphalou ne les liste pas toutes.

Les définitions et les exemples ont été rédigés pour le projet. Les dictionnaires étayent les sens et les conjugaisons ; ils ne valident pas ces exemples rédigés. Aucune seconde instance d’IA ni validation humaine indépendante n’est revendiquée.

Le JSON et son audit sont versionnés, avec les condensats des pages sources et le SHA-256 de l’ensemble du lot. Toute modification ultérieure du contenu invalide le sceau et bloque son import jusqu’à une nouvelle préparation contrôlée. L’identifiant du lot respecte la limite de 32 caractères de `verbe_sens.source`.

## Déploiement normal

Le plugin `server/plugins/zzzz-youth-verb-batch-20261120.ts` applique le lot au démarrage de production, après les migrations de schéma et le plugin du premier lot. Il est désactivé en développement. Il utilise la connexion MySQL normale du site ; aucun téléchargement ni secret n’est intégré aux données.

Les deux lots partagent le moteur d’import, avec des identifiants, des marqueurs et des constructions distincts. Le premier lot et l’ancien import FLE sont toujours testés. Le prochain envoi des fichiers par Git, suivi du déploiement et du redémarrage normaux dans Plesk, suffit. Laisser les « Actions de déploiement supplémentaires » vides. Aucun Run script ni commande après déploiement n’est nécessaire. Vérifier uniquement les journaux du démarrage normal.

## Protection des données et retour en arrière

L’audit ne fait aucune écriture. L’import conserve les entrées existantes ; une divergence est signalée et bloque l’étape concernée. Les nouvelles lignes portent le marqueur `import:youth-verbs-2026-11-20`, et les sens, constructions et objets portent la source `youth-verbs-2026-11-20`.

Les insertions MyISAM des verbes et conjugaisons disposent du journal de compensation existant. Les sens et compléments InnoDB sont ajoutés dans une deuxième étape transactionnelle. Si cette étape échoue, ses écritures sont annulées ; les verbes déjà importés restent utilisables et le démarrage suivant reprend les objets. Une relance après succès ne crée aucun doublon. Les données importées puis modifiées sont signalées, jamais écrasées.

Avant le déploiement, retirer le seul nouveau plugin empêche l’activation automatique de ce deuxième lot sans désactiver le premier. Revenir au code précédent après import ne supprime pas les données déjà ajoutées. Si le lot a été utilisé dans des défis ou historiques, prévoir une archive ciblée après sauvegarde et examen des dépendances ; une suppression globale ferait courir un risque aux données des utilisateurs.

## Vérifications effectuées

Les tests permanents contrôlent les 100 entrées, la distinction avec le premier lot, le public déclaré, le filtre lexical, les sens retenus, les variantes, les 9 600 coordonnées avec les vrais formateur, validateur et diagnostic, les 372 exemples et les 356 accords des COD antéposés. Ils sont inclus dans le contrôle obligatoire `npm run test:feedback`.

Le nouveau test MySQL copie les tables dans des tables temporaires propres à sa connexion. Il applique le premier lot sur ces copies, puis le deuxième, vérifie les pannes, la compensation, la reprise, l’idempotence et le refus des modifications divergentes. Il vérifie ensuite que le premier lot est resté intact. Le générateur réel produit 372 plans et 1 302 questions pour le lot jeunesse, y compris les objets avant/après et les passifs admissibles. Toutes les réponses affichées sont validables. Les tables du site restent inchangées.

Commandes locales de vérification, sans import dans les tables du site :

```sh
npm run data:verbs:youth20261120:check
npm run test:feedback
node --env-file=.env --import tsx --test tests/youth-verbs-20261120-database.test.mjs tests/pedagogical-verbs-20261120-database.test.mjs tests/fle-verbs-import-database.test.mjs
npm run typecheck
npm run build
```

Reconstruction locale à partir des pages téléchargées et du lexique Morphalou :

```sh
node --import tsx scripts/prepare-youth-verbs-2026-11-20.mjs --sources=/chemin/vers/sources --morphalou=/chemin/vers/Morphalou3.1_CSV.csv
```

Le dossier de sources contient `academy.json` et les fichiers `academie/<infinitif>-article.html` / `<infinitif>-conjugation.html`. Le préparateur réutilise celui du premier lot ; il ne se connecte pas à la base. En production, seuls le JSON et son audit versionnés sont nécessaires.
