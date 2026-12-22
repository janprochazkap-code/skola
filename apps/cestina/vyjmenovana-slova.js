    (() => {
const APP_ID = 'cz_vyjmenovana';

const WORDS = Array.isArray(window.VYJM_WORDS) ? window.VYJM_WORDS : [];

const ALL_CONSONANTS = ['B', 'L', 'M', 'P', 'S', 'V', 'Z'];

const state = {
  selectedCons: new Set(ALL_CONSONANTS),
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

const shuffle = (arr) => {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const getSelectedLabel = () => {
  const list = ALL_CONSONANTS.filter(c => state.selectedCons.has(c));
  return list.length ? list.join(', ') : 'Žádné písmeno';
};

const syncControls = () => {
  const allSelected = ALL_CONSONANTS.every(c => state.selectedCons.has(c));
  const allBtn = document.getElementById('selectAllBtn');
  allBtn.classList.toggle('active', allSelected);
  allBtn.setAttribute('aria-pressed', String(allSelected));

  document.querySelectorAll('.cons-btn[data-cons]').forEach(btn => {
    const active = state.selectedCons.has(btn.dataset.cons);
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  document.querySelectorAll('.len-btn').forEach(btn => {
    btn.classList.toggle('active', Number(btn.dataset.len) === state.sessionLength);
  });

  const label = getSelectedLabel();
  document.getElementById('exerciseMeta').textContent = label;
  document.getElementById('summaryLetters').textContent = label;
};

const renderWordHtml = (item, filled = null, status = '') => {
  const blankText = filled ? filled : '_';
  const cls = status ? `blank ${status}` : 'blank';
  return `${item.before}<span class="${cls}">${blankText}</span>${item.after}`;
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

const resetButtons = () => {
  document.querySelectorAll('.choice-btn').forEach(btn => {
    btn.disabled = false;
    btn.className = 'choice-btn';
  });
};

const renderCurrentQuestion = () => {
  clearFeedback();
  resetButtons();
  state.answered = false;
  state.finished = false;

  document.getElementById('activeExercise').style.display = 'block';
  document.getElementById('summaryBox').classList.remove('show');
  const fanfareSlot = document.getElementById('fanfareSlot');
  if (fanfareSlot) fanfareSlot.innerHTML = '';

  const pool = WORDS.filter(w => state.selectedCons.has(w.cons));
  if (!pool.length) {
    document.getElementById('progressText').textContent = 'Vyber alespoň jedno písmeno';
    document.getElementById('wordPrompt').textContent = '—';
    document.getElementById('contextSentence').textContent = 'Kliknutím na B, L, M, P, S, V nebo Z zvol písmena k procvičování (nebo klikni na Vše).';
    document.querySelectorAll('.choice-btn').forEach(btn => { btn.disabled = true; });
    document.getElementById('nextBtn').disabled = true;
    return;
  }

  const item = state.queue[state.index];
  document.getElementById('progressText').textContent = `Slovo ${state.index + 1} / ${state.queue.length}`;
  document.getElementById('wordPrompt').innerHTML = renderWordHtml(item);
  document.getElementById('contextSentence').textContent = `(${item.sentence})`;
  document.getElementById('nextBtn').disabled = true;
  document.getElementById('nextBtn').textContent = state.index === state.queue.length - 1 ? 'Vyhodnotit' : 'Další slovo';
};

const startSession = () => {
  syncControls();
  const pool = WORDS.filter(w => state.selectedCons.has(w.cons));
  state.index = 0;
  state.results = [];
  state.answered = false;
  state.finished = false;

  if (!pool.length) {
    state.queue = [];
    renderCurrentQuestion();
    return;
  }

  const shuffled = shuffle(pool);
  const queue = [];
  while (queue.length < state.sessionLength) {
    const batch = shuffle(pool);
    for (const w of batch) {
      if (queue.length < state.sessionLength) queue.push(w);
    }
  }
  state.queue = queue;
  renderCurrentQuestion();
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
  if (pct === 100) verdict = 'Výborně! Všechna slova máš bez jediné chyby.';
  else if (pct >= 80) verdict = 'Skvělá práce! Většinu slov už máš jistou.';
  else if (pct >= 50) verdict = 'Dobrý základ, mrkni na slova označená jako Chyba.';
  document.getElementById('summaryVerdict').textContent = verdict;

  document.getElementById('summaryList').innerHTML = state.results.map((r, i) => {
    const full = `${r.item.before}${r.item.ans}${r.item.after}`;
    const chosen = `${r.item.before}${r.chosen}${r.item.after}`;
    return `
      <div class="summary-item">
        <div>
          <strong>${i + 1}. ${full}</strong>
          <span style="color:var(--text-muted);font-size:0.85rem;">(${r.item.cons})</span>
          ${!r.isCorrect ? `<div style="color:var(--error);font-size:0.82rem;">Tvoje volba: ${chosen}</div>` : ''}
        </div>
        <span class="summary-badge ${r.isCorrect ? 'ok' : 'err'}">${r.isCorrect ? 'Správně' : 'Chyba'}</span>
      </div>
    `;
  }).join('');
};

const checkChoice = (val) => {
  if (state.answered || state.finished || !state.queue.length) return;
  state.answered = true;

  const item = state.queue[state.index];
  const isCorrect = val === item.ans;
  const fullWord = `${item.before}${item.ans}${item.after}`;
  const fb = document.getElementById('feedbackBox');

  document.querySelectorAll('.choice-btn').forEach(btn => {
    btn.disabled = true;
    if (btn.dataset.val === item.ans) {
      btn.classList.add('correct');
    } else if (btn.dataset.val === val && !isCorrect) {
      btn.classList.add('wrong');
    }
  });

  document.getElementById('wordPrompt').innerHTML = renderWordHtml(item, item.ans, isCorrect ? 'ok' : 'err');
  state.results.push({ item, chosen: val, isCorrect });

  if (isCorrect) {
    state.ok += 1;
    state.streak += 1;
    PortalCore.recordResult(APP_ID, true);
    fb.className = 'feedback show ok';
    fb.textContent = `Správně! Píše se „${fullWord}“.`;
  } else {
    state.err += 1;
    state.streak = 0;
    PortalCore.recordResult(APP_ID, false);
    fb.className = 'feedback show err';
    fb.textContent = `Chyba. Správně se píše „${fullWord}“. ${item.hint}`;
  }

  updateSessionUi();
  document.getElementById('nextBtn').disabled = false;
};

const handleNext = () => {
  if (!state.answered || state.finished) return;
  if (state.index + 1 < state.queue.length) {
    state.index += 1;
    renderCurrentQuestion();
  } else {
    showSummary();
  }
};

document.getElementById('selectAllBtn').addEventListener('click', () => {
  const allSelected = ALL_CONSONANTS.every(c => state.selectedCons.has(c));
  state.selectedCons = allSelected ? new Set() : new Set(ALL_CONSONANTS);
  startSession();
});

document.querySelectorAll('.cons-btn[data-cons]').forEach(btn => {
  btn.addEventListener('click', () => {
    const c = btn.dataset.cons;
    if (state.selectedCons.has(c)) state.selectedCons.delete(c);
    else state.selectedCons.add(c);
    startSession();
  });
});

document.querySelectorAll('.len-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    state.sessionLength = Number(btn.dataset.len);
    startSession();
  });
});

document.querySelectorAll('.choice-btn').forEach(btn => {
  btn.addEventListener('click', () => checkChoice(btn.dataset.val));
});

document.getElementById('nextBtn').addEventListener('click', handleNext);
document.getElementById('restartBtn').addEventListener('click', startSession);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    if (state.finished) startSession();
    else if (state.answered) handleNext();
  } else if (!state.answered && !state.finished) {
    const k = e.key.toLowerCase();
    if (k === 'i' || k === 'y' || k === 'í' || k === 'ý') {
      checkChoice(k);
    }
  }
});

const PAGE_CHANGELOG = [
  {
    version: 'v1.10.5',
    date: '2026-12-22',
    changes: [
      'Napojeno grafické zobrazení fanfáry (banner + konfety) při 100 % úspěšnosti.'
    ]
  },
  {
    version: 'v1.10.4',
    date: '2026-12-22',
    changes: [
      'Lokální fanfára nahrazena sdíleným voláním PortalCore.celebratePerfect() z core.js.'
    ]
  },
  {
    version: 'v1.10.3',
    date: '2026-12-22',
    changes: [
      'Při dokončení celého cvičení bez jediné chyby (100 %) se přehraje fanfára přes Web Audio API.'
    ]
  },
  {
    version: 'v1.10.2',
    date: '2026-12-22',
    changes: [
      'Tlačítko „Vybrat vše“ zkráceno na „Vše“.',
      'Přidána délka testu 15 slov.',
      'Odstraněn přehled počtu slov v databázi u jednotlivých písmen.',
      'Polička s volbami i/y/í/ý je kompaktnější.',
      'Nápovědná věta pod doplňovaným slovem je celá v závorce.'
    ]
  },
  {
    version: 'v1.10.1',
    date: '2026-12-21',
    changes: [
      'Zpětný odkaz v hlavičce přejmenován z „Zpět na portál“ na „Domů“.'
    ]
  },
  {
    version: 'v1.10.0',
    date: '2026-12-21',
    changes: [
      'Databáze slov (WORDS) vytažena do samostatného souboru vyjmenovana-words.js a aplikační logika do vyjmenovana-slova.js.'
    ]
  },
  {
    version: 'v1.9.5',
    date: '2026-12-21',
    changes: [
      'Odstraněna nevhodná a nesmyslná slovní spojení (např. koberec tlumí kroky, sigál, zimřík, pilát, lištivý leták a nesouladné nápovědy).'
    ]
  },
  {
    version: 'v1.9.4',
    date: '2026-12-21',
    changes: [
      'Ukazatele Správně, Chyby, Série a přehled počtu slov zarovnány vlevo.'
    ]
  },
  {
    version: 'v1.9.3',
    date: '2026-12-21',
    changes: [
      'Opraven chybějící podtržítko ve větě u položky b_valý (bývalý zámek) a dalších vět bez mezery.'
    ]
  },
  {
    version: 'v1.9.2',
    date: '2026-12-21',
    changes: [
      'Opravena chyba zdvojeného samohláskového základu u položek ruzy_ňský, sý_rovka, sý_korka, sý_rový, vý_ří a žvý_kačka.'
    ]
  },
  {
    version: 'v1.9.1',
    date: '2026-12-21',
    changes: [
      'Nahrazena položka kopy_tní za ověřený tvar kop_tka (příbuzné ke slovu kopyto).'
    ]
  },
  {
    version: 'v1.9.0',
    date: '2026-12-21',
    changes: [
      'Odstraněna duplicita v databázi slov u písmena Z (celkem 255 položek).',
      'Pod ukazateli Správně, Chyby a Série doplněn přehled počtu slov v databázi u každého písmena v závorce.'
    ]
  },
  {
    version: 'v1.8.0',
    date: '2026-12-21',
    changes: [
      'Doplněny chytáky, odvozeniny a předponové tvary u všech souhlásek (celkem 256 položek).'
    ]
  },
  {
    version: 'v1.7.0',
    date: '2026-12-21',
    changes: [
      'Vyčištěna slovní zásoba: odstraněny sporné/vymyšlené tvary (např. b_ciklový, s_gál, z_č, v_rba).',
      'Sjednoceno na 30 ověřených položek u každého písmena (celkem 210 slov).'
    ]
  },
  {
    version: 'v1.6.0',
    date: '2026-12-21',
    changes: [
      'Ke každému písmenu přidáno 20 slov (celkem 219 položek).',
      'Kontrola a oprava nesouladů ve slovní zásobě (včetně býval / bývalo).'
    ]
  },
  {
    version: 'v1.5.0',
    date: '2026-12-21',
    changes: [
      'Tlačítko „Vše“ přejmenováno na „Vybrat vše“.',
      'Přidána volba délky cvičení (5 nebo 10 slov) a závěrečné vyhodnocení.',
      'Odstraněno tlačítko Nápověda.',
      'V nadpisu se zobrazují pouze vybraná písmena (bez závorek a počtu slov).'
    ]
  },
  {
    version: 'v1.4.0',
    date: '2026-12-21',
    changes: [
      'Přidán vlastní changelog podstránky Vyjmenovaná slova.',
      'Úprava formátu počtu slov v informačním řádku.'
    ]
  },
  {
    version: 'v1.3.0',
    date: '2026-12-21',
    changes: [
      'Odstraněno ovládání velikosti písma z hlavičky podstránky.'
    ]
  },
  {
    version: 'v1.2.0',
    date: '2026-12-21',
    changes: [
      'Vícenásobný výběr souhlásek (B, L, M, P, S, V, Z) a tlačítko Vše.'
    ]
  },
  {
    version: 'v1.1.0',
    date: '2026-12-21',
    changes: [
      'Výrazný nadpis v hlavičce a rozšíření slovní zásoby na 79 ověřených položek s nápovědami.'
    ]
  }
];
document.getElementById('vyjmVersion').textContent = PAGE_CHANGELOG[0].version;
document.getElementById('vyjmChangelogLink').addEventListener('click', () => PortalCore.openChangelog(PAGE_CHANGELOG));

document.addEventListener('DOMContentLoaded', () => {
  updateSessionUi();
  startSession();
});
    })();
