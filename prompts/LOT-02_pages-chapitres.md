# LOT 2 — Pages chapitres (+ points restants du lot 1)

> Spécification pour OpenCode. Projet : **THE MAKING OF ME — 2027**.
> Prérequis : lots 0, 1 et 1b. Références : `docs/01` à `docs/05`, `specs/LOT-01_systeme-de-design-et-couverture.md`, `specs/LOT-01b_corrections-couverture.md`.
> Ordre : d'abord la partie A (corrections couverture), puis la partie B (chapitres). Une seule PR ou deux commits distincts.

---

## PARTIE A — Points restants du lot 1

Revue de la capture ordinateur du 27/12/2026 (couverture avec photos réelles). Ce qui est réussi et ne doit pas régresser : masthead, « 2027 » en Cormorant, collage superposé avec ruban, soulignement Rust, lien « Begin reading ».

### A1. Le « 7 » descend dans la phrase
- Constat : Cormorant utilise par défaut des chiffres elzéviriens ; la jambe du « 7 » descend et touche « become ».
- Attendu : `font-variant-numeric: lining-nums;` sur le titre (et sur tous les chiffres en Cormorant du site). Espace vertical entre « 2027 — » et la phrase ≥ `--space-4`.

### A2. L'annotation chevauche le texte et la photo
- Constat : « a work in progress » est posée sur la fin de la phrase (« said I ») et sur la photo principale.
- Attendu : dans un espace libre, sans recouvrir aucun texte ni visage : sous la photo principale (côté gauche du cadre 1/1) ou dans la marge entre le bloc titre et le collage, flèche vers la photo principale. Test : aucune intersection entre la boîte de l'annotation et celles du `<h1>` et des `PhotoFrame`.

### A3. Le bloc signature coupe encore ses lettres (C2 non corrigé)
- Constat : le « N » de « NOT » et le « B » de « BECOMING. » sont rognés par le bord déchiré gauche.
- Attendu : le masque déchiré est appliqué à un pseudo-élément de fond, le texte est dans un conteneur avec `padding-inline: var(--space-5)`. Aucune lettre coupée à 1280, 1440 et 390 px.

### A4. Olive et Rust ont disparu (C4 et C5 non appliqués)
- Constat : la couverture n'a plus aucune surface Olive ni fragment Rust (hors soulignement). La palette cible prévoit ≈ 8 % d'Olive.
- Attendu : feuille Olive déchirée **derrière** la photo principale et le cadre de droite (z-index inférieur), dépassant d'environ 10 % ; petit fragment Rust déchiré accroché derrière un coin du bloc signature.

### A5. La rangée du bas est déséquilibrée
- Constat : grand vide à gauche sous « Begin reading », sommaire décalé vers le centre, feuille du sommaire sans fond visible.
- Attendu (≥ 1024 px) : rangée du bas alignée en haut ; sommaire colonnes 2 à 7 sur `PaperSheet tone="light"` visible (fond, ombre, bord haut déchiré, ruban) avec `rotate: -0.5deg` ; bloc signature + badge colonnes 8 à 11. « Begin reading » reste sous la phrase.

### A6. « Nº »
- Le badge affiche toujours « N° » (signe degré). Remplacer par « Nº » (U+00BA) dans le code source, pas par CSS.

