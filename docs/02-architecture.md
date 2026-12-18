# TaskFlow - Architecture Technique

## 1. Vue d'ensemble
TaskFlow repose sur une architecture simple et évolutive en 3 couches :
- **Frontend (à venir à l'Étape 4)** : Interface web légère (HTML/CSS/JS) servie par Express depuis un dossier `public/`.
- **Backend (API REST)** : Serveur Node.js + Express (`src/server.js`) exposant des routes JSON sous `/api/*`.
- **Persistance des données** :
  - *Phase actuelle (MVP)* : tableau en mémoire dans `src/server.js`.
  - *Phase suivante* : base de données relationnelle conforme au schéma `docs/schema.sql`.

## 2. Arborescence actuelle du projet
```text
taskflow/
├── docs/
│   ├── 01-prd.md           # Cadrage produit et fonctionnalités
│   ├── 02-architecture.md  # Ce document
│   └── schema.sql          # Schéma SQL cible (users, tasks)
├── src/
│   └── server.js           # Point d'entrée du serveur Express et routes API
├── .env                    # Variables d'environnement locales (non versionné)
├── .gitignore              # Fichiers exclus de Git
├── GEMINI.md               # Règles du projet pour l'assistant IA
└── package.json            # Dépendances et scripts 