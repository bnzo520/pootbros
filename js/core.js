'use strict';

/* ============================================================
 *  屁王兄弟 · 核心工具 / 存档 / 音频 / 输入
 * ============================================================ */

const VIEW_W = 1600;
const VIEW_H = 900;

const GRAVITY = 1900;
const MAX_FALL = 1450;
const MAX_UP = 640;
const MOVE_ACCEL = 2700;
const AIR_ACCEL = 1500;
const FRICTION = 3000;
const ICE_FRICTION = 380;
const MAX_SPEED = 345;
const THRUST = 2600;
const FUEL_MAX = 100;
const FUEL_USE = 44;
const FUEL_REGEN_GROUND = 66;
const FUEL_REGEN_AIR = 11;
const PLAYER_W = 44;
const PLAYER_H = 50;
const STEP = 1 / 120;
const COIN_BONUS = 5; // 每颗星星额外奖励的金币

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const randInt = (a, b) => Math.floor(rand(a, b + 1));
const dist2 = (x1, y1, x2, y2) => {
  const dx = x2 - x1, dy = y2 - y1;
  return dx * dx + dy * dy;
};
const rectsOverlap = (a, b) =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

function circleRectOverlap(cx, cy, cr, r) {
  const nx = clamp(cx, r.x, r.x + r.w);
  const ny = clamp(cy, r.y, r.y + r.h);
  return dist2(cx, cy, nx, ny) <= cr * cr;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------------- 存档 ---------------- */
const SAVE_KEY = 'pootbros_save_v2';
const DEFAULT_SAVE = {
  coins: 0,
  owned: ['none'],
  equipped: { p1: 'none', p2: 'none' },
  muted: false,
  best: { grass: 0, desert: 0, cave: 0 }
};

function clone(obj) {
  try {
    return JSON.parse(JSON.stringify(obj));
  } catch (e) {
    return obj;
  }
}

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return clone(DEFAULT_SAVE);
    const data = JSON.parse(raw);
    const merged = Object.assign(clone(DEFAULT_SAVE), data || {});
    merged.equipped = Object.assign(clone(DEFAULT_SAVE.equipped), (data && data.equipped) || {});
    merged.best = Object.assign(clone(DEFAULT_SAVE.best), (data && data.best) || {});
    if (!Array.isArray(merged.owned) || !merged.owned.length) merged.owned = ['none'];
    if (merged.owned.indexOf('none') < 0) merged.owned.push('none');
    merged.coins = Math.max(0, Number(merged.coins) || 0);
    if (merged.owned.indexOf(merged.equipped.p1) < 0) merged.equipped.p1 = 'none';
    if (merged.owned.indexOf(merged.equipped.p2) < 0) merged.equipped.p2 = 'none';
    return merged;
  } catch (e) {
    return clone(DEFAULT_SAVE);
  }
}

let save = loadSave();

function persist() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch (e) {
    /* 浏览器禁用本地存储时静默失败，不影响游戏 */
  }
}

