import { InjectionToken } from '@angular/core';

/**
 * L'URL de base de l'API, fournie par injection de dépendances plutôt qu'écrite en dur
 * dans chaque service.
 *
 * Un `InjectionToken` sert à injecter une valeur qui n'est pas une classe (chaîne, objet de
 * configuration...). Grâce à `factory`, il a une valeur par défaut sans rien déclarer dans
 * `app.config.ts`. Pour un test, ou pour viser le vrai backend Spring Boot, on peut la
 * remplacer : `{ provide: API_URL, useValue: 'http://localhost:8080/api' }`.
 */
export const API_URL = new InjectionToken<string>('API_URL', {
  providedIn: 'root',
  // Ces appels sont interceptés par `core/mock/mock-api.interceptor.ts` (données mockées).
  factory: () => '/api',
});
