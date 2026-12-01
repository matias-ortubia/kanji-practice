import { Component, inject } from '@angular/core';
import { DeckService } from '../../features/kanji/deck.service';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  styleUrl: './shell.component.scss',
  template: `
    <header>
      <span class="logo">勉強</span>
      <nav>
        <a routerLink="/kanji" routerLinkActive="on">Kanji</a>
        <a routerLink="/gramatica" routerLinkActive="on">Gramática</a>
      </nav>
    </header>
    <router-outlet />
  `
})
export class ShellComponent {}
