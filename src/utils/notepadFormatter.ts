import type { SubjectDataset } from '../types/quiz';

export type NotepadMode = 'full' | 'answers-only';

export function formatSubjectToNotepad(
  dataset: SubjectDataset,
  mode: NotepadMode = 'full'
): string {
  const lines: string[] = [];

  lines.push('============================================================');
  lines.push(dataset.examTitle);
  lines.push('============================================================');
  lines.push('');

  if (mode === 'full') {
    lines.push(dataset.part1Title);
    lines.push('------------------------------------------------------------');
    for (const q of dataset.mcqs) {
      lines.push(`Câu ${q.id}: ${q.question}`);
      lines.push(`A. ${q.options.A}`);
      lines.push(`B. ${q.options.B}`);
      lines.push(`C. ${q.options.C}`);
      lines.push(`D. ${q.options.D}`);
      lines.push('');
    }

    lines.push(dataset.part2Title);
    lines.push('------------------------------------------------------------');
    for (const tf of dataset.trueFalse) {
      lines.push(`Câu ${tf.id}: ${tf.prompt}`);
      for (const passage of tf.passages) {
        lines.push(passage);
      }
      for (const st of tf.statements) {
        lines.push(`${st.key}) ${st.text}`);
      }
      lines.push('');
    }
  }

  lines.push('============================================================');
  lines.push(`DANH SÁCH ĐÁP ÁN - ${dataset.title.toUpperCase()} 10`);
  lines.push('============================================================');
  lines.push('');
  lines.push('I. ĐÁP ÁN PHẦN I (TRẮC NGHIỆM CHỌN MỘT ĐÁP ÁN)');
  for (let i = 0; i < dataset.mcqs.length; i += 5) {
    const chunk = dataset.mcqs.slice(i, i + 5);
    const formattedChunk = chunk
      .map((q) => `Câu ${String(q.id).padStart(2, '0')}: ${q.correct}`)
      .join('  |  ');
    lines.push(formattedChunk);
  }
  lines.push('');
  lines.push('II. ĐÁP ÁN PHẦN II (TRẮC NGHIỆM ĐÚNG/SAI)');
  for (const tf of dataset.trueFalse) {
    const ansSummary = tf.statements
      .map((st) => `${st.key}) ${st.isTrue ? 'Đúng' : 'Sai'}`)
      .join(' | ');
    lines.push(`Câu ${tf.id}: ${ansSummary}`);
  }
  lines.push('');

  return lines.join('\n');
}
