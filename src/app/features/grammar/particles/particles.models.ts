export interface ParticleQuestion {
  id: string;
  unit: number;
  segments: string[];
  answers: string[];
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
  answers: string[];
  explanation: string;
}