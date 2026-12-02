'use strict';

/* ============================================================
 *  场景绘制：关卡世界与主菜单演示
 * ============================================================ */

function drawGrounds(ctx, level, th, time) {
  for (let gi = 0; gi < level.grounds.length; gi++) {
    const s = level.grounds[gi];
    const g = ctx.createLinearGradient(0, s.y, 0, s.y + 150);
    g.addColorStop(0, th.ground);
    g.addColorStop(0.55, th.ground);
    g.addColorStop(1, th.groundDark);
    ctx.fillStyle = g;
    ctx.fillRect(s.x, s.y, s.w, s.h + 60);

    // 边缘阴影
    ctx.fillStyle = 'rgba(0,0,0,.12)';
    ctx.fillRect(s.x, s.y + 24, s.w, 10);

    // 顶面
    ctx.fillStyle = th.groundTop;
    roundRect(ctx, s.x - 2, s.y - 4, s.w + 4, 24, 11);
    ctx.fill();

    if (th.key === 'grass') {
      // 草叶
      ctx.fillStyle = th.groundTop;
      for (let i = 0; i < s.w; i += 34) {
        const x = s.x + i + ((gi * 17) % 23);
        const bh = 8 + ((i * 7) % 9);
        ctx.beginPath();
        ctx.moveTo(x, s.y + 1);
        ctx.quadraticCurveTo(x + 3, s.y - bh, x + 9, s.y - bh + 2);
        ctx.quadraticCurveTo(x + 6, s.y, x + 8, s.y + 1);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,.18)';
      ctx.fillRect(s.x + 4, s.y - 2, s.w - 8, 4);
      // 土层里的石子
      ctx.fillStyle = 'rgba(255,255,255,.1)';
      for (let i = 0; i < s.w; i += 92) {
        ctx.beginPath();
        ctx.arc(s.x + i + 30, s.y + 50, 4 + ((i * 3) % 5), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (th.key === 'desert') {
      ctx.fillStyle = 'rgba(255, 240, 190, .35)';
      for (let i = 0; i < s.w; i += 110) {
        ctx.beginPath();
        ctx.ellipse(s.x + i + 40, s.y + 44, 40, 8, -0.12, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(120, 76, 38, .25)';
      for (let i = 0; i < s.w; i += 76) {
        ctx.beginPath();
        ctx.arc(s.x + i + 20, s.y + 70 + ((i * 5) % 24), 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = 'rgba(255,255,255,.08)';
      for (let i = 0; i < s.w; i += 130) {
        ctx.beginPath();
        ctx.moveTo(s.x + i + 20, s.y + 34);
        ctx.lineTo(s.x + i + 58, s.y + 64);
        ctx.lineTo(s.x + i + 40, s.y + 100);
        ctx.strokeStyle = 'rgba(20, 16, 34, .45)';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      // 发光晶体
      for (let i = 0; i < s.w; i += 190) {
        const x = s.x + i + 40;
        const glow = 0.45 + Math.sin(time * 2 + i) * 0.15;
        ctx.fillStyle = 'rgba(120, 240, 255, ' + glow + ')';
        ctx.beginPath();
        ctx.moveTo(x, s.y - 22);
        ctx.lineTo(x + 8, s.y);
        ctx.lineTo(x - 8, s.y);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
}

function drawPlatforms(ctx, level, th, time) {
  for (let i = 0; i < level.platforms.length; i++) {
    const p = level.platforms[i];
    const x = p.x, y = p.y, w = p.w, h = 26;

    if (p.type === 'bouncy') {
      const squash = p.bounceAnim || 0;
      const topY = y + squash * 5;
      const bottomY = y + 20;
      // 弹簧脚
      ctx.strokeStyle = 'rgba(70, 46, 30, .5)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.3, bottomY - 2);
      ctx.quadraticCurveTo(x + w * 0.42, y + 32, x + w * 0.32, y + 42);
      ctx.moveTo(x + w * 0.7, bottomY - 2);
      ctx.quadraticCurveTo(x + w * 0.58, y + 32, x + w * 0.68, y + 42);
      ctx.stroke();
      // 蘑菇帽
      const capGrad = ctx.createLinearGradient(0, topY, 0, bottomY);
      capGrad.addColorStop(0, '#fff0a0');
      capGrad.addColorStop(0.4, '#ffc94d');
      capGrad.addColorStop(1, '#e5832a');
      ctx.fillStyle = capGrad;
      ctx.beginPath();
      ctx.moveTo(x, bottomY);
      ctx.quadraticCurveTo(x + w * 0.12, topY, x + w / 2, topY);
      ctx.quadraticCurveTo(x + w * 0.88, topY, x + w, bottomY);
      ctx.quadraticCurveTo(x + w / 2, bottomY + 13, x, bottomY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(120, 70, 20, .4)';
      ctx.lineWidth = 2;
      ctx.stroke();
      // 亮边和斑点
      ctx.strokeStyle = 'rgba(255, 255, 220, .7)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x + 6, bottomY - 3);
      ctx.quadraticCurveTo(x + w * 0.5, bottomY + 8, x + w - 6, bottomY - 3);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 252, 226, .85)';
      const spots = w > 150 ? 4 : 2;
      for (let s = 0; s < spots; s++) {
        const sx = x + w * (0.18 + s * (0.64 / Math.max(1, spots - 1)));
        const sy = topY + 7 + (s % 2) * 4;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.8 + (s % 2) * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (p.type === 'ice') {
      ctx.save();
      ctx.globalAlpha = 0.88;
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, '#d8fdff');
      g.addColorStop(0.45, '#8fe8f7');
      g.addColorStop(1, '#4fb6d8');
      ctx.fillStyle = g;
      roundRect(ctx, x, y, w, h, 9);
      ctx.fill();
      ctx.strokeStyle = 'rgba(220, 255, 255, .9)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      roundRect(ctx, x + 6, y + 3, w * 0.42, 4, 2);
      ctx.fill();
      // 冰刺
      ctx.fillStyle = 'rgba(160, 240, 255, .8)';
      for (let s = 0; s < Math.max(2, Math.floor(w / 44)); s++) {
        const ix = x + 18 + s * 40;
        if (ix > x + w - 10) break;
        ctx.beginPath();
        ctx.moveTo(ix - 5, y + h);
        ctx.lineTo(ix, y + h + 10 + ((s * 7) % 6));
        ctx.lineTo(ix + 5, y + h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    } else if (p.moving) {
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, th.platformTop);
      g.addColorStop(0.35, th.platform);
      g.addColorStop(1, th.groundDark);
      ctx.fillStyle = g;
      roundRect(ctx, x, y, w, h, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(40, 26, 18, .6)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.5)';
      for (let s = 8; s < w - 8; s += 30) {
        ctx.beginPath();
        ctx.arc(x + s, y + h / 2, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      // 方向标识
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      const dir = p.axis === 'x' ? 1 : 0;
      const cx = x + w / 2;
      if (dir) {
        const off = Math.sin(time * 4) * 3;
        ctx.beginPath();
        ctx.moveTo(cx - 10 + off, y + h / 2 - 4);
        ctx.lineTo(cx + off, y + h / 2);
        ctx.lineTo(cx - 10 + off, y + h / 2 + 4);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, th.platformTop);
      g.addColorStop(0.3, th.platform);
      g.addColorStop(1, th.platform);
      ctx.fillStyle = g;
      roundRect(ctx, x, y, w, h, 9);
      ctx.fill();
      ctx.fillStyle = th.platformTop;
      roundRect(ctx, x + 2, y, w - 4, 8, 5);
      ctx.fill();
      ctx.strokeStyle = 'rgba(40, 26, 18, .35)';
      ctx.lineWidth = 2;
      roundRect(ctx, x, y, w, h, 9);
      ctx.stroke();
      if (th.key === 'grass') {
        ctx.fillStyle = 'rgba(255,255,255,.22)';
        for (let s = 10; s < w - 10; s += 26) {
          ctx.beginPath();
          ctx.arc(x + s, y + 17, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (th.key === 'desert') {
        ctx.fillStyle = 'rgba(255, 236, 190, .4)';
        for (let s = 8; s < w - 8; s += 32) {
          ctx.beginPath();
          ctx.ellipse(x + s, y + 18, 12, 3, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = 'rgba(140, 240, 255, .35)';
        for (let s = 12; s < w - 12; s += 38) {
          ctx.beginPath();
          ctx.arc(x + s, y + 18, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
}

const ROCK_COLORS = {
  grass: { light: '#c2c9bd', mid: '#8b9489', dark: '#59635b', accent: '#6abb5c' },
  desert: { light: '#e5c495', mid: '#c2925c', dark: '#82582f', accent: '#8fce6f' },
  cave: { light: '#9380b2', mid: '#5d4b7e', dark: '#352a4d', accent: '#7ef0ff' }
};

function drawRocks(ctx, rt, time) {
  const rocks = rt.level.rocks;
  if (!rocks || !rocks.length) return;
  const colors = ROCK_COLORS[rt.theme.key] || ROCK_COLORS.grass;

  for (let i = 0; i < rocks.length; i++) {
    const r = rocks[i];
    if (r.state === 'reset') continue;
    const x = r.x + r.shakeX;
    const y = r.y;
    const cx = x + r.w / 2;
    const cy = y + r.h / 2;

    // 悬挂铁链
    if (r.state === 'idle' || r.state === 'shake') {
      ctx.strokeStyle = 'rgba(80, 72, 66, .45)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, y - 74);
      ctx.lineTo(cx, y + 4);
      ctx.stroke();
      for (let k = 0; k < 4; k++) {
        ctx.strokeStyle = 'rgba(110, 100, 92, .55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(cx, y - 60 + k * 16, 4, 6, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // 下落残影
    if (r.state === 'fall' && r.vy > 420) {
      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = colors.mid;
      roundRect(ctx, x + 6, y - 26, r.w - 12, r.h - 10, 18);
      ctx.fill();
      ctx.globalAlpha = 0.09;
      roundRect(ctx, x + 8, y - 52, r.w - 16, r.h - 14, 18);
      ctx.fill();
      ctx.restore();
    }

    // 石块本体
    const grad = ctx.createRadialGradient(cx - 12, cy - 14, 4, cx, cy, 40);
    grad.addColorStop(0, colors.light);
    grad.addColorStop(0.6, colors.mid);
    grad.addColorStop(1, colors.dark);
    ctx.fillStyle = grad;
    ctx.strokeStyle = 'rgba(40, 32, 28, .55)';
    ctx.lineWidth = 3.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 10, y + 20);
    ctx.lineTo(x + 17, y + 6);
    ctx.lineTo(x + 33, y + 2);
    ctx.lineTo(x + 49, y + 8);
    ctx.lineTo(x + 57, y + 23);
    ctx.lineTo(x + 53, y + 40);
    ctx.lineTo(x + 43, y + 53);
    ctx.lineTo(x + 27, y + 58);
    ctx.lineTo(x + 12, y + 49);
    ctx.lineTo(x + 4, y + 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 高光
    ctx.fillStyle = 'rgba(255,255,255,.22)';
    ctx.beginPath();
    ctx.moveTo(x + 15, y + 15);
    ctx.lineTo(x + 21, y + 8);
    ctx.lineTo(x + 36, y + 6);
    ctx.lineTo(x + 30, y + 20);
    ctx.lineTo(x + 17, y + 24);
    ctx.closePath();
    ctx.fill();

    // 裂纹
    ctx.strokeStyle = 'rgba(40, 32, 28, .35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 24, y + 30);
    ctx.lineTo(x + 33, y + 38);
    ctx.lineTo(x + 30, y + 48);
    ctx.moveTo(x + 40, y + 20);
    ctx.lineTo(x + 44, y + 30);
    ctx.stroke();

    // 主题装饰
    if (rt.theme.key === 'grass') {
      ctx.fillStyle = 'rgba(96, 186, 84, .85)';
      ctx.beginPath();
      ctx.ellipse(x + 22, y + 51, 9, 5, -0.3, 0, Math.PI * 2);
      ctx.ellipse(x + 44, y + 46, 6, 4, 0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (rt.theme.key === 'desert') {
      ctx.fillStyle = 'rgba(255, 232, 180, .45)';
      ctx.beginPath();
      ctx.ellipse(x + 30, y + 26, 14, 4, -0.25, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(126, 240, 255, .8)';
      ctx.beginPath();
      ctx.moveTo(x + 36, y + 48);
      ctx.lineTo(x + 42, y + 30);
      ctx.lineTo(x + 47, y + 48);
      ctx.closePath();
      ctx.fill();
    }

    // 抖动警告
    if (r.state === 'shake') {
      const blink = 0.6 + Math.sin(time * 18) * 0.4;
      ctx.save();
      ctx.globalAlpha = blink;
      ctx.fillStyle = '#ff5a3c';
      roundRect(ctx, cx - 13, y - 50, 26, 26, 8);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '900 20px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', cx, y - 36);
      ctx.restore();
    }

    // 落地尘环
    if (r.state === 'landed') {
      ctx.save();
      ctx.globalAlpha = 0.25;
      ctx.strokeStyle = colors.light;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, y + r.h - 2, 36, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawSpikes(ctx, level, th) {
  for (let i = 0; i < level.spikes.length; i++) {
    const s = level.spikes[i];
    const baseY = s.y + s.h;
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    roundRect(ctx, s.x - 2, baseY - 6, s.w + 4, 8, 4);
    ctx.fill();
    const step = 22;
    const count = Math.max(1, Math.floor(s.w / step));
    const g = ctx.createLinearGradient(0, s.y, 0, baseY);
    g.addColorStop(0, th.spikeLight);
    g.addColorStop(1, th.spike);
    ctx.fillStyle = g;
    for (let k = 0; k < count; k++) {
      const x = s.x + k * step;
      ctx.beginPath();
      ctx.moveTo(x, baseY);
      ctx.lineTo(x + step / 2, s.y + 2 + (k % 2) * 3);
      ctx.lineTo(x + step, baseY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,.28)';
    for (let k = 0; k < count; k++) {
      const x = s.x + k * step;
      ctx.beginPath();
      ctx.moveTo(x + 5, baseY + 0);
      ctx.lineTo(x + step / 2, s.y + 7);
      ctx.lineTo(x + step / 2 + 1, baseY);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawCoinsAndStars(ctx, level, time) {
  const coinSpr = getCoinSprite();
  for (let i = 0; i < level.coins.length; i++) {
    const c = level.coins[i];
    if (c.taken) continue;
    const bob = Math.sin(time * 3 + c.x * 0.014) * 5;
    const spin = Math.abs(Math.cos(time * 3.1 + c.x * 0.02));
    const sw = 30 * (0.32 + spin * 0.68);
    ctx.drawImage(coinSpr, c.x - sw / 2, c.y - 15 + bob, sw, 30);
  }
  const starSpr = getStarSprite();
  for (let i = 0; i < level.stars.length; i++) {
    const s = level.stars[i];
    if (s.taken) continue;
    const bob = Math.sin(time * 2.4 + i * 1.3) * 6;
    const pulse = 1 + Math.sin(time * 3 + i) * 0.06;
    const size = 62 * pulse;
    ctx.save();
    ctx.globalAlpha = s.cage >= 0 && level.cages[s.cage] && level.cages[s.cage].open < 0.6 ? 0.55 : 1;
    ctx.drawImage(starSpr, s.x - size / 2, s.y - size / 2 + bob, size, size);
    ctx.restore();
  }
}

function drawCages(ctx, level, th, time) {
  for (let i = 0; i < level.cages.length; i++) {
    const c = level.cages[i];
    const open = c.open || 0;
    const lift = open * (c.h + 26);
    const bx = c.x, by = c.y;
    const barCount = 5;
    const barGap = c.w / (barCount + 1);

    // 顶部框
    ctx.fillStyle = '#5c4a78';
    roundRect(ctx, bx - 6, by - 10 - lift, c.w + 12, 16, 7);
    ctx.fill();
    ctx.fillStyle = '#8f7ab3';
    roundRect(ctx, bx - 6, by - 10 - lift, c.w + 12, 6, 3);
    ctx.fill();
    // 竖栏
    for (let k = 1; k <= barCount; k++) {
      const x = bx + barGap * k;
      ctx.strokeStyle = 'rgba(150, 130, 190, .9)';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, by - lift + 2);
      ctx.lineTo(x, by + c.h - 8);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 1.5, by - lift + 6);
      ctx.lineTo(x - 1.5, by + c.h - 12);
      ctx.stroke();
    }
    // 底部框
    ctx.fillStyle = '#5c4a78';
    roundRect(ctx, bx - 6, by + c.h - 10, c.w + 12, 16, 7);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.25)';
    roundRect(ctx, bx - 6, by + c.h - 10, c.w + 12, 5, 3);
    ctx.fill();

    // 顶部链条
    ctx.strokeStyle = 'rgba(200, 190, 220, .5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx + c.w / 2, by - 10 - lift);
    ctx.lineTo(bx + c.w / 2, by - 62 - lift * 0.9);
    ctx.stroke();

    if (open > 0.5) {
      ctx.save();
      ctx.globalAlpha = 0.6;
      ctx.strokeStyle = th.accent;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 8]);
      roundRect(ctx, bx - 10, by - 14, c.w + 20, c.h + 24, 14);
      ctx.stroke();
      ctx.restore();
    } else {
      // 锁
      const lx = bx + c.w / 2, ly = by + c.h / 2;
      ctx.fillStyle = 'rgba(255, 220, 110, .92)';
      roundRect(ctx, lx - 11, ly - 4, 22, 18, 5);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 220, 110, .92)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(lx, ly - 6, 7, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = '#7a5510';
      ctx.beginPath();
      ctx.arc(lx, ly + 3, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

const GATE_PALETTES = {
  grass: { light: '#d5c6a4', mid: '#9a8a6d', dark: '#5d5140', rgbA: '142,242,255', rgbB: '255,224,138', rgbC: '255,158,216' },
  desert: { light: '#eed0a0', mid: '#bd8b55', dark: '#77522d', rgbA: '142,242,255', rgbB: '255,209,102', rgbC: '255,157,122' },
  cave: { light: '#a893c9', mid: '#6b5490', dark: '#382a54', rgbA: '142,242,255', rgbB: '201,166,255', rgbC: '255,158,216' }
};

function drawGates(ctx, level, time) {
  const gates = level.gates;
  if (!gates || !gates.length) return;
  const pal = GATE_PALETTES[level.theme] || GATE_PALETTES.grass;

  for (let i = 0; i < gates.length; i++) {
    const g = gates[i];
    const openK = clamp(g.open || 0, 0, 1);
    const cx = g.x + g.w / 2;

    // 能量光幕
    if (openK < 0.995) {
      const h = 780 * (1 - openK);
      const top = 780 - h;
      ctx.save();
      ctx.globalAlpha = 0.42 * (1 - openK);
      ctx.fillStyle = 'rgba(' + pal.rgbA + ', .9)';
      roundRect(ctx, g.x - 16, top, g.w + 32, h, 26);
      ctx.fill();

      const eg = ctx.createLinearGradient(0, top, 0, 780);
      eg.addColorStop(0, 'rgba(120,230,255, 0.16)');
      eg.addColorStop(0.4, 'rgba(' + pal.rgbB + ', 0.55)');
      eg.addColorStop(0.78, 'rgba(' + pal.rgbC + ', 0.7)');
      eg.addColorStop(1, 'rgba(255,140,190, 0.82)');
      ctx.globalAlpha = 1 - openK;
      ctx.fillStyle = eg;
      roundRect(ctx, g.x, top, g.w, h, 16);
      ctx.fill();

      // 明亮边缘
      ctx.globalAlpha = 0.85 * (1 - openK);
      ctx.strokeStyle = 'rgba(255,255,255,.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(g.x + 1.5, top + 4);
      ctx.lineTo(g.x + 1.5, 778);
      ctx.moveTo(g.x + g.w - 1.5, top + 4);
      ctx.lineTo(g.x + g.w - 1.5, 778);
      ctx.stroke();

      // 向上滚动的光带
      const spanH = Math.max(1, h);
      for (let b = 0; b < 3; b++) {
        const by = top + ((time * 240 + b * 300) % (spanH + 90)) - 60;
        const bg = ctx.createLinearGradient(0, by, 0, by + 40);
        bg.addColorStop(0, 'rgba(255,255,255,0)');
        bg.addColorStop(0.5, 'rgba(255,255,255,.30)');
        bg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = (1 - openK);
        ctx.fillStyle = bg;
        ctx.fillRect(g.x + 2, by, g.w - 4, 40);
      }

      // 流动光丝
      ctx.globalAlpha = 0.55 * (1 - openK);
      ctx.lineCap = 'round';
      for (let k = 0; k < 4; k++) {
        const lx = g.x + 12 + k * ((g.w - 24) / 3);
        const phase = time * 2.4 + k * 1.7;
        ctx.strokeStyle = k % 2 === 0 ? 'rgba(255,255,255,.85)' : 'rgba(' + pal.rgbA + ', .95)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let y = top; y < 780; y += 26) {
          const wx = lx + Math.sin(phase + y * 0.02) * 6;
          if (y === top) ctx.moveTo(wx, y);
          else ctx.lineTo(wx, y);
        }
        ctx.stroke();
      }

      // 光点
      ctx.fillStyle = '#ffffff';
      for (let s = 0; s < 7; s++) {
        const sy = top + ((s * 103 + time * 62) % Math.max(1, h));
        const sx = g.x + 12 + ((s * 29) % Math.max(1, g.w - 24));
        ctx.globalAlpha = (0.25 + 0.55 * Math.abs(Math.sin(time * 3 + s * 1.3))) * (1 - openK);
        ctx.beginPath();
        ctx.moveTo(sx, sy - 4);
        ctx.lineTo(sx + 3, sy);
        ctx.lineTo(sx, sy + 4);
        ctx.lineTo(sx - 3, sy);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    } else {
      ctx.save();
      ctx.globalAlpha = 0.32 + Math.sin(time * 5) * 0.1;
      ctx.fillStyle = '#ffe9a0';
      ctx.beginPath();
      ctx.ellipse(cx, 776, 34, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 两侧能量石柱
    const colW = 24;
    for (let k = 0; k < 2; k++) {
      const px = k === 0 ? g.x - 38 : g.x + g.w + 14;
      // 底座
      ctx.fillStyle = pal.dark;
      roundRect(ctx, px - 8, 726, colW + 16, 54, 8);
      ctx.fill();
      ctx.fillStyle = pal.mid;
      roundRect(ctx, px - 4, 736, colW + 8, 12, 4);
      ctx.fill();
      // 柱身（贯穿画面，表示无法飞越）
      const pg = ctx.createLinearGradient(px, 0, px + colW, 0);
      pg.addColorStop(0, pal.dark);
      pg.addColorStop(0.42, pal.light);
      pg.addColorStop(1, pal.mid);
      ctx.fillStyle = pg;
      roundRect(ctx, px, 0, colW, 736, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(36, 28, 22, .5)';
      ctx.lineWidth = 2;
      roundRect(ctx, px, 0, colW, 736, 10);
      ctx.stroke();
      // 柱身刻纹
      ctx.strokeStyle = 'rgba(40, 32, 26, .26)';
      ctx.lineWidth = 1.6;
      for (let ny = 96; ny < 710; ny += 64) {
        ctx.beginPath();
        ctx.moveTo(px + 3, ny);
        ctx.lineTo(px + colW - 3, ny + 6);
        ctx.stroke();
      }
      // 顶部宝石
      const gemCol = g.latched ? '141,255,164' : (k === 0 ? pal.rgbA : pal.rgbB);
      const gx2 = px + colW / 2;
      const pulse = 0.6 + Math.sin(time * 3.4 + k * 1.8) * 0.2;
      ctx.save();
      ctx.shadowColor = 'rgba(' + gemCol + ', .95)';
      ctx.shadowBlur = 16;
      ctx.fillStyle = 'rgba(' + gemCol + ', .95)';
      ctx.globalAlpha = pulse;
      ctx.beginPath();
      ctx.moveTo(gx2, 38);
      ctx.lineTo(gx2 + 11, 56);
      ctx.lineTo(gx2, 74);
      ctx.lineTo(gx2 - 11, 56);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.beginPath();
      ctx.arc(gx2 - 3, 53, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // 门楣：把两根石柱连成一座门
    const lx = g.x - 42;
    const lw = g.w + 84;
    const lg = ctx.createLinearGradient(lx, 0, lx + lw, 0);
    lg.addColorStop(0, pal.dark);
    lg.addColorStop(0.5, pal.light);
    lg.addColorStop(1, pal.dark);
    ctx.fillStyle = lg;
    roundRect(ctx, lx, 12, lw, 48, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(36, 28, 22, .5)';
    ctx.lineWidth = 2;
    roundRect(ctx, lx, 12, lw, 48, 12);
    ctx.stroke();
    ctx.save();
    const lintelGem = g.latched ? '141,255,164' : '255,224,138';
    ctx.shadowColor = 'rgba(' + lintelGem + ', .95)';
    ctx.shadowBlur = 14;
    ctx.fillStyle = 'rgba(' + lintelGem + ', .95)';
    ctx.beginPath();
    ctx.moveTo(cx, 20);
    ctx.lineTo(cx + 10, 36);
    ctx.lineTo(cx, 52);
    ctx.lineTo(cx - 10, 36);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 门中央的锁
    if (openK < 0.95) {
      ctx.save();
      ctx.globalAlpha = 1 - openK * 0.85;
      ctx.fillStyle = 'rgba(24, 22, 36, .55)';
      ctx.beginPath();
      ctx.arc(cx, 520, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = g.latched ? '#8dffa4' : '#ffe08a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, 520, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = g.latched ? '#8dffa4' : '#ffe08a';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (g.latched) {
        ctx.arc(cx + 5, 512, 8, Math.PI * 0.85, Math.PI * 2.05);
      } else {
        ctx.arc(cx, 511, 9, Math.PI, Math.PI * 2);
      }
      ctx.stroke();
      ctx.fillStyle = g.latched ? '#8dffa4' : '#ffe08a';
      roundRect(ctx, cx - 11, 516, 22, 17, 4);
      ctx.fill();
      ctx.fillStyle = 'rgba(36, 28, 22, .8)';
      ctx.beginPath();
      ctx.arc(cx, 523, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

function drawSwitches(ctx, level, time) {
  for (let i = 0; i < level.switches.length; i++) {
    const s = level.switches[i];
    const down = s.down || 0;
    // 底座
    ctx.fillStyle = 'rgba(44, 32, 26, .6)';
    roundRect(ctx, s.x - 4, s.y + 14, s.w + 8, 20, 8);
    ctx.fill();
    ctx.fillStyle = '#8a6d4c';
    roundRect(ctx, s.x, s.y, s.w, 22, 7);
    ctx.fill();
    ctx.fillStyle = '#5f4931';
    roundRect(ctx, s.x, s.y + 14, s.w, 8, 4);
    ctx.fill();
    // 按钮
    const press = 6 * down;
    ctx.fillStyle = down > 0.4 ? '#7de07a' : '#ffd23f';
    roundRect(ctx, s.x + 8, s.y - 10 + press, s.w - 16, 18, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    roundRect(ctx, s.x + 12, s.y - 7 + press, (s.w - 24) * 0.5, 5, 3);
    ctx.fill();
    // 踩字提示
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    ctx.font = '800 15px "Trebuchet MS", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('踩住', s.x + s.w / 2, s.y + 10);
    // 微光
    if (down > 0.2) {
      ctx.save();
      ctx.globalAlpha = 0.25 + Math.sin(time * 6) * 0.1;
      ctx.strokeStyle = '#9dff9a';
      ctx.lineWidth = 3;
      roundRect(ctx, s.x - 6, s.y - 16, s.w + 12, 40, 12);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawCheckpoints(ctx, level, time) {
  for (let i = 0; i < level.checkpoints.length; i++) {
    const c = level.checkpoints[i];
    const active = c.active;
    ctx.fillStyle = active ? 'rgba(130, 240, 160, .9)' : 'rgba(200, 200, 210, .75)';
    ctx.beginPath();
    ctx.ellipse(c.x, c.y - 3, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = active ? 'rgba(90, 210, 120, .9)' : 'rgba(140, 140, 155, .7)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(c.x - 2, c.y);
    ctx.lineTo(c.x - 2, c.y - 62);
    ctx.stroke();
    ctx.fillStyle = active ? '#6ee08a' : '#c9c9d6';
    ctx.beginPath();
    ctx.moveTo(c.x, c.y - 62);
    ctx.quadraticCurveTo(c.x + 22, c.y - 70, c.x + 30, c.y - 56);
    ctx.quadraticCurveTo(c.x + 16, c.y - 48, c.x, c.y - 50);
    ctx.closePath();
    ctx.fill();
    if (active) {
      ctx.save();
      ctx.globalAlpha = 0.3 + Math.sin(time * 4) * 0.12;
      ctx.fillStyle = '#9dffb0';
      ctx.beginPath();
      ctx.arc(c.x, c.y - 30, 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

function drawFlag(ctx, runtime, th, time) {
  const level = runtime.level;
  const f = level.flag;
  if (!f) return;
  const stars = runtime.starsCount;
  const required = level.requiredStars;
  const unlocked = stars >= required;
  // 底座
  ctx.fillStyle = 'rgba(0,0,0,.2)';
  ctx.beginPath();
  ctx.ellipse(f.x, f.y - 2, 34, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = th.groundDark;
  roundRect(ctx, f.x - 26, f.y - 18, 52, 20, 8);
  ctx.fill();
  // 旗杆
  ctx.fillStyle = '#8b7355';
  roundRect(ctx, f.x - 5, f.y - 226, 10, 210, 5);
  ctx.fill();
  ctx.fillStyle = '#b59a76';
  roundRect(ctx, f.x - 4, f.y - 226, 3, 210, 2);
  ctx.fill();
  ctx.fillStyle = '#ffd93d';
  ctx.beginPath();
  ctx.arc(f.x, f.y - 230, 9, 0, Math.PI * 2);
  ctx.fill();
  // 旗面
  const wave = Math.sin(time * 3) * 7;
  const grad = ctx.createLinearGradient(f.x, f.y - 218, f.x + 120, f.y - 120);
  if (unlocked) {
    grad.addColorStop(0, th.accent);
    grad.addColorStop(1, '#ff6b57');
  } else {
    grad.addColorStop(0, '#b9b3c4');
    grad.addColorStop(1, '#8d8699');
  }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(f.x + 5, f.y - 220);
  ctx.quadraticCurveTo(f.x + 66, f.y - 214 + wave, f.x + 116, f.y - 190 + wave);
  ctx.quadraticCurveTo(f.x + 66, f.y - 168 - wave, f.x + 5, f.y - 150);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60, 40, 20, .35)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // 字
  ctx.fillStyle = unlocked ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.7)';
  ctx.font = '900 20px "Trebuchet MS", "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('终点', f.x + 62, f.y - 188 + wave * 0.5);
  if (!unlocked) {
    const lx = f.x + 62, ly = f.y - 188;
    ctx.fillStyle = 'rgba(60, 40, 30, .75)';
    roundRect(ctx, lx - 22, ly + 18, 44, 16, 5);
    ctx.fill();
    ctx.fillStyle = '#ffe08a';
    ctx.font = '800 13px "Microsoft YaHei", sans-serif';
    ctx.fillText('★ ' + required + ' 解锁', lx, ly + 27);
  }
}

function drawHidden(ctx, level, th, time) {
  for (let i = 0; i < level.hidden.length; i++) {
    const h = level.hidden[i];
    const discovered = h.discovered;
    if (th.key === 'grass') {
      ctx.fillStyle = discovered ? 'rgba(62, 158, 80, .92)' : 'rgba(52, 140, 70, .96)';
      for (let k = 0; k < 5; k++) {
        const bx = h.x + 20 + k * (h.w - 50) / 4;
        const by = h.y + h.h - 26;
        ctx.beginPath();
        ctx.arc(bx, by, 34 - k % 2 * 6, 0, Math.PI * 2);
        ctx.arc(bx + 18, by + 8, 26, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(120, 215, 120, .6)';
      for (let k = 0; k < 6; k++) {
        ctx.beginPath();
        ctx.arc(h.x + 30 + k * 38, h.y + 40 + (k % 3) * 22, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (th.key === 'desert') {
      ctx.fillStyle = 'rgba(210, 160, 96, .95)';
      ctx.beginPath();
      ctx.moveTo(h.x + h.w / 2 - 90, h.y + h.h);
      ctx.lineTo(h.x + h.w / 2, h.y + 8);
      ctx.lineTo(h.x + h.w / 2 + 90, h.y + h.h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(120, 80, 40, .5)';
      roundRect(ctx, h.x + h.w / 2 - 26, h.y + h.h - 62, 52, 62, 8);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 230, 160, .35)';
      ctx.fillRect(h.x + h.w / 2 - 18, h.y + h.h - 52, 36, 5);
    } else {
      ctx.fillStyle = 'rgba(35, 30, 60, .9)';
      for (let k = 0; k < 4; k++) {
        const bx = h.x + 20 + k * (h.w - 50) / 3;
        ctx.beginPath();
        ctx.arc(bx, h.y + h.h - 18, 30, Math.PI, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(110, 240, 255, .55)';
      for (let k = 0; k < 5; k++) {
        const bx = h.x + 30 + k * 42;
        ctx.beginPath();
        ctx.moveTo(bx, h.y + h.h - 12);
        ctx.lineTo(bx + 7, h.y + h.h - 46);
        ctx.lineTo(bx + 14, h.y + h.h - 12);
        ctx.closePath();
        ctx.fill();
      }
    }
    // 彩蛋金便便雕像
    if (h.egg) {
      const ex = h.x + h.w - 54;
      const ey = h.y + h.h;
      ctx.save();
      const glow = ctx.createRadialGradient(ex, ey - 26, 4, ex, ey - 26, 54);
      glow.addColorStop(0, 'rgba(255, 238, 150, .5)');
      glow.addColorStop(1, 'rgba(255, 238, 150, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(ex, ey - 26, 54, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c98a18';
      ctx.beginPath();
      ctx.ellipse(ex, ey - 8, 24, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f0b52e';
      ctx.beginPath();
      ctx.ellipse(ex, ey - 17, 18, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd45c';
      ctx.beginPath();
      ctx.ellipse(ex, ey - 26, 12, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath();
      ctx.arc(ex - 4, ey - 30, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      const tw = 0.5 + Math.sin(time * 5) * 0.5;
      ctx.globalAlpha = tw;
      starPath(ctx, ex + 22, ey - 52, 5, 2, 4);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.restore();
    }
  }
}

function drawParticles(ctx, particles) {
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const a = clamp(p.life / p.maxLife, 0, 1);
    ctx.globalAlpha = p.fade === false ? 1 : a;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (p.grow ? (1.6 - a * 0.6) : 1), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawTexts(ctx, texts) {
  for (let i = 0; i < texts.length; i++) {
    const t = texts[i];
    const a = clamp(t.life / t.maxLife, 0, 1);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = '900 ' + (t.size || 22) + 'px "Trebuchet MS", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(40, 26, 20, .55)';
    ctx.strokeText(t.text, t.x, t.y);
    ctx.fillStyle = t.color || '#fff6d0';
    ctx.fillText(t.text, t.x, t.y);
    ctx.restore();
  }
}

function drawVignette(ctx, themeKey) {
  if (themeKey !== 'cave') return;
  const g = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.35, VIEW_W / 2, VIEW_H / 2, VIEW_W * 0.72);
  g.addColorStop(0, 'rgba(8, 6, 20, 0)');
  g.addColorStop(1, 'rgba(8, 6, 20, .5)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

/** 绘制关卡世界（世界坐标已平移） */
function drawWorld(ctx, runtime) {
  const level = runtime.level;
  const th = runtime.theme;
  const cam = runtime.camera;
  const time = runtime.time;
  const shake = runtime.shake || 0;
  const sx = shake > 0 ? rand(-shake, shake) : 0;
  const sy = shake > 0 ? rand(-shake, shake) : 0;

  ctx.save();
  ctx.translate(-cam.x + sx, -cam.y + sy);

  drawGrounds(ctx, level, th, time);
  drawHidden(ctx, level, th, time);
  drawPlatforms(ctx, level, th, time);
  drawRocks(ctx, runtime, time);
  drawGates(ctx, level, time);
  drawSpikes(ctx, level, th);
  drawCheckpoints(ctx, level, time);
  drawSwitches(ctx, level, time);
  drawCoinsAndStars(ctx, level, time);
  drawCages(ctx, level, th, time);
  drawFlag(ctx, runtime, th, time);
  drawParticles(ctx, runtime.particles);

  for (let i = 0; i < runtime.players.length; i++) {
    const p = runtime.players[i];
    if (p.dead) continue;
    drawCharacter(ctx, p.x + p.w / 2, p.y + p.h, 1, {
      id: p.id,
      facing: p.facing,
      vx: p.vx,
      vy: p.vy,
      grounded: p.grounded,
      thrusting: p.thrusting,
      squash: p.squash,
      blink: p.blink,
      invuln: p.invuln,
      fuel: p.fuel,
      fartT: p.fartT,
      happyT: p.happyT,
      dizzyT: p.dizzyT,
      costume: p.costume,
      time: time,
      showTag: true
    });
  }

  drawTexts(ctx, runtime.texts);
  ctx.restore();
}

/* ---------------- 主菜单演示场景 ---------------- */
function drawMenuScene(ctx, time) {
  const camX = 80 + Math.sin(time * 0.08) * 60;
  drawBackground(ctx, 'grass', camX);

  // 地平线装饰
  const th = THEMES.grass;
  ctx.fillStyle = th.ground;
  ctx.fillRect(0, 782, VIEW_W, 120);
  ctx.fillStyle = th.groundTop;
  roundRect(ctx, -10, 776, VIEW_W + 20, 24, 12);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.16)';
  ctx.fillRect(0, 778, VIEW_W, 4);

  // 漂浮的星星和金币
  const starSpr = getStarSprite();
  const coinSpr = getCoinSprite();
  const floaters = [
    { x: 980, y: 300, kind: 'star' },
    { x: 1380, y: 210, kind: 'coin' },
    { x: 1500, y: 420, kind: 'star' },
    { x: 860, y: 470, kind: 'coin' },
    { x: 1240, y: 560, kind: 'star' }
  ];
  for (let i = 0; i < floaters.length; i++) {
    const f = floaters[i];
    const bob = Math.sin(time * 2 + i) * 8;
    if (f.kind === 'star') {
      ctx.drawImage(starSpr, f.x - 22, f.y - 22 + bob, 44, 44);
    } else {
      ctx.drawImage(coinSpr, f.x - 14, f.y - 14 + bob, 28, 28);
    }
  }

  // 两个角色
  const fartCycle = time % 3.4;
  const p1Thrust = fartCycle < 0.55;
  const p2Thrust = fartCycle > 1.6 && fartCycle < 2.15;

  for (let i = 0; i < 2; i++) {
    const thrust = i === 0 ? p1Thrust : p2Thrust;
    const cx = i === 0 ? 1120 : 1250;
    const bob = Math.sin(time * 2.2 + i * 1.4) * 4;
    const feetY = 782 + bob - (thrust ? 10 : 0);
    drawCharacter(ctx, cx, feetY, 1.55, {
      id: i,
      facing: i === 0 ? 1 : -1,
      vx: 0,
      vy: thrust ? -120 : 0,
      grounded: !thrust,
      thrusting: thrust,
      squash: 0,
      blink: 0,
      invuln: 0,
      costume: i === 0 ? 'straw' : 'bunny',
      time: time + i,
      showTag: false
    });
    // 屁云
    if (thrust) {
      const puffT = (fartCycle % 0.55) / 0.55;
      for (let k = 0; k < 3; k++) {
        const prog = (puffT + k * 0.25) % 1;
        ctx.globalAlpha = (1 - prog) * 0.6;
        ctx.fillStyle = '#d7f7b0';
        ctx.beginPath();
        ctx.arc(cx + 22 + k * 9 + Math.sin(time * 7 + k) * 5, feetY - 22 + prog * 34, 7 + prog * 12, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  // 草地上的小花
  ctx.fillStyle = '#ffd93d';
  for (let i = 0; i < 14; i++) {
    const x = (i * 127 + 40) % VIEW_W;
    const y = 806 + (i % 3) * 18;
    ctx.beginPath();
    ctx.arc(x, y, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i % 2 ? '#ff8fa8' : '#ffd93d';
  }
  ctx.fillStyle = 'rgba(255,255,255,.14)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}
