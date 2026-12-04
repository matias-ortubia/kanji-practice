import {
  Component,
  EventEmitter,
  Output,
  computed,
  input,
  signal
} from '@angular/core';

import { FuriganaPipe } from '../furigana.pipe';

@Component({
  selector: 'app-fill-blanks-question',
  standalone: true,
  imports: [FuriganaPipe],
  styleUrl: './fill-blanks-question.component.scss',
  template: `
    <section class="question">
      <div class="sentence">
        @for (segment of segments(); track $index) {
          <span [innerHTML]="segment | furigana"></span>

          @if ($index < answers().length) {
            <button
              class="blank"
              [class.filled]="filled()[$index] !== null"
              [class.correct]="checked() && isBlankCorrect($index)"
              [class.incorrect]="checked() && !isBlankCorrect($index)"
              [disabled]="checked()"
              (click)="removeAnswer($index)"
              [innerHTML]="getBlankText($index) | furigana"
            ></button>
          }
        }
      </div>
    </section>

    @if (!checked()) {
      <div class="options">
        @for (option of options(); track $index) {
          <button
            class="option"
            [disabled]="isUsed($index) || complete()"
            (click)="selectOption($index)"
            [innerHTML]="option | furigana"
          ></button>
        }
      </div>

      <button
        class="check"
        [disabled]="!complete()"
        (click)="checkAnswers()"
      >
        Comprobar respuesta
      </button>
    } @else {
      <section class="feedback">
        <p
          class="verdict"
          [class.success]="isRight()"
          [class.error]="!isRight()"
        >
          {{ isRight() ? '¡Correcto!' : 'Incorrecto' }}
        </p>

        @if (!isRight()) {
          <p>
            Respuesta correcta:
            <strong [innerHTML]="getCorrectAnswersText() | furigana"></strong>
          </p>
        }

        <div
          class="explanation"
          [innerHTML]="explanation() | furigana"
        ></div>

        <button
          class="continue"
          (click)="done.emit(isRight())"
        >
          Continuar
        </button>
      </section>
    }
  `
})
export class FillBlanksQuestionComponent {
  readonly segments = input.required<string[]>();
  readonly options = input.required<string[]>();
  readonly answers = input.required<(string | string[])[]>();
  readonly explanation = input('');

  @Output() done = new EventEmitter<boolean>();

  private readonly selection = signal<{
    ref: string[];
    values: (number | null)[];
  } | null>(null);

  readonly filled = computed<(number | null)[]>(() => {
    const current = this.selection();

    if (current?.ref === this.options()) {
      return current.values;
    }

    return Array(this.answers().length).fill(null);
  });

  private readonly validation = signal<string[] | null>(null);

  readonly checked = computed(
    () => this.validation() === this.options()
  );

  readonly complete = computed(
    () => this.filled().every(value => value !== null)
  );

  readonly isRight = computed(() =>
    this.filled().every(
      (optionIndex, blankIndex) =>
        optionIndex !== null &&
        this.isValidAnswer(
          this.options()[optionIndex],
          this.answers()[blankIndex]
        )
    )
  );

  selectOption(optionIndex: number) {
    if (this.checked() || this.isUsed(optionIndex)) return;

    const next = [...this.filled()];
    const blankIndex = next.indexOf(null);

    if (blankIndex === -1) return;

    next[blankIndex] = optionIndex;

    this.selection.set({
      ref: this.options(),
      values: next
    });
  }

  removeAnswer(blankIndex: number) {
    if (this.checked()) return;

    const next = [...this.filled()];
    next[blankIndex] = null;

    this.selection.set({
      ref: this.options(),
      values: next
    });
  }

  isUsed(optionIndex: number): boolean {
    return this.filled().includes(optionIndex);
  }

  getBlankText(blankIndex: number): string {
    const optionIndex = this.filled()[blankIndex];

    return optionIndex === null
      ? '（　）'
      : this.options()[optionIndex];
  }

  isBlankCorrect(blankIndex: number): boolean {
    const optionIndex = this.filled()[blankIndex];

    return optionIndex !== null &&
      this.isValidAnswer(
        this.options()[optionIndex],
        this.answers()[blankIndex]
      );
  }

  isValidAnswer(
    selected: string,
    expected: string | string[]
  ): boolean {
    return Array.isArray(expected)
      ? expected.includes(selected)
      : selected === expected;
  }

  checkAnswers() {
    if (!this.complete() || this.checked()) return;

    this.validation.set(this.options());
  }

  getCorrectAnswersText(): string {
    return this.answers()
      .map(answer =>
        Array.isArray(answer)
          ? `(${answer.join(' o ')})`
          : answer
      )
      .join(' / ');
  }
}
