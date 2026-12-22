# Listly

[English](README.md) · [Español](README.es.md) · [Català](README.ca.md) · [Galego](README.gl.md) · [Euskara](README.eu.md) · [Deutsch](README.de.md) · [Português](README.pt.md) · [Italiano](README.it.md)

**Listly** est un gestionnaire de listes local-first pour le quotidien. Créez autant de listes que nécessaire — courses, tâches, bagages, garde-manger — organisez-les en collections et cochez les éléments au fur et à mesure. Les listes peuvent être de simples listes de vérification ou des listes numériques qui enregistrent un montant et une quantité par élément avec un total cumulé.

Tout fonctionne **sur l'appareil** : vos données vivent dans une base de données SQLite locale (sql.js + IndexedDB sur le web), rien ne quitte votre téléphone, et aucun compte ni abonnement n'est requis.

| | |
|---|---|
| **Plateformes** | iOS, Android et Web |
| **Version** | 1.4.0 |
| **Langues** | Anglais, Espagnol, Catalan, Galicien, Basque, Français, Allemand, Portugais, Italien |
| **Données** | 100 % locales (SQLite en natif, sql.js + IndexedDB sur le web) |
| **Thèmes** | Sombre, Clair et Automatique (suit le système) |

## Fonctionnalités

- **Listes** — créez autant de listes que vous voulez, chacune avec son icône et sa couleur, et choisissez entre deux types de liste : **Standard** (liste de vérification) ou **Numérique**, avec un montant et une quantité par élément.
- **Éléments** — ajoutez des éléments rapidement depuis la barre inférieure, cochez-les et ouvrez un élément pour ajouter une **note** ou une **photo** (galerie sur toutes les plateformes, appareil photo sur iOS et Android).
- **Listes numériques** — attribuez à chaque élément un montant et une quantité ; l'en-tête de la liste affiche une **barre de progression par valeur** (toujours visible, p. ex. `3.20 / 22.17 · 14.43 %`) et chaque élément affiche son total de ligne (montant × quantité). Toucher le montant d'un élément lorsqu'il est vide ou à `0.00` vide le champ pour saisir un prix directement, ajustez les quantités avec les boutons ou le clavier et utilisez la **calculatrice** intégrée pour des additions rapides.
- **Collections** — regroupez les listes en collections (dossiers) comme *Maison* ou *Travail*, et faites glisser une liste sur une collection pour la déplacer dedans.
- **Glisser-déposer** — réorganisez les listes et les éléments par appui long et glisser-déposer ; persisté via une colonne `position`.
- **Listes verrouillées** — protégez une liste par une phrase secrète ; ses éléments sont chiffrés **sur l'appareil** avec AES-256-GCM. Si vous oubliez la phrase secrète, aucune récupération n'est possible.
- **Dupliquer, copier et fusionner** — dupliquez une liste entière, copiez une liste avec ou sans ses notes, copiez les éléments sélectionnés dans une autre liste, ou fusionnez des éléments dans une autre liste. Copier une liste numérique inclut aussi le montant × quantité = total de chaque élément et les sommes Total/Fait.
- **Tri** — triez une liste manuellement, par nom ou par date d'ajout de chaque élément, de façon croissante ou décroissante.
- **Mode sélection** — entrez en mode sélection depuis l'en-tête pour choisir tout ce qui est visible avec **Tout sélectionner / Tout désélectionner**, puis supprimer en lot des éléments, listes, collections ou photos ; la sélection et « tout sélectionner » n'agissent que sur l'ensemble visible filtré.
- **Recherche** — filtrez listes, collections, éléments et photos depuis la recherche de l'en-tête ; les requêtes à plusieurs termes correspondent aux noms de listes et d'éléments, et le bouton d'effacement du champ réinitialise la requête sans fermer la recherche.
- **Bibliothèque de photos** — parcourez toutes les photos des éléments par collection et liste, avec un résumé de la taille totale et de l'utilisation de la sauvegarde, le nettoyage des références manquantes, la recherche, les propriétaires partagés, la visionneuse plein écran et la sélection/suppression en lot.
- **Réglages** — thème, taille du texte, langue, **Format monétaire** (devise et séparateur décimal), dispositions par écran (grille ou lignes) et champs facultatifs par type de liste (notes et photos sur l'affichage de l'élément et l'écran d'édition).
- **Sauvegarde** — exportez et importez un fichier JSON incluant les photos redimensionnées et les coffres chiffrés (jusqu'à 100 Mo), avec des actions protégées de suppression totale et de réinitialisation d'usine.
- **Métadonnées** — les formulaires d'édition affichent les dates de création et de mise à jour des listes, collections et éléments.

## Captures d'écran

![Écran d'accueil](images/screenshots/v1.4.0-01-a-home-empty.png)<br>*Écran d'accueil avant qu'aucune collection ou liste n'existe.*<br><br>
![Accueil avec données](images/screenshots/v1.4.0-01-b-home.png)<br>*Accueil avec deux collections et des listes autonomes, avec la progression de chaque collection.*<br><br>
![Menu latéral](images/screenshots/v1.4.0-02-hamburger.png)<br>*Menu latéral avec Accueil, Collections, Listes, Photos et Réglages — et la version de l'app en bas.*<br><br>
![Créer une liste](images/screenshots/v1.4.0-03-create-list-v2.png)<br>*Créer une liste : nom, type (Standard ou Numérique), icône et couleur.*<br><br>
![Détail de liste](images/screenshots/v1.4.0-04-a-list-detail.png)<br>*Une liste standard avec des éléments cochés, des notes, une photo, le contrôle de tri et les actions groupées — l'en-tête reste fixe pendant le défilement.*<br><br>
![Liste numérique](images/screenshots/v1.4.0-04-b-numeric-list.png)<br>*Une liste numérique avec une barre de progression par valeur, les totaux de ligne et la ligne montant/quantité.*<br><br>
![Modifier une liste](images/screenshots/v1.4.0-05-edit-list-v2.png)<br>*L'écran Modifier une liste : renommer, changer le type, l'icône et la couleur, et déplacer la liste dans une collection.*<br><br>
![Ajout d'élément déplié](images/screenshots/v1.4.0-06-a-add-item-expanded-v2.png)<br>*La barre d'ajout dépliée pour joindre une note et des photos au nouvel élément.*<br><br>
![Modifier un élément](images/screenshots/v1.4.0-06-b-item-edit-v2.png)<br>*Modifier un élément : nom sur deux lignes, note et photos.*<br><br>
![Listes](images/screenshots/v1.4.0-07-a-lists.png)<br>*L'écran Listes, montrant l'appartenance aux collections et la progression par liste.*<br><br>
![Collections](images/screenshots/v1.4.0-07-b-collections.png)<br>*L'écran Collections.*<br><br>
![Détail de collection](images/screenshots/v1.4.0-07-c-collection-detail.png)<br>*Une collection avec ses listes membres.*<br><br>
![Actions de la liste](images/screenshots/v1.4.0-07-d-list-actions.png)<br>*Le menu d'actions de la liste : copier des éléments vers une autre liste, déplacer vers une collection, fusionner, dupliquer ou supprimer la liste.*<br><br>
![Bibliothèque de photos](images/screenshots/v1.4.0-07-e-photos.png)<br>*Photos : résumé de la bibliothèque, bandes de collections/listes et miniatures.*<br><br>
![Verrouiller une liste](images/screenshots/v1.4.0-08-a-lock-list.png)<br>*Verrouiller une liste par une phrase secrète.*<br><br>
![Liste verrouillée](images/screenshots/v1.4.0-08-b-locked-list.png)<br>*Une liste verrouillée, en attente de la phrase secrète.*<br><br>
![Mode sélection](images/screenshots/v1.4.0-09-select-mode.png)<br>*Mode sélection avec la barre d'actions inférieure.*<br><br>
![Réglages](images/screenshots/v1.4.0-10-a-settings.png)<br>*Réglages : Apparence, Régional, Personnalisation et Données.*<br><br>
![Réglages d'apparence](images/screenshots/v1.4.0-10-b-appearance.png)<br>*Apparence : thème et taille du texte.*<br><br>
![Réglages régionaux](images/screenshots/v1.4.0-10-c-regional.png)<br>*Réglages régionaux : langue.*<br><br>
![Sélecteur de langue](images/screenshots/v1.4.0-10-d-language.png)<br>*Le sélecteur de langue avec les neuf langues et leurs drapeaux.*<br><br>
![Sélecteur de devise](images/screenshots/v1.4.0-10-e-currency-picker.png)<br>*Le sélecteur de devise : toutes les devises disponibles avec leur symbole, avec recherche.*<br><br>
![Réglages de personnalisation](images/screenshots/v1.4.0-10-f-personalization.png)<br>*Personnalisation : dispositions par écran et champs facultatifs par type de liste.*<br><br>
![Réglages des données](images/screenshots/v1.4.0-10-g-data.png)<br>*Données : export/import et les actions protégées de suppression et de réinitialisation.*<br><br>

## Technologies

| Couche | Technologie |
|---|---|
| Framework | React Native avec Expo (SDK 57) |
| Langage | TypeScript |
| Navigation | React Navigation (Stack + Drawer) |
| Icônes | @expo/vector-icons (Ionicons) |
| Glisser-déposer | react-native-sortables |
| Sélecteur de couleur | reanimated-color-picker |
| Chiffrement | quick-crypto (AES-256-GCM pour les listes verrouillées) |
| Persistance | SQLite (expo-sqlite) en natif, sql.js (WASM) + IndexedDB sur le web |
| ORM | Drizzle ORM (query builder sur un `DatabaseHandle` partagé) |
| Validation | Schémas Zod comme source unique de vérité pour les lignes stockées |
| Web | react-native-web |
| État | Context API (AppContext + ConfigContext + ToastContext) |
| Photos | expo-image-picker, expo-image-manipulator, expo-file-system |
| Sauvegarde | expo-sharing, expo-document-picker, module local listly-share |
| i18n | Système maison (en, es, ca, gl, eu, fr, de, pt, it) |

## Développement

Cette section est destinée aux contributeurs et à quiconque souhaite exécuter, forker ou étendre l'app.

### Prérequis

- Node.js 20+ (Node 24 recommandé)
- npm
- Un émulateur Android facultatif (le dossier `android/` est généré par CNG — voir ci-dessous)

### La première fois après le clone

```bash
cd ListlyApp
npm install
npx expo start
```

Cela démarre Metro Bundler. Ensuite :

| Pour voir sur… | Faites ceci |
|---|---|
| **Navigateur** | Ouvrez http://localhost:8081 ou exécutez `npx expo start --web` |
| **Android (émulateur)** | Exécutez `npx expo run:android` |
| **iOS (simulateur)** | Exécutez `npx expo run:ios` (macOS uniquement) |

> Remarque : les listes verrouillées et la feuille de partage dépendent de modules natifs, utilisez donc un build de développement ou de release plutôt qu'Expo Go.

### Commandes

| Commande | Description |
|---|---|
| `npm start` | Démarre Expo en mode développement |
| `npm run web` | Démarre et ouvre dans le navigateur |
| `npm run android` | Démarre sur l'émulateur Android |
| `npm run ios` | Démarre sur le simulateur iOS (macOS uniquement) |
| `npm run typecheck` | Vérification TypeScript (`tsc --noEmit`) |
| `npm run lint` | ESLint via `expo lint` |
| `npm test` | Lance la suite Vitest |
| `npm run test:watch` | Lance Vitest en mode watch |
| `npm run test:all` | typecheck + lint + tests (la porte locale complète) |
| `npm run screenshots` | Capture le jeu de captures de la version (Playwright) |
| `npm run i18n` | Gère les clés de traduction dans les 9 langues |

### Tests

- **Unitaires / d'intégration** — Vitest. La suite couvre les dépôts de la base de données sur les deux backends SQLite (natif + sql.js), les cycles de sauvegarde, le chiffrement et les composants rendus avec `@testing-library/react-native`.
- **Vérification web** — les critères d'acceptation de chaque fonctionnalité sont vérifiés dans un vrai navigateur à 375px avec Playwright.
- Le pipeline CI exécute la porte complète `npm run test:all` à chaque push et pull request vers `develop` et `main`.

> **Porte locale :** un changement n'est terminé que lorsque `npm run test:all` passe.

### Structure du projet

```
ListlyApp/
  modules/       — module Expo local (listly-share)
  patches/       — correctifs natifs patch-package
  scripts/       — outils assets, i18n, captures et fixtures
  src/
    components/    — composants d'UI réutilisables
    constants/     — thèmes, types, couleurs, icônes
    context/       — AppContext, ConfigContext, ToastContext (état global)
    database/      — moteurs SQLite/sql.js, dépôts, migrations, schéma Drizzle
    hooks/         — hooks maison
    i18n/          — traductions (en, es, ca, gl, eu, fr, de, pt, it)
    navigation/    — AppNavigator (Drawer + Stack)
    screens/       — composants d'écran (PascalCase)
    utils/         — formateurs, recherche, numérique, photos, plateforme
```

### Base de données

- Une seule interface de moteur (`DatabaseHandle`) sur toutes les plateformes : expo-sqlite en natif, sql.js (WASM) avec persistance IndexedDB sur le web.
- Le schéma est créé à partir d'un `createSchema` canonique et versionné avec `PRAGMA user_version` ; les migrations s'exécutent une fois, dans une transaction.
- Les dépôts sont écrits avec le query builder de Drizzle sur le handle partagé ; les lignes stockées sont validées par des schémas Zod.
- Sur le web, les octets SQLite exportés sont persistés dans IndexedDB, donc les mêmes données survivent aux rechargements.

### Générer un APK / AAB Android (EAS Build)

**Listly** utilise EAS Build, qui gère la clé de signature Android afin que les versions successives partagent une même signature et se mettent à jour sur place. Nécessite un compte Expo et la CLI EAS :

```bash
npm install -g eas-cli
eas login
cd ListlyApp
```

| Profil | Commande | Résultat |
|---|---|---|
| Development | `eas build --profile development` | build dev-client (interne) |
| Preview | `eas build --platform android --profile preview` | APK installable (interne) |
| Production | `eas build --platform android --profile production --no-wait` | AAB publiable (store) |

Le profil `production` d'`eas.json` utilise `"distribution": "store"` et `"buildType": "app-bundle"`, produisant un AAB pour la soumission au store. `cli.appVersionSource` vaut `"local"`, donc les métadonnées de version sont lues directement depuis `app.json` — **incrémentez `android.versionCode` (entier, strictement croissant) et `ios.buildNumber` à chaque version**. EAS génère et stocke la clé de signature de release lors du premier build de production ; sauvegardez-la avec `eas credentials` et ne la commitez jamais (les clés sont dans .gitignore).

Pour un test local rapide, vous pouvez toujours compiler un APK signé en debug depuis le dossier natif généré (clé de signature différente, debug — pas pour la distribution) :

```bash
cd ListlyApp
npx expo prebuild --platform android   # régénère le projet natif après un changement d'assets/config
cd android
./gradlew assembleRelease   # APK → app/build/outputs/apk/release/app-release.apk
```

### Méthodologie

Ce projet utilise le **Specification-Driven Development (SDD)**. Les spécifications vivent dans `spec/` et sont la source unique de vérité — ce qu'il faut construire est d'abord défini dans des documents `1-spec.md`, puis implémenté, puis vérifié par rapport aux critères d'acceptation. La feuille de route est suivie dans `spec/constitution/3-roadmap.md`.

## Licence

Listly est distribué sous licence MIT — voir le fichier [LICENSE](LICENSE).
