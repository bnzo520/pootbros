'use strict';

/* ============================================================
 *  主题与关卡数据
 * ============================================================ */

const THEMES = {
  grass: {
    key: 'grass',
    name: '青草乐园',
    pad: '软乎乎的草地',
    skyTop: '#8ee7ff',
    skyBottom: '#e4ffb8',
    hillFar: '#9ada8d',
    hillMid: '#63c56c',
    groundTop: '#6fce5a',
    ground: '#9a6136',
    groundDark: '#6f4323',
    platform: '#a86f40',
    platformTop: '#6fd05f',
    spike: '#8a5a30',
    spikeLight: '#c78c52',
    accent: '#ffd93d',
    cloud: '#ffffff'
  },
  desert: {
    key: 'desert',
    name: '黄沙迷城',
    pad: '滚烫的沙丘',
    skyTop: '#ffcf85',
    skyBottom: '#ffedcc',
    hillFar: '#efc486',
    hillMid: '#dfa763',
    groundTop: '#f0c784',
    ground: '#c88649',
    groundDark: '#9c6335',
    platform: '#c2874d',
    platformTop: '#e6b878',
    spike: '#5e9e48',
    spikeLight: '#8fd06f',
    accent: '#4fd3e0',
    cloud: '#fff4dd'
  },
  cave: {
    key: 'cave',
    name: '幽光洞穴',
    pad: '冷冰冰的岩洞',
    skyTop: '#141a36',
    skyBottom: '#3c2c5e',
    hillFar: '#252a52',
    hillMid: '#382c60',
    groundTop: '#8672a0',
    ground: '#463a56',
    groundDark: '#312842',
    platform: '#5e4a76',
    platformTop: '#8b76a8',
    spike: '#6fd8ee',
    spikeLight: '#b5f6ff',
    accent: '#8ef2ff',
    cloud: '#3f3468'
  }
};

function gnd(x, w) {
  return { x: x, y: 780, w: w, h: 180, type: 'ground' };
}
function plat(x, y, w, type) {
  return { x: x, y: y, w: w, h: 26, type: type || 'normal' };
}
function mover(x, y, w, axis, range, speed, phase) {
  return {
    x: x, y: y, w: w, h: 26, type: 'moving', moving: true,
    baseX: x, baseY: y, axis: axis, range: range, speed: speed, phase: phase || 0,
    dx: 0, dy: 0
  };
}
function coin(x, y) { return { x: x, y: y }; }
function star(x, y, cage) { return { x: x, y: y, cage: typeof cage === 'number' ? cage : -1 }; }
function spike(x, w) { return { x: x, y: 748, w: w, h: 32 }; }
function checkpoint(x) { return { x: x, y: 780 }; }
function rock(x, y) { return { x: x, y: y, w: 64, h: 64 }; }
function pad(x, w) { return { x: x, y: 748, w: w || 84, h: 32, down: 0 }; }
function gate(x, switchIds) {
  return { x: x, y: 0, w: 70, h: 780, type: 'gate', switchIds: switchIds, open: 0, latched: false };
}

