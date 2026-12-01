export interface VocabEntry {
  id: string; unit: number; word: string; reading: string;
  meaning: string; example: string; translation: string; note?: string;
}

export type Direction = 'fwd' | 'rev'; // fwd: japonés → español, rev: español → japonés

export interface VocabCard { id: string; entry: VocabEntry; dir: Direction; }

/** Frase completa: saca las marcas {{ }}. */
export const fullPhrase = (s: string) => s.replace(/\{\{|\}\}/g, '');
/** Frase con la palabra tapada. */
export const censoredPhrase = (s: string) => s.replace(/ ?\{\{.*?\}\}/g, '＿＿＿');
