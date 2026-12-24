import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import localeFr from '@angular/common/locales/fr';
import {
  ApplicationConfig,
  inject,
  LOCALE_ID,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { MatIconRegistry } from '@angular/material/icon';
import { MatPaginatorIntl } from '@angular/material/paginator';
import {
  provideRouter,
  withComponentInputBinding,
  withInMemoryScrolling,
  withViewTransitions,
} from '@angular/router';
import { routes } from './app.routes';
import { errorInterceptor } from './core/http/error.interceptor';
import { loadingInterceptor } from './core/http/loading.interceptor';
import { mockApiInterceptor } from './core/mock/mock-api.interceptor';
import { FrenchPaginatorIntl } from './core/paginator-intl';

// Données de formatage françaises pour les pipes `date`, `number`, `currency`...
registerLocaleData(localeFr);

/**
 * Configuration globale de l'application (remplace l'ancien AppModule).
 *
 * Remarque : l'application est **zoneless**. Depuis Angular 21, c'est le mode par défaut :
 * zone.js n'est plus chargé et Angular rafraîchit l'écran quand un **signal** lu par un
 * template change (ou sur un événement du template, ou via le pipe `async`). Conséquence
 * pratique : modifier une simple propriété dans un `setTimeout` ou un `subscribe` ne met
 * PAS l'écran à jour. Il faut passer par un signal. C'est pour cela que tout l'état de
 * l'application est en signals.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),

    provideRouter(
      routes,
      // Les paramètres de route (:id), les query params (?genre=) et les données des
      // resolvers arrivent directement dans les `input()` des composants de page.
      withComponentInputBinding(),
      // Animation de transition entre deux pages (API View Transitions du navigateur).
      withViewTransitions(),
      // Remonte en haut de page à chaque navigation.
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
    ),

    // HttpClient avec l'API fetch du navigateur et nos intercepteurs fonctionnels.
    // L'ORDRE compte : pour la requête, loading passe avant error ; pour la réponse,
    // c'est l'inverse (comme des poupées russes).
    // mockApiInterceptor est le dernier : il répond à la place du serveur pour les livres,
    // auteurs, membres et emprunts. Retire-le le jour où un vrai backend offre ces routes.
    provideHttpClient(
      withFetch(),
      withInterceptors([loadingInterceptor, errorInterceptor, mockApiInterceptor]),
    ),

    // Langue française pour les pipes et le datepicker.
    { provide: LOCALE_ID, useValue: 'fr-FR' },
    provideNativeDateAdapter(),

    // Remplacement des libellés anglais du paginator.
    { provide: MatPaginatorIntl, useClass: FrenchPaginatorIntl },

    // Tous les <mat-form-field> en style « outline » sans le répéter partout.
    { provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: { appearance: 'outline' } },

    // Code exécuté au démarrage : <mat-icon> utilise la police Material Symbols.
    provideAppInitializer(() => {
      inject(MatIconRegistry).setDefaultFontSetClass('material-symbols-outlined');
    }),
  ],
};
