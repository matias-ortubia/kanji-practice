import { Component, EventEmitter, Output, computed, input, signal } from '@angular/core';
import { FuriganaPipe } from '../furigana.pipe';

@Component({
  selector: 'app-choice-question',
  standalone: true,
  imports: [FuriganaPipe],
  styleUrl: "./choice-question.component.scss",
  template: `
    <section class="q">
      <p class="prompt" [innerHTML]="prompt() | furigana"></p>
      @if (hint()) { <p class="hint" [innerHTML]="hint()"></p> }
    </section>

    <div class="options">
      @for (o of options(); track $index) {
        <button class="opt" [disabled]="selected() !== null"
                [class.right]="selected() !== null && $index === correct()"
                [class.wrong]="selected() === $index && $index !== correct()"
                (click)="choose($index)" [innerHTML]="o | furigana"></button>
      }
    </div>

    @if (selected() !== null) {
      <div class="feedback">
        <p class="verdict" [class.ok]="isRight()" [class.bad]="!isRight()">
          {{ isRight() ? '¡Correcto!' : 'Incorrecto' }}
        </p>
        @if (explanation()) { <p class="explain" [innerHTML]="explanation() | furigana"></p> }
        <button class="next" (click)="done.emit(isRight())">Continuar</button>
      </div>
    }
  `
})
export class ChoiceQuestionComponent {
  readonly prompt = input.required<string>();
  readonly hint = input('');
  readonly options = input.required<string[]>();
  readonly correct = input.required<number>();
  readonly explanation = input('');
  @Output() done = new EventEmitter<boolean>();

  // La selección queda atada a la lista de opciones: al llegar una pregunta nueva se descarta sola.
  private readonly pick = signal<{ ref: string[]; idx: number } | null>(null);
  readonly selected = computed(() => {
    const p = this.pick();
    return p && p.ref === this.options() ? p.idx : null;
  });
  readonly isRight = computed(() => this.selected() === this.correct());

  choose(i: number) {
    if (this.selected() === null) this.pick.set({ ref: this.options(), idx: i });
  }
}
