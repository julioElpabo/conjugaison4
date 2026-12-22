# Statistiques préparées et tâche planifiée Plesk

La consultation de plus de sept jours utilise des événements regroupés par journée,
par session, par événement, par population et par dimensions affichées. Les identités
sont conservées pour les sessions uniques et les répétitions : les nombres de sessions
quotidiens ne sont jamais simplement additionnés. Les pages vues, les comptes et les
anciennes statistiques continuent à être lus dans leurs tables habituelles indexées.

Les périodes courtes et la journée en cours restent lues directement. GA4 reste une
source séparée. La collecte et les événements bruts ne sont ni effacés ni modifiés.

## Mise en place

1. Publier normalement avec `deploy-conjugaison`. Les étapes **Install dependencies**
   et **Run the build script** de Node.js Toolkit restent décochées sur Plesk.
   Les **Actions de déploiement supplémentaires** restent vides.
2. Effectuer uniquement le redémarrage normal de l'application Node.js.
   Le plugin `zz-analytics-rollups-migration.ts` crée deux tables avec
   `CREATE TABLE IF NOT EXISTS` et le fichier privé du lanceur.
   Aucune migration à lancer depuis Run Script ou phpMyAdmin.
3. Dans Plesk, sélectionner l'abonnement **tatitotu.ch**, puis
   **Websites & Domains → Scheduled Tasks → Add Task**. La tâche doit utiliser
   l'utilisateur système **tatitotu-ch**. Si le sélecteur ne montre qu'une installation
   WordPress sans `conjugaison-production`, vérifier l'abonnement et l'utilisateur
   de la tâche : le planificateur n'est pas réservé à WordPress.
4. Choisir **Run a PHP script**, PHP **8.3 ou plus récent**, avec l'extension cURL.
   Script relatif à la racine de l'abonnement :
   `conjugaison-production/scripts/run-analytics-cron.php`.
   Utiliser l'icône dossier pour sélectionner le fichier réellement présent dans
   `conjugaison-production/scripts`, au lieu de supposer un répertoire de départ.
   Dans **with arguments**, saisir `--daily`.
5. Choisir **Daily**, à **03:00** (fuseau Europe/Zurich).
   Activer les notifications **Errors only**, tester avec **Run Now**, puis enregistrer.
6. Ouvrir `/admin/charts`, sélectionner la période souhaitée et développer
   **Préparation des statistiques**. Les journées demandées sont ajoutées à la file.
   Le panneau actualise son suivi toutes les trente secondes pendant la préparation.
   Quand la période est prête, cliquer sur **Actualiser** pour charger ses résultats.

Le calcul est limité à quatre lots de 2 000 événements par passage, avec un budget
souple de huit secondes vérifié entre les lots. Ce budget n'interrompt pas une requête
SQL déjà commencée. Avec `--daily`, le lanceur PHP enchaîne ces appels courts
pendant cinq minutes au maximum (et au plus mille appels). Il s'arrête plus tôt
quand la file est vide, si un autre travailleur est occupé ou dès la première erreur.
Les journées déjà commencées sont prioritaires pour éviter de les abandonner au
profit de nouvelles journées chaque nuit. Sans argument, l'ancien fonctionnement
en un seul appel court reste disponible pour une planification chaque minute. Une journée
n'est publiée qu'après son traitement complet. Le rattrapage initial peut demander
plusieurs passages. Les journées antérieures au premier événement ou postérieures
au dernier sont reconnues vides grâce à l'index temporel et prêtes immédiatement ;
une période incomplète est explicitement signalée comme en
préparation, sans publier de totaux partiels ou nuls. Le Cron prépare aussi la journée
de la veille à chaque passage, même si personne n'ouvre l'administration. Avec
la fréquence quotidienne, une période incluant la veille peut donc rester en attente
jusqu'au passage nocturne. Si les cinq minutes ne suffisent pas au rattrapage initial,
la suite reprend à la prochaine exécution ou avec **Run Now**.

## Authentification et données

