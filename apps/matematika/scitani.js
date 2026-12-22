(() => {
  const APP_ID = 'math_scitani';
  const ALL_TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10];
  const OP_ORDER = ['add', 'sub'];

  const state = {
    selectedTables: new Set(ALL_TABLES),
    selectedOps: new Set(['add']),
    sessionLength: 5,
    queue: [],
    index: 0,
    results: [],
    answered: false,
    finished: false
  };

  const PAGE_CHANGELOG = [
    {
      version: 'v1.0.0',
      date: '2026-12-23',
      changes: [
        'Nová aplikace Sčítání vytvořená jako klon Násobilky (pouze sčítání + a odčítání −).',
        'Odstraněna numerická klávesnice.',
        'Po správném ověření tlačítko přepne na „Další úkol“ (u posledního příkladu na „Vyhodnotit“).'
      ]
    }
  ];

  const $ = (id) => document.getElementById(id);
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

  const getActiveTables = () => {
    const list = ALL_TABLES.filter(t => state.selectedTables.has(t));
    return list.length ? list : [1];
  };

  const getActiveOps = () => {
    const list = OP_ORDER.filter(op => state.selectedOps.has(op));
    return list.length ? list : ['add'];
  };

  const syncControls = () => {
    const allSelected = ALL_TABLES.every(t => state.selectedTables.has(t));
    $('selectAllTablesBtn')?.classList.toggle('active', allSelected);

    document.querySelectorAll('.opt-btn[data-table]').forEach(btn => {
      const t = Number(btn.getAttribute('data-table'));
      btn.classList.toggle('active', state.selectedTables.has(t));
    });

    document.querySelectorAll('.opt-btn[data-op]').forEach(btn => {
      const op = btn.getAttribute('data-op');
      btn.classList.toggle('active', state.selectedOps.has(op));
    });

    document.querySelectorAll('.opt-btn[data-len]').forEach(btn => {
      const len = Number(btn.getAttribute('data-len'));
      btn.classList.toggle('active', len === state.sessionLength);
    });
  };

  const clearFeedback = () => {
    const fb = $('feedbackBox');
    if (!fb) return;
    fb.className = 'feedback';
    fb.textContent = '';
  };

  const buildQueue = () => {
    const tables = getActiveTables();
    const ops = getActiveOps();
    const queue = [];
    for (let i = 0; i < state.sessionLength; i++) {
      const op = ops[randInt(0, ops.length - 1)];
      const t = tables[randInt(0, tables.length - 1)];
      const k = randInt(1, 10);
      if (op === 'add') {
        const a = t * k;
        const b = randInt(1, 20);
        queue.push({ op, symbol: '+', a, b, ans: a + b });
      } else {
        const a = Math.max(t * k, randInt(10, 100));
        const b = Math.min(t, a - 1);
        queue.push({ op, symbol: '−', a, b, ans: a - b });
      }
    }
    return queue;
  };

  const renderQuestion = () => {
    clearFeedback();
    state.answered = false;
    state.finished = false;

    if ($('activeExercise')) $('activeExercise').style.display = 'block';
    $('summaryBox')?.classList.remove('show');
    if ($('fanfareSlot')) $('fanfareSlot').innerHTML = '';

    const input = $('answerInput');
    if (input) {
      input.className = 'answer-input';
      input.value = '';
      input.disabled = false;
    }

    const checkBtn = $('checkBtn');
    if (checkBtn) {
      checkBtn.disabled = false;
      checkBtn.textContent = 'Ověřit';
    }

    const q = state.queue[state.index];
    if (!q) return;
    if ($('progressText')) $('progressText').textContent = `Příklad ${state.index + 1} / ${state.queue.length}`;
    if ($('factorA')) $('factorA').textContent = String(q.a);
    if ($('operatorSign')) $('operatorSign').textContent = q.symbol;
    if ($('factorB')) $('factorB').textContent = String(q.b);
    input?.focus();
  };

  const startSession = () => {
    if (state.selectedOps.size === 0) {
      state.selectedOps.add('add');
    }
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
    if ($('activeExercise')) $('activeExercise').style.display = 'none';
    $('summaryBox')?.classList.add('show');

    const total = state.results.length;
    const correctCount = state.results.filter(r => r.isCorrect).length;
    const pct = total ? Math.round((correctCount / total) * 100) : 0;
    if (typeof PortalCore !== 'undefined' && PortalCore.celebratePerfect) {
      PortalCore.celebratePerfect(total, correctCount, 'fanfareSlot');
    }

    if ($('summaryScore')) $('summaryScore').textContent = `${correctCount} / ${total} (${pct} %)`;
    let verdict = 'Ještě to chce potrénovat – zkus cvičení zopakovat.';
    if (pct === 100) verdict = 'Výborně! Všechny příklady máš bez jediné chyby.';
    else if (pct >= 80) verdict = 'Skvělá práce! Jde ti to výborně.';
    else if (pct >= 50) verdict = 'Dobrý základ, mrkni na příklady označené jako Chyba.';
    if ($('summaryVerdict')) $('summaryVerdict').textContent = verdict;

    if ($('summaryList')) {
      $('summaryList').innerHTML = state.results.map((r, i) => `
        <div class="summary-item">
          <div>
            <strong>${i + 1}. ${r.q.a} ${r.q.symbol} ${r.q.b} = ${r.q.ans}</strong>
            ${!r.isCorrect ? `<div style="color:var(--error);font-size:0.82rem;">Tvoje odpověď: ${r.chosen ?? '—'}</div>` : ''}
          </div>
          <span class="summary-badge ${r.isCorrect ? 'ok' : 'err'}">${r.isCorrect ? 'Správně' : 'Chyba'}</span>
        </div>
      `).join('');
    }
  };

  const goNext = () => {
    if (state.index + 1 < state.queue.length) {
      state.index += 1;
      renderQuestion();
    } else {
      showSummary();
    }
  };

  const handleCheckBtn = () => {
    if (state.finished || !state.queue.length) return;

    if (state.answered) {
      goNext();
      return;
    }

    const input = $('answerInput');
    const raw = (input?.value || '').trim();
    if (raw === '') return;

    state.answered = true;
    const chosen = Number(raw);
    const q = state.queue[state.index];
    const isCorrect = chosen === q.ans;

    if (input) {
      input.disabled = true;
      input.classList.add(isCorrect ? 'ok' : 'err');
    }

    state.results.push({ q, chosen, isCorrect });

    const fb = $('feedbackBox');
    const isLast = state.index === state.queue.length - 1;
    if (isCorrect) {
      if (typeof PortalCore !== 'undefined' && PortalCore.recordResult) {
        PortalCore.recordResult(APP_ID, true);
      }
      if (fb) {
        fb.className = 'feedback show ok';
        fb.textContent = isLast
          ? `Správně! ${q.a} ${q.symbol} ${q.b} = ${q.ans}. Kliknutím na „Vyhodnotit“ zobrazíš výsledek.`
          : `Správně! ${q.a} ${q.symbol} ${q.b} = ${q.ans}. Kliknutím na „Další úkol“ pokračuješ.`;
      }
    } else {
      if (typeof PortalCore !== 'undefined' && PortalCore.recordResult) {
        PortalCore.recordResult(APP_ID, false);
      }
      if (fb) {
        fb.className = 'feedback show err';
        fb.textContent = `Chyba. Správný výsledek je ${q.a} ${q.symbol} ${q.b} = ${q.ans}. Kliknutím na tlačítko pokračuješ.`;
      }
    }

    const checkBtn = $('checkBtn');
    if (checkBtn) {
      if (isLast) {
        checkBtn.textContent = 'Vyhodnotit';
      } else if (isCorrect) {
        checkBtn.textContent = 'Další úkol';
      } else {
        checkBtn.textContent = 'Další příklad';
      }
    }
  };

  const initEvents = () => {
    $('selectAllTablesBtn')?.addEventListener('click', () => {
      const allSelected = ALL_TABLES.every(t => state.selectedTables.has(t));
      state.selectedTables = allSelected ? new Set() : new Set(ALL_TABLES);
      startSession();
    });

    document.querySelectorAll('.opt-btn[data-table]').forEach(btn => {
      btn.addEventListener('click', () => {
        const t = Number(btn.getAttribute('data-table'));
        if (state.selectedTables.has(t)) state.selectedTables.delete(t);
        else state.selectedTables.add(t);
        startSession();
      });
    });

    document.querySelectorAll('.opt-btn[data-op]').forEach(btn => {
      btn.addEventListener('click', () => {
        const op = btn.getAttribute('data-op');
        if (!op) return;
        if (state.selectedOps.has(op)) state.selectedOps.delete(op);
        else state.selectedOps.add(op);
        if (state.selectedOps.size === 0) state.selectedOps.add('add');
        startSession();
      });
    });

    document.querySelectorAll('.opt-btn[data-len]').forEach(btn => {
      btn.addEventListener('click', () => {
        const len = Number(btn.getAttribute('data-len'));
        if (!Number.isNaN(len)) {
          state.sessionLength = len;
          startSession();
        }
      });
    });

    $('answerInput')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleCheckBtn();
      }
    });

    $('checkBtn')?.addEventListener('click', handleCheckBtn);
    $('restartBtn')?.addEventListener('click', startSession);

    if ($('scitVersion')) $('scitVersion').textContent = PAGE_CHANGELOG[0].version;
    $('scitChangelogLink')?.addEventListener('click', () => {
      if (typeof PortalCore !== 'undefined' && PortalCore.openChangelog) {
        PortalCore.openChangelog(PAGE_CHANGELOG);
      }
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    initEvents();
    startSession();
  });
})();
