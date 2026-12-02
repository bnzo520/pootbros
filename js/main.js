'use strict';

/* ============================================================
 *  主程序：状态机、渲染循环、界面交互
 * ============================================================ */

const G = {
  state: 'menu',
  runtime: null,
  levelIndex: 0,
  menuTime: 0,
  acc: 0,
  confirmOpen: false,
  confirmFrom: 'playing'
};

const canvas = document.getElementById('game');
const stage = document.getElementById('stage');
let ctx = null;
try {
  ctx = canvas.getContext('2d', { alpha: false });
} catch (e) {
  ctx = null;
}

function addToast(text, ms) {
  UI.addToast(text, ms);
}

/* ---------------- 画布尺寸 ---------------- */
function layout() {
  if (!stage) return;
  const pad = 12;
  const availW = Math.max(320, window.innerWidth - pad * 2);
  const availH = Math.max(240, window.innerHeight - pad * 2);
  const scale = Math.min(availW / VIEW_W, availH / VIEW_H);
  const w = Math.max(320, Math.floor(VIEW_W * scale));
  const h = Math.max(180, Math.floor(VIEW_H * scale));
  stage.style.width = w + 'px';
  stage.style.height = h + 'px';

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const maxBackingW = 1920;
  const renderScale = Math.min(dpr, maxBackingW / Math.max(1, w));
  const bw = Math.max(2, Math.round(w * renderScale));
  const bh = Math.max(2, Math.round(h * renderScale));
  if (canvas.width !== bw) canvas.width = bw;
  if (canvas.height !== bh) canvas.height = bh;
}

/* ---------------- 状态切换 ---------------- */
function startLevel(index) {
  try {
    index = clamp(index, 0, LEVEL_COUNT - 1);
    AudioEngine.ensure();
    const rt = createRuntime(index);
    G.runtime = rt;
    G.levelIndex = index;
    G.state = 'playing';
    G.confirmOpen = false;
    G.acc = 0;
    UI.clearToasts();
    UI.resetHudCache();
    UI.setHudVisible(true);
    UI.showOnly(null);
    UI.updateHud(true, rt);
    UI.updateWallet();
    AudioEngine.setTrack(rt.theme.key);
    keys.clear();
    UI.addToast('第 ' + (index + 1) + ' 关 · ' + rt.def.name, 1600);
    const rtRef = rt;
    window.setTimeout(function () {
      if (G.runtime === rtRef && G.state === 'playing') {
        UI.addToast(rtRef.def.hint, 2800);
      }
    }, 1100);
  } catch (err) {
    handleRuntimeError(err);
    UI.addToast('关卡加载失败，请返回主界面重试', 3000);
  }
}

function goMenu() {
  G.state = 'menu';
  G.runtime = null;
  G.confirmOpen = false;
  G.acc = 0;
  keys.clear();
  UI.clearToasts();
  UI.setHudVisible(false);
  UI.showOnly('menu');
  UI.updateWallet();
  UI.renderLevelCards();
  AudioEngine.setTrack('grass');
}

function openLevelSelect() {
  G.state = 'levels';
  G.acc = 0;
  keys.clear();
  UI.updateWallet();
  UI.renderLevelCards();
  UI.showOnly('levelselect');
}

function openShop() {
  G.state = 'shop';
  G.acc = 0;
  keys.clear();
  UI.updateWallet();
  UI.buildShop(UI.getShopPlayer());
  UI.showOnly('shop');
}

function showHelp() {
  G.state = 'help';
  UI.showOnly('help');
}

function closeHelp() {
  G.state = 'menu';
  UI.showOnly('menu');
}

function pauseGame() {
  if (G.state !== 'playing' || G.confirmOpen) return;
  G.state = 'paused';
  G.acc = 0;
  keys.clear();
  UI.showOnly('pause');
}

function resumeGame() {
  if (G.state !== 'paused' || G.confirmOpen) return;
  G.state = 'playing';
  G.acc = 0;
  keys.clear();
  UI.showOnly(null);
}

function openConfirm(from) {
  if (G.state !== 'playing' && G.state !== 'paused') return;
  G.confirmFrom = from;
  G.confirmOpen = true;
  keys.clear();
  UI.showOnly('confirm');
}

function closeConfirm() {
  if (!G.confirmOpen) return;
  G.confirmOpen = false;
  if (G.confirmFrom === 'pause') {
    G.state = 'paused';
    UI.showOnly('pause');
  } else {
    G.state = 'playing';
    G.acc = 0;
    UI.showOnly(null);
  }
}

function toggleMute() {
  AudioEngine.setMuted(!AudioEngine.isMuted());
  UI.syncMuteUI();
  if (!AudioEngine.isMuted()) AudioEngine.sfx.click();
}

