export type SubjectId = 'dia-li' | 'lich-su';

export type OptionLetter = 'A' | 'B' | 'C' | 'D';
export type SubOptionLetter = 'a' | 'b' | 'c' | 'd';

export interface McqQuestion {
  id: number;
  question: string;
  options: Record<OptionLetter, string>;
  correct: OptionLetter;
}

export interface TrueFalseStatement {
  key: SubOptionLetter;
  text: string;
  isTrue: boolean;
}

export interface TrueFalseQuestion {
  id: number;
  prompt: string;
  passages: string[];
  statements: TrueFalseStatement[];
}

export interface SubjectDataset {
  id: SubjectId;
  title: string;
  subtitle: string;
  examTitle: string;
  part1Title: string;
  part2Title: string;
  mcqs: McqQuestion[];
  trueFalse: TrueFalseQuestion[];
}

export type QuizScope = 'all' | 'part1' | 'part2';
export type TimerMinutes = 15 | 30 | 45;

export interface QuizConfig {
  subjectId: SubjectId;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  durationMinutes: TimerMinutes;
  scope: QuizScope;
}

export interface PreparedOption {
  displayLetter: OptionLetter;
  originalLetter: OptionLetter;
  text: string;
}

export interface PreparedMcq {
  uid: string;
  originalId: number;
  question: string;
  options: PreparedOption[];
  correctDisplayLetter: OptionLetter;
}

export interface PreparedStatement {
  key: SubOptionLetter;
  text: string;
  isTrue: boolean;
}

export interface PreparedTrueFalse {
  uid: string;
  originalId: number;
  prompt: string;
  passages: string[];
  statements: PreparedStatement[];
}

export interface PreparedQuiz {
  subjectId: SubjectId;
  subjectTitle: string;
  config: QuizConfig;
  mcqs: PreparedMcq[];
  trueFalse: PreparedTrueFalse[];
  totalItems: number;
}

export interface UserAnswers {
  mcq: Record<string, OptionLetter>;
  tf: Record<string, Partial<Record<SubOptionLetter, boolean>>>;
}

export interface GradedSummary {
  score10: number;
  mcqCorrect: number;
  mcqTotal: number;
  tfStatementsCorrect: number;
  tfStatementsTotal: number;
  tfFullQuestionsCorrect: number;
  tfQuestionsTotal: number;
  totalCorrectUnits: number;
  totalUnits: number;
  answeredItems: number;
  totalItems: number;
  elapsedSeconds: number;
}