/* ---------------- 音频 ---------------- */
const AudioEngine = (function () {
  let ctx = null;
  let master = null;
  let musicGain = null;
  let sfxGain = null;
  let noiseBuf = null;
  let ready = false;
  let muted = !!save.muted;
  let song = null;
  let songStep = 0;
  let nextNote = 0;

  const SONGS = {
    grass: {
      bpm: 118,
      wave: 'triangle',
      bassWave: 'sine',
      mel: [523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33,
            523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 0],
      bass: [130.81, 0, 130.81, 0, 174.61, 0, 174.61, 0,
             130.81, 0, 130.81, 0, 196.0, 0, 196.0, 0]
    },
    desert: {
      bpm: 104,
      wave: 'square',
      bassWave: 'triangle',
      mel: [587.33, 0, 698.46, 783.99, 880.0, 0, 783.99, 698.46,
            587.33, 698.46, 0, 880.0, 987.77, 880.0, 783.99, 0],
      bass: [146.83, 0, 146.83, 0, 196.0, 0, 196.0, 0,
             146.83, 0, 146.83, 0, 220.0, 0, 196.0, 0]
    },
    cave: {
      bpm: 88,
      wave: 'sine',
      bassWave: 'sine',
      mel: [440.0, 0, 523.25, 0, 659.25, 587.33, 0, 440.0,
            349.23, 0, 440.0, 0, 523.25, 0, 587.33, 0],
      bass: [110.0, 0, 110.0, 0, 110.0, 0, 110.0, 0,
             87.31, 0, 87.31, 0, 98.0, 0, 98.0, 0]
    }
  };

  function makeNoise() {
    const len = Math.floor(ctx.sampleRate * 0.6);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  function init() {
    if (ready) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.9;
      master.connect(ctx.destination);
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.32;
      musicGain.connect(master);
      sfxGain = ctx.createGain();
      sfxGain.gain.value = 0.62;
      sfxGain.connect(master);
      noiseBuf = makeNoise();
      ready = true;
      if (song) {
        songStep = 0;
        nextNote = ctx.currentTime + 0.08;
      }
    } catch (e) {
      ready = false;
      ctx = null;
    }
  }

  function ensure() {
    init();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
  }

  function setMuted(v) {
    muted = !!v;
    save.muted = muted;
    persist();
    if (ctx && master) {
      try {
        const t = ctx.currentTime;
        master.gain.cancelScheduledValues(t);
        master.gain.setValueAtTime(master.gain.value, t);
        master.gain.linearRampToValueAtTime(muted ? 0 : 0.9, t + 0.15);
      } catch (e) {}
    }
  }

  function tone(type, f0, f1, dur, vol, when, dest) {
    if (!ready || !ctx || muted) return;
    try {
      const t = ctx.currentTime + (when || 0);
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type || 'square';
      o.frequency.setValueAtTime(Math.max(20, f0), t);
      if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0003, vol), t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(dest || sfxGain);
      o.start(t);
      o.stop(t + dur + 0.03);
      o.onended = function () {
        try { o.disconnect(); g.disconnect(); } catch (e) {}
      };
    } catch (e) {}
  }

  function noise(dur, vol, freq, when, dest) {
    if (!ready || !ctx || muted || !noiseBuf) return;
    try {
      const t = ctx.currentTime + (when || 0);
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(freq || 1200, t);
      const g = ctx.createGain();
      g.gain.setValueAtTime(Math.max(0.0003, vol), t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f);
      f.connect(g);
      g.connect(dest || sfxGain);
      src.start(t);
      src.stop(t + dur + 0.02);
      src.onended = function () {
        try { src.disconnect(); f.disconnect(); g.disconnect(); } catch (e) {}
      };
    } catch (e) {}
  }

  const sfx = {
    fart: function (playerId) {
      if (!ready || muted) return;
      try {
        const pitch = playerId === 0 ? 1.0 : 1.17;
        const t = ctx.currentTime;
        const o = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        const g = ctx.createGain();
        o.type = 'sawtooth';
        lfo.type = 'square';
        lfo.frequency.setValueAtTime(26, t);
        lfo.frequency.linearRampToValueAtTime(14, t + 0.22);
        lfoGain.gain.value = 34;
        o.frequency.setValueAtTime(135 * pitch, t);
        o.frequency.exponentialRampToValueAtTime(52 * pitch, t + 0.24);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1100, t);
        filter.frequency.exponentialRampToValueAtTime(240, t + 0.24);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.22, t + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
        lfo.connect(lfoGain);
        lfoGain.connect(o.frequency);
        o.connect(filter);
        filter.connect(g);
        g.connect(sfxGain);
        o.start(t);
        lfo.start(t);
        o.stop(t + 0.28);
        lfo.stop(t + 0.28);
        o.onended = function () {
          try { o.disconnect(); lfo.disconnect(); lfoGain.disconnect(); filter.disconnect(); g.disconnect(); } catch (e) {}
        };
        noise(0.16, 0.1, 700, 0, sfxGain);
      } catch (e) {}
    },
    coin: function () {
      tone('square', 988, 1319, 0.07, 0.15);
      tone('square', 1319, 1760, 0.09, 0.13, 0.06);
    },
    star: function () {
      tone('triangle', 784, 784, 0.12, 0.22);
      tone('triangle', 988, 988, 0.12, 0.2, 0.09);
      tone('triangle', 1319, 1568, 0.22, 0.18, 0.18);
    },
    death: function () {
      tone('sawtooth', 440, 90, 0.5, 0.22);
      noise(0.35, 0.16, 600);
    },
    bounce: function () {
      tone('sine', 190, 760, 0.22, 0.22);
    },
    switchOn: function () {
      tone('square', 330, 250, 0.06, 0.16);
      tone('square', 440, 520, 0.08, 0.13, 0.06);
    },
    switchOff: function () {
      tone('square', 300, 200, 0.07, 0.1);
    },
    checkpoint: function () {
      tone('triangle', 659, 659, 0.1, 0.18);
      tone('triangle', 880, 880, 0.1, 0.16, 0.08);
      tone('triangle', 1319, 1319, 0.16, 0.14, 0.16);
    },
    clearLevel: function () {
      const notes = [523, 659, 784, 1047, 1319];
      for (let i = 0; i < notes.length; i++) {
        tone('triangle', notes[i], notes[i], 0.18, 0.22, i * 0.11);
      }
      noise(0.3, 0.08, 3000, 0.5);
    },
    purchase: function () {
      tone('square', 1047, 1319, 0.08, 0.15);
      tone('square', 1568, 2093, 0.14, 0.13, 0.09);
    },
    click: function () {
      tone('square', 620, 560, 0.045, 0.08);
    },
    land: function () {
      noise(0.06, 0.05, 400);
    },
    rockCreak: function () {
      tone('sawtooth', 120, 90, 0.16, 0.06);
      noise(0.2, 0.05, 500);
    },
    rockFall: function () {
      tone('sawtooth', 110, 55, 0.5, 0.12);
      noise(0.5, 0.08, 320);
    },
    rockLand: function () {
      tone('sine', 130, 48, 0.34, 0.24);
      noise(0.3, 0.18, 260);
    }
  };

  function setTrack(name) {
    const s = SONGS[name] || SONGS.grass;
    if (song === s) return;
    song = s;
    songStep = 0;
    if (ready) nextNote = ctx.currentTime + 0.1;
  }

  function scheduleStep(s, step, when) {
    const dur = 60 / s.bpm / 2;
    const m = s.mel[step];
    if (m > 0) {
      tone(s.wave, m, m, dur * 0.86, 0.085, when - ctx.currentTime, musicGain);
      tone(s.wave, m * 0.5, m * 0.5, dur * 0.9, 0.03, when - ctx.currentTime, musicGain);
    }
    const b = s.bass[step];
    if (b > 0) {
      tone(s.bassWave, b, b, dur * 1.55, 0.1, when - ctx.currentTime, musicGain);
    }
    if (step % 2 === 0) {
      noise(0.035, 0.018, 6500, when - ctx.currentTime, musicGain);
    }
  }

  function update() {
    if (!ready || muted || !song || !ctx) return;
    if (ctx.state !== 'running' || document.hidden) return;
    const now = ctx.currentTime;
    if (nextNote < now || nextNote > now + 1.2) nextNote = now + 0.06;
    let guard = 0;
    while (nextNote < now + 0.24 && guard < 8) {
      scheduleStep(song, songStep, nextNote);
      nextNote += 60 / song.bpm / 2;
      songStep = (songStep + 1) % 16;
      guard++;
    }
  }

  return {
    ensure: ensure,
    setMuted: setMuted,
    isMuted: function () { return muted; },
    setTrack: setTrack,
    update: update,
    sfx: sfx
  };
})();

window.addEventListener('pointerdown', function () { AudioEngine.ensure(); }, true);
window.addEventListener('keydown', function () { AudioEngine.ensure(); }, true);

/* ---------------- 键盘输入 ---------------- */
const keys = new Set();
const GAME_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyW', 'KeyA', 'KeyD', 'Escape'];

window.addEventListener('keydown', function (e) {
  if (GAME_KEYS.indexOf(e.code) >= 0) {
    if (e.preventDefault) e.preventDefault();
  }
  keys.add(e.code);
  if (typeof onGameKeyDown === 'function') onGameKeyDown(e);
});

window.addEventListener('keyup', function (e) {
  keys.delete(e.code);
});

window.addEventListener('blur', function () {
  keys.clear();
});
