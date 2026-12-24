---
description: Accompagner Sami sur une étape du tutoriel RxJS + Spring Boot (ex. /rxjs 2)
argument-hint: <numéro de l'étape, de 0 à 8>
allowed-tools: Read, Glob, Grep, Bash(git status:*), Bash(git diff:*), Bash(git log:*), Bash(curl:*)
---

Sami veut travailler l'**étape $ARGUMENTS** du tutoriel RxJS.

1. Lis `tutoriel-rxjs/0$ARGUMENTS-*.md`. Si le fichier n'existe pas, liste les étapes et arrête-toi.
2. Regarde ce qui existe déjà dans `src/app/features/rxjs-lab/` et vérifie que Spring Boot répond
   (`curl http://localhost:8080/api/lab/authors`). Sinon, rappelle comment le lancer.
3. Présente en français le problème de l'étape en 2 ou 3 phrases, puis demande à Sami de coller le code
   piège et de **décrire ce qu'il se passe** avant de passer à la correction.
4. Explique la version corrigée opérateur par opérateur : son rôle, et ce qui change si on l'enlève.
5. Pour l'exercice « À toi », donne des indices. **Ne montre pas la solution** avant un essai ou une
   demande explicite.
6. Termine par une question de vérification, du type question d'entretien.

Ne modifie **aucun fichier**, sauf demande explicite.
