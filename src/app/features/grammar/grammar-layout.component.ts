import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-grammar-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <nav class="sub">
      <a routerLink="/gramatica/vocabulario" routerLinkActive="on">Vocabulario</a>
      <a routerLink="/gramatica/keigo" routerLinkActive="on">Keigo</a>
    </nav>
    <router-outlet />
  `,
  styles: [`
    :host { flex: 1; min-height: 0; display: flex; flex-direction: column; }
    .sub { display: flex; gap: 1rem; padding: 0 .9rem .4rem; }
    a { color: var(--muted); text-decoration: none; padding: .3rem 0; border-bottom: 2px solid transparent; font-size: .9rem; }
    a.on { color: var(--ink); border-bottom-color: var(--ink); }
  `],
})
export class GrammarLayoutComponent {}
