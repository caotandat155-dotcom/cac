import { diaLiData } from '../data/diaLiData';
import { lichSuData } from '../data/lichSuData';

export function buildStandaloneQuizHtml(): string {
  const payload = JSON.stringify({
    'dia-li': diaLiData,
    'lich-su': lichSuData,
  }).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Ôn Thi Học Kì I — Địa Lí &amp; Lịch Sử 10</title>
  <style>
    :root {
      --bg: #f8fafc;
      --surface: #ffffff;
      --border: #e2e8f0;
      --text: #0f172a;
      --muted: #475569;
      --accent: #1d4ed8;
      --accent-soft: #eff6ff;
      --ok: #059669;
      --ok-bg: #ecfdf5;
      --err: #dc2626;
      --err-bg: #fef2f2;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
    }
    .container { max-width: 880px; margin: 0 auto; padding: 16px; }
    .topbar {
      position: sticky; top: 0; z-index: 20;
      background: rgba(255,255,255,0.94); backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
      padding: 10px 16px;
    }
    .topbar-inner {
      max-width: 880px; margin: 0 auto;
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      flex-wrap: wrap;
    }
    .brand { font-weight: 700; font-size: 16px; }
    .card {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 14px; padding: 18px; margin-bottom: 16px;
    }
    .tabs { display: flex; gap: 8px; margin-bottom: 16px; }
    .tab-btn {
      flex: 1; min-height: 46px; border: 1px solid var(--border);
      background: var(--surface); color: var(--text); border-radius: 10px;
      font-weight: 600; font-size: 15px; cursor: pointer;
    }
    .tab-btn.active {
      background: var(--accent); border-color: var(--accent); color: #fff;
    }
    .row {
      display: flex; align-items: center; justify-content: space-between;
      padding: 12px 0; border-bottom: 1px solid var(--border); gap: 12px;
    }
    .row:last-child { border-bottom: none; }
    .toggle {
      width: 48px; height: 28px; border-radius: 999px; border: none;
      background: #cbd5e1; position: relative; cursor: pointer; transition: 0.2s;
      flex-shrink: 0;
    }
    .toggle.on { background: var(--accent); }
    .toggle::after {
      content: ""; position: absolute; top: 3px; left: 3px;
      width: 22px; height: 22px; border-radius: 50%; background: #fff;
      transition: transform 0.2s;
    }
    .toggle.on::after { transform: translateX(20px); }
    .time-group { display: flex; gap: 8px; flex-wrap: wrap; }
    .chip-btn {
      min-height: 44px; padding: 8px 16px; border-radius: 10px;
      border: 1px solid var(--border); background: var(--surface);
      font-weight: 600; cursor: pointer;
    }
    .chip-btn.active {
      background: var(--accent-soft); border-color: var(--accent); color: var(--accent);
    }
    .primary-btn {
      width: 100%; min-height: 48px; border: none; border-radius: 12px;
      background: var(--accent); color: #fff; font-weight: 700; font-size: 15px;
      cursor: pointer; padding: 12px 20px;
    }
    .secondary-btn {
      min-height: 44px; border: 1px solid var(--border); border-radius: 10px;
      background: var(--surface); color: var(--text); font-weight: 600;
      font-size: 14px; cursor: pointer; padding: 10px 16px;
    }
    .progress-wrap { margin-top: 8px; width: 100%; }
    .progress-track {
      width: 100%; height: 8px; background: #e2e8f0; border-radius: 999px; overflow: hidden;
    }
    .progress-fill {
      height: 100%; background: var(--accent); width: 0%; transition: width 0.2s;
    }
    .opt-btn {
      width: 100%; min-height: 46px; text-align: left; padding: 10px 14px;
      margin-top: 8px; border: 1px solid var(--border); border-radius: 10px;
      background: var(--surface); font-size: 15px; cursor: pointer;
      display: flex; gap: 10px; align-items: flex-start;
    }
    .opt-btn.selected { background: var(--accent-soft); border-color: var(--accent); font-weight: 600; }
    .opt-btn.correct { background: var(--ok-bg); border-color: var(--ok); color: #065f46; font-weight: 600; }
    .opt-btn.wrong { background: var(--err-bg); border-color: var(--err); color: #991b1b; }
    .tf-row {
      border: 1px solid var(--border); border-radius: 10px; padding: 12px; margin-top: 10px;
    }
    .tf-actions { display: flex; gap: 8px; margin-top: 8px; }
    .tf-btn {
      flex: 1; min-height: 42px; border: 1px solid var(--border); border-radius: 8px;
      background: var(--surface); font-weight: 600; cursor: pointer;
    }
    .tf-btn.selected { background: var(--accent); color: #fff; border-color: var(--accent); }
    .passage {
      background: #f1f5f9; border-radius: 10px; padding: 12px; font-size: 14px;
      color: #334155; margin: 8px 0 12px;
    }
    .hidden { display: none; }
    .timer { font-family: monospace; font-size: 16px; font-weight: 700; }
    .stat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin: 14px 0; }
    .stat-box { border: 1px solid var(--border); border-radius: 10px; padding: 12px; background: #f8fafc; }
    .stat-val { font-size: 22px; font-weight: 700; }
    .btn-row { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 14px; }
    .btn-row > button { flex: 1; min-width: 140px; }
  </style>
</head>
<body>
  <div class="topbar">
    <div class="topbar-inner">
      <div class="brand">Ôn Thi Học Kì I · Lớp 10</div>
      <div id="quiz-hud" class="hidden" style="display:flex;align-items:center;gap:12px;">
        <span id="hud-progress-text" style="font-size:13px;font-weight:600;color:#475569;">0/0</span>
        <span id="hud-timer" class="timer">45:00</span>
        <button type="button" class="secondary-btn" onclick="submitQuiz()">Nộp bài</button>
      </div>
    </div>
    <div id="hud-progress-bar" class="progress-wrap hidden">
      <div class="progress-track"><div id="progress-fill" class="progress-fill"></div></div>
    </div>
  </div>

  <div class="container">
    <section id="setup-view" class="card">
      <h1 style="margin:0 0 12px;font-size:20px;">Chọn môn ôn thi</h1>
      <div class="tabs">
        <button type="button" id="tab-dia-li" class="tab-btn active" onclick="selectSubject('dia-li')">Địa Lí (75 TN + 6 Đ/S)</button>
        <button type="button" id="tab-lich-su" class="tab-btn" onclick="selectSubject('lich-su')">Lịch Sử (100 TN + 4 Đ/S)</button>
      </div>
      <div class="row">
        <div>
          <div style="font-weight:600;">Đảo thứ tự câu hỏi</div>
          <div style="font-size:13px;color:var(--muted);">Xáo trộn ngẫu nhiên thứ tự câu trong từng phần</div>
        </div>
        <button type="button" id="toggle-shuffle-q" class="toggle" aria-pressed="false" onclick="toggleSetting('shuffleQ')"></button>
      </div>
      <div class="row">
        <div>
          <div style="font-weight:600;">Đảo đáp án trong câu hỏi</div>
          <div style="font-size:13px;color:var(--muted);">Xáo trộn vị trí A, B, C, D ở Phần I</div>
        </div>
        <button type="button" id="toggle-shuffle-o" class="toggle" aria-pressed="false" onclick="toggleSetting('shuffleO')"></button>
      </div>
      <div class="row" style="flex-direction:column;align-items:flex-start;">
        <div style="font-weight:600;">Mốc thời gian làm bài</div>
        <div class="time-group">
          <button type="button" class="chip-btn" id="time-15" onclick="setDuration(15)">15 phút</button>
          <button type="button" class="chip-btn" id="time-30" onclick="setDuration(30)">30 phút</button>
          <button type="button" class="chip-btn active" id="time-45" onclick="setDuration(45)">45 phút</button>
        </div>
      </div>
      <div style="margin-top:16px;">
        <button type="button" class="primary-btn" onclick="startQuiz()">Bắt đầu làm bài</button>
      </div>
    </section>

    <section id="result-view" class="card hidden">
      <h2 id="result-title" style="margin:0 0 6px;">Kết quả bài làm</h2>
      <div class="stat-grid">
        <div class="stat-box"><div style="font-size:12px;color:var(--muted);">Điểm (thang 10)</div><div id="res-score" class="stat-val">0</div></div>
        <div class="stat-box"><div style="font-size:12px;color:var(--muted);">Phần I đúng</div><div id="res-p1" class="stat-val">0/0</div></div>
        <div class="stat-box"><div style="font-size:12px;color:var(--muted);">Phần II ý đúng</div><div id="res-p2" class="stat-val">0/0</div></div>
        <div class="stat-box"><div style="font-size:12px;color:var(--muted);">Thời gian</div><div id="res-time" class="stat-val">00:00</div></div>
      </div>
      <div class="btn-row">
        <button type="button" class="primary-btn" onclick="enterReviewMode()">Xem lại bài</button>
        <button type="button" class="secondary-btn" onclick="retryQuiz()">Làm lại bài</button>
        <button type="button" class="secondary-btn" onclick="backToSetup()">Cài đặt</button>
      </div>
    </section>

    <section id="quiz-view" class="hidden"></section>
  </div>

  <script>
    const DATA = ${payload};
    const LETTERS = ['A', 'B', 'C', 'D'];
    let state = {
      subject: 'dia-li',
      shuffleQ: false,
      shuffleO: false,
      duration: 45,
      prepared: null,
      answers: { mcq: {}, tf: {} },
      submitted: false,
      reviewMode: false,
      timerId: null,
      remainingSec: 2700,
      startTimeMs: 0
    };

    function shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }

    function selectSubject(id) {
      state.subject = id;
      document.getElementById('tab-dia-li').classList.toggle('active', id === 'dia-li');
      document.getElementById('tab-lich-su').classList.toggle('active', id === 'lich-su');
    }

    function toggleSetting(key) {
      state[key] = !state[key];
      const el = document.getElementById(key === 'shuffleQ' ? 'toggle-shuffle-q' : 'toggle-shuffle-o');
      el.classList.toggle('on', state[key]);
      el.setAttribute('aria-pressed', String(state[key]));
    }

    function setDuration(m) {
      state.duration = m;
      [15, 30, 45].forEach(v => {
        document.getElementById('time-' + v).classList.toggle('active', v === m);
      });
    }

    function formatMMSS(sec) {
      const s = Math.max(0, Math.floor(sec));
      return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    }

    function startQuiz() {
      const ds = DATA[state.subject];
      const rawMcqs = state.shuffleQ ? shuffle(ds.mcqs) : ds.mcqs.slice();
      const mcqs = rawMcqs.map(q => {
        const order = state.shuffleO ? shuffle(LETTERS) : LETTERS.slice();
        const options = order.map((orig, idx) => ({
          display: LETTERS[idx],
          orig,
          text: q.options[orig]
        }));
        const correct = options.find(o => o.orig === q.correct).display;
        return { uid: 'p1-' + q.id, id: q.id, question: q.question, options, correct };
      });
      const trueFalse = (state.shuffleQ ? shuffle(ds.trueFalse) : ds.trueFalse.slice()).map(tf => ({
        uid: 'p2-' + tf.id, id: tf.id, prompt: tf.prompt, passages: tf.passages, statements: tf.statements
      }));
      state.prepared = { title: ds.title, part1Title: ds.part1Title, part2Title: ds.part2Title, mcqs, trueFalse };
      state.answers = { mcq: {}, tf: {} };
      state.submitted = false;
      state.reviewMode = false;
      state.remainingSec = state.duration * 60;
      state.startTimeMs = Date.now();

      document.getElementById('setup-view').classList.add('hidden');
      document.getElementById('result-view').classList.add('hidden');
      document.getElementById('quiz-view').classList.remove('hidden');
      document.getElementById('quiz-hud').classList.remove('hidden');
      document.getElementById('hud-progress-bar').classList.remove('hidden');

      if (state.timerId) clearInterval(state.timerId);
      document.getElementById('hud-timer').textContent = formatMMSS(state.remainingSec);
      state.timerId = setInterval(() => {
        state.remainingSec -= 1;
        document.getElementById('hud-timer').textContent = formatMMSS(state.remainingSec);
        if (state.remainingSec <= 0) submitQuiz();
      }, 1000);

      renderQuestions();
      updateProgress();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function updateProgress() {
      const p = state.prepared;
      if (!p) return;
      let done = 0;
      p.mcqs.forEach(q => { if (state.answers.mcq[q.uid]) done++; });
      p.trueFalse.forEach(tf => {
        const e = state.answers.tf[tf.uid];
        if (e && ['a','b','c','d'].every(k => typeof e[k] === 'boolean')) done++;
      });
      const total = p.mcqs.length + p.trueFalse.length;
      const pct = total ? Math.round((done / total) * 100) : 0;
      document.getElementById('hud-progress-text').textContent = done + '/' + total + ' câu (' + pct + '%)';
      document.getElementById('progress-fill').style.width = pct + '%';
    }

    function pickMcq(uid, letter) {
      if (state.submitted) return;
      state.answers.mcq[uid] = letter;
      renderQuestions();
      updateProgress();
    }

    function pickTf(uid, key, val) {
      if (state.submitted) return;
      if (!state.answers.tf[uid]) state.answers.tf[uid] = {};
      state.answers.tf[uid][key] = val;
      renderQuestions();
      updateProgress();
    }

    function renderQuestions() {
      const p = state.prepared;
      const container = document.getElementById('quiz-view');
      let html = '<h2 style="margin:8px 0 12px;font-size:18px;">' + p.part1Title + '</h2>';
      p.mcqs.forEach((q, idx) => {
        const picked = state.answers.mcq[q.uid];
        html += '<div class="card"><div style="font-weight:700;margin-bottom:6px;">Câu ' + (idx + 1) + ': ' + q.question + '</div>';
        q.options.forEach(opt => {
          let cls = 'opt-btn';
          if (state.submitted && state.reviewMode) {
            if (opt.display === q.correct) cls += ' correct';
            else if (picked === opt.display) cls += ' wrong';
          } else if (picked === opt.display) {
            cls += ' selected';
          }
          html += '<button type="button" class="' + cls + '" onclick="pickMcq(\\'' + q.uid + '\\', \\'' + opt.display + '\\')"><strong>' + opt.display + '.</strong><span>' + opt.text + '</span></button>';
        });
        if (state.submitted && state.reviewMode) {
          const isOk = picked === q.correct;
          html += '<div style="margin-top:8px;font-size:13px;font-weight:600;color:' + (isOk ? 'var(--ok)' : 'var(--err)') + ';">' + (isOk ? 'Đúng' : 'Sai — Đáp án đúng: ' + q.correct) + '</div>';
        }
        html += '</div>';
      });

      html += '<h2 style="margin:20px 0 12px;font-size:18px;">' + p.part2Title + '</h2>';
      p.trueFalse.forEach((tf, idx) => {
        const entry = state.answers.tf[tf.uid] || {};
        html += '<div class="card"><div style="font-weight:700;">Câu ' + (idx + 1) + ': ' + tf.prompt + '</div>';
        html += '<div class="passage">' + tf.passages.map(ps => '<p style="margin:4px 0;">' + ps + '</p>').join('') + '</div>';
        tf.statements.forEach(st => {
          const val = entry[st.key];
          let statusTxt = '';
          if (state.submitted && state.reviewMode) {
            const ok = val === st.isTrue;
            statusTxt = '<div style="margin-top:6px;font-size:13px;font-weight:600;color:' + (ok ? 'var(--ok)' : 'var(--err)') + ';">' + (ok ? 'Đúng' : 'Sai — Đáp án: ' + (st.isTrue ? 'Đúng' : 'Sai')) + '</div>';
          }
          html += '<div class="tf-row"><div><strong>' + st.key + ')</strong> ' + st.text + '</div>' +
            '<div class="tf-actions">' +
              '<button type="button" class="tf-btn ' + (val === true ? 'selected' : '') + '" onclick="pickTf(\\'' + tf.uid + '\\', \\'' + st.key + '\\', true)">Đúng</button>' +
              '<button type="button" class="tf-btn ' + (val === false ? 'selected' : '') + '" onclick="pickTf(\\'' + tf.uid + '\\', \\'' + st.key + '\\', false)">Sai</button>' +
            '</div>' + statusTxt + '</div>';
        });
        html += '</div>';
      });

      if (!state.submitted) {
        html += '<div style="margin:16px 0 32px;"><button type="button" class="primary-btn" onclick="submitQuiz()">Nộp bài và xem điểm</button></div>';
      }
      container.innerHTML = html;
    }

    function submitQuiz() {
      if (state.submitted) return;
      state.submitted = true;
      state.reviewMode = false;
      if (state.timerId) { clearInterval(state.timerId); state.timerId = null; }

      const p = state.prepared;
      let p1Ok = 0;
      p.mcqs.forEach(q => { if (state.answers.mcq[q.uid] === q.correct) p1Ok++; });
      let p2Ok = 0, p2Tot = 0;
      p.trueFalse.forEach(tf => {
        const e = state.answers.tf[tf.uid] || {};
        tf.statements.forEach(st => { p2Tot++; if (e[st.key] === st.isTrue) p2Ok++; });
      });
      const totalUnits = p.mcqs.length + p2Tot;
      const score10 = totalUnits ? Math.round(((p1Ok + p2Ok) / totalUnits) * 1000) / 100 : 0;
      const elapsed = Math.floor((Date.now() - state.startTimeMs) / 1000);

      document.getElementById('res-score').textContent = score10.toFixed(2);
      document.getElementById('res-p1').textContent = p1Ok + '/' + p.mcqs.length;
      document.getElementById('res-p2').textContent = p2Ok + '/' + p2Tot;
      document.getElementById('res-time').textContent = formatMMSS(elapsed);
      document.getElementById('result-view').classList.remove('hidden');
      document.getElementById('quiz-view').classList.add('hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function enterReviewMode() {
      state.reviewMode = true;
      document.getElementById('quiz-view').classList.remove('hidden');
      renderQuestions();
    }

    function retryQuiz() {
      startQuiz();
    }

    function backToSetup() {
      if (state.timerId) { clearInterval(state.timerId); state.timerId = null; }
      document.getElementById('setup-view').classList.remove('hidden');
      document.getElementById('result-view').classList.add('hidden');
      document.getElementById('quiz-view').classList.add('hidden');
      document.getElementById('quiz-hud').classList.add('hidden');
      document.getElementById('hud-progress-bar').classList.add('hidden');
    }
  </script>
</body>
</html>`;
}
