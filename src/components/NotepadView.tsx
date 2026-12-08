import { useState } from 'react';
import { Check, Copy, Download, FileCode2 } from 'lucide-react';
import type { SubjectId } from '../types/quiz';
import { formatSubjectToNotepad, type NotepadMode } from '../utils/notepadFormatter';
import { getDatasetBySubject } from '../utils/quizEngine';

interface NotepadViewProps {
  subjectId: SubjectId;
  onChangeSubject: (id: SubjectId) => void;
  onDownloadHtml: () => void;
}

export function NotepadView({
  subjectId,
  onChangeSubject,
  onDownloadHtml,
}: NotepadViewProps) {
  const [mode, setMode] = useState<NotepadMode>('full');
  const [copied, setCopied] = useState(false);

  const dataset = getDatasetBySubject(subjectId);
  const notepadText = formatSubjectToNotepad(dataset, mode);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(notepadText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.getElementById('notepad-output') as HTMLTextAreaElement | null;
      if (textarea) {
        textarea.select();
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([notepadText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `de-cuong-${subjectId}-lop-10.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-blue-700">Đề cương &amp; Danh sách đáp án</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Bản Notepad để sao chép
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Toàn bộ câu hỏi từ ảnh và bảng đáp án chuẩn hóa sẵn sàng dán vào Notepad hoặc Word.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Đã sao chép</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Sao chép Notepad</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadTxt}
            className="flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Tải .txt</span>
          </button>

          <button
            type="button"
            onClick={onDownloadHtml}
            className="flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <FileCode2 className="h-4 w-4" aria-hidden="true" />
            <span>Tải file HTML</span>
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-xl bg-slate-200/70 p-1">
          {(['dia-li', 'lich-su'] as SubjectId[]).map((id) => {
            const active = subjectId === id;
            const label = id === 'dia-li' ? 'Địa Lí 10' : 'Lịch Sử 10';
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeSubject(id)}
                className={`min-h-[38px] rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="inline-flex rounded-xl bg-slate-200/70 p-1">
          <button
            type="button"
            onClick={() => setMode('full')}
            className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
              mode === 'full'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Toàn bộ đề + Đáp án
          </button>
          <button
            type="button"
            onClick={() => setMode('answers-only')}
            className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
              mode === 'answers-only'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Chỉ bảng đáp án
          </button>
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="notepad-output" className="sr-only">
          Nội dung đề cương và đáp án định dạng Notepad
        </label>
        <textarea
          id="notepad-output"
          readOnly
          value={notepadText}
          rows={22}
          className="w-full rounded-xl border border-slate-200 bg-white p-4 font-mono text-xs leading-relaxed text-slate-800 focus:border-blue-600 focus:outline-none sm:text-[13px]"
        />
      </div>
    </main>
  );
}
