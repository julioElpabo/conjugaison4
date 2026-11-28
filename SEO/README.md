# Search Console de Tatitotu sur ce Mac

Accès local en lecture seule à `sc-domain:conjugaison.tatitotu.ch`, indépendant de Nuxt et de Plesk. La connexion Google existante a été vérifiée le 28 novembre 2026 : les performances sont accessibles.

Analyse de référence : [audit SEO du 28 novembre 2026](../reports/seo-search-console-2026-11-28.md), avec les propositions d’amélioration et les limites des données.

Le client OAuth est conservé ici dans un fichier `client_secret*.json`, privé (600) et exclu de Git. Le jeton renouvelable reste dans le Trousseau macOS. Cette configuration réutilise l’autorisation Google déjà accordée pour LEobjet ; son entrée partagée porte le nom de service historique `ch.le-objet.search-console`. Aucun jeton n’est enregistré dans ce projet. L’interface de l’outil ci-dessous est limitée aux propriétés Tatitotu et au droit `webmasters.readonly`.

Depuis la racine du projet :

```sh
python3 SEO/search-console.py status
python3 SEO/search-console.py sites
python3 SEO/search-console.py report --start 2026-10-29 --end 2026-11-25
python3 SEO/search-console.py inspect --url https://conjugaison.tatitotu.ch/fr/
```

Les dates de rapport sont inclusives et suivent le calendrier de Search Console (heure du Pacifique). Choisir des jours dont les données sont finalisées. Les rapports bruts sont privés et ignorés par Git dans `SEO/reports/`. Les requêtes anonymisées et certaines lignes ne sont pas exposées par Google ; les totaux globaux sont demandés séparément. Ne pas sommer les positions ni assimiler une somme de lignes de requêtes à une couverture exhaustive.

Vérifications hors ligne, sans accès Google ni Trousseau :

```sh
python3 SEO/test-search-console.py
```

Le binaire local d’accès au Trousseau est déjà présent dans `SEO/.local/keychain`. Pour le reconstruire sur ce Mac :

```sh
mkdir -p SEO/.local
swiftc -module-cache-path SEO/.local/swift-cache SEO/Keychain.swift -o SEO/.local/keychain
```

Si la connexion est révoquée, `python3 SEO/search-console.py connect` ouvre la connexion Google dans le navigateur, avec uniquement le droit de lecture. Ne jamais coller de jeton ou de mot de passe dans une conversation.

L’outil ne soumet pas de sitemap, ne demande pas de réindexation et ne change aucun réglage Google. Les secrets, rapports et exécutables locaux ne sont pas déployés. Aucun réglage Plesk supplémentaire n’est nécessaire.

Références : [autorisation Search Console](https://developers.google.com/webmaster-tools/v1/how-tos/authorizing), [rapport de performances](https://developers.google.com/webmaster-tools/v1/searchanalytics/query).
