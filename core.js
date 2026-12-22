const PortalCore = (() => {
  const STORAGE_KEY = 'skolni_portal_data_v1';

  const CHANGELOG = [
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
      const notes = [
        { freq: 523.25, start: 0.00, dur: 0.14, gain: 0.14 },
        { freq: 659.25, start: 0.13, dur: 0.14, gain: 0.14 },
        { freq: 783.99, start: 0.26, dur: 0.18, gain: 0.16 },
        { freq: 1046.50, start: 0.44, dur: 0.52, gain: 0.18 },
        { freq: 783.99, start: 0.44, dur: 0.52, gain: 0.06 }
      ];
      notes.forEach(n => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(n.freq, now + n.start);
        g.gain.setValueAtTime(0.0001, now + n.start);
        g.gain.exponentialRampToValueAtTime(n.gain, now + n.start + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.dur);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + n.start);
        osc.stop(now + n.start + n.dur + 0.03);
      });
    } catch (_) {}
  };

  const celebratePerfect = (total, correct) => {
    if (total > 0 && correct === total) {
      playFanfare();
      return true;
    }
    return false;
  };

  const init = () => {
    const state = loadState();
    applyScale(state.scale || 100);
    renderFooter();
  };

  return { init, changeScale, recordResult, getSummaryStats, playFanfare, celebratePerfect, openChangelog, closeModal };
})();

document.addEventListener('DOMContentLoaded', PortalCore.init);
