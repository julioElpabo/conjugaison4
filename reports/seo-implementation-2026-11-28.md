# Mise en œuvre SEO du 28 novembre 2026

Périmètre autorisé : propositions 1 et 2 de l’[audit](seo-search-console-2026-11-28.md). Les propositions de maillage, de nouveaux parcours, de promotion et de mesure restent à l’état de propositions.

## Textes publics et langues

Les 22 leçons par mode et temps et les 12 pages d’entrée d’exercices disposent de leurs explications et consignes en français, allemand, anglais, italien, espagnol et néerlandais, pour les deux variantes belges et néerlandaises du site. Les noms des temps français, phrases d’exemple, pronoms, auxiliaires et formes verbales restent les objets étudiés en français. Les phrases d’exemple portent aussi `lang="fr"` dans les pages rédigées dans une autre langue.

Les usages, contextes et justifications des leçons sont traduits dans `shared/i18n/public-learning/`. Les introductions et notes des tableaux, les libellés des groupes, les constructions décrites en mots, les boutons et les liens d’exercices sont également traduits. Les données structurées décrivent la langue réelle de la ressource et distinguent ce champ du sujet enseigné, la conjugaison française.

Les catalogues français d’origine ne sont pas modifiés. Les aides et validations dans les exercices conservent leurs données et leur contrat. Les liens de lancement continuent à passer le mode et le temps en français au générateur ; leur traduction visible ne modifie pas ces paramètres. Le contenu et les métadonnées se mettent à jour lors d’un changement de langue sur une même page.

## Titres et descriptions

- Accueil français : **TATITOTU — Exercices de conjugaison gratuits**.
- Page d’exercices : **Exercices de conjugaison personnalisés — TATITOTU**.
- Leçons : suffixe bref « emplois et exercices » et équivalent dans la langue choisie.
- Les descriptions présentent les fonctions existantes : choix des verbes et temps, aides et corrections, gratuité et absence de publicité.
- La règle globale ajoute seulement la marque aux titres qui ne la comportent pas déjà ; elle évite l’ancien suffixe répétitif « Défis de conjugaison ».

Les adresses, redirections, canoniques et destinations `hreflang` sont conservées. Le long texte SEO désactivé sur l’accueil reste désactivé. Les titres principaux des deux modèles de pages suivent désormais la couleur du thème afin de rester lisibles en mode sombre.

Les attentes de `tests/seo-url-migration.test.mjs` sur les anciens titres et descriptions ont été remplacées par des attentes précises sur les nouvelles formulations autorisées. Les garanties de gratuité, d’aides, de personnalisation, de multilinguisme et d’absence de publicité sont maintenues ; les contrôles des URL et redirections ne sont pas affaiblis.

## Vérification

- Couverture des 22 leçons et 12 parcours dans les sept locales ; conservation des exemples français et absence des anciennes explications françaises dans les versions traduites.
- 252 rendus SSR des vrais modèles Vue avec Unhead : titres, descriptions, langue structurée, canoniques et huit liens alternatifs, dont `x-default`.
- Chrome : changement de langue sans remontage, paramètres de lancement, écran de 320 px, thème sombre et navigation au clavier. L’assistant d’exercice est remplacé par une fixture dans ce test ciblé ; les contrôles existants des exercices sont conservés dans le contrôle complet.
- Tests permanents ajoutés au contrôle de `scripts/lib/feedback-test-gate.mjs`.
- Validation locale : `npm run test:feedback` réussit avec 631 tests de non-régression et trois suites Chrome, sans échec ni test ignoré. Les sept tests de migration SEO, `npm run typecheck` et `npm run build` réussissent également.

Travail local ; aucune publication ni modification des réglages Search Console.