Le lanceur PHP ne se connecte pas à MySQL. Il transmet un secret dédié dans l'en-tête
`Authorization` à `/api/tasks/analytics`, qui utilise la connexion MySQL de l'application.
Il ne dépend donc pas des variables Node.js dans l'environnement des tâches Plesk.
L'URL ne contient aucun secret. Le lanceur refuse toute exécution HTTP directe et
ne suit aucune redirection lors de l'appel au site.

Le fichier `.private/analytics-cron.json`, créé atomiquement au démarrage avec des
permissions `0600`, est hors de `.output/public` et exclu de Git. Ne pas le publier,
l'afficher ou le placer dans le dossier public. La sauvegarde privée de l'application
peut le conserver. Le script et ce fichier doivent appartenir à l'utilisateur système
normal du site. Aucune nouvelle variable ni aucun mot de passe n'est à saisir.

Un verrou MariaDB empêche deux préparations simultanées. Chaque lot enregistre les
résultats et son curseur dans la même transaction : après un échec, le passage suivant
reprend sans doublon. Les événements sont parcourus dans l'ordre numérique des
identifiants à timestamp égal, y compris à minuit. Les journées terminées sont
considérées stables ; une modification/import manuel d'événements historiques doit
être accompagné d'une invalidation/reconstruction de ces journées. Une évolution du
format de regroupement devra fournir une migration de version.

## Contrôle et diagnostic

- `npm run test:feedback` comprend les nouveaux tests unitaires, le lanceur PHP sur un
  serveur HTTP local temporaire, et le panneau réel dans Chrome (clavier, 320 px, sombre,
  erreurs et réponses tardives). PHP avec cURL doit être disponible sur la machine de
  préparation, en plus de Chrome.
- `node --env-file=.env --import tsx --test tests/analytics-rollups-database.test.mjs`
  utilise uniquement des tables temporaires sur une connexion locale. Il compare
  données brutes et préparées sur 30/90/365 jours, teste une panne transactionnelle,
  les frontières de jour, les collations et les reprises. Aucune donnée du site n'est
  modifiée par ce test. La connexion locale MAMP doit être disponible.
- `npm run typecheck`, `npm run build`, `php -l scripts/run-analytics-cron.php`.

Dans Plesk, **Run Now** doit renvoyer un JSON avec `ok`, `busy`, `batches`, `events`
et `completedDays`. En mode quotidien, `passes` compte les appels courts enchaînés
et `moreWork: true` indique que le budget est atteint avant de constater une file vide.
`busy: true` signifie qu'un autre passage travaille déjà.
Une erreur HTTP produit un échec du lanceur et une notification, sans afficher le
secret. Le détail du lot est enregistré dans les journaux Node.js sous
`[analytics-cron]`. Un changement d'adresse publique doit aussi mettre à jour l'URL
non secrète du fichier privé : le démarrage signale toute incohérence.

La création des tables et l'écriture du fichier privé nécessitent les droits habituels
de l'utilisateur du site. Si le panneau annonce que le lanceur est indisponible,
effectuer le redémarrage normal et inspecter le message `[analytics]` des journaux.

Aucun Cron distant n'est créé automatiquement par Git ; cette tâche Plesk est un
réglage initial à conserver entre les déploiements.

## Validation locale du 22 décembre 2026

- Contrôle obligatoire : 646 tests de non-régression et 5 parcours Chrome réussis,
  aucun test ignoré. Captures mobile clair/sombre relues avec les vrais styles du layout.
- Test MariaDB isolé réussi, y compris jointure par session, reprise au milieu de
  plus de 2 000 événements ayant le même timestamp, panne simulée et période d'un an.
- Vingt anciens cas d'analytics restent réussis, sans modification de leurs attentes.
- Lanceur PHP exécuté contre un serveur HTTP local : succès, erreur HTTP, en-tête
  d'authentification et absence de secret dans la sortie vérifiés.
- TypeScript, compilation Nuxt, syntaxe PHP et `git diff --check` réussis.

La durée réelle des requêtes distantes et l'exécution du Cron chez l'hébergeur
restent à vérifier après publication et configuration de la tâche. Aucun commit,
envoi Git ou changement Plesk n'a été effectué pendant cette implémentation.
