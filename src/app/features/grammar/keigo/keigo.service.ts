import { Injectable, signal } from '@angular/core';
import { FillBlanksQuestion, FillBlanksView, present as presentFill } from '../../../shared/fill-blanks-session';
import { SweepQueue } from '../../../shared/sweep-queue';
import data from './data/keigo.json';
import fillData from './data/keigo-fill.json';
import { KeigoData, KeigoQuestion, QuestionView } from './keigo.models';
import { buildQuestions, present } from './keigo.questions';

// Clave propia: no pisa el progreso del esquema anterior (srs:keigo:v1).
const KEY = 'srs:keigo:sweep:v1';
const MAX_DISTRACTORS = 3;

/** Una tarjeta del mazo: o es de elegir opción (las de siempre) o de completar un hueco. */
type Card =
  | { id: string; kind: 'choice'; q: KeigoQuestion }
  | { id: string; kind: 'fill'; q: FillBlanksQuestion };

@Injectable({ providedIn: 'root' })
export class KeigoService {
  private readonly keigo = data as unknown as KeigoData;
  private readonly cards: Card[] = [
    ...buildQuestions(this.keigo).map(q => ({ id: q.id, kind: 'choice' as const, q })),
    ...(fillData as { questions: FillBlanksQuestion[] }).questions
      .map(q => ({ id: q.id, kind: 'fill' as const, q })),
  ];
  private readonly byId = new Map(this.cards.map(c => [c.id, c]));
  private readonly queue = new SweepQueue(KEY, this.cards.map(c => c.id));

  readonly counts = this.queue.counts;
  /** Una sola de las dos vistas tiene valor a la vez, según el tipo de la tarjeta actual. */
  readonly view = signal<QuestionView | null>(null);
  readonly fillView = signal<FillBlanksView | null>(null);

  constructor() {
    this.next();
  }

  next() {
    const id = this.queue.front;
    const card = id ? this.byId.get(id)! : null;
    this.view.set(card?.kind === 'choice' ? present(card.q, this.keigo) : null);
    this.fillView.set(card?.kind === 'fill' ? presentFill(card.q, MAX_DISTRACTORS) : null);
  }

  /** Acierto → la tarjeta va al final; error → vuelve más adelante (vale para los dos tipos). */
  answer(correct: boolean) {
    this.queue.answer(correct);
    this.next();
  }
}
