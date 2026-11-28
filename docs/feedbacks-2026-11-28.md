# Améliorations des aides et des animations — 28 novembre 2026

## Corpus et périmètre

Analyse de 73 retours transmis : 57 « Utile », 10 « Pas clair », 4 « Remarque », 2 « Erreur ». Les questions ont été rejouées avec le générateur local. Quatorze situations pédagogiques sont conservées dans `tests/fixtures/feedback-2026-11-28.json`, sans messages personnels ni identifiants de session. Les autres cas permanents restent dans le contrôle obligatoire.

## Changements

- #831, #891, #904 : les exemples condensés respectent la personne demandée. Le passé simple utilise un exemple de la série correspondante lorsque la forme repère permet de la connaître ; les temps composés respectent l’auxiliaire, le sujet et l’accord du modèle. Le modèle est un autre verbe, pour préserver la recherche de la réponse. Son nom correspond désormais à l’exemple, notamment avec « être ».
- #839, #895, #904 : l’aide complète ajoute une démonstration sur un autre verbe à côté de la démarche existante. Les formes repères et les tableaux sont conservés. La réponse demandée reste masquée.
- #855, #905 : une instruction dont la seule forme repère a été masquée indique comment consulter et mémoriser la forme, plutôt que demander d’apprendre « forme à trouver ».
- #887 : le profil allophone reçoit une démarche courte et traduite dès la première ouverture. L’accessibilité du langage ne dépend plus du dévoilement de la réponse. Après une erreur, le panneau existant, la solution et les possibilités audio sont conservés. Les accords avec être, les COD antéposés et les verbes pronominaux restent distincts.
- #918 : les questions de mode **et** temps reçoivent un guide complémentaire qui compare notamment imparfait, futur, conditionnel et temps composés. Le guide littéraire limité au mode reste inchangé.
- #879 : un participe passé seul ne déclenche plus le rappel du pronom. Son aide complète ne passe plus dans la construction avec auxiliaire, même si un ancien questionnaire ou le catalogue des temps porte `isCompound=true`. Le formateur n’émet plus ce drapeau pour un participe passé seul.

## Animations

Le contexte des retours règle déjà les GIFs des bonnes réponses à 100 %, avec une pause d’une question. Il contient seulement quatre animations de réussite actives et validées. Aucun média en attente de validation n’est activé automatiquement.

Les pauses des réussites, erreurs et fins d’exercice sont séparées. Les réactions aux COD/COI utilisent les règles et médias d’erreur si elles n’ont pas d’affectation propre. La réaction de fin est désormais effectivement appelée dans le chat et peut utiliser les animations de réussite si elle n’a pas de média propre. Les réglages explicites de série et la préférence système de réduction des animations restent respectés. La sélection existante fait tourner les médias disponibles avant de les répéter.

La migration `2026-11-28-more-feedback-gifs-v2` règle les animations à 100 % pour les réussites, erreurs et fins : pause nulle pour réussite/fin, une question pour les erreurs. Elle s’exécute une seule fois dans la transaction du plugin existant au démarrage, via la connexion du site. Elle ne réécrit pas les historiques. Aucun lancement manuel de script, variable ou action supplémentaire Plesk n’est nécessaire. Les réglages restent ensuite modifiables dans l’administration.

## Signalements encore ouverts

- **#879, blocage de saisie : non reproduit.** Le vrai composant accepte « fini » à la résolution enregistrée (1316 × 688), à 320 px, dans le thème sombre et par soumission clavier. Ce contrôle protège un parcours qui fonctionne ; il ne prouve pas que le problème rapporté ne s’est jamais produit. Le rappel de pronom et l’aide du participe sont, eux, des problèmes distincts corrigés.
- **#861, « il/elle finis » : non confirmé et non annoncé comme corrigé.** Le contexte joint concerne craindre au passif. #883 confirme « elle finit » et les modèles contrôlés sont corrects. Le test protège cette forme correcte et rejette « elle finis ».
- Les propos hors sujet et les avis vagues ne sont pas convertis en corrections grammaticales. #855 est positif malgré son classement « Pas clair ».

## Contrôles et anciennes attentes

`npm run test:feedback` conserve toutes les suites précédentes et ajoute le corpus du 28 novembre, les migrations de fréquence et le guide littéraire. Son étape Chrome comprend aussi les vrais composants de chat et d’aide : sept langues, quatre profils avant dévoilement, révélation après erreur, saisie/clavier, mobile, sombre et animations de réussite/fin, sans écriture réseau. Les utilitaires Chrome ont été partagés avec l’ancien test, dont les assertions restent conservées.

Deux types de contrôles de structure, dans les tests de pronom, de reprise et de mode apprentissage, ont été adaptés sans affaiblir leurs exigences pédagogiques :

- Le rappel d’impératif est désormais testé dans la fonction appelée par le chat, avec son texte exact, plus l’absence de rappel pour le participe. La condition a été déplacée hors du composant pour couvrir tous les modes non personnels.
- La désactivation de l’audit de conjugaison pour les aides d’identification et allophones inclut la nouvelle présentation allophone simplifiée. L’attente exige toujours explicitement les deux exclusions précédentes, et la troisième. Une aide d’identification ne doit pas être remplacée par une correction de conjugaison.

Publication uniquement après réussite complète du contrôle, sans test ignoré, puis typecheck et compilation. Le travail local ne constitue pas un déploiement. Le déploiement reste fondé sur les fichiers versionnés et le fonctionnement normal de Plesk, sans action supplémentaire.

Validation locale finale : `npm run test:feedback` réussit avec 626 tests de non-régression et deux suites Chrome (308 rendus des commentaires et 28 rendus des aides, plus les parcours interactifs), aucun test ignoré. Les 43 tests complémentaires de questions mixtes, de langues, d’audio et d’identification passent également. `npm run typecheck`, `npm run build` et `git diff --check` réussissent. La saisie a aussi été vérifiée par un clic réel dans le champ avant la frappe et la soumission clavier. La relecture visuelle de l’aide allophone après sa transition ne relève pas d’erreur de rendu.