### A7. Photos de couverture
- Remplir un `alt` utile pour chaque photo (ce qu'on voit, pas « photo de moi »). Le build doit déjà l'exiger : vérifier.
- Règle d'usage à documenter dans le README : sur un site public, éviter les photos où d'autres personnes sont reconnaissables sans leur accord. La photo de lieu actuelle (personnes de dos, petites) est acceptable.

### A8. Éléments dus depuis le lot 1 (à fournir avec ce lot)
1. Couverture en 820 px et en 390 px, pleine page.
2. Sommaire avec un lien au focus clavier.
3. Test de bout en bout de l'admin : une réalisation `draft: true` créée depuis le téléphone avec une photo, absente en production, `exiftool -gps:all` vide sur la photo commitée ; puis suppression. Préciser si les photos de couverture ont été ajoutées via l'admin.
4. Résultats Lighthouse mobile de la couverture.
5. Compte rendu OpenCode des lots 1, 1b et 2.

---

## PARTIE B — Pages chapitres

### B1. Objectif
Chaque chapitre devient une double page de magazine : une ouverture propre au chapitre, ses intentions 2027 (formulées comme des intentions), puis le fil des réalisations datées, qui montre l'évolution au fil de l'année. Plus une page par réalisation, et une visionneuse d'images.

### B2. Décisions

| Décision | Statut |
|---|---|
| Une page par chapitre `/chapters/<slug>/` + une page par réalisation `/journal/<slug>/` | Proposé |
| Intentions dans un fichier dédié, réalisations reliables à une intention | Proposé |
| Pas de pourcentage d'avancement : on compte des traces (réalisations liées) et on affiche la dernière date | Proposé (docs/03 : indicateurs seulement si leur sens est clair) |
| Seul JavaScript client autorisé : la visionneuse d'images, < 4 Ko, sans dépendance | Proposé |

### B3. Évolution du modèle de données

#### `src/data/intentions.yml` (nouveau, `list: true` dans Pages CMS)
```yaml
- id: inner-world-silence
  chapter: inner-world
  text: ""          # rédigé par l'utilisateur, au futur ou à l'infinitif
  horizon: ""       # optionnel, ex. "T2 2027 (prévision)"
  order: 1
```
- Validation : `id` unique (kebab-case), `chapter` ∈ slugs, `text` 10 à 160 caractères, au plus 5 intentions par chapitre.
- Le fichier peut être vide : la page affiche alors l'état vide B6.
- Retirer le champ `intentions` de `chapters.yml` (il est vide, pas de migration de contenu).
- Garde-fou de formulation : le build émet un **avertissement** (pas une erreur) si un `text` contient « j'ai », « atteint », « réussi », « obtenu », « terminé », pour rappeler qu'une intention n'est pas un résultat.

#### Réalisations : champ optionnel `intention`
- `intention: <id>` (référence vers `intentions.yml`). Validation : l'intention existe **et** appartient au même `chapter` que la réalisation, sinon échec du build.

#### `chapters.yml` : champs ajoutés
```yaml
  layout: a          # a | b | c, voir B5
  tone: olive        # paper | olive | ink | sand : teinte de la feuille d'ouverture
  opener:            # photo d'ouverture, optionnelle
    src: ""
    alt: ""
    source: placeholder
  note: ""           # annotation manuscrite optionnelle, mots de l'utilisateur
```
Valeurs initiales : inner-world `a`/`olive`, the-builder `c`/`ink`, the-next-chapter `b`/`paper`, body-and-discipline `a`/`sand`, own-something `b`/`paper`, beyond-myself `c`/`olive`.

#### `.pages.yml`
- Nouvelle entrée `type: file` « Intentions » sur `src/data/intentions.yml` (`list: true`), avec `chapter` en `select` des 6 slugs.
- Réalisations : champ `intention` de type `reference` vers ce fichier (afficher `text`, enregistrer `id`). Si la référence vers un fichier `list: true` ne fonctionne pas dans la version de Pages CMS, utiliser un `string` avec description, et le signaler.
- Chapitres : ajouter `layout`, `tone`, `opener` (objet image + alt + source), `note`.

### B4. Structure d'une page chapitre

Ordre du DOM :
1. `Masthead compact` + lien « Contents » (vers le sommaire de la couverture) + « ← Cover ».
2. **Ouverture** (B5) : numéro mono « Nº 01 — 06 » (lining), titre `<h1>` Cormorant 600 `lang="en"`, sous-titre Space Grotesk, thème en Cormorant italique `--step-2` comme chapeau, photo d'ouverture (`PhotoFrame`), annotation `note` si présente. Sous le titre, en mono, seulement s'il y a au moins une réalisation : « 7 traces · dernière le 12 mars 2027 ».
3. **Intentions** (B6).
4. **Notes from the process** : le fil des réalisations (B7).
5. **Pied de chapitre** : chapitre précédent / suivant (titre + sous-titre, sur petites feuilles déchirées), retour à la couverture.

### B5. Trois compositions d'ouverture (même système, pas de cartes identiques)

- **a — Titre à gauche, photo à droite** : feuille de la teinte `tone` sur colonnes 1 à 7 avec le titre, photo 4/5 colonnes 8 à 12 qui chevauche la feuille, ruban.
- **b — Photo à gauche, titre à droite** : grande photo 3/2 colonnes 1 à 7 inclinée de -2°, titre et chapeau colonnes 8 à 12 sur fond Paper, filet Rust sous le numéro.
- **c — Feuille pleine largeur** : feuille `tone` (Ink ou Olive) déchirée en haut et en bas, titre en Paper `--step-4` réduit, chapeau en Sand ; la photo est un tirage 1/1 scotché qui dépasse en bas à droite.

Texte sur feuille Olive : uniquement en Paper et ≥ 24 px (contraste 4,0:1). Texte sur feuille Ink : Paper ou Sand.
Tablette : a et b passent en titre au-dessus, photo dessous décalée ; c reste pleine largeur. Mobile : toutes en pile (numéro, titre, sous-titre, chapeau, photo à ~85 % de largeur inclinée de ±1,5°).

### B6. Bloc « Intentions 2027 »
- Titre « Intentions » (Cormorant 600 italique) + ligne mono « Ce que je vise en 2027. Pas encore ce que j'ai atteint. »
- Liste ordonnée par `order`. Chaque intention : texte en Space Grotesk `--step-1`, `horizon` en mono s'il existe, et à droite le compteur de traces liées (« 3 traces », « aucune trace pour l'instant ») avec la date de la dernière. **Pas** de case à cocher, de barre de progression ni de pourcentage.
- Un clic sur le compteur filtre le fil (B7) sur cette intention via un ancre (`#intention-<id>`) : sans JS, lien vers une section listant les traces de l'intention ; aucune obligation de filtrage dynamique.
- État vide : feuille Paper clair avec en Caveat « Intentions en cours d'écriture. » Pas de faux contenu.

