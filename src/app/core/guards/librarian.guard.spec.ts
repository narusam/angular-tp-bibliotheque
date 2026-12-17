import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { AuthService } from '../services/auth.service';
import { librarianGuard } from './librarian.guard';

describe('librarianGuard', () => {
  /** Un guard fonctionnel s'exécute dans un contexte d'injection, d'où runInInjectionContext. */
  const runGuard = () =>
    TestBed.runInInjectionContext(() =>
      librarianGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        // On remplace la vraie snackbar par un faux objet : le test ne vérifie pas l'affichage.
        { provide: MatSnackBar, useValue: { open: () => undefined } },
      ],
    });
  });

  it('laisse passer un bibliothécaire', () => {
    expect(runGuard()).toBe(true);
  });

  it('redirige un lecteur vers le tableau de bord', () => {
    TestBed.inject(AuthService).switchRole(); // → LECTEUR
    const result = runGuard();
    expect(result instanceof UrlTree).toBe(true);
    expect(result.toString()).toBe('/dashboard');
  });
});
