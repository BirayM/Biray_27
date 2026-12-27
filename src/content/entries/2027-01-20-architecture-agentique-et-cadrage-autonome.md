---
title: "Architecture agentique et cadrage autonome"
date: '2027-01-20'
chapter: the-builder
kind: realisation
summary: "Définition d'un pipeline d'IA agentique : specify, plan, tasks et verifier avec Gemini CLI et Claude."
photos:
  - src: /src/assets/photos/personal/biray-builder-agentic-diagram.jpg
    alt: "Diagramme de workflow IA agentique et fenêtre Claude affichés sur le moniteur de build"
    source: personnelle
  - src: /src/assets/photos/personal/biray-builder-pipeline-cicd.jpg
    alt: "Pipeline GitHub Actions en YAML dans l'éditeur VSCode pour l'orchestration des agents"
    source: personnelle
  - src: /src/assets/photos/personal/biray-builder-boot-error.jpg
    alt: "Écran d'incident de démarrage HP Boot Device Not Found survenu lors des tests de lab"
    source: personnelle
featured: true
draft: false
intention: the-builder-2
---

Construire un système agentique robuste ne se résume pas à empiler des prompts. Il faut structurer un cadre rigoureux où chaque étape est vérifiable et testable.

Sur l'écran de travail, la boucle de cadrage s'articule en phases claires :
1. **Specify** : définir précisément le besoin et les critères de succès.
2. **Feature check & Clarify** : identifier les dépendances et lever les ambiguïtés.
3. **Plan & Tasks** : découper en unités de travail atomiques.
4. **Analyze & Verifier** : valider le comportement par les tests automatisés avant tout merge.

Lorsque le matériel lâche en plein lab (erreur *Boot Device Not Found*), c'est aussi un rappel salutaire : tout système distribué doit tolérer les pannes, prévoir la redondance et être reproductible par du code d'infrastructure versionné.
