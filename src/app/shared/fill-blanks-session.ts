import { computed, signal } from '@angular/core';
import { CardState } from '../core/srs/srs.models';
import { MASTERED_LEVEL, newState, pickNext, rate } from '../core/srs/scheduler';

export type Answer = string | string[];

export interface FillBlanksQuestion {
  id: string;
  unit: number;
  segments: string[];
  answers: Answer[];
  distractors: string[]; // ordenados del más parecido al menos parecido
  translation: string;
  explanation: string;
}

export interface FillBlanksView {
  segments: string[];
  options: string[];
  answers: Answer[];
  explanation: string;
}

const CLOSE_DISTRACTORS = 2; // los más parecidos a la respuesta siempre aparecen

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function present(q: FillBlanksQuestion, maxDistractors: number): FillBlanksView {
  if (q.segments.length !== q.answers.length + 1) {
    throw new Error(`Cantidad de espacios inválida: ${q.id}`);
  }
  const correct = q.answers.flatMap(a => (Array.isArray(a) ? a : [a]));
  const pool = [...new Set(q.distractors)].filter(o => !correct.includes(o));
  const close = pool.slice(0, CLOSE_DISTRACTORS);
  const rest = shuffle(pool.slice(CLOSE_DISTRACTORS))
    .slice(0, Math.max(0, maxDistractors - close.length));
  return {
    segments: [...q.segments],
    answers: q.answers.map(a => (Array.isArray(a) ? [...a] : a)),
    options: shuffle([...correct, ...close, ...rest]),
    explanation: `<p>${q.translation}</p><p>${q.explanation}</p>`,
  };
}

/** Sesión de estudio para preguntas de completar huecos (partículas, formas gramaticales...). */
export class FillBlanksSession {
  readonly states = signal<Record<string, CardState>>({});
  readonly view = signal<FillBlanksView | null>(null);

  private readonly key: string;
  private readonly questions: FillBlanksQuestion[];
  private readonly byId = new Map<string, FillBlanksQuestion>();
  private readonly current = signal<FillBlanksQuestion | null>(null);
  private readonly tick = signal(0);
  private readonly maxDistractors: number;

  readonly counts = computed(() => {
    const states = this.states();
    let fresh = 0, learning = 0, mastered = 0;
    for (const q of this.questions) {
      const st = states[q.id];
      if (!st || st.suspended) continue;
      if (!st.seen) fresh++;
      else if (st.level >= MASTERED_LEVEL) mastered++;
      else learning++;
    }
    const total = fresh + learning + mastered;
    return { new: fresh, learning, mastered, total, pct: total ? (100 * mastered) / total : 0 };
  });

  constructor(key: string, questions: FillBlanksQuestion[], options: { maxDistractors?: number } = {}) {
    this.maxDistractors = options.maxDistractors ?? 3;
    this.key = key;
    this.questions = questions;
    for (const q of questions) this.byId.set(q.id, q);

    let saved: { states?: Record<string, CardState>; tick?: number } = {};
    try { saved = JSON.parse(localStorage.getItem(key) ?? '{}'); } catch { /* vacío o corrupto */ }
    const states: Record<string, CardState> = {};
    for (const q of questions) states[q.id] = { ...newState(q.id), ...saved.states?.[q.id] };
    this.states.set(states);
    this.tick.set(saved.tick ?? 0);
    this.next();
  }

  next(avoid?: string) {
    const id = pickNext(this.questions.map(q => q.id), this.states(), this.tick(), avoid);
    const q = id ? this.byId.get(id)! : null;
    this.current.set(q);
    this.view.set(q ? present(q, this.maxDistractors) : null);
  }

  /** Acierto = "Bien", error = "Otra vez". */
  answer(correct: boolean) {
    const q = this.current();
    if (!q) return;
    const t = this.tick() + 1;
    this.tick.set(t);
    this.states.update(s => ({ ...s, [q.id]: rate(s[q.id], correct ? 3 : 1, t) }));
    try {
      localStorage.setItem(this.key, JSON.stringify({ states: this.states(), tick: this.tick() }));
    } catch { /* modo privado o sin espacio */ }
    this.next(q.id);
  }
}
