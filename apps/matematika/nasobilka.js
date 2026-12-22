(() => {
  const APP_ID = 'math_nasobilka';
  const ALL_TABLES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  const state = {
    selectedTables: new Set(ALL_TABLES),
    sessionLength: 5,
    queue: [],
    index: 0,
    results: [],
    answered: false,
    finished: false,
    ok: 0,
    err: 0,
    streak: 0
  };

  const PAGE_CHANGELOG = [
    {
      version: 'v1.0.1',
      date: '2026-12-22',
      changes: [
        'Rozsah násobilky rozšířen od 1 (1–10).'
      ]
    },
    {
      version: 'v1.0.0',
      date: '2026-12-22',
      changes: [
        'Nová aplikace Násobilka v sekci Matematika (výběr násobků 2–10, délka 5 / 10 / 15, číselná klávesnice, statistiky a sdílená fanfára).'
      ]
    }
  ];

  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

  const getTablesLabel = () => {
    const list = ALL_TABLES.filter(t => state.selectedTables.has(t));
    return list.length ? `Násobky: ${list.join(', ')}` : 'Vyber alespoň jednu násobilku';
  };

  const syncControls = () => {
    const allSelected = ALL_TABLES.every(t => state.selectedTables.has(t));
    const allBtn = document.getElementById('selectAllTablesBtn');
    allBtn.classList.toggle('active', allSelected);

    document.querySelectorAll('.opt-btn[data-table]').forEach(btn => {
      btn.classList.toggle('active', state.selectedTables.has(Number(btn.dataset.table)));
    });

    document.querySelectorAll('.opt-btn[data-len]').forEach(btn => {
      btn.classList.toggle('active', Number(btn.dataset.len) === state.sessionLength);
    });

    const label = getTablesLabel();
    document.getElementById('exerciseMeta').textContent = label;
    document.getElementById('summaryTables').textContent = label;
  };

  const updateSessionUi = () => {
    document.getElementById('okCount').textContent = state.ok;
    document.getElementById('errCount').textContent = state.err;
    document.getElementById('streakCount').textContent = state.streak;
  };

  const clearFeedback = () => {
    const fb = document.getElementById('feedbackBox');
    fb.className = 'feedback';
    fb.textContent = '';
  };

  const buildQueue = () => {
    const tables = ALL_TABLES.filter(t => state.selectedTables.has(t));
    if (!tables.length) return [];
    const queue = [];
    for (let i = 0; i < state.sessionLength; i++) {
      const a = tables[randInt(0, tables.length - 1)];
      const b = randInt(1, 10);
      queue.push({ a, b, ans: a * b });
    }
    return queue;
  };

  const renderQuestion = () => {
    clearFeedback();
    state.answered = false;
    state.finished = false;

    document.getElementById('activeExercise').style.display = 'block';
    document.getElementById('summaryBox').classList.remove('show');
    const fanfareSlot = document.getElementById('fanfareSlot');
    if (fanfareSlot) fanfareSlot.innerHTML = '';

    const input = document.getElementById('answerInput');
    input.className = 'answer-input';
    input.value = '';
    input.disabled = !state.queue.length;

    document.querySelectorAll('.num-btn').forEach(btn => { btn.disabled = !state.queue.length; });
    document.getElementById('checkBtn').disabled = !state.queue.length;
    document.getElementById('nextBtn').disabled = true;

    if (!state.queue.length) {
      document.getElementById('progressText').textContent = 'Vyber alespoň jeden násobek';
      document.getElementById('factorA').textContent = '—';
      document.getElementById('factorB').textContent = '—';
      return;
    }

    const q = state.queue[state.index];
    document.getElementById('progressText').textContent = `Příklad ${state.index + 1} / ${state.queue.length}`;
    document.getElementById('factorA').textContent = String(q.a);
    document.getElementById('factorB').textContent = String(q.b);
    document.getElementById('nextBtn').textContent = state.index === state.queue.length - 1 ? 'Vyhodnotit' : 'Další příklad';
    input.focus();
  };

  const startSession = () => {
    syncControls();
    state.index = 0;
    state.results = [];
    state.answered = false;
    state.finished = false;
    state.queue = buildQueue();
    renderQuestion();
  };

  const showSummary = () => {
    state.finished = true;
    document.getElementById('activeExercise').style.display = 'none';
    const box = document.getElementById('summaryBox');
    box.classList.add('show');

    const total = state.results.length;
    const correctCount = state.results.filter(r => r.isCorrect).length;
    const pct = total ? Math.round((correctCount / total) * 100) : 0;
    PortalCore.celebratePerfect(total, correctCount, 'fanfareSlot');

    document.getElementById('summaryScore').textContent = `${correctCount} / ${total} (${pct} %)`;
    let verdict = 'Ještě to chce potrénovat – zkus cvičení zopakovat.';
    if (pct === 100) verdict = 'Výborně! Všechny příklady máš bez jediné chyby.';
    else if (pct >= 80) verdict = 'Skvělá práce! Násobilka ti jde výborně.';
    else if (pct >= 50) verdict = 'Dobrý základ, mrkni na příklady označené jako Chyba.';
    document.getElementById('summaryVerdict').textContent = verdict;

    document.getElementById('summaryList').innerHTML = state.results.map((r, i) => `
      <div class="summary-item">
        <div>
          <strong>${i + 1}. ${r.q.a} × ${r.q.b} = ${r.q.ans}</strong>
          ${!r.isCorrect ? `<div style="color:var(--error);font-size:0.82rem;">Tvoje odpověď: ${r.chosen ?? '—'}</div>` : ''}
        </div>
        <span class="summary-badge ${r.isCorrect ? 'ok' : 'err'}">${r.isCorrect ? 'Správně' : 'Chyba'}</span>
      </div>
    `).join('');
  };

  const checkAnswer = () => {
    if (state.answered || state.finished || !state.queue.length) return;
    const input = document.getElementById('answerInput');
    const raw = input.value.trim();
    if (raw === '') return;

    state.answered = true;
    const chosen = Number(raw);
    const q = state.queue[state.index];
    const isCorrect = chosen === q.ans;
    const fb = document.getElementById('feedbackBox');

    input.disabled = true;
    input.classList.add(isCorrect ? 'ok' : 'err');
    document.getElementById('checkBtn').disabled = true;
    document.getElementById('nextBtn').disabled = false;

    state.results.push({ q, chosen, isCorrect });

    if (isCorrect) {
      state.ok += 1;
      state.streak += 1;
      PortalCore.recordResult(APP_ID, true);
      fb.className = 'feedback show ok';
      fb.textContent = `Správně! ${q.a} × ${q.b} = ${q.ans}.`;
    } else {
      state.err += 1;
      state.streak = 0;
      PortalCore.recordResult(APP_ID, false);
      fb.className = 'feedback show err';
      fb.textContent = `Chyba. Správný výsledek je ${q.a} × ${q.b} = ${q.ans}.`;
    }

    updateSessionUi();
  };

  const handleNext = () => {
    if (!state.answered || state.finished) return;
    if (state.index + 1 < state.queue.length) {
      state.index += 1;
      renderQuestion();
    } else {
      showSummary();
    }
  };

  document.getElementById('selectAllTablesBtn').addEventListener('click', () => {
    const allSelected = ALL_TABLES.every(t => state.selectedTables.has(t));
    state.selectedTables = allSelected ? new Set() : new Set(ALL_TABLES);
    startSession();
  });

  document.querySelectorAll('.opt-btn[data-table]').forEach(btn => {
    btn.addEventListener('click', () => {
      const t = Number(btn.dataset.table);
      if (state.selectedTables.has(t)) state.selectedTables.delete(t);
      else state.selectedTables.add(t);
      startSession();
    });
  });

  document.querySelectorAll('.opt-btn[data-len]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.sessionLength = Number(btn.dataset.len);
      startSession();
    });
  });

  document.getElementById('numpad').addEventListener('click', (e) => {
    const btn = e.target.closest('.num-btn');
    if (!btn || state.answered || state.finished) return;
    const input = document.getElementById('answerInput');
    if (btn.dataset.digit !== undefined) {
      if (input.value.length < 3) input.value += btn.dataset.digit;
    } else if (btn.dataset.action === 'clear') {
      input.value = '';
    } else if (btn.dataset.action === 'back') {
      input.value = input.value.slice(0, -1);
    }
    input.focus();
  });

  document.getElementById('answerInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!state.answered) checkAnswer();
      else handleNext();
    }
  });

  document.getElementById('checkBtn').addEventListener('click', checkAnswer);
  document.getElementById('nextBtn').addEventListener('click', handleNext);
  document.getElementById('restartBtn').addEventListener('click', startSession);

  document.getElementById('nasobVersion').textContent = PAGE_CHANGELOG[0].version;
  document.getElementById('nasobChangelogLink').addEventListener('click', () => PortalCore.openChangelog(PAGE_CHANGELOG));

  document.addEventListener('DOMContentLoaded', () => {
    updateSessionUi();
    startSession();
  });
})();
