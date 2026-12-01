import { Component, inject } from '@angular/core';
import { ChoiceQuestionComponent } from '../../../../shared/choice-question/choice-question.component';
import { KeigoService } from '../keigo.service';

@Component({
  selector: 'app-keigo-study',
  standalone: true,
  imports: [ChoiceQuestionComponent],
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
  `,
  styleUrl: '../../../../shared/study.scss',
})
export class KeigoStudyComponent {
  readonly keigo = inject(KeigoService);
}