export type Register = 'sonkeigo' | 'kenjougo' | 'teineigo';

export interface Concept {
  id: string;
  base: string;
  meaning: string;
  forms: Partial<Record<Register, string[]>>;
  note?: string;
}

export interface Pattern {
  id: string; pattern: string; register: Register;
  example: string; translation: string; note?: string;
}

export interface KeigoData { concepts: Concept[]; patterns: Pattern[]; }

export type KeigoQuestion =
  | { id: string; kind: 'form'; concept: Concept; register: Register }
  | { id: string; kind: 'register'; text: string; register: Register; extra: string };

/** Lo que recibe el componente de opciones. */
export interface QuestionView {
  prompt: string; hint: string; options: string[]; correct: number; explanation: string;
}
