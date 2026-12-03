import { Component, inject } from '@angular/core';
import { FillBlanksStudyComponent } from '../../../shared/fill-blanks-study.component';
import { StructuresService } from './structures.service';

@Component({
  selector: 'app-structures-study',
  standalone: true,
  imports: [FillBlanksStudyComponent],
  styleUrl: '../../../shared/study.scss',
  template: `<app-fill-blanks-study [session]="structures" />`,
})
export class StructuresStudyComponent {
  readonly structures = inject(StructuresService);
}
