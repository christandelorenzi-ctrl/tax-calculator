Publie le projet actuel sur GitHub en suivant ces étapes dans l'ordre. Si une étape échoue, arrête-toi et explique le problème à l'utilisateur en français simple, sans jargon technique.

## Étape 1 — Vérifier si Git est initialisé

Vérifie si le dossier actuel est déjà un dépôt Git (présence d'un dossier `.git`).

- Si **non** : exécute `git init` puis `git add .` puis `git commit -m "Premier commit"`
- Si **oui** : passe à l'étape suivante

## Étape 2 — Vérifier si un dépôt GitHub existe déjà

Vérifie si une remote `origin` est déjà configurée avec `git remote -v`.

- Si **non** : crée un nouveau dépôt GitHub public avec `gh repo create` en utilisant le nom du dossier du projet, puis relie-le avec `git remote add origin`
- Si **oui** : passe à l'étape suivante

## Étape 3 — Pousser le code sur GitHub

1. Ajoute tous les fichiers modifiés : `git add .`
2. Crée un commit avec un message descriptif du type "Mise à jour du projet"
3. Pousse le code : `git push -u origin main` (ou `master` si c'est la branche par défaut)

## Étape 4 — Confirmer la publication

Affiche à l'utilisateur :
- L'URL du dépôt GitHub (ex: https://github.com/christandelorenzi-ctrl/nom-du-projet)
- Un message de succès en français, simple et encourageant
- Le nombre de fichiers publiés

## Règles importantes

- Toujours parler en français à l'utilisateur
- Ne jamais utiliser `--force` ou des commandes destructives sans demander confirmation
- Si le dépôt est privé par défaut, demander à l'utilisateur s'il veut le rendre public
- En cas d'erreur, expliquer ce qui s'est passé et proposer une solution concrète
