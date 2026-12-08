import { useState } from 'react';
import {
  Check,
  Clock,
  Grid2X2,
  Send,
  X,
  AlertCircle,
} from 'lucide-react';
import type {
  GradedSummary,
  OptionLetter,
  PreparedQuiz,
  SubOptionLetter,
  UserAnswers,
} from '../types/quiz';
import { countAnsweredItems, formatTimeMMSS } from '../utils/quizEngine';
import { ResultSummary } from './ResultSummary';

interface QuizRunnerProps {
  quiz: PreparedQuiz;
  answers: UserAnswers;
  remainingSeconds: number;
  submittedSummary: GradedSummary | null;
  isReviewing: boolean;
  onSelectMcq: (uid: string, letter: OptionLetter) => void;
  onSelectTf: (uid: string, key: SubOptionLetter, value: boolean) => void;
  onSubmit: () => void;
  onToggleReview: () => void;
  onRetry: () => void;
  onBackToSetup: () => void;
}

export function QuizRunner({
  quiz,
  answers,
  remainingSeconds,
  submittedSummary,
  isReviewing,
  onSelectMcq,
  onSelectTf,
  onSubmit,
  onToggleReview,
  onRetry,
  onBackToSetup,
}: QuizRunnerProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);

  const progress = countAnsweredItems(quiz, answers);
  const isSubmitted = submittedSummary !== null;
  const isLowTime = !isSubmitted && remainingSeconds <= 120;

  const jumpToQuestion = (uid: string) => {
    setDrawerOpen(false);
    const el = document.getElementById(`question-${uid}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleRequestSubmit = () => {
    if (progress.answeredItems < progress.totalItems) {
      setConfirmModalOpen(true);
    } else {
      onSubmit();
    }
  };

  const renderQuestionGrid = () => (
    <div className="space-y-4">
      {quiz.mcqs.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-semibold text-slate-500">
            Phần I ({quiz.mcqs.length} câu)
          </p>
          <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-5">
            {quiz.mcqs.map((q, idx) => {
              const picked = answers.mcq[q.uid];
              let btnStyle = 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50';
              if (isSubmitted) {
                const isOk = picked === q.correctDisplayLetter;
                btnStyle = isOk
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                  : 'border-rose-400 bg-rose-50 text-rose-800';
              } else if (picked) {
                btnStyle = 'border-blue-600 bg-blue-600 text-white';
              }
              return (
                <button
                  key={q.uid}
                  type="button"
                  onClick={() => jumpToQuestion(q.uid)}
                  className={`min-h-[38px] rounded-lg border font-mono text-xs font-semibold tabular-nums transition-colors ${btnStyle}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {quiz.trueFalse.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-semibold text-slate-500">
            Phần II Đúng/Sai ({quiz.trueFalse.length} câu)
          </p>
          <div className="grid grid-cols-4 gap-1.5">
            {quiz.trueFalse.map((tf, idx) => {
              const entry = answers.tf[tf.uid] || {};
              const completed = ['a', 'b', 'c', 'd'].every(
                (k) => typeof entry[k as SubOptionLetter] === 'boolean'
              );
              let btnStyle = 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50';
              if (isSubmitted) {
                const allOk = tf.statements.every((st) => entry[st.key] === st.isTrue);
                btnStyle = allOk
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                  : 'border-amber-400 bg-amber-50 text-amber-900';
              } else if (completed) {
                btnStyle = 'border-blue-600 bg-blue-600 text-white';
              }
              return (
                <button
                  key={tf.uid}
                  type="button"
                  onClick={() => jumpToQuestion(tf.uid)}
                  className={`min-h-[38px] rounded-lg border font-mono text-xs font-semibold tabular-nums transition-colors ${btnStyle}`}
                >
                  Đ/S {idx + 1}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-12 sm:px-6">
      {/* Compact Sticky Quiz Status Bar (under 10% mobile height) */}
      <div className="sticky top-0 z-20 -mx-4 border-b border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur-md sm:top-14 sm:mx-0 sm:mt-4 sm:rounded-xl sm:border">
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 sm:gap-2 sm:text-sm">
              <span className="truncate">{quiz.subjectTitle}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-blue-700 whitespace-nowrap">
                {progress.answeredItems}/{progress.totalItems} ({progress.percentage}%)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 sm:gap-2">
            <div
              className={`flex items-center gap-1 font-mono text-xs font-bold tabular-nums sm:text-sm ${
                isLowTime ? 'text-rose-600' : 'text-slate-900'
              }`}
              aria-label="Thời gian còn lại"
            >
              <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              <span>{formatTimeMMSS(remainingSeconds)}</span>
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Mở danh sách câu hỏi"
              className="flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              <Grid2X2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden xs:inline">Mục lục</span>
            </button>

            {!isSubmitted && (
              <button
                type="button"
                onClick={handleRequestSubmit}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-blue-700 px-2.5 text-xs font-bold text-white hover:bg-blue-800 sm:px-3.5"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Nộp bài</span>
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div
          className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200"
          role="progressbar"
          aria-valuenow={progress.percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Tiến độ hoàn thành bài thi"
        >
          <div
            className="h-full rounded-full bg-blue-600 transition-all duration-200"
            style={{ width: `${progress.percentage}%` }}
          />
        </div>
      </div>

      {/* Results Banner when submitted */}
      {isSubmitted && submittedSummary && (
        <div className="mt-5">
          <ResultSummary
            subjectTitle={quiz.subjectTitle}
            summary={submittedSummary}
            isReviewing={isReviewing}
            onToggleReview={onToggleReview}
            onRetry={onRetry}
            onBackToSetup={onBackToSetup}
          />
        </div>
      )}

      {/* Main Content + Desktop Sidebar */}
      {(!isSubmitted || isReviewing) && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-8">
            {quiz.mcqs.length > 0 && (
              <section aria-label="Phần I: Trắc nghiệm chọn một đáp án">
                <div className="mb-4 border-b border-slate-200 pb-2">
                  <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                    Phần I. Trắc nghiệm nhiều lựa chọn
                  </h2>
                  <p className="text-xs text-slate-500">
                    Chọn một đáp án đúng nhất cho mỗi câu hỏi ({quiz.mcqs.length} câu)
                  </p>
                </div>

                <div className="space-y-4">
                  {quiz.mcqs.map((q, idx) => {
                    const picked = answers.mcq[q.uid];
                    const isCorrect = picked === q.correctDisplayLetter;

                    return (
                      <article
                        key={q.uid}
                        id={`question-${q.uid}`}
                        className="scroll-mt-32 rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="text-sm font-semibold text-slate-900 sm:text-base">
                            <span className="mr-1.5 font-mono text-blue-700 tabular-nums">
                              Câu {idx + 1}.
                            </span>
                            {q.question}
                          </h3>
                          {quiz.config.shuffleQuestions && (
                            <span className="shrink-0 font-mono text-xs text-slate-400 tabular-nums">
                              Gốc #{q.originalId}
                            </span>
                          )}
                        </div>

                        <div className="mt-3 space-y-2">
                          {q.options.map((opt) => {
                            const isPicked = picked === opt.displayLetter;
                            const isAnswer = opt.displayLetter === q.correctDisplayLetter;

                            let optionClass =
                              'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50';
                            if (isSubmitted) {
                              if (isAnswer) {
                                optionClass =
                                  'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
                              } else if (isPicked && !isAnswer) {
                                optionClass =
                                  'border-rose-400 bg-rose-50 text-rose-950';
                              } else {
                                optionClass = 'border-slate-200 bg-slate-50/50 text-slate-500';
                              }
                            } else if (isPicked) {
                              optionClass =
                                'border-blue-600 bg-blue-50 text-blue-950 font-semibold';
                            }

                            return (
                              <button
                                key={opt.displayLetter}
                                type="button"
                                disabled={isSubmitted}
                                onClick={() => onSelectMcq(q.uid, opt.displayLetter)}
                                aria-pressed={isPicked}
                                className={`flex min-h-[46px] w-full items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:text-[15px] ${optionClass}`}
                              >
                                <span
                                  className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold ${
                                    isSubmitted && isAnswer
                                      ? 'bg-emerald-600 text-white'
                                      : isSubmitted && isPicked && !isAnswer
                                        ? 'bg-rose-600 text-white'
                                        : isPicked
                                          ? 'bg-blue-700 text-white'
                                          : 'bg-slate-100 text-slate-700'
                                  }`}
                                >
                                  {opt.displayLetter}
                                </span>
                                <span className="flex-1 leading-snug">{opt.text}</span>
                                {isSubmitted && isAnswer && (
                                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                                )}
                                {isSubmitted && isPicked && !isAnswer && (
                                  <X className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {isSubmitted && (
                          <div
                            className={`mt-3 flex items-center gap-1.5 text-xs font-semibold ${
                              isCorrect ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {isCorrect ? (
                              <>
                                <Check className="h-4 w-4" aria-hidden="true" />
                                <span>Đúng</span>
                              </>
                            ) : (
                              <>
                                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                                <span>
                                  {picked
                                    ? `Sai · Bạn chọn ${picked}, đáp án đúng là ${q.correctDisplayLetter}`
                                    : `Chưa làm · Đáp án đúng là ${q.correctDisplayLetter}`}
                                </span>
                              </>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

            {quiz.trueFalse.length > 0 && (
              <section aria-label="Phần II: Trắc nghiệm Đúng/Sai">
                <div className="mb-4 border-b border-slate-200 pb-2 pt-2">
                  <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                    Phần II. Trắc nghiệm Đúng/Sai
                  </h2>
                  <p className="text-xs text-slate-500">
                    Trong mỗi ý a, b, c, d ở mỗi câu, chọn Đúng hoặc Sai ({quiz.trueFalse.length} câu)
                  </p>
                </div>

                <div className="space-y-5">
                  {quiz.trueFalse.map((tf, idx) => {
                    const entry = answers.tf[tf.uid] || {};

                    return (
                      <article
                        key={tf.uid}
                        id={`question-${tf.uid}`}
                        className="scroll-mt-32 rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                            <span className="mr-1.5 font-mono text-blue-700 tabular-nums">
                              Câu {idx + 1}.
                            </span>
                            {tf.prompt}
                          </h3>
                          {quiz.config.shuffleQuestions && (
                            <span className="shrink-0 font-mono text-xs text-slate-400 tabular-nums">
                              Gốc #{tf.originalId}
                            </span>
                          )}
                        </div>

                        <div className="mt-3 space-y-2 rounded-xl bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                          {tf.passages.map((p, pIdx) => (
                            <p key={pIdx}>{p}</p>
                          ))}
                        </div>

                        <div className="mt-3.5 space-y-2.5">
                          {tf.statements.map((st) => {
                            const val = entry[st.key];
                            const isOk = val === st.isTrue;

                            return (
                              <div
                                key={st.key}
                                className={`rounded-xl border p-3 ${
                                  isSubmitted
                                    ? isOk
                                      ? 'border-emerald-300 bg-emerald-50/50'
                                      : 'border-rose-300 bg-rose-50/50'
                                    : 'border-slate-200 bg-white'
                                }`}
                              >
                                <p className="text-sm text-slate-800">
                                  <span className="mr-1.5 font-mono font-bold text-slate-900">
                                    {st.key})
                                  </span>
                                  {st.text}
                                </p>

                                <div className="mt-2.5 flex items-center gap-2">
                                  {[true, false].map((choice) => {
                                    const label = choice ? 'Đúng' : 'Sai';
                                    const isSelected = val === choice;
                                    let btnCls =
                                      'border-slate-200 bg-white text-slate-700 hover:bg-slate-50';
                                    if (isSubmitted) {
                                      if (st.isTrue === choice) {
                                        btnCls =
                                          'border-emerald-600 bg-emerald-600 text-white font-semibold';
                                      } else if (isSelected && st.isTrue !== choice) {
                                        btnCls =
                                          'border-rose-600 bg-rose-600 text-white font-semibold';
                                      } else {
                                        btnCls = 'border-slate-200 bg-white/60 text-slate-400';
                                      }
                                    } else if (isSelected) {
                                      btnCls =
                                        'border-blue-600 bg-blue-700 text-white font-semibold';
                                    }

                                    return (
                                      <button
                                        key={label}
                                        type="button"
                                        disabled={isSubmitted}
                                        onClick={() => onSelectTf(tf.uid, st.key, choice)}
                                        aria-pressed={isSelected}
                                        className={`min-h-[42px] flex-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors sm:max-w-[140px] sm:text-sm ${btnCls}`}
                                      >
                                        {label}
                                      </button>
                                    );
                                  })}

                                  {isSubmitted && (
                                    <span
                                      className={`ml-auto text-xs font-semibold ${
                                        isOk ? 'text-emerald-700' : 'text-rose-700'
                                      }`}
                                    >
                                      {isOk
                                        ? 'Chính xác'
                                        : `Đáp án: ${st.isTrue ? 'Đúng' : 'Sai'}`}
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

            {!isSubmitted && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleRequestSubmit}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-800"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Nộp bài và chấm điểm</span>
                </button>
              </div>
            )}
          </div>

          {/* Desktop Sticky Navigator */}
          <aside className="hidden lg:sticky lg:top-36 lg:col-span-4 lg:block">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">Bảng câu hỏi</h2>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {progress.answeredItems}/{progress.totalItems}
                </span>
              </div>
              <div className="max-h-[calc(100vh-14.5rem)] overflow-y-auto pr-1">{renderQuestionGrid()}</div>
              {!isSubmitted && (
                <button
                  type="button"
                  onClick={handleRequestSubmit}
                  className="mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-blue-800"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Nộp bài</span>
                </button>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Mobile Question Jump Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-slate-900/45 backdrop-blur-xs lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mục lục câu hỏi"
        >
          <div className="max-h-[80vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Danh sách câu hỏi</h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Đóng mục lục"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderQuestionGrid()}
          </div>
        </div>
      )}

      {/* Submit Confirmation Modal */}
      {confirmModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Xác nhận nộp bài"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
            <h2 className="text-lg font-bold text-slate-900">Xác nhận nộp bài?</h2>
            <p className="mt-2 text-sm text-slate-600">
              Bạn mới hoàn thành{' '}
              <strong className="font-mono tabular-nums">
                {progress.answeredItems}/{progress.totalItems}
              </strong>{' '}
              câu hỏi. Bạn có muốn nộp bài và xem kết quả ngay không?
            </p>
            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmModalOpen(false)}
                className="min-h-[44px] flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Làm tiếp
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmModalOpen(false);
                  onSubmit();
                }}
                className="min-h-[44px] flex-1 rounded-xl bg-blue-700 px-4 py-2 text-sm font-bold text-white hover:bg-blue-800"
              >
                Nộp bài ngay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
