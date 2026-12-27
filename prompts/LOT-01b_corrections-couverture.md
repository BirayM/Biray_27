# LOT 1b — Corrections de la couverture (revue du 27/12/2026)

> Spécification pour OpenCode. À appliquer sur le lot 1 existant, sans refonte. Référence : `specs/LOT-01_systeme-de-design-et-couverture.md`.
> Revue faite sur deux captures ordinateur (couverture défilée, gros plan du collage). Le haut de page (masthead), la tablette et le mobile n'ont pas encore été vus.

## Priorité 1 — À corriger avant toute autre chose

### C1. « 2027 — » doit être en Cormorant Garamond
- Constat : le grand « 2027 — » est rendu en Space Grotesk, et le tiret long est un pavé épais.
- Attendu (spec lot 1 §5 et §9) : `font-family: var(--font-editorial)`, graisse 600, `--step-4`, interlignage 0.9, tiret cadratin « — » dessiné par la police (pas un élément CSS).
- Vérifier aussi que Cormorant 600 est bien chargé et préchargé (onglet Réseau) : si la police manque, le repli doit être une serif, jamais la sans.
- Acceptation : capture où les « 2 » ont l'empattement et le contraste de trait de Cormorant, comme dans la phrase en italique dessous.

### C2. Le texte du bloc signature est coupé
- Constat : « NOT JUST DREAMING. » et « BECOMING. » touchent le bord déchiré gauche, qui mange les premières lettres.
- Attendu : marge intérieure ≥ `--space-5` sur tous les côtés, et le masque déchiré ne s'applique qu'au fond (pseudo-élément), jamais au texte.
- Format plus compact : largeur ≈ colonnes 10 à 12 (spec §9.1), texte sur 2 lignes, « BECOMING. » plus grand que la première ligne, comme aujourd'hui.
- Acceptation : aucune lettre coupée à 1280 et 1440 px.

### C3. Le collage photo est trop dispersé
- Constat : les trois cadres ont presque la même taille, se touchent à peine et laissent un grand vide entre eux et à droite. La photo principale ne domine pas.
- Attendu :
  - photo principale 4/5 ≈ 48 % de la largeur du collage, alignée en haut sur le haut du bloc titre, `rotate: 2deg`, ruban en haut ;
  - cadre 3/2 qui **chevauche** le coin haut droit de la principale d'environ 15 % de sa largeur, `rotate: -3deg`, ruban en haut à droite ;
  - cadre 1/1 qui chevauche le coin bas gauche de la principale, `rotate: 4deg` ;
  - le collage tient dans une zone compacte (colonnes 7 à 12, même hauteur que le bloc titre), sans trou au milieu.
- Acceptation : sur la capture 1440 px, les trois cadres forment un seul groupe superposé, lisible comme un collage, et les étiquettes PLACEHOLDER restent entièrement visibles.

## Priorité 2 — Composition

### C4. La bande Olive doit être une feuille déchirée derrière le collage
- Constat : rectangle plat aux bords nets, posé comme un bloc à part.
- Attendu : `PaperSheet tone="olive"` avec au moins deux bords déchirés, placé **derrière** la photo principale et le cadre 3/2 (z-index inférieur), dépassant d'environ 10 % autour d'eux, `rotate: -1.5deg`.

### C5. Le fragment Rust ne doit pas flotter seul
- Constat : carré Rust isolé à droite, sans lien avec le reste.
- Attendu : petit fragment déchiré (≈ 2 % de la surface) accroché à un élément, par exemple dépassant derrière le coin haut gauche du bloc signature, ou derrière le coin bas droit du cadre 1/1.

### C6. L'annotation doit désigner la photo principale
- Constat : « a work in progress » est loin sous le collage, et la flèche pointe vers le vide.
- Attendu : placée juste à gauche ou sous la photo principale, à moins de `--space-4` du cadre, `rotate: -3deg`, flèche orientée vers la photo.

### C7. Le sommaire reprend la place prévue
- Constat : la feuille « The Pillars » occupe toute la moitié gauche, sous le titre, et la page se lit comme deux colonnes empilées.
- Attendu (spec §9.1) : sommaire en bas, colonnes 6 à 9 environ, à cheval entre la zone titre et la zone collage. « Begin reading » et le sommaire se partagent la rangée du bas avec le bloc signature et le badge. La feuille reçoit un bord déchiré (haut) et un morceau de ruban.
- Acceptation : le premier écran à 1440 × 900 montre le masthead, le titre, le collage et le haut du sommaire, sans grand vide en bas à droite.

## Priorité 3 — Finitions

- **C8.** Badge : écrire « Nº » avec l'indicateur ordinal (U+00BA), pas le signe degré « ° ».
- **C9.** Soulignement Rust : tracé plus irrégulier (épaisseur variable, léger retour à droite), longueur ≈ 70 % de la phrase, pas toute la largeur.
- **C10.** « Begin reading » : passer d'un bouton plein à un lien éditorial (Space Grotesk 500, flèche, filet Rust de 2 px dessous), pour éviter l'effet bouton d'application. Cible tactile ≥ 44 px conservée.

## Reste du lot 1 à fournir (non vu dans la revue)

- Capture 1440 px **non défilée** (masthead visible).
- Captures 820 px et 390 px (pleine page).
- Le sommaire avec un lien au focus clavier.
- L'admin Pages CMS avec l'entrée « Couverture », et le résultat du test de bout en bout de la section 0 du lot 1 (réalisation brouillon + photo depuis le téléphone, GPS retiré).
- Le compte rendu d'OpenCode avec les résultats Lighthouse.

## Critères d'acceptation du lot 1b

1. C1 à C7 corrigés et visibles sur des captures à 1440 et 1280 px.
2. Aucune régression sur les critères du lot 1 (build, contraste, 0 JS client, pas de débordement à 360 px).
3. Les corrections C3 à C7 ont leur équivalent recomposé sur tablette et mobile (spec §9.2 et §9.3), pas seulement sur ordinateur.
