# TaskFlow - Règles du projet

## Stack technique
- Backend : Node.js, Express, TypeScript
- Base de données : PostgreSQL (ou SQLite pour le démarrage local)
- Frontend : HTML/CSS/JS ou React (modulaire)

## Règles de sécurité & qualité
- Ne jamais écrire de secrets ou mots de passe en dur (toujours utiliser `.env`).
- Valider toutes les entrées utilisateur côté serveur.
- Utiliser des requêtes préparées (pas de concaténation SQL).
- Répondre avec du code clair, commenté et prêt à l'emploi.