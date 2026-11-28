# Import des 100 verbes — prêt pour le prochain déploiement

Le lot `pedagogical-verbs-2026-11-20` reprend exactement la liste de `100-verbes-a-ajouter-2026-11-20.md`. Il est préparé dans les fichiers versionnés. Il n'a pas été appliqué aux tables du site pendant cette intervention.

## Contenu

- 100 verbes de base et leurs participes présent et passé.
- 9 600 coordonnées de conjugaison finie, avec les variantes officielles admises : 96 par verbe. Les autres formes que le moteur construit à partir des participes et des auxiliaires conservent son fonctionnement habituel.
- 101 sens : un sens principal par verbe, plus le sens transitif distinct de ressortir.
- 88 constructions avec objets et 352 exemples : 324 COD et 28 COI.
- 12 verbes sans objet dans l'emploi pédagogique retenu ; aucun faux COD ou faux COI n'est créé pour les compléter.
- Genre et nombre explicites, antépositions sûres, prépositions et contractions. Attribuer, confier et destiner conservent leurs deux arguments après le verbe.

Le rapport [de relecture des 100 entrées](../reports/pedagogical-verbs-2026-11-20-review.md) contient toutes les définitions, les 352 compléments, leurs informations grammaticales et les liens vers les sources. Les exemples et les niveaux CECRL ont été rédigés pour ce projet ; les niveaux sont estimatifs. Aucun emploi pronominal supplémentaire n'est activé automatiquement.

## Sources et choix pédagogiques

Les tableaux de l'Académie française ont été comparés à Morphalou 3.1 : 4 700 contrôles sur les formes simples et les participes. Quatre divergences concernent des homonymes dans Morphalou. Elles sont documentées et corroborées par Larousse :

- [repartir, déplacement](https://www.dictionnaire-academie.fr/article/A9R1824) : repars, repartais, reparte et auxiliaire être, sans confusion avec le sens de répliquer ni avec répartir ; [tableau Larousse](https://www.larousse.fr/conjugaison/francais/repartir/10111) ;
- [ressortir, troisième groupe](https://www.dictionnaire-academie.fr/article/A9R2130) : ressors, avec être pour le déplacement et avoir pour la sortie d'un objet ; les COD sont rattachés au deuxième sens, séparé en base. Le sens juridique du deuxième groupe n'est pas importé ; [tableau Larousse](https://www.larousse.fr/conjugaison/francais/ressortir/8045).

Accoucher et empirer sont exercés dans le modèle courant d'action avec avoir. Les variantes officielles d'état avec être sont documentées dans l'audit, sans être mélangées à ce modèle. Pour bénir, les exemples évitent les emplois adjectivaux particuliers de bénit/bénite.

Les données et les condensats des pages consultées sont conservés dans le JSON du lot. Le fichier d'audit contient le condensat SHA-256 du lot entier, les variantes attestées et les décisions sur les auxiliaires. Un changement d'une conjugaison ou d'un complément invalide le sceau et bloque l'import tant que le lot n'est pas régénéré et contrôlé.

## Déploiement

Le plugin `server/plugins/zzz-pedagogical-verb-batch-20261120.ts` utilise la connexion MySQL normale du site, après les plugins de schéma existants. Il ne télécharge rien et ne contient aucun identifiant de connexion. Il est désactivé pendant le développement pour éviter qu'un rechargement local applique le lot avant la publication.

Le prochain déploiement et redémarrage normaux de l'application en production appliqueront le lot. Laisser les Actions de déploiement supplémentaires de Plesk vides. Aucun Run script, commande SQL ou script après déploiement n'est nécessaire. Vérifier ensuite uniquement les journaux du démarrage normal.

## Sécurité et reprise

L'ancien import FLE et le nouveau partagent le moteur d'import audité, sans changer l'identifiant, le sceau ni le comportement de l'ancien lot. Ses tests unitaires et son test MySQL isolé sont rejoués.

Les tables verbes et verbesconjugues peuvent être MyISAM. Le journal InnoDB `fle_verb_import_journal` conserve donc l'état de départ avant leurs insertions. Les nouvelles lignes portent `import:pedagogical-verbs-2026-11-20`. Une erreur est compensée sur les seules lignes nouvelles du lot, et un arrêt brutal peut être repris au démarrage suivant.

Les sens, constructions et compléments utilisent InnoDB. L'import procède en deux étapes : verbes/conjugaisons, puis objets. Si la seconde échoue, les verbes déjà ajoutés restent utilisables ; la transaction des objets est annulée et le démarrage suivant reprend cette étape sans dupliquer les verbes. Cette organisation n'est pas présentée comme une transaction globale sur MyISAM et InnoDB.

Les entrées existantes ne sont pas écrasées. Une divergence de formes, de sens ou de grammaire des compléments est signalée et bloque l'étape concernée. Une relance complète après succès n'ajoute rien. Les sens existants d'autres sources sont conservés ; les objets du lot sont liés à son propre sens explicite.

Un retour au code précédent ne supprime pas les données déjà importées. Après utilisation du site, un retrait du lot doit tenir compte des défis et historiques qui le référencent : privilégier une archive ciblée après sauvegarde et examen des dépendances, plutôt qu'une suppression ou une restauration globale de la base.

## Vérifications

Les tests permanents contrôlent les 100 entrées, les variantes, les homonymes, les 9 600 coordonnées avec le formateur et le validateur du site, les 352 objets et leurs accords antéposés. Ils figurent dans le contrôle obligatoire `npm run test:feedback`.

Le test MySQL isolé copie les tables dans des tables temporaires ; il ne modifie aucune table du site. Il vérifie l'audit sans écriture, une panne MyISAM compensée, une panne de compléments annulée, la reprise, l'idempotence, le refus d'un objet altéré et la génération réelle des questions. Les auto-jointures de lecture utilisent des copies temporaires identiques pour respecter les contraintes MySQL sur les tables temporaires.

Résultat : 351 plans et 1 248 questions générées sur les 100 nouveaux verbes, avec les objets avant/après et les passifs admissibles. Toutes les corrections affichées sont validées. L'ancien import FLE reste également vérifié sur copies temporaires.

Commandes locales de contrôle (sans import dans les tables du site) :

```sh
npm run data:verbs:20261120:check
npm run test:feedback
node --env-file=.env --import tsx --test tests/pedagogical-verbs-20261120-database.test.mjs tests/fle-verbs-import-database.test.mjs
npm run typecheck
npm run build
```

Reconstruction locale à partir des pages officielles téléchargées et du fichier Morphalou :

```sh
node --import tsx scripts/prepare-pedagogical-verbs-2026-11-20.mjs --sources=/chemin/vers/sources --morphalou=/chemin/vers/Morphalou3.1_CSV.csv
```

Le dossier de sources doit contenir `academy.json` et `academie/<infinitif>-article.html` / `<infinitif>-conjugation.html`. La préparation ne se connecte pas à MySQL. L'import en production utilise uniquement le lot généré et son sceau versionnés.
