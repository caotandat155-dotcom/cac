import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countAnsweredItems,
  formatTimeMMSS,
  getDatasetBySubject,
  gradeQuiz,
  prepareQuiz,
} from './quizEngine';
import { formatSubjectToNotepad } from './notepadFormatter';
import { buildStandaloneQuizHtml } from './standaloneHtmlBuilder';

test('datasets match expected question counts from source images', () => {
  const diaLi = getDatasetBySubject('dia-li');
  const lichSu = getDatasetBySubject('lich-su');

  assert.equal(diaLi.mcqs.length, 75);
  assert.equal(diaLi.trueFalse.length, 6);
  assert.equal(lichSu.mcqs.length, 100);
  assert.equal(lichSu.trueFalse.length, 4);
});

test('prepareQuiz remaps correct option accurately when options are shuffled', () => {
  let seed = 0.73;
  const pseudoRng = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };

  const quiz = prepareQuiz(
    {
      subjectId: 'dia-li',
      shuffleQuestions: true,
      shuffleOptions: true,
      durationMinutes: 30,
      scope: 'all',
    },
    pseudoRng
  );

  assert.equal(quiz.mcqs.length, 75);
  assert.equal(quiz.trueFalse.length, 6);

  const rawDataset = getDatasetBySubject('dia-li');
  for (const q of quiz.mcqs) {
    const raw = rawDataset.mcqs.find((r) => r.id === q.originalId);
    assert.ok(raw, `Original question ${q.originalId} should exist`);
    const correctOpt = q.options.find((o) => o.displayLetter === q.correctDisplayLetter);
    assert.ok(correctOpt, 'Mapped correct option should exist');
    assert.equal(correctOpt.text, raw.options[raw.correct]);
  }
});

test('gradeQuiz computes score10 and counts accurately for mixed answers', () => {
  const quiz = prepareQuiz({
    subjectId: 'lich-su',
    shuffleQuestions: false,
    shuffleOptions: false,
    durationMinutes: 45,
    scope: 'all',
  });

  // Answer first 50 MCQs correctly, rest unanswered; answer first 2 TF completely right
  const mcqAnswers: Record<string, 'A' | 'B' | 'C' | 'D'> = {};
  for (let i = 0; i < 50; i++) {
    const q = quiz.mcqs[i];
    mcqAnswers[q.uid] = q.correctDisplayLetter;
  }

  const tfAnswers: Record<string, Partial<Record<'a' | 'b' | 'c' | 'd', boolean>>> = {};
  for (let i = 0; i < 2; i++) {
    const tf = quiz.trueFalse[i];
    tfAnswers[tf.uid] = {
      a: tf.statements[0].isTrue,
      b: tf.statements[1].isTrue,
      c: tf.statements[2].isTrue,
      d: tf.statements[3].isTrue,
    };
  }

  const progress = countAnsweredItems(quiz, { mcq: mcqAnswers, tf: tfAnswers });
  assert.equal(progress.answeredItems, 52);
  assert.equal(progress.totalItems, 104);
  assert.equal(progress.percentage, 50);

  const summary = gradeQuiz(quiz, { mcq: mcqAnswers, tf: tfAnswers }, 625);
  assert.equal(summary.mcqCorrect, 50);
  assert.equal(summary.mcqTotal, 100);
  assert.equal(summary.tfStatementsCorrect, 8);
  assert.equal(summary.tfStatementsTotal, 16);
  assert.equal(summary.tfFullQuestionsCorrect, 2);
  // (50 + 8) / (100 + 16) * 10 = 58 / 116 * 10 = 5.0
  assert.equal(summary.score10, 5);
  assert.equal(formatTimeMMSS(summary.elapsedSeconds), '10:25');
});

test('notepad formatter and standalone HTML builder produce complete outputs', () => {
  const diaLiText = formatSubjectToNotepad(getDatasetBySubject('dia-li'), 'full');
  assert.ok(diaLiText.includes('Câu 75:'));
  assert.ok(diaLiText.includes('DANH SÁCH ĐÁP ÁN - ĐỊA LÍ 10'));
  assert.ok(diaLiText.includes('Câu 1: a) Sai | b) Đúng | c) Sai | d) Sai'));

  const html = buildStandaloneQuizHtml();
  assert.ok(html.includes('<!DOCTYPE html>'));
  assert.ok(html.includes('Địa Lí'));
  assert.ok(html.includes('Lịch Sử'));
});
