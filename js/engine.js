'use strict';

/* ============================================================
 *  游戏引擎：关卡运行时、物理、道具与相机
 * ============================================================ */

function makePlayer(id, spawn) {
  const key = id === 0 ? 'p1' : 'p2';
  let costume = (save && save.equipped && save.equipped[key]) || 'none';
  if (save && Array.isArray(save.owned) && save.owned.indexOf(costume) < 0) costume = 'none';
  return {
    id: id,
    x: spawn.x,
    y: spawn.y,
    w: PLAYER_W,
    h: PLAYER_H,
    vx: 0,
    vy: 0,
    grounded: false,
    standPlat: null,
    groundType: null,
    fuel: FUEL_MAX,
    fuelOut: false,
    lives: 3,
    dead: false,
    respawnT: 0,
    invuln: 1.4,
    facing: id === 0 ? 1 : -1,
    squash: 0,
    blink: 0,
    blinkT: rand(1.6, 4.5),
    thrusting: false,
    fartT: 0,
    happyT: 0,
    dizzyT: 0,
    dustT: 0,
    costume: costume,
    spawnX: spawn.x,
    spawnY: spawn.y
  };
}

function createRuntime(index) {
  const def = LEVELS[index];
  const level = clone(def);
  level.coins.forEach(function (c) { c.taken = false; });
  level.stars.forEach(function (s) { s.taken = false; });
  level.cages.forEach(function (c) { c.open = 0; });
  level.switches.forEach(function (s) { s.pressed = false; s.down = 0; s.wasPressed = false; });
  level.checkpoints.forEach(function (c) { c.active = false; });
  level.hidden.forEach(function (h) { h.discovered = false; });
  level.gates = level.gates || [];
  level.gates.forEach(function (g) { g.open = 0; g.latched = false; g.flash = 0; });
  level.platforms.forEach(function (p) {
    if (p.moving) {
      p.x = p.baseX;
      p.y = p.baseY;
      p.dx = 0;
      p.dy = 0;
    }
    p.bounceAnim = 0;
  });
  level.rocks = (level.rocks || []).map(function (r, i) {
    return {
      x: r.x, y: r.y, w: r.w, h: r.h,
      baseX: r.x, baseY: r.y,
      state: 'idle', vy: 0, timer: 0, shakeX: 0, id: i
    };
  });

  const players = [makePlayer(0, level.spawn[0]), makePlayer(1, level.spawn[1])];
  const rt = {
    def: def,
    level: level,
    levelIndex: index,
    theme: getTheme(def),
    players: players,
    camera: { x: 0, y: 0 },
    particles: [],
    texts: [],
    time: 0,
    shake: 0,
    starsCount: 0,
    coinsCount: 0,
    requiredStars: def.requiredStars,
    checkpointIndex: -1,
    pendingFail: 0,
    flagDone: false,
    flagHintT: 0,
    coopHintShown: false,
    gateHintT: 0,
    closedCageHintT: 0,
    rockHintShown: false,
    playerBumpT: 0,
    solids: level.grounds.concat(level.platforms, level.gates)
  };
  const mid = (players[0].x + players[1].x) / 2;
  rt.camera.x = clamp(mid - VIEW_W / 2, 0, Math.max(0, level.width - VIEW_W));
  return rt;
}

/* ---------------- 特效 ---------------- */
function addParticle(rt, x, y, vx, vy, life, size, color, gravity, grow) {
  if (rt.particles.length > 240) rt.particles.shift();
  rt.particles.push({
    x: x, y: y, vx: vx, vy: vy,
    life: life, maxLife: life, size: size, color: color,
    gravity: gravity || 0, grow: !!grow
  });
}

function burst(rt, x, y, n, colors, spread, gravity) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = rand(spread * 0.25, spread);
    addParticle(
      rt, x, y,
      Math.cos(a) * sp,
      Math.sin(a) * sp - 60,
      rand(0.4, 0.95),
      rand(3, 7),
      colors[(Math.random() * colors.length) | 0],
      gravity === undefined ? 720 : gravity,
      false
    );
  }
}

