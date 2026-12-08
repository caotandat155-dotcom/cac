import { useCallback, useEffect, useRef, useState } from 'react';
import { NotepadView } from './components/NotepadView';
import { QuizRunner } from './components/QuizRunner';
import { SetupView } from './components/SetupView';
import type {
  GradedSummary,
  OptionLetter,
  PreparedQuiz,
  QuizConfig,
  SubjectId,
  SubOptionLetter,
  UserAnswers,
} from './types/quiz';
import { gradeQuiz, prepareQuiz } from './utils/quizEngine';
import { buildStandaloneQuizHtml } from './utils/standaloneHtmlBuilder';

type AppView = 'setup' | 'quiz' | 'notepad';

const DEFAULT_CONFIG: QuizConfig = {
  subjectId: 'dia-li',
  shuffleQuestions: false,
  shuffleOptions: false,
  durationMinutes: 45,
  scope: 'all',
};

export default function App() {
  const [view, setView] = useState<AppView>('setup');
  const [config, setConfig] = useState<QuizConfig>(DEFAULT_CONFIG);
  const [notepadSubject, setNotepadSubject] = useState<SubjectId>('dia-li');

  const [activeQuiz, setActiveQuiz] = useState<PreparedQuiz | null>(null);
  const [answers, setAnswers] = useState<UserAnswers>({ mcq: {}, tf: {} });
  const [remainingSeconds, setRemainingSeconds] = useState<number>(45 * 60);
  const [submittedSummary, setSubmittedSummary] = useState<GradedSummary | null>(null);
  const [isReviewing, setIsReviewing] = useState(false);

  const startedAtMsRef = useRef<number>(Date.now());
  const autostartHandledRef = useRef<boolean>(false);

  const startQuizWithConfig = useCallback((nextConfig: QuizConfig) => {
    const prepared = prepareQuiz(nextConfig);
    setActiveQuiz(prepared);
    setAnswers({ mcq: {}, tf: {} });
    setRemainingSeconds(nextConfig.durationMinutes * 60);
    setSubmittedSummary(null);
    setIsReviewing(false);
    startedAtMsRef.current = Date.now();
    setView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (autostartHandledRef.current) return;
    autostartHandledRef.current = true;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      startQuizWithConfig(DEFAULT_CONFIG);
    }
  }, [startQuizWithConfig]);

  const handleSubmitQuiz = useCallback(() => {
    if (!activeQuiz || submittedSummary) return;
    const elapsedSeconds = Math.round((Date.now() - startedAtMsRef.current) / 1000);
    const graded = gradeQuiz(activeQuiz, answers, elapsedSeconds);
    setSubmittedSummary(graded);
    setIsReviewing(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeQuiz, answers, submittedSummary]);

  useEffect(() => {
    if (view !== 'quiz' || !activeQuiz || submittedSummary !== null) {
      return;
    }

    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [view, activeQuiz, submittedSummary]);

  useEffect(() => {
    if (view === 'quiz' && activeQuiz && submittedSummary === null && remainingSeconds === 0) {
      handleSubmitQuiz();
    }
  }, [view, activeQuiz, submittedSummary, remainingSeconds, handleSubmitQuiz]);

  const handleSelectMcq = (uid: string, letter: OptionLetter) => {
    setAnswers((prev) => ({
      ...prev,
      mcq: { ...prev.mcq, [uid]: letter },
    }));
  };

  const handleSelectTf = (uid: string, key: SubOptionLetter, value: boolean) => {
    setAnswers((prev) => ({
      ...prev,
      tf: {
        ...prev.tf,
        [uid]: {
          ...(prev.tf[uid] || {}),
          [key]: value,
        },
      },
    }));
  };

  const handleDownloadStandaloneHtml = () => {
    const html = buildStandaloneQuizHtml();
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'trac-nghiem-dia-li-lich-su-10.html';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Three-Zone Top Bar Contract */}
      <header
        className={`z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md ${
          view === 'quiz' ? 'sm:sticky sm:top-0' : 'sticky top-0'
        }`}
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:gap-8 sm:px-6">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setView('setup');
            }}
            className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 sm:text-lg"
          >
            Ôn Thi Học Kì I
          </a>

          <nav className="flex items-center gap-3.5 text-xs font-medium text-slate-600 sm:gap-5 sm:text-sm">
            <button
              type="button"
              onClick={() => setView('setup')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                view === 'setup' || view === 'quiz' ? 'font-semibold text-blue-700' : ''
              }`}
            >
              Làm bài thi
            </button>
            <button
              type="button"
              onClick={() => {
                setNotepadSubject(config.subjectId);
                setView('notepad');
              }}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                view === 'notepad' ? 'font-semibold text-blue-700' : ''
              }`}
            >
              Notepad
            </button>
          </nav>

          <div className="hidden shrink-0 sm:block">
            <button
              type="button"
              onClick={handleDownloadStandaloneHtml}
              className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              Tải file HTML
            </button>
          </div>
        </div>
      </header>

      {view === 'setup' && (
        <SetupView
          config={config}
          onChangeConfig={setConfig}
          onStartQuiz={() => startQuizWithConfig(config)}
          onOpenNotepad={(subj) => {
            setNotepadSubject(subj);
            setView('notepad');
          }}
          onDownloadHtml={handleDownloadStandaloneHtml}
        />
      )}

      {view === 'quiz' && activeQuiz && (
        <QuizRunner
          quiz={activeQuiz}
          answers={answers}
          remainingSeconds={remainingSeconds}
          submittedSummary={submittedSummary}
          isReviewing={isReviewing}
          onSelectMcq={handleSelectMcq}
          onSelectTf={handleSelectTf}
          onSubmit={handleSubmitQuiz}
          onToggleReview={() => setIsReviewing((prev) => !prev)}
          onRetry={() => startQuizWithConfig(config)}
          onBackToSetup={() => setView('setup')}
        />
      )}

      {view === 'notepad' && (
        <NotepadView
          subjectId={notepadSubject}
          onChangeSubject={setNotepadSubject}
          onDownloadHtml={handleDownloadStandaloneHtml}
        />
      )}
    </div>
  );
}
