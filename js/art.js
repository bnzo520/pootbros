'use strict';

/* ============================================================
 *  美术绘制：角色 / 服饰 / 背景 / 图标
 * ============================================================ */

const PLAYER_COLORS = [
  { body: '#ff7a63', dark: '#cf432d', light: '#ffc2ae', belly: '#ffe4d8', cheek: '#ff9180', ui: '#ff6b57' },
  { body: '#63b9ff', dark: '#2a76cc', light: '#b9e4ff', belly: '#e4f5ff', cheek: '#82bff2', ui: '#4aa8ff' }
];

const COSTUMES = [
  { id: 'none', name: '条纹囚服', price: 0 },
  { id: 'straw', name: '田园草帽', price: 30 },
  { id: 'shades', name: '酷酷墨镜', price: 45 },
  { id: 'bunny', name: '脆脆萝卜', price: 60 },
  { id: 'cape', name: '英雄披风', price: 90 },
  { id: 'tophat', name: '绅士礼帽', price: 120 },
  { id: 'guard', name: '狱警大檐帽', price: 150 },
  { id: 'crown', name: '黄金皇冠', price: 160 },
  { id: 'halo', name: '天使光环', price: 220 },
  { id: 'poop', name: '黄金便便', price: 280 }
];

function getCostume(id) {
  for (let i = 0; i < COSTUMES.length; i++) if (COSTUMES[i].id === id) return COSTUMES[i];
  return COSTUMES[0];
}