function spawnFart(rt, p) {
  const palette = p.id === 0
    ? ['#ffe0ef', '#ffc7e3', '#fff3b0', '#e9ffcd']
    : ['#d9f4ff', '#bde8ff', '#e6dcff', '#e9ffcd'];
  for (let i = 0; i < 4; i++) {
    addParticle(
      rt,
      p.x + p.w / 2 + rand(-9, 9),
      p.y + p.h - 4,
      rand(-70, 70),
      rand(70, 185),
      rand(0.3, 0.6),
      rand(6, 14),
      palette[(Math.random() * palette.length) | 0],
      -30,
      true
    );
  }
}

function addWorldText(rt, x, y, text, color, size) {
  if (rt.texts.length > 20) rt.texts.shift();
  rt.texts.push({
    x: x, y: y, text: text, color: color,
    size: size || 22, life: 1.1, maxLife: 1.1
  });
}

function updateParticles(rt, dt) {
  for (let i = rt.particles.length - 1; i >= 0; i--) {
    const p = rt.particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      rt.particles.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += p.gravity * dt;
    p.vx *= 0.985;
  }
}

function updateTexts(rt, dt) {
  for (let i = rt.texts.length - 1; i >= 0; i--) {
    const t = rt.texts[i];
    t.life -= dt;
    t.y -= dt * 46;
    if (t.life <= 0) rt.texts.splice(i, 1);
  }
}

/* ---------------- 物理 ---------------- */
function moveX(rt, p, dx) {
  p.x += dx;
  for (let i = 0; i < rt.solids.length; i++) {
    const s = rt.solids[i];
    if (s.type === 'gate' && s.open > 0.55) continue;
    if (!rectsOverlap(p, s)) continue;
    if (dx > 0) p.x = s.x - p.w;
    else if (dx < 0) p.x = s.x + s.w;
    p.vx = 0;
  }
}

function moveY(rt, p, dy) {
  p.y += dy;
  for (let i = 0; i < rt.solids.length; i++) {
    const s = rt.solids[i];
    if (s.type === 'gate' && s.open > 0.55) continue;
    if (!rectsOverlap(p, s)) continue;
    if (dy > 0) {
      p.y = s.y - p.h;
      if (s.type === 'bouncy' && p.vy > 470) {
        p.vy = -Math.max(770, p.vy * 1.02);
        p.grounded = false;
        p.standPlat = null;
        s.bounceAnim = 1;
        p.squash = 0.9;
        AudioEngine.sfx.bounce();
        burst(rt, p.x + p.w / 2, p.y + p.h, 8, ['#ffe08a', '#ffb347'], 240, 500);
        continue;
      }
      p.vy = 0;
      p.grounded = true;
      p.standPlat = s;
      p.groundType = s.type;
    } else if (dy < 0) {
      p.y = s.y + s.h;
      p.vy = 0;
    }
  }
}

function checkHazards(rt, p) {
  if (p.invuln > 0 || p.dead) return;
  const cx = p.x + p.w / 2;
  const cy = p.y + p.h / 2;
  for (let i = 0; i < rt.level.spikes.length; i++) {
    const s = rt.level.spikes[i];
    const r = { x: s.x + 4, y: s.y + 8, w: s.w - 8, h: s.h - 6 };
    if (circleRectOverlap(cx, cy, 21, r)) {
      hurtPlayer(rt, p, 'spike');
      return;
    }
  }
  if (p.y > 985) hurtPlayer(rt, p, 'fall');
}

