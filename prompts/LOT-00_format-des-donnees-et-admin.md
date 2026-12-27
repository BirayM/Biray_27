# LOT 0 — Socle du projet, format des réalisations et admin web

> Spécification pour OpenCode. Projet : **THE MAKING OF ME — 2027**.
> À coller dans OpenCode avec la base de connaissances (`docs/`, `prompts/OPENCODE_IMPLEMENTATION_PROMPT.md`).
> Ce lot ne contient **aucun travail de design**. Il pose la tuyauterie : on doit pouvoir ajouter une réalisation et ses photos depuis l'admin web, et la voir apparaître sur le site publié.

---

## 1. Objectif

À la fin de ce lot :

1. Le dépôt GitHub (vide aujourd'hui) contient un projet Astro qui se construit sans erreur.
2. Une réalisation = un fichier Markdown dans `src/content/entries/`, validé par un schéma au build.
3. Les photos sont rangées dans `src/assets/photos/` et optimisées par Astro au build.
4. L'admin web Pages CMS (`.pages.yml`) permet de créer, modifier et supprimer une réalisation, et d'envoyer des photos, depuis un navigateur (ordinateur et téléphone).
5. Chaque push sur `main` construit et publie le site sur GitHub Pages.
6. Les métadonnées des photos (dont la localisation GPS) sont retirées automatiquement avant publication, car le dépôt est public.
7. Deux pages de contrôle **volontairement brutes** prouvent que le flux marche. Le lot 1 les remplacera.

## 2. Décisions

| Décision | Statut |
|---|---|
| Hébergement GitHub Pages, mises à jour par admin web basé sur Git (Pages CMS) | Validé (2026-12-26) |
| Outil : Astro, contenus en Markdown, build par GitHub Actions | Validé (2026-12-26) |
| Implémentation par l'utilisateur avec OpenCode, specs écrites par Claude | Validé (2026-12-26) |
| Dépôt : existant, vide | Fait connu |
| Sept chapitres de `docs/02_CONTENT_AND_GOALS.md` (pas le 8e pilier du moodboard) | Proposé, à confirmer |
| Titres éditoriaux en anglais, contenus des réalisations en français | Proposé, à confirmer |
| Dépôt public | Proposé, à confirmer |

Si une décision « proposée » change, seul le fichier `src/data/chapters.yml` et les libellés sont touchés : le format des réalisations reste le même.

## 3. Hors périmètre

- Aucune couleur, typographie, mise en page ou composant visuel (lot 1).
- Aucune vraie réalisation ni vraie photo : l'utilisateur les ajoutera lui-même.
- Pas de backend, pas de base de données, pas de framework UI (React, Vue…), pas de framework CSS.

## 4. Pile technique

- **Astro**, dernière version stable au moment de l'implémentation. Vérifier la version et suivre **sa** documentation (les API de collections ont changé entre versions majeures). Épingler la version exacte dans `package.json`.
- Node LTS actuel, gestionnaire `npm` (lockfile commité).
- TypeScript en mode `strict`.
- Collections de contenu : fichier `src/content.config.ts`, loader `glob` de `astro/loaders`, `z` importé selon la doc de la version installée (actuellement `astro/zod`).
- Images : `astro:assets` (`<Image>` / `getImage`).
- Aucune autre dépendance sans justification écrite dans le compte rendu.

## 5. Arborescence attendue

```text
/
├── .github/workflows/deploy.yml
├── .pages.yml
├── astro.config.mjs
├── package.json / package-lock.json
├── tsconfig.json
├── README.md
├── docs/                         # copie de la base de connaissances (docs/, prompts/)
├── public/
│   └── favicon.svg
└── src/
    ├── assets/photos/            # photos envoyées par l'admin (sous-dossiers par chapitre)
    │   └── .gitkeep
    ├── content/entries/          # une réalisation = un fichier .md
    │   ├── _sample-builder.md    # exemple, draft: true
    │   └── _sample-inner-world.md
    ├── content.config.ts
    ├── data/chapters.yml         # les 7 chapitres (ordre, titres, intentions)
    ├── lib/
    │   ├── chapters.ts           # lecture + validation de chapters.yml
    │   ├── entries.ts            # requêtes : par chapitre, par mois, tri, filtre draft
    │   └── photos.ts             # résolution chemin -> ImageMetadata
    └── pages/
        ├── index.astro           # page de contrôle (temporaire)
        └── chapters/[slug].astro # page de contrôle (temporaire)
```

## 6. Modèle de données

### 6.1 Une réalisation (`src/content/entries/AAAA-MM-JJ-titre.md`)

Frontmatter :

| Champ | Type | Obligatoire | Règle |
|---|---|---|---|
| `title` | string | oui | 3 à 90 caractères |
| `date` | date `yyyy-MM-dd` | oui | entre 2026-12-01 et 2027-12-31 |
| `chapter` | enum | oui | un des 7 slugs de `chapters.yml` |
| `kind` | enum | oui | `realisation` · `etape` · `reflexion` (défaut `realisation`) |
| `summary` | string | oui | 1 à 280 caractères, affiché dans les listes |
| `photos` | liste d'objets | non | 0 à 12 éléments, voir 6.2 |
| `link` | string (URL) | non | doit commencer par `https://` (preuve : dépôt, article, certificat) |
| `featured` | boolean | non | défaut `false` ; une réalisation mise en avant dans son chapitre |
| `draft` | boolean | non | défaut `false` ; `true` = visible en dev seulement, jamais en production |

Corps Markdown : optionnel, pour une note plus longue (en français).

### 6.2 Une photo (élément de `photos`)

| Champ | Type | Obligatoire | Règle |
|---|---|---|---|
| `src` | string | oui | chemin écrit par l'admin, de la forme `/src/assets/photos/...` |
| `alt` | string | oui | texte alternatif utile, 5 à 160 caractères |
| `caption` | string | non | légende magazine courte, 0 à 120 caractères |
| `source` | enum | oui | `personnelle` · `editoriale` · `placeholder` (défaut `personnelle`) |

Règle de vérité (docs/05) : seule une photo fournie par l'utilisateur peut être `personnelle`. Le site devra afficher la nature `editoriale` ou `placeholder` de façon visible (lot 1).

### 6.3 Exemple de fichier

```markdown
---
title: "Premier cluster Kubernetes monté à la main"
date: 2027-01-14
chapter: the-builder
kind: realisation
summary: "Trois nœuds, un ingress et un déploiement qui tient. Notes de ce qui a cassé en chemin."
photos:
  - src: /src/assets/photos/the-builder/cluster-notes.jpg
    alt: "Carnet ouvert avec un schéma de cluster dessiné à la main"
    caption: "Notes de la nuit, version 3"
    source: personnelle
link: https://github.com/exemple/k8s-lab
featured: false
draft: true
---

Ce que j'ai retenu : ...
```

Les deux fichiers `_sample-*.md` reprennent ce modèle avec `draft: true` et **sans photo** (ou avec une photo `source: placeholder` générée localement, par ex. un aplat gris de 1200×800, déclarée comme telle). Ils ne doivent jamais apparaître en production.

### 6.4 Les chapitres (`src/data/chapters.yml`)

```yaml
- slug: inner-world
  order: 1
  title: "Inner World"
  subtitle: "Spirituality & Balance"
  theme: "Spiritualité contemplative, équilibre intérieur, gratitude, réflexion, silence et principes personnels."
  intentions: []
- slug: the-builder
  order: 2
  title: "The Builder"
  subtitle: "Tech & Innovation"
  theme: "Cloud Engineering, DevOps, Kubernetes, Terraform, systèmes distribués, MLOps, IA agentique et orchestration multi-agents."
  intentions: []
- slug: the-next-chapter
  order: 3
  title: "The Next Chapter"
  subtitle: "Studies & Opportunities"
  theme: "Terminer le Master 2, préparer le mémoire et la soutenance, explorer des opportunités internationales financées."
  intentions: []
- slug: body-and-discipline
  order: 4
  title: "Body & Discipline"
  subtitle: "Health & Strength"
  theme: "Forme athlétique, force, endurance, entraînement au poids du corps, habitudes durables."
  intentions: []
- slug: own-something
  order: 5
  title: "Own Something"
  subtitle: "Entrepreneurship"
  theme: "Entrepreneuriat, développement de LifeSport, produits ou services utiles, indépendance financière."
  intentions: []
- slug: beyond-myself
  order: 6
  title: "Beyond Myself"
  subtitle: "Impact & Legacy"
  theme: "Contribuer à l'écosystème technologique africain : Cloud souverain, infrastructures en Afrique de l'Ouest, souveraineté des données."
  intentions: []
```

Notes :
- La couverture est le chapitre 1 éditorial (docs/03) mais n'a pas de réalisations : elle n'est pas dans ce fichier.
- `intentions` reste vide dans ce lot. Les intentions seront rédigées avec l'utilisateur (lot 2) ; elles ne doivent **jamais** être formulées comme des résultats acquis.
- `src/lib/chapters.ts` valide ce fichier avec un schéma zod (slugs uniques, `order` unique) et le build échoue s'il est invalide.
- Le schéma des réalisations construit l'enum `chapter` à partir de ce fichier (une seule source de vérité).

## 7. Photos : stockage, optimisation, métadonnées

### 7.1 Stockage
- Bibliothèque média Pages CMS : `input: src/assets/photos`, `output: /src/assets/photos`.
- Extensions acceptées : `jpg`, `jpeg`, `png`, `webp`. Taille max par fichier : 8 MB. Renommage `safe`.
- Sous-dossier par chapitre recommandé (l'admin ouvre le dossier du chapitre grâce à `options.path` si possible ; sinon dossier racine accepté).

### 7.2 Résolution et optimisation (`src/lib/photos.ts`)
- Charger toutes les photos avec `import.meta.glob('/src/assets/photos/**/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default' })`.
- Fonction `resolvePhoto(src: string): ImageMetadata` : retrouve l'image par son chemin exact. **Si le fichier n'existe pas, le build échoue** avec un message qui nomme le fichier `.md` et le chemin manquant.
- Les pages affichent les photos avec `<Image>` d'`astro:assets` (formats modernes, largeur et hauteur déclarées, `loading="lazy"` sauf première image).
- Ne pas mettre les photos dans `public/` : elles ne seraient pas optimisées.

### 7.3 Retrait des métadonnées (dépôt public)
Les originaux sont commités dans un dépôt public : leur EXIF (dont GPS) serait lisible par tous.
- Dans le workflow (section 9), un premier job retire toutes les métadonnées des fichiers de `src/assets/photos/` **sauf l'orientation**, par ex. :
  `exiftool -overwrite_original -all= -tagsfromfile @ -Orientation -r src/assets/photos`
- Si des fichiers ont changé, le job les commite sur `main` avec un message clair (`chore(photos): strip metadata`) puis le job de build part de ce commit.
- Le job ne doit pas boucler (un push fait avec `GITHUB_TOKEN` ne relance pas de workflow ; le vérifier et le documenter).

## 8. Admin web : `.pages.yml`

Configuration de départ (à valider contre la doc Pages CMS en vigueur : https://pagescms.org/docs/reference/ ) :

```yaml
media:
  - name: photos
    label: Photos
    input: src/assets/photos
    output: /src/assets/photos
    extensions: [jpg, jpeg, png, webp]

content:
  - name: entries
    label: Réalisations
    type: collection
    path: src/content/entries
    filename: "{year}-{month}-{day}-{primary}.md"
    view:
      fields: [title, date, chapter, kind, draft]
      primary: title
      sort: [date, title]
      default:
        sort: date
        order: desc
      search: [title, summary]
    fields:
      - name: title
        label: Titre
        type: string
        required: true
      - name: date
        label: Date
        type: date
        required: true
        options:
          min: 2026-12-01
          max: 2027-12-31
      - name: chapter
        label: Chapitre
        type: select
        required: true
        options:
          values:
            - { value: inner-world, label: "Inner World" }
            - { value: the-builder, label: "The Builder" }
            - { value: the-next-chapter, label: "The Next Chapter" }
            - { value: body-and-discipline, label: "Body & Discipline" }
            - { value: own-something, label: "Own Something" }
            - { value: beyond-myself, label: "Beyond Myself" }
      - name: kind
        label: Type
        type: select
        required: true
        default: realisation
        options:
          values:
            - { value: realisation, label: "Réalisation" }
            - { value: etape, label: "Étape" }
            - { value: reflexion, label: "Réflexion" }
      - name: summary
        label: Résumé (280 caractères max)
        type: text
        required: true
      - name: photos
        label: Photos
        type: object
        list: { max: 12 }
        fields:
          - name: src
            label: Image
            type: image
            required: true
            options:
              media: photos
              maxsize: 8MB
              rename: safe
          - name: alt
            label: Description de l'image (accessibilité)
            type: string
            required: true
          - name: caption
            label: Légende
            type: string
          - name: source
            label: Nature de l'image
            type: select
            required: true
            default: personnelle
            options:
              values:
                - { value: personnelle, label: "Photo personnelle" }
                - { value: editoriale, label: "Image éditoriale (droits vérifiés)" }
                - { value: placeholder, label: "Placeholder" }
      - name: link
        label: Lien de preuve (https)
        type: string
        pattern: "^https://.+"
      - name: featured
        label: Mettre en avant dans le chapitre
        type: boolean
        default: false
      - name: draft
        label: Brouillon (non publié)
        type: boolean
        default: false
      - name: body
        label: Note longue
        type: rich-text

  - name: chapters
    label: Chapitres
    type: file
    path: src/data/chapters.yml
    list: true
    fields:
      - { name: slug, label: Slug, type: string, required: true, readonly: true }
      - { name: order, label: Ordre, type: number, required: true }
      - { name: title, label: Titre, type: string, required: true }
      - { name: subtitle, label: Sous-titre, type: string }
      - { name: theme, label: Thème, type: text }
      - { name: intentions, label: Intentions 2027, type: string, list: true }
```

Points à vérifier pendant l'implémentation et à signaler dans le compte rendu :
- la syntaxe exacte de `pattern`, `default`, `list` et `readonly` dans la version de Pages CMS ;
- que le champ `body` en `rich-text` écrit bien du Markdown dans le corps du fichier (sinon utiliser le type adapté) ;
- que l'enum de l'admin reste aligné avec `chapters.yml` (ajouter un test qui compare les deux listes).

## 9. Publication : `.github/workflows/deploy.yml`

- Déclenchement : `push` sur `main` et `workflow_dispatch`.
- Job `strip-metadata` (section 7.3).
- Job `build` : checkout du commit produit par `strip-metadata`, `npm ci`, `npx astro check`, `npm run build`, upload de l'artefact Pages.
- Job `deploy` : `actions/deploy-pages`. Permissions minimales (`contents: write` seulement pour `strip-metadata`, `pages: write` + `id-token: write` pour `deploy`).
- `astro.config.mjs` : `site` et `base` configurés pour l'URL GitHub Pages. Si le dépôt ne s'appelle pas `<utilisateur>.github.io`, `base` = `/<nom-du-depot>`. Tous les liens et assets doivent passer par `import.meta.env.BASE_URL`.
- Le nom du dépôt est une variable à demander à l'utilisateur ; ne pas l'inventer.

## 10. Pages de contrôle (temporaires, sans design)

- `/` : liste des 6 chapitres (titre, sous-titre, nombre de réalisations publiées), puis la liste de toutes les réalisations publiées, triées par date décroissante (date, chapitre, titre, résumé, première photo en vignette).
- `/chapters/[slug]/` : titre du chapitre, thème, intentions (ou « Intentions à rédiger » si vide), réalisations du chapitre triées par date, avec photos et légendes.
- HTML sémantique simple, police système, aucune couleur de la charte. Un bandeau en haut : « Pages de contrôle — lot 0 ».
- Les réalisations `draft: true` n'apparaissent qu'en `npm run dev`.

## 11. Critères d'acceptation

1. `npm ci && npx astro check && npm run build` passent sans erreur ni avertissement de type.
2. Un fichier de réalisation sans `title`, avec un `chapter` inconnu ou une `date` hors 2027 fait **échouer** le build avec un message qui nomme le fichier.
3. Une photo référencée mais absente fait échouer le build avec un message clair.
4. Les fichiers `draft: true` sont absents du build de production (`dist/` ne contient pas leur titre).
5. Les images de `dist/` sont en format moderne (webp ou avif), avec `width` et `height` dans le HTML.
6. Après un push contenant une photo avec GPS, la photo commitée sur `main` n'a plus de métadonnées GPS (`exiftool -gps:all <fichier>` ne renvoie rien) et garde la bonne orientation.
7. L'admin Pages CMS ouvre le dépôt, liste les réalisations, permet d'en créer une avec deux photos depuis un téléphone, et le site publié la montre après le déploiement.
8. Aucun débordement horizontal sur les pages de contrôle à 360 px.
9. Aucun lien ou asset cassé avec le `base` GitHub Pages.
10. Le README explique : installation locale, commandes, ajout d'une réalisation via l'admin, ajout manuel d'un fichier, publication, et la règle de vérité sur les photos.

## 12. Tests à fournir

- Un test (script Node ou test Vitest si justifié) qui :
  - vérifie que les slugs de `.pages.yml` et de `chapters.yml` sont identiques ;
  - construit le site avec un fichier invalide temporaire et vérifie l'échec (ou valide le schéma directement sur des exemples invalides).
- Les commandes exécutées et leurs résultats dans le compte rendu.

## 13. Étapes qui reviennent à l'utilisateur

- Donner le nom du dépôt GitHub (pour `base`).
- Dans les paramètres du dépôt : Pages → Source = **GitHub Actions**.
- Se connecter à Pages CMS avec son compte GitHub et lui donner accès au dépôt.
- Ajouter ses propres photos et réalisations (aucune n'est créée par OpenCode).

## 14. Compte rendu attendu d'OpenCode

Format de `prompts/OPENCODE_IMPLEMENTATION_PROMPT.md` : Résumé · Décisions techniques (dont version d'Astro et de Node) · Fichiers créés · Tests / build (commandes + résultats) · Points à vérifier visuellement · Risques ou tâches restantes · Écarts avec cette spec et pourquoi.

Captures à envoyer à Claude pour revue :
1. l'admin Pages CMS : liste des réalisations et formulaire de création (ordinateur + téléphone) ;
2. la page `/` publiée ;
3. une page chapitre publiée avec une photo ;
4. le run GitHub Actions vert ;
5. la sortie d'`exiftool` sur une photo envoyée.
