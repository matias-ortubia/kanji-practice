import { Injectable, computed, signal } from '@angular/core';
import { CardState } from '../../../core/srs/srs.models';
import { MASTERED_LEVEL, newState, pickNext, rate } from '../../../core/srs/scheduler';
import { FillBlanksQuestion, FillBlanksView, present as presentFill } from '../../../shared/fill-blanks-session';
import data from './data/keigo.json';
import fillData from './data/keigo-fill.json';
import { KeigoData, KeigoQuestion, QuestionView } from './keigo.models';
import { buildQuestions, present } from './keigo.questions';

const KEY = 'srs:keigo:v1';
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

  readonly states = signal<Record<string, CardState>>({});
  /** Una sola de las dos vistas tiene valor a la vez, según el tipo de la tarjeta actual. */
  readonly view = signal<QuestionView | null>(null);
  readonly fillView = signal<FillBlanksView | null>(null);
  private readonly current = signal<Card | null>(null);
  private readonly tick = signal(0);

  readonly counts = computed(() => {
    const s = this.states();
    let fresh = 0, learning = 0, mastered = 0;
    for (const c of this.cards) {
      const st = s[c.id];
      if (!st) continue;
      if (!st.seen) fresh++;
      else if (st.level >= MASTERED_LEVEL) mastered++;
      else learning++;
    }
    const total = fresh + learning + mastered;
    return { new: fresh, learning, mastered, total, pct: total ? (100 * mastered) / total : 0 };
  });

  constructor() {
    let saved: { states?: Record<string, CardState>; tick?: number } = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) ?? '{}'); } catch { /* vacío o corrupto */ }
    const states: Record<string, CardState> = {};
    for (const c of this.cards) states[c.id] = { ...newState(c.id), ...saved.states?.[c.id] };
    this.states.set(states);
    this.tick.set(saved.tick ?? 0);
    this.next();
  }

  next(avoid?: string) {
    const id = pickNext(this.cards.map(c => c.id), this.states(), this.tick(), avoid);
    const card = id ? this.byId.get(id)! : null;
    this.current.set(card);
    this.view.set(card?.kind === 'choice' ? present(card.q, this.keigo) : null);
    this.fillView.set(card?.kind === 'fill' ? presentFill(card.q, MAX_DISTRACTORS) : null);
  }

  /** Acierto = "Bien", error = "Otra vez" (vale para los dos tipos de tarjeta). */
  answer(correct: boolean) {
    const c = this.current();
    if (!c) return;
    const t = this.tick() + 1;
    this.tick.set(t);
    this.states.update(s => ({ ...s, [c.id]: rate(s[c.id], correct ? 3 : 1, t) }));
    try {
      localStorage.setItem(KEY, JSON.stringify({ states: this.states(), tick: this.tick() }));
    } catch { /* modo privado o sin espacio */ }
    this.next(c.id);
  }
}