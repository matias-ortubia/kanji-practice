import { Injectable, computed, signal } from '@angular/core';

import { CardState } from '../../../core/srs/srs.models';
import {
  MASTERED_LEVEL,
  newState,
  pickNext,
  rate
} from '../../../core/srs/scheduler';

import data from './data/particles.json';

import {
  ParticleData,
  ParticleQuestion,
  ParticleQuestionView
} from './particles.models';

import { present } from './particles.questions';

const KEY = 'srs:particles:v1';

@Injectable({ providedIn: 'root' })
export class ParticlesService {
  private readonly data = data as ParticleData;
  private readonly questions = this.data.questions;

  private readonly byId = new Map(
    this.questions.map(q => [q.id, q])
  );

  readonly states = signal<Record<string, CardState>>({});
  readonly view = signal<ParticleQuestionView | null>(null);

  private readonly current = signal<ParticleQuestion | null>(null);
  private readonly tick = signal(0);

  readonly counts = computed(() => {
    const states = this.states();

    let fresh = 0;
    let learning = 0;
    let mastered = 0;

    for (const q of this.questions) {
      const st = states[q.id];

      if (!st || st.suspended) continue;

      if (!st.seen) fresh++;
      else if (st.level >= MASTERED_LEVEL) mastered++;
      else learning++;
    }

    const total = fresh + learning + mastered;

    return {
      new: fresh,
      learning,
      mastered,
      total,
      pct: total ? (100 * mastered) / total : 0
    };
  });

  constructor() {
    let saved: {
      states?: Record<string, CardState>;
      tick?: number;
    } = {};

    try {
      saved = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    } catch {}

    const states: Record<string, CardState> = {};

    for (const q of this.questions) {
      states[q.id] = {
        ...newState(q.id),
        ...saved.states?.[q.id]
      };
    }

    this.states.set(states);
    this.tick.set(saved.tick ?? 0);

    this.next();
  }

  next(avoid?: string) {
    const id = pickNext(
      this.questions.map(q => q.id),
      this.states(),
      this.tick(),
      avoid
    );

    const q = id ? this.byId.get(id)! : null;

    this.current.set(q);
    this.view.set(q ? present(q) : null);
  }

  answer(correct: boolean) {
    const q = this.current();
    if (!q) return;

    const t = this.tick() + 1;
    this.tick.set(t);

    this.states.update(states => ({
      ...states,
      [q.id]: rate(
        states[q.id],
        correct ? 3 : 1,
        t
      )
    }));

    try {
      localStorage.setItem(
        KEY,
        JSON.stringify({
          states: this.states(),
          tick: this.tick()
        })
      );
    } catch {}

    this.next(q.id);
  }
}
