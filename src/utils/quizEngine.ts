import { diaLiData } from '../data/diaLiData';
import { lichSuData } from '../data/lichSuData';
import type {
  GradedSummary,
  OptionLetter,
  PreparedMcq,
  PreparedOption,
  PreparedQuiz,
  PreparedTrueFalse,
  QuizConfig,
  SubjectDataset,
  SubjectId,
  SubOptionLetter,
  UserAnswers,
} from '../types/quiz';

const OPTION_LETTERS: OptionLetter[] = ['A', 'B', 'C', 'D'];
const SUB_LETTERS: SubOptionLetter[] = ['a', 'b', 'c', 'd'];

export function getDatasetBySubject(subjectId: SubjectId): SubjectDataset {
  return subjectId === 'dia-li' ? diaLiData : lichSuData;
}

export function shuffleArray<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function prepareQuiz(
  config: QuizConfig,
  rng: () => number = Math.random
): PreparedQuiz {
  const dataset = getDatasetBySubject(config.subjectId);

  const includePart1 = config.scope === 'all' || config.scope === 'part1';
  const includePart2 = config.scope === 'all' || config.scope === 'part2';

  const rawMcqs = includePart1 ? dataset.mcqs : [];
  const orderedMcqs = config.shuffleQuestions ? shuffleArray(rawMcqs, rng) : [...rawMcqs];

  const mcqs: PreparedMcq[] = orderedMcqs.map((q) => {
    const baseLetters = config.shuffleOptions
      ? shuffleArray(OPTION_LETTERS, rng)
      : [...OPTION_LETTERS];

    const options: PreparedOption[] = baseLetters.map((origLetter, idx) => ({
      displayLetter: OPTION_LETTERS[idx],
      originalLetter: origLetter,
      text: q.options[origLetter],
    }));

    const correctOption = options.find((opt) => opt.originalLetter === q.correct);
    const correctDisplayLetter = correctOption ? correctOption.displayLetter : q.correct;

    return {
      uid: `p1-${q.id}`,
      originalId: q.id,
      question: q.question,
      options,
      correctDisplayLetter,
    };
  });

  const rawTf = includePart2 ? dataset.trueFalse : [];
  const orderedTf = config.shuffleQuestions ? shuffleArray(rawTf, rng) : [...rawTf];

  const trueFalse: PreparedTrueFalse[] = orderedTf.map((tf) => ({
    uid: `p2-${tf.id}`,
    originalId: tf.id,
    prompt: tf.prompt,
    passages: [...tf.passages],
    statements: tf.statements.map((st) => ({ ...st })),
  }));

  return {
    subjectId: dataset.id,
    subjectTitle: dataset.title,
    config,
    mcqs,
    trueFalse,
    totalItems: mcqs.length + trueFalse.length,
  };
}

export function countAnsweredItems(quiz: PreparedQuiz, answers: UserAnswers): {
  answeredItems: number;
  totalItems: number;
  percentage: number;
} {
  let answeredMcq = 0;
  for (const q of quiz.mcqs) {
    if (answers.mcq[q.uid]) {
      answeredMcq += 1;
    }
  }

  let answeredTf = 0;
  for (const tf of quiz.trueFalse) {
    const entry = answers.tf[tf.uid];
    if (entry && SUB_LETTERS.every((k) => typeof entry[k] === 'boolean')) {
      answeredTf += 1;
    }
  }

  const answeredItems = answeredMcq + answeredTf;
  const totalItems = quiz.totalItems;
  const percentage = totalItems > 0 ? Math.round((answeredItems / totalItems) * 100) : 0;

  return { answeredItems, totalItems, percentage };
}

export function gradeQuiz(
  quiz: PreparedQuiz,
  answers: UserAnswers,
  elapsedSeconds: number
): GradedSummary {
  let mcqCorrect = 0;
  for (const q of quiz.mcqs) {
    if (answers.mcq[q.uid] === q.correctDisplayLetter) {
      mcqCorrect += 1;
    }
  }

  let tfStatementsCorrect = 0;
  let tfFullQuestionsCorrect = 0;
  let tfStatementsTotal = 0;

  for (const tf of quiz.trueFalse) {
    const entry = answers.tf[tf.uid] || {};
    let qCorrectCount = 0;
    for (const st of tf.statements) {
      tfStatementsTotal += 1;
      if (entry[st.key] === st.isTrue) {
        tfStatementsCorrect += 1;
        qCorrectCount += 1;
      }
    }
    if (qCorrectCount === tf.statements.length && tf.statements.length > 0) {
      tfFullQuestionsCorrect += 1;
    }
  }

  const mcqTotal = quiz.mcqs.length;
  const tfQuestionsTotal = quiz.trueFalse.length;
  const totalCorrectUnits = mcqCorrect + tfStatementsCorrect;
  const totalUnits = mcqTotal + tfStatementsTotal;

  const score10 =
    totalUnits > 0 ? Math.round((totalCorrectUnits / totalUnits) * 1000) / 100 : 0;

  const { answeredItems, totalItems } = countAnsweredItems(quiz, answers);

  return {
    score10,
    mcqCorrect,
    mcqTotal,
    tfStatementsCorrect,
    tfStatementsTotal,
    tfFullQuestionsCorrect,
    tfQuestionsTotal,
    totalCorrectUnits,
    totalUnits,
    answeredItems,
    totalItems,
    elapsedSeconds: Math.max(0, Math.floor(elapsedSeconds)),
  };
}

export function formatTimeMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
