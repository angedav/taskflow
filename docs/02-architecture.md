# TaskFlow - Architecture Technique

## 1. Vue d'ensemble
TaskFlow repose sur une architecture web 3 couches simple et évolutive :
- **Frontend (`public/`)** : Interface web statique (HTML/CSS/JS) servie directement par Express, avec compteurs en temps réel (`Total`, `À faire`, `Terminées`), filtres par statut, recherche instantanée, édition du titre, priorités (`Haute`, `Moyenne`, `Basse`) et dates d'échéance avec indicateur de retard.
- **Backend (`src/server.js`)** : Serveur Node.js + Express exposant une API REST JSON sous `/api/*`.
- **Persistance des données** :
  - *Phase actuelle (MVP)* : fichier JSON local (`data/tasks.json`) lu et écrit via les modules natifs `fs` et `path` de Node.js.
  - *Phase en cours (Cible SQL)* : base de données relationnelle **SQLite** locale (`data/taskflow.db`) conforme à l'évolution du schéma `docs/schema.sql`.

## 2. Arborescence actuelle du projet
```text
taskflow/
├── data/
│   └── tasks.json          # Stockage JSON actuel (sera remplacé par taskflow.db)
├── docs/
│   ├── 01-prd.md           # Cadrage produit et fonctionnalités
│   ├── 02-architecture.md  # Ce document
│   └── schema.sql          # Schéma SQL cible
├── public/
│   ├── index.html          # Structure de l'interface (formulaire, compteurs, filtres, recherche, liste)
│   ├── style.css           # Mise en page, badges de priorité et alerte de retard
│   └── app.js              # Logique client (appels fetch vers l'API, filtrage, recherche, rendu)
├── src/
│   └── server.js           # Serveur Express, API CRUD et persistance
├── .env                    # Variables d'environnement locales (non versionné)
├── .gitignore              # Fichiers exclus de Git
├── GEMINI.md               # Règles du projet pour l'assistant IA
└── package.json            # Dépendances (express, dotenv) et scripts npm