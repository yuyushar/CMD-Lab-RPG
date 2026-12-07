/* ============================================================================
   AUDIO ENGINE: RETRO WEB AUDIO SYNTH BGM + TACTILE SFX
   ============================================================================ */
const AudioEngine = (() => {
  let ctx = null;
  let sfxEnabled = true;
  let bgmEnabled = true;
  let bgmTimer = null;
  let bgmStep = 0;

  const leadNotes = [
    440.00, 0, 523.25, 659.25, 587.33, 0, 523.25, 493.88,
    349.23, 0, 440.00, 523.25, 493.88, 0, 440.00, 392.00,
    523.25, 0, 659.25, 783.99, 659.25, 0, 587.33, 523.25,
    392.00, 0, 493.88, 587.33, 493.88, 0, 440.00, 392.00
  ];
  const bassNotes = [
    110.00, 110.00, 0, 110.00, 110.00, 0, 130.81, 146.83,
    87.31, 87.31, 0, 87.31, 87.31, 0, 98.00, 110.00,
    130.81, 130.81, 0, 130.81, 130.81, 0, 146.83, 164.81,
    98.00, 98.00, 0, 98.00, 98.00, 0, 110.00, 123.47
  ];

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playNote(freq, type, duration, vol, slideTo = null, delay = 0) {
    if (!sfxEnabled) return;
    const c = ensureContext();
    if (!c || freq <= 0) return;
    const start = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(vol, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0005, start + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(start);
    osc.stop(start + duration + 0.01);
  }

  function playKeySwitch() {
    if (!sfxEnabled) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240 + Math.random() * 45, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.028);
    gain.gain.setValueAtTime(0.032, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.03);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.032);
  }

  function tickBGM() {
    if (!bgmEnabled || !ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const mFreq = leadNotes[bgmStep % leadNotes.length];
    const bFreq = bassNotes[bgmStep % bassNotes.length];

    if (mFreq > 0) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(mFreq, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.014, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0006, now + 0.21);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    }

    if (bFreq > 0) {
      const oscB = ctx.createOscillator();
      const gB = ctx.createGain();
      oscB.type = 'sine';
      oscB.frequency.setValueAtTime(bFreq, now);
      gB.gain.setValueAtTime(0.001, now);
      gB.gain.linearRampToValueAtTime(0.022, now + 0.01);
      gB.gain.exponentialRampToValueAtTime(0.0008, now + 0.22);
      oscB.connect(gB);
      gB.connect(ctx.destination);
      oscB.start(now);
      oscB.stop(now + 0.23);
    }
    bgmStep++;
  }

  function startBGM() {
    ensureContext();
    if (bgmTimer) clearInterval(bgmTimer);
    bgmTimer = setInterval(tickBGM, 235);
  }

  return {
    unlockAndStartBGM: () => {
      if (bgmEnabled) startBGM();
      else ensureContext();
    },
    step: () => playNote(120, 'sine', 0.028, 0.022, 85),
    blip: () => playNote(587.33, 'triangle', 0.055, 0.045, 783.99),
    npcTalk: () => {
      playNote(440, 'triangle', 0.045, 0.04, 523.25);
      playNote(659.25, 'triangle', 0.06, 0.04, null, 0.045);
    },
    tab: () => playNote(783.99, 'triangle', 0.045, 0.035, 1046.5),
    history: () => playNote(493.88, 'triangle', 0.035, 0.03),
    key: playKeySwitch,
    ok: () => {
      playNote(523.25, 'triangle', 0.09, 0.065, null, 0.00);
      playNote(659.25, 'triangle', 0.09, 0.065, null, 0.075);
      playNote(783.99, 'triangle', 0.09, 0.065, null, 0.15);
      playNote(1046.5, 'triangle', 0.18, 0.075, null, 0.225);
    },
    err: () => {
      playNote(165, 'triangle', 0.12, 0.08, 120, 0.00);
      playNote(130, 'triangle', 0.18, 0.08, 88, 0.11);
    },
    portal: () => {
      playNote(392.00, 'triangle', 0.26, 0.065, 880);
      playNote(587.33, 'sine', 0.26, 0.05, 1174.66, 0.04);
    },
    setBGM: val => {
      bgmEnabled = val;
      if (bgmEnabled) startBGM();
      return bgmEnabled;
    },
    isBGM: () => bgmEnabled,
    setSFX: val => {
      sfxEnabled = val;
      return sfxEnabled;
    },
    isSFX: () => sfxEnabled
  };
})();

function toggleBGM() {
  const next = !AudioEngine.isBGM();
  AudioEngine.setBGM(next);
  document.getElementById('btn-bgm').textContent = next ? 'MUSIK: NYALA' : 'MUSIK: MATI';
}

function toggleSFX() {
  const next = !AudioEngine.isSFX();
  AudioEngine.setSFX(next);
  document.getElementById('btn-sfx').textContent = next ? 'SUARA: NYALA' : 'SUARA: MATI';
}
