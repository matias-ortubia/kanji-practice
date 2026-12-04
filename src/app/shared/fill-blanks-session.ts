import { signal } from '@angular/core';
import { SweepQueue } from './sweep-queue';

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

/**
 * Sesión de estudio para preguntas de completar huecos (partículas, estructuras...).
 * Recorre el mazo en cola: acierto → al final; error → reaparece más adelante (ver SweepQueue).
 */
export class FillBlanksSession {
  readonly view = signal<FillBlanksView | null>(null);
  readonly counts: SweepQueue['counts'];

  private readonly queue: SweepQueue;
  private readonly byId = new Map<string, FillBlanksQuestion>();
  private readonly maxDistractors: number;

  constructor(key: string, questions: FillBlanksQuestion[], options: { maxDistractors?: number } = {}) {
    this.maxDistractors = options.maxDistractors ?? 3;
    for (const q of questions) this.byId.set(q.id, q);
    // Clave propia: no pisa el progreso del esquema anterior (srs:...:v1).
    this.queue = new SweepQueue(key + ':sweep', questions.map(q => q.id));
    this.counts = this.queue.counts;
    this.next();
  }

  next() {
    const id = this.queue.front;
    const q = id ? this.byId.get(id)! : null;
    this.view.set(q ? present(q, this.maxDistractors) : null);
  }

  /** Acierto → la tarjeta va al final; error → vuelve más adelante. */
  answer(correct: boolean) {
    this.queue.answer(correct);
    this.next();
  }
}
