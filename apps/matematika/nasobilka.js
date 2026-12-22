(() => {
  const APP_ID = 'math_nasobilka';
  const ALL_TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10];
  const OP_ORDER = ['add', 'sub', 'mul', 'div'];
  const OP_META = {
    add: { symbol: '+', label: 'Sčítání' },
    sub: { symbol: '−', label: 'Odčítání' },
    mul: { symbol: '×', label: 'Násobení' },
    div: { symbol: '÷', label: 'Dělení' }
  };

  const state = {
    selectedTables: new Set(ALL_TABLES),
    selectedOps: new Set(['mul']),
    sessionLength: 5,
    queue: [],
    index: 0,
    results: [],
    answered: false,
    lastCorrect: false,
    finished: false,
    ok: 0,
    err: 0,
    streak: 0
  };

  const PAGE_CHANGELOG = [
    {
      version: 'v1.1.1',
      date: '2026-12-23',
      changes: [
        'Opraveno přepínání operací, násobků a délky cvičení (bezpečné čtení datasetu, sjednocení logiky, cache-busting).',
        'Tlačítko „Ověřit“ po správném ověření změní popisek na „Další příklad“ (nebo „Vyhodnotit“) a druhé stisknutí přejde dál.'
      ]
    },
    {
      version: 'v1.1.0',
      date: '2026-12-23',
      changes: [
        'Odstraněna volba násobku 1 (při žádném výběru se berou základní násobky s 1).',
        'Přidána délka cvičení 20 příkladů.',
        'Odstraněno tlačítko „Další příklad“.',
        'Přidána volba operací: sčítání (+), odčítání (−), násobení (×), dělení (÷).'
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

  const getMetaLabel = () => {
    const opsText = getActiveOps().map(op => OP_META[op].label).join(', ');
    const list = ALL_TABLES.filter(t => state.selectedTables.has(t));
    const tablesText = list.length ? `Násobky: ${list.join(', ')}` : 'Základní násobky (1)';
    return `${opsText} • ${tablesText}`;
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

    const label = getMetaLabel();
    if ($('exerciseMeta')) $('exerciseMeta').textContent = label;
    if ($('summaryTables')) $('summaryTables').textContent = label;
  };

  const updateSessionUi = () => {
    if ($('okCount')) $('okCount').textContent = String(state.ok);
    if ($('errCount')) $('errCount').textContent = String(state.err);
    if ($('streakCount')) $('streakCount').textContent = String(state.streak);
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
      if (op === 'mul') {
        queue.push({ op, symbol: '×', a: t, b: k, ans: t * k });
      } else if (op === 'div') {
        queue.push({ op, symbol: '÷', a: t * k, b: t, ans: k });
      } else if (op === 'add') {
        const a = randInt(1, 50);
        const b = randInt(1, 50);
        queue.push({ op, symbol: '+', a, b, ans: a + b });
      } else {
        const a = randInt(1, 100);
        const b = randInt(1, a);
        queue.push({ op, symbol: '−', a, b, ans: a - b });
      }
    }
    return queue;
  };

  const renderQuestion = () => {
    clearFeedback();
    state.answered = false;
    state.lastCorrect = false;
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

    document.querySelectorAll('.num-btn').forEach(btn => { btn.disabled = false; });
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
    state.lastCorrect = false;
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
    state.lastCorrect = isCorrect;

    if (input) {
      input.disabled = true;
      input.classList.add(isCorrect ? 'ok' : 'err');
    }
    document.querySelectorAll('.num-btn').forEach(btn => { btn.disabled = true; });

    state.results.push({ q, chosen, isCorrect });

    const fb = $('feedbackBox');
    if (isCorrect) {
      state.ok += 1;
      state.streak += 1;
      if (typeof PortalCore !== 'undefined' && PortalCore.recordResult) {
        PortalCore.recordResult(APP_ID, true);
      }
      if (fb) {
        fb.className = 'feedback show ok';
        fb.textContent = `Správně! ${q.a} ${q.symbol} ${q.b} = ${q.ans}. Dalším stisknutím tlačítka pokračuješ.`;
      }
    } else {
      state.err += 1;
      state.streak = 0;
      if (typeof PortalCore !== 'undefined' && PortalCore.recordResult) {
        PortalCore.recordResult(APP_ID, false);
      }
      if (fb) {
        fb.className = 'feedback show err';
        fb.textContent = `Chyba. Správný výsledek je ${q.a} ${q.symbol} ${q.b} = ${q.ans}. Dalším stisknutím tlačítka pokračuješ.`;
      }
    }

    const checkBtn = $('checkBtn');
    if (checkBtn) {
      checkBtn.textContent = state.index === state.queue.length - 1 ? 'Vyhodnotit' : 'Další příklad';
    }

    updateSessionUi();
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

    $('numpad')?.addEventListener('click', (e) => {
      const btn = e.target.closest('.num-btn');
      if (!btn || state.answered || state.finished) return;
      const input = $('answerInput');
      if (!input) return;
      const digit = btn.getAttribute('data-digit');
      const action = btn.getAttribute('data-action');
      if (digit !== null) {
        if (input.value.length < 3) input.value += digit;
      } else if (action === 'clear') {
        input.value = '';
      } else if (action === 'back') {
        input.value = input.value.slice(0, -1);
      }
      input.focus();
    });

    $('answerInput')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleCheckBtn();
      }
    });

    $('checkBtn')?.addEventListener('click', handleCheckBtn);
    $('restartBtn')?.addEventListener('click', startSession);

    if ($('nasobVersion')) $('nasobVersion').textContent = PAGE_CHANGELOG[0].version;
    $('nasobChangelogLink')?.addEventListener('click', () => {
      if (typeof PortalCore !== 'undefined' && PortalCore.openChangelog) {
        PortalCore.openChangelog(PAGE_CHANGELOG);
      }
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    initEvents();
    updateSessionUi();
    startSession();
  });
})();
