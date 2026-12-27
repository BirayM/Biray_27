# 04 — Principes techniques et architecture

## Principe prioritaire
Le dépôt et son architecture existante sont la source de vérité. Avant toute proposition, OpenCode doit auditer le dépôt : fichiers, framework, scripts, dépendances, conventions, build, routes, assets et configuration GitHub Pages.

**Ne pas migrer de framework ou réécrire le projet sans justification mesurable et validation humaine.**

## Cible de livraison
- Site statique compatible avec GitHub Pages, sauf contrainte existante démontrant le contraire.
- Build reproductible.
- Déploiement via GitHub Actions si adapté au dépôt.
- Chemins d'assets compatibles avec le nom du dépôt et le `base path`.
- HTTPS, responsive, performance et accessibilité.
- README avec commandes locales et procédure de publication.

## Qualités d'architecture
- Composants réutilisables sans abstraction excessive.
- Contenus séparés du rendu lorsque cela simplifie les mises à jour.
- Tokens de design centralisés.
- Styles cohérents et maintenables.
- Dépendances limitées.
- Images organisées par thème et optimisées.
- Pas de backend ou de base de données si le besoin ne le justifie pas.

## Architecture conceptuelle (à adapter à l'existant)
```text
project/
├── public/
│   └── images/
│       ├── personal/
│       ├── editorial/
│       ├── spirituality/
│       ├── technology/
│       ├── education/
│       ├── fitness/
│       ├── entrepreneurship/
│       ├── africa/
│       └── textures/
├── src/
│   ├── components/
│   ├── sections/
│   ├── styles/
│   ├── data/
│   └── assets/
├── .github/
│   └── workflows/
├── README.md
└── fichiers de configuration existants
```
Cette arborescence est une proposition logique, pas une obligation de déplacer les fichiers du dépôt actuel.

## Définition de terminé
- Build et tests existants passent.
- Aucun lien ou asset cassé.
- Affichage vérifié sur desktop, tablette et mobile.
- Pas de débordement horizontal.
- Les contenus ne présentent pas d'ambition comme un résultat acquis.
- Les règles visuelles de `01_ART_DIRECTION.md` sont respectées.
- La documentation de lancement et déploiement est à jour.

## Processus d'implémentation
1. Audit du dépôt et rapport sans modification.
2. Proposition d'architecture incrémentale.
3. Validation humaine.
4. Système de design et prototype de couverture uniquement.
5. Capture d'écran et revue visuelle.
6. Validation de la couverture.
7. Développement progressif des chapitres.
8. QA responsive, accessibilité, performance et GitHub Pages.
