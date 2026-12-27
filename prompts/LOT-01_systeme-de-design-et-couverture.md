# LOT 1 — Système de design et couverture

> Spécification pour OpenCode. Projet : **THE MAKING OF ME — 2027**.
> Prérequis : lot 0 en place (Astro, collections, Pages CMS, déploiement). Références : `docs/01_ART_DIRECTION.md`, `docs/03_UX_AND_INTERACTION.md`, `docs/05_ASSET_GUIDE.md`, `assets/references/moodboard-editorial-2027.png`.
> Ce lot remplace la page de contrôle `/` par la vraie couverture. Les pages chapitres restent des pages de contrôle (lot 2), mais héritent des styles de base.

---

## 0. À corriger avant de commencer (reste du lot 0)

Pages CMS affiche un modèle par défaut (`media: media`, `content: posts`) au lieu de la configuration de la spec : il ne lit pas le `.pages.yml` du dépôt.
1. Vérifier sur GitHub que `.pages.yml` est bien **à la racine** de la branche `main` (pas dans un sous-dossier, pas ignoré par `.gitignore`).
2. Vérifier que Pages CMS est ouvert sur **le même dépôt et la même branche** que celui qui est déployé.
3. Si le fichier est présent mais refusé, corriger l'erreur YAML ou de schéma signalée, puis recharger Pages CMS.
4. Test de bout en bout : créer depuis l'admin une réalisation `draft: true` avec une photo prise au téléphone. Vérifier que le fichier arrive sur `main`, que le build passe, que la réalisation n'apparaît **pas** en production, et qu'`exiftool -gps:all` ne renvoie rien sur la photo commitée. Puis supprimer cette réalisation de test.

Ne pas commencer le design tant que ce test n'est pas vert.

## 1. Objectif

