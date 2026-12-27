# 01 — Direction artistique

## Palette officielle
| Token | HEX | Usage |
|---|---|---|
| Paper | `#E9E2D5` | fond principal, papier naturel |
| Ink | `#191916` | texte, structure, surfaces sombres |
| Olive | `#68715A` | nature, calme, accent secondaire |
| Rust | `#A64D35` | accent énergique rare |
| Sand | `#D2B98C` | détails chaleureux |

Proportions indicatives : 55 % Paper, 20 % Ink, 12 % photographie/textures, 8 % Olive, 5 % Rust et Sand. Ne pas chercher à afficher toutes les couleurs dans chaque section.

## Typographies
- **Cormorant Garamond** : titres expressifs, citations, phrases émotionnelles, grands titres éditoriaux.
- **Space Grotesk** : navigation, corps, labels, titres fonctionnels, boutons.
- **JetBrains Mono** : dates, numéros d'édition, métadonnées, annotations et indicateurs.

Contraste recherché : serif expressive + sans-serif contemporaine + mono technique. Limiter les graisses et tailles pour conserver une hiérarchie lisible.

## Langage graphique
- Papier naturel, bords déchirés ponctuels, feuilles superposées.
- Photographies de formats et orientations variés.
- Ruban adhésif, notes manuscrites, annotations marginales, légendes de magazine.
- Grain de papier, bruit de photocopie et grain photo subtil.
- Grilles asymétriques, colonnes éditoriales, grands titres et espaces vides.
- Ombres réalistes et discrètes pour donner de la profondeur aux couches.

## Composition
La composition doit sembler construite par un directeur artistique, pas générée par un template. Chaque section peut avoir sa propre composition, mais doit rester dans le même système visuel. Éviter les cartes identiques répétées.

## À éviter absolument
- Noir et or façon site de coaching.
- Dégradés SaaS bleu/violet, glassmorphism, néons.
- Cartes arrondies répétées partout.
- Icônes décoratives génériques.
- Photographies corporate de banques d'images.
- Effets de mouvement permanents ou parallax excessif.
- Texture trop forte qui nuit à la lecture.
- Esthétique sombre dominante : le papier clair doit rester majoritaire.

## Micro-textes éditoriaux possibles
`ISSUE Nº 001` · `2027 EDITION` · `PERSONAL ARCHIVE` · `NOTES FROM THE PROCESS` · `A WORK IN PROGRESS` · `JANUARY — DECEMBER 2027`

## CSS tokens de départ
```css
:root {
  --color-paper: #E9E2D5;
  --color-ink: #191916;
  --color-olive: #68715A;
  --color-rust: #A64D35;
  --color-sand: #D2B98C;

  --font-editorial: "Cormorant Garamond", serif;
  --font-display: "Space Grotesk", sans-serif;
  --font-mono: "JetBrains Mono", monospace;
}
```
