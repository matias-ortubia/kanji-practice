import {
  ParticleQuestion,
  ParticleQuestionView,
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

  // Cada respuesta alternativa aparece como opción.
  // Conservamos repeticiones cuando corresponden a distintos espacios.
  const correctOptions = question.answers.flatMap(answer =>
    Array.isArray(answer) ? answer : [answer]
  );

  const distractors = [...new Set(question.distractors)]
    .filter(option => !correctOptions.includes(option));

  return {
    segments: [...question.segments],
    answers: question.answers.map(answer =>
      Array.isArray(answer) ? [...answer] : answer
    ),
    options: shuffle([...correctOptions, ...distractors]),
    explanation: `<p>${question.translation}</p><p>${question.explanation}</p>`,
  };
}