const LEVELS = [
  {
    id: 'grass',
    name: '青草乐园',
    theme: 'grass',
    width: 6000,
    requiredStars: 4,
    hint: '按住 W / ↑ 连续放屁，就能飞得更远',
    spawn: [{ x: 150, y: 660 }, { x: 228, y: 660 }],
    grounds: [gnd(0, 700), gnd(900, 520), gnd(1620, 760), gnd(2620, 560), gnd(3400, 780), gnd(4320, 520), gnd(5060, 940)],
    platforms: [
      plat(720, 600, 170),
      plat(1060, 520, 200, 'bouncy'),
      plat(1500, 650, 150),
      plat(1780, 480, 190),
      plat(2060, 610, 170, 'bouncy'),
      plat(2280, 400, 160),
      mover(2700, 560, 200, 'x', 140, 0.85, 0),
      plat(3000, 440, 180),
      plat(3240, 620, 150, 'bouncy'),
      plat(3470, 500, 200),
      mover(3700, 350, 160, 'y', 80, 1.0, 1.5),
      plat(4080, 620, 170, 'bouncy'),
      plat(4420, 600, 180),
      plat(4660, 440, 200),
      plat(5000, 560, 180),
      plat(5260, 640, 160, 'bouncy'),
      plat(5520, 470, 200),
      plat(5750, 620, 240),
      plat(1350, 300, 150),
      plat(1880, 290, 150),
      plat(2710, 320, 150),
      plat(4160, 330, 150),
      plat(4880, 330, 150),
      plat(5860, 320, 160)
    ],
    spikes: [spike(1150, 130), spike(2820, 120), spike(3660, 140), spike(5350, 120), spike(5620, 100)],
    rocks: [rock(2100, 230), rock(2920, 300), rock(3900, 240), rock(5480, 210)],
    coins: [
      coin(760, 540), coin(820, 540), coin(880, 540),
      coin(1110, 450), coin(1170, 450), coin(1230, 450),
      coin(1540, 580), coin(1590, 580),
      coin(1840, 410), coin(1900, 410),
      coin(2320, 330), coin(2380, 330),
      coin(2760, 480), coin(2820, 480), coin(2880, 480),
      coin(3520, 420), coin(3580, 420),
      coin(3820, 280),
      coin(4680, 360), coin(4740, 360),
      coin(5300, 560),
      coin(1660, 720), coin(1710, 720), coin(1760, 720),
      coin(1390, 250), coin(1440, 250),
      coin(1920, 240), coin(1970, 240),
      coin(2750, 270),
      coin(4200, 280), coin(4250, 280),
      coin(4920, 280),
      coin(5900, 270)
    ],
    stars: [
      star(1150, 385),
      star(2360, 300),
      star(3530, 380),
      star(4495, 545, 0),
      star(5600, 340)
    ],
    cages: [{ x: 4430, y: 480, w: 130, h: 130, switchId: 0 }],
    switches: [{ x: 4370, y: 748, w: 110, h: 32, down: 0 }, pad(3420), pad(3520)],
    gates: [gate(4050, [1, 2])],
    checkpoints: [checkpoint(1950), checkpoint(4750)],
    flag: { x: 5890, y: 780 },
    hidden: [{ x: 1640, y: 630, w: 280, h: 170, label: '发现隐藏草丛！', egg: true }]
  },
  {
    id: 'desert',
    name: '黄沙迷城',
    theme: 'desert',
    width: 6400,
    requiredStars: 4,
    hint: '看准移动平台的节奏，别掉进沙坑',
    spawn: [{ x: 140, y: 660 }, { x: 218, y: 660 }],
    grounds: [gnd(0, 600), gnd(800, 400), gnd(1440, 650), gnd(2350, 450), gnd(3050, 760), gnd(4050, 520), gnd(4800, 700), gnd(5750, 650)],
    platforms: [
      plat(620, 600, 160),
      mover(980, 520, 200, 'x', 120, 0.9, 2),
      plat(1180, 380, 160),
      plat(1510, 620, 180, 'bouncy'),
      mover(1800, 500, 180, 'y', 100, 0.8, 0.5),
      plat(2100, 600, 170),
      plat(2380, 470, 190, 'bouncy'),
      plat(2650, 340, 160),
      mover(3000, 560, 220, 'x', 150, 0.7, 1),
      plat(3300, 430, 180),
      plat(3500, 620, 140, 'bouncy'),
      plat(3830, 500, 200),
      mover(4100, 380, 170, 'x', 130, 1.1, 3),
      plat(4380, 610, 180, 'bouncy'),
      plat(4650, 470, 200),
      plat(4920, 600, 170),
      plat(5200, 430, 180, 'bouncy'),
      mover(5480, 560, 180, 'y', 90, 1.2, 2),
      plat(5770, 600, 180),
      plat(6020, 450, 200),
      plat(700, 300, 150),
      plat(1290, 280, 150),
      plat(1800, 290, 150),
      plat(2450, 260, 150),
      plat(3830, 300, 160),
      plat(4560, 300, 150),
      plat(5300, 300, 160),
      plat(5870, 300, 160)
    ],
    spikes: [spike(950, 140), spike(2500, 120), spike(4300, 120), spike(5180, 120), spike(5900, 120)],
    rocks: [rock(850, 220), rock(2000, 250), rock(3400, 220), rock(5000, 230), rock(6000, 200)],
    coins: [
      coin(640, 540), coin(700, 540), coin(760, 540),
      coin(1040, 450), coin(1100, 450),
      coin(1550, 540), coin(1610, 540),
      coin(2130, 520), coin(2190, 520),
      coin(2700, 270), coin(2760, 270),
      coin(3350, 360), coin(3410, 360),
      coin(3890, 430), coin(3950, 430),
      coin(4700, 400), coin(4760, 400),
      coin(5250, 350), coin(5310, 350),
      coin(5820, 530), coin(5880, 530),
      coin(4860, 715), coin(4910, 715), coin(4960, 715),
      coin(740, 250), coin(790, 250),
      coin(1330, 230),
      coin(1840, 240), coin(1890, 240),
      coin(2490, 210),
      coin(3900, 250), coin(3950, 250),
      coin(4600, 250),
      coin(5340, 250), coin(5390, 250),
      coin(5910, 250)
    ],
    stars: [
      star(1230, 280),
      star(2430, 350),
      star(4020, 300),
      star(4395, 535, 0),
      star(6100, 360)
    ],
    cages: [{ x: 4330, y: 470, w: 130, h: 130, switchId: 0 }],
    switches: [{ x: 4140, y: 748, w: 110, h: 32, down: 0 }, pad(3160), pad(3260)],
    gates: [gate(3700, [1, 2])],
    checkpoints: [checkpoint(2000), checkpoint(5300)],
    flag: { x: 6300, y: 780 },
    hidden: [{ x: 4850, y: 620, w: 260, h: 160, label: '发现金字塔密道！', egg: true }]
  },
  {
    id: 'cave',
    name: '幽光洞穴',
    theme: 'cave',
    width: 6600,
    requiredStars: 4,
    hint: '冰晶平台很滑，落地记得按反方向刹车',
    spawn: [{ x: 140, y: 660 }, { x: 218, y: 660 }],
    grounds: [gnd(0, 560), gnd(740, 520), gnd(1500, 700), gnd(2450, 600), gnd(3300, 500), gnd(4050, 650), gnd(4950, 600), gnd(5800, 800)],
    platforms: [
      plat(580, 590, 160, 'ice'),
      plat(860, 520, 180, 'bouncy'),
      mover(1100, 620, 180, 'x', 100, 0.9, 1),
      plat(1300, 460, 170, 'ice'),
      plat(1580, 600, 180),
      plat(1860, 430, 180, 'ice'),
      plat(2140, 560, 160, 'bouncy'),
      mover(2420, 480, 200, 'y', 100, 1.0, 0.3),
      plat(2690, 620, 170, 'ice'),
      plat(2950, 450, 190),
      plat(3230, 330, 160, 'ice'),
      plat(3470, 560, 180, 'bouncy'),
      plat(3800, 450, 200),
      mover(3990, 600, 180, 'x', 130, 1.2, 2),
      plat(4260, 470, 190, 'ice'),
      plat(4520, 360, 170),
      plat(4780, 600, 170, 'bouncy'),
      plat(5050, 480, 200, 'ice'),
      mover(5320, 560, 180, 'y', 100, 0.9, 0.7),
      plat(5570, 620, 170),
      plat(5860, 470, 190, 'ice'),
      plat(6120, 600, 200),
      plat(700, 300, 150, 'ice'),
      plat(1560, 300, 160),
      plat(2350, 280, 150),
      plat(3150, 250, 160, 'ice'),
      plat(3900, 300, 150),
      plat(4850, 300, 160, 'ice'),
      plat(5700, 300, 160)
    ],
    spikes: [spike(900, 120), spike(1700, 140), spike(2700, 110), spike(3500, 120), spike(4620, 80), spike(6100, 120)],
    rocks: [rock(760, 200), rock(1900, 220), rock(2900, 190), rock(3540, 210), rock(4600, 180)],
    coins: [
      coin(610, 530), coin(660, 530), coin(720, 530),
      coin(1100, 560), coin(1160, 560),
      coin(1340, 390), coin(1400, 390),
      coin(1620, 530), coin(1680, 530),
      coin(1900, 360), coin(1960, 360),
      coin(2460, 410), coin(2520, 410),
      coin(3000, 380), coin(3060, 380),
      coin(3520, 490), coin(3580, 490),
      coin(3780, 380), coin(3840, 380),
      coin(4320, 400), coin(4380, 400),
      coin(5100, 410), coin(5160, 410),
      coin(5920, 400), coin(5980, 400),
      coin(5020, 715), coin(5070, 715), coin(5120, 715),
      coin(740, 250), coin(790, 250),
      coin(1600, 250), coin(1650, 250),
      coin(2390, 230),
      coin(3190, 200),
      coin(3940, 250),
      coin(4890, 250),
      coin(5740, 250)
    ],
    stars: [
      star(1350, 340),
      star(2500, 370),
      star(3280, 240),
      star(4515, 535, 0),
      star(5900, 350)
    ],
    cages: [{ x: 4450, y: 470, w: 130, h: 130, switchId: 0 }],
    switches: [{ x: 4270, y: 748, w: 110, h: 32, down: 0 }, pad(3320), pad(3410)],
    gates: [gate(3660, [1, 2])],
    checkpoints: [checkpoint(1950), checkpoint(5430)],
    flag: { x: 6500, y: 780 },
    hidden: [{ x: 4980, y: 610, w: 260, h: 180, label: '发现水晶密室！', egg: true }]
  }
];

const LEVEL_COUNT = LEVELS.length;

function getTheme(level) {
  return THEMES[level.theme] || THEMES.grass;
}
