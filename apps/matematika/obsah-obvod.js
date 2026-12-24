(() => {
  const APP_ID = 'math_obsah_obvod';
  const USE_CHOICES = false;

  const state = {
    mode: 'all',
    sessionLength: 10,
    items: [],
    index: 0,
    results: [],
    stage: 'answer', // 'answer' | 'checked' | 'finished'
    checkedAt: 0,
    currentOptions: []
  };

  const PAGE_CHANGELOG = [
    {
      version: 'v1.0.0',
      date: '2026-12-24',
      changes: [
        'Nová aplikace Obsah a obvod.',
        'Jednotné dvoustupňové ovládání přes Enter (Ověřit → Další / Vyhodnotit).'
      ]
    }
  ];

  const $ = (id) => document.getElementById(id);
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const shuffle = (arr) => {
    const c = arr.slice();
    for (let i = c.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [c[i], c[j]] = [c[j], c[i]];
    }
    return c;
  };

  const normalizeNum = (str) => String(str || '').trim().replace(',', '.').replace(/\s+/g, '');

    const generateItem = (mode) => {
    const shapes = ['sq', 'rect'];
    const s = mode === 'all' ? shapes[randInt(0, 1)] : mode;
    if (s === 'sq') {
      const a = randInt(2, 15);
      const isArea = randInt(0, 1) === 0;
      const ans = isArea ? a * a : 4 * a;
      return { subtitle: isArea ? 'Vypočítej obsah čtverce:' : 'Vypočítej obvod čtverce:', prompt: `a = ${a} cm → ${isArea ? 'S' : 'o'} = ?`, answer: String(ans), explain: `${isArea ? 'S = a·a' : 'o = 4·a'} = ${ans} cm${isArea ? '²' : ''}.` };
    }
    const a = randInt(2, 12), b = randInt(2, 12);
    const isArea = randInt(0, 1) === 0;
    const ans = isArea ? a * b : 2 * (a + b);
    return { subtitle: isArea ? 'Vypočítej obsah obdélníku:' : 'Vypočítej obvod obdélníku:', prompt: `a = ${a} cm, b = ${b} cm → ${isArea ? 'S' : 'o'} = ?`, answer: String(ans), explain: `${isArea ? 'S = a·b' : 'o = 2·(a+b)'} = ${ans} cm${isArea ? '²' : ''}.` };
  };

  const syncControls = () => {
    document.querySelectorAll('.opt-btn[data-mode]').forEach(b => b.classList.toggle('active', b.dataset.mode === state.mode));
    document.querySelectorAll('.opt-btn[data-len]').forEach(b => b.classList.toggle('active', Number(b.dataset.len) === state.sessionLength));
  };

  const renderQuestion = () => {
    state.stage = 'answer';
    state.checkedAt = 0;
    const item = state.items[state.index];
    $('activeExercise').style.display = 'block';
    $('summaryBox').classList.remove('show');
    if ($('fanfareSlot')) $('fanfareSlot').innerHTML = '';
    $('feedbackBox').className = 'feedback';
    $('feedbackBox').textContent = '';

    $('progressText').textContent = `Úloha ${state.index + 1} / ${state.items.length}`;
    $('promptSubtitle').textContent = item.subtitle;
    $('taskPrompt').textContent = item.prompt;
    $('primaryBtn').textContent = 'Ověřit';

    if (USE_CHOICES) {
      $('inputRow').style.display = 'none';
      $('choiceGrid').style.display = 'grid';
      state.currentOptions = item.options;
      $('choiceGrid').innerHTML = item.options.map(opt => `<button type="button" class="choice-btn" data-val="${String(opt).replace(/"/g, '&quot;')}">${opt}</button>`).join('');
      $('choiceGrid').querySelectorAll('.choice-btn').forEach(btn => {
        btn.addEventListener('click', () => checkAnswer(btn.dataset.val));
      });
    } else {
      $('inputRow').style.display = 'flex';
      $('choiceGrid').style.display = 'none';
      $('answerInput').disabled = false;
      $('answerInput').value = '';
      $('answerInput').focus();
    }
  };

  const startSession = () => {
    syncControls();
    state.index = 0;
    state.results = [];
    state.items = Array.from({ length: state.sessionLength }, () => generateItem(state.mode));
    renderQuestion();
  };

  const checkAnswer = (explicitVal = null) => {
    if (state.stage !== 'answer') return;
    const item = state.items[state.index];
    let raw = explicitVal !== null ? String(explicitVal) : $('answerInput').value;
    if (!raw.trim()) return;

    let isCorrect = false;
    if (USE_CHOICES) {
      isCorrect = raw === String(item.answer);
    } else {
      const nUser = Number(normalizeNum(raw));
      const nAns = Number(normalizeNum(item.answer));
      isCorrect = !Number.isNaN(nUser) && Math.abs(nUser - nAns) < 1e-6;
    }

    state.stage = 'checked';
    state.checkedAt = Date.now();
    state.results.push({ item, chosen: raw, isCorrect });

    if (typeof PortalCore !== 'undefined' && PortalCore.recordResult) {
      PortalCore.recordResult(APP_ID, isCorrect);
    }

    if (USE_CHOICES) {
      $('choiceGrid').querySelectorAll('.choice-btn').forEach(btn => {
        btn.disabled = true;
        if (btn.dataset.val === String(item.answer)) btn.classList.add('correct');
        else if (btn.dataset.val === raw && !isCorrect) btn.classList.add('wrong');
      });
    } else {
      $('answerInput').disabled = true;
    }

    const fb = $('feedbackBox');
    fb.className = `feedback show ${isCorrect ? 'ok' : 'err'}`;
    fb.textContent = isCorrect
      ? `Správně! ${item.explain || ''}`
      : `Chyba. Správná odpověď je „${item.answer}“. ${item.explain || ''}`;

    $('primaryBtn').textContent = state.index === state.items.length - 1 ? 'Vyhodnotit' : 'Další úloha';
    if (!USE_CHOICES) $('primaryBtn').focus();
  };

  const showSummary = () => {
    state.stage = 'finished';
    $('activeExercise').style.display = 'none';
    $('summaryBox').classList.add('show');
    const total = state.results.length;
    const ok = state.results.filter(r => r.isCorrect).length;
    const pct = total ? Math.round((ok / total) * 100) : 0;
    if (typeof PortalCore !== 'undefined' && PortalCore.celebratePerfect) {
      PortalCore.celebratePerfect(total, ok, 'fanfareSlot');
    }
    $('summaryScore').textContent = `${ok} / ${total} (${pct} %)`;
    $('summaryVerdict').textContent = pct === 100
      ? 'Výborně! Všechny úlohy máš bez jediné chyby.'
      : pct >= 70 ? 'Skvělá práce, jen pár drobností.' : 'Ještě to chce potrénovat – zkus cvičení zopakovat.';

    $('summaryList').innerHTML = state.results.map((r, i) => `
      <div class="summary-item">
        <div>
          <strong>${i + 1}. ${r.item.prompt} → ${r.item.answer}</strong>
          ${!r.isCorrect ? `<div style="color:var(--error);font-size:0.82rem;">Tvoje odpověď: ${r.chosen}</div>` : ''}
        </div>
        <span class="summary-badge ${r.isCorrect ? 'ok' : 'err'}">${r.isCorrect ? 'Správně' : 'Chyba'}</span>
      </div>
    `).join('');
  };

  const handlePrimary = () => {
    if (state.stage === 'answer') checkAnswer();
    else if (state.stage === 'checked') {
      if (Date.now() - state.checkedAt < 180) return;
      if (state.index + 1 < state.items.length) {
        state.index += 1;
        renderQuestion();
      } else {
        showSummary();
      }
    }
  };

  document.querySelectorAll('.opt-btn[data-mode]').forEach(b => b.addEventListener('click', () => { state.mode = b.dataset.mode; startSession(); }));
  document.querySelectorAll('.opt-btn[data-len]').forEach(b => b.addEventListener('click', () => { state.sessionLength = Number(b.dataset.len); startSession(); }));
  $('primaryBtn').addEventListener('click', handlePrimary);
  $('restartBtn').addEventListener('click', startSession);

  document.addEventListener('keydown', (e) => {
    if (document.querySelector('.modal-backdrop.open, .modal-backdrop.show')) return;
    if (e.key === 'Enter' && !e.repeat) {
      if (state.stage === 'finished') { e.preventDefault(); startSession(); }
      else if (state.stage === 'checked') { e.preventDefault(); handlePrimary(); }
      else if (!USE_CHOICES && document.activeElement === $('answerInput')) { e.preventDefault(); checkAnswer(); }
    } else if (USE_CHOICES && state.stage === 'answer' && ['1','2','3','4'].includes(e.key)) {
      const opt = state.currentOptions[Number(e.key) - 1];
      if (opt !== undefined) { e.preventDefault(); checkAnswer(opt); }
    }
  });

  $('appVer').textContent = PAGE_CHANGELOG[0].version;
  $('appChangelogLink').addEventListener('click', () => PortalCore.openChangelog(PAGE_CHANGELOG));
  document.addEventListener('DOMContentLoaded', startSession);
})();