function updatePlayer(rt, p, dt) {
  if (p.dead) {
    p.respawnT -= dt;
    if (p.respawnT <= 0 && p.lives > 0) respawnPlayer(rt, p);
    return;
  }

  p.invuln = Math.max(0, p.invuln - dt);
  p.blinkT -= dt;
  if (p.blinkT <= 0) {
    p.blink = 0.13;
    p.blinkT = rand(2.2, 5.2);
  }
  p.blink = Math.max(0, p.blink - dt);
  p.squash = Math.max(0, p.squash - dt * 4.2);
  p.fartT -= dt;
  p.happyT = Math.max(0, p.happyT - dt);
  p.dizzyT = Math.max(0, p.dizzyT - dt);
  p.dustT = Math.max(0, p.dustT - dt);

  let left = false, right = false, up = false;
  if (p.id === 0) {
    left = keys.has('KeyA');
    right = keys.has('KeyD');
    up = keys.has('KeyW');
  } else {
    left = keys.has('ArrowLeft');
    right = keys.has('ArrowRight');
    up = keys.has('ArrowUp');
  }

  const accel = p.grounded ? MOVE_ACCEL : AIR_ACCEL;
  if (left) {
    p.vx -= accel * dt;
    p.facing = -1;
  }
  if (right) {
    p.vx += accel * dt;
    p.facing = 1;
  }
  if (!left && !right) {
    const fric = p.grounded ? (p.groundType === 'ice' ? ICE_FRICTION : FRICTION) : 340;
    if (Math.abs(p.vx) <= fric * dt) p.vx = 0;
    else p.vx -= Math.sign(p.vx) * fric * dt;
  }
  const maxSpeed = p.grounded && p.groundType === 'ice' ? 400 : MAX_SPEED;
  p.vx = clamp(p.vx, -maxSpeed, maxSpeed);

  // 放屁推力
  p.thrusting = false;
  if (up && p.fuel > 0 && !p.fuelOut) {
    p.vy -= THRUST * dt;
    p.fuel = Math.max(0, p.fuel - FUEL_USE * dt);
    p.thrusting = true;
    if (p.fartT <= 0) {
      p.fartT = 0.17;
      AudioEngine.sfx.fart(p.id);
      spawnFart(rt, p);
      if (Math.random() < 0.14) {
        addWorldText(rt, p.x + p.w / 2 + rand(-8, 8), p.y - 20, ['噗~', '噗噗', '嘟——', '啾~'][randInt(0, 3)], '#dcffb0', 15);
      }
    }
    if (p.fuel <= 0 && !p.fuelOut) {
      p.fuel = 0;
      p.fuelOut = true;
      addWorldText(rt, p.x + p.w / 2, p.y - 34, '没气了…', '#ffc2a8', 16);
      if (typeof addToast === 'function') addToast('能量用完啦！落地休息或吃星星才能再放屁', 2600);
    }
  }

  // 力竭时空中不再回复能量，必须落地才能恢复
  if (!p.fuelOut || p.grounded) {
    p.fuel = Math.min(FUEL_MAX, p.fuel + (p.grounded ? FUEL_REGEN_GROUND : FUEL_REGEN_AIR) * dt);
  }
  if (p.fuelOut && p.grounded && p.fuel >= 20) p.fuelOut = false;

  p.vy += GRAVITY * dt;
  p.vy = clamp(p.vy, -MAX_UP, MAX_FALL);

  const wasGrounded = p.grounded;
  const impact = p.vy;
  p.grounded = false;
  p.standPlat = null;
  p.groundType = null;

  moveX(rt, p, p.vx * dt);
  moveY(rt, p, p.vy * dt);

  if (!wasGrounded && p.grounded) {
    if (impact > 420) {
      p.squash = clamp(impact / 1600, 0.15, 0.9);
      if (impact > 620) AudioEngine.sfx.land();
      for (let k = 0; k < 5; k++) {
        addParticle(rt, p.x + p.w / 2 + rand(-12, 12), p.y + p.h - 2,
          rand(-90, 90), rand(-70, -20), rand(0.25, 0.5), rand(2.5, 4.5), '#fff6e0', 260, true);
      }
    }
  }

  // 奔跑扬尘
  if (p.grounded && Math.abs(p.vx) > 265 && p.dustT <= 0) {
    p.dustT = 0.13;
    addParticle(rt, p.x + p.w / 2 - p.facing * 15, p.y + p.h - 2,
      -p.facing * rand(20, 60), rand(-46, -12), rand(0.25, 0.45), rand(2, 4), '#fffaf0', 240, false);
  }

  const width = rt.level.width;
  if (p.x < 0) {
    p.x = 0;
    if (p.vx < 0) p.vx = 0;
  }
  if (p.x + p.w > width) {
    p.x = width - p.w;
    if (p.vx > 0) p.vx = 0;
  }
  if (p.y < 0) {
    p.y = 0;
    if (p.vy < 0) p.vy = 0;
  }

  checkHazards(rt, p);
}