1. Centraliser le système de design : couleurs, typographies, échelles, ombres, textures, mouvements.
2. Créer les composants éditoriaux réutilisables (papier déchiré, ruban, cadre photo, annotation, sommaire, masthead, badge d'édition).
3. Construire la couverture sur ordinateur, tablette et mobile, recomposée à chaque taille, pas simplement réduite.
4. Permettre de choisir les photos de couverture depuis l'admin.
5. Zéro JavaScript côté visiteur sur la couverture.

## 2. Décisions

| Décision | Statut |
|---|---|
| Palette, trois typographies, direction « torn editorial maîtrisé », 60 % lifestyle / 40 % art | Validé (base) |
| Thème clair uniquement : le papier reste dominant, pas de mode sombre | Proposé |
| 4e police manuscrite, réservée aux annotations | Proposé |
| Titres éditoriaux en anglais, contenus en français | Proposé |
| Sommaire de 6 piliers (la couverture compte comme 1er chapitre) | Proposé |
| Pas de slogans du moodboard (« Dream Big… », « Discipline is freedom », « Learn. Build… »), pas de 8e pilier, pas de ses images générées | Proposé |

## 3. Hors périmètre

- Mise en page des pages chapitres et de la vue « L'année » (lots 2 et 3).
- Vraies photos : OpenCode n'en ajoute aucune. Sans photo fournie, chaque cadre affiche un placeholder **visiblement marqué**.
- Images de banques d'images ou générées.

## 4. Tokens (`src/styles/tokens.css`)

Toutes les valeurs visuelles passent par ces variables. Aucun code couleur ailleurs (sauf ombres en `rgb(25 25 22 / x)` dérivées d'Ink).

```css
:root {
  color-scheme: light;

  /* Palette officielle */
  --paper: #E9E2D5;
  --ink: #191916;
  --olive: #68715A;
  --rust: #A64D35;
  --sand: #D2B98C;

  /* Dérivées (couches de papier) */
  --paper-light: color-mix(in srgb, var(--paper) 70%, white);
  --paper-deep: color-mix(in srgb, var(--paper) 88%, var(--sand));
  --ink-soft: color-mix(in srgb, var(--ink) 72%, var(--paper));
  --tape: color-mix(in srgb, var(--sand) 78%, transparent);

  /* Typographies */
  --font-editorial: "Cormorant Garamond", "Times New Roman", serif;
  --font-display: "Space Grotesk", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;
  --font-hand: "Caveat", "Segoe Print", cursive;

  /* Échelle typographique fluide */
  --step--1: clamp(0.8rem, 0.78rem + 0.1vw, 0.875rem);   /* mono, métadonnées */
  --step-0: clamp(1rem, 0.97rem + 0.15vw, 1.0625rem);    /* corps */
  --step-1: clamp(1.25rem, 1.15rem + 0.5vw, 1.5rem);
  --step-2: clamp(1.6rem, 1.35rem + 1.1vw, 2.25rem);
  --step-3: clamp(2.2rem, 1.6rem + 2.6vw, 4rem);         /* phrase de couverture */
  --step-4: clamp(5.5rem, 2rem + 12vw, 13rem);           /* « 2027 — » */

  /* Espacements */
  --space-1: 0.25rem; --space-2: 0.5rem; --space-3: 0.75rem; --space-4: 1rem;
  --space-5: 1.5rem;  --space-6: 2rem;   --space-7: 3rem;    --space-8: 4.5rem; --space-9: 7rem;

  /* Profondeur */
  --shadow-sheet: 0 1px 1px rgb(25 25 22 / 0.08), 0 8px 18px -10px rgb(25 25 22 / 0.35);
  --shadow-photo: 0 2px 3px rgb(25 25 22 / 0.12), 0 14px 28px -14px rgb(25 25 22 / 0.45);
  --radius: 1px;

  /* Mouvement */
  --dur-fast: 150ms;
  --dur-enter: 320ms;
  --ease: cubic-bezier(0.2, 0.7, 0.2, 1);

  --content-max: 1440px;
}
```

Règles de contraste (calculées) :
- Ink sur Paper : 13,7:1. Texte courant toujours en Ink sur Paper, Sand ou Paper clair.
- Paper sur Ink : 13,7:1. OK pour les blocs sombres.
- Olive sur Paper : 4,0:1 et Rust sur Paper : 4,4:1. **Uniquement** pour du texte ≥ 24 px (ou ≥ 19 px en gras) ou pour des éléments décoratifs. Jamais pour le corps de texte.

Proportions à respecter visuellement : environ 55 % Paper, 20 % Ink, 12 % photo et texture, 8 % Olive, 5 % Rust et Sand.

## 5. Typographies

| Rôle | Police | Graisses autorisées |
|---|---|---|
| Grands titres, phrase centrale, citations | Cormorant Garamond | 500, 600, 500 italique |
| Navigation, corps, labels, boutons | Space Grotesk | 400, 500 |
| Dates, édition, métadonnées | JetBrains Mono | 400 |
| Annotations manuscrites (au plus 2 par écran, ≥ 22 px) | Caveat | 500 |

- Auto-héberger les polices : utiliser l'API de polices intégrée d'Astro si elle est stable dans la version installée, sinon les paquets `@fontsource`. Pas d'appel à Google Fonts à l'exécution.
- Sous-ensembles latins seulement (dont accents français), `font-display: swap`, préchargement de Cormorant 600 (titre de couverture).
- Interlignage : titres 0.9 à 1.05, corps 1.55. Corps max 68 caractères par ligne.
- Labels éditoriaux en capitales espacées uniquement pour les micro-textes de la base : `ISSUE Nº 001`, `2027 EDITION`, `PERSONAL ARCHIVE`, `A WORK IN PROGRESS`, `JANUARY — DECEMBER 2027`.

## 6. Textures et matière (sans fichier image)

Le dossier `assets/textures/` est vide : tout est généré en CSS/SVG.
- **Grain papier** : un SVG `feTurbulence` en data URI, appliqué en `::before` du `body`, opacité ≤ 0,06, `pointer-events: none`. La lecture ne doit pas être gênée.
- **Bords déchirés** : `clip-path` ou `mask` SVG avec 4 variantes de tracé irrégulier (haut, bas, gauche, droite), choisies par prop. Pas de tracé aléatoire au rendu : résultats identiques à chaque build.
- **Ruban adhésif** : rectangle `--tape` semi-transparent, extrémités dentelées en `clip-path`, rotation entre -8° et 8°.
- **Ombres** : `--shadow-sheet` pour le papier, `--shadow-photo` pour les tirages. Pas d'ombres floues larges ni colorées.
- **Coups de pinceau Rust** : soulignement SVG tracé à la main (un seul par écran).

## 7. Composants (`src/components/`, en `.astro`, sans JS client)

| Composant | Props principales | Notes |
|---|---|---|
| `Masthead` | `compact?` | « THE MAKING OF ME » (Space Grotesk 500) + filet + « VISION BOARD · 2027 EDITION » (mono). Lien vers `/`. |
| `PaperSheet` | `tone: paper \| light \| deep \| ink \| olive \| sand`, `torn?: ('top'\|'right'\|'bottom'\|'left')[]`, `rotate?: number` (-3 à 3), `as?` | Conteneur de couche, avec ombre. |
| `Tape` | `placement: 'top' \| 'top-left' \| 'top-right' \| 'bottom-left' \| 'bottom-right'`, `rotate?` | Décoratif, `aria-hidden`. |
| `PhotoFrame` | `photo?: { src, alt, caption?, source }`, `ratio: '4/5' \| '3/2' \| '1/1' \| '2/3'`, `rotate?`, `tape?`, `priority?` | Voir 7.1. |
| `Annotation` | `text`, `rotate?`, `arrow?: 'left' \| 'right' \| 'down'` | Caveat 500, Ink, flèche SVG fine. |
| `BrushUnderline` | `tone?: 'rust' \| 'ink'` | SVG, `aria-hidden`. |
| `ChapterIndex` | `chapters` (depuis `chapters.yml`) | Voir 7.2. |
| `IssueBadge` | — | « ISSUE Nº 001 » / « JAN — DEC 2027 » + code-barres SVG `aria-hidden`. |
| `BaseLayout` | `title`, `description` | `<html lang="fr">`, lien d'évitement, tokens, polices, grain. |

### 7.1 `PhotoFrame` et règle de vérité
- Avec photo : `<Image>` d'`astro:assets` via `resolvePhoto()` du lot 0, bordure blanche cassée (`--paper-light`, 8 à 12 px), légende en mono sous le tirage si `caption`.
- `source: personnelle` : pas de mention.
- `source: editoriale` : mention discrète « Image éditoriale » en mono `--step--1`.
- `source: placeholder` **ou absence de photo** : aplat `--paper-deep` avec hachures fines, et au centre en mono : `PLACEHOLDER` puis « photo à venir ». `alt=""` et `role="presentation"` pour l'aplat, le texte reste lisible. Jamais de silhouette, de visage ou d'image qui imite une photo.
- Survol (pointeur fin uniquement) : le tirage se redresse vers 0° et monte de 2 px en `--dur-fast`. Rien sous `prefers-reduced-motion`.

### 7.2 `ChapterIndex`
- Titre : « The Pillars » (Cormorant 600 italique) ; pas de nombre dans le titre.
- Une ligne par chapitre : titre en Space Grotesk 500 capitales, puis « — » et sous-titre en Space Grotesk 400. Lien vers `/chapters/<slug>/` (avec `BASE_URL`).
- `<nav aria-label="Chapitres">` + `<ol>`. Cibles tactiles ≥ 44 px de haut sur mobile.
- Survol et focus : filet Rust de 2 px sous le titre du chapitre.

## 8. Données de couverture (`src/data/cover.yml`)

```yaml
photos:
  - role: main          # portrait principal
    src: ""             # vide = placeholder
    alt: ""
    source: placeholder
  - role: secondary-1
    src: ""
    alt: ""
    source: placeholder
  - role: secondary-2
    src: ""
    alt: ""
    source: placeholder
annotation: "a work in progress"
```

- Validation zod : `role` unique, `src` vide ou résolu par `resolvePhoto()`, `alt` obligatoire (≥ 5 caractères) dès que `src` est rempli, `source` dans l'enum du lot 0.
- Ajouter à `.pages.yml` une entrée `type: file` « Couverture » pour ce fichier (champs `photos` en liste d'objets avec `image`, `alt`, `source` ; `annotation` en string). L'utilisateur choisira ses photos depuis l'admin.

## 9. Composition de la couverture

Contenu (dans cet ordre de lecture pour les lecteurs d'écran) :
1. `Masthead`.
2. `<h1>` unique : « 2027 — » puis « The year I become who I said I would be. » (deux `<span>` pour le style, `lang="en"`).
3. `BrushUnderline` Rust sous la phrase.
4. Collage photo (3 `PhotoFrame`) + `Annotation` (texte de `cover.yml`).
5. `ChapterIndex`.
6. Bloc signature : « NOT JUST DREAMING. BECOMING. » sur `PaperSheet tone="ink"` déchiré.
7. `IssueBadge`.
8. Lien « Begin reading » vers le premier chapitre (`inner-world`).

### 9.1 Ordinateur (≥ 1024 px)
Grille 12 colonnes, `min-height: 100svh`, largeur max `--content-max`, marges ≥ `--space-6`.

```text
┌──────────────────────────────────────────────────────────────┐
│ MASTHEAD (col 1-5)                       ░olive strip░        │
│                                       ┌────────┐              │
│ ┌──── paper light, torn bottom ─────┐ │ MAIN   │┌──────┐      │
│ │ 2027 —           (step-4)         │ │ 4/5    ││ 3/2  │      │
│ │ The year I become                 │ │ tape   │└──────┘      │
│ │ who I said I would be. (step-3 i) │ └────────┘ ┌────┐       │
│ │ ~~~~~~ rust brush ~~~~~~          │  "a work   │1/1 │       │
│ └─────────────── col 1-7 ───────────┘  in progress"└────┘ 7-12│
│ Begin reading →        ┌ THE PILLARS ┐   ┌▓ NOT JUST ▓┐       │
│                        │ 6 lignes    │   │▓ DREAMING. ▓│ ISSUE│
│                        └ col 6-9 ────┘   └▓ BECOMING. ▓┘ Nº001│
└──────────────────────────────────────────────────────────────┘
```

- Bloc titre : `PaperSheet tone="light"`, `torn={['bottom','right']}`, `rotate=-1`, colonnes 1 à 7, rangées hautes.
- Collage : colonnes 7 à 12. Photo principale 4/5 (environ 40 % de la largeur du collage), `rotate=2`, ruban en haut. Secondaire 3/2 qui chevauche le coin haut droit, `rotate=-3`. Secondaire 1/1 en bas, `rotate=4`. Superpositions gérées par `z-index`, jamais par `position: absolute` hors de la grille (pas de débordement).
- Bande Olive déchirée derrière le collage (≈ 8 % de la surface), un petit fragment Rust déchiré dans un coin (≈ 2 %).
- Sommaire : `PaperSheet tone="paper"`, colonnes 6 à 9, bas. Bloc signature Ink et badge : colonnes 10 à 12, bas.
- Grands vides assumés : la page ne doit pas être aussi chargée que le moodboard.

### 9.2 Tablette (640 à 1023 px)
- Masthead, puis bloc titre pleine largeur (`--step-4` plus petit via le clamp).
- Collage sur une rangée : photo principale + une secondaire (la troisième est masquée).
- Sommaire en deux colonnes, puis signature et badge côte à côte.

### 9.3 Mobile (< 640 px)
- Masthead `compact`.
- « 2027 — » puis la phrase, soulignement Rust.
- Photo principale à ~88 % de la largeur, `rotate=1.5`, ruban ; une secondaire 1/1 plus petite qui chevauche son coin bas gauche. L'annotation passe sous les photos.
- Sommaire en liste pleine largeur.
- Bloc signature Ink pleine largeur, badge dessous, puis « Begin reading ».
- Rotations limitées à ±2° ; aucun élément ne dépasse de l'écran à 360 px.

## 10. Mouvement

- À l'arrivée : les feuilles et tirages apparaissent en fondu + translation de 8 px, `--dur-enter`, décalage de 60 ms entre éléments, en CSS pur.
- Survol : voir 7.1 et 7.2.
- `prefers-reduced-motion: reduce` : aucune animation ni transition.
- Pas de parallax, pas de mouvement permanent.

## 11. Accessibilité et performance

- Un seul `<h1>`, landmarks `header`, `main`, `nav`, `footer`. Lien d'évitement vers le sommaire.
- Focus visible partout : contour Rust 2 px, décalage 3 px.
- Ordre du DOM = ordre de lecture de la section 9, indépendamment de la grille.
- Décor (ruban, grain, code-barres, coups de pinceau, bandes) en `aria-hidden="true"`.
- Aucun JS client sur `/`. Poids de la page hors photos < 250 Ko (polices comprises).
- La première photo réelle a `loading="eager"` et `fetchpriority="high"`, les autres `lazy`.

## 12. Fichiers attendus

- `src/styles/tokens.css`, `src/styles/base.css` (reset léger, typographie, grain, focus).
- `src/components/` : les composants de la section 7.
- `src/layouts/BaseLayout.astro`.
- `src/data/cover.yml` + validation dans `src/lib/cover.ts`.
- `src/pages/index.astro` réécrite (la page de contrôle est supprimée ; garder un lien texte discret « Journal (contrôle) » vers la liste brute des réalisations si utile au lot 2, sinon le retirer).
- `.pages.yml` : ajout de l'entrée « Couverture ».
- Pages chapitres de contrôle : passent sur `BaseLayout` (polices, couleurs, grain), sans autre design.

## 13. Critères d'acceptation

1. `npx astro check` et `npm run build` passent.
2. Aucun code couleur hors de `tokens.css` (test : recherche de `#[0-9a-fA-F]{3,8}` et `rgb(` dans `src/`, en excluant `tokens.css` et les ombres dérivées d'Ink).
3. Au plus 4 familles de polices chargées, et uniquement les graisses de la section 5.
4. Sans photo dans `cover.yml`, les 3 cadres affichent « PLACEHOLDER — photo à venir » de manière lisible. Avec une photo `personnelle` ajoutée depuis l'admin, elle remplace le placeholder après le déploiement.
5. Aucun débordement horizontal à 360, 390, 820, 1280 et 1440 px.
6. La mise en page change réellement entre mobile, tablette et ordinateur (section 9), sans être une simple réduction.
7. Navigation clavier complète : lien d'évitement, sommaire, « Begin reading » ; focus toujours visible.
8. Lighthouse mobile sur la page publiée : Accessibilité ≥ 95, Performance ≥ 90, Bonnes pratiques ≥ 95.
9. Sous `prefers-reduced-motion`, aucune animation.
10. 0 octet de JavaScript client sur `/` (vérifier `dist/index.html`).
11. Aucun slogan du moodboard, aucune image générée, aucun 8e pilier.
12. Les liens du sommaire mènent aux 6 pages chapitres avec le bon `base`.

## 14. Compte rendu attendu d'OpenCode

Format de `prompts/OPENCODE_IMPLEMENTATION_PROMPT.md`, plus :
- version d'Astro et méthode de chargement des polices retenue ;
- résultats Lighthouse ;
- écarts avec cette spec et pourquoi.

Captures à envoyer à Claude pour la revue visuelle :
1. couverture en 1440 px (écran entier) ;
2. couverture en 820 px ;
3. couverture en 390 px (pleine page, défilée) ;
4. un cadre placeholder en gros plan ;
5. le sommaire avec un lien au focus clavier ;
6. l'admin Pages CMS sur la nouvelle entrée « Couverture » ;
7. le résultat du test de bout en bout de la section 0.
