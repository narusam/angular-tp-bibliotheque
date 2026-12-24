# Étape 6 · Mettre en cache avec `shareReplay`

[Étape précédente](05-erreurs.md) · [Sommaire](README.md) · [Étape suivante](07-temps-reel.md)

## Le code piège

Trois endroits de la page affichent les mêmes statistiques avec le pipe `async`.

```ts
// src/app/features/rxjs-lab/steps/cache-step.ts
import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { shareReplay, startWith, Subject, switchMap } from 'rxjs';
import { LabApi } from '../lab-api.service';

@Component({
  selector: 'app-cache-step',
  imports: [AsyncPipe, MatButtonModule],
  template: `
    <section class="panel">
      <p>En-tête : appel n° <strong class="call">{{ (stats$ | async)?.callNumber }}</strong></p>
      <p>Tableau : appel n° <strong class="call">{{ (stats$ | async)?.callNumber }}</strong></p>
      <p>Pied de page : appel n° <strong class="call">{{ (stats$ | async)?.callNumber }}</strong></p>
      <button mat-stroked-button (click)="refresh$.next()">Rafraîchir</button>
    </section>
  `,
})
export class CacheStep {
  private readonly api = inject(LabApi);
  protected readonly refresh$ = new Subject<void>(); // servira dans l'exercice

  // ▼
  protected readonly stats$ = this.api.getStats();
  // ▲
}
```

```ts
// + AJOUTE dans src/app/features/rxjs-lab/rxjs-lab.steps.ts, dans LAB_STEPS
  {
    path: 'cache',
    label: '6. Cache',
    loadComponent: () => import('./steps/cache-step').then((m) => m.CacheStep),
  },
```

## Observe

Trois numéros d'appel différents, qui s'affichent l'un après l'autre : **trois requêtes** pour la même donnée. Souviens-toi de l'étape 1 :
`http.get` est froid, et chaque `| async` est un abonné.

## Corrige

```ts
// ▼ REMPLACE dans src/app/features/rxjs-lab/steps/cache-step.ts
  protected readonly stats$ = this.api
    .getStats()
    .pipe(shareReplay({ bufferSize: 1, refCount: true }));
```

Le même numéro partout, une seule requête. `shareReplay` partage un seul abonnement (`share`) et
redonne la dernière valeur aux retardataires (`replay`).

- `bufferSize: 1` : garde seulement la dernière valeur.
- `refCount: true` : quand il n'y a plus aucun abonné, coupe la source. **Indispensable** pour une
  source sans fin (`interval`, SSE) : avec `shareReplay(1)`, elle tournerait toujours en arrière-plan.

## Les pièges

1. **Partager dans une méthode ne sert à rien.** Chaque appel crée un nouveau cache :

   ```ts
   getStats() {
     return this.http.get('...').pipe(shareReplay(1)); // ❌ un cache par appel
   }
   ```

   Il faut une **propriété** (`readonly stats$ = ...`), une seule fois.
2. **Le cache d'un appel HTTP réussi ne s'expire pas.** La source est terminée, et la valeur reste
   même avec `refCount: true`. Dans un service `providedIn: 'root'`, la donnée est figée jusqu'au
   rechargement de la page. Il faut prévoir un rafraîchissement.
3. **Une erreur, elle, n'est pas gardée** : le prochain abonné relance la requête.

## 🎯 À toi

Fais marcher le bouton « Rafraîchir » : chaque clic refait **une** requête, partagée par les trois
affichages. La page doit aussi charger toute seule à l'ouverture.

<details>
<summary>Solution</summary>

```ts
// ▼ REMPLACE dans src/app/features/rxjs-lab/steps/cache-step.ts
  protected readonly stats$ = this.refresh$.pipe(
    startWith(undefined), // le premier chargement, sans clic
    switchMap(() => this.api.getStats()),
    shareReplay({ bufferSize: 1, refCount: true }),
  );
```

`shareReplay` est en dernier : on partage le résultat, donc tout ce qui est au-dessus ne s'exécute
qu'une fois. Placé avant `switchMap`, il partagerait seulement les clics, et les trois requêtes
reviendraient.

</details>

[Étape suivante : suivre en direct](07-temps-reel.md)
