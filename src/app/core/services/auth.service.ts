import { computed, Injectable, signal } from '@angular/core';

export type Role = 'LECTEUR' | 'BIBLIOTHECAIRE';

/**
 * Authentification SIMULÉE : pas de login, juste un rôle qu'on bascule depuis la barre
 * d'outils. Ça suffit pour pratiquer les guards et l'affichage conditionnel.
 *
 * Avec Spring Security, le rôle viendrait d'un JWT ou d'un endpoint `/api/me`.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _role = signal<Role>('BIBLIOTHECAIRE');

  /** `asReadonly()` : les composants peuvent lire le signal, pas le modifier. */
  readonly role = this._role.asReadonly();
  readonly isLibrarian = computed(() => this._role() === 'BIBLIOTHECAIRE');

  switchRole(): void {
    this._role.update((r) => (r === 'BIBLIOTHECAIRE' ? 'LECTEUR' : 'BIBLIOTHECAIRE'));
  }
}