/* ---------------- 关卡结果 ---------------- */
function handleLevelClear(rt) {
  if (G.state !== 'playing' || !rt) return;
  G.state = 'clear';
  G.confirmOpen = false;
  G.acc = 0;
  keys.clear();

  const bonus = rt.starsCount * COIN_BONUS;
  save.coins += rt.coinsCount + bonus;
  if (!save.best) save.best = {};
  save.best[rt.def.id] = Math.max(save.best[rt.def.id] || 0, rt.starsCount);
  persist();
  UI.updateWallet();
  UI.setHudVisible(false);

  const isLast = G.levelIndex >= LEVEL_COUNT - 1;
  const setText = function (id, text) {
    const node = document.getElementById(id);
    if (node) node.textContent = text;
  };
  setText('clearTitle', isLast ? '全部通关！' : '关卡通关！');
  setText('clearSub', isLast ? '三个主题全部拿下，屁王兄弟名不虚传！' : '飞得漂亮！下一关的星星在等着你。');
  setText('clearStars', rt.starsCount + ' / ' + rt.level.stars.length);
  setText('clearCoins', '+' + rt.coinsCount);
  setText('clearBonus', '+' + bonus + '（' + rt.starsCount + ' 星 × ' + COIN_BONUS + '）');
  setText('clearWallet', String(save.coins));

  const nextBtn = document.getElementById('btnNext');
  if (nextBtn) nextBtn.style.display = isLast ? 'none' : '';

  UI.showOnly('clear');
  UI.addToast('本局金币已存入钱包！', 2000);
}

function handleLevelFail(rt) {
  if (G.state !== 'playing') return;
  G.state = 'fail';
  G.confirmOpen = false;
  G.acc = 0;
  keys.clear();
  UI.setHudVisible(false);

  const setText = function (id, text) {
    const node = document.getElementById(id);
    if (node) node.textContent = text;
  };
  if (rt) {
    setText('failCoins', rt.coinsCount + ' 枚');
    setText('failStars', rt.starsCount + ' 颗');
    setText('failSub', '有一位小伙伴的 3 次机会全部用完，本局收集已清空，重新开始这一局吧。');
  }
  UI.showOnly('fail');
}

/* ---------------- 渲染 ---------------- */
function render() {
  if (!ctx || !canvas.width || !canvas.height) return;
  const sx = canvas.width / VIEW_W;
  const sy = canvas.height / VIEW_H;
  if (!(sx > 0) || !(sy > 0)) return;
  ctx.setTransform(sx, 0, 0, sy, 0, 0);

  const rt = G.runtime;
  const inWorld = !!rt && (G.state === 'playing' || G.state === 'paused' || G.state === 'clear' || G.state === 'fail');
  if (inWorld) {
    drawBackground(ctx, rt.theme.key, rt.camera.x);
    drawWorld(ctx, rt);
    drawVignette(ctx, rt.theme.key);
    if (G.state === 'playing' || G.state === 'paused') updateHudFrame(rt);
  } else {
    drawMenuScene(ctx, G.menuTime);
  }
}

function updateHudFrame(rt) {
  UI.updateHud(false, rt);
}

/* ---------------- 主循环 ---------------- */
let lastTime = performance.now();
let errorCount = 0;
let lastErrorToast = 0;

function handleRuntimeError(err) {
  errorCount++;
  try {
    console.error('[PootBros]', err);
  } catch (e) {}
  const now = performance.now();
  if (now - lastErrorToast > 5000 && errorCount < 30) {
    lastErrorToast = now;
    try { UI.addToast('小意外已自动恢复'); } catch (e) {}
  }
}

function frame(now) {
  window.requestAnimationFrame(frame);
  let dt = (now - lastTime) / 1000;
  lastTime = now;
  if (!isFinite(dt) || dt < 0) dt = 0;
  if (dt > 0.1) dt = 0.1;

  try {
    if (G.state === 'menu' || G.state === 'levels' || G.state === 'shop' || G.state === 'help') {
      G.menuTime += dt;
    }

    if (G.runtime) {
      if (G.state === 'playing' && !G.confirmOpen) {
        G.acc += dt;
        let steps = 0;
        while (G.acc >= STEP && steps < 8 && G.state === 'playing') {
          updateWorld(G.runtime, STEP);
          G.acc -= STEP;
          steps++;
        }
        if (steps >= 8 || G.state !== 'playing') G.acc = 0;
      } else if (G.state === 'clear' || G.state === 'fail') {
        updateParticles(G.runtime, dt);
        updateTexts(G.runtime, dt);
        G.runtime.time += dt;
      }
    }

    render();
    AudioEngine.update();
  } catch (err) {
    handleRuntimeError(err);
  }
}

