import { Injectable, computed, signal } from '@angular/core';
import { CardState, Rating } from '../../../core/srs/srs.models';
import { MASTERED_LEVEL, newState, pickNext, previewGap, rate } from '../../../core/srs/scheduler';
import { FillBlanksQuestion, FillBlanksView, present } from '../../../shared/fill-blanks-session';
import entries from './data/vocabulary.json';
import fillData from './data/vocabulary-fill.json';
import { FillCard, FlashCard, VocabCard, VocabEntry, cardUnit } from './vocabulary.models';

const PROGRESS_KEY = 'srs:vocab:v1';
const UNITS_KEY = 'srs:vocab:units';
const MAX_DISTRACTORS = 3;

@Injectable({ providedIn: 'root' })
export class VocabularyService {
  // Cada palabra genera dos tarjetas con progreso independiente...
  private readonly flash: FlashCard[] = (entries as VocabEntry[]).flatMap(entry => [
    { kind: 'flash' as const, id: `${entry.id}:fwd`, entry, dir: 'fwd' as const },
    { kind: 'flash' as const, id: `${entry.id}:rev`, entry, dir: 'rev' as const },
  ]);
  // ...y cada frase de completar es una tarjeta más del mismo mazo.
  private readonly fill: FillCard[] = (fillData as { questions: FillBlanksQuestion[] }).questions
    .map(q => ({ kind: 'fill' as const, id: q.id, unit: q.unit, question: q }));

  private readonly all: VocabCard[] = [...this.flash, ...this.fill];
  private readonly byId = new Map(this.all.map(c => [c.id, c]));
  readonly units = [...new Set(this.all.map(cardUnit))].sort((a, b) => a - b);

  readonly selectedUnits = signal<number[]>(this.units);
  readonly cards = computed(() => this.all.filter(c => this.selectedUnits().includes(cardUnit(c))));

  readonly states = signal<Record<string, CardState>>({});
  readonly current = signal<VocabCard | null>(null);
  /** Vistas separadas por tipo: así la plantilla no necesita estrechar tipos. */
  readonly flashCard = computed(() => {
    const c = this.current();
    return c?.kind === 'flash' ? c : null;
  });
  readonly fillView = signal<FillBlanksView | null>(null);
  readonly revealed = signal(false);
  private readonly tick = signal(0);

  readonly counts = computed(() => {
    const s = this.states();
    let fresh = 0, learning = 0, mastered = 0;
    for (const c of this.cards()) {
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
    try { saved = JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? '{}'); } catch { /* vacío o corrupto */ }
    const states: Record<string, CardState> = {};
    for (const c of this.all) states[c.id] = { ...newState(c.id), ...saved.states?.[c.id] };
    this.states.set(states);
    this.tick.set(saved.tick ?? 0);

    try {
      const u = (JSON.parse(localStorage.getItem(UNITS_KEY) ?? '[]') as number[]).filter(n => this.units.includes(n));
      if (u.length) this.selectedUnits.set(u);
    } catch { /* sin storage */ }
    this.next();
  }

  toggleUnit(u: number) {
    const cur = this.selectedUnits();
    const next = cur.includes(u) ? cur.filter(x => x !== u) : [...cur, u];
    if (next.length) this.setUnits(next); // siempre queda al menos una unidad
  }

  selectAll() { this.setUnits(this.units); }

  /** `avoidKey`: id de la palabra (flash) o de la pregunta (fill) que no debe repetirse enseguida. */
  next(avoidKey?: string) {
    const id = pickNext(
      this.cards().map(c => c.id), this.states(), this.tick(),
      avoidKey ? (cid: string) => cid === avoidKey || cid.startsWith(avoidKey + ':') : undefined,
    );
    const card = id ? this.byId.get(id)! : null;
    this.current.set(card);
    // La vista de huecos se arma una sola vez por tarjeta (mezcla las opciones al presentarla).
    this.fillView.set(card?.kind === 'fill' ? present(card.question, MAX_DISTRACTORS) : null);
    this.revealed.set(false);
  }

  /** Respuesta de una tarjeta flash (Otra vez / Difícil / Bien / Fácil). */
  answer(r: Rating) {
    const c = this.current();
    if (c?.kind !== 'flash') return;
    this.record(c, r);
    this.next(c.entry.id); // evita mostrar enseguida la otra dirección de la misma palabra
  }

  /** Respuesta de una tarjeta de huecos: acierto = "Bien", error = "Otra vez". */
  answerFill(correct: boolean) {
    const c = this.current();
    if (c?.kind !== 'fill') return;
    this.record(c, correct ? 3 : 1);
    this.next(c.id);
  }

  label(r: Rating): string {
    const c = this.current();
    return c ? `en ${previewGap(this.states()[c.id], r, this.tick() + 1)}` : '';
  }

  private record(c: VocabCard, r: Rating) {
    const t = this.tick() + 1;
    this.tick.set(t);
    this.states.update(s => ({ ...s, [c.id]: rate(s[c.id], r, t) }));
    this.save();
  }

  private setUnits(units: number[]) {
    this.selectedUnits.set(units);
    try { localStorage.setItem(UNITS_KEY, JSON.stringify(units)); } catch { /* sin storage */ }
    this.next();
  }

  private save() {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify({ states: this.states(), tick: this.tick() }));
    } catch { /* modo privado o sin espacio */ }
  }
}
