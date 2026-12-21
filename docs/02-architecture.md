# TaskFlow - Architecture Technique

## 1. Vue d'ensemble
TaskFlow repose sur une architecture web 3 couches simple, sécurisée et évolutive :
- **Frontend (`public/`)** : Interface web statique (HTML/CSS/JS) servie directement par Express. Elle gère l'authentification (onglets *Connexion / Inscription*, barre utilisateur, déconnexion, session persistée dans `localStorage`), les compteurs en temps réel (`Total`, `À faire`, `Terminées`), les filtres par statut, la recherche instantanée, l'édition du titre, les priorités (`Haute`, `Moyenne`, `Basse`) et les dates d'échéance avec indicateur de retard.
- **Backend (`src/server.js`)** : Serveur Node.js + Express exposant une API REST JSON pour l'authentification (`/api/auth/*`) et la gestion des tâches (`/api/tasks/*`), protégée par le middleware `requireAuth` (vérification de token JWT).
- **Persistance des données (`data/taskflow.db`)** : Base de données relationnelle **SQLite** locale pilotée par `better-sqlite3`, initialisée automatiquement au démarrage depuis `docs/schema.sql`.

## 2. Arborescence du projet
```text
taskflow/
├── data/
│   └── taskflow.db         # Base de données SQLite locale (ignorée par Git)
├── docs/
│   ├── 01-prd.md           # Cadrage produit et fonctionnalités
│   ├── 02-architecture.md  # Ce document
│   └── schema.sql          # Schéma relationnel SQL (tables users et tasks)
├── public/
│   ├── index.html          # Interface (authentification, formulaire, compteurs, filtres, recherche, liste)
│   ├── style.css           # Mise en page, onglets auth, badges de priorité et alerte de retard
│   └── app.js              # Logique client, gestion du token JWT (apiFetch) et rendu dynamique
├── src/
│   └── server.js           # Serveur Express, routes Auth/CRUD, SQLite et middleware requireAuth
├── .env                    # Variables d'environnement locales (PORT, JWT_SECRET - non versionné)
├── .gitignore              # Fichiers exclus de Git
├── GEMINI.md               # Règles du projet pour l'assistant IA
└── package.json            # Dépendances (express, dotenv, better-sqlite3, bcryptjs, jsonwebtoken)