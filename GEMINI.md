# GEMINI.md — Guide de travail (TaskFlow)

## 1. Le projet en 2 phrases
TaskFlow est une application web simple pour gérer ses tâches personnelles (ajouter, modifier, supprimer, filtrer et trier). Chaque utilisateur a son propre compte et ne voit que ses propres tâches.

## 2. Où trouver les informations avant de coder
Avant de modifier quoi que ce soit, lis les fichiers dans le dossier `docs/` :
- `docs/01-prd.md` : ce que l'application doit faire.
- `docs/02-architecture.md` : comment le projet est organisé.
- `docs/03-api-spec.md` : comment l'interface discute avec le serveur.
- `docs/schema.sql` : comment les données sont enregistrées.

## 3. Règles simples à respecter
- **Rester simple** : utilise du code basique et facile à lire (HTML, CSS, JavaScript standard), sans outils compliqués.
- **Expliquer clairement** : je suis débutant. Explique brièvement ce que tu fais avec des mots simples.
- **Confidentialité** : chaque utilisateur doit uniquement accéder à ses propres tâches. Ne touche jamais aux mots de passe secrets ni au fichier `.env`.
- **Propreté** : utilise la fenêtre de modification intégrée à la page pour éditer une tâche.

## 4. Notre façon de travailler
1. **Une seule étape à la fois** : ne fais que ce que je te demande dans mon message.
2. **Tester avant de finir** : vérifie que l'application démarre et fonctionne après chaque changement.
3. **Garder les documents à jour** : préviens-moi si un fichier de `docs/` doit être modifié.
4. **Sauvegarder** : propose une courte commande Git à la fin de chaque étape réussie.