import { Injectable } from '@angular/core';
import { FillBlanksQuestion, FillBlanksSession } from '../../../shared/fill-blanks-session';
import data from './data/structures.json';

@Injectable({ providedIn: 'root' })
export class StructuresService extends FillBlanksSession {
  constructor() {
    super('srs:structures:v1', (data as { questions: FillBlanksQuestion[] }).questions);
  }
}