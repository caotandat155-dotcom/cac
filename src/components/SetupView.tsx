import { BookOpen, Clock, Compass, FileText, Landmark, Play, Shuffle } from 'lucide-react';
import type { QuizConfig, QuizScope, SubjectId, TimerMinutes } from '../types/quiz';
import { getDatasetBySubject } from '../utils/quizEngine';

interface SetupViewProps {
  config: QuizConfig;
  onChangeConfig: (next: QuizConfig) => void;
  onStartQuiz: () => void;
  onOpenNotepad: (subjectId: SubjectId) => void;
  onDownloadHtml: () => void;
}

const TIMER_OPTIONS: TimerMinutes[] = [15, 30, 45];

const SCOPE_OPTIONS: { id: QuizScope; label: string }[] = [
  { id: 'all', label: 'Cả hai phần' },
  { id: 'part1', label: 'Chỉ Phần I' },
  { id: 'part2', label: 'Chỉ Phần II' },
];

export function SetupView({
  config,
  onChangeConfig,
  onStartQuiz,
  onOpenNotepad,
  onDownloadHtml,
}: SetupViewProps) {
  const diaLi = getDatasetBySubject('dia-li');
  const lichSu = getDatasetBySubject('lich-su');
  const activeDataset = getDatasetBySubject(config.subjectId);

  const selectedQuestionCount =
    config.scope === 'all'
      ? activeDataset.mcqs.length + activeDataset.trueFalse.length
      : config.scope === 'part1'
        ? activeDataset.mcqs.length
        : activeDataset.trueFalse.length;

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      <section className="mb-8">
        <p className="text-sm font-medium text-blue-700">Hệ thống ôn tập trắc nghiệm lớp 10</p>
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
          Ôn thi Học kì I môn Địa Lí và Lịch Sử
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
          Chọn môn học bên dưới, tùy chỉnh đảo câu hỏi, đảo đáp án và mốc thời gian trước khi bắt đầu làm bài.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <div className="space-y-6 lg:col-span-7">
          <div>
            <h2 className="mb-3 text-sm font-semibold text-slate-800">
              1. Chọn môn ôn tập
            </h2>
            <div className="grid gap-3 sm:grid-cols-2" role="tablist" aria-label="Chọn môn học">
              {[diaLi, lichSu].map((ds) => {
                const isSelected = config.subjectId === ds.id;
                const Icon = ds.id === 'dia-li' ? Compass : Landmark;
                return (
                  <button
                    key={ds.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => onChangeConfig({ ...config, subjectId: ds.id })}
                    className={`group flex min-h-[96px] flex-col justify-between rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-base font-bold text-slate-900">
                        <Icon
                          className={`h-5 w-5 shrink-0 ${
                            isSelected ? 'text-blue-700' : 'text-slate-500'
                          }`}
                          aria-hidden="true"
                        />
                        {ds.title}
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          isSelected ? 'text-blue-700' : 'text-slate-400'
                        }`}
                      >
                        {isSelected ? 'Đang chọn' : 'Chọn'}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-slate-600 tabular-nums">
                      {ds.mcqs.length} câu Phần I · {ds.trueFalse.length} câu Đúng/Sai
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-slate-800">
              2. Tùy chỉnh trước khi làm bài
            </h2>

            <div className="mt-4 divide-y divide-slate-100">
              <div className="flex items-center justify-between gap-4 py-3.5 first:pt-0">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <Shuffle className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                    <span>Đảo thứ tự câu hỏi</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Xáo trộn ngẫu nhiên vị trí các câu hỏi trong mỗi phần
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={config.shuffleQuestions}
                  aria-label="Đảo thứ tự câu hỏi"
                  onClick={() =>
                    onChangeConfig({ ...config, shuffleQuestions: !config.shuffleQuestions })
                  }
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    config.shuffleQuestions ? 'bg-blue-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
                      config.shuffleQuestions ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between gap-4 py-3.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <Shuffle className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                    <span>Đảo đáp án trong câu hỏi</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Thay đổi ngẫu nhiên thứ tự A, B, C, D ở Phần I
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={config.shuffleOptions}
                  aria-label="Đảo đáp án trong câu hỏi"
                  onClick={() =>
                    onChangeConfig({ ...config, shuffleOptions: !config.shuffleOptions })
                  }
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    config.shuffleOptions ? 'bg-blue-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
                      config.shuffleOptions ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="py-3.5">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <Clock className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                  <span>Mốc thời gian làm bài</span>
                </div>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {TIMER_OPTIONS.map((mins) => {
                    const active = config.durationMinutes === mins;
                    return (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => onChangeConfig({ ...config, durationMinutes: mins })}
                        aria-pressed={active}
                        className={`min-h-[44px] rounded-lg border px-3 py-2 text-sm font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                          active
                            ? 'border-blue-600 bg-blue-50 text-blue-700'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {mins} phút
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3.5">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <BookOpen className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                  <span>Phạm vi câu hỏi</span>
                </div>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {SCOPE_OPTIONS.map((item) => {
                    const active = config.scope === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onChangeConfig({ ...config, scope: item.id })}
                        aria-pressed={active}
                        className={`min-h-[44px] rounded-lg border px-2 py-2 text-xs font-semibold transition-colors sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                          active
                            ? 'border-blue-600 bg-blue-50 text-blue-700'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-4 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-base font-bold text-slate-900">
              Sẵn sàng làm bài: {activeDataset.title}
            </h2>
            <p className="mt-1 text-xs text-slate-500">{activeDataset.subtitle}</p>

            <dl className="mt-4 divide-y divide-slate-100 border-y border-slate-100 text-sm">
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-slate-600">Tổng số câu</dt>
                <dd className="font-semibold text-slate-900 tabular-nums">
                  {selectedQuestionCount} câu
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-slate-600">Thời gian</dt>
                <dd className="font-semibold text-slate-900 tabular-nums">
                  {config.durationMinutes} phút
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-slate-600">Đảo thứ tự câu hỏi</dt>
                <dd className="font-semibold text-slate-900">
                  {config.shuffleQuestions ? 'Bật' : 'Tắt'}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-slate-600">Đảo đáp án A/B/C/D</dt>
                <dd className="font-semibold text-slate-900">
                  {config.shuffleOptions ? 'Bật' : 'Tắt'}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={onStartQuiz}
              className="mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-800 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>Bắt đầu làm bài</span>
            </button>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onOpenNotepad(config.subjectId)}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:text-sm"
              >
                <FileText className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                <span>Xem Notepad</span>
              </button>
              <button
                type="button"
                onClick={onDownloadHtml}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:text-sm"
              >
                <span>Tải file HTML</span>
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600 leading-relaxed">
            <p className="font-semibold text-slate-800">Quy tắc chấm điểm nhanh</p>
            <p className="mt-1">
              Phần I tính 1 đơn vị mỗi câu chọn đúng. Phần II (Đúng/Sai) chấm riêng từng ý a, b, c, d và quy đổi về thang điểm 10 kèm chi tiết số câu đúng.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
