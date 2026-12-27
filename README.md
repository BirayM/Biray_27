# THE MAKING OF ME — 2027
## Knowledge base for Claude Pro + OpenCode

Cette base est la référence produit, éditoriale et visuelle du site personnel **THE MAKING OF ME — 2027**.

### Workflow de travail
- **Claude Pro** : directeur produit, directeur artistique, analyste UX et rédacteur des spécifications.
- **Utilisateur** : arbitre, valide les choix et transmet les spécifications.
- **OpenCode + Gemini** : agent d'implémentation dans le terminal, chargé de modifier le code, lancer les tests et produire les captures.
- **GitHub** : versionnement et hébergement final via GitHub Pages.

---

### Démarrage rapide (Local)

#### Prérequis
- Node.js LTS `v22.12.0+` (testé avec Node `v22.22.0`)
- npm `10.9.4+`

#### Installation
```bash
git clone git@github.com:BirayM/Biray_27.git
cd Biray_27
npm ci
```

#### Commandes disponibles
- `npm run dev` : Démarre le serveur de développement local (affiche également les réalisations avec `draft: true`).
- `npm run check` : Vérifie les types Astro et TypeScript en mode strict.
- `npm run test` : Lance la suite de tests automatisés (vérification schéma, synchronisation `.pages.yml` / `chapters.yml`, tests d'échec au build).
- `npm run build` : Compile le site statique dans `dist/` (filtre automatiquement tous les brouillons `draft: true`).
- `npm run preview` : Prévisualise localement le build de production généré dans `dist/`.

---

### Administration des contenus

Le site peut être alimenté de deux façons : via l'admin web Pages CMS (recommandé sur mobile et ordinateur) ou directement par fichier Markdown.

#### 1. Via l'admin web Pages CMS
1. Rendez-vous sur [Pages CMS](https://pagescms.org) et connectez-vous avec votre compte GitHub.
2. Ouvrez le dépôt `BirayM/Biray_27`.
3. Cliquez sur **Réalisations** pour créer ou modifier une entrée :
   - Renseignez le **Titre** (3 à 90 caractères).
   - Indiquez la **Date** (comprise entre le 2026-12-01 et le 2027-12-31).
   - Choisissez le **Chapitre** correspondant.
   - Sélectionnez le **Type** (`realisation`, `etape`, `reflexion`).
   - Rédigez le **Résumé** (280 caractères max).
   - Téléversez vos photos dans `Photos` (automatiquement rangées dans `src/assets/photos/`).
   - Ajoutez éventuellement un lien de preuve `https://...` et une note longue en Markdown.
4. Enregistrez : Pages CMS crée automatiquement un commit sur la branche `main`.

#### 2. Via ajout manuel d'un fichier Markdown
Créez un fichier dans `src/content/entries/AAAA-MM-JJ-mon-titre.md` :

```markdown
---
title: "Titre de la réalisation"
date: 2027-02-15
chapter: the-builder
kind: realisation
summary: "Court résumé de la réalisation ou de l'étape franchie."
photos:
  - src: /src/assets/photos/the-builder/ma-photo.jpg
    alt: "Description précise de l'image"
    caption: "Légende optionnelle"
    source: personnelle
link: https://github.com/mon-projet
featured: false
draft: false
---

Texte long optionnel en Markdown avec le détail de la démarche.
```

---

### Règle de vérité sur les photos (Docs 05)
- **`personnelle`** : STRICTEMENT réservé aux photos authentiques fournies par l'utilisateur. Ne jamais classifier une image issue d'une banque d'images ou d'une IA sous ce statut.
- **`editoriale`** : Images éditoriales choisies et documentées dont les droits sont vérifiés.
- **`placeholder`** : Images temporaires ou de maquette.

#### Respect de la vie privée & droit à l'image sur dépôt public
Sur un site public, éviter de publier des photographies où des personnes tierces sont nettement identifiables sans leur consentement préalable explicite. Les photos de lieux ou scènes d'ambiance où les personnes apparaissent de dos, lointaines ou non reconnaissables sont acceptables.

---

### Intentions 2027 (`src/data/intentions.yml`)
Les intentions décrivent les caps visés pour l'année. Elles sont formulées au futur ou à l'infinitif (ex. *"Construire un système..."* ou *"Je viserai..."*). Chaque intention possède un identifiant unique (kebab-case) et peut être reliée à des réalisations concrètes du même chapitre.

---

### Publication & Pipeline GitHub Actions

À chaque `push` sur la branche `main` :
1. **Job `strip-metadata`** : Analyse les photos dans `src/assets/photos/`, supprime toutes les métadonnées sensibles (dont coordonnées GPS) tout en préservant l'orientation avec `exiftool`, puis commite les fichiers nettoyés sur `main`.
2. **Job `build`** : Lance `npm ci`, `npx astro check`, `npm run build` et `npm run test`. Si une photo référencée est manquante ou si une règle de schéma est violée (ex. intention incohérente avec le chapitre), le build échoue immédiatement.
3. **Job `deploy`** : Déploie l'artéfact `dist/` sur **GitHub Pages**.

#### Configuration GitHub requise (Unique)
Dans les paramètres du dépôt GitHub (`Settings` → `Pages`) :
- **Source** : `GitHub Actions`.

---

### Ordre de lecture documentaire
1. `docs/00_PROJECT_BRIEF.md`
2. `docs/01_ART_DIRECTION.md`
3. `docs/02_CONTENT_AND_GOALS.md`
4. `docs/03_UX_AND_INTERACTION.md`
5. `docs/04_TECHNICAL_PRINCIPLES.md`
6. `docs/05_ASSET_GUIDE.md`
7. `docs/06_DECISION_LOG.md`
8. `prompts/CLAUDE_PRO_SYSTEM_PROMPT.md`
9. `prompts/OPENCODE_IMPLEMENTATION_PROMPT.md`
10. `prompts/LOT-00_format-des-donnees-et-admin.md`
11. `prompts/LOT-01_systeme-de-design-et-couverture.md`
12. `prompts/LOT-01b_corrections-couverture.md`
13. `prompts/LOT-02_pages-chapitres.md`
