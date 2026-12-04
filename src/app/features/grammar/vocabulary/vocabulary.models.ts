import { FillBlanksQuestion } from '../../../shared/fill-blanks-session';

export interface VocabEntry {
  id: string; unit: number; word: string; reading: string;
  meaning: string; example: string; translation: string; note?: string;
}

export type Direction = 'fwd' | 'rev'; // fwd: japonés → español, rev: español → japonés

/** Tarjeta clásica: palabra ↔ significado (dos por palabra, una por dirección). */
export interface FlashCard { kind: 'flash'; id: string; entry: VocabEntry; dir: Direction; }

/** Tarjeta de completar un hueco con una palabra de vocabulario. */
export interface FillCard { kind: 'fill'; id: string; unit: number; question: FillBlanksQuestion; }

/** Para sumar un tipo nuevo: agregar su interfaz acá, a la unión y a `cardUnit`. */
export type VocabCard = FlashCard | FillCard;

export const cardUnit = (c: VocabCard): number => (c.kind === 'flash' ? c.entry.unit : c.unit);

/** Frase completa: saca las marcas {{ }}. */
export const fullPhrase = (s: string) => s.replace(/\{\{|\}\}/g, '');
/** Frase con la palabra tapada. */
export const censoredPhrase = (s: string) => s.replace(/ ?\{\{.*?\}\}/g, '＿＿＿');
