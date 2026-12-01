import { Injectable, computed, signal } from '@angular/core';
import { CardState } from '../../../core/srs/srs.models';
import { MASTERED_LEVEL, newState, pickNext, rate } from '../../../core/srs/scheduler';
import data from './data/keigo.json';
import { KeigoData, KeigoQuestion, QuestionView } from './keigo.models';
import { buildQuestions, present } from './keigo.questions';

const KEY = 'srs:keigo:v1';

@Injectable({ providedIn: 'root' })
export class KeigoService {
  private readonly keigo = data as unknown as KeigoData;
  private readonly questions = buildQuestions(this.keigo);
  private readonly byId = new Map(this.questions.map(q => [q.id, q]));

  readonly states = signal<Record<string, CardState>>({});
  readonly view = signal<QuestionView | null>(null);
  private readonly current = signal<KeigoQuestion | null>(null);
  private readonly tick = signal(0);

  readonly counts = computed(() => {
    const s = this.states();
    let fresh = 0, learning = 0, mastered = 0;
    for (const q of this.questions) {
      const st = s[q.id];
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
    for (const q of this.questions) states[q.id] = { ...newState(q.id), ...saved.states?.[q.id] };
    this.states.set(states);
    this.tick.set(saved.tick ?? 0);
    this.next();
  }

  next(avoid?: string) {
    const id = pickNext(this.questions.map(q => q.id), this.states(), this.tick(), avoid);
    const q = id ? this.byId.get(id)! : null;
    this.current.set(q);
    this.view.set(q ? present(q, this.keigo) : null);
  }

  /** Acierto = "Bien", error = "Otra vez". */
  answer(correct: boolean) {
    const q = this.current();
    if (!q) return;
    const t = this.tick() + 1;
    this.tick.set(t);
    this.states.update(s => ({ ...s, [q.id]: rate(s[q.id], correct ? 3 : 1, t) }));
    try {
      localStorage.setItem(KEY, JSON.stringify({ states: this.states(), tick: this.tick() }));
    } catch { /* modo privado o sin espacio */ }
    this.next(q.id);
  }
}
