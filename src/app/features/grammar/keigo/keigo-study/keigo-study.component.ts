import { Component, inject } from '@angular/core';
import { ChoiceQuestionComponent } from '../../../../shared/choice-question/choice-question.component';
import { FillBlanksQuestionComponent } from '../../../../shared/fill-blanks-question/fill-blanks-question.component';
import { KeigoService } from '../keigo.service';

@Component({
  selector: 'app-keigo-study',
  standalone: true,
  imports: [ChoiceQuestionComponent, FillBlanksQuestionComponent],
  styleUrl: '../../../../shared/study.scss',
  template: `
    <div class="counts">
      <span><b>{{ keigo.counts().new }}</b>sin ver</span>
      <span class="c-learn"><b>{{ keigo.counts().learning }}</b>aprendiendo</span>
      <span class="c-rev"><b>{{ keigo.counts().mastered }}</b>dominadas</span>
    </div>
    <div class="bar"><i [style.width.%]="keigo.counts().pct"></i></div>

    @if (keigo.view(); as v) {
      <app-choice-question
        [prompt]="v.prompt" [hint]="v.hint" [options]="v.options"
        [correct]="v.correct" [explanation]="v.explanation"
        (done)="keigo.answer($event)" />
    }

    @if (keigo.fillView(); as f) {
      <app-fill-blanks-question
        [segments]="f.segments" [options]="f.options" [answers]="f.answers"
        [explanation]="f.explanation"
        (done)="keigo.answer($event)" />
    }
  `
})
export class KeigoStudyComponent {
  readonly keigo = inject(KeigoService);
}
