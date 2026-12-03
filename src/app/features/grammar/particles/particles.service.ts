import { Injectable } from '@angular/core';
import { FillBlanksQuestion, FillBlanksSession } from '../../../shared/fill-blanks-session';
import data from './data/particles.json';

@Injectable({ providedIn: 'root' })
export class ParticlesService extends FillBlanksSession {
  constructor() {
    super('srs:particles:v1', (data as { questions: FillBlanksQuestion[] }).questions);
  }
}
