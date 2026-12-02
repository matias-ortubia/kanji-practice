import { KeigoData, KeigoQuestion, QuestionView, Register } from './keigo.models';

const REGISTERS: Register[] = ['sonkeigo', 'kenjougo', 'teineigo'];
const LABEL: Record<Register, string> = { sonkeigo: 'Sonkeigo', kenjougo: 'Kenjougo', teineigo: 'Teineigo' };
const HINT: Record<Register, string> = {
  sonkeigo: 'sonkeigo (lenguaje respetuoso)',
  kenjougo: 'kenjougo (lenguaje humilde)',
  teineigo: 'teineigo (lenguaje cortés)',
};

const pick = <T>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
const shuffle = <T>(a: T[]): T[] => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};

export function buildQuestions(data: KeigoData): KeigoQuestion[] {
  const out: KeigoQuestion[] = [];
  // Una forma como いらっしゃいます puede ser de varios verbos: se pregunta una sola vez.
  const byText = new Map<string, { id: string; register: Register; of: string[] }>();

  for (const c of data.concepts) {
    for (const register of REGISTERS) {
      const list = c.forms[register];
      if (!list?.length) continue;
      out.push({ id: `form:${c.id}:${register}`, kind: 'form', concept: c, register });
      if (register === 'teineigo') continue;
      list.forEach((text, i) => {
        const e = byText.get(text) ?? { id: `reg:${c.id}:${register}:${i}`, register, of: [] };
        e.of.push(`<span>${c.base}</span> (${c.meaning})`);
        byText.set(text, e);
      });
    }
  }
  for (const [text, e] of byText) {
    out.push({ id: e.id, kind: 'register', text, register: e.register, extra: `Forma de ${e.of.join(', ')}.` });
  }
  for (const p of data.patterns) {
    out.push({
      id: `reg:${p.id}`, kind: 'register', text: p.pattern, register: p.register,
      extra: `<span>${p.example}</span><br>${p.translation}${p.note ? '<br>' + p.note : ''}`,
    });
  }
  return out;
}

/** Arma lo que se ve en pantalla (las opciones se barajan cada vez). */
export function present(q: KeigoQuestion, data: KeigoData): QuestionView {
  if (q.kind === 'register') {
    return {
      prompt: q.text,
      hint: '¿Qué tipo de keigo es?',
      options: REGISTERS.map(r => LABEL[r]),
      correct: REGISTERS.indexOf(q.register),
      explanation: `<b>${LABEL[q.register]}</b><br>${q.extra}`,
    };
  }

  const { concept, register } = q;
  const valid = concept.forms[register]!;
  const correct = pick(valid);
  const sameConcept = REGISTERS
    .filter(r => r !== register && concept.forms[r]?.length)
    .map(r => pick(concept.forms[r]!))
    .filter(f => !valid.includes(f));
  const others = [...new Set(data.concepts.filter(c => c !== concept).flatMap(c => c.forms[register] ?? []))]
    .filter(f => !valid.includes(f) && !sameConcept.includes(f));
  const options = shuffle([correct, ...sameConcept, ...shuffle(others)].slice(0, 4));

  const lines = REGISTERS
    .filter(r => concept.forms[r]?.length)
    .map(r => `<b>${LABEL[r]}:</b> <span>${concept.forms[r]!.join(' /  ')}</span>`) // doble espacio: el pipe se come uno
    .join('<br>');

  return {
    prompt: concept.base,
    hint: `${concept.meaning} → <b>${HINT[register]}</b>`,
    options,
    correct: options.indexOf(correct),
    explanation: lines + (concept.note ? `<br>${concept.note}` : ''),
  };
}