/* ---------------- 基础图形 ---------------- */
function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function starPath(ctx, x, y, outer, inner, points) {
  const n = points || 5;
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / n) * i - Math.PI / 2;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/* ---------------- 角色绘制 ---------------- */
function drawCostumeBack(ctx, id, t, col) {
  if (id !== 'cape') return;
  ctx.save();
  const sway = Math.sin(t * 3.2) * 3;
  const grad = ctx.createLinearGradient(0, -52, 0, 6);
  grad.addColorStop(0, '#c93a3a');
  grad.addColorStop(1, '#7d1f3d');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-18, -50);
  ctx.quadraticCurveTo(-44 + sway, -34, -36 + sway, 2);
  ctx.quadraticCurveTo(-20, -8, -8, -4);
  ctx.quadraticCurveTo(-2, -28, -8, -50);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.18)';
  ctx.beginPath();
  ctx.moveTo(-14, -46);
  ctx.quadraticCurveTo(-30 + sway, -28, -28 + sway, -2);
  ctx.quadraticCurveTo(-22, -12, -16, -10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCostume(ctx, id, t, col) {
  ctx.save();
  if (id === 'straw') {
    ctx.fillStyle = '#d9ad63';
    ctx.beginPath();
    ctx.ellipse(0, -56, 33, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f0d18d';
    ctx.beginPath();
    ctx.moveTo(-19, -56);
    ctx.quadraticCurveTo(-14, -78, 0, -82);
    ctx.quadraticCurveTo(14, -78, 19, -56);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e2573f';
    ctx.beginPath();
    ctx.ellipse(0, -62, 16, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,20,.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-24, -55);
    ctx.quadraticCurveTo(0, -49, 24, -55);
    ctx.stroke();
  } else if (id === 'shades') {
    ctx.fillStyle = '#241c33';
    roundRect(ctx, -22, -47, 44, 13, 6.5);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    roundRect(ctx, -17, -44, 8, 4, 2);
    ctx.fill();
    roundRect(ctx, 7, -44, 10, 3.4, 1.7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-3, -41);
    ctx.lineTo(3, -41);
    ctx.stroke();
  } else if (id === 'bunny') {
    // 胡萝卜发饰
    ctx.save();
    ctx.translate(-17, -60);
    ctx.rotate(-0.55 + Math.sin(t * 3.2) * 0.06);
    ctx.fillStyle = '#5fc24d';
    for (let l = -1; l <= 1; l++) {
      ctx.save();
      ctx.rotate(l * 0.45);
      ctx.beginPath();
      ctx.ellipse(0, -14, 3.4, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    const cg = ctx.createLinearGradient(-5, 0, 5, 0);
    cg.addColorStop(0, '#ffb35c');
    cg.addColorStop(0.5, '#ff8a2b');
    cg.addColorStop(1, '#e26a12');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.quadraticCurveTo(6.5, 3, 0, 19);
    ctx.quadraticCurveTo(-6.5, 3, 0, -8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(150, 70, 10, .3)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath();
    ctx.moveTo(-2.4, 1);
    ctx.lineTo(-2.8, 6);
    ctx.moveTo(1.6, 4);
    ctx.lineTo(2, 9);
    ctx.stroke();
    ctx.restore();
  } else if (id === 'tophat') {
    ctx.fillStyle = '#2a2235';
    ctx.beginPath();
    ctx.ellipse(0, -58, 27, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-16, -58);
    ctx.lineTo(-18, -86);
    ctx.quadraticCurveTo(0, -90, 18, -86);
    ctx.lineTo(16, -58);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e2573f';
    ctx.fillRect(-17, -70, 34, 6);
    ctx.fillStyle = 'rgba(255,255,255,.16)';
    ctx.fillRect(-12, -84, 5, 22);
  } else if (id === 'guard') {
    // 狱警大檐帽
    ctx.fillStyle = '#20283c';
    ctx.beginPath();
    ctx.ellipse(0, -57, 32, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d3854';
    ctx.beginPath();
    ctx.moveTo(-22, -58);
    ctx.quadraticCurveTo(-22, -86, 0, -91);
    ctx.quadraticCurveTo(22, -86, 22, -58);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(12, 16, 28, .6)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // 金色帽带
    ctx.fillStyle = '#f2c235';
    roundRect(ctx, -22, -67, 44, 5, 2.5);
    ctx.fill();
    // 帽徽
    ctx.fillStyle = '#ffe27a';
    starPath(ctx, 0, -75, 5.4, 2.4, 5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(150, 100, 10, .55)';
    ctx.lineWidth = 1;
    ctx.stroke();
    // 帽顶高光
    ctx.fillStyle = 'rgba(255,255,255,.18)';
    ctx.beginPath();
    ctx.ellipse(-8, -82, 7, 3.4, -0.35, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'crown') {
    ctx.fillStyle = '#ffcf3f';
    ctx.beginPath();
    ctx.moveTo(-21, -57);
    ctx.lineTo(-22, -80);
    ctx.lineTo(-11, -70);
    ctx.lineTo(0, -86);
    ctx.lineTo(11, -70);
    ctx.lineTo(22, -80);
    ctx.lineTo(21, -57);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b57e0b';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.fillStyle = '#ff5d7a';
    ctx.beginPath();
    ctx.arc(0, -64, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5ad7ff';
    ctx.beginPath();
    ctx.arc(-13, -63, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(13, -63, 2.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'halo') {
    const bob = Math.sin(t * 2.4) * 2;
    ctx.save();
    ctx.shadowColor = 'rgba(255, 236, 140, .9)';
    ctx.shadowBlur = 14;
    ctx.strokeStyle = '#ffe66b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, -82 + bob, 16, 5.2, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (id === 'poop') {
    const bob = Math.sin(t * 3.4) * 1.2;
    ctx.save();
    ctx.translate(0, -57 + bob);
    ctx.fillStyle = '#b97b16';
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e6a52b';
    ctx.beginPath();
    ctx.ellipse(0, -8, 18, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffc94d';
    ctx.beginPath();
    ctx.ellipse(0, -16, 12, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff0a8';
    ctx.beginPath();
    ctx.ellipse(-3, -18, 4, 2.5, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a10';
    ctx.beginPath();
    ctx.arc(-8, -8, 1.6, 0, Math.PI * 2);
    ctx.arc(8, -8, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/**
 * @param ctx 画布
 * @param cx 脚底中心 x
 * @param feetY 脚底 y
 * @param scale 缩放
 * @param st 状态 {id,facing,vy,grounded,thrusting,squash,blink,invuln,costume,time,showTag}
 */
function drawCharacter(ctx, cx, feetY, scale, st) {
  const id = st.id || 0;
  const col = PLAYER_COLORS[id];
  const t = st.time || 0;
  const facing = st.facing || 1;
  ctx.save();
  ctx.translate(cx, feetY);
  ctx.scale(scale, scale);

  // 影子
  if (st.grounded) {
    ctx.save();
    ctx.globalAlpha *= 0.22;
    ctx.fillStyle = '#20160f';
    ctx.beginPath();
    ctx.ellipse(0, -2, 25, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const walkAmpPre = st.grounded ? Math.min(1, Math.abs(st.vx || 0) / 140) : 0;
  const stretch = clamp((st.vy || 0) / 2600, -0.14, 0.2);
  const sq = st.squash || 0;
  const idle = st.grounded ? Math.sin(t * 5 + id * 1.7) * 1.4 : 0;
  const breathe = st.grounded && walkAmpPre < 0.12 ? Math.sin(t * 3.1 + id) * 0.022 : 0;
  const fartPulse = st.thrusting && (st.fartT || 0) > 0 ? Math.sin((1 - st.fartT / 0.17) * Math.PI) : 0;
  ctx.translate(0, idle);
  if (fartPulse > 0) ctx.rotate(-facing * 0.05 * fartPulse);
  ctx.scale(
    1 + sq * 0.22 - stretch * 0.45 - breathe,
    1 - sq * 0.24 + stretch * 0.45 + breathe + fartPulse * 0.05
  );

  if (st.invuln > 0) ctx.globalAlpha *= 0.72 + Math.sin(t * 26) * 0.12;

  // 高速移动的速度线
  const speedAbs = Math.abs(st.vx || 0);
  if ((st.grounded && speedAbs > 300) || (!st.grounded && Math.abs(st.vy || 0) > 900)) {
    ctx.save();
    ctx.globalAlpha *= 0.3;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      const ly = -16 - k * 14 + Math.sin(t * 30 + k) * 2;
      const lx = -facing * (26 + k * 6);
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx - facing * (10 + k * 4), ly);
      ctx.stroke();
    }
    ctx.restore();
  }

  const happy = (st.happyT || 0) > 0;
  const dizzy = (st.dizzyT || 0) > 0;
  const fastFall = !st.grounded && (st.vy || 0) > 620;

  // 脚：地面迈步 / 空中乱蹬
  const walkAmp = walkAmpPre;
  const walk = Math.sin(t * 11 + id) * 6 * walkAmp;
  const kick = Math.sin(t * 15 + id * 2);
  if (st.grounded && walkAmp > 0.05) {
    ctx.rotate(facing * 0.05 * walkAmp + Math.sin(t * 11 + id) * 0.035 * walkAmp);
  } else if (st.grounded) {
    ctx.rotate(Math.sin(t * 1.6 + id) * 0.015);
  }
  let footLX = -11 + walk, footRX = 11 - walk;
  let footLY = -4, footRY = -4;
  if (st.grounded) {
    const stride = Math.sin(t * 11 + id);
    footLY = -4 - Math.max(0, stride) * 3.4 * walkAmp;
    footRY = -4 - Math.max(0, -stride) * 3.4 * walkAmp;
  } else {
    const tuck = st.thrusting ? -5 : -1;
    footLX = -13 + kick * 3;
    footRX = 13 + kick * 3;
    footLY = -4 + tuck - kick * 2.6;
    footRY = -4 + tuck + kick * 2.6;
  }
  ctx.fillStyle = col.dark;
  ctx.beginPath();
  ctx.ellipse(footLX, footLY, 10, 6, st.grounded ? -0.1 : kick * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(footRX, footRY, 10, 6, st.grounded ? 0.1 : -kick * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  ctx.beginPath();
  ctx.ellipse(footLX - 1, footLY - 2, 5, 2.2, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // 兔耳：随奔跑、下落和放屁摆动（1P 短圆耳 / 2P 细长耳，轮廓区分）
  const earSway = Math.sin(t * 3.4 + id * 1.9) * 0.06;
  const earLean = clamp((st.vy || 0) / 2600, -0.18, 0.22) - facing * 0.12 * walkAmp - (st.thrusting ? facing * 0.12 : 0);
  const earRy = id === 0 ? 19 : 25;
  const earRx = id === 0 ? 9.6 : 7.6;
  const earTilt = id === 0 ? 0.3 : 0.15;
  for (let e = -1; e <= 1; e += 2) {
    ctx.save();
    ctx.translate(e * 11, -52);
    ctx.rotate(e * earTilt + earLean + earSway * e);
    const earGrad = ctx.createLinearGradient(0, -44, 0, 0);
    earGrad.addColorStop(0, col.body);
    earGrad.addColorStop(1, col.dark);
    ctx.fillStyle = earGrad;
    ctx.strokeStyle = 'rgba(60, 30, 20, .45)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, -21, earRx, earRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 200, 205, .9)';
    ctx.beginPath();
    ctx.ellipse(0, -20, earRx * 0.48, earRy * 0.68, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // 2P 的单边金色小耳环（原创记号）
  if (id === 1) {
    ctx.strokeStyle = '#ffcf5c';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(22, -50, 4.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 236, 170, .9)';
    ctx.beginPath();
    ctx.arc(24, -46, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 棉尾
  ctx.fillStyle = col.belly;
  ctx.strokeStyle = 'rgba(60, 30, 20, .35)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(-facing * 23, -14, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 披风
  drawCostumeBack(ctx, st.costume, t, col);

  // 手臂：地面摆动 / 空中张开 / 放屁时高举 / 开心欢呼 / 眩晕下垂
  let hlx = -30, hly = -11, hrx = 30, hry = -11;
  let clx = -32, cly = -24, crx = 32, cry = -24;
  if (happy && !st.thrusting) {
    const cheer = Math.sin(t * 12 + id) * 4;
    hlx = -38 - cheer * 0.4; hly = -62 - cheer;
    hrx = 38 + cheer * 0.4; hry = -62 + cheer;
    clx = -39; cly = -50; crx = 39; cry = -50;
  } else if (dizzy) {
    const wob = Math.sin(t * 4.4 + id) * 3;
    hlx = -34; hly = -15 + wob;
    hrx = 34; hry = -15 - wob;
    clx = -32; cly = -24;
    crx = 32; cry = -24;
  } else if (st.thrusting) {
    const flap = Math.sin(t * 18 + id) * 4;
    hlx = -37 - flap * 0.5; hly = -55 + flap;
    hrx = 37 + flap * 0.5; hry = -55 - flap;
    clx = -37; cly = -45; crx = 37; cry = -45;
  } else if (!st.grounded) {
    const panic = fastFall;
    const flap = Math.sin(t * (panic ? 22 : 9) + id) * (panic ? 7 : 2.4);
    hlx = -36 - (panic ? 3 : 0); hly = -31 + flap;
    hrx = 36 + (panic ? 3 : 0); hry = -31 - flap;
    clx = -36 - (panic ? 2 : 0); cly = -30 - (panic ? 6 : 0);
    crx = 36 + (panic ? 2 : 0); cry = -30 - (panic ? 6 : 0);
  } else {
    hly = -11 + walkAmp * 8;
    hry = -11 - walkAmp * 8;
    cly = -24 + walkAmp * 5;
    cry = -24 - walkAmp * 5;
  }
  ctx.strokeStyle = col.dark;
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-23, -33);
  ctx.quadraticCurveTo(clx, cly, hlx, hly);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(23, -33);
  ctx.quadraticCurveTo(crx, cry, hrx, hry);
  ctx.stroke();
  ctx.fillStyle = col.light;
  ctx.beginPath();
  ctx.arc(hlx, hly, 4.6, 0, Math.PI * 2);
  ctx.arc(hrx, hry, 4.6, 0, Math.PI * 2);
  ctx.fill();

  // 身体
  const grad = ctx.createRadialGradient(-9, -46, 3, 0, -26, 42);
  grad.addColorStop(0, col.light);
  grad.addColorStop(0.55, col.body);
  grad.addColorStop(1, col.dark);
  ctx.fillStyle = grad;
  ctx.strokeStyle = 'rgba(60, 30, 20, .45)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, -30, 27, 31, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 肚皮
  ctx.fillStyle = col.belly;
  ctx.beginPath();
  ctx.ellipse(0, -19, 16, 17.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.65)';
  ctx.beginPath();
  ctx.ellipse(-5, -34, 6.5, 10, -0.5, 0, Math.PI * 2);
  ctx.fill();

  // 囚服：奶白底 + 角色主色条纹（1P 橙红 / 2P 天蓝，原创配色）
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, -30, 27, 31, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#f7f5ec';
  ctx.fillRect(-30, -21, 60, 24);
  ctx.fillStyle = col.body;
  for (let sy = -12.5; sy < 2; sy += 8) {
    ctx.fillRect(-30, sy, 60, 3.2);
  }
  // 领巾（保留角色主色）
  ctx.fillStyle = col.body;
  roundRect(ctx, -27, -21.5, 54, 5, 2.5);
  ctx.fill();
  ctx.fillStyle = col.dark;
  roundRect(ctx, -27, -17.6, 54, 1.6, 0.8);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.07)';
  ctx.fillRect(-26, -2.5, 52, 3);
  ctx.restore();
  // 补回身体描边
  ctx.strokeStyle = 'rgba(60, 30, 20, .45)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, -30, 27, 31, 0, 0, Math.PI * 2);
  ctx.stroke();

  // 兔子的口鼻与胡须
  ctx.fillStyle = 'rgba(255, 248, 242, .5)';
  ctx.beginPath();
  ctx.ellipse(0, -30, 14.5, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff8fa8';
  ctx.beginPath();
  ctx.moveTo(-3.4, -33.6);
  ctx.quadraticCurveTo(0, -31.2, 3.4, -33.6);
  ctx.quadraticCurveTo(0, -35.4, -3.4, -33.6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(90, 48, 34, .35)';
  ctx.lineWidth = 1.3;
  for (let k = -1; k <= 1; k++) {
    const wy = -32 + k * 2.6;
    ctx.beginPath();
    ctx.moveTo(-16, wy);
    ctx.lineTo(-25, wy - 2.5);
    ctx.moveTo(16, wy);
    ctx.lineTo(25, wy - 2.5);
    ctx.stroke();
  }

  // 眼睛
  const idleGaze = st.grounded && walkAmp < 0.12 ? Math.sin(t * 0.8 + id * 2.1) * 1.8 : 0;
  const lookX = facing * 2.4 + idleGaze;
  const lookY = clamp((st.vy || 0) / 900, -2, 2);
  const blink = st.blink > 0;
  if (blink) {
    ctx.strokeStyle = '#3a2230';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-15, -44);
    ctx.lineTo(-5, -44);
    ctx.moveTo(5, -44);
    ctx.lineTo(15, -44);
    ctx.stroke();
  } else if (happy) {
    // 开心：弯弯的笑眼 + 喜悦泪花
    ctx.strokeStyle = '#3a2230';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-10, -42, 6.6, Math.PI * 1.06, Math.PI * 1.94);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(10, -42, 6.6, Math.PI * 1.06, Math.PI * 1.94);
    ctx.stroke();
    ctx.fillStyle = 'rgba(160, 235, 255, .9)';
    ctx.beginPath();
    ctx.arc(facing * 20, -44, 1.8 + Math.sin(t * 12) * 0.5, 0, Math.PI * 2);
    ctx.arc(-facing * 20, -44, 1.8 + Math.cos(t * 12) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (dizzy) {
    // 眩晕：× ×
    ctx.strokeStyle = '#3a2230';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let e = -1; e <= 1; e += 2) {
      const ex = e * 10;
      ctx.beginPath();
      ctx.moveTo(ex - 5, -50);
      ctx.lineTo(ex + 5, -40);
      ctx.moveTo(ex + 5, -50);
      ctx.lineTo(ex - 5, -40);
      ctx.stroke();
    }
  } else if (st.thrusting) {
    // 用力放屁：眯成月牙
    ctx.strokeStyle = '#3a2230';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-10, -43, 6.4, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(10, -43, 6.4, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  } else if (fastFall) {
    // 下坠：瞪大眼
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.ellipse(-10, -45, 8.2, 9.4, 0, 0, Math.PI * 2);
    ctx.ellipse(10, -45, 8.2, 9.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d2033';
    ctx.beginPath();
    ctx.ellipse(-10 + lookX, -44 + lookY, 3, 3.8, 0, 0, Math.PI * 2);
    ctx.ellipse(10 + lookX, -44 + lookY, 3, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    ctx.beginPath();
    ctx.arc(-11.5 + lookX, -46 + lookY, 1.2, 0, Math.PI * 2);
    ctx.arc(8.5 + lookX, -46 + lookY, 1.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.ellipse(-10, -45, 7.2, 8.4, 0, 0, Math.PI * 2);
    ctx.ellipse(10, -45, 7.2, 8.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d2033';
    ctx.beginPath();
    ctx.ellipse(-10 + lookX, -45 + lookY, 3.4, 4.4, 0, 0, Math.PI * 2);
    ctx.ellipse(10 + lookX, -45 + lookY, 3.4, 4.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    ctx.beginPath();
    ctx.arc(-11.5 + lookX, -47 + lookY, 1.2, 0, Math.PI * 2);
    ctx.arc(8.5 + lookX, -47 + lookY, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 眉毛
  ctx.strokeStyle = '#3a2230';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  if (happy) {
    ctx.beginPath();
    ctx.moveTo(-17, -57);
    ctx.quadraticCurveTo(-10, -61, -5, -57.5);
    ctx.moveTo(17, -57);
    ctx.quadraticCurveTo(10, -61, 5, -57.5);
    ctx.stroke();
  } else if (st.thrusting) {
    ctx.beginPath();
    ctx.moveTo(-17, -56);
    ctx.lineTo(-6, -52.5);
    ctx.moveTo(17, -56);
    ctx.lineTo(6, -52.5);
    ctx.stroke();
  } else if (fastFall) {
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-17, -55.5);
    ctx.lineTo(-7, -58);
    ctx.moveTo(17, -55.5);
    ctx.lineTo(7, -58);
    ctx.stroke();
    ctx.lineWidth = 2.5;
  } else {
    ctx.globalAlpha *= 0.75;
    ctx.beginPath();
    ctx.moveTo(-16, -56.5);
    ctx.lineTo(-6, -57.5);
    ctx.moveTo(16, -56.5);
    ctx.lineTo(6, -57.5);
    ctx.stroke();
    ctx.globalAlpha /= 0.75;
  }

  // 放屁时鼓起的腮帮
  if (st.thrusting) {
    const puff = 1 + Math.sin(t * 20) * 0.14;
    ctx.fillStyle = 'rgba(255, 150, 140, .38)';
    ctx.beginPath();
    ctx.ellipse(-19, -30, 6.5 * puff, 5.6 * puff, 0, 0, Math.PI * 2);
    ctx.ellipse(19, -30, 6.5 * puff, 5.6 * puff, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 腮红
  ctx.fillStyle = 'rgba(255, 130, 120, .45)';
  ctx.beginPath();
  ctx.ellipse(-17, -34, 5, 3.4, 0, 0, Math.PI * 2);
  ctx.ellipse(17, -34, 5, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // 原创面部记号：1P 小雀斑 / 2P 创可贴
  if (id === 0) {
    ctx.fillStyle = 'rgba(150, 72, 52, .55)';
    const freckles = [[-21, -30], [-17.5, -27.6], [-22, -26.2], [21, -30], [17.5, -27.6], [22, -26.2]];
    for (let f = 0; f < freckles.length; f++) {
      ctx.beginPath();
      ctx.arc(freckles[f][0], freckles[f][1], 1.05, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.save();
    ctx.translate(19, -32.5);
    ctx.rotate(0.42);
    ctx.fillStyle = '#ffd9a3';
    ctx.strokeStyle = 'rgba(140, 95, 50, .55)';
    ctx.lineWidth = 1;
    roundRect(ctx, -6, -2.2, 12, 4.4, 2.2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(150, 105, 60, .5)';
    for (let b = -1; b <= 1; b += 2) {
      ctx.beginPath();
      ctx.arc(b * 2.4, 0, 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 嘴巴
  ctx.strokeStyle = '#3a2230';
  ctx.fillStyle = '#5c2b38';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  if (happy) {
    // 开心大笑
    ctx.beginPath();
    ctx.moveTo(-8.5, -31);
    ctx.quadraticCurveTo(0, -19.5, 8.5, -31);
    ctx.quadraticCurveTo(0, -27.5, -8.5, -31);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.ellipse(0, -30.2, 5.4, 1.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff8fa8';
    ctx.beginPath();
    ctx.ellipse(0, -25.8, 3.6, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (dizzy) {
    // 眩晕波浪嘴
    ctx.beginPath();
    ctx.moveTo(-7, -27);
    ctx.quadraticCurveTo(-3.5, -23.5, 0, -27);
    ctx.quadraticCurveTo(3.5, -30.5, 7, -27);
    ctx.stroke();
  } else if (st.thrusting) {
    const open = 1 + Math.sin(t * 20) * 0.12;
    ctx.beginPath();
    ctx.ellipse(0, -27, 4.8 * open, 5.8 * open, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff8fa8';
    ctx.beginPath();
    ctx.ellipse(0, -24.2, 2.8, 2.1, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (fastFall) {
    ctx.beginPath();
    ctx.ellipse(0, -26, 5.2, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff9db2';
    ctx.beginPath();
    ctx.ellipse(0, -22.5, 2.8, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (walkAmp > 0.55) {
    // 跑起来：张嘴大笑
    ctx.beginPath();
    ctx.arc(0, -31, 7, 0.08 * Math.PI, 0.92 * Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ff8fa8';
    ctx.beginPath();
    ctx.ellipse(0, -27.6, 3.4, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(0, -31, 6.5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  // 兔牙（闭嘴或微笑时露出）
  if (!happy && !dizzy && !st.thrusting && !fastFall && walkAmp < 0.55) {
    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = 'rgba(90, 48, 34, .35)';
    ctx.lineWidth = 1;
    roundRect(ctx, -4.7, -25.6, 4.3, 5.4, 1.6);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, 0.4, -25.6, 4.3, 5.4, 1.6);
    ctx.fill();
    ctx.stroke();
  }

  // 汗水：奔跑或低能量飞行时冒汗
  const sweating = walkAmp > 0.8 || fastFall || (st.thrusting && st.fuel !== undefined && st.fuel < 32);
  if (sweating) {
    const drip = (Math.sin(t * 9) * 0.5 + 0.5);
    ctx.fillStyle = 'rgba(150, 225, 255, .95)';
    ctx.beginPath();
    ctx.ellipse(facing * 25, -64 - drip * 3, 3.1, 4.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(facing * 25 - 3, -67 - drip * 3);
    ctx.lineTo(facing * 25 + 3, -67 - drip * 3);
    ctx.lineTo(facing * 25, -75 - drip * 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    ctx.beginPath();
    ctx.arc(facing * 25 - 0.8, -65.5 - drip * 3, 1, 0, Math.PI * 2);
    ctx.fill();
  }

  // 服饰
  drawCostume(ctx, st.costume, t, col);

  // 头顶转圈小星星（复活眩晕）
  if (dizzy) {
    ctx.save();
    for (let k = 0; k < 3; k++) {
      const a = t * 4.2 + k * (Math.PI * 2 / 3);
      const sx = Math.cos(a) * 20;
      const sy = -79 + Math.sin(a) * 5;
      ctx.globalAlpha = 0.55 + 0.35 * Math.sin(a);
      ctx.fillStyle = '#ffe57a';
      ctx.beginPath();
      ctx.moveTo(sx, sy - 4.5);
      ctx.lineTo(sx + 2.6, sy);
      ctx.lineTo(sx, sy + 4.5);
      ctx.lineTo(sx - 2.6, sy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // 开心时冒出的小星星
  if (happy) {
    const tw = 0.5 + Math.sin(t * 10) * 0.5;
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#fff3a6';
    for (let k = 0; k < 2; k++) {
      const sx = (k === 0 ? -1 : 1) * (26 + k * 5);
      const sy = -74 - tw * 4 - k * 6;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 5);
      ctx.lineTo(sx + 2.4, sy);
      ctx.lineTo(sx, sy + 5);
      ctx.lineTo(sx - 2.4, sy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // 玩家标签
  if (st.showTag) {
    ctx.fillStyle = col.ui;
    ctx.strokeStyle = 'rgba(40, 24, 18, .65)';
    ctx.lineWidth = 2;
    roundRect(ctx, -18, -124, 36, 18, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = '800 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText((id === 0 ? '1P' : '2P'), 0, -115);
  }

  ctx.restore();
}

function drawCharacterPreview(canvas, costumeId, playerId) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = 110, h = 118;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(255,255,255,.25)';
  ctx.beginPath();
  ctx.ellipse(w / 2, h - 14, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  drawCharacter(ctx, w / 2, h - 14, 1.0, {
    id: playerId,
    facing: 1,
    vy: 0,
    vx: 0,
    grounded: true,
    thrusting: false,
    squash: 0,
    blink: 0,
    invuln: 0,
    costume: costumeId,
    time: 0.8,
    showTag: false
  });
}

/* ---------------- 背景 ---------------- */
const bgCache = {};

function buildBackdrop(themeKey) {
  const th = THEMES[themeKey] || THEMES.grass;
  const far = makeCanvas(VIEW_W, VIEW_H);
  const near = makeCanvas(VIEW_W, VIEW_H);
  const f = far.getContext('2d');
  const n = near.getContext('2d');
  const rng = mulberry32(themeKey === 'grass' ? 1234 : themeKey === 'desert' ? 9876 : 5150);

  const sky = f.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, th.skyTop);
  sky.addColorStop(1, th.skyBottom);
  f.fillStyle = sky;
  f.fillRect(0, 0, VIEW_W, VIEW_H);

  if (themeKey === 'grass') {
    // 太阳
    const sunGrad = f.createRadialGradient(1290, 148, 10, 1290, 148, 110);
    sunGrad.addColorStop(0, 'rgba(255, 246, 186, .95)');
    sunGrad.addColorStop(0.35, 'rgba(255, 230, 120, .55)');
    sunGrad.addColorStop(1, 'rgba(255, 230, 120, 0)');
    f.fillStyle = sunGrad;
    f.beginPath();
    f.arc(1290, 148, 110, 0, Math.PI * 2);
    f.fill();
    f.fillStyle = '#fff4b8';
    f.beginPath();
    f.arc(1290, 148, 54, 0, Math.PI * 2);
    f.fill();
    // 云
    for (let i = 0; i < 6; i++) {
      const cx = rng() * VIEW_W;
      const cy = 70 + rng() * 220;
      const s = 0.7 + rng() * 0.7;
      f.globalAlpha = 0.9;
      f.fillStyle = '#ffffff';
      f.beginPath();
      f.ellipse(cx, cy, 72 * s, 30 * s, 0, 0, Math.PI * 2);
      f.ellipse(cx - 44 * s, cy + 8 * s, 40 * s, 22 * s, 0, 0, Math.PI * 2);
      f.ellipse(cx + 46 * s, cy + 10 * s, 44 * s, 24 * s, 0, 0, Math.PI * 2);
      f.fill();
      f.globalAlpha = 1;
    }
    // 远山
    f.fillStyle = th.hillFar;
    for (let i = -1; i < 7; i++) {
      f.beginPath();
      f.arc(i * 290 + 120, 800, 250, Math.PI, 0);
      f.fill();
    }
    f.fillStyle = th.hillMid;
    for (let i = -1; i < 7; i++) {
      f.beginPath();
      f.arc(i * 260 + 260, 870, 255, Math.PI, 0);
      f.fill();
    }
    // 远的树
    f.fillStyle = 'rgba(52, 130, 66, .55)';
    for (let i = 0; i < 14; i++) {
      const x = rng() * VIEW_W;
      const y = 700 + rng() * 80;
      f.beginPath();
      f.arc(x, y, 28 + rng() * 18, 0, Math.PI * 2);
      f.fill();
    }

    // 近景灌木
    for (let i = 0; i < 16; i++) {
      const x = rng() * VIEW_W;
      const y = 850 + rng() * 50;
      const s = 0.7 + rng() * 0.8;
      n.fillStyle = 'rgba(48, 138, 64, .9)';
      n.beginPath();
      n.arc(x - 26 * s, y, 26 * s, 0, Math.PI * 2);
      n.arc(x + 24 * s, y, 24 * s, 0, Math.PI * 2);
      n.arc(x, y - 20 * s, 30 * s, 0, Math.PI * 2);
      n.fill();
      n.fillStyle = 'rgba(120, 210, 110, .75)';
      n.beginPath();
      n.arc(x - 8 * s, y - 26 * s, 10 * s, 0, Math.PI * 2);
      n.fill();
    }
    // 小花
    for (let i = 0; i < 22; i++) {
      const x = rng() * VIEW_W;
      const y = 780 + rng() * 100;
      n.fillStyle = ['#ffd93d', '#ff8fa8', '#fff', '#ffb347'][i % 4];
      n.beginPath();
      n.arc(x, y, 3.4, 0, Math.PI * 2);
      n.fill();
      n.fillStyle = 'rgba(70, 140, 60, .8)';
      n.fillRect(x - 1, y, 2, 8);
    }
  } else if (themeKey === 'desert') {
    // 太阳
    const sunGrad = f.createRadialGradient(1210, 150, 12, 1210, 150, 150);
    sunGrad.addColorStop(0, 'rgba(255, 253, 220, 1)');
    sunGrad.addColorStop(0.3, 'rgba(255, 225, 140, .8)');
    sunGrad.addColorStop(1, 'rgba(255, 210, 120, 0)');
    f.fillStyle = sunGrad;
    f.beginPath();
    f.arc(1210, 150, 150, 0, Math.PI * 2);
    f.fill();
    f.fillStyle = '#fff6cc';
    f.beginPath();
    f.arc(1210, 150, 62, 0, Math.PI * 2);
    f.fill();
    // 云
    for (let i = 0; i < 4; i++) {
      const cx = rng() * VIEW_W;
      const cy = 90 + rng() * 160;
      f.globalAlpha = 0.5;
      f.fillStyle = '#fff6e6';
      f.beginPath();
      f.ellipse(cx, cy, 90, 26, 0, 0, Math.PI * 2);
      f.fill();
      f.globalAlpha = 1;
    }
    // 金字塔
    function pyramid(px, baseY, w, h, color) {
      f.fillStyle = color;
      f.beginPath();
      f.moveTo(px, baseY);
      f.lineTo(px + w / 2, baseY - h);
      f.lineTo(px + w, baseY);
      f.closePath();
      f.fill();
      f.fillStyle = 'rgba(255, 240, 200, .18)';
      f.beginPath();
      f.moveTo(px + w / 2, baseY - h);
      f.lineTo(px + w, baseY);
      f.lineTo(px + w * 0.62, baseY);
      f.closePath();
      f.fill();
    }
    pyramid(80, 780, 520, 360, '#d9a35e');
    pyramid(470, 790, 360, 240, '#e3b372');
    pyramid(1120, 780, 300, 200, '#dca966');
    // 远沙丘
    f.fillStyle = th.hillFar;
    for (let i = -1; i < 6; i++) {
      f.beginPath();
      f.ellipse(i * 340 + 180, 830, 320, 120, 0, 0, Math.PI * 2);
      f.fill();
    }
    f.fillStyle = th.hillMid;
    for (let i = -1; i < 6; i++) {
      f.beginPath();
      f.ellipse(i * 300 + 320, 890, 300, 120, 0, 0, Math.PI * 2);
      f.fill();
    }
    // 近景沙丘和仙人掌
    n.fillStyle = 'rgba(214, 160, 96, .95)';
    n.beginPath();
    n.ellipse(160, 930, 340, 120, 0, 0, Math.PI * 2);
    n.ellipse(1250, 950, 400, 140, 0, 0, Math.PI * 2);
    n.fill();
    for (let i = 0; i < 5; i++) {
      const x = rng() * VIEW_W;
      const y = 820 + rng() * 60;
      const h = 55 + rng() * 35;
      n.fillStyle = 'rgba(74, 140, 72, .9)';
      roundRect(n, x - 8, y - h, 16, h, 8);
      n.fill();
      roundRect(n, x - 28, y - h + 18, 14, 26, 7);
      n.fill();
      roundRect(n, x + 14, y - h + 8, 14, 24, 7);
      n.fill();
    }
    // 小石头
    for (let i = 0; i < 12; i++) {
      n.fillStyle = 'rgba(170, 118, 68, .8)';
      n.beginPath();
      n.ellipse(rng() * VIEW_W, 820 + rng() * 70, 8 + rng() * 10, 5 + rng() * 5, 0, 0, Math.PI * 2);
      n.fill();
    }
  } else {
    // 洞穴：暗色 + 水晶
    const glow = f.createRadialGradient(400, 700, 30, 400, 700, 420);
    glow.addColorStop(0, 'rgba(120, 240, 255, .16)');
    glow.addColorStop(1, 'rgba(120, 240, 255, 0)');
    f.fillStyle = glow;
    f.fillRect(0, 0, VIEW_W, VIEW_H);
    const glow2 = f.createRadialGradient(1250, 520, 20, 1250, 520, 380);
    glow2.addColorStop(0, 'rgba(190, 120, 255, .18)');
    glow2.addColorStop(1, 'rgba(190, 120, 255, 0)');
    f.fillStyle = glow2;
    f.fillRect(0, 0, VIEW_W, VIEW_H);
    // 钟乳石
    f.fillStyle = '#1c2142';
    for (let i = 0; i < 16; i++) {
      const x = i * 110 + rng() * 40;
      const len = 60 + rng() * 150;
      f.beginPath();
      f.moveTo(x - 32, 0);
      f.lineTo(x, len);
      f.lineTo(x + 32, 0);
      f.closePath();
      f.fill();
    }
    // 背景石笋
    f.fillStyle = th.hillFar;
    for (let i = 0; i < 8; i++) {
      const x = i * 230 + rng() * 80;
      const h = 180 + rng() * 260;
      f.beginPath();
      f.moveTo(x - 80, 900);
      f.lineTo(x, 900 - h);
      f.lineTo(x + 80, 900);
      f.closePath();
      f.fill();
    }
    f.fillStyle = th.hillMid;
    for (let i = 0; i < 7; i++) {
      const x = i * 270 + rng() * 90;
      const h = 100 + rng() * 200;
      f.beginPath();
      f.moveTo(x - 110, 900);
      f.lineTo(x, 900 - h);
      f.lineTo(x + 110, 900);
      f.closePath();
      f.fill();
    }
    // 水晶
    function crystal(x, y, size, color) {
      f.fillStyle = color;
      f.globalAlpha = 0.75;
      f.beginPath();
      f.moveTo(x, y - size);
      f.lineTo(x + size * 0.34, y - size * 0.35);
      f.lineTo(x + size * 0.22, y);
      f.lineTo(x - size * 0.24, y);
      f.lineTo(x - size * 0.36, y - size * 0.4);
      f.closePath();
      f.fill();
      f.globalAlpha = 1;
      f.fillStyle = 'rgba(255,255,255,.35)';
      f.beginPath();
      f.moveTo(x - size * 0.04, y - size * 0.9);
      f.lineTo(x + size * 0.12, y - size * 0.3);
      f.lineTo(x - size * 0.02, y - size * 0.3);
      f.closePath();
      f.fill();
    }
    for (let i = 0; i < 9; i++) {
      crystal(80 + rng() * 1450, 850 + rng() * 40, 30 + rng() * 55, i % 2 ? '#4dc6e8' : '#9a6ae0');
    }
    // 近景岩石
    for (let i = 0; i < 10; i++) {
      const x = rng() * VIEW_W;
      const y = 880 + rng() * 30;
      n.fillStyle = 'rgba(35, 30, 56, .95)';
      n.beginPath();
      n.ellipse(x, y, 60 + rng() * 50, 36 + rng() * 30, 0, 0, Math.PI * 2);
      n.fill();
    }
    for (let i = 0; i < 8; i++) {
      const x = rng() * VIEW_W;
      const y = 860 + rng() * 40;
      const s = 16 + rng() * 24;
      n.fillStyle = '#5ff0ff';
      n.globalAlpha = 0.7;
      n.beginPath();
      n.moveTo(x, y - s);
      n.lineTo(x + s * 0.4, y);
      n.lineTo(x - s * 0.4, y);
      n.closePath();
      n.fill();
      n.globalAlpha = 1;
    }
  }

  return { far: far, near: near };
}

function getBackdrop(themeKey) {
  if (!bgCache[themeKey]) {
    try {
      bgCache[themeKey] = buildBackdrop(themeKey);
    } catch (e) {
      const c = makeCanvas(VIEW_W, VIEW_H);
      const cx = c.getContext('2d');
      cx.fillStyle = (THEMES[themeKey] || THEMES.grass).skyTop;
      cx.fillRect(0, 0, VIEW_W, VIEW_H);
      bgCache[themeKey] = { far: c, near: makeCanvas(VIEW_W, VIEW_H) };
    }
  }
  return bgCache[themeKey];
}

function drawBackground(ctx, themeKey, camX) {
  const bd = getBackdrop(themeKey);
  const tx1 = ((camX * 0.18) % VIEW_W + VIEW_W) % VIEW_W;
  ctx.drawImage(bd.far, -tx1, 0);
  ctx.drawImage(bd.far, -tx1 + VIEW_W, 0);
  const tx2 = ((camX * 0.44) % VIEW_W + VIEW_W) % VIEW_W;
  ctx.drawImage(bd.near, -tx2, 0);
  ctx.drawImage(bd.near, -tx2 + VIEW_W, 0);
}

/* ---------------- 图标精灵 ---------------- */
const SPR = {};

function getStarSprite() {
  if (SPR.star) return SPR.star;
  const c = makeCanvas(96, 96);
  const x = c.getContext('2d');
  const g = x.createRadialGradient(48, 48, 4, 48, 48, 46);
  g.addColorStop(0, 'rgba(255, 250, 190, .95)');
  g.addColorStop(0.35, 'rgba(255, 220, 90, .45)');
  g.addColorStop(1, 'rgba(255, 210, 60, 0)');
  x.fillStyle = g;
  x.beginPath();
  x.arc(48, 48, 46, 0, Math.PI * 2);
  x.fill();
  const lg = x.createLinearGradient(48, 14, 48, 82);
  lg.addColorStop(0, '#fffbe0');
  lg.addColorStop(0.45, '#ffd93d');
  lg.addColorStop(1, '#f0a410');
  x.fillStyle = lg;
  starPath(x, 48, 50, 29, 13.5, 5);
  x.fill();
  x.strokeStyle = 'rgba(140, 80, 6, .75)';
  x.lineWidth = 2.4;
  x.stroke();
  x.fillStyle = 'rgba(255,255,255,.8)';
  starPath(x, 41, 40, 6, 2.6, 5);
  x.fill();
  SPR.star = c;
  return c;
}

function getCoinSprite() {
  if (SPR.coin) return SPR.coin;
  const c = makeCanvas(56, 56);
  const x = c.getContext('2d');
  const g = x.createRadialGradient(20, 18, 4, 28, 28, 26);
  g.addColorStop(0, '#fff9cf');
  g.addColorStop(0.5, '#ffd44d');
  g.addColorStop(1, '#e0a112');
  x.fillStyle = g;
  x.beginPath();
  x.arc(28, 28, 20, 0, Math.PI * 2);
  x.fill();
  x.strokeStyle = '#a9700a';
  x.lineWidth = 3.4;
  x.stroke();
  x.strokeStyle = 'rgba(255, 250, 200, .85)';
  x.lineWidth = 2.6;
  x.beginPath();
  x.arc(28, 28, 13, 0, Math.PI * 2);
  x.stroke();
  x.fillStyle = 'rgba(255,255,255,.85)';
  x.beginPath();
  x.ellipse(21, 19, 5.5, 3.4, -0.6, 0, Math.PI * 2);
  x.fill();
  SPR.coin = c;
  return c;
}

function drawCardArt(canvas) {
  if (!canvas) return;
  const themeKey = canvas.getAttribute('data-theme') || 'grass';
  const th = THEMES[themeKey] || THEMES.grass;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width, h = canvas.height;
  const bd = getBackdrop(themeKey);
  ctx.clearRect(0, 0, w, h);
  // 背景按比例裁切
  const scale = Math.max(w / VIEW_W, h / VIEW_H);
  const dw = VIEW_W * scale, dh = VIEW_H * scale;
  ctx.drawImage(bd.far, (w - dw) / 2, (h - dh) / 2, dw, dh);
  // 地面
  const gy = h * 0.76;
  ctx.fillStyle = th.ground;
  ctx.fillRect(0, gy, w, h - gy);
  ctx.fillStyle = th.groundTop;
  ctx.fillRect(0, gy, w, 10);
  ctx.fillStyle = th.groundDark;
  for (let i = 0; i < 9; i++) {
    const x = (i * 61 + 23) % w;
    ctx.beginPath();
    ctx.arc(x, gy + 20 + (i % 3) * 12, 4 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  // 一个小平台
  ctx.fillStyle = th.platform;
  roundRect(ctx, w * 0.58, h * 0.5, w * 0.24, 12, 6);
  ctx.fill();
  ctx.fillStyle = th.platformTop;
  roundRect(ctx, w * 0.58, h * 0.5, w * 0.24, 5, 3);
  ctx.fill();
  // 星星
  const sp = getStarSprite();
  ctx.drawImage(sp, w * 0.66, h * 0.34, 30, 30);
  // 角色
  drawCharacter(ctx, w * 0.32, gy + 4, 0.92, {
    id: 0, facing: 1, vy: 0, vx: 0, grounded: true,
    thrusting: false, squash: 0, blink: 0, invuln: 0,
    costume: themeKey === 'cave' ? 'halo' : themeKey === 'desert' ? 'shades' : 'straw',
    time: 0.4, showTag: false
  });
  // 主题小装饰
  ctx.fillStyle = 'rgba(255,255,255,.22)';
  ctx.fillRect(0, 0, w, h * 0.1);
}
