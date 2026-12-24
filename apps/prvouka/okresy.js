(() => {
  const APP_ID = 'prv_districts';

  const REGIONS = [
    { region: 'Hlavní město Praha', city: 'Praha' },
    { region: 'Okres Benešov', city: 'Benešov' },
    { region: 'Okres Beroun', city: 'Beroun' },
    { region: 'Okres Blansko', city: 'Blansko' },
    { region: 'Okres Brno-město', city: 'Brno' },
    { region: 'Okres Brno-venkov', city: 'Brno' },
    { region: 'Okres Bruntál', city: 'Bruntál' },
    { region: 'Okres Břeclav', city: 'Břeclav' },
    { region: 'Okres Česká Lípa', city: 'Česká Lípa' },
    { region: 'Okres České Budějovice', city: 'České Budějovice' },
    { region: 'Okres Český Krumlov', city: 'Český Krumlov' },
    { region: 'Okres Děčín', city: 'Děčín' },
    { region: 'Okres Domažlice', city: 'Domažlice' },
    { region: 'Okres Frýdek-Místek', city: 'Frýdek-Místek' },
    { region: 'Okres Havlíčkův Brod', city: 'Havlíčkův Brod' },
    { region: 'Okres Hodonín', city: 'Hodonín' },
    { region: 'Okres Hradec Králové', city: 'Hradec Králové' },
    { region: 'Okres Cheb', city: 'Cheb' },
    { region: 'Okres Chomutov', city: 'Chomutov' },
    { region: 'Okres Chrudim', city: 'Chrudim' },
    { region: 'Okres Jablonec nad Nisou', city: 'Jablonec nad Nisou' },
    { region: 'Okres Jeseník', city: 'Jeseník' },
    { region: 'Okres Jičín', city: 'Jičín' },
    { region: 'Okres Jihlava', city: 'Jihlava' },
    { region: 'Okres Jindřichův Hradec', city: 'Jindřichův Hradec' },
    { region: 'Okres Karlovy Vary', city: 'Karlovy Vary' },
    { region: 'Okres Karviná', city: 'Karviná' },
    { region: 'Okres Kladno', city: 'Kladno' },
    { region: 'Okres Klatovy', city: 'Klatovy' },
    { region: 'Okres Kolín', city: 'Kolín' },
    { region: 'Okres Kroměříž', city: 'Kroměříž' },
    { region: 'Okres Kutná Hora', city: 'Kutná Hora' },
    { region: 'Okres Liberec', city: 'Liberec' },
    { region: 'Okres Litoměřice', city: 'Litoměřice' },
    { region: 'Okres Louny', city: 'Louny' },
    { region: 'Okres Mělník', city: 'Mělník' },
    { region: 'Okres Mladá Boleslav', city: 'Mladá Boleslav' },
    { region: 'Okres Most', city: 'Most' },
    { region: 'Okres Náchod', city: 'Náchod' },
    { region: 'Okres Nový Jičín', city: 'Nový Jičín' },
    { region: 'Okres Nymburk', city: 'Nymburk' },
    { region: 'Okres Olomouc', city: 'Olomouc' },
    { region: 'Okres Opava', city: 'Opava' },
    { region: 'Okres Ostrava-město', city: 'Ostrava' },
    { region: 'Okres Pardubice', city: 'Pardubice' },
    { region: 'Okres Pelhřimov', city: 'Pelhřimov' },
    { region: 'Okres Písek', city: 'Písek' },
    { region: 'Okres Plzeň-jih', city: 'Plzeň' },
    { region: 'Okres Plzeň-město', city: 'Plzeň' },
    { region: 'Okres Plzeň-sever', city: 'Plzeň' },
    { region: 'Okres Praha-východ', city: 'Praha' },
    { region: 'Okres Praha-západ', city: 'Praha' },
    { region: 'Okres Prachatice', city: 'Prachatice' },
    { region: 'Okres Prostějov', city: 'Prostějov' },
    { region: 'Okres Přerov', city: 'Přerov' },
    { region: 'Okres Příbram', city: 'Příbram' },
    { region: 'Okres Rakovník', city: 'Rakovník' },
    { region: 'Okres Rokycany', city: 'Rokycany' },
    { region: 'Okres Rychnov nad Kněžnou', city: 'Rychnov nad Kněžnou' },
    { region: 'Okres Semily', city: 'Semily' },
    { region: 'Okres Sokolov', city: 'Sokolov' },
    { region: 'Okres Strakonice', city: 'Strakonice' },
    { region: 'Okres Svitavy', city: 'Svitavy' },
    { region: 'Okres Šumperk', city: 'Šumperk' },
    { region: 'Okres Tábor', city: 'Tábor' },
    { region: 'Okres Tachov', city: 'Tachov' },
    { region: 'Okres Teplice', city: 'Teplice' },
    { region: 'Okres Trutnov', city: 'Trutnov' },
    { region: 'Okres Uherské Hradiště', city: 'Uherské Hradiště' },
    { region: 'Okres Ústí nad Labem', city: 'Ústí nad Labem' },
    { region: 'Okres Ústí nad Orlicí', city: 'Ústí nad Orlicí' },
    { region: 'Okres Vsetín', city: 'Vsetín' },
    { region: 'Okres Vyškov', city: 'Vyškov' },
    { region: 'Okres Zlín', city: 'Zlín' },
    { region: 'Okres Znojmo', city: 'Znojmo' },
    { region: 'Okres Žďár nad Sázavou', city: 'Žďár nad Sázavou' }
  ];

  const state = {
    mode: 'region-to-city',
    sessionLength: 5,
    queue: [],
    index: 0,
    results: [],
    answered: false,
    answeredAt: 0,
    finished: false,
    currentOptions: []
  };

  const PAGE_CHANGELOG = [
    {
      version: 'v1.0.0',
      date: '2026-12-24',
      changes: [
        'Nová aplikace Okresní města pro přiřazování okresů ČR a jejich okresních měst.',
        'Dva režimy procvičování: Kraj → město a Město → kraj.',
        'Volba délky cvičení (5, 10 nebo 14 otázek), závěrečné vyhodnocení a fanfára při 100 % úspěšnosti.',
        'Ovládání i klávesnicí: 1–4 pro výběr odpovědi a Enter pro přechod na další otázku.'
      ]
    }
  ];

  const $ = (id) => document.getElementById(id);

  const shuffle = (arr) => {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const syncControls = () => {
    document.querySelectorAll('.opt-btn[data-mode]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mode === state.mode);
    });
    document.querySelectorAll('.opt-btn[data-len]').forEach(btn => {
      btn.classList.toggle('active', Number(btn.dataset.len) === state.sessionLength);
    });
  };

  const clearFeedback = () => {
    const fb = $('feedbackBox');
    if (!fb) return;
    fb.className = 'feedback';
    fb.textContent = '';
  };

  const buildQueue = () => {
    // V režimu Město -> kraj jsou dvě položky se sídlem Praha (Hlavní město Praha a Středočeský kraj),
    // proto pro jednoznačnost ponecháme Středočeský kraj (nebo použijeme všech 14 v režimu Kraj -> město).
    const pool = state.mode === 'city-to-region'
      ? REGIONS.filter(r => r.region !== 'Hlavní město Praha')
      : REGIONS.slice();

    const maxLen = Math.min(state.sessionLength, pool.length);
    return shuffle(pool).slice(0, maxLen);
  };

  const buildOptions = (item) => {
    const isRegionToCity = state.mode === 'region-to-city';
    const correctVal = isRegionToCity ? item.city : item.region;
    const allValues = Array.from(new Set(
      REGIONS.map(r => (isRegionToCity ? r.city : r.region))
    )).filter(v => v !== correctVal);

    const distractors = shuffle(allValues).slice(0, 3);
    return shuffle([correctVal, ...distractors]);
  };

  const renderQuestion = () => {
    clearFeedback();
    state.answered = false;
    state.answeredAt = 0;
    state.finished = false;

    if ($('activeExercise')) $('activeExercise').style.display = 'block';
    $('summaryBox')?.classList.remove('show');
    if ($('fanfareSlot')) $('fanfareSlot').innerHTML = '';

    const item = state.queue[state.index];
    if (!item) return;

    const isRegionToCity = state.mode === 'region-to-city';
    if ($('progressText')) $('progressText').textContent = `Otázka ${state.index + 1} / ${state.queue.length}`;
    if ($('promptSubtitle')) {
      $('promptSubtitle').textContent = isRegionToCity
        ? 'Vyber okresní město pro:'
        : 'Který okres má okresní město:';
    }
    if ($('regionPrompt')) {
      $('regionPrompt').textContent = isRegionToCity ? item.region : item.city;
    }

    state.currentOptions = buildOptions(item);
    const grid = $('choiceGrid');
    if (grid) {
      grid.innerHTML = state.currentOptions.map((opt, idx) => `
        <button type="button" class="choice-btn" data-val="${opt.replace(/"/g, '&quot;')}">
          ${opt}
        </button>
      `).join('');

      grid.querySelectorAll('.choice-btn').forEach(btn => {
        btn.addEventListener('click', () => checkChoice(btn.dataset.val));
      });
    }

    const nextBtn = $('nextBtn');
    if (nextBtn) {
      nextBtn.disabled = true;
      nextBtn.textContent = state.index === state.queue.length - 1 ? 'Vyhodnotit' : 'Další okres';
    }
  };

  const startSession = () => {
    syncControls();
    state.index = 0;
    state.results = [];
    state.answered = false;
    state.answeredAt = 0;
    state.finished = false;
    state.queue = buildQueue();
    renderQuestion();
  };

  const checkChoice = (chosen) => {
    if (state.answered || state.finished || !state.queue.length) return;
    state.answered = true;
    state.answeredAt = Date.now();

    const item = state.queue[state.index];
    const isRegionToCity = state.mode === 'region-to-city';
    const correctVal = isRegionToCity ? item.city : item.region;
    const isCorrect = chosen === correctVal;

    document.querySelectorAll('.choice-btn').forEach(btn => {
      btn.disabled = true;
      if (btn.dataset.val === correctVal) {
        btn.classList.add('correct');
      } else if (btn.dataset.val === chosen && !isCorrect) {
        btn.classList.add('wrong');
      }
    });

    state.results.push({ item, chosen, correctVal, isCorrect });

    const fb = $('feedbackBox');
    if (isCorrect) {
      if (typeof PortalCore !== 'undefined' && PortalCore.recordResult) {
        PortalCore.recordResult(APP_ID, true);
      }
      if (fb) {
        fb.className = 'feedback show ok';
        fb.textContent = `Správně! ${item.region} – okresní město ${item.city}.`;
      }
    } else {
      if (typeof PortalCore !== 'undefined' && PortalCore.recordResult) {
        PortalCore.recordResult(APP_ID, false);
      }
      if (fb) {
        fb.className = 'feedback show err';
        fb.textContent = `Chyba. Správná odpověď je „${correctVal}“ (${item.region} – ${item.city}).`;
      }
    }

    const nextBtn = $('nextBtn');
    if (nextBtn) {
      nextBtn.disabled = false;
      nextBtn.focus();
    }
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
    if (pct === 100) verdict = 'Výborně! Všechny okresy máš bez jediné chyby.';
    else if (pct >= 80) verdict = 'Skvělá práce! Okresní města už máš skoro v malíku.';
    else if (pct >= 50) verdict = 'Dobrý základ, mrkni na položky označené jako Chyba.';
    if ($('summaryVerdict')) $('summaryVerdict').textContent = verdict;

    if ($('summaryList')) {
      $('summaryList').innerHTML = state.results.map((r, i) => `
        <div class="summary-item">
          <div>
            <strong>${i + 1}. ${r.item.region} → ${r.item.city}</strong>
            ${!r.isCorrect ? `<div style="color:var(--error);font-size:0.82rem;">Tvoje volba: ${r.chosen}</div>` : ''}
          </div>
          <span class="summary-badge ${r.isCorrect ? 'ok' : 'err'}">${r.isCorrect ? 'Správně' : 'Chyba'}</span>
        </div>
      `).join('');
    }
  };

  const handleNext = () => {
    if (!state.answered || state.finished) return;
    if (Date.now() - state.answeredAt < 250) return;
    if (state.index + 1 < state.queue.length) {
      state.index += 1;
      renderQuestion();
    } else {
      showSummary();
    }
  };

  const initEvents = () => {
    document.querySelectorAll('.opt-btn[data-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.mode = btn.dataset.mode;
        startSession();
      });
    });

    document.querySelectorAll('.opt-btn[data-len]').forEach(btn => {
      btn.addEventListener('click', () => {
        const len = Number(btn.dataset.len);
        if (!Number.isNaN(len)) {
          state.sessionLength = len;
          startSession();
        }
      });
    });

    $('nextBtn')?.addEventListener('click', handleNext);
    $('restartBtn')?.addEventListener('click', startSession);

    document.addEventListener('keydown', (e) => {
      if (document.querySelector('.modal-backdrop.open, .modal-backdrop.show')) return;
      if (e.key === 'Enter' && !e.repeat) {
        if (state.finished) {
          e.preventDefault();
          startSession();
        } else if (state.answered && document.activeElement !== $('nextBtn')) {
          e.preventDefault();
          handleNext();
        }
      } else if (!state.answered && !state.finished && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (state.currentOptions[idx]) {
          e.preventDefault();
          checkChoice(state.currentOptions[idx]);
        }
      }
    });

    if ($('okresyVersion')) $('okresyVersion').textContent = PAGE_CHANGELOG[0].version;
    $('okresyChangelogLink')?.addEventListener('click', () => {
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