function hurtPlayer(rt, p, cause) {
  if (p.dead || p.invuln > 0) return;
  p.lives = Math.max(0, p.lives - 1);
  p.dead = true;
  p.respawnT = 1.05;
  p.vx = 0;
  p.vy = 0;
  p.thrusting = false;
  rt.shake = 15;
  AudioEngine.sfx.death();
  const col = p.id === 0 ? PLAYER_COLORS[0] : PLAYER_COLORS[1];
  burst(rt, p.x + p.w / 2, p.y + p.h / 2, 22, [col.body, col.dark, '#fff'], 420, 600);
  addWorldText(rt, p.x + p.w / 2, p.y - 6, '-1 机会', '#ff8a72', 24);
  if (p.lives <= 0) {
    rt.pendingFail = 1.15;
    if (typeof addToast === 'function') addToast((p.id === 0 ? '红屁屁兔' : '蓝屁屁兔') + '的 3 次机会用完了！', 2400);
  }
}

function respawnPlayer(rt, p) {
  if (p.lives <= 0) return;
  let cp = null;
  if (rt.checkpointIndex >= 0 && rt.level.checkpoints[rt.checkpointIndex]) {
    cp = rt.level.checkpoints[rt.checkpointIndex];
  }
  p.x = cp ? cp.x - p.w / 2 : p.spawnX;
  p.y = cp ? cp.y - p.h - 6 : p.spawnY;
  p.vx = 0;
  p.vy = 0;
  p.dead = false;
  p.invuln = 1.8;
  p.fuel = FUEL_MAX;
  p.fuelOut = false;
  p.grounded = false;
  p.squash = 0;
  p.thrusting = false;
  p.happyT = 0;
  p.dizzyT = 1.1;
  burst(rt, p.x + p.w / 2, p.y + p.h / 2, 10, ['#ffffff', '#c9f0ff'], 220, 200);
}

/* ---------------- 双人碰撞借力 ---------------- */
function resolvePlayerCollision(rt) {
  const a = rt.players[0];
  const b = rt.players[1];
  if (!a || !b || a.dead || b.dead) return;

  const ax = a.x + a.w / 2, ay = a.y + a.h / 2;
  const bx = b.x + b.w / 2, by = b.y + b.h / 2;

  // 踩在同伴头顶：直接给上方角色一个向上的借力弹跳
  const upper = a.y <= b.y ? a : b;
  const lower = a.y <= b.y ? b : a;
  const overlapX = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const footGap = (upper.y + upper.h) - lower.y;
  if (overlapX > 12 && footGap >= -16 && footGap < 28 && upper.vy > 40) {
    upper.y = lower.y - upper.h - 1;
    upper.vy = -Math.max(560, Math.min(760, Math.abs(upper.vy) * 0.9));
    upper.grounded = false;
    upper.standPlat = null;
    upper.squash = 0.72;
    lower.squash = Math.max(lower.squash, 0.8);
    lower.vy = Math.max(lower.vy, 0);
    if (rt.playerBumpT <= 0) {
      rt.playerBumpT = 0.3;
      AudioEngine.sfx.bounce();
      const ux = upper.x + upper.w / 2;
      addWorldText(rt, ux, upper.y - 30, '借力！', '#bdf7ff', 18);
      const col = PLAYER_COLORS[lower.id];
      burst(rt, ux, lower.y + 4, 7, [col.light, '#ffffff'], 180, 320);
    }
    return;
  }

  let dx = bx - ax, dy = by - ay;
  let d = Math.sqrt(dx * dx + dy * dy);
  const minD = 44;
  if (d >= minD || d < 0.0001) return;

  const nx = dx / d, ny = dy / d;
  const push = (minD - d) / 2 + 0.5;
  a.x -= nx * push;
  a.y -= ny * push;
  b.x += nx * push;
  b.y += ny * push;

  const avn = a.vx * nx + a.vy * ny;
  const bvn = b.vx * nx + b.vy * ny;
  const rel = bvn - avn;
  if (rel < -30) {
    const impulse = -rel * 0.55;
    a.vx -= nx * impulse;
    a.vy -= ny * impulse;
    b.vx += nx * impulse;
    b.vy += ny * impulse;

    if (rt.playerBumpT <= 0) {
      rt.playerBumpT = 0.28;
      AudioEngine.sfx.bounce();
      const col = PLAYER_COLORS[a.id];
      burst(rt, (ax + bx) / 2, (ay + by) / 2, 6, [col.light, '#ffffff'], 160, 320);
    }
  }

  a.x = clamp(a.x, 0, Math.max(0, rt.level.width - a.w));
  b.x = clamp(b.x, 0, Math.max(0, rt.level.width - b.w));
}

