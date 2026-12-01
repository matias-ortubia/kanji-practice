import { Component, inject } from "@angular/core";
import { RouterOutlet, RouterLink, RouterLinkActive } from "@angular/router";
import { DeckService } from "../deck.service";

@Component({
  selector: 'app-kanji-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  styleUrl: './kanji-layout.component.scss',
  template: `
    <nav class="sub">
      <a routerLink="/kanji" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: true }">Estudiar</a>
      <a routerLink="/kanji/cards" routerLinkActive="on">Tarjetas</a>
    </nav>
    <div class="decks" role="tablist">
      @for (d of deck.decks; track d.id) {
        <button role="tab" [attr.aria-selected]="deck.deckId() === d.id" [class.on]="deck.deckId() === d.id"
                (click)="deck.select(d.id)">{{ d.name }}</button>
      }
    </div>
    <router-outlet />
  `
})
export class KanjiLayoutComponent {
  readonly deck = inject(DeckService);
}
