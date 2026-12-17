---
description: Charger un exercice de tp/ et accompagner Sami étape par étape (ex. /tp 3)
argument-hint: <numéro du TP, de 1 à 8>
allowed-tools: Read, Glob, Grep, Bash(git status:*), Bash(git diff:*), Bash(git log:*), Bash(git branch:*)
---

Sami veut travailler sur le **TP $ARGUMENTS**.

1. Trouve et lis l'énoncé correspondant dans `tp/` (fichier `TP0$ARGUMENTS-*.md` ou
   `TP$ARGUMENTS-*.md`). S'il n'existe pas, liste les TP disponibles et arrête-toi.
2. Regarde l'état du code (`git status`, `git branch`, fichiers de `src/app/`) pour savoir
   ce qui est déjà fait, notamment les TP précédents dont celui-ci dépend.
3. Présente le TP en français :
   - les objectifs en 3 ou 4 lignes ;
   - les notions Angular abordées, chacune expliquée en une ou deux phrases simples ;
   - ce qui manque éventuellement des TP précédents ;
   - la première étape à réaliser.
4. Propose à Sami de créer sa branche : `git switch -c ex-0$ARGUMENTS` (il la crée lui-même).
5. Ensuite, accompagne-le **une étape à la fois** : explique, propose du code dans ta
   réponse si besoin, et attends qu'il ait essayé avant de passer à l'étape suivante.

Rappel : tu suis les règles de `CLAUDE.md`. **Tu ne modifies aucun fichier** sauf demande
explicite de Sami.