/* ---------------- 下落石块 ---------------- */
function rockSurfaceY(rt, rock) {
  let best = Infinity;
  for (let i = 0; i < rt.solids.length; i++) {
    const s = rt.solids[i];
    if (rock.x + rock.w <= s.x + 4) continue;
    if (rock.x >= s.x + s.w - 4) continue;
    if (s.y < rock.y + rock.h - 8) continue;
    if (s.y < best) best = s.y;
  }
  return best;
}

function updateRocks(rt, dt) {
  const rocks = rt.level.rocks;
  if (!rocks || !rocks.length) return;

  for (let i = 0; i < rocks.length; i++) {
    const rock = rocks[i];

    if (rock.state === 'idle') {
      rock.shakeX = 0;
      for (let k = 0; k < rt.players.length; k++) {
        const p = rt.players[k];
        if (p.dead) continue;
        const pcx = p.x + p.w / 2;
        if (Math.abs(pcx - (rock.x + rock.w / 2)) < 145 && p.y > rock.y + 20) {
          rock.state = 'shake';
          rock.timer = 0.5;
          AudioEngine.sfx.rockCreak();
          if (!rt.rockHintShown) {
            rt.rockHintShown = true;
            if (typeof addToast === 'function') addToast('小心头顶的落石！', 2000);
          }
          break;
        }
      }
    } else if (rock.state === 'shake') {
      rock.timer -= dt;
      rock.shakeX = Math.sin(rt.time * 55) * 4;
      if (rock.timer <= 0) {
        rock.state = 'fall';
        rock.vy = 100;
        rock.shakeX = 0;
        AudioEngine.sfx.rockFall();
      }
    } else if (rock.state === 'fall') {
      rock.vy = Math.min(1500, rock.vy + 2100 * dt);
      rock.y += rock.vy * dt;
      const surface = rockSurfaceY(rt, rock);
      if (surface < Infinity && rock.y + rock.h >= surface) {
        rock.y = surface - rock.h;
        rock.state = 'landed';
        rock.timer = 2.4;
        rt.shake = Math.max(rt.shake, 8);
        AudioEngine.sfx.rockLand();
        burst(rt, rock.x + rock.w / 2, rock.y + rock.h, 14, ['#cbb9a0', '#8b7560', '#ffffff'], 240, 600);
      } else if (rock.y > 1050) {
        rock.state = 'reset';
        rock.timer = 0.4;
      }
    } else if (rock.state === 'landed') {
      rock.timer -= dt;
      if (rock.timer <= 0) {
        rock.state = 'reset';
        rock.timer = 0.35;
      }
    } else if (rock.state === 'reset') {
      rock.timer -= dt;
      if (rock.timer <= 0) {
        rock.x = rock.baseX;
        rock.y = rock.baseY;
        rock.vy = 0;
        rock.shakeX = 0;
        rock.state = 'idle';
      }
    }

    if (rock.state === 'fall' || rock.state === 'landed') {
      const rect = { x: rock.x + rock.shakeX, y: rock.y, w: rock.w, h: rock.h };
      for (let k = 0; k < rt.players.length; k++) {
        const p = rt.players[k];
        if (p.dead || p.invuln > 0) continue;
        if (circleRectOverlap(p.x + p.w / 2, p.y + p.h / 2, 20, rect)) {
          hurtPlayer(rt, p, 'rock');
        }
      }
    }
  }
}

