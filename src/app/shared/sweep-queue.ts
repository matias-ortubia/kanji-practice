import { computed, signal } from '@angular/core';

export type SweepResult = 'ok' | 'bad';

// Dónde reaparece una tarjeta fallada: a la mitad del mazo, pero nunca más lejos que MAX tarjetas.
// Con mazos grandes el tope evita que tarde demasiado en volver; con mazos chicos manda la mitad.
const WRONG_GAP_RATIO = 0.5;
const WRONG_GAP_MAX = 20;

function shuffle<T>(items: T[]): T[] {
  const r = [...items];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

/**
 * Cola para recorrer un mazo rápido (partículas, estructuras, keigo):
 * - acierto → la tarjeta pasa al final del mazo.
 * - error   → vuelve a aparecer más adelante, dejando pasar varias tarjetas antes.
 * El orden y el último resultado de cada tarjeta se guardan en localStorage.
 */
export class SweepQueue {
  readonly order = signal<string[]>([]);
  readonly results = signal<Record<string, SweepResult>>({});

  /** sin ver = nunca respondida · aprendiendo = la última vez falló · dominadas = la última vez acertó. */
  readonly counts = computed(() => {
    const r = this.results();
    let fresh = 0, learning = 0, mastered = 0;
    for (const id of this.ids) {
      if (r[id] === 'ok') mastered++;
      else if (r[id] === 'bad') learning++;
      else fresh++;
    }
    const total = this.ids.length;
    return { new: fresh, learning, mastered, total, pct: total ? (100 * mastered) / total : 0 };
  });

  constructor(private readonly key: string, private readonly ids: string[]) {
    let saved: { order?: string[]; results?: Record<string, SweepResult> } = {};
    try { saved = JSON.parse(localStorage.getItem(key) ?? '{}'); } catch { /* vacío o corrupto */ }

    const known = new Set(ids);
    const kept: string[] = [];
    const seen = new Set<string>();
    for (const id of saved.order ?? []) {
      if (known.has(id) && !seen.has(id)) { seen.add(id); kept.push(id); }
    }
    // Las tarjetas nuevas (primer uso o ejercicios agregados después) van adelante, mezcladas.
    const fresh = shuffle(ids.filter(id => !seen.has(id)));
    this.order.set([...fresh, ...kept]);

    const results: Record<string, SweepResult> = {};
    for (const id of ids) if (saved.results?.[id]) results[id] = saved.results[id];
    this.results.set(results);
  }

  get front(): string | null {
    return this.order()[0] ?? null;
  }

  /** Registra el resultado de la tarjeta de adelante y la reubica. */
  answer(correct: boolean) {
    const [id, ...rest] = this.order();
    if (!id) return;
    const gap = Math.max(1, Math.min(Math.floor(this.ids.length * WRONG_GAP_RATIO), WRONG_GAP_MAX));
    rest.splice(correct ? rest.length : Math.min(gap, rest.length), 0, id);
    this.order.set(rest);
    this.results.update(r => ({ ...r, [id]: correct ? 'ok' : 'bad' }));
    try {
      localStorage.setItem(this.key, JSON.stringify({ order: this.order(), results: this.results() }));
    } catch { /* modo privado o sin espacio */ }
  }
}