/* ---------------- 键盘 ---------------- */
function onGameKeyDown(e) {
  if (e.repeat) return;
  if (e.code === 'Escape') {
    if (G.confirmOpen) {
      closeConfirm();
      return;
    }
    if (G.state === 'playing') {
      pauseGame();
      return;
    }
    if (G.state === 'paused') {
      resumeGame();
      return;
    }
    if (G.state === 'levels' || G.state === 'shop') {
      goMenu();
      return;
    }
    if (G.state === 'help') {
      closeHelp();
      return;
    }
  }
}

/* ---------------- 事件绑定 ---------------- */
function bindUI() {
  const on = function (id, evt, fn) {
    const node = document.getElementById(id);
    if (node) node.addEventListener(evt, fn);
  };

  on('btnStart', 'click', openLevelSelect);
  on('btnShop', 'click', openShop);
  on('btnLevelBack', 'click', goMenu);
  on('btnShopBack', 'click', goMenu);
  on('btnHelp', 'click', showHelp);
  on('btnHelpClose', 'click', closeHelp);
  on('btnPause', 'click', pauseGame);
  on('btnHome', 'click', function () { openConfirm('playing'); });
  on('btnResume', 'click', resumeGame);
  on('btnRestart', 'click', function () { startLevel(G.levelIndex); });
  on('btnPauseHome', 'click', function () { openConfirm('pause'); });
  on('btnConfirmYes', 'click', goMenu);
  on('btnConfirmNo', 'click', closeConfirm);
  on('btnNext', 'click', function () { startLevel(G.levelIndex + 1); });
  on('btnReplay', 'click', function () { startLevel(G.levelIndex); });
  on('btnClearHome', 'click', goMenu);
  on('btnRetry', 'click', function () { startLevel(G.levelIndex); });
  on('btnFailHome', 'click', goMenu);
  on('btnMute', 'click', toggleMute);
  on('btnMuteMenu', 'click', toggleMute);

  const cards = document.querySelectorAll('.level-card');
  for (let i = 0; i < cards.length; i++) {
    cards[i].addEventListener('click', function () {
      startLevel(Number(this.getAttribute('data-level')) || 0);
    });
  }

  const tabs = document.querySelectorAll('.shop-tabs .tab');
  for (let i = 0; i < tabs.length; i++) {
    tabs[i].addEventListener('click', function () {
      UI.buildShop(Number(this.getAttribute('data-target')) || 0);
    });
  }

  const grid = document.getElementById('shopGrid');
  if (grid) {
    grid.addEventListener('click', function (e) {
      const target = e.target;
      if (!target || !target.closest) return;
      const btn = target.closest('.shop-action');
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      const id = btn.getAttribute('data-costume');
      if (!id || !action || action === 'none') return;
      const costume = getCostume(id);
      const key = UI.getShopPlayer() === 0 ? 'p1' : 'p2';

      if (action === 'equip') {
        if (save.owned.indexOf(id) >= 0) {
          save.equipped[key] = id;
          persist();
          AudioEngine.sfx.click();
          UI.buildShop(UI.getShopPlayer());
          UI.addToast('已装备：' + costume.name, 1400);
        }
        return;
      }

      if (action === 'buy') {
        if (save.owned.indexOf(id) >= 0) return;
        if (save.coins < costume.price) {
          UI.addToast('金币不够，去闯关捡金币吧！', 1800);
          return;
        }
        save.coins -= costume.price;
        save.owned.push(id);
        save.equipped[key] = id;
        persist();
        AudioEngine.sfx.purchase();
        UI.updateWallet();
        UI.buildShop(UI.getShopPlayer());
        UI.addToast('解锁并装备：' + costume.name, 2000);
      }
    });
  }

  document.addEventListener('click', function (e) {
    const t = e.target;
    if (t && t.closest && t.closest('button') && !AudioEngine.isMuted()) {
      AudioEngine.sfx.click();
    }
  }, true);

  window.addEventListener('resize', function () {
    window.requestAnimationFrame(layout);
  });
  window.addEventListener('orientationchange', function () {
    window.requestAnimationFrame(layout);
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      keys.clear();
      if (G.state === 'playing' && !G.confirmOpen) pauseGame();
    }
  });

  window.addEventListener('error', function (e) {
    try { console.error('[window]', e.error || e.message); } catch (err) {}
  });
  window.addEventListener('unhandledrejection', function (e) {
    try { console.error('[promise]', e.reason); } catch (err) {}
  });
}

/* ---------------- 启动 ---------------- */
function init() {
  if (!ctx) {
    UI.addToast('当前浏览器不支持 Canvas，无法运行游戏', 8000);
    return;
  }
  UI.updateWallet();
  UI.syncMuteUI();
  UI.renderLevelCards();
  layout();
  bindUI();
  goMenu();
  UI.setHudVisible(false);
  window.requestAnimationFrame(frame);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
