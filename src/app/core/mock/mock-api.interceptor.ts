import {
  HttpErrorResponse,
  HttpHeaders,
  HttpInterceptorFn,
  HttpParams,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { map, timer } from 'rxjs';
import { CollectionName, MockDatabase, Row } from './mock-database';

/** Latence simulée, pour que les chargements et les resolvers restent visibles. */
export const MOCK_LATENCY_MS = 400;

/** Seules ces URL sont mockées : /api/books, /api/books/12, /api/loans... */
const MOCKED_URL = /^\/api\/(books|authors|members|loans)(?:\/(\d+))?$/;

/**
 * Remplace le serveur : cet intercepteur répond lui-même aux requêtes de l'application,
 * avec les données de `mock-data.ts`. Aucun appel réseau ne part (rien dans l'onglet Réseau).
 *
 * Pourquoi un intercepteur, plutôt que des `of(données)` dans chaque service ?
 * Les services (`BookService`, `LoanService`...) continuent d'utiliser HttpClient normalement
 * et ne savent pas que les données sont fausses. Le jour où un vrai backend offre ces
 * routes, on retire cet intercepteur de `app.config.ts` et on ne touche à rien d'autre.
 *
 * Il doit être le DERNIER de la liste : un intercepteur qui n'appelle pas `next(req)` arrête
 * la chaîne. Placé avant, il empêcherait `loading` et `error` de voir passer la requête.
 */
export const mockApiInterceptor: HttpInterceptorFn = (req, next) => {
  const match = MOCKED_URL.exec(req.url);
  if (!match) {
    // Tout le reste part vraiment sur le réseau, par exemple /api/lab/... vers Spring Boot.
    return next(req);
  }

  const db = inject(MockDatabase);
  const collection = match[1] as CollectionName;
  const id = match[2] ? Number(match[2]) : null;

  // `timer` émet une fois après le délai, puis se termine : exactement comme une réponse HTTP.
  // Une exception lancée dans `map` devient une erreur de l'Observable.
  return timer(MOCK_LATENCY_MS).pipe(map(() => respond(db, req, collection, id)));
};

function respond(
  db: MockDatabase,
  req: HttpRequest<unknown>,
  collection: CollectionName,
  id: number | null,
): HttpResponse<unknown> {
  if (id !== null && !db.find(collection, id)) {
    throw new HttpErrorResponse({ status: 404, statusText: 'Not Found', url: req.url });
  }
  const body = (req.body ?? {}) as object;

  if (id === null) {
    switch (req.method) {
      case 'GET':
        return list(db, collection, req.params);
      case 'POST':
        return new HttpResponse({ status: 201, body: db.insert(collection, body) });
    }
  } else {
    switch (req.method) {
      case 'GET':
        return new HttpResponse({
          body: join(db, collection, db.find(collection, id)!, req.params),
        });
      case 'PUT':
        return new HttpResponse({ body: db.replace(collection, id, body) });
      case 'PATCH':
        return new HttpResponse({ body: db.patch(collection, id, body) });
      case 'DELETE':
        db.remove(collection, id);
        return new HttpResponse({ status: 204, body: null });
    }
  }
  throw new HttpErrorResponse({ status: 405, statusText: 'Method Not Allowed', url: req.url });
}

/** GET sur une collection : filtrer, trier, compter, paginer. Dans cet ordre. */
function list(
  db: MockDatabase,
  collection: CollectionName,
  params: HttpParams,
): HttpResponse<unknown> {
  let rows = db.all(collection).filter((row) => matches(row, params));

  const sortField = params.get('_sort');
  if (sortField) {
    const direction = params.get('_order') === 'desc' ? -1 : 1;
    rows.sort((a, b) => direction * compare(a[sortField], b[sortField]));
  }

  // Le total se lit AVANT de découper la page : c'est lui que le paginator affiche.
  const headers = new HttpHeaders({ 'X-Total-Count': String(rows.length) });

  const limit = Number(params.get('_limit') ?? 0);
  if (limit > 0) {
    const start = (Number(params.get('_page') ?? 1) - 1) * limit;
    rows = rows.slice(start, start + limit);
  }

  return new HttpResponse({
    headers,
    body: rows.map((row) => join(db, collection, row, params)),
  });
}

/** Paramètres compris : `q` (tous les champs), `champ=valeur` et `champ_gte=valeur`. */
function matches(row: Row, params: HttpParams): boolean {
  return params.keys().every((key) => {
    const expected = params.get(key) ?? '';
    if (key === 'q') {
      const text = Object.values(row).join(' ').toLowerCase();
      return text.includes(expected.toLowerCase());
    }
    if (key.startsWith('_')) {
      return true; // _sort, _page, _expand... ne sont pas des filtres
    }
    if (key.endsWith('_gte')) {
      return Number(row[key.replace('_gte', '')]) >= Number(expected);
    }
    return String(row[key]) === expected;
  });
}

function compare(a: unknown, b: unknown): number {
  return typeof a === 'number' && typeof b === 'number'
    ? a - b
    : String(a ?? '').localeCompare(String(b ?? ''), 'fr'); // « É » se range avec « E »
}

/** `_expand=author` ajoute `row.author` ; `_embed=books` ajoute la liste `row.books`. */
function join(db: MockDatabase, collection: CollectionName, row: Row, params: HttpParams): Row {
  const joined: Row = { ...row };
  for (const parent of params.getAll('_expand') ?? []) {
    joined[parent] = db.find(`${parent}s` as CollectionName, Number(row[`${parent}Id`]));
  }
  for (const children of params.getAll('_embed') ?? []) {
    const foreignKey = `${collection.slice(0, -1)}Id`; // authors → authorId
    joined[children] = db
      .all(children as CollectionName)
      .filter((child) => child[foreignKey] === row.id);
  }
  return joined;
}
