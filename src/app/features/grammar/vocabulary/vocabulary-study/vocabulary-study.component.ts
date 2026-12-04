import { Component, inject } from '@angular/core';
import { Rating } from '../../../../core/srs/srs.models';
import { FillBlanksQuestionComponent } from '../../../../shared/fill-blanks-question/fill-blanks-question.component';
import { FuriganaPipe } from '../../../../shared/furigana.pipe';
import { fullPhrase, censoredPhrase } from '../vocabulary.models';
import { VocabularyService } from '../vocabulary.service';

@Component({
  selector: 'app-vocabulary-study',
  standalone: true,
  imports: [FuriganaPipe, FillBlanksQuestionComponent],
  styleUrl: '../../../../shared/study.scss',
  template: `
    <div class="units">
      @for (u of vocab.units; track u) {
        <button [class.on]="vocab.selectedUnits().includes(u)" (click)="vocab.toggleUnit(u)">U{{ u }}</button>
      }
      <button (click)="vocab.selectAll()">Todas</button>
    </div>
    <div class="counts">
      <span><b>{{ vocab.counts().new }}</b>sin ver</span>
      <span class="c-learn"><b>{{ vocab.counts().learning }}</b>aprendiendo</span>
      <span class="c-rev"><b>{{ vocab.counts().mastered }}</b>dominadas</span>
    </div>
    <div class="bar"><i [style.width.%]="vocab.counts().pct"></i></div>

    @if (vocab.flashCard(); as c) {
      <section class="card" (click)="vocab.revealed.set(true)">
        <div class="inner">
          @if (c.dir === 'fwd') {
            <p class="phrase" [innerHTML]="c.entry.word | furigana"></p>
            @if (vocab.revealed()) {
              <hr />
              @if (c.entry.reading) { <p class="reading">{{ c.entry.reading }}</p> }
              <p class="meaning">{{ c.entry.meaning }}</p>
              <p class="example" [innerHTML]="complete(c.entry.example) | furigana"></p>
              <p class="notes">{{ c.entry.translation }}</p>
              @if (c.entry.note) { <p class="notes">{{ c.entry.note }}</p> }
            }
          } @else {
            <p class="meaning big">{{ c.entry.meaning }}</p>
            <p class="example" [innerHTML]="blank(c.entry.example) | furigana"></p>
            @if (vocab.revealed()) {
              <hr />
              <p class="phrase" [innerHTML]="c.entry.word | furigana"></p>
              @if (c.entry.reading) { <p class="reading">{{ c.entry.reading }}</p> }
              <p class="example" [innerHTML]="complete(c.entry.example) | furigana"></p>
              <p class="notes">{{ c.entry.translation }}</p>
              @if (c.entry.note) { <p class="notes">{{ c.entry.note }}</p> }
            }
          }
        </div>
      </section>

      <footer>
        @if (!vocab.revealed()) {
          <button class="show" (click)="vocab.revealed.set(true)">Mostrar respuesta</button>
        } @else {
          <div class="rates">
            @for (b of buttons; track b.r) {
              <button [class]="'rate ' + b.cls" (click)="vocab.answer(b.r)">
                <small>{{ vocab.label(b.r) }}</small>{{ b.text }}
              </button>
            }
          </div>
        }
      </footer>
    }

    @if (vocab.fillView(); as v) {
      <app-fill-blanks-question
        [segments]="v.segments"
        [options]="v.options"
        [answers]="v.answers"
        [explanation]="v.explanation"
        (done)="vocab.answerFill($event)"
      />
    }
  `
})
export class VocabularyStudyComponent {
  readonly vocab = inject(VocabularyService);
  readonly complete = fullPhrase;
  readonly blank = censoredPhrase;
  readonly buttons: { r: Rating; text: string; cls: string }[] = [
    { r: 1, text: 'Otra vez', cls: 'again' },
    { r: 2, text: 'Difícil', cls: 'hard' },
    { r: 3, text: 'Bien', cls: 'good' },
    { r: 4, text: 'Fácil', cls: 'easy' },
  ];
}