/* ---------------- 平台 / 开关 / 星星笼 ---------------- */
function updatePlatforms(rt, dt) {
  for (let i = 0; i < rt.level.platforms.length; i++) {
    const p = rt.level.platforms[i];
    if (!p.moving) continue;
    const off = Math.sin(rt.time * p.speed + p.phase) * p.range;
    const nx = p.baseX + (p.axis === 'x' ? off : 0);
    const ny = p.baseY + (p.axis === 'y' ? off : 0);
    p.dx = nx - p.x;
    p.dy = ny - p.y;
    p.x = nx;
    p.y = ny;
    for (let k = 0; k < rt.players.length; k++) {
      const pl = rt.players[k];
      if (pl.dead || pl.standPlat !== p) continue;
      pl.x += p.dx;
      pl.y += p.dy;
    }
  }
}

function updateSwitches(rt, dt) {
  for (let i = 0; i < rt.level.switches.length; i++) {
    const s = rt.level.switches[i];
    let pressed = false;
    for (let k = 0; k < rt.players.length; k++) {
      const p = rt.players[k];
      if (p.dead) continue;
      if (p.x + p.w > s.x + 4 && p.x < s.x + s.w - 4 &&
          p.y + p.h > s.y - 8 && p.y + p.h < s.y + s.h + 14) {
        pressed = true;
        break;
      }
    }
    s.pressed = pressed;
    if (pressed && !s.wasPressed) AudioEngine.sfx.switchOn();
    if (!pressed && s.wasPressed) AudioEngine.sfx.switchOff();
    s.wasPressed = pressed;
    s.down = clamp(s.down + (pressed ? dt * 6 : -dt * 6), 0, 1);
  }
}

function updateCages(rt, dt) {
  for (let i = 0; i < rt.level.cages.length; i++) {
    const c = rt.level.cages[i];
    const sw = rt.level.switches[c.switchId];
    const target = sw && sw.pressed ? 1 : 0;
    const before = c.open;
    c.open = clamp(c.open + (target ? dt * 5 : -dt * 5), 0, 1);
    if (before < 0.55 && c.open >= 0.55) {
      burst(rt, c.x + c.w / 2, c.y + c.h / 2, 14, ['#ffe08a', '#b7f6ff', '#fff'], 300, 350);
    }
  }
}

/* ---------------- 双人能量门 ---------------- */
function updateGates(rt, dt) {
  const gates = rt.level.gates;
  if (!gates || !gates.length) return;
  for (let i = 0; i < gates.length; i++) {
    const g = gates[i];
    let all = !!(g.switchIds && g.switchIds.length);
    if (all) {
      for (let k = 0; k < g.switchIds.length; k++) {
        const s = rt.level.switches[g.switchIds[k]];
        if (!s || !s.pressed) { all = false; break; }
      }
    }
    if (all) {
      g.open = Math.min(1, g.open + dt * 2.6);
      if (g.open >= 1 && !g.latched) {
        g.latched = true;
        AudioEngine.sfx.switchOn();
        rt.shake = 8;
        burst(rt, g.x + g.w / 2, 320, 22, ['#ffe08a', '#b7f6ff', '#ffffff'], 340, 180);
        if (typeof addToast === 'function') addToast('能量门打开了！', 1800);
      }
    } else if (!g.latched) {
      g.open = Math.max(0, g.open - dt * 2.4);
    }

    if (!g.latched && g.open < 0.1 && rt.gateHintT <= 0) {
      for (let k = 0; k < rt.players.length; k++) {
        const p = rt.players[k];
        if (p.dead) continue;
        if (Math.abs((p.x + p.w / 2) - g.x) < 470) {
          rt.gateHintT = 3.4;
          if (typeof addToast === 'function') addToast('能量门锁住了！两人同时踩住两个开关！', 3000);
          break;
        }
      }
    }
  }
}

