import { dataUrl, getJson, shuffle } from './data';

export interface Answer {
  text: string;
  correct: boolean;
}

export interface Question {
  question: string;
  answers: Answer[];
}

/** The feed nearly always puts the right answer first, so the answers are shuffled. */
export const getQuestions = async (signal?: AbortSignal): Promise<Question[]> =>
  (await getJson<Question[]>(dataUrl(18), signal)).map(({ question, answers }) => ({
    question,
    answers: shuffle(answers),
  }));
