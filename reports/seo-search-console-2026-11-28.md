# Audit SEO de Tatitotu — 28 novembre 2026

Analyse des données Search Console réellement accessibles, des inspections Google et du code local. Les améliorations ci-dessous sont des propositions : aucune modification du référencement du site n’a été appliquée pendant cet audit.

Suite de l’audit : les propositions 1 et 2 ont ensuite été mises en œuvre localement à la demande du propriétaire ; voir le [compte rendu de mise en œuvre](seo-implementation-2026-11-28.md). La publication reste à effectuer.

## Conclusion

Tatitotu progresse et les principales pages inspectées sont indexées. Il n’y a pas de raison démontrée de refondre les URL ou de changer de domaine. Le meilleur chantier est d’attirer davantage de personnes qui cherchent un exercice ou un outil de conjugaison sans connaître encore Tatitotu, puis de les conduire rapidement vers un entraînement utile.

Trois actions se détachent : terminer les traductions des pages publiques d’exercices et de leçons ; différencier les promesses des pages existantes et raccourcir les titres répétitifs ; rendre les parcours par temps et FLE plus faciles à découvrir par des liens contextuels.

## Périmètre et précautions

- Propriété : `sc-domain:conjugaison.tatitotu.ch`, accès OAuth en lecture seule. Configuration locale : [SEO/README.md](../SEO/README.md).
- Recherche Google de type `web`, données finalisées. Dates inclusives selon le calendrier Search Console, en heure du Pacifique.
- Comparaison : **29 octobre–25 novembre 2026** contre **1er–28 octobre 2026**, soit deux périodes de 28 jours avec la même répartition des jours de semaine. Les vacances scolaires et la saisonnalité peuvent néanmoins contribuer aux écarts ; la hausse ne prouve pas l’effet d’une modification du site.
- Contrôle complémentaire sur 90 jours et fenêtre de 180 jours. Dans cette dernière, la première ligne quotidienne retournée est le 6 août 2026 : absence de lignes antérieures ne signifie pas absence certaine de visiteurs. Pas de comparaison annuelle fiable disponible dans cet export.
- Extractions séparées des totaux, dates, pages, requêtes, appareils et pays ; croisement requête/page et 12 inspections d’URL. Les extractions par dimension restent soumises aux limites et omissions de Google, même avec pagination.
- Les lignes de requêtes exposées couvrent 22 016 clics sur 24 378, soit 90,31 % du total. Les recherches anonymisées ou omises empêchent une répartition exhaustive entre marque et recherches génériques. Aucun classement automatique approximatif n’est présenté comme une mesure exacte du hors-marque.
- Les clics et impressions agrégés par URL ne s’additionnent pas nécessairement au total de la propriété : 25 026 clics dans les lignes par page contre 24 378 dans le total. Ne pas mélanger ces dénominateurs, ni sommer des positions moyennes. [Règles d’agrégation Google](https://support.google.com/webmasters/answer/17011364?hl=en).
- Les tentatives de lecture HTTP directe depuis cet environnement ont échoué. Un extrait de l’accueil a été accessible via l’outil web, sans valoir contrôle intégral du HTML actuel. Les constats de code local et les états d’indexation Google sont donc identifiés séparément ; aucune indisponibilité générale du site n’est déduite de ces échecs.
- Pas d’audit Lighthouse, de mesures Core Web Vitals ni d’analyse GA4 des conversions dans ce rapport. Les clics Search Console ne sont ni des utilisateurs uniques ni des exercices commencés.

Les exports détaillés restent privés et exclus de Git : `SEO/reports/audit-search-console-2026-11-28.json` et `SEO/reports/search-console-diagnostics-2026-11-28.json`.

## Résultats observés

| Indicateur, total de propriété | 1er–28 octobre | 29 octobre–25 novembre | Évolution |
| --- | ---: | ---: | ---: |
| Clics Google | 16 044 | 24 378 | +51,94 % |
| Impressions | 39 912 | 53 057 | +32,93 % |
| Taux de clics | 40,20 % | 45,95 % | +5,75 points |
| Position moyenne | 5,92 | 5,29 | amélioration de 0,62 |

Sur les 90 jours du 28 août au 25 novembre : **77 042 clics**, 177 958 impressions, position moyenne 5,62. Ces moyennes mélangent des recherches de marque et des recherches beaucoup plus concurrentielles ; elles ne décrivent pas une position identique sur chaque mot-clé.

### Une notoriété forte, une découverte encore concentrée

La seule requête exacte **« tatitotu »** apporte **16 750 clics**, soit **68,71 % du total de la propriété**. Les variantes du nom ajoutent d’autres clics : 68,71 % constitue un minimum démontré pour la part liée à la marque, pas une estimation exhaustive.

L’accueil français `/fr/` reçoit 21 417 clics dans l’extraction par URL. Les pages secondaires participent à la visibilité, mais l’entrée principale reste très concentrée. Cela est compatible avec un outil connu et réutilisé en classe ; ce n’est pas un problème à corriger en supprimant ou en redirigeant l’accueil.

Quelques recherches explicitement génériques, sans regroupement de variantes :

| Requête exacte | Impressions | Clics | Position moyenne |
| --- | ---: | ---: | ---: |
| conjugaison | 3 152 | 53 | 6,70 |
| générateur de conjugaison | 338 | 11 | 5,61 |
| générateur conjugaison | 251 | 4 | 5,37 |
| exercice conjugaison | 124 | 32 | 4,23 |
| exercice de conjugaison | 116 | 17 | 10,10 |
| exercices conjugaison | 96 | 31 | 5,77 |
| exercices de conjugaison | 78 | 4 | 8,15 |

Ces volumes sont ceux des impressions de Tatitotu, **pas le volume total de recherche du marché**. Les deux premières familles proches du produit — exercices et génération d’exercices personnalisés — sont plus pertinentes comme chantier initial que la seule requête très large « conjugaison ».

« Défi de conjugaison » fonctionne déjà bien : 252 clics pour 326 impressions, position 1,34. Cette expression peut aussi servir à retrouver le site ; elle ne doit pas être automatiquement considérée comme une acquisition entièrement nouvelle.

### Les faibles CTR des pages secondaires doivent être interprétés

`/fr/apprendre` totalise 24 307 impressions et 198 clics. **18 820 de ces impressions concernent déjà la seule requête « tatitotu »**. De même, `/fr/exercices/present-indicatif` compte 12 542 impressions sur « tatitotu », pour 14 442 impressions toutes requêtes confondues.

Les résultats sont compatibles avec des liens secondaires affichés avec le résultat principal de marque. L’API ne permet pas de prouver ici leur présentation exacte. Leur faible CTR ne prouve donc ni un mauvais titre, ni une mauvaise page, ni un problème pédagogique. Il faut comparer une même requête et une même page avant d’envisager un changement. [Comptage des résultats Google](https://support.google.com/webmasters/answer/7042828?hl=en), [fonctionnement des liens secondaires](https://developers.google.com/search/docs/appearance/sitelinks).

### Une audience d’abord suisse et sur ordinateur

| Pays, 28 jours récents | Clics | Impressions | Position moyenne |
| --- | ---: | ---: | ---: |
| Suisse | 21 830 | 40 656 | 3,15 |
| France | 1 248 | 5 067 | 14,76 |
| Belgique | 549 | 1 604 | 6,75 |
| Canada | 172 | 1 010 | 10,02 |

La Suisse représente 89,55 % des clics par pays. L’ordinateur représente 75,54 % des clics, le mobile 20,89 % et la tablette 3,57 %. Les écarts de position et de CTR entre appareils peuvent venir des requêtes et des pays : ils ne suffisent pas à diagnostiquer une mauvaise interface mobile.

Sur la fenêtre de 180 jours, les faibles volumes d’Afrique et d’outre-mer restent visibles : Maroc 80 clics/1 376 impressions ; Algérie 25/673 ; Tunisie 19/853 ; RDC 16/773 ; Côte d’Ivoire 9/249 ; Sénégal 8/612 ; Cameroun 1/160 ; La Réunion 41/194 ; Guadeloupe 17/65 ; Martinique 15/60 ; Guyane 0/17. Il existe des apparitions dans Google, mais pas assez de données pour isoler une cause unique.

Le `.ch` est un signal géographique possible selon Google. Les habitudes de recherche, les liens entrants, la notoriété, les programmes et l’adéquation du contenu restent d’autres explications possibles. La part suisse ne démontre pas à elle seule que le domaine empêche le référencement ailleurs. [Documentation Google sur les sites internationaux](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites).

## Contrôles techniques : ce qui est confirmé

### Inspections Google du 28 novembre

Les **dix URL finales inspectées** sont déclarées « Envoyée et indexée », avec une URL canonique choisie par Google identique à celle déclarée :

- `/fr/`, `/en/` ;
- `/fr/exercices-de-conjugaison`, `/fr/conjugaison-fle`, `/fr/defis`, `/fr/apprendre` ;
- `/fr/indicatif/present`, `/fr/exercices/present-indicatif` ;
- `/de/exercices/futur-simple` ;
- `/fr/defis/exercice-de-conjugaison-les-verbes-du-premier-groupe`.

Les deux autres URL sont correctement reconnues comme des redirections : `/` vers `/fr/` et `/accueil` vers `/fr/exercices-de-conjugaison`. Les explorations de cet échantillon vont du 16 au 28 novembre et Google indique une récupération réussie sur mobile.

Cela ne constitue pas un audit de toutes les URL. L’inspection décrit la version connue de Google, pas un test de récupération HTTP en direct.

Le sitemap déclaré a été téléchargé par Google le 18 novembre ; son entrée ne signale ni erreur ni avertissement et mentionne 539 URL soumises. **Le champ historique `indexed: 0` n’est pas exploitable : Google le documente comme obsolète. Il ne signifie pas que zéro page est indexée.** [Référence de l’API Sitemaps](https://developers.google.com/webmaster-tools/v1/sitemaps).

### Code local

Les bases sont présentes : URL canonique et variantes linguistiques dans `app/app.vue`, `x-default`, sitemap multilingue, exclusion de l’indexation des pages privées, redirections d’anciennes URL et métadonnées sur les pages publiques. Aucun blocage général d’indexation n’est démontré par cet audit.

Deux faiblesses concrètes apparaissent néanmoins :

1. **Traductions incomplètes.** `app/pages/exercices/[parcours].vue` utilise les contenus français de `shared/data/tense-exercise-pages.ts` et des boutons français sous toutes les langues. Dans `app/pages/exercices-de-conjugaison.vue`, le titre de section « Exercices par temps » et les libellés associés restent français. Les leçons `app/pages/modes/[mode]/[temps].vue` traduisent une partie de l’interface mais gardent des explications, des en-têtes et le suffixe de titre « emplois, exemples et exercices » en français. Garder les exemples de conjugaison en français est normal ; laisser les consignes et explications françaises partout ne constitue pas une traduction complète.
2. **Titre d’accueil répétitif.** `app/pages/index.vue` fournit « TATITOTU · Exercices de conjugaison française gratuits et sans publicité » et hérite du suffixe global « · Défis de conjugaison ». Cela allonge le titre sans préciser davantage l’intention. Les versions étrangères doivent également utiliser des titres entièrement adaptés à leur langue.

Google recommande des titres descriptifs et concis, et détermine la langue à partir du contenu visible. Les attributs linguistiques ne remplacent pas la traduction du contenu principal. [Titres des résultats](https://developers.google.com/search/docs/appearance/title-link), [langues et régions](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites).

## Propositions, par ordre de priorité

| Priorité | Modification proposée | Bénéfice attendu et vérification |
| --- | --- | --- |
| 1 | Traduire les titres, descriptions, consignes, explications et liens des pages d’exercices et de leçons dans les langues proposées. Conserver les formes verbales françaises. Faire correspondre les variantes `hreflang` et les données structurées à la langue réelle du contenu. | Expérience cohérente pour les apprenants allophones. Vérifier les rendus publics et les métadonnées dans chaque langue ; suivre ensuite les couples requête/page par langue. Gain de classement non garanti. |
| 1 | Raccourcir le titre d’accueil et différencier sa promesse de celle de la page d’exercices. Proposition d’accueil : « TATITOTU — Exercices de conjugaison gratuits ». Proposition pour la page d’exercices : « Exercices de conjugaison personnalisés — TATITOTU ». Adapter la description aux fonctions réellement offertes. | Clarifier ce que le visiteur peut faire et éviter les répétitions. Préserver les adresses et les accès existants ; comparer les requêtes ciblées après réexploration. |
| 1 | Mettre en avant la personnalisation déjà disponible dans un texte bref et visible : choix des verbes et temps, aides, entraînement ou préparation d’un défi. Proposition : « Choisis tes verbes et tes temps pour créer un exercice gratuit, avec des aides et des corrections. » | Répondre aux recherches d’exercices et de générateur sans créer une page supplémentaire presque identique. Le long bloc SEO désactivé dans l’accueil ne serait pas réactivé automatiquement ; préserver la lisibilité et l’accès rapide à l’exercice. |
| 2 | Ajouter quelques liens contextuels utiles vers les exercices par temps, leurs leçons correspondantes et la page FLE. Le lien FLE existe déjà dans la bibliothèque des défis ; faciliter aussi sa découverte depuis les pages d’entrée pertinentes. | Donner un chemin court aux visiteurs et aider Google à comprendre la structure. Libellés précis, par exemple « Exercices au présent » et « Conjugaison pour apprendre le français ». Vérifier les liens rendus en HTML et leurs destinations. |
| 2 | Renforcer d’abord quelques parcours existants : présent, imparfait, passé composé et FLE, selon leurs contenus actuels. Expliquer ce qu’on travaille et proposer un démarrage préconfiguré ; éviter les textes interchangeables. | Développer des entrées utiles en dehors de la marque. Mesurer impressions et clics sur les requêtes ciblées, puis l’usage réel dans Analytics quand il sera disponible. |
| 2 | Favoriser la découverte hors de Suisse par quelques présentations et liens depuis des ressources pédagogiques francophones pertinentes, avec l’accord du propriétaire. Utiliser des mots compréhensibles hors des nomenclatures suisses ; expliquer les niveaux internes comme CIF. | Travailler la notoriété et la compréhension de l’offre. Ne pas déclarer une équivalence CECRL ou un alignement à un programme scolaire sans validation pédagogique. Aucun contact externe n’a été envoyé. |
| 3 | Compléter la mesure avec un parcours de sessions organiques : arrivée sur une page → exercice commencé → exercice terminé, dans une même population et période. | Évaluer l’utilité des visites. Ne pas diviser des compteurs d’événements sans lien de session, ni mélanger clics Search Console et événements internes pour fabriquer un taux de conversion. |

Ces propositions de liens suivent les recommandations de [maillage interne de Google](https://developers.google.com/search/docs/crawling-indexing/links-crawlable). Le choix de renforcer le contenu existant plutôt que multiplier les pages découle des données de ce site, pas d’une promesse de résultat automatique.

## Ce qui ne se justifie pas actuellement

- Changer de domaine ou supprimer le `.ch` sur la seule base de la répartition géographique.
- Rediriger l’accueil performant vers une nouvelle page ou changer les URL pour y ajouter des mots-clés.
- Désindexer des pages utiles parce que leur CTR global est faible.
- Créer automatiquement des pages presque identiques par pays ou des équivalences scolaires non vérifiées.
- Attribuer la faible présence en Afrique au poids du site, à l’absence d’exercices pertinents ou à une erreur Analytics sans mesure dédiée.
- Promettre un résultat enrichi particulier uniquement parce que des données structurées pédagogiques sont présentes.

## Suivi après une éventuelle mise en œuvre

Conserver cet export comme référence ; noter la date de publication et les pages modifiées. Contrôler les métadonnées, les liens, le mobile et les variantes linguistiques, puis inspecter un échantillon dans Google. Comparer des fenêtres complètes de 28 jours après réexploration, en tenant compte du calendrier scolaire ; prolonger à 90 jours pour les petits volumes. Ne pas attendre une hausse immédiate garantie.

Suivre séparément : recherches de marque explicitement identifiées ; expressions d’exercices et de génération ; pages et langues ; Suisse/France/autres pays ; ordinateur/mobile ; parcours d’usage GA4 si accessible. Conserver les mêmes règles de classement et dénominateurs entre deux mesures.

## Validation de l’accès local

La connexion au Trousseau, l’autorisation sur la propriété Tatitotu, les extractions de performances et les inspections Google ont été testées depuis ce projet. Les cinq tests hors ligne de `SEO/test-search-console.py` contrôlent notamment le retour OAuth, les propriétés autorisées, les destinations réseau et le droit de lecture seule. Ils passent, ainsi que les sept tests existants de `tests/seo-url-migration.test.mjs`, exécutés avec le chargeur `tsx` du projet. Les secrets et exports bruts sont ignorés par Git. Aucun réglage Google ni déploiement du site n’a été effectué.
