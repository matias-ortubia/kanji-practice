export type ParticleAnswer = string | string[];

export interface ParticleQuestion {
  id: string;
  unit: number;
  segments: string[];
  answers: ParticleAnswer[];
  distractors: string[];
  translation: string;
  explanation: string;
}

export interface ParticleData {
  questions: ParticleQuestion[];
}

export interface ParticleQuestionView {
  segments: string[];
  options: string[];
  answers: ParticleAnswer[];
  explanation: string;
}