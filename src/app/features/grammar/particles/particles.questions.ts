import {
  ParticleQuestion,
  ParticleQuestionView
} from './particles.models';

function shuffle<T>(items: T[]): T[] {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

export function present(
  question: ParticleQuestion
): ParticleQuestionView {
  if (question.segments.length !== question.answers.length + 1) {
    throw new Error(`Cantidad de espacios inválida: ${question.id}`);
  }

  const answers = [...question.answers];

  const distractors = shuffle(
    [...new Set(question.distractors)].filter(option => !answers.includes(option))
  ).slice(0, 3);

  const options = shuffle([...answers, ...distractors]);

  return {
    segments: [...question.segments],
    answers,
    options,
    explanation: `
      <p>${question.translation}</p>
      <p>${question.explanation}</p>
    `
  };
}