/* ---------------- 收集 / 存档点 / 终点 / 隐藏区域 ---------------- */
function updatePickups(rt) {
  for (let k = 0; k < rt.players.length; k++) {
    const p = rt.players[k];
    if (p.dead) continue;
    const cx = p.x + p.w / 2;
    const cy = p.y + p.h / 2;

    for (let i = 0; i < rt.level.coins.length; i++) {
      const c = rt.level.coins[i];
      if (c.taken) continue;
      if (dist2(cx, cy, c.x, c.y) < 46 * 46) {
        c.taken = true;
        rt.coinsCount++;
        p.happyT = Math.max(p.happyT, 0.5);
        AudioEngine.sfx.coin();
        burst(rt, c.x, c.y, 6, ['#ffe57a', '#ffc93c'], 180, 300);
        addWorldText(rt, c.x, c.y - 12, '+1', '#ffe57a', 18);
      }
    }

    for (let i = 0; i < rt.level.stars.length; i++) {
      const s = rt.level.stars[i];
      if (s.taken) continue;
      if (s.cage >= 0) {
        const cage = rt.level.cages[s.cage];
        if (!cage || cage.open < 0.6) {
          if (rt.closedCageHintT <= 0 && dist2(cx, cy, s.x, s.y) < 150 * 150) {
            rt.closedCageHintT = 2.6;
            if (typeof addToast === 'function') addToast('星星被锁住了，让同伴踩住开关！', 2200);
          }
          continue;
        }
      }
      if (dist2(cx, cy, s.x, s.y) < 56 * 56) {
        s.taken = true;
        rt.starsCount++;
        p.fuel = FUEL_MAX;
        p.fuelOut = false;
        p.happyT = 1.1;
        AudioEngine.sfx.star();
        rt.shake = 4;
        burst(rt, s.x, s.y, 18, ['#fff3a6', '#ffd93d', '#ffb347'], 320, 260);
        burst(rt, p.x + p.w / 2, p.y + p.h / 2, 10, ['#b7f6ff', '#ffffff'], 200, 120);
        addWorldText(rt, s.x, s.y - 20, '+1 ★', '#ffe89a', 22);
        addWorldText(rt, p.x + p.w / 2, p.y - 44, '能量回满！', '#aef4ff', 16);
        if (rt.starsCount === rt.requiredStars && typeof addToast === 'function') {
          addToast('星星足够了！冲向终点旗吧！', 2400);
        }
      }
    }

    if (!rt.coopHintShown && rt.level.cages.length) {
      const c0 = rt.level.cages[0];
      if (Math.abs(cx - (c0.x + c0.w / 2)) < 520 && typeof addToast === 'function') {
        rt.coopHintShown = true;
        addToast('合作时间：一人踩住开关，另一人飞进星星笼！', 3200);
      }
    }
  }
}

function updateCheckpoints(rt) {
  for (let i = 0; i < rt.level.checkpoints.length; i++) {
    const c = rt.level.checkpoints[i];
    if (c.active) continue;
    for (let k = 0; k < rt.players.length; k++) {
      const p = rt.players[k];
      if (p.dead) continue;
      if (Math.abs((p.x + p.w / 2) - c.x) < 64 && p.y + p.h > c.y - 76 && p.y < c.y + 16) {
        c.active = true;
        if (i > rt.checkpointIndex) rt.checkpointIndex = i;
        AudioEngine.sfx.checkpoint();
        burst(rt, c.x, c.y - 40, 12, ['#8dffa4', '#ffffff'], 240, 200);
        if (typeof addToast === 'function') addToast('存档点激活！', 1600);
        break;
      }
    }
  }
}

