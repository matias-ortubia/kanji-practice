import { Component, inject } from '@angular/core';

import { FillBlanksQuestionComponent } from
  '../../../shared/fill-blanks-question/fill-blanks-question.component';

import { ParticlesService } from './particles.service';

@Component({
  selector: 'app-particles-study',
  standalone: true,
  imports: [FillBlanksQuestionComponent],
  styleUrl: '../../../shared/study.scss',
  template: `
    <div class="counts">
      <span>
        <b>{{ particles.counts().new }}</b>sin ver
      </span>

      <span class="c-learn">
        <b>{{ particles.counts().learning }}</b>aprendiendo
      </span>

      <span class="c-rev">
        <b>{{ particles.counts().mastered }}</b>dominadas
      </span>
    </div>

    <div class="bar">
      <i [style.width.%]="particles.counts().pct"></i>
    </div>

    @if (particles.view(); as v) {
      <app-fill-blanks-question
        [segments]="v.segments"
        [options]="v.options"
        [answers]="v.answers"
        [explanation]="v.explanation"
        (done)="particles.answer($event)"
      />
    } @else {
      <section class="empty">
        <p>No hay preguntas disponibles.</p>
      </section>
    }
  `
})
export class ParticlesStudyComponent {
  readonly particles = inject(ParticlesService);
}
