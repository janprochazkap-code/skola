(() => {
  const APP_ID = 'math_scitani';
  const ALL_TABLES = [4, 5, 6, 7, 8, 9, 10];
  const FALLBACK_TABLES = [1, 2, 3];

  const state = {
    selectedTables: new Set(ALL_TABLES),
    maxResult: 100,
    sessionLength: 5,
    queue: [],
    index: 0,
    results: [],
    answered: false,
    answeredAt: 0,
    finished: false
  };

  const PAGE_CHANGELOG = [
    {
      version: 'v1.1.6',
      date: '2026-12-23',
      changes: [
        'Opraveno dvojí spuštění při stisku Enter: první Enter zobrazí zpětnou vazbu (správně/chyba), teprve druhý Enter přepne na další příklad nebo vyhodnocení.'
      ]
    },
    {
      version: 'v1.1.5',
      date: '2026-12-23',
      changes: [
        'Opraveno ovládání klávesou Enter: první Enter potvrdí odpověď, další Enter přeskočí na další příklad (nebo vyhodnocení).'
      ]
    },
    {
      version: 'v1.1.4',
      date: '2026-12-23',
      changes: [
        'Pod tlačítko Ověřit přidána informace v závorce o vybraných číslech (včetně vždy aktivních 1, 2, 3 při částečném výběru).'
      ]
    },
    {
      version: 'v1.1.3',
      date: '2026-12-23',
      changes: [
        'Pokud je vybráno pouze jedno číslo (nebo žádné), čísla 1, 2, 3 zůstávají v poolu pro sčítání a odčítání (s ohledem na max. výsledek).'
      ]
    },
    {
      version: 'v1.1.2',
      date: '2026-12-23',
      changes: [
        'Upraveno generování příkladů tak, aby výsledek (součet i rozdíl) nebyl nikdy menší než 0.'
      ]
    },
    {
      version: 'v1.1.1',
      date: '2026-12-23',
      changes: [
        'Délka 5 a 10 přesunuta do samostatného panelu s popiskem „Délka:“.',
        'Pokud jsou zaškrtnuta pouze některá čísla (nebo žádné -> 1, 2, 3), oba členy příkladu jsou vybírány pouze z těchto čísel.',
        'Pokud je zaškrtnuto „Vše“, příklady se generují primárně podle zvolené maximální hodnoty součtu/rozdílu.'
      ]
    },
    {
      version: 'v1.1.0',
      date: '2026-12-23',
      changes: [
        'Nadpis změněn na „Sčítání a odčítání“.',
        'Odstraněno tlačítko výběru operací – vždy se kombinuje sčítání i odečítání.',
        'Z výběru čísel odstraněna 1, 2, 3; pokud není nic zaškrtnuto, počítá se s čísly 1, 2, 3.',
        'Přidán výběr maximálního výsledku: 50, 100, 200 a Bez omezení.'
      ]
    },
    {
      version: 'v1.0.0',
      date: '2026-12-23',
      changes: [
        'Nová aplikace Sčítání vytvořená jako klon Násobilky (pouze sčítání + a odčítání −).'
      ]
    }
  ];

  const $ = (id) => document.getElementById(id);
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

  const isAllSelected = () => ALL_TABLES.every(t => state.selectedTables.has(t));

  const getActiveTables = () => {
    const list = ALL_TABLES.filter(t => state.selectedTables.has(t));
    if (list.length === 0) return FALLBACK_TABLES;
    if (list.length === 1) return Array.from(new Set([...list, ...FALLBACK_TABLES]));
    return list;
  };

  const syncControls = () => {
    $('selectAllTablesBtn')?.classList.toggle('active', isAllSelected());

    document.querySelectorAll('.opt-btn[data-table]').forEach(btn => {
      const t = Number(btn.getAttribute('data-table'));
      btn.classList.toggle('active', state.selectedTables.has(t));
    });

    document.querySelectorAll('.opt-btn[data-max]').forEach(btn => {
      const maxVal = Number(btn.getAttribute('data-max'));
      btn.classList.toggle('active', maxVal === state.maxResult);
    });

    document.querySelectorAll('.opt-btn[data-len]').forEach(btn => {
      const len = Number(btn.getAttribute('data-len'));
      btn.classList.toggle('active', len === state.sessionLength);
    });

    const infoEl = $('selectedNumbersInfo');
    if (infoEl) {
      if (isAllSelected()) {
        infoEl.textContent = '(vybráno vše)';
      } else {
        const selected = ALL_TABLES.filter(t => state.selectedTables.has(t));
        const combined = Array.from(new Set([...selected, ...FALLBACK_TABLES])).sort((a, b) => a - b);
        infoEl.textContent = `(vybráno: ${combined.join(', ')})`;
      }
    }
  };

  const clearFeedback = () => {
    const fb = $('feedbackBox');
    if (!fb) return;
    fb.className = 'feedback';
    fb.textContent = '';
  };

  const buildQueue = () => {
    const allMode = isAllSelected();
    const tables = getActiveTables();
    const maxRes = state.maxResult > 0 ? state.maxResult : 500;
    const queue = [];

    for (let i = 0; i < state.sessionLength; i++) {
      const op = Math.random() < 0.5 ? 'add' : 'sub';

      if (allMode) {
        // Při "Vše" se příklady řídí hlavně maximální hodnotou součtu/rozdílu, výsledek >= 0
        if (op === 'add') {
          const a = randInt(0, maxRes);
          const b = randInt(0, maxRes - a);
          queue.push({ op, symbol: '+', a, b, ans: a + b });
        } else {
          const a = randInt(0, maxRes);
          const b = randInt(0, a);
          queue.push({ op, symbol: '−', a, b, ans: a - b });
        }
      } else {
        // Při výběru konkrétních čísel (při 1 vybraném čísle včetně 1, 2, 3; při 0 pouze 1, 2, 3)
        const pool = tables.filter(n => n <= maxRes);
        const candidates = pool.length ? pool : tables;
        let a = candidates[randInt(0, candidates.length - 1)];
        let b = candidates[randInt(0, candidates.length - 1)];

        if (op === 'add') {
          if (a + b > maxRes) {
            const smaller = candidates.filter(n => n <= Math.max(0, maxRes - a));
            if (smaller.length) {
              b = smaller[randInt(0, smaller.length - 1)];
            } else {
              a = Math.min(a, maxRes);
              b = 0;
            }
          }
          queue.push({ op, symbol: '+', a, b, ans: a + b });
        } else {
          if (b > a) [a, b] = [b, a];
          const ans = a - b;
          queue.push({ op, symbol: '−', a, b, ans: Math.max(0, ans) });
        }
      }
    }
    return queue;
  };

  const renderQuestion = () => {
    clearFeedback();
    state.answered = false;
    state.answeredAt = 0;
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
      if (Date.now() - state.answeredAt < 250) return;
      goNext();
      return;
    }

    const input = $('answerInput');
    const raw = (input?.value || '').trim();
    if (raw === '') return;

    state.answered = true;
    state.answeredAt = Date.now();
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
      checkBtn.focus();
    }
  };

  const initEvents = () => {
    $('selectAllTablesBtn')?.addEventListener('click', () => {
      state.selectedTables = isAllSelected() ? new Set() : new Set(ALL_TABLES);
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

    document.querySelectorAll('.opt-btn[data-max]').forEach(btn => {
      btn.addEventListener('click', () => {
        const maxVal = Number(btn.getAttribute('data-max'));
        if (!Number.isNaN(maxVal)) {
          state.maxResult = maxVal;
          startSession();
        }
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
      if (e.key === 'Enter' && !e.repeat) {
        e.preventDefault();
        handleCheckBtn();
      }
    });

    $('checkBtn')?.addEventListener('click', handleCheckBtn);
    $('restartBtn')?.addEventListener('click', startSession);

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || e.repeat) return;
      if (document.querySelector('.modal-backdrop.open, .modal-backdrop.show')) return;
      if (state.finished) return;
      if (document.activeElement === $('answerInput')) return;
      if (document.activeElement === $('checkBtn')) return;
      e.preventDefault();
      handleCheckBtn();
    });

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
