import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('Bibliothèque');

  // À supprimer au TP 1, quand la page d'accueil aura sa propre route.
  protected readonly showWelcome = signal(true);
}
