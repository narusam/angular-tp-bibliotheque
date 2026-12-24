# Étape 0 · Préparer le labo

[Sommaire](README.md) · [Étape suivante](01-bases.md)

Ici, pas encore de RxJS : tu poses les fondations communes à toutes les étapes. Lance d'abord les
deux serveurs comme indiqué dans le [sommaire](README.md).

## 1. Fais connaissance avec l'API

Ouvre ces adresses dans le navigateur et regarde le temps de réponse dans l'onglet Réseau :

- http://localhost:4200/api/lab/books?q=l, puis `?q=lune` : la recherche courte est la plus lente ;
- http://localhost:4200/api/lab/stats : recharge, `callNumber` augmente ;
- http://localhost:4200/api/lab/unstable : recharge trois fois, deux échecs puis un succès.

Lis ensuite `backend/src/main/java/fr/bibliotheque/lab/web/BookController.java`. Un `record` Java
devient du JSON automatiquement, et `Latency.waitFor` simule la lenteur.

## 2. Les modèles

Chaque interface correspond à un `record` Java du dossier `backend/.../model/`.

```ts
// src/app/features/rxjs-lab/lab.models.ts
export interface LabBook {
  id: number;
  title: string;
  genre: string;
  publicationYear: number;
  authorId: number;
}

export interface LabAuthor {
  id: number;
  firstName: string;
  lastName: string;
  nationality: string;
}

export interface LabLoan {
  id: number;
  bookId: number;
  memberName: string;
  createdAt: string;
}

export interface LabStats {
  bookCount: number;
  authorCount: number;
  callNumber: number;
}

export interface LabMessage {
  message: string;
}

export interface ExportJob {
  id: number;
  status: 'EN_COURS' | 'TERMINE';
  progress: number;
}

export interface LabNotification {
  id: number;
  message: string;
  sentAt: string;
}
```

## 3. Le service HTTP

Il ne fait que décrire les appels. Toute la logique RxJS sera dans les composants, pour que tu la
voies bien.

```ts
// src/app/features/rxjs-lab/lab-api.service.ts
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ExportJob,
  LabAuthor,
  LabBook,
  LabLoan,
  LabMessage,
  LabStats,
} from './lab.models';

export const LAB_URL = '/api/lab';

@Injectable({ providedIn: 'root' })
export class LabApi {
  private readonly http = inject(HttpClient);

  searchBooks(q: string): Observable<LabBook[]> {
    return this.http.get<LabBook[]>(`${LAB_URL}/books`, { params: { q } });
  }

  getBook(id: number): Observable<LabBook> {
    return this.http.get<LabBook>(`${LAB_URL}/books/${id}`);
  }

  getAuthor(id: number): Observable<LabAuthor> {
    return this.http.get<LabAuthor>(`${LAB_URL}/authors/${id}`);
  }

  getAuthors(): Observable<LabAuthor[]> {
    return this.http.get<LabAuthor[]>(`${LAB_URL}/authors`);
  }

  getStats(): Observable<LabStats> {
    return this.http.get<LabStats>(`${LAB_URL}/stats`);
  }

  getLoans(): Observable<LabLoan[]> {
    return this.http.get<LabLoan[]>(`${LAB_URL}/loans`);
  }

  createLoan(bookId: number, memberName: string): Observable<LabLoan> {
    return this.http.post<LabLoan>(`${LAB_URL}/loans`, { bookId, memberName });
  }

  clearLoans(): Observable<void> {
    return this.http.delete<void>(`${LAB_URL}/loans`);
  }

  getUnstable(): Observable<LabMessage> {
    return this.http.get<LabMessage>(`${LAB_URL}/unstable`);
  }

  getSlow(): Observable<LabMessage> {
    return this.http.get<LabMessage>(`${LAB_URL}/slow`);
  }

  startExport(): Observable<ExportJob> {
    return this.http.post<ExportJob>(`${LAB_URL}/exports`, null);
  }

  getExport(id: number): Observable<ExportJob> {
    return this.http.get<ExportJob>(`${LAB_URL}/exports/${id}`);
  }
}
```

> **À retenir** : ces méthodes n'envoient rien. Elles renvoient une *recette*. La requête part
> quand quelqu'un s'abonne. Tu vas le vérifier à l'étape 1.

## 4. Un journal pour voir ce qui se passe

Un flux est invisible. Ce petit journal affiche chaque événement avec l'heure écoulée.

