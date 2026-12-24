import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { NAV_ITEMS } from './layout/shell/nav-items';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      // Le Shell utilise le routeur et (indirectement) HttpClient : on fournit des versions
      // de test. `provideHttpClientTesting` intercepte les requêtes au lieu de les envoyer.
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('crée le composant racine', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('affiche le nom de la bibliothèque et le menu', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.shell__brand')?.textContent).toContain('Bibliothèque');
    expect(el.querySelectorAll('mat-nav-list a').length).toBe(NAV_ITEMS.length);
  });
});
