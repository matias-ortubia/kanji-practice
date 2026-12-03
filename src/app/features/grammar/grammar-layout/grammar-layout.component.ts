import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-grammar-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  styleUrl: "./grammar-layout.component.scss",
  template: `
    <nav class="sub">
      <a routerLink="/gramatica/vocabulario" routerLinkActive="on">Vocabulario</a>
      <a routerLink="/gramatica/keigo" routerLinkActive="on">Keigo</a>
      <a routerLink="/gramatica/particulas" routerLinkActive="on">Partículas</a>
      <a routerLink="/gramatica/estructuras" routerLinkActive="on">Estructuras</a>
    </nav>
    <router-outlet />
  `
})
export class GrammarLayoutComponent {}