```ts
// src/app/features/rxjs-lab/event-log.ts
import { Component, inject, Injectable, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';

interface LogEntry {
  id: number;
  seconds: string;
  text: string;
}

/** Chaque étape fournit sa propre instance avec `providers: [EventLog]`. */
@Injectable()
export class EventLog {
  private readonly _entries = signal<LogEntry[]>([]);
  readonly entries = this._entries.asReadonly();
  private startedAt = 0;

  add(text: string): void {
    this._entries.update((list) => {
      // Le chronomètre démarre à la première ligne.
      if (list.length === 0) {
        this.startedAt = performance.now();
      }
      const seconds = ((performance.now() - this.startedAt) / 1000).toFixed(1);
      return [...list, { id: list.length, seconds, text }];
    });
  }

  clear(): void {
    this._entries.set([]);
  }
}

@Component({
  selector: 'app-event-log',
  imports: [MatButtonModule],
  template: `
    <section class="panel">
      <h3 class="panel__title">
        Journal <span class="spacer"></span>
        <button mat-button (click)="log.clear()">Effacer</button>
      </h3>
      <ol>
        @for (entry of log.entries(); track entry.id) {
          <li>
            <span class="muted">{{ entry.seconds }} s</span> {{ entry.text }}
          </li>
        } @empty {
          <li class="muted">Rien pour l'instant.</li>
        }
      </ol>
    </section>
  `,
  styles: `
    ol {
      margin: 0;
      padding: 0;
      list-style: none;
      max-height: 320px;
      overflow: auto;
      font-family: monospace;
    }
  `,
})
export class EventLogView {
  protected readonly log = inject(EventLog);
}
```

## 5. La liste des étapes, la page et les routes

Une seule liste alimente à la fois le menu et les routes. À chaque étape, tu y ajouteras une entrée.

```ts
// src/app/features/rxjs-lab/rxjs-lab.steps.ts
import { Routes } from '@angular/router';

interface LabStep {
  path: string;
  label: string;
  loadComponent: NonNullable<Routes[number]['loadComponent']>;
}

export const LAB_STEPS: LabStep[] = [
  // Ajoute les étapes ici
];
```

```ts
// src/app/features/rxjs-lab/rxjs-lab.ts
import { Component } from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { LAB_STEPS } from './rxjs-lab.steps';

@Component({
  selector: 'app-rxjs-lab',
  imports: [MatTabsModule, RouterLink, RouterLinkActive, RouterOutlet, PageHeader],
  template: `
    <app-page-header title="Labo RxJS" icon="stream">
      <span subtitle>Des flux branchés sur l'API Spring Boot.</span>
    </app-page-header>

    <nav mat-tab-nav-bar [tabPanel]="panel">
      @for (step of steps; track step.path) {
        <a
          mat-tab-link
          [routerLink]="step.path"
          routerLinkActive
          #rla="routerLinkActive"
          [active]="rla.isActive"
          >{{ step.label }}</a
        >
      }
    </nav>
    <mat-tab-nav-panel #panel class="content">
      <router-outlet />
    </mat-tab-nav-panel>
  `,
  styles: `
    .content {
      display: block;
      padding-top: 1.25rem;
    }
  `,
})
export class RxjsLab {
  protected readonly steps = LAB_STEPS;
}
```

```ts
// src/app/features/rxjs-lab/rxjs-lab.routes.ts
import { Routes } from '@angular/router';
import { LAB_STEPS } from './rxjs-lab.steps';

export const RXJS_LAB_ROUTES: Routes = [
  {
    path: '',
    title: 'Labo RxJS · Bibliothèque',
    loadComponent: () => import('./rxjs-lab').then((m) => m.RxjsLab),
    children: LAB_STEPS.map(({ path, loadComponent }) => ({ path, loadComponent })),
  },
];
```

Il reste à brancher la page. Dans les routes, colle ce bloc **avant** la route `**` :

```ts
// + AJOUTE dans src/app/app.routes.ts, juste avant la route joker
  {
    path: 'rxjs',
    loadChildren: () =>
      import('./features/rxjs-lab/rxjs-lab.routes').then((m) => m.RXJS_LAB_ROUTES),
  },
```

Puis dans le menu, à la fin du tableau `NAV_ITEMS` :

```ts
// + AJOUTE dans src/app/layout/shell/nav-items.ts, à la fin de NAV_ITEMS
  { label: 'Labo RxJS', icon: 'stream', path: '/rxjs' },
```

## ✅ Vérifie

Le menu affiche « Labo RxJS » et la page s'ouvre, vide pour l'instant.

**Question** : que se passerait-il si tu collais la route `rxjs` *après* la route `**` ?

[Étape suivante : les bases](01-bases.md)
