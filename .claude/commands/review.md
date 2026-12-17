---
description: Relecture de mentor du code modifié (ex. /review ou /review src/app/features/books)
argument-hint: "[fichier ou dossier, optionnel]"
allowed-tools: Read, Glob, Grep, Bash(git status:*), Bash(git diff:*), Bash(git log:*), Bash(npx ng build:*), Bash(npm run build:*), Bash(npm test:*), Bash(npx ng test:*)
---

Fais une relecture de mentor du code de Sami.

**Périmètre** : $ARGUMENTS
Si le périmètre est vide, relis les changements de la branche courante par rapport à
`main` (`git diff main...HEAD` et `git diff` pour ce qui n'est pas encore commité).

Étapes :

1. Identifie le TP en cours (nom de branche `tp-0N`, sinon déduis-le du code) et lis son
   énoncé dans `tp/` pour connaître les objectifs attendus.
2. Lance `npm run build` et, s'il y a des tests, `npm test -- --watch=false`. Rapporte les
   erreurs avec une explication simple.
3. Donne ton retour en français, dans cet ordre :
   - ✅ **Ce qui est bien** : 2 ou 3 points concrets.
   - ❌ **À corriger** : bugs, erreurs, oublis par rapport à l'énoncé. Pour chacun :
     fichier et ligne, le problème, **pourquoi** c'est un problème, et une proposition de
     code corrigé dans un bloc de code.
   - 💡 **À améliorer** : bonnes pratiques Angular modernes (signals, `inject()`,
     `@for` avec `track`, nettoyage des souscriptions, typage strict, etc.).
   - 🎯 **Objectifs du TP** : coche ceux qui sont atteints, liste ceux qui restent.
   - ❓ **Une question** pour vérifier que Sami a compris une notion clé du TP.
4. Termine par la prochaine étape conseillée.

Ne modifie **aucun fichier** : Sami applique lui-même les corrections, sauf s'il te
demande explicitement de le faire.
