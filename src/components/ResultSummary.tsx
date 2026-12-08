import { CheckCircle2, RotateCcw, Settings2, Eye } from 'lucide-react';
import type { GradedSummary } from '../types/quiz';
import { formatTimeMMSS } from '../utils/quizEngine';

interface ResultSummaryProps {
  subjectTitle: string;
  summary: GradedSummary;
  isReviewing: boolean;
  onToggleReview: () => void;
  onRetry: () => void;
  onBackToSetup: () => void;
}

export function ResultSummary({
  subjectTitle,
  summary,
  isReviewing,
  onToggleReview,
  onRetry,
  onBackToSetup,
}: ResultSummaryProps) {
  const accuracyPct =
    summary.totalUnits > 0
      ? Math.round((summary.totalCorrectUnits / summary.totalUnits) * 100)
      : 0;

  return (
    <section
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"
      aria-label="Kết quả bài làm"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-blue-700">
            Hoàn thành bài ôn tập · {subjectTitle}
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
            Kết quả chấm bài tự động
          </h2>
          <p className="mt-1 text-sm text-slate-600 tabular-nums">
            Đã trả lời {summary.answeredItems}/{summary.totalItems} câu · Tỉ lệ chính xác {accuracyPct}%
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl bg-blue-50 px-5 py-3">
          <div>
            <div className="text-xs font-medium text-blue-700">Điểm số (thang 10)</div>
            <div className="font-mono text-3xl font-bold text-blue-900 tabular-nums">
              {summary.score10.toFixed(2)}
            </div>
          </div>
          <CheckCircle2 className="h-8 w-8 text-blue-700" aria-hidden="true" />
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 divide-y divide-slate-200 border-y border-slate-200 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="py-3 pr-3 sm:px-4 sm:first:pl-0">
          <div className="text-xs text-slate-500">Phần I (Trắc nghiệm)</div>
          <div className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums">
            {summary.mcqCorrect}/{summary.mcqTotal} câu
          </div>
        </div>

        <div className="py-3 pl-3 sm:px-4">
          <div className="text-xs text-slate-500">Phần II (Số ý đúng)</div>
          <div className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums">
            {summary.tfStatementsCorrect}/{summary.tfStatementsTotal} ý
          </div>
        </div>

        <div className="py-3 pr-3 sm:px-4">
          <div className="text-xs text-slate-500">Đúng trọn câu Đ/S</div>
          <div className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums">
            {summary.tfFullQuestionsCorrect}/{summary.tfQuestionsTotal} câu
          </div>
        </div>

        <div className="py-3 pl-3 sm:px-4 sm:last:pr-0">
          <div className="text-xs text-slate-500">Thời gian làm bài</div>
          <div className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums">
            {formatTimeMMSS(summary.elapsedSeconds)}
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
        <button
          type="button"
          onClick={onToggleReview}
          className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <Eye className="h-4 w-4" aria-hidden="true" />
          <span>{isReviewing ? 'Ẩn chi tiết bài làm' : 'Xem lại bài'}</span>
        </button>

        <button
          type="button"
          onClick={onRetry}
          className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Làm lại bài</span>
        </button>

        <button
          type="button"
          onClick={onBackToSetup}
          className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <Settings2 className="h-4 w-4" aria-hidden="true" />
          <span>Đổi môn / Cài đặt</span>
        </button>
      </div>
    </section>
  );
}