function updateHidden(rt) {
  for (let i = 0; i < rt.level.hidden.length; i++) {
    const h = rt.level.hidden[i];
    if (h.discovered) continue;
    for (let k = 0; k < rt.players.length; k++) {
      const p = rt.players[k];
      if (p.dead) continue;
      if (rectsOverlap(p, h)) {
        h.discovered = true;
        AudioEngine.sfx.star();
        burst(rt, h.x + h.w / 2, h.y + h.h / 2, 24, ['#ffe57a', '#ff8fa8', '#9dffb0', '#8ef2ff'], 340, 300);
        if (typeof addToast === 'function') addToast(h.label + ' 还找到了金色彩蛋！', 3200);
        break;
      }
    }
  }
}

function updateFlag(rt) {
  if (rt.flagDone) return;
  if (rt.pendingFail > 0) return;
  const f = rt.level.flag;
  if (!f) return;
  const zone = { x: f.x - 72, y: f.y - 236, w: 154, h: 236 };
  for (let i = 0; i < rt.players.length; i++) {
    const p = rt.players[i];
    if (p.dead) continue;
    if (!rectsOverlap(p, zone)) continue;
    if (rt.starsCount >= rt.requiredStars) {
      rt.flagDone = true;
      burst(rt, f.x + 40, f.y - 170, 40, ['#ffe57a', '#ff8fa8', '#8ef2ff', '#9dffb0'], 460, 420);
      AudioEngine.sfx.clearLevel();
      if (typeof handleLevelClear === 'function') handleLevelClear(rt);
      return;
    }
    if (rt.flagHintT <= 0) {
      rt.flagHintT = 2.3;
      if (typeof addToast === 'function') {
        addToast('还差 ' + (rt.requiredStars - rt.starsCount) + ' 颗星星，终点旗还锁着！', 2200);
      }
    }
  }
}

/* ---------------- 相机 ---------------- */
function updateCamera(rt, dt) {
  let minX = Infinity;
  let maxX = -Infinity;
  for (let i = 0; i < rt.players.length; i++) {
    const p = rt.players[i];
    if (p.dead) continue;
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x + p.w);
  }
  if (minX === Infinity) return;
  const target = clamp((minX + maxX) / 2 - VIEW_W / 2, 0, Math.max(0, rt.level.width - VIEW_W));
  rt.camera.x += (target - rt.camera.x) * Math.min(1, dt * 7);
  rt.camera.y = 0;
}

/* ---------------- 世界更新 ---------------- */
function updateWorld(rt, dt) {
  rt.time += dt;
  rt.flagHintT = Math.max(0, rt.flagHintT - dt);
  rt.gateHintT = Math.max(0, rt.gateHintT - dt);
  rt.closedCageHintT = Math.max(0, rt.closedCageHintT - dt);
  rt.shake = Math.max(0, rt.shake - dt * 44);

  updatePlatforms(rt, dt);
  updateSwitches(rt, dt);
  updateCages(rt, dt);
  updateGates(rt, dt);

  for (let i = 0; i < rt.players.length; i++) updatePlayer(rt, rt.players[i], dt);

  resolvePlayerCollision(rt);
  updateRocks(rt, dt);
  rt.playerBumpT = Math.max(0, rt.playerBumpT - dt);

  updatePickups(rt);
  updateCheckpoints(rt);
  updateHidden(rt);
  updateFlag(rt);

  updateParticles(rt, dt);
  updateTexts(rt, dt);
  updateCamera(rt, dt);

  if (rt.pendingFail > 0) {
    rt.pendingFail -= dt;
    if (rt.pendingFail <= 0) {
      rt.pendingFail = 0;
      if (typeof handleLevelFail === 'function') handleLevelFail(rt);
    }
  }
}
