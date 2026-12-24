const PortalCore = (() => {
  const STORAGE_KEY = 'skolni_portal_data_v1';

  const CHANGELOG = [
    {
      version: 'v1.0.12',
      date: '2026-12-24',
      changes: [
        'Přidány nové aplikace ze sekce Matematika (Zaokrouhlování čísel, Jednotky a převody, Porovnávání zlomků, Obsah a obvod, Mocniny a odmocniny).',
        'Z hlavní stránky odstraněny nepřipravené (neexistující) aplikace.'
      ]
    },
    {
      version: 'v1.0.11',
      date: '2026-12-24',
      changes: [
        'Na hlavní stránce přidán čistě textový popisek kategorie (varianta 2) nad názvem každé aplikace.'
      ]
    },
    {
      version: 'v1.0.10',
      date: '2026-12-24',
      changes: [
        'Přidána aplikace Okresní města (duplikát aplikace Kraje ČR pro okresy ČR) v sekci Prvouka.'
      ]
    },
    {
      version: 'v1.0.9',
      date: '2026-12-24',
      changes: [
        'Aktivována aplikace Kraje ČR (Přiřazování krajských měst) v sekci Prvouka.'
      ]
    },
    {
      version: 'v1.0.8',
      date: '2026-12-23',
      changes: [
        'Na hlavní stránce nahrazena aplikace Násobilka novou aplikací Násobení a dělení (duplikát Sčítání a odčítání s operacemi × a ÷).'
      ]
    },
    {
      version: 'v1.0.7',
      date: '2026-12-23',
      changes: [
        'Aplikace Sčítání a odčítání upravena: výběr maximálního výsledku (50, 100, 200, Bez omezení), odstraněny volby operací a čísla 1, 2, 3.'
      ]
    },
    {
      version: 'v1.0.6',
      date: '2026-12-23',
      changes: [
        'Do sekce Matematika přidána aplikace Sčítání (sčítání a odčítání bez numerické klávesnice).'
      ]
    },
    {
      version: 'v1.0.5',
      date: '2026-12-22',
      changes: [
        'Opraveno zobrazení aktuální verze v patičce hlavní stránky (v1.0.5) a přidán cache-busting parametr u core.js.',
        'U karty Násobilka aktualizován popis na rozsah 1–10.'
      ]
    },
    {
      version: 'v1.0.4',
      date: '2026-12-22',
      changes: [
        'Do sekce Matematika na hlavní stránce přidána aplikace Násobilka.'
      ]
    },
    {
      version: 'v1.0.3',
      date: '2026-12-22',
      changes: [
        'Fanfára v core.js rozšířena na delší a intenzivnější verzi (akordy, oktávy, filtr a dozvuk).'
      ]
    },
    {
      version: 'v1.0.2',
      date: '2026-12-22',
      changes: [
        'Sdílená fanfára (PortalCore.playFanfare / celebratePerfect) přesunuta do core.js pro všechny aplikace.'
      ]
    },
    {
      version: 'v1.0.1',
      date: '2026-12-22',
      changes: [
        'Z hlavní stránky odstraněn indikátor „👤 Žák“ v horní liště.'
      ]
    },
    {
      version: 'v1.0.0',
      date: '2026-12-21',
      changes: [
        'Základní rozcestník rozdělený do modulů (HTML / CSS / JS).',
        'Dvouřádková navigace s předměty přes celou šířku.',
        'Ovládání velikosti 80 %–120 % s ukládáním do prohlížeče.',
        'Sdílené statistiky (Dnes a Celkové) pro všechny podaplikace.'
      ]
    }
  ];

  const getTodayKey = () => new Date().toISOString().slice(0, 10);

  const loadState = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return {
      scale: 100,
      profile: 'Žák',
      stats: {}
    };
  };

  const saveState = (state) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  };

  const applyScale = (scale) => {
    const clamped = Math.max(80, Math.min(120, scale));
    document.documentElement.style.fontSize = `${(16 * clamped) / 100}px`;
    const label = document.getElementById('scaleValue');
    if (label) label.textContent = `${clamped} %`;
    const state = loadState();
    state.scale = clamped;
    saveState(state);
    return clamped;
  };

  const changeScale = (delta) => {
    const state = loadState();
    return applyScale((state.scale || 100) + delta);
  };

  const recordResult = (appId, isCorrect) => {
    const state = loadState();
    const user = state.profile || 'Žák';
    const today = getTodayKey();

    if (!state.stats[user]) state.stats[user] = {};
    if (!state.stats[user][appId]) {
      state.stats[user][appId] = { total: { ok: 0, err: 0 }, daily: {} };
    }
    if (!state.stats[user][appId].daily[today]) {
      state.stats[user][appId].daily[today] = { ok: 0, err: 0 };
    }

    const field = isCorrect ? 'ok' : 'err';
    state.stats[user][appId].total[field] += 1;
    state.stats[user][appId].daily[today][field] += 1;
    saveState(state);
  };

  const getSummaryStats = (appIds = null) => {
    const state = loadState();
    const userStats = state.stats[state.profile || 'Žák'] || {};
    const today = getTodayKey();
    const res = {
      today: { ok: 0, err: 0, rate: 0 },
      total: { ok: 0, err: 0, rate: 0 }
    };

    const keys = appIds || Object.keys(userStats);
    keys.forEach((id) => {
      const s = userStats[id];
      if (!s) return;
      res.total.ok += s.total.ok;
      res.total.err += s.total.err;
      if (s.daily[today]) {
        res.today.ok += s.daily[today].ok;
        res.today.err += s.daily[today].err;
      }
    });

    const tSum = res.today.ok + res.today.err;
    const allSum = res.total.ok + res.total.err;
    res.today.rate = tSum ? Math.round((res.today.ok / tSum) * 100) : 0;
    res.total.rate = allSum ? Math.round((res.total.ok / allSum) * 100) : 0;
    return res;
  };

  const renderFooter = () => {
    const verEl = document.getElementById('appVersion');
    if (verEl) verEl.textContent = CHANGELOG[0].version;
  };

  const openChangelog = (customChangelog = null) => {
    const list = document.getElementById('changelogList');
    if (!list) return;
    const entries = Array.isArray(customChangelog) && customChangelog.length ? customChangelog : CHANGELOG;
    list.innerHTML = entries.map(item => `
      <div class="changelog-item">
        <strong>${item.version}</strong> <span style="color:var(--text-muted);font-size:0.85rem;">(${item.date})</span>
        <ul style="margin:0.4rem 0 0 1.2rem;font-size:0.9rem;">
          ${item.changes.map(c => `<li>${c}</li>`).join('')}
        </ul>
      </div>
    `).join('');
    document.getElementById('changelogModal')?.classList.add('open');
  };

  const closeModal = (id) => {
    document.getElementById(id)?.classList.remove('open');
  };

  let sharedAudioCtx = null;

  const playFanfare = () => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
        sharedAudioCtx = new AudioCtx();
      }
      if (sharedAudioCtx.state === 'suspended') {
        sharedAudioCtx.resume().catch(() => {});
      }
      const ctx = sharedAudioCtx;
      const now = ctx.currentTime;

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.85, now);
      master.connect(ctx.destination);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(4800, now + 0.75);
      filter.frequency.exponentialRampToValueAtTime(2200, now + 2.3);
      filter.connect(master);

      // Delší, intenzivnější fanfára (~2.3 s): nástup, triumfální akord, mezihra a finální C-dur akord
      const notes = [
        // Úvodní nástup (C5 -> E5 -> G5)
        { freq: 523.25, start: 0.00, dur: 0.20, gain: 0.16, type: 'sawtooth' },
        { freq: 261.63, start: 0.00, dur: 0.22, gain: 0.14, type: 'triangle' },
        { freq: 659.25, start: 0.16, dur: 0.20, gain: 0.16, type: 'sawtooth' },
        { freq: 783.99, start: 0.32, dur: 0.24, gain: 0.18, type: 'sawtooth' },
        // První vrchol (C6 + kvinta + oktáva)
        { freq: 523.25, start: 0.52, dur: 0.46, gain: 0.15, type: 'triangle' },
        { freq: 783.99, start: 0.52, dur: 0.46, gain: 0.12, type: 'sawtooth' },
        { freq: 1046.50, start: 0.52, dur: 0.48, gain: 0.18, type: 'sawtooth' },
        // Krátký odpich (G5 -> A5 -> H5)
        { freq: 783.99, start: 0.96, dur: 0.14, gain: 0.14, type: 'triangle' },
        { freq: 880.00, start: 1.09, dur: 0.14, gain: 0.15, type: 'triangle' },
        { freq: 987.77, start: 1.22, dur: 0.16, gain: 0.16, type: 'sawtooth' },
        // Velkolepé finále (C6 + E6 + G6 + bas C3)
        { freq: 130.81, start: 1.38, dur: 0.95, gain: 0.22, type: 'triangle' },
        { freq: 523.25, start: 1.38, dur: 0.95, gain: 0.16, type: 'triangle' },
        { freq: 1046.50, start: 1.38, dur: 0.98, gain: 0.20, type: 'sawtooth' },
        { freq: 1318.51, start: 1.44, dur: 0.92, gain: 0.14, type: 'sawtooth' },
        { freq: 1567.98, start: 1.50, dur: 0.88, gain: 0.13, type: 'triangle' }
      ];

      notes.forEach(n => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = n.type;
        osc.frequency.setValueAtTime(n.freq, now + n.start);
        g.gain.setValueAtTime(0.0001, now + n.start);
        g.gain.exponentialRampToValueAtTime(n.gain, now + n.start + 0.025);
        g.gain.setValueAtTime(n.gain * 0.92, now + n.start + Math.max(0.03, n.dur * 0.55));
        g.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.dur);
        osc.connect(g);
        g.connect(filter);
        osc.start(now + n.start);
        osc.stop(now + n.start + n.dur + 0.05);
      });
    } catch (_) {}
  };

  const showFanfareGraphics = (containerId = null) => {
    try {
      const colors = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];
      const layer = document.createElement('div');
      layer.className = 'confetti-layer';
      for (let i = 0; i < 48; i++) {
        const piece = document.createElement('span');
        piece.className = 'confetti-piece';
        piece.style.left = `${Math.random() * 100}%`;
        piece.style.background = colors[i % colors.length];
        piece.style.setProperty('--dur', `${1.9 + Math.random() * 1.4}s`);
        piece.style.setProperty('--delay', `${Math.random() * 0.45}s`);
        piece.style.setProperty('--drift', `${(Math.random() - 0.5) * 240}px`);
        piece.style.setProperty('--rot', `${(Math.random() > 0.5 ? 1 : -1) * (540 + Math.random() * 540)}deg`);
        layer.appendChild(piece);
      }
      document.body.appendChild(layer);
      setTimeout(() => layer.remove(), 3800);

      if (containerId) {
        const host = document.getElementById(containerId);
        if (host) {
          host.innerHTML = `
            <div class="fanfare-banner" role="status" aria-live="polite">
              <div class="fanfare-trophy">🏆</div>
              <div class="fanfare-text">
                <div class="fanfare-title">Bez chyby! Famózní výkon!</div>
                <div class="fanfare-sub">100 % úspěšnost – fanfára dohrála do posledního tónu.</div>
              </div>
            </div>
          `;
        }
      }
    } catch (_) {}
  };

  const celebratePerfect = (total, correct, bannerContainerId = null) => {
    if (total > 0 && correct === total) {
      playFanfare();
      showFanfareGraphics(bannerContainerId);
      return true;
    }
    return false;
  };

  const init = () => {
    const state = loadState();
    applyScale(state.scale || 100);
    renderFooter();
  };

  return { init, changeScale, recordResult, getSummaryStats, playFanfare, showFanfareGraphics, celebratePerfect, openChangelog, closeModal };
})();

document.addEventListener('DOMContentLoaded', PortalCore.init);
