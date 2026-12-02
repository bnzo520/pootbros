'use strict';

/* ============================================================
 *  界面层：HUD、商城、关卡卡片、提示条
 * ============================================================ */

const UI = (function () {
  const dom = {};
  const hudCache = { level: null, stars: null, coins: null, hint: null, lives: [null, null], dead: [null, null], low: [null, null] };
  let shopPlayer = 0;

  function el(id) { return document.getElementById(id); }

  function cacheDom() {
    dom.hud = el('hud');
    dom.pcard = [el('pcard0'), el('pcard1')];
    dom.hearts = [el('hearts0'), el('hearts1')];
    dom.fuel = [el('fuel0'), el('fuel1')];
    dom.hudLevel = el('hudLevel');
    dom.hudStars = el('hudStars');
    dom.hudCoins = el('hudCoins');
    dom.hudHint = el('hudHint');
    dom.btnMute = el('btnMute');
    dom.btnMuteMenu = el('btnMuteMenu');
    dom.menuCoins = el('menuCoins');
    dom.shopCoins = el('shopCoins');
    dom.shopGrid = el('shopGrid');
    dom.toasts = el('toasts');
    dom.screens = ['menu', 'levelselect', 'shop', 'help', 'pause', 'clear', 'fail', 'confirm'];
  }

  function addToast(text, ms) {
    if (!dom.toasts || !text) return;
    while (dom.toasts.children.length >= 3) {
      dom.toasts.removeChild(dom.toasts.firstChild);
    }
    const node = document.createElement('div');
    node.className = 'toast';
    node.textContent = text;
    dom.toasts.appendChild(node);
    const life = ms || 2200;
    window.setTimeout(function () {
      if (!node.parentNode) return;
      node.classList.add('out');
      window.setTimeout(function () {
        if (node.parentNode) node.parentNode.removeChild(node);
      }, 320);
    }, life);
  }

  function showOnly(id) {
    for (let i = 0; i < dom.screens.length; i++) {
      const key = dom.screens[i];
      const node = el(key);
      if (node) node.classList.toggle('hidden', key !== id);
    }
  }

  function clearToasts() {
    if (dom.toasts) dom.toasts.innerHTML = '';
  }

  function setHudVisible(v) {
    if (dom.hud) dom.hud.classList.toggle('hidden', !v);
  }

  function updateWallet() {
    const value = String(save.coins);
    if (dom.menuCoins) dom.menuCoins.textContent = value;
    if (dom.shopCoins) dom.shopCoins.textContent = value;
  }

  function syncMuteUI() {
    const muted = AudioEngine.isMuted();
    if (dom.btnMute) dom.btnMute.classList.toggle('muted', muted);
    if (dom.btnMuteMenu) dom.btnMuteMenu.textContent = muted ? '音效：关' : '音效：开';
  }

  function resetHudCache() {
    hudCache.level = null;
    hudCache.stars = null;
    hudCache.coins = null;
    hudCache.hint = null;
    hudCache.lives = [null, null];
    hudCache.dead = [null, null];
    hudCache.low = [null, null];
  }

  function updateHud(force, rt) {
    if (!rt) return;
    if (force || hudCache.level !== rt.def.name) {
      if (dom.hudLevel) dom.hudLevel.textContent = rt.def.name;
      hudCache.level = rt.def.name;
    }
    const starText = rt.starsCount + ' / ' + rt.requiredStars;
    if (force || hudCache.stars !== starText) {
      if (dom.hudStars) dom.hudStars.textContent = starText;
      hudCache.stars = starText;
    }
    const coinText = String(rt.coinsCount);
    if (force || hudCache.coins !== coinText) {
      if (dom.hudCoins) dom.hudCoins.textContent = coinText;
      hudCache.coins = coinText;
    }

    let hint;
    const anyDead = rt.players.some(function (p) { return p.dead && p.lives > 0; });
    if (rt.pendingFail > 0) hint = '机会用完了…';
    else if (anyDead) hint = '同伴正在复活…';
    else if (rt.players.some(function (p) { return p.fuelOut; })) hint = '能量耗尽！落地休息或吃星星恢复';
    else if (rt.starsCount >= rt.requiredStars) hint = '星星够了！冲向终点旗';
    else hint = '收集星星 ' + rt.starsCount + '/' + rt.requiredStars + '，终点旗还锁着';
    if (force || hudCache.hint !== hint) {
      if (dom.hudHint) dom.hudHint.textContent = hint;
      hudCache.hint = hint;
    }

    for (let i = 0; i < 2; i++) {
      const p = rt.players[i];
      if (!p) continue;
      if (force || hudCache.lives[i] !== p.lives) {
        if (dom.hearts[i]) {
          let html = '';
          for (let k = 0; k < 3; k++) {
            html += '<span class="heart' + (k < p.lives ? '' : ' off') + '">♥</span>';
          }
          dom.hearts[i].innerHTML = html;
        }
        hudCache.lives[i] = p.lives;
      }
      const dead = p.dead;
      if (force || hudCache.dead[i] !== dead) {
        if (dom.pcard[i]) dom.pcard[i].classList.toggle('dead', dead);
        hudCache.dead[i] = dead;
      }
      if (dom.fuel[i]) {
        const pct = clamp(p.fuel / FUEL_MAX, 0, 1) * 100;
        dom.fuel[i].style.width = pct.toFixed(1) + '%';
        const low = pct < 24;
        if (force || hudCache.low[i] !== low) {
          dom.fuel[i].classList.toggle('low', low);
          hudCache.low[i] = low;
        }
      }
    }
  }

  function renderLevelCards() {
    const canvases = document.querySelectorAll('.lc-canvas');
    for (let i = 0; i < canvases.length; i++) {
      try { drawCardArt(canvases[i]); } catch (e) {}
    }
    const bestEls = document.querySelectorAll('[data-best]');
    for (let i = 0; i < bestEls.length; i++) {
      const key = bestEls[i].getAttribute('data-best');
      const v = (save.best && save.best[key]) || 0;
      bestEls[i].textContent = v > 0 ? '最佳 ★' + v : '';
    }
  }

  function buildShop(playerIndex) {
    if (!dom.shopGrid) return;
    shopPlayer = playerIndex === 1 ? 1 : 0;
    const key = shopPlayer === 0 ? 'p1' : 'p2';
    dom.shopGrid.innerHTML = '';
    const tabs = document.querySelectorAll('.shop-tabs .tab');
    for (let i = 0; i < tabs.length; i++) {
      const t = Number(tabs[i].getAttribute('data-target'));
      tabs[i].classList.toggle('active', t === shopPlayer);
    }

    for (let i = 0; i < COSTUMES.length; i++) {
      const c = COSTUMES[i];
      const owned = save.owned.indexOf(c.id) >= 0;
      const equipped = save.equipped[key] === c.id;

      const card = document.createElement('div');
      card.className = 'shop-card' + (equipped ? ' equipped' : '');

      const canvas = document.createElement('canvas');
      canvas.className = 'shop-preview';
      card.appendChild(canvas);

      const name = document.createElement('div');
      name.className = 'shop-name';
      name.textContent = c.name;
      card.appendChild(name);

      const price = document.createElement('div');
      price.className = 'shop-price' + (owned ? ' owned' : '');
      if (owned) {
        price.textContent = '已拥有';
      } else {
        price.innerHTML = '<i class="ico-coin"></i> ' + c.price;
      }
      card.appendChild(price);

      const btn = document.createElement('button');
      btn.className = 'shop-action';
      btn.setAttribute('data-costume', c.id);
      if (equipped) {
        btn.classList.add('equipped');
        btn.textContent = '装备中';
        btn.setAttribute('data-action', 'none');
      } else if (owned) {
        btn.classList.add('owned');
        btn.textContent = '装备';
        btn.setAttribute('data-action', 'equip');
      } else if (save.coins >= c.price) {
        btn.textContent = '购买';
        btn.setAttribute('data-action', 'buy');
      } else {
        btn.classList.add('gray');
        btn.textContent = '金币不足';
        btn.setAttribute('data-action', 'none');
      }
      card.appendChild(btn);
      dom.shopGrid.appendChild(card);

      try { drawCharacterPreview(canvas, c.id, shopPlayer); } catch (e) {}
    }
  }

  function getShopPlayer() { return shopPlayer; }

  cacheDom();

  return {
    dom: dom,
    addToast: addToast,
    clearToasts: clearToasts,
    showOnly: showOnly,
    setHudVisible: setHudVisible,
    updateWallet: updateWallet,
    syncMuteUI: syncMuteUI,
    resetHudCache: resetHudCache,
    updateHud: updateHud,
    renderLevelCards: renderLevelCards,
    buildShop: buildShop,
    getShopPlayer: getShopPlayer
  };
})();
