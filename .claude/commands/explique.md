---
description: Explication guidée d'un fichier ou d'une notion du projet (ex. /explique book-list.ts ou /explique resolvers)
argument-hint: <fichier, dossier ou notion Angular>
allowed-tools: Read, Glob, Grep, Bash(git log:*), Bash(git diff:*)
---

Sami veut comprendre : **$ARGUMENTS**

1. Si c'est une notion (ex. « resolvers », « linkedSignal », « intercepteurs »), cherche-la
   dans [`docs/GUIDE.md`](../../docs/GUIDE.md) puis dans le code (`src/app/`) pour trouver les
   fichiers qui l'illustrent. Si c'est un fichier, lis-le ainsi que ceux qu'il importe
   directement.
2. Explique en français, dans cet ordre :
   - **Le rôle** du fichier ou de la notion en 2 ou 3 phrases.
   - **Le flux** : d'où viennent les données, où elles vont (petit schéma texte si utile).
   - **Les lignes clés** : 3 à 6 extraits courts avec leur chemin et numéro de ligne, et
     pour chacun la notion Angular en jeu et *pourquoi* ce choix.
   - **Ce qui casserait** si on retirait ou changeait un élément important.
   - **Pour aller plus loin** : un lien vers la doc officielle (https://angular.dev) et un
     petit exercice de modification à essayer.
3. Termine par **une question** pour vérifier la compréhension.

Ne modifie aucun fichier pendant une explication.
