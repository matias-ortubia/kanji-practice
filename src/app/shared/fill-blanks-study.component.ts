import { Component, input } from '@angular/core';
import { FillBlanksQuestionComponent } from './fill-blanks-question/fill-blanks-question.component';
import { FillBlanksSession } from './fill-blanks-session';

@Component({
  selector: 'app-fill-blanks-study',
  standalone: true,
  imports: [FillBlanksQuestionComponent],
  styleUrl: './study.scss',
  template: `
    <div class="counts">
      <span><b>{{ session().counts().new }}</b>sin ver</span>
      <span class="c-learn"><b>{{ session().counts().learning }}</b>aprendiendo</span>
      <span class="c-rev"><b>{{ session().counts().mastered }}</b>dominadas</span>
    </div>
    <div class="bar"><i [style.width.%]="session().counts().pct"></i></div>

    @if (session().view(); as v) {
      <app-fill-blanks-question
        [segments]="v.segments" [options]="v.options" [answers]="v.answers"
        [explanation]="v.explanation" (done)="session().answer($event)" />
    } @else {
      <section class="empty"><p>No hay preguntas disponibles.</p></section>
    }
  `,
})
export class FillBlanksStudyComponent {
  readonly session = input.required<FillBlanksSession>();
}
