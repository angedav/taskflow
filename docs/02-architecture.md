# TaskFlow - Architecture Technique

## 1. Vue d'ensemble
TaskFlow repose sur une architecture web 3 couches simple et évolutive :
- **Frontend (`public/`)** : Interface web statique (HTML/CSS/JS) servie directement par Express, avec compteurs en temps réel (`Total`, `À faire`, `Terminées`) et filtres par statut.
- **Backend (`src/server.js`)** : Serveur Node.js + Express exposant une API REST JSON sous `/api/*`.
- **Persistance des données (`data/tasks.json`)** :
  - *Phase actuelle (MVP)* : fichier JSON local lu et écrit via les modules natifs `fs` et `path` de Node.js.
  - *Phase suivante (cible)* : base de données relationnelle conforme au schéma `docs/schema.sql`.

## 2. Arborescence actuelle du projet
```text
taskflow/
├── data/
│   └── tasks.json          # Stockage persistant des tâches (généré automatiquement)
├── docs/
│   ├── 01-prd.md           # Cadrage produit et fonctionnalités
│   ├── 02-architecture.md  # Ce document
│   └── schema.sql          # Schéma SQL cible (users, tasks)
├── public/
│   ├── index.html          # Structure de l'interface (formulaire, compteurs, filtres, liste)
│   ├── style.css           # Mise en page et styles visuels
│   └── app.js              # Logique client (appels fetch vers l'API, filtrage, rendu)
├── src/
│   └── server.js           # Serveur Express, API CRUD et persistance JSON
├── .env                    # Variables d'environnement locales (non versionné)
├── .gitignore              # Fichiers exclus de Git
├── GEMINI.md               # Règles du projet pour l'assistant IA
└── package.json            # Dépendances (express, dotenv) et scripts npm