### B7. Fil « Notes from the process »
- Regroupé par mois, du plus récent au plus ancien. En-tête de mois en mono capitales (« MARS 2027 ») avec un filet fin sur toute la largeur.
- La réalisation `featured: true` la plus récente s'affiche en tête du fil, en grand (photo principale large, titre Cormorant `--step-3`).
- Rendu selon `kind`, pour éviter des cartes identiques :
  - `realisation` : feuille Paper clair, date en mono, titre Cormorant 600 `--step-2`, résumé, photos en tirages scotchés (1 photo : à côté du texte ; 2-3 : petit collage superposé ; 4 et plus : 3 tirages + pastille « +N »), lien de preuve en mono « Voir la preuve ↗ » si `link`.
  - `etape` : ligne compacte sans feuille : date mono, puce Olive, titre Space Grotesk 500, résumé sur une ligne, vignette 1/1 si photo.
  - `reflexion` : bloc en Cormorant italique `--step-2`, sans cadre, date manuscrite en Caveat, filet Sand à gauche.
- Si l'entrée a une intention liée : petite étiquette mono « → <début du texte de l'intention> ».
- Si l'entrée a un corps Markdown : lien « Lire la note » vers `/journal/<slug>/`.
- Alternance gauche/droite des feuilles sur ordinateur (décalage de 1 à 2 colonnes) ; colonne unique sur mobile.
- État vide (aujourd'hui) : en Caveat, « Aucune trace pour l'instant. Ce chapitre se remplit au fil de 2027. » Pas d'exemples fictifs en production.

### B8. Page réalisation `/journal/<slug>/`
- Fil d'Ariane : chapitre → réalisation. Date, type, titre `<h1>`, résumé en chapeau, toutes les photos (collage puis grille), légendes, corps Markdown (largeur ≤ 68 caractères), lien de preuve, intention liée.
- Navigation précédente / suivante **dans le même chapitre**, et retour au chapitre.
- `<title>` : « <titre> — The Making of Me 2027 ».

### B9. Visionneuse d'images
- Toute photo réelle s'ouvre en grand. Sans JS : lien vers la version grande taille. Avec JS : `<dialog>` natif, image + légende, Échap pour fermer, flèches gauche/droite entre les photos de la même réalisation, focus rendu à la vignette à la fermeture, clic sur le fond pour fermer.
- Script en ligne ou module unique < 4 Ko, chargé uniquement sur les pages qui ont des photos. Aucune bibliothèque.
- Les placeholders ne s'ouvrent pas.
- Sous `prefers-reduced-motion`, pas d'animation d'ouverture.

### B10. Accessibilité et performance
- Un seul `<h1>` par page ; hiérarchie `h2` (Intentions, Notes from the process, mois en `h3`).
- Liens précédent/suivant avec texte explicite (« Chapitre suivant : The Builder »).
- Photos : `alt` obligatoire (déjà validé), `loading="lazy"` sauf photo d'ouverture.
- Aucun débordement horizontal à 360 px, y compris avec rotations et collages.
- Lighthouse mobile sur une page chapitre : Accessibilité ≥ 95, Performance ≥ 90.

### B11. Données de test
- Ajouter **en brouillon** (`draft: true`) 4 réalisations d'exemple dans `the-builder` couvrant les trois `kind`, une `featured`, une avec 4 photos placeholder, une liée à une intention d'exemple, sur deux mois différents. Plus 2 intentions d'exemple dans un fichier `src/data/intentions.sample.yml` chargé **uniquement en dev**.
- Ces exemples ne doivent jamais apparaître en production (`dist/` ne contient pas leurs titres).

### B12. Fichiers attendus (indicatif)
- `src/pages/chapters/[slug].astro`, `src/pages/journal/[slug].astro`
- `src/components/ChapterOpener.astro` (variantes a, b, c), `IntentionList.astro`, `EntryTimeline.astro`, `EntryRealisation.astro`, `EntryEtape.astro`, `EntryReflexion.astro`, `PhotoCluster.astro`, `ChapterPager.astro`, `Lightbox.astro`
- `src/data/intentions.yml`, `src/lib/intentions.ts`
- Mises à jour : `src/content.config.ts`, `src/data/chapters.yml`, `src/lib/chapters.ts`, `.pages.yml`, README.

### B13. Critères d'acceptation
1. `npx astro check` et `npm run build` passent ; une réalisation liée à une intention d'un autre chapitre fait échouer le build.
2. Les 6 pages chapitres existent, avec la composition a, b ou c attendue et une version mobile recomposée.
3. Aujourd'hui (0 réalisation, 0 intention), chaque chapitre affiche ses états vides honnêtes ; aucune donnée d'exemple en production.
4. En dev, les exemples B11 montrent : le regroupement par mois, la réalisation mise en avant, les trois rendus de `kind`, le collage 4 photos avec « +N », le compteur de traces d'une intention.
5. La visionneuse fonctionne au clavier et sans JS (lien direct).
6. Aucune barre de progression, case cochée ou pourcentage nulle part.
7. Aucun code couleur hors `tokens.css` ; textes Olive/Rust seulement ≥ 24 px.
8. Aucun débordement horizontal à 360, 390, 820, 1280, 1440 px.
9. Les points A1 à A7 sont corrigés.

### B14. Captures à envoyer à Claude
1. Couverture 1440 px (après partie A), 820 px, 390 px.
2. Une page chapitre de chaque composition (a, b, c) en 1440 px, et une en 390 px.
3. En dev : le fil de `the-builder` avec les exemples (1440 et 390 px).
4. Une page réalisation avec photos, et la visionneuse ouverte.
5. L'admin : formulaire « Intentions » et formulaire de réalisation avec le champ « intention ».
6. Les éléments dus de A8.
