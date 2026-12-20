var e = Object.create,
  t = Object.defineProperty,
  n = Object.getOwnPropertyDescriptor,
  r = Object.getOwnPropertyNames,
  i = Object.getPrototypeOf,
  a = Object.prototype.hasOwnProperty,
  o = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), (e = null)), t.exports),
  s = (e, i, o, s) => {
    if ((i && typeof i == `object`) || typeof i == `function`)
      for (let c of r(i))
        !a.call(e, c) &&
          c !== o &&
          ((s = n(i, c)),
          t(e, c, {
            get: s && s.get && !s.configurable ? s.get : () => i[c],
            enumerable: !s || s.enumerable,
          }));
    return e;
  },
  c = (n, r, o) => (
    (o = n == null ? {} : e(i(n))),
    s(
      r || !n || !n.__esModule || !a.call(n, `default`) ? t(o, `default`, { value: n, enumerable: !0 }) : o,
      n,
    )
  );
(function () {
  let e = document.createElement(`link`).relList;
  if (e && e.supports && e.supports(`modulepreload`)) return;
  for (let e of document.querySelectorAll(`link[rel="modulepreload"]`)) t(e);
  new MutationObserver((e) => {
    for (let n of e)
      if (n.type === `childList`)
        for (let e of n.addedNodes) e.tagName === `LINK` && e.rel === `modulepreload` && t(e);
  }).observe(document, { childList: !0, subtree: !0 });
  function t(e) {
    var t;
    if (e.ep) return;
    e.ep = !0;
    let n =
      ((t = {}),
      e.integrity && (t.integrity = e.integrity),
      e.referrerPolicy && (t.referrerPolicy = e.referrerPolicy),
      (t.credentials =
        e.crossOrigin === `use-credentials`
          ? `include`
          : e.crossOrigin === `anonymous`
            ? `omit`
            : `same-origin`),
      t);
    fetch(e.href, n);
  }
})();
var l = c(
    o((e, t) => {
      t.exports = window.Phaser;
    })(),
    1,
  ),
  u = class {
    listeners = new Map();
    on(e, t) {
      let n = this.listeners.get(e);
      n || ((n = new Set()), this.listeners.set(e, n));
      let r = t;
      return (n.add(r), () => this.off(e, t));
    }
    off(e, t) {
      this.listeners.get(e)?.delete(t);
    }
    emit(e, t) {
      let n = this.listeners.get(e);
      if (n) for (let e of [...n]) e(t);
    }
    clear() {
      this.listeners.clear();
    }
  },
  d = class {
    profile;
    subscribers = new Set();
    constructor(e) {
      this.profile = e;
    }
    getProfile() {
      return this.profile;
    }
    update(e) {
      let t = e(this.profile);
      if (t === this.profile) return this.profile;
      this.profile = t;
      for (let e of [...this.subscribers]) e(t);
      return t;
    }
    replace(e) {
      this.profile = e;
    }
    subscribe(e) {
      return (this.subscribers.add(e), () => this.subscribers.delete(e));
    }
  },
  f = class {
    modules = [];
    initialized = !1;
    register(e) {
      if (this.initialized) throw Error(`Módulo "${e.id}" registrado após init.`);
      if (this.modules.some((t) => t.id === e.id)) throw Error(`Módulo duplicado: "${e.id}".`);
      this.modules.push(e);
    }
    initAll(e) {
      if (!this.initialized) {
        this.initialized = !0;
        for (let t of this.modules) t.init(e);
      }
    }
    destroyAll() {
      for (let e of [...this.modules].reverse()) e.destroy();
      this.initialized = !1;
    }
    get(e) {
      return this.modules.find((t) => t.id === e);
    }
  };
// Acessórios: 5 slots pequenos (livros, joias, amuletos...) além de capacete/armadura/arma/relíquia.
const ACC_SLOTS = [`acc1`, `acc2`, `acc3`];
const ACC_KINDS = {
  book: { name: `Livro`, stats: (t) => ({ int: 3 * t }), icons: [`📓`, `📒`, `📘`, `📙`, `📖`] },
  ring: { name: `Anel`, stats: (t) => ({ agi: 3 * t }), icons: [`⚪`, `🔵`, `💍`, `💎`, `🌟`] },
  amulet: { name: `Amuleto`, stats: (t) => ({ vit: 4 * t }), icons: [`📿`, `📿`, `🧿`, `🧿`, `🔮`] },
  talisman: { name: `Talismã`, stats: (t) => ({ str: 3 * t }), icons: [`🍀`, `🪶`, `🧧`, `🏵️`, `☯️`] },
  bracelet: { name: `Bracelete`, stats: (t) => ({ str: t, agi: t, int: t, vit: t }), icons: [`🔗`, `⛓️`, `🥏`, `💫`, `🌀`] },
};
function slotFits(itemSlot, key) {
  return itemSlot === key || (itemSlot === `accessory` && ACC_SLOTS.includes(key));
}
function p() {
  return {
    saveVersion: 1,
    profileLevel: 1,
    profileXp: 0,
    unspentAttributePoints: 0,
    unspentSkillPoints: 0,
    attributes: { strength: 0, agility: 0, intellect: 0, vitality: 0 },
    classId: `vanguard`,
    inventory: Array.from({ length: 30 }, () => null),
    bankGold: 0,
    walletGold: 0,
    bankItems: [],
    soulBag: Array.from({ length: 30 }, () => null),
    soulEquipped: [null, null, null, null, null],
    equipment: { helmet: null, armor: null, weapon: null, relic: null, acc1: null, acc2: null, acc3: null },
    unlockedSkills: {},
    unlockedBossPortals: [],
    claimedBossRewards: [],
    bestWave: 0,
    lifetimeKills: 0,
    bankedRunIds: [],
    classProgress: {},
    pendingRun: null,
  };
}
var m = {},
  h = `cidade-2-5d:profile`;
function g() {
  try {
    let e = globalThis.localStorage;
    if (!e) return null;
    let t = `__probe__`;
    return (e.setItem(t, t), e.getItem(t), e);
  } catch {
    return null;
  }
}
var _ = class {
  storage;
  key;
  storageAvailable;
  lastWarning = null;
  constructor(e, t = h) {
    ((this.storage = e), (this.key = t), (this.storageAvailable = e !== null));
  }
  load() {
    if (((this.lastWarning = null), !this.storage)) return p();
    let e;
    try {
      e = this.storage.getItem(this.key);
    } catch {
      return (
        (this.storageAvailable = !1),
        (this.lastWarning = `Armazenamento indisponível: progresso será mantido só nesta sessão.`),
        p()
      );
    }
    if (e === null) return p();
    let t = v(e);
    if (!t.ok) return ((this.lastWarning = `Save corrompido foi ignorado; um perfil novo foi criado.`), p());
    let n = y(t.value);
    return n.ok
      ? n.value
      : ((this.lastWarning = `Save incompatível (${n.message}); um perfil novo foi criado.`), p());
  }
  save(e) {
    if (!this.storage) return { ok: !1, code: `storage-unavailable`, message: `Armazenamento indisponível.` };
    try {
      return (
        this.storage.setItem(this.key, JSON.stringify(e)),
        (this.storageAvailable = !0),
        { ok: !0, value: void 0 }
      );
    } catch {
      return (
        (this.storageAvailable = !1),
        { ok: !1, code: `storage-failed`, message: `Não foi possível salvar o progresso.` }
      );
    }
  }
};
function v(e) {
  try {
    let t = JSON.parse(e);
    return x(t) ? { ok: !0, value: t } : { ok: !1, code: `not-object`, message: `save não é objeto` };
  } catch {
    return { ok: !1, code: `parse`, message: `JSON inválido` };
  }
}
function y(e) {
  let t = e,
    n = typeof e.saveVersion == `number` ? e.saveVersion : 0;
  if (n > 1) return { ok: !1, code: `future-version`, message: `versão ${n} é mais nova que a suportada` };
  for (; n < 1;) {
    let e = m[n];
    if (!e) return { ok: !1, code: `no-migration`, message: `sem migração a partir da versão ${n}` };
    ((t = e(t)), (n += 1));
  }
  return b({ ...p(), ...t, saveVersion: 1 });
}
function b(e) {
  var t;
  let n = e,
    r = (e) => ({ ok: !1, code: `invalid`, message: e });
  if (!Array.isArray(n.inventory) || (n.inventory.length !== 5 && n.inventory.length !== 30)) return r(`inventário com tamanho inválido`);
  if (!(typeof (t = n.profileLevel) == `number` && Number.isInteger(t) && t >= 1))
    return r(`profileLevel inválido`);
  if (!S(n.profileXp) || !S(n.bankGold)) return r(`valores negativos`);
  if (!Array.isArray(n.unlockedBossPortals)) return r(`unlockedBossPortals inválido`);
  if (!n.unlockedBossPortals.every((e) => Number.isInteger(e) && e >= 1 && e <= 10))
    return r(`índice de portal fora de 1..10`);
  if (!Array.isArray(n.bankItems)) return r(`bankItems inválido`);
  let i = n.equipment;
  if (typeof i != `object` || !i) return r(`equipamento inválido`);
  for (let e of [`helmet`, `armor`, `weapon`, `relic`]) {
    let t = i[e];
    if (t !== null && (typeof t != `object` || !t || typeof t.itemId != `string`))
      return r(`equipamento em formato antigo`);
  }
  return { ok: !0, value: n };
}
function x(e) {
  return typeof e == `object` && !!e && !Array.isArray(e);
}
function S(e) {
  return typeof e == `number` && Number.isFinite(e) && e >= 0;
}
var CITY_MAP = {
  W: 1024,
  H: 1024,
  ground: "assets/city/ground-tiles.png",
  sprites: {},
  props: [],
  floors: {
    1: [
    [352, 32, 320, 32],
    [256, 64, 96, 32],
    [672, 64, 96, 32],
    [224, 96, 64, 32],
    [448, 96, 32, 32],
    [736, 96, 64, 32],
    [192, 128, 32, 32],
    [544, 128, 32, 32],
    [800, 128, 32, 32],
    [160, 160, 32, 32],
    [672, 160, 32, 32],
    [832, 160, 32, 32],
    [128, 192, 32, 32],
    [864, 192, 32, 32],
    [96, 224, 32, 32],
    [224, 224, 32, 32],
    [352, 224, 32, 32],
    [480, 224, 32, 32],
    [896, 224, 32, 32],
    [64, 256, 64, 32],
    [896, 256, 64, 32],
    [64, 288, 32, 32],
    [704, 288, 32, 32],
    [928, 288, 32, 32],
    [64, 320, 32, 32],
    [832, 320, 32, 32],
    [928, 320, 32, 32],
    [32, 352, 32, 32],
    [960, 352, 32, 32],
    [32, 384, 32, 32],
    [224, 384, 32, 32],
    [768, 384, 32, 32],
    [960, 384, 32, 32],
    [32, 416, 32, 32],
    [96, 416, 32, 32],
    [960, 416, 32, 32],
    [32, 448, 32, 32],
    [448, 448, 128, 32],
    [736, 448, 32, 32],
    [960, 448, 32, 32],
    [32, 480, 32, 32],
    [448, 480, 128, 32],
    [736, 480, 32, 32],
    [832, 480, 32, 32],
    [960, 480, 32, 32],
    [32, 512, 32, 32],
    [288, 512, 32, 32],
    [448, 512, 128, 32],
    [960, 512, 32, 32],
    [32, 544, 32, 32],
    [448, 544, 128, 32],
    [960, 544, 32, 32],
    [32, 576, 32, 32],
    [160, 576, 32, 32],
    [896, 576, 32, 32],
    [960, 576, 32, 32],
    [32, 608, 32, 32],
    [960, 608, 32, 32],
    [32, 640, 32, 32],
    [800, 640, 32, 32],
    [960, 640, 32, 32],
    [64, 672, 32, 32],
    [160, 672, 32, 32],
    [928, 672, 32, 32],
    [64, 704, 32, 32],
    [928, 704, 32, 32],
    [64, 736, 64, 32],
    [896, 736, 64, 32],
    [96, 768, 32, 32],
    [608, 768, 32, 32],
    [768, 768, 32, 32],
    [896, 768, 32, 32],
    [128, 800, 32, 32],
    [416, 800, 32, 32],
    [512, 800, 32, 32],
    [864, 800, 32, 32],
    [160, 832, 32, 32],
    [320, 832, 32, 32],
    [832, 832, 32, 32],
    [192, 864, 32, 32],
    [800, 864, 32, 32],
    [224, 896, 64, 32],
    [544, 896, 32, 32],
    [736, 896, 64, 32],
    [256, 928, 96, 32],
    [672, 928, 96, 32],
    [352, 960, 320, 32],
    ],
    2: [
    [352, 32, 320, 32],
    [256, 64, 96, 32],
    [672, 64, 96, 32],
    [224, 96, 64, 32],
    [448, 96, 32, 32],
    [736, 96, 64, 32],
    [192, 128, 32, 32],
    [544, 128, 32, 32],
    [800, 128, 32, 32],
    [160, 160, 32, 32],
    [672, 160, 32, 32],
    [832, 160, 32, 32],
    [128, 192, 32, 32],
    [864, 192, 32, 32],
    [96, 224, 32, 32],
    [224, 224, 32, 32],
    [352, 224, 32, 32],
    [480, 224, 32, 32],
    [896, 224, 32, 32],
    [64, 256, 64, 32],
    [896, 256, 64, 32],
    [64, 288, 32, 32],
    [704, 288, 32, 32],
    [928, 288, 32, 32],
    [64, 320, 32, 32],
    [832, 320, 32, 32],
    [928, 320, 32, 32],
    [32, 352, 32, 32],
    [960, 352, 32, 32],
    [32, 384, 32, 32],
    [224, 384, 32, 32],
    [768, 384, 32, 32],
    [960, 384, 32, 32],
    [32, 416, 32, 32],
    [96, 416, 32, 32],
    [960, 416, 32, 32],
    [32, 448, 32, 32],
    [448, 448, 128, 32],
    [736, 448, 32, 32],
    [960, 448, 32, 32],
    [32, 480, 32, 32],
    [448, 480, 128, 32],
    [736, 480, 32, 32],
    [832, 480, 32, 32],
    [960, 480, 32, 32],
    [32, 512, 32, 32],
    [288, 512, 32, 32],
    [448, 512, 128, 32],
    [960, 512, 32, 32],
    [32, 544, 32, 32],
    [448, 544, 128, 32],
    [960, 544, 32, 32],
    [32, 576, 32, 32],
    [160, 576, 32, 32],
    [896, 576, 32, 32],
    [960, 576, 32, 32],
    [32, 608, 32, 32],
    [960, 608, 32, 32],
    [32, 640, 32, 32],
    [800, 640, 32, 32],
    [960, 640, 32, 32],
    [64, 672, 32, 32],
    [160, 672, 32, 32],
    [928, 672, 32, 32],
    [64, 704, 32, 32],
    [928, 704, 32, 32],
    [64, 736, 64, 32],
    [896, 736, 64, 32],
    [96, 768, 32, 32],
    [608, 768, 32, 32],
    [768, 768, 32, 32],
    [896, 768, 32, 32],
    [128, 800, 32, 32],
    [416, 800, 32, 32],
    [512, 800, 32, 32],
    [864, 800, 32, 32],
    [160, 832, 32, 32],
    [320, 832, 32, 32],
    [832, 832, 32, 32],
    [192, 864, 32, 32],
    [800, 864, 32, 32],
    [224, 896, 64, 32],
    [544, 896, 32, 32],
    [736, 896, 64, 32],
    [256, 928, 96, 32],
    [672, 928, 96, 32],
    [352, 960, 320, 32],
    ],
    3: [
    [352, 32, 320, 32],
    [256, 64, 96, 32],
    [672, 64, 96, 32],
    [224, 96, 64, 32],
    [448, 96, 32, 32],
    [736, 96, 64, 32],
    [192, 128, 32, 32],
    [544, 128, 32, 32],
    [800, 128, 32, 32],
    [160, 160, 32, 32],
    [672, 160, 32, 32],
    [832, 160, 32, 32],
    [128, 192, 32, 32],
    [864, 192, 32, 32],
    [96, 224, 32, 32],
    [224, 224, 32, 32],
    [352, 224, 32, 32],
    [480, 224, 32, 32],
    [896, 224, 32, 32],
    [64, 256, 64, 32],
    [896, 256, 64, 32],
    [64, 288, 32, 32],
    [704, 288, 32, 32],
    [928, 288, 32, 32],
    [64, 320, 32, 32],
    [832, 320, 32, 32],
    [928, 320, 32, 32],
    [32, 352, 32, 32],
    [960, 352, 32, 32],
    [32, 384, 32, 32],
    [224, 384, 32, 32],
    [768, 384, 32, 32],
    [960, 384, 32, 32],
    [32, 416, 32, 32],
    [96, 416, 32, 32],
    [960, 416, 32, 32],
    [32, 448, 32, 32],
    [448, 448, 128, 32],
    [736, 448, 32, 32],
    [960, 448, 32, 32],
    [32, 480, 32, 32],
    [448, 480, 128, 32],
    [736, 480, 32, 32],
    [832, 480, 32, 32],
    [960, 480, 32, 32],
    [32, 512, 32, 32],
    [288, 512, 32, 32],
    [448, 512, 128, 32],
    [960, 512, 32, 32],
    [32, 544, 32, 32],
    [448, 544, 128, 32],
    [960, 544, 32, 32],
    [32, 576, 32, 32],
    [160, 576, 32, 32],
    [896, 576, 32, 32],
    [960, 576, 32, 32],
    [32, 608, 32, 32],
    [960, 608, 32, 32],
    [32, 640, 32, 32],
    [800, 640, 32, 32],
    [960, 640, 32, 32],
    [64, 672, 32, 32],
    [160, 672, 32, 32],
    [928, 672, 32, 32],
    [64, 704, 32, 32],
    [928, 704, 32, 32],
    [64, 736, 64, 32],
    [896, 736, 64, 32],
    [96, 768, 32, 32],
    [608, 768, 32, 32],
    [768, 768, 32, 32],
    [896, 768, 32, 32],
    [128, 800, 32, 32],
    [416, 800, 32, 32],
    [512, 800, 32, 32],
    [864, 800, 32, 32],
    [160, 832, 32, 32],
    [320, 832, 32, 32],
    [832, 832, 32, 32],
    [192, 864, 32, 32],
    [800, 864, 32, 32],
    [224, 896, 64, 32],
    [544, 896, 32, 32],
    [736, 896, 64, 32],
    [256, 928, 96, 32],
    [672, 928, 96, 32],
    [352, 960, 320, 32],
    ],
  },
  stairs: [],
  spawn: [528, 688],
  fountain: [528, 528],
  portal: [496, 240],
  trainer: [240, 400],
  merchant: [784, 400],
  banker: [528, 816],
  stall: [752, 480],
  boss: [[912, 592], [784, 784], [560, 912], [336, 848], [176, 688], [112, 432], [240, 240], [464, 112], [688, 176], [848, 336]],
};
var C = { parentId: `game-root`, backgroundColor: `#0d0f1a` },
  w = { width: CITY_MAP.W, depth: CITY_MAP.H, projectionY: 1, maxRise: 40, bottomPad: 0, edgeMargin: 16 },
  T = {
    speed: 165,
    radius: 13,
    height: 46,
    dashSpeed: 520,
    dashDuration: 0.16,
    dashCooldown: 1.1,
    bobAmplitude: 2.2,
    bobFrequency: 11,
  },
  E = { visibleWidth: 720, visibleHeight: 460, minZoom: 0.7, maxZoom: 2.4, followLerp: 0.12 },
  D = { radius: 52 },
  O = CITY_MAP.floors[1].map(([x, y, w, h]) => ({ x, y, w, h })),
  k = { x: CITY_MAP.fountain[0], y: CITY_MAP.fountain[1], radius: 40 },
  A = [],
  j = [300, 460, 620, 780, 940],
  M = {
    1: { x: CITY_MAP.boss[0][0], y: CITY_MAP.boss[0][1], standX: CITY_MAP.boss[0][0] },
    2: { x: CITY_MAP.boss[1][0], y: CITY_MAP.boss[1][1], standX: CITY_MAP.boss[1][0] },
    3: { x: CITY_MAP.boss[2][0], y: CITY_MAP.boss[2][1], standX: CITY_MAP.boss[2][0] },
    4: { x: CITY_MAP.boss[3][0], y: CITY_MAP.boss[3][1], standX: CITY_MAP.boss[3][0] },
    5: { x: CITY_MAP.boss[4][0], y: CITY_MAP.boss[4][1], standX: CITY_MAP.boss[4][0] },
    6: { x: CITY_MAP.boss[5][0], y: CITY_MAP.boss[5][1], standX: CITY_MAP.boss[5][0] },
    7: { x: CITY_MAP.boss[6][0], y: CITY_MAP.boss[6][1], standX: CITY_MAP.boss[6][0] },
    8: { x: CITY_MAP.boss[7][0], y: CITY_MAP.boss[7][1], standX: CITY_MAP.boss[7][0] },
    9: { x: CITY_MAP.boss[8][0], y: CITY_MAP.boss[8][1], standX: CITY_MAP.boss[8][0] },
    10: { x: CITY_MAP.boss[9][0], y: CITY_MAP.boss[9][1], standX: CITY_MAP.boss[9][0] },
  },
  N = [
    { id: `main-portal`, kind: `main-portal`, x: CITY_MAP.portal[0], y: CITY_MAP.portal[1], solid: { w: 32, h: 32 } },
    { id: `npc-trainer`, kind: `npc-trainer`, x: CITY_MAP.trainer[0], y: CITY_MAP.trainer[1], solid: { w: 32, h: 32 } },
    { id: `npc-merchant`, kind: `npc-merchant`, x: CITY_MAP.merchant[0], y: CITY_MAP.merchant[1], solid: { w: 32, h: 32 } },
    { id: `npc-banker`, kind: `npc-banker`, x: CITY_MAP.banker[0], y: CITY_MAP.banker[1], solid: { w: 32, h: 32 } },
    { id: `stall`, kind: `stall`, x: CITY_MAP.stall[0], y: CITY_MAP.stall[1], solid: { w: 32, h: 64 } },
  ],
  P = [
    { id: `main-portal`, label: `Portal de expedição`, x: CITY_MAP.portal[0], y: CITY_MAP.portal[1] },
    { id: `trainer`, label: `Treinador de classes`, x: CITY_MAP.trainer[0], y: CITY_MAP.trainer[1] },
    { id: `shop`, label: `Mercador`, x: CITY_MAP.merchant[0], y: CITY_MAP.merchant[1] },
    { id: `bank`, label: `Banco`, x: CITY_MAP.banker[0], y: CITY_MAP.banker[1] },
    ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((e) => ({
      id: `boss-portal-${e}`,
      label: `Portal do chefe ${e}`,
      x: M[e].standX,
      y: M[e].y,
    })),
  ];
function F(e, t, n, r) {
  return { x: e - n / 2, y: t - r / 2, w: n, h: r };
}
function I(e, t, n) {
  let r = (function (e, t, n) {
      return { x: Math.min(Math.max(e, n.x), n.x + n.w), y: Math.min(Math.max(t, n.y), n.y + n.h) };
    })(e.x, e.y, n),
    i = e.x - r.x,
    a = e.y - r.y,
    o = i * i + a * a;
  if (o >= t * t) return e;
  if (o > 1e-9) {
    let n = Math.sqrt(o),
      r = t - n;
    return { x: e.x + (i / n) * r, y: e.y + (a / n) * r };
  }
  let s = e.x - n.x,
    c = n.x + n.w - e.x,
    l = e.y - n.y,
    u = n.y + n.h - e.y,
    d = Math.min(s, c, l, u);
  return d === s
    ? { x: n.x - t, y: e.y }
    : d === c
      ? { x: n.x + n.w + t, y: e.y }
      : d === l
        ? { x: e.x, y: n.y - t }
        : { x: e.x, y: n.y + n.h + t };
}
function L(e, t, n) {
  return {
    x: Math.min(Math.max(e.x, n.minX + t), n.maxX - t),
    y: Math.min(Math.max(e.y, n.minY + t), n.maxY - t),
  };
}
function postAnchors() {
  const SX = w.width / 2,
    SY = w.depth / 2 + 24,
    out = [];
  for (let k = 0; k < 6; k++) {
    const ang = (k * Math.PI) / 3;
    out.push({
      x: SX + Math.round(380 * Math.cos(ang)),
      y: SY + Math.round(380 * 0.55 * Math.sin(ang)),
    });
  }
  return out;
}
function R(f) {
  let e = postAnchors().map((p) => F(p.x, p.y - 7, 22, 14));
  for (let t of N) t.solid && t.kind !== `fountain` && e.push(F(t.x, t.y, t.solid.w, t.solid.h));
  for (let [t, n] of Object.entries(M)) e.push(F(n.x, n.y, 32, 32));
  return e;
}
function z() {
  let e = w.edgeMargin;
  return { minX: e, minY: e, maxX: w.width - e, maxY: w.depth - e };
}
function B() {
  return P.map((e) => ({ id: e.id, label: e.label, x: e.x, y: e.y }));
}
var V = class {
  id = `world`;
  ctx = null;
  unsubscribers = [];
  portalListeners = new Set();
  moveInput = { x: 0, y: 0 };
  init(e) {
    ((this.ctx = e),
      this.unsubscribers.push(e.bus.on(`boss:portal-unlocked`, ({ portal: e }) => this.emitPortal(e, !0))));
  }
  destroy() {
    for (let e of this.unsubscribers) e();
    ((this.unsubscribers = []),
      this.portalListeners.clear(),
      (this.moveInput = { x: 0, y: 0 }),
      (this.ctx = null));
  }
  onBossPortalChange(e) {
    return (this.portalListeners.add(e), () => this.portalListeners.delete(e));
  }
  isBossPortalUnlocked(e) {
    return this.requireCtx().store.getProfile().unlockedBossPortals.includes(e);
  }
  enterScene(e) {
    this.requireCtx().bus.emit(`scene:change`, { scene: e });
  }
  interact(e) {
    this.requireCtx().bus.emit(`world:interact`, { point: e });
  }
  setMoveInput(e, t) {
    this.moveInput = { x: H(e), y: H(t) };
  }
  getMoveInput() {
    return this.moveInput;
  }
  getInteractionAnchors() {
    return B();
  }
  getSolids() {
    return R();
  }
  getWalkBounds() {
    return z();
  }
  emitPortal(e, t) {
    for (let n of [...this.portalListeners]) n(e, t);
  }
  requireCtx() {
    if (!this.ctx) throw Error(`WorldModule usado antes de init().`);
    return this.ctx;
  }
};
function H(e) {
  return Number.isFinite(e) ? Math.max(-1, Math.min(1, e)) : 0;
}
var U = {
  ink: 855834,
  night: 1777459,
  charcoal: 2762288,
  stone: 4866120,
  stoneDark: 3485239,
  stoneLight: 6181209,
  road: 5982780,
  roadDark: 4667951,
  roadLight: 7561552,
  plaza: 6443868,
  grass: 3095859,
  grassLight: 4018240,
  wood: 7031342,
  woodDark: 4139547,
  roof: 3879744,
  roofLight: 5326682,
  copper: 0xc9823a,
  gold: 0xf2c46b,
  warm: 0xffb56b,
  violet: 8015044,
  violetLight: 0xb08cff,
  cyan: 5887208,
  iron: 2829109,
  cloth: 9187132,
  white: 0xffffff,
  classVanguard: 0xc9823a,
  classReaper: 0x9b5ed8,
  classArcanist: 5887208,
};
function W(e, t) {
  let n = Math.round(((e >> 16) & 255) * t),
    r = Math.round(((e >> 8) & 255) * t),
    i = Math.round((e & 255) * t);
  return (Math.min(255, n) << 16) | (Math.min(255, r) << 8) | Math.min(255, i);
}
function G(e, t) {
  let n = (e) => Math.round(e + (255 - e) * t),
    r = n((e >> 16) & 255),
    i = n((e >> 8) & 255),
    a = n(e & 255);
  return (r << 16) | (i << 8) | a;
}
function ee(e) {
  let t = e >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let e = t;
    return (
      (e = Math.imul(e ^ (e >>> 15), e | 1)),
      (((e ^= e + Math.imul(e ^ (e >>> 7), e | 61)) ^ (e >>> 14)) >>> 0) / 4294967296
    );
  };
}
function K(e, t, n, r) {
  let i = Math.ceil(n.left + n.right),
    a = Math.ceil(n.top + n.bottom);
  if (!e.textures.exists(t)) {
    let o = e.make.graphics({ x: 0, y: 0 }, !1);
    (r(o, n.left, n.top), o.generateTexture(t, i, a), o.destroy());
  }
  return { key: t, originX: n.left / i, originY: n.top / a, width: i, height: a };
}
function te(e, t = `fx-glow`) {
  if (e.textures.exists(t)) return t;
  let n = e.textures.createCanvas(t, 128, 128);
  if (!n) return t;
  let r = n.getContext(),
    i = r.createRadialGradient(64, 64, 0, 64, 64, 64);
  return (
    i.addColorStop(0, `rgba(255,255,255,1)`),
    i.addColorStop(0.35, `rgba(255,255,255,0.45)`),
    i.addColorStop(1, `rgba(255,255,255,0)`),
    (r.fillStyle = i),
    r.fillRect(0, 0, 128, 128),
    n.refresh(),
    t
  );
}
function ne(e, t = `fx-shadow`) {
  if (e.textures.exists(t)) return t;
  let n = e.textures.createCanvas(t, 128, 128);
  if (!n) return t;
  let r = n.getContext(),
    i = r.createRadialGradient(64, 64, 0, 64, 64, 64);
  return (
    i.addColorStop(0, `rgba(0,0,0,0.85)`),
    i.addColorStop(0.6, `rgba(0,0,0,0.35)`),
    i.addColorStop(1, `rgba(0,0,0,0)`),
    (r.fillStyle = i),
    r.fillRect(0, 0, 128, 128),
    n.refresh(),
    t
  );
}
function re(e, t = `fx-vignette`) {
  if (e.textures.exists(t)) return t;
  let n = e.textures.createCanvas(t, 512, 512);
  if (!n) return t;
  let r = n.getContext(),
    i = r.createRadialGradient(256, 256, 143.36, 256, 256, 368.64);
  return (
    i.addColorStop(0, `rgba(0,0,0,0)`),
    i.addColorStop(1, `rgba(5,4,12,0.78)`),
    (r.fillStyle = i),
    r.fillRect(0, 0, 512, 512),
    n.refresh(),
    t
  );
}
function ie(e, t, n = 0) {
  return { x: e, y: t * w.projectionY - n };
}
function q(e) {
  return e * w.projectionY;
}
function ae() {
  let e = -w.maxRise,
    t = ie(0, w.depth).y + w.bottomPad;
  return { x: 0, y: e, width: w.width, height: t - e };
}
var J = w.projectionY,
  Y = 80,
  X = -1e3,
  oe = -850;
function se(e) {
  let t = ee(7),
    n = w.width / Y,
    r = w.depth / Y;
  for (let i = 0; i < r; i += 1)
    for (let r = 0; r < n; r += 1) {
      (e.fillStyle(U.stone, 1), e.fillRect(r * Y, i * Y * J, Y, Y * J));
      let n = t();
      (n < 0.35
        ? (e.fillStyle(U.stoneLight, 0.22), e.fillRect(r * Y + 2, i * Y * J + 1, 76, Y * J - 2))
        : n < 0.6 && (e.fillStyle(U.stoneDark, 0.3), e.fillRect(r * Y + 2, i * Y * J + 1, 76, Y * J - 2)),
        e.lineStyle(1, U.ink, 0.22),
        e.lineBetween(r * Y, i * Y * J, (r + 1) * Y, i * Y * J),
        e.lineBetween(r * Y, i * Y * J, r * Y, (i + 1) * Y * J));
    }
  for (let n = 0; n < 1400; n += 1) {
    (e.fillStyle(n % 3 ? U.ink : U.stoneLight, 0.08 + t() * 0.12),
      e.fillRect(t() * w.width, t() * w.depth * J, 2 + t() * 3, 1 + t() * 2));
  }
  for (let n = 0; n < 140; n += 1) {
    let n = t() * w.width,
      r = t() * w.depth * J;
    (e.fillStyle(t() > 0.5 ? U.stoneLight : U.ink, 0.12 + t() * 0.16),
      e.fillEllipse(n, r, 10 + t() * 26, 4 + t() * 8));
  }
  for (let [t, n, r] of [
    [470, 560, 70],
    [1130, 700, 90],
    [560, 1080, 60],
    [1060, 1080, 70],
  ])
    (e.fillStyle(U.grass, 0.95),
      e.fillEllipse(t, n * J, r * 2, r * 0.7),
      e.fillStyle(U.grassLight, 0.7),
      e.fillEllipse(t - 8, n * J - 2, r, r * 0.35));
  for (let t of O) {
    (e.fillStyle(U.road, 1),
      e.fillRect(t.x, t.y * J, t.w, t.h * J),
      e.fillStyle(U.roadLight, 0.6),
      e.fillRect(t.x, t.y * J, t.w, 2),
      e.fillStyle(U.roadDark, 0.7),
      e.fillRect(t.x, (t.y + t.h) * J - 3, t.w, 3),
      e.lineStyle(1, U.roadDark, 0.5));
    for (let n = t.x; n < t.x + t.w; n += 22) e.lineBetween(n, t.y * J, n + 4, (t.y + t.h) * J);
  }
  let i = k.x,
    a = k.y * J;
  (e.fillStyle(U.plaza, 1),
    e.fillEllipse(i, a, k.radius * 2, k.radius * J * 2),
    e.lineStyle(2, U.copper, 0.45),
    e.strokeEllipse(i, a, k.radius * 1.5, k.radius * J * 1.5),
    e.lineStyle(1, U.copper, 0.25),
    e.strokeEllipse(i, a, k.radius * 1.2, k.radius * J * 1.2));
  for (let t = 0; t < 12; t += 1) {
    let n = (t / 12) * Math.PI * 2,
      r = k.radius * 1.5,
      o = k.radius * 1.62;
    (e.lineStyle(2, U.copper, 0.5),
      e.lineBetween(
        i + Math.cos(n) * r,
        a + Math.sin(n) * r * J,
        i + Math.cos(n) * o,
        a + Math.sin(n) * o * J,
      ));
  }
}
var ce = 22,
  le = 58,
  ue = 20,
  de = {
    hall: { wall: 6969955, roof: U.roof, trim: U.violet, door: 2759958 },
    tavern: { wall: 8016437, roof: 4861730, trim: U.copper, door: 2759184 },
    house: { wall: 7166546, roof: 4010304, trim: U.cloth, door: 2759958 },
    smith: { wall: 5063752, roof: 3025456, trim: U.copper, door: 1971988 },
    bank: { wall: 8220258, roof: 3093574, trim: U.gold, door: 2234900 },
    workshop: { wall: 5981750, roof: 3814208, trim: U.copper, door: 2431763 },
    warehouse: { wall: 4934226, roof: 3092282, trim: U.gold, door: 1908005 },
  };
function et(e) {
  return { left: ce, right: e.w + ce, top: e.z + e.h * 0.5 + le, bottom: ue };
}
function tt(e, t, n, r) {
  let i = de[t.style],
    { w: a, h: o, z: s } = t,
    c = r,
    l = c - s,
    u = l - o * 0.5,
    d = n,
    f = ee(t.w * 31 + t.h * 7 + t.z);
  (e.fillStyle(U.ink, 0.3),
    e.fillEllipse(d + a / 2 + 8, c + 2, a * 1.2, o * 0.5 + 16),
    e.fillStyle(U.ink, 0.22),
    e.fillEllipse(d + a / 2 + 12, c + 4, a * 1.4, o * 0.5 + 24),
    e.fillStyle(i.wall, 1),
    e.fillRect(d, l, a, s),
    e.fillStyle(W(i.wall, 0.7), 1),
    e.fillRect(d, c - s * 0.22, a, s * 0.22));
  for (let t = l + 16; t < c - 6; t += 16)
    (e.lineStyle(1, W(i.wall, 0.6), 0.45), e.lineBetween(d, t, d + a, t));
  (e.fillStyle(G(i.wall, 0.3), 0.9),
    e.fillRect(d, l, a, 3),
    e.fillStyle(i.trim, 0.9),
    e.fillRect(d, c - 3, a, 3),
    e.fillStyle(i.roof, 1),
    e.fillRect(d - 6, u, a + 12, l - u + 4));
  for (let t = u + 5; t < l; t += 5)
    (e.lineStyle(1, W(i.roof, 0.6), 0.35), e.lineBetween(d - 6, t, d + a + 6, t));
  (e.fillStyle(G(i.roof, 0.3), 1),
    e.fillRect(d - 6, u, a + 12, 3),
    e.fillStyle(U.ink, 0.45),
    e.fillRect(d - 6, l - 1, a + 12, 2));
  let p = d + a / 2 - 12,
    m = c - 36;
  (e.fillStyle(i.door, 1),
    e.fillRect(p, m + 12, 24, 24),
    e.fillCircle(p + 12, m + 12, 12),
    e.fillStyle(U.warm, 0.2),
    e.fillEllipse(p + 12, c + 2, 42, 8),
    e.fillStyle(U.gold, 1),
    e.fillCircle(p - 8, m + 10, 3),
    e.fillCircle(p + 24 + 8, m + 10, 3));
  let h = Math.max(2, Math.floor((a - 24) / 44)),
    g = Math.min(26, s * 0.3),
    _ = l + s * 0.26,
    v = (a - h * 16) / (h + 1);
  for (let n = 0; n < h; n += 1) {
    let r = d + v + n * (16 + v);
    if (r + 16 > p - 6 && r < p + 24 + 6) continue;
    let a = f() > 0.25;
    if (
      (e.fillStyle(U.ink, 0.8),
      e.fillRect(r - 2, _ - 2, 20, g + 4),
      e.fillStyle(a ? U.gold : 2832981, a ? 0.92 : 0.9),
      e.fillRect(r, _, 16, g),
      e.fillStyle(W(i.wall, 0.5), 1),
      e.fillRect(r + 8 - 0.5, _, 1, g),
      e.fillRect(r, _ + g / 2 - 0.5, 16, 1),
      t.style === `house`)
    ) {
      (e.fillStyle(4156234, 1), e.fillRect(r - 3, _ + g + 2, 22, 3), e.fillStyle(0xc86b9b, 0.9));
      for (let t = 0; t < 4; t += 1) e.fillCircle(r + 1 + t * 4.5, _ + g + 1, 1.6);
    }
  }
  nt(e, t, i, { x0: d, w: a, h: o, z: s, wallTop: l, roofBack: u, fy: c });
}
function nt(e, t, n, r) {
  let { x0: i, w: a, wallTop: o, roofBack: s, fy: c } = r;
  switch (t.style) {
    case `hall`:
      for (let t = 0; t < Math.floor(a / 18); t += 1)
        (e.fillStyle(U.roof, 1), e.fillRect(i + 6 + t * 18, s - 7, 10, 8));
      for (let t of [i + 26, i + a - 40])
        (e.fillStyle(U.gold, 1),
          e.fillRect(t - 1, o + 6, 2, 3),
          e.fillStyle(U.violet, 1),
          e.fillRect(t, o + 9, 14, 40),
          e.fillStyle(U.copper, 0.9),
          e.fillCircle(t + 7, o + 26, 4));
      break;
    case `tavern`:
      (e.lineStyle(1, U.iron, 1),
        e.lineBetween(i + a - 18, o + 10, i + a - 56, o + 10),
        e.fillStyle(U.woodDark, 1),
        e.fillRect(i + a - 58, o + 22, 32, 18),
        e.fillStyle(U.copper, 1),
        e.fillRect(i + a - 48, o + 26, 9, 10),
        e.fillCircle(i + a - 36, o + 31, 3));
      break;
    case `smith`: {
      let t = i + a * 0.72;
      (e.fillStyle(U.stoneDark, 1),
        e.fillRect(t, s - 24, 16, 34),
        e.fillStyle(U.ink, 0.5),
        e.fillRect(t - 2, s - 25, 20, 3),
        e.fillStyle(U.charcoal, 0.4),
        e.fillCircle(t + 8, s - 32, 7),
        e.fillCircle(t + 10, s - 42, 9),
        e.fillStyle(0xff7a2e, 0.35),
        e.fillEllipse(i + 14, c - 12, 34, 14));
      break;
    }
    case `bank`:
      for (let t = 0; t < 4; t += 1) {
        let s = i + 10 + (t * (a - 28)) / 3;
        (e.fillStyle(G(n.wall, 0.18), 1),
          e.fillRect(s, o + 4, 8, r.z - 8),
          e.fillStyle(U.ink, 0.3),
          e.fillRect(s + 6, o + 4, 2, r.z - 8));
      }
      (e.fillStyle(U.gold, 1),
        e.fillRect(i + a / 2 - 18, o + 6, 36, 14),
        e.fillStyle(U.woodDark, 1),
        e.fillRect(i + a / 2 - 14, o + 9, 28, 8),
        e.fillStyle(U.gold, 1),
        e.fillCircle(i + a / 2, o + 13, 2.5));
      break;
    case `workshop`:
      for (let t = 0; t * 12 < a; t += 1)
        (e.fillStyle(t % 2 == 0 ? U.copper : U.cloth, 0.92), e.fillRect(i + t * 12, o + 8, 12, 14));
      (e.fillStyle(U.ink, 0.35), e.fillRect(i, o + 22, a, 3));
      break;
    case `warehouse`:
      (e.fillStyle(2894902, 1), e.fillRect(i + a * 0.12, c - 52, a * 0.2, 52), e.lineStyle(1, U.ink, 0.6));
      for (let t = c - 48; t < c - 2; t += 6) e.lineBetween(i + a * 0.12, t, i + a * 0.32, t);
      (e.fillStyle(U.wood, 1),
        e.fillRect(i + a * 0.72, c - 18, 18, 18),
        e.fillRect(i + a * 0.72 + 3, c - 34, 16, 16),
        e.lineStyle(1, U.woodDark, 0.8),
        e.lineBetween(i + a * 0.72, c - 9, i + a * 0.72 + 18, c - 9));
  }
}
function rt(e, t, n) {
  (e.fillStyle(U.ink, 0.35),
    e.fillEllipse(t, n + 2, 46, 14),
    e.fillStyle(U.woodDark, 1),
    e.fillRect(t - 4, n - 30, 8, 30));
  let r = [
    [t, n - 44, 26, 3037768],
    [t - 12, n - 36, 18, 2311994],
    [t + 12, n - 36, 18, 2311994],
    [t, n - 56, 18, 3037768],
  ];
  for (let [t, n, i, a] of r) (e.fillStyle(a, 1), e.fillCircle(t, n, i));
  (e.fillStyle(5212780, 0.6), e.fillCircle(t - 8, n - 58, 7), e.fillCircle(t - 14, n - 46, 5));
}
function it(e, t, n) {
  (e.fillStyle(U.ink, 0.3),
    e.fillEllipse(t, n + 1, 16, 5),
    e.fillStyle(U.iron, 1),
    e.fillRect(t - 2, n - 54, 4, 54),
    e.fillRect(t - 5, n - 4, 10, 6),
    e.fillStyle(U.iron, 1),
    e.fillRect(t - 7, n - 64, 14, 3),
    e.fillStyle(U.gold, 1),
    e.fillRect(t - 5, n - 61, 10, 12));
}
function at(e, t, n) {
  (e.fillStyle(U.ink, 0.35),
    e.fillEllipse(t + 6, n + 4, 110, 48),
    e.fillStyle(U.stoneLight, 1),
    e.fillEllipse(t, n, 96, 44),
    e.fillStyle(3886991, 0.9),
    e.fillEllipse(t, n, 82, 34),
    e.fillStyle(U.cyan, 0.45),
    e.fillEllipse(t - 10, n - 4, 30, 8),
    e.fillStyle(U.stone, 1),
    e.fillRect(t - 5, n - 30, 10, 30),
    e.fillStyle(U.stoneLight, 1),
    e.fillEllipse(t, n - 30, 40, 14),
    e.fillStyle(U.cyan, 0.8),
    e.fillEllipse(t, n - 32, 30, 8));
}
function ot(e, t, n) {
  (e.fillStyle(U.ink, 0.35),
    e.fillEllipse(t, n + 1, 26, 8),
    e.fillStyle(U.wood, 1),
    e.fillRect(t - 10, n - 20, 20, 20),
    e.lineStyle(1, U.woodDark, 1),
    e.lineBetween(t - 10, n - 13, t + 10, n - 13),
    e.lineBetween(t - 10, n - 7, t + 10, n - 7));
}
function st(e, t, n) {
  (e.fillStyle(U.grass, 1), e.fillEllipse(t, n, 36, 14));
  let r = ee(Math.round(t * 13 + n)),
    i = [0xc86b9b, 0xf2c46b, 0x9b5ed8, 0xe7e1ff];
  for (let a = 0; a < 9; a += 1)
    (e.fillStyle(i[a % i.length], 0.95), e.fillCircle(t - 14 + r() * 28, n - 2 + r() * 6, 1.8));
}
function ct(e, t, n) {
  (e.fillStyle(U.ink, 0.35),
    e.fillEllipse(t, n + 2, 64, 16),
    e.fillStyle(U.woodDark, 1),
    e.fillRect(t - 3, n - 30, 3, 30),
    e.fillRect(t + 24, n - 30, 3, 30),
    e.fillStyle(U.wood, 1),
    e.fillRect(t - 26, n - 16, 52, 16),
    e.fillStyle(U.gold, 1));
  for (let r = 0; r < 4; r += 1) e.fillCircle(t - 18 + r * 12, n - 10, 2.5);
  for (let r = 0; r < 6; r += 1)
    (e.fillStyle(r % 2 == 0 ? U.copper : U.cloth, 1), e.fillRect(t - 28 + r * 10, n - 44, 10, 14));
}
var lt = {
  player: { robe: 2764106, accent: U.classVanguard, hat: `hood`, prop: `sword` },
  trainer: { robe: U.violet, accent: U.cyan, hat: `pointed`, prop: `staff` },
  merchant: { robe: 8014378, accent: U.copper, hat: `cap`, prop: `apron` },
  banker: { robe: 1908521, accent: U.gold, hat: `top`, prop: `ledger` },
};
function ut(e, t, n, r) {
  (e.fillStyle(U.ink, 0.4),
    e.fillEllipse(t, n + 2, 28, 9),
    r.prop === `sword` && (e.lineStyle(2, U.violetLight, 0.95), e.lineBetween(t - 8, n - 26, t - 14, n - 56)),
    e.fillStyle(r.robe, 1),
    e.fillPoints(
      [
        { x: t - 12, y: n },
        { x: t + 12, y: n },
        { x: t + 8, y: n - 30 },
        { x: t - 8, y: n - 30 },
      ],
      !0,
    ),
    e.lineStyle(2, U.ink, 0.85).strokePoints(
      [
        { x: t - 12, y: n },
        { x: t + 12, y: n },
        { x: t + 8, y: n - 30 },
        { x: t - 8, y: n - 30 },
      ],
      !0,
    ),
    e.fillStyle(W(r.robe, 0.6), 0.9),
    e.fillRect(t - 12, n - 6, 24, 3),
    e.fillStyle(G(r.robe, 0.12), 1),
    e.fillEllipse(t, n - 32, 22, 8),
    e.fillStyle(0x9c7158, 1),
    e.fillCircle(t, n - 40, 7),
    e.fillStyle(0x1a1024, 1),
    e.fillCircle(t - 2.5, n - 41, 1.3),
    e.fillCircle(t + 2.5, n - 41, 1.3),
    e.lineStyle(1, 0x1a1024, 0.9),
    e.beginPath(),
    e.arc(t, n - 37, 2.5, 0.2, Math.PI - 0.2, !1),
    e.strokePath(),
    r.hat === `hood`
      ? (e.fillStyle(r.robe, 1),
        e.fillCircle(t, n - 42, 9),
        e.fillStyle(U.ink, 0.6),
        e.fillCircle(t + 1, n - 40, 5))
      : r.hat === `pointed`
        ? (e.fillStyle(r.robe, 1), e.fillTriangle(t - 9, n - 44, t + 9, n - 44, t, n - 64))
        : r.hat === `cap`
          ? (e.fillStyle(r.accent, 1), e.fillEllipse(t, n - 46, 18, 6), e.fillRect(t - 8, n - 46, 16, 4))
          : (e.fillStyle(U.ink, 1),
            e.fillRect(t - 8, n - 60, 16, 16),
            e.fillRect(t - 12, n - 46, 24, 3),
            e.fillStyle(r.accent, 1),
            e.fillRect(t - 8, n - 49, 16, 2)),
    r.prop === `staff`
      ? (e.lineStyle(2, U.woodDark, 1),
        e.lineBetween(t + 14, n, t + 14, n - 54),
        e.fillStyle(U.cyan, 0.95),
        e.fillCircle(t + 14, n - 58, 4))
      : r.prop === `apron`
        ? (e.fillStyle(r.accent, 0.9), e.fillRect(t - 7, n - 26, 14, 18))
        : r.prop === `ledger`
          ? (e.fillStyle(r.accent, 1),
            e.fillRect(t - 14, n - 20, 8, 10),
            e.lineStyle(1, U.ink, 0.5),
            e.lineBetween(t + 12, n - 30, t + 12, n))
          : r.prop === `sword` && (e.fillStyle(r.accent, 0.85), e.fillRect(t - 9, n - 26, 18, 4)));
}
function dt(e, t, n, r, i) {
  let a = r,
    o = 8 * a,
    s = 70 * a,
    c = 28 * a,
    l = 68 * a;
  if (
    (e.fillStyle(U.ink, 0.35),
    e.fillEllipse(t, n + 2, 52 * a, 12 * a),
    e.fillStyle(U.stoneDark, 1),
    e.fillRect(t - c / 2 - o, n - s, o, s),
    e.fillRect(t + c / 2, n - s, o, s),
    e.fillStyle(U.stoneLight, 1),
    e.fillRect(t - c / 2 - o - 2 * a, n - s - 2, o + 4 * a, 4 * a),
    e.fillRect(t + c / 2 - 2 * a, n - s - 2, o + 4 * a, 4 * a),
    e.fillStyle(i ? 2757714 : 1841698, 1),
    e.fillRect(t - c / 2, n - l, c, l),
    e.fillEllipse(t, n - l, c, c * 0.5),
    i)
  )
    (e.fillStyle(U.violetLight, 0.35),
      e.fillEllipse(t, n - l * 0.5, c * 0.7, l * 0.7),
      e.lineStyle(2 * a, U.violetLight, 0.6),
      e.strokeEllipse(t, n - l * 0.5, c * 0.9, l * 0.9));
  else {
    e.lineStyle(2 * a, U.iron, 0.9);
    for (let r = -2; r <= 2; r += 1) e.lineBetween(t + r * 7 * a, n - l, t + r * 7 * a, n);
    (e.fillStyle(U.gold, 0.85),
      e.fillRect(t - 4 * a, n - l * 0.45, 8 * a, 10 * a),
      e.lineStyle(2 * a, U.gold, 0.85),
      e.strokeCircle(t, n - l * 0.45, 4 * a));
  }
  (e.fillStyle(i ? U.violet : U.iron, 1),
    e.fillRect(t - 10 * a, n - s - 9 * a, 20 * a, 7 * a),
    e.fillStyle(U.ink, 0.35),
    e.fillRect(t - 14 * a, n - 4 * a, 28 * a, 6 * a));
}
function packWall(e, t, n) {
  let Wt = Math.ceil(n.left + n.right),
    Ht = Math.ceil(n.top + n.bottom);
  if (!e.textures.exists(t)) {
    let cv = e.textures.createCanvas(t, Wt, Ht),
      x = cv.getContext(),
      cap = e.textures.get(`pack-wall-cap`).getSourceImage(),
      body = e.textures.get(`pack-wall-body`).getSourceImage(),
      base = e.textures.get(`pack-wall-base`).getSourceImage();
    x.imageSmoothingEnabled = !1;
    for (let yy = cap.height; yy < Ht - base.height; yy += body.height)
      for (let xx = 0; xx < Wt; xx += body.width) x.drawImage(body, xx, yy);
    for (let xx = 0; xx < Wt; xx += cap.width) x.drawImage(cap, xx, 0);
    for (let xx = 0; xx < Wt; xx += base.width) x.drawImage(base, xx, Ht - base.height);
    cv.refresh();
  }
  return { key: t, originX: n.left / Wt, originY: n.top / Ht, width: Wt, height: Ht };
}
function en(e, t) {
  let n = te(e),
    r = [],
    i = [],
    a = (e) => (r.push(e), e),
    o = `city-ground`;
  a(e.add.image(0, 0, `city-ground-map`).setOrigin(0, 0).setDepth(X));
  const SX = w.width / 2,
    SY = w.depth / 2 + 24;
  for (const p of postAnchors()) posteMagico(e, p.x, p.y, p.y, n, a, i);
  a(e.add.image(w.width / 2, w.depth / 2 + 24, `statueImg`).setOrigin(0.5, 1).setScale(2.4).setDepth(w.depth / 2 + 24));
  // Paredes e prédios já vêm da arte Scene Overview: sem desenho procedural.
  for (let t of []) {
    let n = et(t),
      r = packWall(e, `bld-${t.id}`, n),
      i = (t.y + t.h) * J;
    a(
      e.add
        .image(t.x, i, r.key)
        .setOrigin(r.originX, r.originY)
        .setDepth(q(t.y + t.h)),
    );
  }
  for (let t of N) tn(e, t, n, a, i);
  a(e.add.sprite(CITY_MAP.portal[0], CITY_MAP.portal[1] - 40, `portalSwirl`, 0).setScale(3).setDepth(62).play(`portal-spin`));
  let pt = K(e, `prop-tree`, { left: 34, right: 34, top: 88, bottom: 8 }, rt);
  if (!e.textures.exists(`tree-white`)) {
    let src = e.textures.get(`prop-tree`).getSourceImage(),
      c = e.textures.createCanvas(`tree-white`, src.width, src.height),
      x = c.getContext();
    x.drawImage(src, 0, 0);
    x.globalCompositeOperation = `source-atop`;
    x.fillStyle = `rgba(255,255,255,0.72)`;
    x.fillRect(0, 0, src.width, src.height);
    c.refresh();
  }
  let s = new Map();
  for (let t = 1; t <= 10; t += 1) {
    let r = M[t],
      i = K(e, `gate-locked`, { left: 28, right: 28, top: 96, bottom: 8 }, (e, t, n) => dt(e, t, n, 1, !1)),
      o = K(e, `gate-open`, { left: 28, right: 28, top: 96, bottom: 8 }, (e, t, n) => dt(e, t, n, 1, !0)),
      c = r.x,
      u = r.y * J,
      d = a(e.add.image(c, u, i.key).setOrigin(i.originX, i.originY).setDepth(q(r.y))),
      f = a(e.add.image(c, u, o.key).setOrigin(o.originX, o.originY).setDepth(q(r.y)).setVisible(!1)),
      p = a(
        e.add
          .image(c, u - 40, n)
          .setTint(U.violet)
          .setScale(0.8)
          .setAlpha(0)
          .setBlendMode(l.default.BlendModes.ADD)
          .setDepth(q(r.y) + 1),
      ),
      m = a(
        e.add
          .text(c, u - 104, String(t), {
            fontFamily: `Cinzel, Georgia, serif`,
            fontSize: `13px`,
            color: `#f2c46b`,
            stroke: `#0d0f1a`,
            strokeThickness: 3,
          })
          .setOrigin(0.5, 0.5)
          .setDepth(q(r.y) + 2),
      );
    s.set(t, { index: t, x: c, y: r.y, locked: d, opened: f, glow: p, label: m, unlocked: !1 });
  }
  let c = (e) => {
    (e.locked.setVisible(!e.unlocked),
      e.opened.setVisible(e.unlocked),
      e.glow.setVisible(e.unlocked),
      e.label.setColor(e.unlocked ? `#f2c46b` : `#7d7480`));
  };
  for (let e of s.values()) c(e);
  i.push((e) => {
    for (let t of s.values()) {
      if (!t.unlocked) continue;
      let n = 0.45 + 0.25 * Math.sin(e / 420 + t.index);
      t.glow.setAlpha(n);
    }
  });
  let u = K(e, `gate-main`, { left: 60, right: 60, top: 140, bottom: 10 }, (e, t, n) => dt(e, t, n, 1.6, !0)),
    d = N.find((e) => e.kind === `main-portal`),
    f = d?.x ?? 800,
    p = d?.y ?? 118;
  let m = a(
    e.add
      .image(f, p * J - 60, n)
      .setTint(U.violetLight)
      .setScale(2.2)
      .setBlendMode(l.default.BlendModes.ADD)
      .setDepth(q(p) + 1),
  );
  (a(
    e.add
      .text(f, p * J - 150, `EXPEDIÇÃO`, {
        fontFamily: `Cinzel, Georgia, serif`,
        fontSize: `12px`,
        color: `#f2e6ff`,
        stroke: `#0d0f1a`,
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(q(p) + 2),
  ),
    i.push((e) => m.setAlpha(0.5 + 0.2 * Math.sin(e / 360))));
  let h = a(e.add.graphics().setDepth(-849)),
    g = null,
    _ = new Map(t.map((e) => [e.id, e]));
  i.push((e) => {
    if ((h.clear(), !g)) return;
    let t = ie(g.x, g.y),
      n = D.radius * 0.45;
    (h.lineStyle(2, U.gold, 0.5 + 0.3 * Math.sin(e / 200)), h.strokeEllipse(t.x, t.y, n * 2, n * 2 * J));
  });
  let v = (e) => {
    for (let t of i) t(e);
  };
  return {
    setBossPortalUnlocked(e, t) {
      let n = s.get(e);
      n && ((n.unlocked = t), c(n));
    },
    setNearby(e) {
      g = e ? (_.get(e) ?? null) : null;
    },
    update(e) {
      v(e);
    },
    destroy() {
      for (let e of r) e.destroy();
      ((r.length = 0), (i.length = 0));
    },
  };
}
const POSTE = { scale: 0.19, h: 673, flameFromBase: 0.78 };
function posteMagico(e, bx, by, d, glow, add, ups) {
  add(e.add.sprite(bx, by, `poste-medieval`, 0).setOrigin(0.5, 1).setScale(POSTE.scale).setDepth(d));
  const Hs = POSTE.h * POSTE.scale,
    headY = by - POSTE.flameFromBase * Hs,
    luz = (x, y, sx, sy, dep) =>
      add(
        e.add
          .image(x, y, glow)
          .setTint(U.warm)
          .setScale(sx, sy)
          .setAlpha(0)
          .setBlendMode(l.default.BlendModes.ADD)
          .setDepth(dep),
      );
  const pool = luz(bx, by + 2, 2.4, 1, -900),
    beam = luz(bx, by - 40, 0.5, 2.6, d),
    halo = luz(bx, headY, 1.1, 1.1, d + 1),
    core = luz(bx, headY, 0.32, 0.32, d + 2);
  ups.push(() => {
    const p = e.pos || { x: 1e9, y: 1e9 },
      dd = Math.hypot(p.x - bx, p.y - by),
      k = Math.pow(Math.max(0, 1 - dd / 240), 1.5);
    pool.setAlpha(0.03 + 0.25 * k);
    beam.setAlpha(0.02 + 0.12 * k);
    halo.setAlpha(0.04 + 0.5 * k).setScale(0.8 + 0.6 * k);
    core.setAlpha(0.08 + 0.75 * k);
  });
}
function tn(e, t, n, r, i) {
  let a = { x: t.x, y: t.y * J },
    o = q(t.y),
    s = (e) => lt[e],
    c = ``,
    u = { left: 20, right: 20, top: 60, bottom: 8 },
    d = () => void 0,
    f = !1;
  switch (t.kind) {
    case `tree`:
      ((c = `prop-tree`), (u = { left: 34, right: 34, top: 88, bottom: 8 }), (d = rt));
      break;
    case `lamp`: {
      ((c = `prop-lamp`), (u = { left: 12, right: 12, top: 74, bottom: 8 }), (d = it));
      r(
        e.add
          .image(a.x, a.y, n)
          .setTint(U.warm)
          .setScale(3.2, 1.5)
          .setAlpha(0.2)
          .setBlendMode(l.default.BlendModes.ADD)
          .setDepth(-900),
      );
      let s = r(
          e.add
            .image(a.x, a.y - 62, n)
            .setTint(U.warm)
            .setScale(0.9)
            .setAlpha(0.7)
            .setBlendMode(l.default.BlendModes.ADD)
            .setDepth(o + 1),
        ),
        f = t.x * 0.013 + t.y * 0.007;
      i.push((e) => s.setAlpha(0.6 + 0.12 * Math.sin(e / 260 + f)));
      break;
    }
    case `fountain`:
      return;
    case `crate`:
      ((c = `prop-crate`), (u = { left: 12, right: 12, top: 22, bottom: 6 }), (d = ot));
      break;
    case `flowerbed`:
      ((c = `prop-flowers`), (u = { left: 20, right: 20, top: 6, bottom: 6 }), (d = st), (f = !0));
      break;
    case `stall`:
      ((c = `prop-stall`), (u = { left: 40, right: 40, top: 60, bottom: 10 }), (d = ct));
      break;
    case `npc-trainer`:
    case `npc-merchant`:
    case `npc-banker`: {
      let e = s(t.kind.replace(`npc-`, ``));
      ((c = `npc-${t.kind}`), (u = { left: 18, right: 18, top: 68, bottom: 6 }), (d = () => {}));
      break;
    }
    default:
      return;
  }
  let p = K(e, c, u, d),
    m = f ? oe : o;
  if (
    (r(e.add.image(a.x, a.y, p.key).setOrigin(p.originX, p.originY).setDepth(m)),
    t.kind.startsWith(`npc-`) &&
      r(
        e.add
          .sprite(
            a.x,
            a.y,
            { "npc-trainer": `knightIdle`, "npc-merchant": `vikingIdle`, "npc-banker": `koboldIdle` }[t.kind],
            0,
          )
          .setOrigin(0.5, 0.6)
          .setScale({ "npc-trainer": 2, "npc-merchant": 1.9, "npc-banker": 1.15 }[t.kind])
          .setDepth(m)
          .play({ "npc-trainer": `trainer-idle`, "npc-merchant": `merchant-idle`, "npc-banker": `banker-idle` }[t.kind]),
      ),
    t.kind.startsWith(`npc-`) || t.kind === `stall`)
  ) {
    let n = { "npc-trainer": `Treinador`, "npc-merchant": `Mercador`, "npc-banker": `Banco`, stall: `` }[
      t.kind
    ];
    0 &&
      r(
        e.add
          .text(a.x, a.y - 74, n, {
            fontFamily: `Cinzel, Georgia, serif`,
            fontSize: `11px`,
            color: `#f2e6ff`,
            backgroundColor: `#0d0f1ad9`,
            padding: { x: 4, y: 2 },
          })
          .setOrigin(0.5)
          .setDepth(o + 3),
      );
  }
}
var nn = { vanguard: U.classVanguard, reaper: U.classReaper, arcanist: U.classArcanist },
  rn = class {
    sprite;
    shadow;
    classId;
    constructor(e, t, n) {
      ((this.classId = t),
        ne(e),
        (this.shadow = e.add.image(0, 0, `fx-shadow`).setScale(0.55, 0.2).setAlpha(0)));
      let r = an(e, t);
      ((this.sprite = e.add.sprite(0, 0, r.key, 0).setOrigin(r.originX, r.originY).setScale(HERO.scale)),
        this.applyPosition(n, 0));
    }
    setClass(e, t) {
      if (t === this.classId) return;
      this.classId = t;
      let n = an(e, t);
      this.sprite.setTexture(n.key).setOrigin(n.originX, n.originY);
    }
    update(e) {
      let t =
        e.moving && !e.dashing ? Math.abs(Math.sin((e.timeMs / 1e3) * T.bobFrequency)) * T.bobAmplitude : 0;
      let p = ie(e.pos.x, e.pos.y),
        dx = p.x - (this.lastIx ?? p.x),
        dy = p.y - (this.lastIy ?? p.y);
      ((this.lastIx = p.x), (this.lastIy = p.y));
      (this.applyPosition(e.pos, t + (e.stairLift || 0)),
        heroUpdate(this.sprite, dx, dy, !!e.moving && !e.dashing, undefined, e.timeMs),
        this.sprite.setAlpha(e.dashing ? 0.6 : 1));
    }
    destroy() {
      (this.sprite.destroy(), this.shadow.destroy());
    }
    applyPosition(e, t) {
      let n = ie(e.x, e.y),
        r = q(e.y);
      (this.shadow.setPosition(n.x, n.y).setDepth(r - 0.2),
        this.sprite.setPosition(n.x, n.y - t).setDepth(r + 0.1));
    }
  };
function an(e, t) {
  return {
    key: `hero-idle-down`,
    originX: 0.5,
    originY: 0.5,
    width: HERO.fw,
    height: HERO.fh,
  };
}
function on(e, t) {
  let n = Math.hypot(e, t);
  return n < 1e-9 ? { x: 0, y: 0 } : n <= 1 ? { x: e, y: t } : { x: e / n, y: t / n };
}
function sn(e, t, n, r, i, a) {
  let o = { ...e };
  return ((o.x += t.x * n), (o = cn(o, r, i)), (o.y += t.y * n), (o = cn(o, r, i)), L(o, r, a));
}
function cn(e, t, n) {
  let r = e;
  for (let e = 0; e < 2; e += 1) for (let e of n) r = I(r, t, e);
  return r;
}
var ln = class {
  activeLeft = 0;
  cooldownLeft = 0;
  dir = { x: 0, y: 0 };
  isDashing() {
    return this.activeLeft > 0;
  }
  cooldownRemaining() {
    return this.cooldownLeft;
  }
  tryStart(e, t) {
    if (this.cooldownLeft > 0 || this.activeLeft > 0) return !1;
    let n = Math.hypot(e.x, e.y) > 0 ? e : t,
      r = on(n.x, n.y);
    return r.x === 0 && r.y === 0
      ? !1
      : ((this.dir = r), (this.activeLeft = T.dashDuration), (this.cooldownLeft = T.dashCooldown), !0);
  }
  update(e) {
    return (
      (this.cooldownLeft = Math.max(0, this.cooldownLeft - e)),
      this.activeLeft <= 0
        ? null
        : ((this.activeLeft = Math.max(0, this.activeLeft - e)), { direction: this.dir, speed: T.dashSpeed })
    );
  }
  reset() {
    ((this.activeLeft = 0), (this.cooldownLeft = 0), (this.dir = { x: 0, y: 0 }));
  }
};
function un(e, t, n) {
  let r = null,
    i = n * n;
  for (let n of t) {
    let t = n.x - e.x,
      a = n.y - e.y,
      o = t * t + a * a;
    o <= i && ((i = o), (r = n));
  }
  return r;
}
function dn(e, t) {
  let n = Math.max(e / E.visibleWidth, t / E.visibleHeight);
  return Math.min(E.maxZoom, Math.max(E.minZoom, n));
}
function er(e, t, n) {
  let r = 1 - (1 - E.followLerp) ** (n * 60);
  return e + (t - e) * r;
}
var tr = [`vanguard`, `reaper`, `arcanist`],
  nr = {
    vanguard: {
      id: `vanguard`,
      name: `Vanguarda`,
      description: `Combatente de linha de frente. Arcos curtos e fortes, muita resistência.`,
      accentColor: `#c8843a`,
      weaponType: `sword`,
      baseWeaponItemId: `weapon_vanguard_iron_sword`,
      baseAttributes: { strength: 6, agility: 3, intellect: 1, vitality: 5 },
      attack: {
        pattern: `arc`,
        damage: 14,
        cooldownSeconds: 0.8,
        range: 70,
        arcDegrees: 120,
        projectilesPerShot: 1,
      },
      activeAbility: {
        id: `vanguard_charge`,
        name: `Investida`,
        description: `Avança numa linha reta e atinge tudo no caminho.`,
        cooldownSeconds: 6,
        durationSeconds: 0,
        damageMultiplier: 3,
        effect: `dash-impact`,
      },
      passive: { name: `Couraça`, description: `+10% de vida máxima.`, modifiers: { maxHpPct: 10 } },
    },
    reaper: {
      id: `reaper`,
      name: `Ceifador`,
      description: `Foice de arcos largos e área. Alcance intermediário, controle da multidão.`,
      accentColor: `#7b4fb8`,
      weaponType: `scythe`,
      baseWeaponItemId: `weapon_reaper_iron_scythe`,
      baseAttributes: { strength: 4, agility: 5, intellect: 3, vitality: 3 },
      attack: {
        pattern: `spin`,
        damage: 9,
        cooldownSeconds: 0.6,
        range: 90,
        arcDegrees: 300,
        projectilesPerShot: 1,
      },
      activeAbility: {
        id: `reaper_spectral_whirl`,
        name: `Redemoinho Espectral`,
        description: `Gira a foice por três segundos, atingindo tudo ao redor e coleta as almas do chão para o seu exército.`,
        cooldownSeconds: 9,
        durationSeconds: 3,
        damageMultiplier: 1.5,
        effect: `spectral-whirl`,
        soulHarvest: true,
      },
      passive: {
        name: `Sede Espectral`,
        description: `+3% do dano causado vira vida.`,
        modifiers: { lifestealPct: 3 },
      },
    },
    arcanist: {
      id: `arcanist`,
      name: `Arcanista`,
      description: `Projéteis mágicos de longo alcance com efeitos elementais.`,
      accentColor: `#4aa3df`,
      weaponType: `staff`,
      baseWeaponItemId: `weapon_arcanist_oak_staff`,
      baseAttributes: { strength: 1, agility: 3, intellect: 7, vitality: 3 },
      attack: {
        pattern: `projectile`,
        damage: 7,
        cooldownSeconds: 0.5,
        range: 260,
        arcDegrees: 0,
        projectilesPerShot: 1,
      },
      activeAbility: {
        id: `arcanist_arcane_blast`,
        name: `Explosão Arcana`,
        description: `Libera uma explosão de área onde há mais inimigos e congela todos os monstros por 3s.`,
        cooldownSeconds: 4,
        durationSeconds: 0,
        freezeSeconds: 3,
        damageMultiplier: 4,
        effect: `arcane-explosion`,
      },
      passive: {
        name: `Afinidade Elemental`,
        description: `+8% de chance de efeito elemental.`,
        modifiers: { effectChancePct: 8 },
      },
    },
  },
  rr = {
    maxHpPct: 0,
    damagePct: 0,
    attackSpeedPct: 0,
    cooldownReductionPct: 0,
    dashCooldownReductionPct: 0,
    defensePct: 0,
    pickupRadiusPct: 0,
    effectChancePct: 0,
    critChancePct: 0,
    rangePct: 0,
    lifestealPct: 0,
  },
  ir = { respecGoldCost: 0 },
  ar = [
    {
      id: `v_str`,
      name: `Golpe Pesado`,
      icon: `⚔️`,
      description: `+6% de dano por rank`,
      branch: `ataque`,
      cls: `vanguard`,
      maxRank: 5,
      costPerRank: 1,
      requires: [],
      perRank: { damagePct: 6 },
    },
    {
      id: `v_crit`,
      name: `Esmagador`,
      icon: `🎯`,
      description: `+6% de chance de crítico por rank`,
      branch: `ataque`,
      cls: `vanguard`,
      maxRank: 2,
      costPerRank: 1,
      requires: [{ skillId: `v_str`, rank: 2 }],
      perRank: { critChancePct: 6 },
    },
    {
      id: `v_rush`,
      name: `Ímpeto`,
      icon: `💨`,
      description: `+5% de velocidade de ataque por rank`,
      branch: `ataque`,
      cls: `vanguard`,
      maxRank: 4,
      costPerRank: 1,
      requires: [{ skillId: `v_str`, rank: 2 }],
      perRank: { attackSpeedPct: 5 },
    },
    {
      id: `v_titan`,
      name: `Golpe Titânico`,
      icon: `🌋`,
      description: `+10% de dano por rank`,
      branch: `ataque`,
      cls: `vanguard`,
      maxRank: 3,
      costPerRank: 1,
      requires: [{ skillId: `v_rush`, rank: 2 }],
      perRank: { damagePct: 10 },
      cond: { type: `boss`, value: 1, label: `Derrotar o chefe 1` },
    },
    {
      id: `v_dash`,
      name: `Passos Firmes`,
      icon: `🥾`,
      description: `-8% no cooldown da esquiva por rank`,
      branch: `utilidade`,
      cls: `vanguard`,
      maxRank: 3,
      costPerRank: 1,
      requires: [],
      perRank: { dashCooldownReductionPct: 8 },
    },
    {
      id: `v_reach`,
      name: `Alcance Largo`,
      icon: `📏`,
      description: `+8% de alcance dos ataques por rank`,
      branch: `utilidade`,
      cls: `vanguard`,
      maxRank: 3,
      costPerRank: 1,
      requires: [{ skillId: `v_dash`, rank: 1 }],
      perRank: { rangePct: 8 },
    },
    {
      id: `v_rec`,
      name: `Recuperação`,
      icon: `♻️`,
      description: `-6% no cooldown da habilidade ativa por rank`,
      branch: `utilidade`,
      cls: `vanguard`,
      maxRank: 4,
      costPerRank: 1,
      requires: [{ skillId: `v_dash`, rank: 2 }],
      perRank: { cooldownReductionPct: 6 },
    },
    {
      id: `v_vet`,
      name: `Veterano`,
      icon: `🎖️`,
      description: `-5% no cooldown da habilidade ativa por rank`,
      branch: `utilidade`,
      cls: `vanguard`,
      maxRank: 2,
      costPerRank: 1,
      requires: [{ skillId: `v_rec`, rank: 2 }],
      perRank: { cooldownReductionPct: 5 },
      cond: { type: `wave`, value: 10, label: `Alcançar a horda 10` },
    },
    {
      id: `v_vit`,
      name: `Couraça`,
      icon: `🛡️`,
      description: `+4% de vida máxima por rank`,
      branch: `sobrevivencia`,
      cls: `vanguard`,
      maxRank: 5,
      costPerRank: 1,
      requires: [],
      perRank: { maxHpPct: 4 },
    },
    {
      id: `v_guard`,
      name: `Guarda Firme`,
      icon: `🧱`,
      description: `+4% de defesa por rank`,
      branch: `sobrevivencia`,
      cls: `vanguard`,
      maxRank: 4,
      costPerRank: 1,
      requires: [{ skillId: `v_vit`, rank: 2 }],
      perRank: { defensePct: 4 },
    },
    {
      id: `v_leech`,
      name: `Sede de Sangue`,
      icon: `🩸`,
      description: `+2% do dano causado vira vida por rank`,
      branch: `sobrevivencia`,
      cls: `vanguard`,
      maxRank: 3,
      costPerRank: 1,
      requires: [{ skillId: `v_guard`, rank: 2 }],
      perRank: { lifestealPct: 2 },
    },
    {
      id: `v_bast`,
      name: `Muralha Viva`,
      icon: `🏰`,
      description: `+5% de vida máxima por rank`,
      branch: `sobrevivencia`,
      cls: `vanguard`,
      maxRank: 3,
      costPerRank: 1,
      requires: [{ skillId: `v_guard`, rank: 1 }],
      perRank: { maxHpPct: 5 },
      cond: { type: `boss`, value: 2, label: `Derrotar o chefe 2` },
    },
    {
      id: `r_edge`,
      name: `Fio Afiado`,
      icon: `🗡️`,
      description: `+6% de dano por rank`,
      branch: `ataque`,
      cls: `reaper`,
      maxRank: 5,
      costPerRank: 1,
      requires: [],
      perRank: { damagePct: 6 },
    },
    {
      id: `r_spin`,
      name: `Giro Rápido`,
      icon: `🌀`,
      description: `+6% de velocidade de ataque por rank`,
      branch: `ataque`,
      cls: `reaper`,
      maxRank: 4,
      costPerRank: 1,
      requires: [{ skillId: `r_edge`, rank: 2 }],
      perRank: { attackSpeedPct: 6 },
    },
    {
      id: `r_spec`,
      name: `Lâmina Espectral`,
      icon: `👻`,
      description: `+5% de chance de efeito por rank`,
      branch: `ataque`,
      cls: `reaper`,
      maxRank: 3,
      costPerRank: 1,
      requires: [{ skillId: `r_edge`, rank: 2 }],
      perRank: { effectChancePct: 5 },
    },
    {
      id: `r_reap`,
      name: `Ceifa Total`,
      icon: `💀`,
      description: `+5% de chance de crítico por rank`,
      branch: `ataque`,
      cls: `reaper`,
      maxRank: 2,
      costPerRank: 1,
      requires: [{ skillId: `r_spec`, rank: 2 }],
      perRank: { critChancePct: 5 },
      cond: { type: `boss`, value: 3, label: `Derrotar o chefe 3` },
    },
    {
      id: `r_soul`,
      name: `Alma Faminta`,
      icon: `🕯️`,
      description: `-7% no cooldown da habilidade ativa por rank`,
      branch: `utilidade`,
      cls: `reaper`,
      maxRank: 3,
      costPerRank: 1,
      requires: [],
      perRank: { cooldownReductionPct: 7 },
    },
    {
      id: `r_range`,
      name: `Foice Ampla`,
      icon: `🌙`,
      description: `+10% de alcance por rank`,
      branch: `utilidade`,
      cls: `reaper`,
      maxRank: 3,
      costPerRank: 1,
      requires: [{ skillId: `r_soul`, rank: 1 }],
      perRank: { rangePct: 10 },
    },
    {
      id: `r_dash`,
      name: `Passo Sombrio`,
      icon: `🌑`,
      description: `-8% no cooldown da esquiva por rank`,
      branch: `utilidade`,
      cls: `reaper`,
      maxRank: 3,
      costPerRank: 1,
      requires: [{ skillId: `r_soul`, rank: 2 }],
      perRank: { dashCooldownReductionPct: 8 },
    },
    {
      id: `r_wave`,
      name: `Colheita Noturna`,
      icon: `🌕`,
      description: `-5% no cooldown da habilidade ativa por rank`,
      branch: `utilidade`,
      cls: `reaper`,
      maxRank: 2,
      costPerRank: 1,
      requires: [{ skillId: `r_range`, rank: 2 }],
      perRank: { cooldownReductionPct: 5 },
      cond: { type: `wave`, value: 12, label: `Alcançar a horda 12` },
    },
    {
      id: `r_vamp`,
      name: `Sede Espectral`,
      icon: `🩸`,
      description: `+3% do dano causado vira vida por rank`,
      branch: `sobrevivencia`,
      cls: `reaper`,
      maxRank: 3,
      costPerRank: 1,
      requires: [],
      perRank: { lifestealPct: 3 },
    },
    {
      id: `r_def`,
      name: `Véu Frio`,
      icon: `❄️`,
      description: `+4% de defesa por rank`,
      branch: `sobrevivencia`,
      cls: `reaper`,
      maxRank: 3,
      costPerRank: 1,
      requires: [{ skillId: `r_vamp`, rank: 1 }],
      perRank: { defensePct: 4 },
    },
    {
      id: `r_hp`,
      name: `Carne Sombria`,
      icon: `🖤`,
      description: `+4% de vida máxima por rank`,
      branch: `sobrevivencia`,
      cls: `reaper`,
      maxRank: 4,
      costPerRank: 1,
      requires: [{ skillId: `r_vamp`, rank: 2 }],
      perRank: { maxHpPct: 4 },
    },
    {
      id: `r_drain`,
      name: `Dreno Vital`,
      icon: `🧛`,
      description: `+4% do dano causado vira vida por rank`,
      branch: `sobrevivencia`,
      cls: `reaper`,
      maxRank: 2,
      costPerRank: 1,
      requires: [{ skillId: `r_hp`, rank: 2 }],
      perRank: { lifestealPct: 4 },
      cond: { type: `boss`, value: 4, label: `Derrotar o chefe 4` },
    },
    {
      id: `a_focus`,
      name: `Foco Arcano`,
      icon: `🔮`,
      description: `+6% de dano por rank`,
      branch: `ataque`,
      cls: `arcanist`,
      maxRank: 5,
      costPerRank: 1,
      requires: [],
      perRank: { damagePct: 6 },
    },
    {
      id: `a_elem`,
      name: `Elementos Vivos`,
      icon: `✨`,
      description: `+6% de chance de efeito por rank`,
      branch: `ataque`,
      cls: `arcanist`,
      maxRank: 4,
      costPerRank: 1,
      requires: [{ skillId: `a_focus`, rank: 2 }],
      perRank: { effectChancePct: 6 },
    },
    {
      id: `a_storm`,
      name: `Tempestade Arcana`,
      icon: `⚡`,
      description: `+5% de chance de crítico por rank`,
      branch: `ataque`,
      cls: `arcanist`,
      maxRank: 2,
      costPerRank: 1,
      requires: [{ skillId: `a_elem`, rank: 2 }],
      perRank: { critChancePct: 5 },
    },
    {
      id: `a_power`,
      name: `Poder Ancestral`,
      icon: `🌟`,
      description: `+8% de dano por rank`,
      branch: `ataque`,
      cls: `arcanist`,
      maxRank: 3,
      costPerRank: 1,
      requires: [{ skillId: `a_focus`, rank: 3 }],
      perRank: { damagePct: 8 },
      cond: { type: `boss`, value: 5, label: `Derrotar o chefe 5` },
    },
    {
      id: `a_reach`,
      name: `Longo Alcance`,
      icon: `🏹`,
      description: `+8% de alcance por rank`,
      branch: `utilidade`,
      cls: `arcanist`,
      maxRank: 3,
      costPerRank: 1,
      requires: [],
      perRank: { rangePct: 8 },
    },
    {
      id: `a_chan`,
      name: `Canalização`,
      icon: `🌀`,
      description: `-7% no cooldown da habilidade ativa por rank`,
      branch: `utilidade`,
      cls: `arcanist`,
      maxRank: 4,
      costPerRank: 1,
      requires: [{ skillId: `a_reach`, rank: 1 }],
      perRank: { cooldownReductionPct: 7 },
    },
    {
      id: `a_mana`,
      name: `Fluxo Constante`,
      icon: `🌊`,
      description: `+5% de velocidade de ataque por rank`,
      branch: `utilidade`,
      cls: `arcanist`,
      maxRank: 4,
      costPerRank: 1,
      requires: [{ skillId: `a_chan`, rank: 2 }],
      perRank: { attackSpeedPct: 5 },
    },
    {
      id: `a_pulse`,
      name: `Pulso Arcano`,
      icon: `💫`,
      description: `-5% no cooldown da habilidade ativa por rank`,
      branch: `utilidade`,
      cls: `arcanist`,
      maxRank: 2,
      costPerRank: 1,
      requires: [{ skillId: `a_reach`, rank: 2 }],
      perRank: { cooldownReductionPct: 5 },
      cond: { type: `wave`, value: 12, label: `Alcançar a horda 12` },
    },
    {
      id: `a_ward`,
      name: `Barreira`,
      icon: `🔰`,
      description: `+3% de defesa por rank`,
      branch: `sobrevivencia`,
      cls: `arcanist`,
      maxRank: 4,
      costPerRank: 1,
      requires: [],
      perRank: { defensePct: 3 },
    },
    {
      id: `a_hp`,
      name: `Vitalidade Arcana`,
      icon: `💚`,
      description: `+4% de vida máxima por rank`,
      branch: `sobrevivencia`,
      cls: `arcanist`,
      maxRank: 4,
      costPerRank: 1,
      requires: [{ skillId: `a_ward`, rank: 2 }],
      perRank: { maxHpPct: 4 },
    },
    {
      id: `a_leech`,
      name: `Sifão de Mana`,
      icon: `🩸`,
      description: `+3% do dano causado vira vida por rank`,
      branch: `sobrevivencia`,
      cls: `arcanist`,
      maxRank: 3,
      costPerRank: 1,
      requires: [{ skillId: `a_hp`, rank: 2 }],
      perRank: { lifestealPct: 3 },
    },
  ],
  or = { sellRatio: 0.5, minSellValue: 1, maxQuantityPerTransaction: 99 },
  sr = Object.freeze([
    { itemId: `helmet_leather`, name: `Elmo de Couro`, category: `helmet`, rarity: `common`, price: 40 },
    { itemId: `helmet_iron`, name: `Elmo de Ferro`, category: `helmet`, rarity: `uncommon`, price: 120 },
    { itemId: `armor_leather`, name: `Armadura de Couro`, category: `armor`, rarity: `common`, price: 50 },
    { itemId: `armor_chain`, name: `Cota de Malha`, category: `armor`, rarity: `rare`, price: 150 },
    {
      itemId: `weapon_vanguard_iron_sword`,
      name: `Espada de Ferro`,
      category: `weapon`,
      rarity: `uncommon`,
      price: 90,
      requiredClass: `vanguard`,
    },
    {
      itemId: `weapon_reaper_iron_scythe`,
      name: `Foice de Ferro`,
      category: `weapon`,
      rarity: `uncommon`,
      price: 90,
      requiredClass: `reaper`,
    },
    {
      itemId: `weapon_arcanist_oak_staff`,
      name: `Cajado de Carvalho`,
      category: `weapon`,
      rarity: `uncommon`,
      price: 90,
      requiredClass: `arcanist`,
    },
    {
      itemId: `material_iron_ore`,
      name: `Minério de Ferro`,
      category: `material`,
      rarity: `common`,
      price: 8,
    },
    {
      itemId: `material_leather_scrap`,
      name: `Retalho de Couro`,
      category: `material`,
      rarity: `common`,
      price: 4,
    },
    ...shopGen(),
  ]),
  cr = new Map(sr.map((e) => [e.itemId, e]));
function shopGen() {
  let RAR = [`common`, `common`, `uncommon`, `uncommon`, `rare`, `rare`, `epic`, `epic`, `legendary`, `mythic`],
    ADJ = [`Simples`, `Reforçado`, `Templário`, `Rúnico`, `Brasonado`, `Arcano`, `Abissal`, `Ígneo`, `Celeste`, `Imortal`],
    price = (i) => Math.round(40 * 1.9 ** i),
    mul = (i) => 1.5 ** i,
    out = [];
  let hic = [`🪖`, `⛑️`, `🎖️`, `🏅`, `👑`, `🧢`, `🎓`, `🔱`, `🌟`, `💠`],
    aic = [`🦺`, `🥋`, `🛡️`, `🧥`, `🏰`, `🥼`, `🦾`, `⚙️`, `🔥`, `🌌`],
    wic = {
      vanguard: [`🗡️`, `⚔️`, `🔱`, `🪓`, `🌟`, `🔪`, `🔥`, `🦴`, `🌑`, `💫`],
      reaper: [`🌾`, `🪝`, `🪚`, `🌘`, `🥀`, `🌪️`, `🦷`, `🌙`, `🩸`, `☠️`],
      arcanist: [`🪄`, `🔮`, `🎋`, `🌩️`, `✨`, `🔆`, `🌋`, `🗿`, `🌠`, `🪐`],
    },
    ric = [`📿`, `🔮`, `🧿`, `💎`, `🪬`, `🏺`, `📜`, `🌀`, `🔯`, `☄️`];
  for (let [fk, fname] of [
    [`elmo`, `Elmo`],
    [`capacete`, `Capacete`],
    [`coroa`, `Coroa`],
  ])
    for (let i = 0; i < 10; i++)
      out.push({
        itemId: `shop_helmet_${fk}_${i + 1}`,
        name: `${fname} ${ADJ[i]}`,
        category: `helmet`,
        rarity: RAR[i],
        price: price(i),
        icon: hic[i],
        stats: { vit: Math.round(3 * mul(i)) },
      });
  for (let [fk, fname] of [
    [`armadura`, `Armadura`],
    [`peitoral`, `Peitoral`],
    [`couraca`, `Couraça`],
  ])
    for (let i = 0; i < 10; i++)
      out.push({
        itemId: `shop_armor_${fk}_${i + 1}`,
        name: `${fname} ${ADJ[i]}`,
        category: `armor`,
        rarity: RAR[i],
        price: price(i),
        icon: aic[i],
        stats: { vit: Math.round(5 * mul(i)) },
      });
  for (let [cls, fname, base] of [
    [`vanguard`, `Espada`, (m) => ({ str: Math.round(6 * m) })],
    [`reaper`, `Foice`, (m) => ({ str: Math.round(3 * m), agi: Math.round(3 * m) })],
    [`arcanist`, `Cajado`, (m) => ({ int: Math.round(7 * m) })],
  ])
    for (let i = 0; i < 10; i++)
      out.push({
        itemId: `shop_weapon_${cls}_${i + 1}`,
        name: `${fname} ${ADJ[i]}`,
        category: `weapon`,
        rarity: RAR[i],
        price: price(i),
        requiredClass: cls,
        icon: wic[cls][i],
        stats: base(mul(i)),
      });
  for (let [fk, fname] of [
    [`relicario`, `Relicário`],
    [`orbe`, `Orbe`],
    [`amuleto`, `Amuleto Sagrado`],
  ])
    for (let i = 0; i < 10; i++)
      out.push({
        itemId: `shop_relic_${fk}_${i + 1}`,
        name: `${fname} ${ADJ[i]}`,
        category: `relic`,
        rarity: RAR[i],
        price: price(i),
        icon: ric[i],
        stats: { int: Math.round(4 * mul(i)), vit: Math.round(3 * mul(i)) },
      });
  let ARAR = [`common`, `uncommon`, `rare`, `epic`, `legendary`, `mythic`],
    AADJ = [`Simples`, `Reforçado`, `Arcano`, `Rúnico`, `Celeste`, `Imortal`];
  for (let [kind, def] of Object.entries(ACC_KINDS))
    for (let i = 0; i < 6; i++) {
      let m = mul(i),
        st = def.stats(i + 1);
      out.push({
        itemId: `shop_acc_${kind}_${i + 1}`,
        name: `${def.name} ${AADJ[i]}`,
        category: `accessory`,
        rarity: ARAR[i],
        price: Math.round(80 * 1.9 ** i),
        icon: def.icons[Math.min(i, def.icons.length - 1)],
        stats: Object.fromEntries(Object.entries(st).map(([k, v]) => [k, Math.round(v * m)])),
      });
    }
  return out;
}
function lr(e) {
  return cr.get(e);
}
function ur(e) {
  return Math.max(or.minSellValue, Math.floor(e.price * or.sellRatio));
}
var dr = `material-boss-shard`,
  ei = [`vanguard`, `reaper`, `arcanist`],
  ti = (e) => [
    { minHpRatio: 1, speedMul: e[0], use: [`radial`, `zone`] },
    { minHpRatio: 0.66, speedMul: e[1], use: [`radial`, `zone`, `charge`] },
    { minHpRatio: 0.33, speedMul: e[2], use: [`radial`, `zone`, `charge`, `summon`] },
  ],
  ni = (e, t) => {
    let n = `boss-${e}`;
    return {
      helmet: { id: `${n}-helmet`, name: t.helmet, slot: `helmet`, rarity: `legendary`, bossId: n },
      armor: { id: `${n}-armor`, name: t.armor, slot: `armor`, rarity: `legendary`, bossId: n },
      weapons: {
        vanguard: {
          id: `${n}-weapon-vanguard`,
          name: t.vanguard,
          slot: `weapon`,
          rarity: `legendary`,
          bossId: n,
          classId: `vanguard`,
        },
        reaper: {
          id: `${n}-weapon-reaper`,
          name: t.reaper,
          slot: `weapon`,
          rarity: `legendary`,
          bossId: n,
          classId: `reaper`,
        },
        arcanist: {
          id: `${n}-weapon-arcanist`,
          name: t.arcanist,
          slot: `weapon`,
          rarity: `legendary`,
          bossId: n,
          classId: `arcanist`,
        },
      },
    };
  },
  ri = new Map(
    [
      {
        id: `relic-1`,
        name: `Ampulheta Partida`,
        description: `Para o tempo dos inimigos e projéteis hostis.`,
        cooldown: 26,
        effect: { kind: `time-stop`, seconds: 4 },
        color: 0xd9a441,
      },
      {
        id: `relic-2`,
        name: `Coroa de Relâmpagos Cegos`,
        description: `Relâmpago salta de alvo em alvo, causando dano em cadeia.`,
        cooldown: 6,
        effect: { kind: `chain-lightning`, jumps: 6, damage: 40 },
        color: 9425919,
      },
      {
        id: `relic-3`,
        name: `Manto de Ninguém`,
        description: `Torna-se invisível: o chefe não consegue atingir você e seu dano dobra.`,
        cooldown: 30,
        effect: { kind: `phase-cloak`, seconds: 5, playerDamageMul: 2 },
        color: 0xb08cff,
      },
      {
        id: `relic-4`,
        name: `Punho do Colapso Estelar`,
        description: `Explosão cósmica que destrói projéteis e empurra o chefe.`,
        cooldown: 16,
        effect: { kind: `stellar-collapse`, radius: 320, damage: 180, knockback: 260 },
        color: 0xffe08a,
      },
      {
        id: `relic-5`,
        name: `Espelho de Mil Ecos`,
        description: `Cada disparo vira três projéteis durante alguns segundos.`,
        cooldown: 20,
        effect: { kind: `mirror-echo`, seconds: 8, copies: 3 },
        color: 8097023,
      },
      {
        id: `relic-6`,
        name: `Coração de Gravidade Invertida`,
        description: `Lança o chefe para cima e o paralisa ao redor de você.`,
        cooldown: 18,
        effect: { kind: `inverted-gravity`, radius: 260, stunSeconds: 2 },
        color: 0xa7e36b,
      },
      {
        id: `relic-7`,
        name: `Fênix de Brasa Antiga`,
        description: `Ao cair, renasce uma vez por expedição com metade da vida.`,
        cooldown: 0,
        effect: { kind: `ember-rebirth`, healFraction: 0.5 },
        color: 0xff6a2a,
      },
      {
        id: `relic-8`,
        name: `Chuva de Meteoros de Cobre`,
        description: `Invoca meteoros sobre o campo de batalha, atingindo o chefe.`,
        cooldown: 14,
        effect: { kind: `meteor-rain`, count: 14, damage: 60 },
        color: 0xd08c4a,
      },
      {
        id: `relic-9`,
        name: `Singularidade Negra`,
        description: `Puxa projéteis e minions para você e os absorve.`,
        cooldown: 22,
        effect: { kind: `singularity`, seconds: 3, pullSpeed: 340 },
        color: 4930938,
      },
      {
        id: `relic-10`,
        name: `Ciclo Reverso`,
        description: `Restaura parte da vida e limpa todos os ataques em curso.`,
        cooldown: 40,
        effect: { kind: `reverse-cycle`, healFraction: 0.35 },
        color: 0xffffff,
      },
    ].map((e) => [e.id, e]),
  ),
  ii = [
    {
      id: `boss-1`,
      portal: 1,
      requiredWave: 100,
      name: `Sentinela de Ferro Oxidado`,
      title: `Guardiã da primeira ponte`,
      palette: { body: 7031342, accent: 0xd08c4a, glow: 0xffb36b },
      maxHp: 1600,
      arenaRadius: 0.42,
      bossRadius: 46,
      patterns: {
        radial: {
          label: `Rajada de rebites`,
          telegraph: 0.9,
          cooldown: 3.2,
          damage: 12,
          count: 10,
          radius: 0,
          speed: 220,
        },
        zone: {
          label: `Pisão de bigorna`,
          telegraph: 1.1,
          cooldown: 4,
          damage: 22,
          count: 0,
          radius: 70,
          speed: 0,
        },
        charge: {
          label: `Investida de vigia`,
          telegraph: 0.8,
          cooldown: 5,
          damage: 26,
          count: 0,
          radius: 34,
          speed: 720,
        },
        summon: {
          label: `Ferrugem viva`,
          telegraph: 1,
          cooldown: 9,
          damage: 8,
          count: 3,
          radius: 0,
          speed: 90,
        },
      },
      phases: ti([1, 1.2, 1.4]),
      relicId: `relic-1`,
      loot: ni(1, {
        helmet: `Elmo da Sentinela Oxidada`,
        armor: `Couraça de Ferro Oxidado`,
        vanguard: `Lâmina da Sentinela`,
        reaper: `Foice de Rebite`,
        arcanist: `Cajado de Engrenagens`,
      }),
    },
    {
      id: `boss-2`,
      portal: 2,
      requiredWave: 200,
      name: `Mãe das Marés Cinzentas`,
      title: `Voz que afoga`,
      palette: { body: 2902635, accent: 8374504, glow: 0xbfe9ff },
      maxHp: 2e3,
      arenaRadius: 0.42,
      bossRadius: 50,
      patterns: {
        radial: {
          label: `Espiral de espuma`,
          telegraph: 0.8,
          cooldown: 2.6,
          damage: 10,
          count: 14,
          radius: 0,
          speed: 200,
        },
        zone: {
          label: `Poça de maré`,
          telegraph: 1.2,
          cooldown: 4.5,
          damage: 26,
          count: 0,
          radius: 90,
          speed: 0,
        },
        charge: {
          label: `Onda rasteira`,
          telegraph: 0.9,
          cooldown: 5.5,
          damage: 30,
          count: 0,
          radius: 40,
          speed: 680,
        },
        summon: {
          label: `Cardume de névoa`,
          telegraph: 1,
          cooldown: 8,
          damage: 9,
          count: 4,
          radius: 0,
          speed: 110,
        },
      },
      phases: ti([1, 1.15, 1.35]),
      relicId: `relic-2`,
      loot: ni(2, {
        helmet: `Diadema das Marés`,
        armor: `Carapaça de Névoa Salgada`,
        vanguard: `Tridente Afogado`,
        reaper: `Gancho de Corrente Úmida`,
        arcanist: `Orbe das Profundezas`,
      }),
    },
    {
      id: `boss-3`,
      portal: 3,
      requiredWave: 300,
      name: `Eco Sem Rosto`,
      title: `O que repete tua voz`,
      palette: { body: 3877455, accent: 0xb08cff, glow: 0xd9c7ff },
      maxHp: 2400,
      arenaRadius: 0.42,
      bossRadius: 44,
      patterns: {
        radial: {
          label: `Ressonância`,
          telegraph: 0.7,
          cooldown: 2.8,
          damage: 9,
          count: 12,
          radius: 0,
          speed: 240,
        },
        zone: {
          label: `Eco de ruído`,
          telegraph: 1,
          cooldown: 3.8,
          damage: 24,
          count: 0,
          radius: 64,
          speed: 0,
        },
        charge: {
          label: `Duplo mergulho`,
          telegraph: 0.7,
          cooldown: 4.8,
          damage: 28,
          count: 0,
          radius: 32,
          speed: 780,
        },
        summon: {
          label: `Sussurros`,
          telegraph: 0.9,
          cooldown: 7.5,
          damage: 7,
          count: 4,
          radius: 0,
          speed: 130,
        },
      },
      phases: ti([1.05, 1.25, 1.45]),
      relicId: `relic-3`,
      loot: ni(3, {
        helmet: `Máscara Sem Feições`,
        armor: `Manto de Ecos Partidos`,
        vanguard: `Lâmina Ressonante`,
        reaper: `Foice de Silêncio`,
        arcanist: `Cajado do Murmúrio`,
      }),
    },
    {
      id: `boss-4`,
      portal: 4,
      requiredWave: 400,
      name: `Titã de Vidro Quebrado`,
      title: `Colosso de estilhaços`,
      palette: { body: 2768207, accent: 0x9be3ff, glow: 0xe0f7ff },
      maxHp: 2800,
      arenaRadius: 0.42,
      bossRadius: 56,
      patterns: {
        radial: {
          label: `Estilhaçamento`,
          telegraph: 0.9,
          cooldown: 3,
          damage: 14,
          count: 12,
          radius: 0,
          speed: 210,
        },
        zone: {
          label: `Queda de cacos`,
          telegraph: 1.2,
          cooldown: 4.2,
          damage: 30,
          count: 0,
          radius: 84,
          speed: 0,
        },
        charge: {
          label: `Arrasto de cristal`,
          telegraph: 1,
          cooldown: 5.2,
          damage: 34,
          count: 0,
          radius: 44,
          speed: 620,
        },
        summon: {
          label: `Fragmentos vivos`,
          telegraph: 1,
          cooldown: 8.5,
          damage: 10,
          count: 3,
          radius: 0,
          speed: 100,
        },
      },
      phases: ti([0.9, 1.1, 1.3]),
      relicId: `relic-4`,
      loot: ni(4, {
        helmet: `Coroa de Estilhaços`,
        armor: `Placas de Vidro Temperado`,
        vanguard: `Espada de Cristal Fraturado`,
        reaper: `Lâmina Rotativa de Prisma`,
        arcanist: `Cajado de Facetas`,
      }),
    },
    {
      id: `boss-5`,
      portal: 5,
      requiredWave: 500,
      name: `Rei-Corvo das Tempestades`,
      title: `Senhor das asas de raio`,
      palette: { body: 1711403, accent: 6122454, glow: 0xa7b4ff },
      maxHp: 3200,
      arenaRadius: 0.42,
      bossRadius: 48,
      patterns: {
        radial: {
          label: `Revoada de penas`,
          telegraph: 0.7,
          cooldown: 2.4,
          damage: 11,
          count: 16,
          radius: 0,
          speed: 260,
        },
        zone: {
          label: `Raio no chão`,
          telegraph: 1,
          cooldown: 3.6,
          damage: 30,
          count: 0,
          radius: 60,
          speed: 0,
        },
        charge: {
          label: `Mergulho de tempestade`,
          telegraph: 0.7,
          cooldown: 4.6,
          damage: 36,
          count: 0,
          radius: 36,
          speed: 900,
        },
        summon: {
          label: `Bando de sombras`,
          telegraph: 0.9,
          cooldown: 7,
          damage: 9,
          count: 5,
          radius: 0,
          speed: 150,
        },
      },
      phases: ti([1.1, 1.3, 1.5]),
      relicId: `relic-5`,
      loot: ni(5, {
        helmet: `Coroa de Penas Elétricas`,
        armor: `Mantel de Trovão Negro`,
        vanguard: `Lâmina de Relâmpago Caído`,
        reaper: `Foice de Asas Partidas`,
        arcanist: `Cetro de Tempestade`,
      }),
    },
    {
      id: `boss-6`,
      portal: 6,
      requiredWave: 600,
      name: `Ceifeiro das Estações Perdidas`,
      title: `Quem colhe o tempo`,
      palette: { body: 4151866, accent: 0xb5d48a, glow: 0xe2f5b8 },
      maxHp: 3600,
      arenaRadius: 0.42,
      bossRadius: 50,
      patterns: {
        radial: {
          label: `Colheita circular`,
          telegraph: 0.8,
          cooldown: 2.8,
          damage: 13,
          count: 18,
          radius: 0,
          speed: 230,
        },
        zone: {
          label: `Raiz que prende`,
          telegraph: 1.1,
          cooldown: 4,
          damage: 32,
          count: 0,
          radius: 76,
          speed: 0,
        },
        charge: {
          label: `Foicinhada veloz`,
          telegraph: 0.75,
          cooldown: 4.4,
          damage: 38,
          count: 0,
          radius: 42,
          speed: 760,
        },
        summon: {
          label: `Safra sombria`,
          telegraph: 1,
          cooldown: 7.5,
          damage: 10,
          count: 4,
          radius: 0,
          speed: 120,
        },
      },
      phases: ti([1, 1.2, 1.45]),
      relicId: `relic-6`,
      loot: ni(6, {
        helmet: `Capuz das Estações`,
        armor: `Mortalha de Folhas Secas`,
        vanguard: `Espada de Outono`,
        reaper: `Foice das Quatro Estações`,
        arcanist: `Cajado de Brotos Eternos`,
      }),
    },
    {
      id: `boss-7`,
      portal: 7,
      requiredWave: 700,
      name: `Arauto das Brasas Eternas`,
      title: `Fogo que nunca apaga`,
      palette: { body: 5906196, accent: 0xff6a2a, glow: 0xffc27a },
      maxHp: 4e3,
      arenaRadius: 0.42,
      bossRadius: 52,
      patterns: {
        radial: {
          label: `Chuva de faíscas`,
          telegraph: 0.7,
          cooldown: 2.5,
          damage: 12,
          count: 20,
          radius: 0,
          speed: 250,
        },
        zone: {
          label: `Poça de magma`,
          telegraph: 1.1,
          cooldown: 3.8,
          damage: 34,
          count: 0,
          radius: 88,
          speed: 0,
        },
        charge: {
          label: `Cometa de brasa`,
          telegraph: 0.8,
          cooldown: 4.8,
          damage: 40,
          count: 0,
          radius: 40,
          speed: 800,
        },
        summon: {
          label: `Cinzas rastejantes`,
          telegraph: 0.9,
          cooldown: 7,
          damage: 11,
          count: 5,
          radius: 0,
          speed: 130,
        },
      },
      phases: ti([1.1, 1.3, 1.5]),
      relicId: `relic-7`,
      loot: ni(7, {
        helmet: `Elmo de Brasa Viva`,
        armor: `Couraça Incandescente`,
        vanguard: `Espada Flamejante Antiga`,
        reaper: `Foice de Cinzas`,
        arcanist: `Cajado do Fogo Eterno`,
      }),
    },
    {
      id: `boss-8`,
      portal: 8,
      requiredWave: 800,
      name: `Colosso de Sal e Ossos`,
      title: `Montanha de tudo que foi`,
      palette: { body: 9210496, accent: 0xe8e2d0, glow: 0xfffbea },
      maxHp: 4400,
      arenaRadius: 0.42,
      bossRadius: 62,
      patterns: {
        radial: {
          label: `Estilhaço de sal`,
          telegraph: 1,
          cooldown: 3.2,
          damage: 15,
          count: 16,
          radius: 0,
          speed: 200,
        },
        zone: {
          label: `Desmoronamento`,
          telegraph: 1.3,
          cooldown: 4.4,
          damage: 40,
          count: 0,
          radius: 100,
          speed: 0,
        },
        charge: {
          label: `Passo de colosso`,
          telegraph: 1.1,
          cooldown: 5.6,
          damage: 42,
          count: 0,
          radius: 56,
          speed: 560,
        },
        summon: {
          label: `Ossos que se erguem`,
          telegraph: 1,
          cooldown: 8,
          damage: 12,
          count: 4,
          radius: 0,
          speed: 100,
        },
      },
      phases: ti([0.9, 1.1, 1.3]),
      relicId: `relic-8`,
      loot: ni(8, {
        helmet: `Crânio Coroado de Sal`,
        armor: `Armadura de Ossos Cristalizados`,
        vanguard: `Maça de Pedra Branca`,
        reaper: `Foice de Costela`,
        arcanist: `Cajado de Sal Vivo`,
      }),
    },
    {
      id: `boss-9`,
      portal: 9,
      requiredWave: 900,
      name: `Senhor do Vazio Dourado`,
      title: `Coroa que devora a luz`,
      palette: { body: 2826512, accent: 0xd9a441, glow: 0xffe08a },
      maxHp: 4800,
      arenaRadius: 0.42,
      bossRadius: 50,
      patterns: {
        radial: {
          label: `Órbita de ouro`,
          telegraph: 0.8,
          cooldown: 2.6,
          damage: 14,
          count: 22,
          radius: 0,
          speed: 240,
        },
        zone: {
          label: `Buraco dourado`,
          telegraph: 1.1,
          cooldown: 3.6,
          damage: 36,
          count: 0,
          radius: 80,
          speed: 0,
        },
        charge: {
          label: `Corte do vazio`,
          telegraph: 0.7,
          cooldown: 4.4,
          damage: 44,
          count: 0,
          radius: 38,
          speed: 840,
        },
        summon: {
          label: `Vassalos de ouro`,
          telegraph: 0.9,
          cooldown: 6.5,
          damage: 12,
          count: 5,
          radius: 0,
          speed: 140,
        },
      },
      phases: ti([1.15, 1.35, 1.55]),
      relicId: `relic-9`,
      loot: ni(9, {
        helmet: `Coroa do Vazio`,
        armor: `Manto de Luz Consumida`,
        vanguard: `Lâmina do Ocaso`,
        reaper: `Foice de Eclipse`,
        arcanist: `Cetro do Ouro Negro`,
      }),
    },
    {
      id: `boss-10`,
      portal: 10,
      requiredWave: 1e3,
      name: `Coração Coroado de Estrelas Mortas`,
      title: `O fim que pulsa`,
      palette: { body: 1773358, accent: 0xc86bff, glow: 0xffffff },
      maxHp: 6e3,
      arenaRadius: 0.42,
      bossRadius: 60,
      patterns: {
        radial: {
          label: `Supernova anelar`,
          telegraph: 0.9,
          cooldown: 2.4,
          damage: 16,
          count: 24,
          radius: 0,
          speed: 260,
        },
        zone: {
          label: `Buraco de estrela`,
          telegraph: 1.2,
          cooldown: 3.4,
          damage: 42,
          count: 0,
          radius: 92,
          speed: 0,
        },
        charge: {
          label: `Queda de cometa`,
          telegraph: 0.8,
          cooldown: 4.2,
          damage: 48,
          count: 0,
          radius: 44,
          speed: 880,
        },
        summon: {
          label: `Estrelas órfãs`,
          telegraph: 0.9,
          cooldown: 6,
          damage: 13,
          count: 6,
          radius: 0,
          speed: 150,
        },
      },
      phases: ti([1.1, 1.3, 1.6]),
      relicId: `relic-10`,
      loot: ni(10, {
        helmet: `Coroa de Estrelas Mortas`,
        armor: `Armadura do Coração Fóssil`,
        vanguard: `Espada do Último Sol`,
        reaper: `Foice do Pulso Final`,
        arcanist: `Cajado do Coração Apagado`,
      }),
    },
  ],
  ai = new Map(ii.map((e) => [e.id, e])),
  oi = new Map(ii.map((e) => [e.portal, e])),
  si = ii.flatMap((e) => {
    let t = ri.get(e.relicId);
    if (!t) throw Error(`Relíquia ausente para ${e.id}: ${e.relicId}`);
    return [
      e.loot.helmet,
      e.loot.armor,
      { id: t.id, name: t.name, slot: `relic`, rarity: `mythic`, bossId: e.id },
      ...ei.map((t) => e.loot.weapons[t]),
    ];
  }),
  ci = { vanguard: { str: 14 }, reaper: { str: 8, agi: 10 }, arcanist: { int: 18 } },
  li = { helmet: { vit: 10 }, armor: { vit: 14 }, relic: { int: 12, vit: 8 } },
  ui = {
    helmet_leather: { vit: 2 },
    helmet_iron: { vit: 4 },
    armor_leather: { vit: 3 },
    armor_chain: { vit: 8 },
    weapon_vanguard_iron_sword: { str: 5 },
    weapon_reaper_iron_scythe: { str: 3, agi: 3 },
    weapon_arcanist_oak_staff: { int: 6 },
  },
  di = { helmet: `helmet`, armor: `armor`, weapon: `weapon`, relic: `relic` },
  ea = (function () {
    let e = {};
    for (let t of sr) {
      if (t.category === `accessory`) {
        e[t.itemId] = {
          id: t.itemId,
          name: t.name,
          rarity: t.rarity,
          type: `accessory`,
          slot: `accessory`,
          stackMax: 1,
          stats: t.stats ?? {},
          price: t.price,
          unique: !1,
          icon: t.icon,
        };
        continue;
      }
      if (t.category === `material`) {
        e[t.itemId] = {
          id: t.itemId,
          name: t.name,
          rarity: t.rarity,
          type: `material`,
          stackMax: 99,
          stats: {},
          price: t.price,
          unique: !1,
        };
        continue;
      }
      let n = t.category === `helmet` ? `helmet` : t.category === `armor` ? `armor` : t.category === `relic` ? `relic` : `weapon`;
      e[t.itemId] = {
        id: t.itemId,
        name: t.name,
        rarity: t.rarity,
        type: di[n],
        slot: n,
        stackMax: 1,
        ...(t.requiredClass ? { classRestriction: t.requiredClass } : {}),
        stats: t.stats ?? ui[t.itemId] ?? {},
        price: t.price,
        unique: !1,
        ...(t.icon ? { icon: t.icon } : {}),
      };
    }
    for (let t of si) {
      let n = t.slot === `weapon` && t.classId ? ci[t.classId] : li[t.slot];
      e[t.id] = {
        id: t.id,
        name: t.name,
        rarity: t.rarity,
        type: di[t.slot],
        slot: t.slot,
        stackMax: 1,
        stats: n ?? {},
        price: 0,
        unique: !0,
        ...(t.classId ? { classRestriction: t.classId } : {}),
      };
    }
    for (let t = 1; t <= 5; t++) {
      let rar = [`common`, `uncommon`, `rare`, `epic`, `legendary`][t - 1],
        tn = [`Comum`, `Incomum`, `Rara`, `Épica`, `Lendária`][t - 1];
      e[`drop_helmet_${t}`] = {
        id: `drop_helmet_${t}`,
        name: `Elmo ${tn}`,
        rarity: rar,
        type: `helmet`,
        slot: `helmet`,
        stackMax: 1,
        stats: { vit: 3 * t },
        price: 0,
        unique: !1,
      };
      e[`drop_armor_${t}`] = {
        id: `drop_armor_${t}`,
        name: `Armadura ${tn}`,
        rarity: rar,
        type: `armor`,
        slot: `armor`,
        stackMax: 1,
        stats: { vit: 4 * t },
        price: 0,
        unique: !1,
      };
      for (let [c, st] of [
        [`vanguard`, { str: 3 * t }],
        [`reaper`, { str: 2 * t, agi: 2 * t }],
        [`arcanist`, { int: 4 * t }],
      ])
        e[`drop_weapon_${c}_${t}`] = {
          id: `drop_weapon_${c}_${t}`,
          name: `Arma ${tn}`,
          rarity: rar,
          type: `weapon`,
          slot: `weapon`,
          classRestriction: c,
          stackMax: 1,
          stats: st,
          price: 0,
          unique: !1,
        };
    }
    for (let [kind, def] of Object.entries(ACC_KINDS))
      for (let t = 1; t <= 5; t++) {
        let id = `drop_acc_${kind}_${t}`;
        e[id] = {
          id,
          name: `${def.name} ${[`Comum`, `Incomum`, `Raro`, `Épico`, `Lendário`][t - 1]}`,
          rarity: [`common`, `uncommon`, `rare`, `epic`, `legendary`][t - 1],
          type: `accessory`,
          slot: `accessory`,
          stackMax: 1,
          stats: def.stats(t),
          price: 0,
          unique: !1,
        };
      }
    e.material_class_ticket = {
      id: `material_class_ticket`,
      name: `Ticket de Troca de Classe`,
      rarity: `rare`,
      type: `material`,
      stackMax: 99,
      stats: {},
      price: 0,
      unique: !1,
    };
    return (
      (e[dr] = {
        id: dr,
        name: `Fragmento de Chefe`,
        rarity: `rare`,
        type: `material`,
        stackMax: 99,
        stats: {},
        price: 0,
        unique: !1,
      }),
      e
    );
  })();
function ta(e) {
  return ea[e]?.name ?? e;
}
const HORDE_SKINS = [
  { id: `slime`, ch: 18, file: `assets/monsters/slime-walk.png`, fw: 156, fh: 156, frames: 6 },
  { id: `mimic`, ch: 28, file: `assets/monsters/mimic-walk.png`, fw: 146, fh: 146, frames: 6 },
  { id: `rat`, ch: 19, file: `assets/monsters/rat-run.png`, fw: 70, fh: 70, frames: 8 },
  { id: `bat`, ch: 24, file: `assets/monsters/bat-fly.png`, fw: 87, fh: 87, frames: 11 },
  { id: `goblin`, ch: 37, file: `assets/monsters/goblin-attack.png`, fw: 150, fh: 150, frames: 12 },
  { id: `mushroom`, ch: 37, file: `assets/monsters/mushroom-attack.png`, fw: 150, fh: 150, frames: 11 },
  { id: `flyingeye`, ch: 24, file: `assets/monsters/flyingeye-attack.png`, fw: 150, fh: 150, frames: 6 },
  { id: `skeleton`, ch: 50, file: `assets/monsters/skeleton-attack.png`, fw: 150, fh: 150, frames: 6 },
  { id: `soldier`, ch: 21, file: `assets/monsters/soldier-walk.png`, fw: 100, fh: 100, frames: 8 },
];
// Tamanho padrão: a altura do conteúdo visível de cada sprite (mediana dos frames) é normalizada
// para MON_REF. Os valores de MON_CH são medidos nos PNGs (orc, blood monster e demon).
const MON_REF = 18;
const BOSS_SKIN = `mimicboss`;
const TYPE_OF = {
  brute: `orc`,
  swarmer: `blood`,
  shooter: `demon`,
  slime: `slime`,
  mimic: `mimic`,
  rat: `rat`,
  bat: `bat`,
  goblin: `goblin`,
  soldier: `soldier`,
  skeleton: `skeleton`,
  mushroom: `mushroom`,
  flyingeye: `flyingeye`,
};
const MON_ANIMS = {
  mimicboss: {
    size: 30,
    anims: {
      idle: { file: `assets/monsters/mimicboss-idle.png`, fw: 146, fh: 146, start: 0, end: 8, fps: 6, loop: true },
      walk: { file: `assets/monsters/mimicboss-idle.png`, fw: 146, fh: 146, start: 0, end: 8, fps: 6, loop: true },
      attack: { file: `assets/monsters/mimicboss-attack.png`, fw: 146, fh: 146, start: 0, end: 12, fps: 12, loop: false },
      hurt: { file: `assets/monsters/mimicboss-transform.png`, fw: 146, fh: 146, start: 0, end: 3, fps: 16, loop: false },
      death: { file: `assets/monsters/mimicboss-transform.png`, fw: 146, fh: 146, start: 0, end: 6, fps: 9, loop: false },
    },
  },
  orc: { size: 18, anims: {
    idle: { file: `assets/monsters/orc-idle.png`, fw: 100, fh: 100, start: 0, end: 5, fps: 6, loop: true },
    walk: { file: `assets/monsters/orc-walk.png`, fw: 100, fh: 100, start: 0, end: 7, fps: 9, loop: true },
    attack: { file: `assets/monsters/orc-attack.png`, fw: 100, fh: 100, start: 0, end: 5, fps: 14, loop: false },
    hurt: { file: `assets/monsters/orc-hurt.png`, fw: 100, fh: 100, start: 0, end: 3, fps: 12, loop: false },
    death: { file: `assets/monsters/orc-death.png`, fw: 100, fh: 100, start: 0, end: 3, fps: 10, loop: false },
  }},
  blood: { size: 15, anims: {
    idle: { file: `assets/monsters/blood-idle.png`, fw: 100, fh: 100, start: 0, end: 5, fps: 6, loop: true },
    walk: { file: `assets/monsters/blood-walk.png`, fw: 100, fh: 100, start: 0, end: 7, fps: 9, loop: true },
    attack: { file: `assets/monsters/blood-attack.png`, fw: 100, fh: 100, start: 0, end: 7, fps: 14, loop: false },
    hurt: { file: `assets/monsters/blood-hurt.png`, fw: 100, fh: 100, start: 0, end: 3, fps: 12, loop: false },
    death: { file: `assets/monsters/blood-death.png`, fw: 100, fh: 100, start: 0, end: 3, fps: 10, loop: false },
  }},
  demon: { size: 20, anims: {
    idle: { file: `assets/monsters/demon-idle.png`, fw: 100, fh: 100, start: 0, end: 5, fps: 6, loop: true },
    walk: { file: `assets/monsters/demon-walk.png`, fw: 100, fh: 100, start: 0, end: 7, fps: 9, loop: true },
    attack: { file: `assets/monsters/demon-attack.png`, fw: 100, fh: 100, start: 0, end: 6, fps: 14, loop: false },
    hurt: { file: `assets/monsters/demon-hurt.png`, fw: 100, fh: 100, start: 0, end: 3, fps: 12, loop: false },
    death: { file: `assets/monsters/demon-death.png`, fw: 100, fh: 100, start: 0, end: 3, fps: 10, loop: false },
  }},
  soldier: { size: 21, anims: {
    idle: { file: `assets/monsters/soldier-idle.png`, fw: 100, fh: 100, start: 0, end: 5, fps: 6, loop: true },
    walk: { file: `assets/monsters/soldier-walk.png`, fw: 100, fh: 100, start: 0, end: 7, fps: 9, loop: true },
    attack: { file: `assets/monsters/soldier-attack.png`, fw: 100, fh: 100, start: 0, end: 5, fps: 14, loop: false },
    hurt: { file: `assets/monsters/soldier-hurt.png`, fw: 100, fh: 100, start: 0, end: 3, fps: 12, loop: false },
    death: { file: `assets/monsters/soldier-death.png`, fw: 100, fh: 100, start: 0, end: 3, fps: 10, loop: false },
  }},
  slime: { size: 18, anims: {
    idle: { file: `assets/monsters/slime-idle.png`, fw: 156, fh: 156, start: 0, end: 13, fps: 6, loop: true },
    walk: { file: `assets/monsters/slime-walk.png`, fw: 156, fh: 156, start: 0, end: 5, fps: 9, loop: true },
    attack: { file: `assets/monsters/slime-attack.png`, fw: 156, fh: 156, start: 0, end: 18, fps: 14, loop: false },
    hurt: { file: `assets/monsters/slime-hurt.png`, fw: 156, fh: 156, start: 0, end: 2, fps: 12, loop: false },
    death: { file: `assets/monsters/slime-death.png`, fw: 156, fh: 156, start: 0, end: 10, fps: 10, loop: false },
  }},
  mimic: { size: 28, anims: {
    idle: { file: `assets/monsters/mimic-walk.png`, fw: 146, fh: 146, start: 0, end: 2, fps: 4, loop: true },
    walk: { file: `assets/monsters/mimic-walk.png`, fw: 146, fh: 146, start: 0, end: 5, fps: 9, loop: true },
    attack: { file: `assets/monsters/mimic-attack.png`, fw: 146, fh: 146, start: 0, end: 13, fps: 14, loop: false },
    hurt: { file: `assets/monsters/mimic-hurt.png`, fw: 146, fh: 146, start: 0, end: 2, fps: 12, loop: false },
    death: { file: `assets/monsters/mimic-death.png`, fw: 146, fh: 146, start: 0, end: 5, fps: 10, loop: false },
  }},
  rat: { size: 19, anims: {
    idle: { file: `assets/monsters/rat-idle.png`, fw: 70, fh: 70, start: 0, end: 9, fps: 6, loop: true },
    walk: { file: `assets/monsters/rat-walk.png`, fw: 70, fh: 70, start: 0, end: 7, fps: 9, loop: true },
    attack: { file: `assets/monsters/rat-attack.png`, fw: 70, fh: 70, start: 0, end: 11, fps: 14, loop: false },
    hurt: { file: `assets/monsters/rat-hurt.png`, fw: 70, fh: 70, start: 0, end: 2, fps: 12, loop: false },
    death: { file: `assets/monsters/rat-death.png`, fw: 70, fh: 70, start: 0, end: 5, fps: 10, loop: false },
  }},
  bat: { size: 24, anims: {
    idle: { file: `assets/monsters/bat-idle.png`, fw: 87, fh: 87, start: 0, end: 10, fps: 6, loop: true },
    walk: { file: `assets/monsters/bat-walk.png`, fw: 87, fh: 87, start: 0, end: 10, fps: 9, loop: true },
    attack: { file: `assets/monsters/bat-attack.png`, fw: 87, fh: 87, start: 0, end: 10, fps: 14, loop: false },
    hurt: { file: `assets/monsters/bat-hurt.png`, fw: 87, fh: 87, start: 0, end: 2, fps: 12, loop: false },
    death: { file: `assets/monsters/bat-death.png`, fw: 87, fh: 87, start: 0, end: 3, fps: 10, loop: false },
  }},
  goblin: { size: 37, anims: {
    idle: { file: `assets/monsters/goblin-attack.png`, fw: 150, fh: 150, start: 0, end: 3, fps: 5, loop: true },
    walk: { file: `assets/monsters/goblin-attack.png`, fw: 150, fh: 150, start: 0, end: 11, fps: 10, loop: true },
    attack: { file: `assets/monsters/goblin-attack.png`, fw: 150, fh: 150, start: 0, end: 11, fps: 16, loop: false },
    hurt: { file: `assets/monsters/goblin-attack.png`, fw: 150, fh: 150, start: 0, end: 1, fps: 14, loop: false },
    death: { file: `assets/monsters/goblin-attack.png`, fw: 150, fh: 150, start: 0, end: 11, fps: 8, loop: false },
  }},
  mushroom: { size: 37, anims: {
    idle: { file: `assets/monsters/mushroom-attack.png`, fw: 150, fh: 150, start: 0, end: 3, fps: 5, loop: true },
    walk: { file: `assets/monsters/mushroom-attack.png`, fw: 150, fh: 150, start: 0, end: 10, fps: 10, loop: true },
    attack: { file: `assets/monsters/mushroom-attack.png`, fw: 150, fh: 150, start: 0, end: 10, fps: 16, loop: false },
    hurt: { file: `assets/monsters/mushroom-attack.png`, fw: 150, fh: 150, start: 0, end: 1, fps: 14, loop: false },
    death: { file: `assets/monsters/mushroom-attack.png`, fw: 150, fh: 150, start: 0, end: 10, fps: 8, loop: false },
  }},
  flyingeye: { size: 24, anims: {
    idle: { file: `assets/monsters/flyingeye-attack.png`, fw: 150, fh: 150, start: 0, end: 3, fps: 5, loop: true },
    walk: { file: `assets/monsters/flyingeye-attack.png`, fw: 150, fh: 150, start: 0, end: 5, fps: 10, loop: true },
    attack: { file: `assets/monsters/flyingeye-attack.png`, fw: 150, fh: 150, start: 0, end: 5, fps: 16, loop: false },
    hurt: { file: `assets/monsters/flyingeye-attack.png`, fw: 150, fh: 150, start: 0, end: 1, fps: 14, loop: false },
    death: { file: `assets/monsters/flyingeye-attack.png`, fw: 150, fh: 150, start: 0, end: 5, fps: 8, loop: false },
  }},
  skeleton: { size: 50, anims: {
    idle: { file: `assets/monsters/skeleton-attack.png`, fw: 150, fh: 150, start: 0, end: 3, fps: 5, loop: true },
    walk: { file: `assets/monsters/skeleton-attack.png`, fw: 150, fh: 150, start: 0, end: 5, fps: 10, loop: true },
    attack: { file: `assets/monsters/skeleton-attack.png`, fw: 150, fh: 150, start: 0, end: 5, fps: 16, loop: false },
    hurt: { file: `assets/monsters/skeleton-attack.png`, fw: 150, fh: 150, start: 0, end: 1, fps: 14, loop: false },
    death: { file: `assets/monsters/skeleton-attack.png`, fw: 150, fh: 150, start: 0, end: 5, fps: 8, loop: false },
  }},
};

const HORDE = {
  minionsMax: 5,
  minionRespawnSeconds: 2.5,
  bossHpMult: 100,
  bossDamageMult: 10,
  bossRadiusMult: 2,
  minionHpMult: 20,
  minionSpeedMult: 10,
  minionDamageMult: 3,
};
const POWER_KINDS = [
  { id: `dano`, name: `Fúria`, base: 0.12, label: `de dano` },
  { id: `vida`, name: `Couraça`, base: 0.15, label: `de vida` },
  { id: `vel`, name: `Celeridade`, base: 0.1, label: `de velocidade` },
];
const SOUL_RARITY = [`common`, `uncommon`, `rare`, `legendary`, `mythic`];
const SOUL_RARITY_NAME = { common: `Comum`, uncommon: `Incomum`, rare: `Raro`, legendary: `Lendário`, mythic: `Mítico` };
function hslInt(h, sat, lig) {
  const c = (1 - Math.abs(2 * lig - 1)) * sat,
    x = c * (1 - Math.abs(((h / 60) % 2) - 1)),
    m = lig - c / 2,
    hh = ((h % 360) + 360) % 360;
  let r = 0,
    g = 0,
    b = 0;
  if (hh < 60) [r, g, b] = [c, x, 0];
  else if (hh < 120) [r, g, b] = [x, c, 0];
  else if (hh < 180) [r, g, b] = [0, c, x];
  else if (hh < 240) [r, g, b] = [0, x, c];
  else if (hh < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return (Math.round((r + m) * 255) << 16) | (Math.round((g + m) * 255) << 8) | Math.round((b + m) * 255);
}
function soulColor(seq) {
  return hslInt((seq * 137.508) % 360, 0.75, 0.6);
}
let ACTIVE_SIM = null;
const SOUL_PRICE = { common: 10000, uncommon: 25000, rare: 60000, legendary: 150000, mythic: 400000 };
function soulPrice(s) {
  return SOUL_PRICE[s?.rarity] ?? 10000;
}
function soulColorOf(s) {
  if (s && s.color != null) return s.color;
  let h = 0;
  for (let ch of String(s?.id ?? ``)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return hslInt(h % 360, 0.75, 0.6);
}
function attachSoulTip(el, s) {
  el.addEventListener(`mouseenter`, () => {
    let t = itemTipEl();
    t.innerHTML = ``;
    let name = document.createElement(`strong`);
    name.textContent = s.name;
    name.style.color = colorHex(soulColorOf(s));
    let body = document.createElement(`div`);
    body.style.cssText = `margin-top:6px;border-top:1px solid #333;padding-top:4px`;
    for (let ln of soulInfoText(s).split(`\n`).slice(1)) {
      let d = document.createElement(`div`);
      d.textContent = ln;
      body.append(d);
    }
    t.append(name, body);
    t.style.display = `block`;
  });
  el.addEventListener(`mousemove`, (ev) => {
    let t = itemTipEl();
    t.style.left = ev.clientX + 14 + `px`;
    t.style.top = ev.clientY + 14 + `px`;
  });
  el.addEventListener(`mouseleave`, () => {
    itemTipEl().style.display = `none`;
  });
  return el;
}
function colorHex(c) {
  return `#${((c >>> 0) & 0xffffff).toString(16).padStart(6, `0`)}`;
}
function bonusMult(bv, kind) {
  return bv && bv.bonus && bv.bonus.kind === kind ? 1 + bv.bonus.value : 1;
}
function soulMult(soul, kind) {
  return soul && soul.bonus && soul.bonus.kind === kind ? 1 + soul.bonus.value : 1;
}
function soulInfoText(s) {
  if (!s) return ``;
  const k = POWER_KINDS.find((x) => x.id === (s.bonus && s.bonus.kind));
  return [
    s.name,
    `Raridade: ${SOUL_RARITY_NAME[s.rarity] || `Comum`}`,
    `Aparência: ${s.skin || `—`}`,
    `Minions: ${s.minionSkin || `—`}`,
    `Poder: ${k ? `${k.name} +${Math.round(s.bonus.value * 100)}% ${k.id === `vida` ? `de respawn dos minions` : k.label}` : `—`}`,
  ].join(`\n`);
}
function pickSkin(rng) {
  return HORDE_SKINS[Math.floor(rng.next() * HORDE_SKINS.length)].id;
}
const HERO = {
  fw: 96,
  fh: 80,
  frames: 8,
  scale: 2.0,
  // Sprite do Adventurer (mesma aparência para todas as classes).
  sheets: [
  { anim: `idle`, dir: `down`, file: `assets/hero/idle-down.png` },
  { anim: `idle`, dir: `left`, file: `assets/hero/idle-left.png` },
  { anim: `idle`, dir: `right`, file: `assets/hero/idle-right.png` },
  { anim: `idle`, dir: `up`, file: `assets/hero/idle-up.png` },
  { anim: `run`, dir: `down`, file: `assets/hero/run-down.png` },
  { anim: `run`, dir: `left`, file: `assets/hero/run-left.png` },
  { anim: `run`, dir: `right`, file: `assets/hero/run-right.png` },
  { anim: `run`, dir: `up`, file: `assets/hero/run-up.png` },
  { anim: `atk1`, dir: `down`, file: `assets/hero/atk1-down.png` },
  { anim: `atk1`, dir: `left`, file: `assets/hero/atk1-left.png` },
  { anim: `atk1`, dir: `right`, file: `assets/hero/atk1-right.png` },
  { anim: `atk1`, dir: `up`, file: `assets/hero/atk1-up.png` },
  { anim: `atk2`, dir: `down`, file: `assets/hero/atk2-down.png` },
  { anim: `atk2`, dir: `left`, file: `assets/hero/atk2-left.png` },
  { anim: `atk2`, dir: `right`, file: `assets/hero/atk2-right.png` },
  { anim: `atk2`, dir: `up`, file: `assets/hero/atk2-up.png` },
  ],
  fps: { idle: 8, run: 12, atk1: 16, atk2: 16 },
  attackMs: 480,
};
// Direção pelo movimento NA TELA (o que a câmera vê): para cima mostra as costas.
function heroDirFromDelta(dx, dy) {
  if (Math.abs(dy) >= Math.abs(dx) * 0.6) return dy < 0 ? `up` : `down`;
  return dx < 0 ? `left` : `right`;
}
// Escolhe e toca a animação do herói (idle, run ou ataque) conforme estado do jogador.
function heroUpdate(sp, dx, dy, moving, attackId, now) {
  if (moving && (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05)) sp.heroDir = heroDirFromDelta(dx, dy);
  let dir = sp.heroDir || `down`;
  if (attackId !== undefined && attackId !== sp.heroAtkSeen) {
    sp.heroAtkSeen = attackId;
    sp.heroAtkUntil = now + HERO.attackMs;
    sp.play(`ad-${attackId % 2 ? `atk1` : `atk2`}-${dir}`, false);
    return;
  }
  if (now < (sp.heroAtkUntil || 0)) return;
  let key = `ad-${moving ? `run` : `idle`}-${dir}`;
  if (sp.anims && sp.anims.currentAnim?.key !== key) sp.play(key, true);
}
const ICON_ATLAS_SRC = `assets/sprites/item-icons.png`;
const ICON_IDX = { iron: 3, leather: 4, shard: 5 },
  ICON_VARIANTS = { helmet: [0], armor: [1, 14, 15, 16, 17, 18, 19, 20], weapon: [2, 6, 7, 8, 9, 10, 11, 12, 13] },
  ICON_TINT = {
    uncommon: `rgba(85,221,85,.45)`,
    rare: `rgba(77,166,255,.45)`,
    legendary: `rgba(255,162,58,.45)`,
    mythic: `rgba(192,112,255,.45)`,
  },
  ICON_CACHE = {},
  ICON_IMG = new Image();
ICON_IMG.src = ICON_ATLAS_SRC;
const ARMOUR_SHEET_SRC = `assets/sprites/armours.png`,
  ARMOUR_CELL = 16,
  ARMOUR_COLS = 9,
  ARMOUR_IMG = new Image();
ARMOUR_IMG.src = ARMOUR_SHEET_SRC;
const HELMET_SHEET_SRC = `assets/sprites/helmets.png`,
  HELMET_CELL = 32,
  HELMET_IMG = new Image();
HELMET_IMG.src = HELMET_SHEET_SRC;
const RELIC_SHEET_SRC = `assets/sprites/relics.png`,
  RELIC_CELL = 32,
  RELIC_IMG = new Image();
RELIC_IMG.src = RELIC_SHEET_SRC;
function relicCell(e) {
  let m = e.match(/^shop_relic_(\w+)_(\d+)$/);
  if (m) {
    let i = +m[2] - 1;
    if (m[1] === `orbe`) return 10 + (i % 6);
    if (m[1] === `amuleto`) return 16 + (i % 4);
    return i % 10;
  }
  let b = e.match(/^relic-(\d+)$/);
  if (b) return (+b[1] - 1) % 20;
  return 0;
}
const WEAPON_SHEET_SRC = `assets/sprites/weapons.png`,
  WEAPON_CELL = 32,
  WEAPON_IMG = new Image();
WEAPON_IMG.src = WEAPON_SHEET_SRC;
const WEAPON_POOL = { vanguard: 0, reaper: 15, arcanist: 43 };
function weaponCell(e) {
  let cls = [`vanguard`, `reaper`, `arcanist`].find((c) => e.includes(c));
  let base = WEAPON_POOL[cls] ?? 0;
  let m = e.match(/^shop_weapon_\w+_(\d+)$/);
  if (m) return base + ((+m[1] - 1) % 10);
  let b = e.match(/^boss-(\d+)-weapon/);
  if (b) return base + ((+b[1] - 1) % 10);
  let d = e.match(/^drop_weapon_\w+_(\d)$/);
  if (d) return base + ((+d[1] - 1) % 10);
  return base;
}
function helmetCell(e) {
  if (e === `helmet_leather`) return 0;
  if (e === `helmet_iron`) return 1;
  let m = e.match(/^shop_helmet_(\w+)_(\d+)$/);
  if (m) {
    let f = [`elmo`, `capacete`, `coroa`].indexOf(m[1]);
    return 2 + Math.max(0, f) * 10 + (+m[2] - 1);
  }
  let d = e.match(/^drop_helmet_(\d)$/);
  if (d) return (+d[1] + 1) % 32;
  let b = e.match(/^boss-(\d+)-helmet$/);
  if (b) return (+b[1] * 3) % 32;
  return 0;
}
function armorCell(e) {
  if (e === `armor_leather`) return 0;
  if (e === `armor_chain`) return 18;
  let m = e.match(/^shop_armor_(\w+)_(\d+)$/);
  if (m) {
    let f = [`armadura`, `peitoral`, `couraca`].indexOf(m[1]);
    return 20 + Math.max(0, f) * 10 + (+m[2] - 1);
  }
  let d = e.match(/^drop_armor_(\d)$/);
  if (d) return 60 + (+d[1] - 1);
  let b = e.match(/^boss-(\d+)-armor$/);
  if (b) return 70 + (+b[1] - 1);
  return 0;
}
function icHash(s) {
  let h = 0;
  for (let ch of s) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return Math.abs(h);
}
function icIndex(itemId, k) {
  if (ICON_VARIANTS[k]) {
    let v = ICON_VARIANTS[k];
    return v[icHash(itemId) % v.length];
  }
  return ICON_IDX[k];
}
function icKey(e) {
  if (/^shop_weapon_/.test(e)) return `weapon`;
  if (/^shop_relic_|^relic-\d+$/.test(e)) return `relic`;
  let m = e.match(/^boss-\d+-(helmet|armor|weapon)/);
  if (m) return m[1];
  if (/^helmet_|^drop_helmet_|^shop_helmet_/.test(e)) return `helmet`;
  if (/^armor_|^drop_armor_|^shop_armor_/.test(e)) return `armor`;
  if (/^weapon_|^drop_weapon_/.test(e)) return `weapon`;
  return (
    { material_iron_ore: `iron`, material_leather_scrap: `leather`, material_boss_shard: `shard` }[e] || null
  );
}
function icUrl(e) {
  let k = icKey(e);
  if (!k) return null;
  let armour = k === `armor`,
    helmet = k === `helmet`,
    relic = k === `relic`,
    weapon = k === `weapon`,
    src = armour ? ARMOUR_IMG : helmet ? HELMET_IMG : relic ? RELIC_IMG : weapon ? WEAPON_IMG : ICON_IMG;
  if (!src.complete || !src.naturalWidth) return null;
  let rar = ea[e]?.rarity || `common`,
    key = e + `|` + rar;
  if (ICON_CACHE[key]) return ICON_CACHE[key];
  let c = document.createElement(`canvas`);
  c.width = 32;
  c.height = 32;
  let x = c.getContext(`2d`);
  x.imageSmoothingEnabled = !1;
  if (helmet) {
    x.drawImage(HELMET_IMG, helmetCell(e) * HELMET_CELL, 0, HELMET_CELL, HELMET_CELL, 0, 0, 32, 32);
    return (ICON_CACHE[key] = c.toDataURL());
  }
  if (relic) {
    x.drawImage(RELIC_IMG, relicCell(e) * RELIC_CELL, 0, RELIC_CELL, RELIC_CELL, 0, 0, 32, 32);
    return (ICON_CACHE[key] = c.toDataURL());
  }
  if (weapon) {
    x.drawImage(WEAPON_IMG, weaponCell(e) * WEAPON_CELL, 0, WEAPON_CELL, WEAPON_CELL, 0, 0, 32, 32);
    return (ICON_CACHE[key] = c.toDataURL());
  }
  if (armour) {
    let idx = armorCell(e),
      sx = (idx % ARMOUR_COLS) * ARMOUR_CELL,
      sy = Math.floor(idx / ARMOUR_COLS) * ARMOUR_CELL;
    x.drawImage(ARMOUR_IMG, sx, sy, ARMOUR_CELL, ARMOUR_CELL, 0, 0, 32, 32);
    return (ICON_CACHE[key] = c.toDataURL());
  }
  x.drawImage(ICON_IMG, icIndex(e, k) * 32, 0, 32, 32, 0, 0, 32, 32);
  if (ICON_TINT[rar]) {
    x.globalCompositeOperation = `source-atop`;
    x.fillStyle = ICON_TINT[rar];
    x.fillRect(0, 0, 32, 32);
  }
  return (ICON_CACHE[key] = c.toDataURL());
}
const RARITY_LABEL = { common: `Comum`, uncommon: `Incomum`, rare: `Raro`, epic: `Épico`, legendary: `Lendário`, mythic: `Mítico` },
  RARITY_COLOR = { common: `#d8d8d8`, uncommon: `#55dd55`, rare: `#4da6ff`, epic: `#a855f7`, legendary: `#ffa23a`, mythic: `#ff5c8a` };
function pickIconKey(scene, id) {
  let u = icUrl(id);
  if (!u) return null;
  let key = `pick|${id}|${ea[id]?.rarity || `common`}`;
  if (!scene.textures.exists(key)) {
    scene.pickLoading = scene.pickLoading || {};
    if (!scene.pickLoading[key]) {
      scene.pickLoading[key] = 1;
      scene.textures.addBase64(key, u);
    }
    return null;
  }
  scene.textures.get(key).setFilter(l.default.Textures.FilterMode.NEAREST);
  return key;
}
const SOUL_SRC = `assets/sprites/alma-boss.png`;
function soulIconEl(color) {
  let i = document.createElement(`img`);
  i.width = 32;
  i.height = 32;
  i.style.imageRendering = `pixelated`;
  if (color == null) {
    i.src = SOUL_SRC;
    return i;
  }
  let src = new Image();
  src.onload = () => {
    let c = document.createElement(`canvas`);
    c.width = src.width;
    c.height = src.height;
    let x = c.getContext(`2d`);
    x.drawImage(src, 0, 0);
    x.globalCompositeOperation = `multiply`;
    x.fillStyle = colorHex(color);
    x.fillRect(0, 0, c.width, c.height);
    x.globalCompositeOperation = `destination-in`;
    x.drawImage(src, 0, 0);
    i.src = c.toDataURL();
  };
  src.src = SOUL_SRC;
  return i;
}
function lootHex(id) {
  let r = ea[id]?.rarity || `common`;
  return parseInt((RARITY_COLOR[r] || `#ffffff`).slice(1), 16);
}
function drawTicketGround(g, x, y, s, tm) {
  let w = 22 * s,
    h = 13 * s,
    x0 = x - w / 2,
    y0 = y - h / 2,
    bob = Math.sin(tm / 300) * 0.8 * s;
  g.fillStyle(0x000000, 0.45).fillRoundedRect(x0 + 1 * s, y0 + 2.5 * s + bob, w, h, 2.5 * s);
  g.fillStyle(0xfff1c7, 1).fillRoundedRect(x0, y0 + bob, w, h, 2.5 * s);
  g.lineStyle(1.5 * s, 0x4da6ff, 1).strokeRoundedRect(x0, y0 + bob, w, h, 2.5 * s);
  let cy = y + bob;
  g.fillStyle(0x0d0f1a, 1).fillCircle(x0, cy, 2.6 * s).fillCircle(x0 + w, cy, 2.6 * s);
  g.lineStyle(1 * s, 0x4da6ff, 0.9);
  for (let dx = w * 0.7; dx < w - 3 * s; dx += 3 * s) g.lineBetween(x0 + dx, y0 + 2 * s + bob, x0 + dx, y0 + h - 2 * s + bob);
  g.fillStyle(0x4da6ff, 1).fillRoundedRect(x0 + 3 * s, cy - 2.5 * s, 7 * s, 2 * s, 1 * s);
  g.fillStyle(0x8a6420, 0.8).fillRect(x0 + 3 * s, cy + 0.5 * s, 5 * s, 1 * s);
  let sp = 0.6 + 0.4 * Math.sin(tm / 200);
  g.fillStyle(0xf2c46b, sp).fillPoints([lh(x0 + w * 0.82, cy - 2.6 * s), lh(x0 + w * 0.82 + 1.6 * s, cy), lh(x0 + w * 0.82, cy + 2.6 * s), lh(x0 + w * 0.82 - 1.6 * s, cy)], !0);
}
const STAT_LABEL = { str: `Força`, agi: `Agilidade`, int: `Inteligência`, vit: `Vitalidade` };
const STAT_ABBR = { str: `For`, agi: `Agi`, int: `Int`, vit: `Vit` };
function itemTipEl() {
  let t = document.getElementById(`item-tip`);
  if (!t) {
    t = document.createElement(`div`);
    t.id = `item-tip`;
    t.style.cssText = `position:fixed;z-index:100000;pointer-events:none;display:none;background:#14141c;border:1px solid #555;border-radius:6px;padding:8px 10px;min-width:160px;max-width:260px;font-family:Georgia,serif;font-size:13px;color:#f2e6ff;box-shadow:0 4px 16px #000`;
    document.body.append(t);
  }
  return t;
}
function attachItemTip(el, itemId) {
  let d = ea[itemId];
  if (!d) return el;
  el.addEventListener(`mouseenter`, () => {
    let t = itemTipEl(),
      rar = d.rarity || `common`;
    t.innerHTML = ``;
    let name = document.createElement(`strong`);
    name.textContent = d.name;
    name.style.color = RARITY_COLOR[rar] || `#fff`;
    let rl = document.createElement(`div`);
    rl.textContent = RARITY_LABEL[rar] || rar;
    rl.style.cssText = `font-size:11px;color:${RARITY_COLOR[rar] || `#aaa`};opacity:.8`;
    t.append(name, rl);
    let entries = Object.entries(d.stats || {});
    if (entries.length) {
      let ul = document.createElement(`div`);
      ul.style.cssText = `margin-top:6px;border-top:1px solid #333;padding-top:4px`;
      for (let [k, v] of entries) {
        let line = document.createElement(`div`);
        line.textContent = `${STAT_LABEL[k] || k} +${v}`;
        ul.append(line);
      }
      t.append(ul);
    }
    t.style.display = `block`;
  });
  el.addEventListener(`mousemove`, (ev) => {
    let t = itemTipEl();
    t.style.left = ev.clientX + 14 + `px`;
    t.style.top = ev.clientY + 14 + `px`;
  });
  el.addEventListener(`mouseleave`, () => {
    itemTipEl().style.display = `none`;
  });
  return el;
}
function icEl(e) {
  let u = icUrl(e);
  if (u) {
    let i = document.createElement(`img`);
    i.src = u;
    i.width = 32;
    i.height = 32;
    i.style.imageRendering = `pixelated`;
    return i;
  }
  return na(e);
}
function na(e) {
  if (e === `material_class_ticket`) return `🎟️`;
  if (e === `material_iron_ore`) return `⛏️`;
  if (e === `material_leather_scrap`) return `🧵`;
  if (e === `material_boss_shard`) return `💎`;
  if (e === `helmet_leather`) return `🧢`;
  if (e === `helmet_iron`) return `⛑️`;
  if (e === `armor_leather`) return `🦺`;
  if (e === `armor_chain`) return `🛡️`;
  let m = e.match(/^boss-(\d+)-(helmet|armor|weapon-(vanguard|reaper|arcanist))$/);
  if (m) {
    let i = +m[1] - 1,
      H = [`🪖`, `🌊`, `🎭`, `🪞`, `🦅`, `🍂`, `🔥`, `🦴`, `🌑`, `👑`],
      A = [`🛡️`, `🐚`, `🧥`, `🕸️`, `⚡`, `🌾`, `🌋`, `🪨`, `🕳️`, `🌌`],
      W = {
        vanguard: [`🗡️`, `🔱`, `🔗`, `🪓`, `⚔️`, `🔪`, `🔥`, `🦴`, `🌑`, `🌟`],
        reaper: [`🌾`, `🪝`, `🕷️`, `🌓`, `🥀`, `🪚`, `🌪️`, `🦷`, `🌘`, `🌙`],
        arcanist: [`🪄`, `🫧`, `🔮`, `🎋`, `🌩️`, `🔆`, `🌋`, `🗿`, `✨`, `🌠`],
      };
    return m[2] === `helmet` ? H[i] : m[2] === `armor` ? A[i] : W[m[3]][i];
  }
  let r = e.match(/^relic-(\d+)$/);
  if (r) return [`⏳`, `⚡`, `🌀`, `💥`, `🔁`, `🪐`, `🪶`, `☄️`, `🌪️`, `💫`][+r[1] - 1];
  let d = ea[e];
  if (!d) return `📦`;
  if (d.icon) return d.icon;
  let acm = e.match(/^drop_acc_(\w+)_(\d)$/);
  if (acm && ACC_KINDS[acm[1]]) return ACC_KINDS[acm[1]].icons[+acm[2] - 1];
  let t = e.match(/^drop_(helmet|armor|weapon_\w+)_(\d)$/);
  if (t) {
    let k = +t[2] - 1;
    if (t[1] === `helmet`) return [`🪖`, `⛑️`, `🎖️`, `🏅`, `👑`][k];
    if (t[1] === `armor`) return [`🦺`, `🥋`, `🛡️`, `🧥`, `🏰`][k];
    return {
      vanguard: [`🗡️`, `⚔️`, `🔱`, `🪓`, `🌟`],
      reaper: [`🌾`, `🪝`, `🪚`, `🌘`, `🌙`],
      arcanist: [`🪄`, `🔮`, `🎋`, `🌩️`, `✨`],
    }[d.classRestriction][k];
  }
  if (d.type === `weapon`)
    return { vanguard: `🗡️`, reaper: `🌾`, arcanist: `🪄` }[d.classRestriction] || `⚔️`;
  if (d.type === `helmet`) return `🪖`;
  if (d.type === `armor`) return `🦺`;
  return `📦`;
}
function ra(e) {
  let t = ea[e];
  if (!t || t.type !== `weapon`) return null;
  switch (t.classRestriction) {
    case `vanguard`:
      return `sword`;
    case `reaper`:
      return `scythe`;
    case `arcanist`:
      return `staff`;
    default:
      return null;
  }
}
function Z(e, t = {}, ...n) {
  let r = document.createElement(e);
  for (let [e, n] of Object.entries(t))
    typeof n == `function`
      ? r.addEventListener(e.replace(/^on/, ``), n)
      : e === `class`
        ? (r.className = n)
        : r.setAttribute(e, n);
  for (let e of n) e != null && e !== !1 && r.append(typeof e == `string` ? document.createTextNode(e) : e);
  return r;
}
function ia(e, t, n = `primary`, r = !1) {
  let i = Z(`button`, { class: `btn btn-${n}`, type: `button`, onclick: t }, e);
  return ((i.disabled = r), i);
}
function aa(e, t, n = {}) {
  let r = n.closable !== !1,
    i = Z(`div`, { class: `panel-body` }),
    a = Z(`button`, { class: `panel-close`, type: `button`, "aria-label": `Fechar` }, `✕`),
    o = Z(
      `div`,
      { class: `panel-backdrop`, role: `dialog`, "aria-modal": `true`, "aria-label": t },
      Z(
        `div`,
        { class: `panel ${n.wide ? `panel-wide` : ``}` },
        Z(`header`, { class: `panel-header` }, Z(`h2`, {}, t), r ? a : null),
        i,
      ),
    ),
    s = (e) => {
      e.key === `Escape` && r && c.close();
    },
    c = {
      root: o,
      body: i,
      close() {
        (document.removeEventListener(`keydown`, s), o.remove(), n.onClose?.());
      },
    };
  return (
    a.addEventListener(`click`, () => c.close()),
    document.addEventListener(`keydown`, s),
    e.append(o),
    o.querySelector(`button`)?.focus(),
    c
  );
}
function goldLine(v) {
  return Z(
    `p`,
    { class: `gold-line` },
    Z(`span`, { class: `coin coin-lg` }),
    Z(`span`, { class: `gold-num` }, String(v)),
  );
}
function itemHover(box, id) {
  let name = ta(id),
    price = ea[id]?.price,
    color = RARITY_COLOR[ea[id]?.rarity] || `#eee`;
  box.addEventListener(`mouseenter`, (ev) => shopTipShow(ev, name, price, color));
  box.addEventListener(`mousemove`, (ev) => shopTipMove(ev));
  box.addEventListener(`mouseleave`, shopTipHide);
}
function shopTipShow(ev, name, price, color = `#eee`) {
  shopTipHide();
  let tip = document.createElement(`div`);
  tip.id = `shop-tip`;
  tip.style.cssText = `position:fixed;z-index:100000;pointer-events:none;background:#1b1b22;border:1px solid #555;padding:4px 8px;color:${color};font:12px Georgia,serif;white-space:nowrap`;
  let coin = document.createElement(`span`);
  coin.className = `coin`;
  let label = document.createElement(`span`);
  label.style.color = color;
  label.textContent = price ? `${name}  ${price} ` : name;
  tip.append(label, ...(price ? [coin] : []));
  document.body.append(tip);
  shopTipMove(ev);
}
function shopTipMove(ev) {
  let tip = document.getElementById(`shop-tip`);
  if (tip) {
    tip.style.left = `${ev.clientX + 14}px`;
    tip.style.top = `${ev.clientY + 14}px`;
  }
}
function shopTipHide() {
  document.getElementById(`shop-tip`)?.remove();
}
function openItemMenu(ev, title, opts) {
  ev.preventDefault();
  document.getElementById(`ctx-menu`)?.remove();
  let m = document.createElement(`div`);
  m.id = `ctx-menu`;
  m.style.cssText = `position:fixed;left:${ev.clientX}px;top:${ev.clientY}px;z-index:99999;background:#3e3529;border:1px solid #000;box-shadow:inset 1px 1px 0 #6b5f48,2px 2px 0 rgba(0,0,0,0.5);display:flex;flex-direction:column;min-width:140px;font:12px Georgia,serif`;
  let head = document.createElement(`div`);
  head.textContent = title;
  head.style.cssText = `padding:3px 8px;color:#ff981f;border-bottom:1px solid #000;background:#2e271d;font-weight:bold`;
  m.append(head);
  let onKey = (k) => k.key === `Escape` && close();
  let close = () => {
    m.remove();
    document.removeEventListener(`click`, close);
    document.removeEventListener(`keydown`, onKey);
  };
  for (let o of opts) {
    let base = o.color || `#ffffff`,
      b = document.createElement(`button`);
    b.textContent = o.label;
    b.style.cssText = `padding:3px 8px;cursor:pointer;text-align:left;color:${base};background:transparent;border:0;font:inherit`;
    b.onmouseenter = () => {
      b.style.background = base === `#ff5c5c` ? `#7a2a2a` : `#6b5f48`;
      b.style.color = base === `#ff5c5c` ? `#ffffff` : `#ffff00`;
    };
    b.onmouseleave = () => {
      b.style.background = `transparent`;
      b.style.color = base;
    };
    b.onclick = () => {
      close();
      o.fn();
    };
    m.append(b);
  }
  document.body.append(m);
  setTimeout(() => {
    document.addEventListener(`click`, close);
    document.addEventListener(`keydown`, onKey);
  }, 0);
}
function ocMini(host, text) {
  return new Promise((resolve) => {
    let bd = document.createElement(`div`);
    bd.style.cssText = `position:fixed;inset:0;background:rgba(0,0,0,0.3);z-index:100000;display:flex;align-items:center;justify-content:center`;
    let box = document.createElement(`div`);
    box.style.cssText = `background:#1b1b22;border:1px solid #555;padding:10px 12px;min-width:160px;color:#eee;font-size:13px;display:flex;flex-direction:column;gap:8px;align-items:center`;
    let p = document.createElement(`div`);
    p.textContent = text;
    let row = document.createElement(`div`);
    row.style.cssText = `display:flex;gap:6px`;
    let mk = (label, ok, color) => {
      let b = document.createElement(`button`);
      b.textContent = label;
      b.style.cssText = `padding:4px 10px;cursor:pointer;background:#2a2a33;border:0;color:${color};font-size:12px`;
      b.onclick = () => {
        bd.remove();
        resolve(ok);
      };
      return b;
    };
    row.append(mk(`Cancelar`, !1, `#eee`), mk(`Dropar`, !0, `#ff5c5c`));
    box.append(p, row);
    bd.append(box);
    bd.addEventListener(`click`, (ev) => {
      if (ev.target === bd) {
        bd.remove();
        resolve(!1);
      }
    });
    document.body.append(bd);
  });
}
function oa(e, t) {
  return new Promise((n) => {
    let r = aa(e, `Confirmar`, { closable: !1 });
    r.body.append(
      Z(`p`, {}, t),
      Z(
        `div`,
        { class: `row` },
        ia(
          `Cancelar`,
          () => {
            (r.close(), n(!1));
          },
          `ghost`,
        ),
        ia(
          `Confirmar`,
          () => {
            (r.close(), n(!0));
          },
          `danger`,
        ),
      ),
    );
  });
}
function sa(e) {
  let t = Z(`div`, { class: `toast-stack`, "aria-live": `polite` });
  return (
    e.append(t),
    {
      show(e, n = `info`) {
        let r = Z(`div`, { class: `toast toast-${n}` }, e);
        (t.append(r), setTimeout(() => r.remove(), 3200));
      },
      destroy() {
        t.remove();
      },
    }
  );
}
var ca = [
    [`strength`, `Força`],
    [`agility`, `Agilidade`],
    [`intellect`, `Intelecto`],
    [`vitality`, `Vitalidade`],
  ],
  la = { helmet: `Elmo`, armor: `Armadura`, weapon: `Arma`, relic: `Relíquia` },
  ua = [`helmet`, `armor`, `weapon`, `relic`],
  da = class {
    s;
    host;
    notifier;
    unsubs = [];
    openPanels = [];
    constructor(e, t = document.body) {
      ((this.s = e),
        (this.host = t),
        (this.notifier = sa(t)),
        this.unsubs.push(
          e.bus.on(`ui:levelup`, ({ options: o, pick: k }) => this.showLevelUp(o, k)),
          e.bus.on(`ui:inventory-request`, ({ onClose: oc }) => {
            this.hasOpenPanel() || this.showInventory(oc);
          }),
          e.bus.on(`ui:notification`, ({ message: e, kind: t }) => this.notifier.show(e, t)),
        ));
    }
    notify(e, t = `info`) {
      this.notifier.show(e, t);
    }
    hasOpenPanel() {
      return this.openPanels.length > 0;
    }
    showTrainer(e) {
      let t = this.open(`Treinador`, { wide: !0, onClose: e }),
        tab = `classe`,
        sub = null,
        ICON = { vanguard: `⚔️`, reaper: `💀`, arcanist: `🔮` },
        render = () => {
          let p = this.s.getProfile(),
            cls = nr[p.classId];
          (t.body.replaceChildren(),
            t.body.append(
              Z(
                `div`,
                { class: `tabs` },
                ...[
                  [`classe`, `Classe`],
                  [`atributos`, `Atributos`],
                  [`habilidades`, `Habilidades`],
                ].map(([k, l]) =>
                  ia(
                    l,
                    () => {
                      ((tab = k), render());
                    },
                    tab === k ? `primary` : `ghost`,
                  ),
                ),
              ),
            ));
          if (tab === `classe`) {
            t.body.append(
              Z(
                `p`,
                {},
                `${cls.name} · nível ${p.profileLevel} · ${p.profileXp} / ${this.s.xpForNextLevel(p.profileLevel)} XP`,
              ),
            );
            let list = Z(`div`, { class: `tabs` });
            for (let id of tr) {
              let c = nr[id],
                cur = id === p.classId;
              list.append(
                Z(
                  `button`,
                  {
                    class: `icon-btn${cur ? ` on` : ``}`,
                    title: c.name,
                    type: `button`,
                    onclick: () => {
                      if (cur) return;
                      let r = this.s.changeClass(id);
                      (this.notify(
                        r.ok ? `Classe: ${c.name}.` : (r.message ?? `Não foi possível trocar a classe.`),
                        r.ok ? `success` : `warning`,
                      ),
                        render());
                    },
                  },
                  ICON[id],
                ),
              );
            }
            (t.body.append(list),
              t.body.append(
                Z(`p`, {}, `${cls.name}: ${cls.description}`),
                Z(`p`, {}, `Tickets de troca: ${this.s.tickets()}`),
              ));
          } else if (tab === `atributos`) {
            t.body.append(Z(`h3`, {}, `Pontos disponíveis: ${p.unspentAttributePoints}`));
            for (let [k, l] of ca)
              t.body.append(
                Z(
                  `div`,
                  { class: `row` },
                  Z(`span`, {}, `${l}: ${p.attributes[k]}`),
                  ia(
                    `+1`,
                    () => {
                      let r = this.s.allocateAttribute(k);
                      (r.ok || this.notify(r.message ?? `Sem pontos.`, `warning`), render());
                    },
                    `ghost`,
                    p.unspentAttributePoints <= 0,
                  ),
                ),
              );
          } else {
            sub = sub || p.classId;
            t.body.append(
              Z(
                `div`,
                { class: `tabs` },
                ...tr.map((id) =>
                  Z(
                    `button`,
                    {
                      class: `icon-btn${sub === id ? ` on` : ``}`,
                      title: nr[id].name,
                      type: `button`,
                      onclick: () => {
                        ((sub = id), render());
                      },
                    },
                    ICON[id],
                  ),
                ),
                ia(
                  `Redistribuir`,
                  async () => {
                    if (!(await oa(this.host, `Redistribuir todos os pontos de skill?`))) return;
                    let r = this.s.respecSkills();
                    (this.notify(
                      r.ok ? `Pontos redistribuídos.` : (r.message ?? `Falhou.`),
                      r.ok ? `success` : `warning`,
                    ),
                      render());
                  },
                  `danger`,
                ),
              ),
            );
            t.body.append(
              Z(
                `p`,
                {},
                `Pontos de skill: ${p.unspentSkillPoints}${sub === p.classId ? `` : ` · árvore de outra classe: só visualização`}`,
              ),
              this.skillTree(sub, render),
            );
          }
        };
      render();
    }
    skillTree(cid, render) {
      let p = this.s.getProfile(),
        byId = new Map(ar.map((x) => [x.id, x])),
        RN = [`0`, `i`, `ii`, `iii`, `iv`, `v`],
        depth = new Map(),
        d = (x) => {
          if (depth.has(x.id)) return depth.get(x.id);
          let v = x.requires.length ? Math.max(...x.requires.map((q) => d(byId.get(q.skillId)))) + 1 : 0;
          return (depth.set(x.id, v), v);
        },
        BR = [
          [`ataque`, `Ataque`],
          [`utilidade`, `Utilidade`],
          [`sobrevivencia`, `Sobrevivência`],
        ],
        wrap = Z(`div`, { class: `tree` });
      for (let [b, lab] of BR) {
        let col = Z(`div`, { class: `tcol` }, Z(`div`, { class: `thead` }, lab)),
          nodes = ar.filter((x) => x.cls === cid && x.branch === b).sort((x, y) => d(x) - d(y));
        (nodes.forEach((x, i) => {
          let st = ds(x, p.unlockedSkills, p.classId, p.unspentSkillPoints),
            ok = condMet(x, p),
            req = x.requires.length
              ? x.requires.map((q) => `${byId.get(q.skillId).name} ${RN[q.rank]}`).join(`, `)
              : `nenhum`,
            tip = Z(
              `div`,
              { class: `tip` },
              Z(`strong`, {}, x.name),
              Z(`p`, {}, x.description),
              Z(`small`, {}, `Requer: ${req}`),
              x.cond ? Z(`small`, {}, `${x.cond.label}${ok ? ` ✔` : ` ✘`}`) : ``,
              Z(`small`, {}, st.reasons.length ? st.reasons.join(` · `) : `Custo: 1 ponto`),
            ),
            node = Z(
              `div`,
              {
                class: `node skill-${st.status}`,
                onclick: () => {
                  if (!st.canBuy || !ok) return;
                  let r = this.s.allocateSkill(x.id);
                  (r.ok || this.notify(r.message ?? `Não foi possível adquirir.`, `warning`), render());
                },
              },
              Z(`span`, { class: `rank` }, `${RN[st.rank]}/${RN[x.maxRank]}`),
              Z(`span`, { class: `icon` }, x.icon),
              tip,
            );
          (i > 0 && col.append(Z(`div`, { class: `arr` })), col.append(node));
        }),
          wrap.append(col));
      }
      return wrap;
    }
    showInventory(e) {
      let t = this.open(`Inventário`, { wide: !0, onClose: e }),
        tab = `equip`,
        n = () => {
          let p = this.s.getProfile(),
            used = p.inventory.filter(Boolean).length;
          t.body.replaceChildren();
          t.body.classList.toggle(`inv-fit`, tab === `equip`);
          let ft = t.root.querySelector(`.inv-foot`);
          if (!ft) {
            ft = Z(`div`, { class: `inv-foot` });
            t.body.after(ft);
          }
          ft.replaceChildren(goldLine(p.bankGold));
          t.body.append(
            Z(
              `div`,
              { class: `tabs` },
              ia(
                `Equipamento`,
                () => {
                  tab = `equip`;
                  n();
                },
                tab === `equip` ? `primary` : `ghost`,
              ),
              ia(
                `Mochila`,
                () => {
                  tab = `bag`;
                  n();
                },
                tab === `bag` ? `primary` : `ghost`,
              ),
              ia(
                `Habilidades`,
                () => {
                  tab = `skills`;
                  n();
                },
                tab === `skills` ? `primary` : `ghost`,
              ),
              ia(
                `Almas`,
                () => {
                  tab = `souls`;
                  n();
                },
                tab === `souls` ? `primary` : `ghost`,
              ),
            ),
          );
          if (tab === `equip`) {
            let grid = Z(`div`, { class: `equip-grid` });
            grid.style.cssText = `display:grid;grid-template-columns:repeat(3,54px);grid-template-areas:". helmet ." "weapon armor relic" ". . ."`;
            grid.style.gap = `10px`;
            grid.style.maxWidth = `420px`;
            grid.style.margin = `0 auto`;
            let sil = { helmet: `🪖`, armor: `🛡️`, weapon: `⚔️`, relic: `💍` };
            for (let sl of ua) {
              let i = p.equipment[sl],
                box = Z(`div`, { class: `slot equip-slot` });
              box.style.gridArea = sl;
              box.append(Z(`small`, {}, la[sl]));
              if (i) {
                attachItemTip(box, i.itemId);
                box.append(Z(`span`, { class: `item-icon` }, icEl(i.itemId)));
                box.addEventListener(`contextmenu`, (ev) =>
                  openItemMenu(ev, ta(i.itemId), [
                    {
                      label: `Desequipar`,
                      fn: () => {
                        let r = this.s.unequip(sl);
                        (r.ok || this.notify(r.message ?? `Mochila e banco cheios.`, `warning`), n());
                      },
                    },
                    {
                      label: `Dropar`,
                      color: `#ff5c5c`,
                      fn: async () => {
                        if (!(await ocMini(this.host, `Dropar ${ta(i.itemId)}?`))) return;
                        let u = this.s.unequip(sl);
                        if (!u.ok) return (this.notify(u.message ?? `Mochila e banco cheios.`, `warning`), n());
                        let d = this.s.drop(i.itemId, 1);
                        (d.ok ? this.notify(`${ta(i.itemId)} largado no chão.`, `success`) : this.notify(d.message ?? `Falhou.`, `warning`), n());
                      },
                    },
                  ]),
                );
              } else {
                let s = Z(`span`, { class: `silhouette` }, sil[sl]);
                s.style.opacity = `.35`;
                s.style.fontSize = `28px`;
                box.append(s);
              }
              grid.append(box);
            }
            let statsBox = Z(`div`, { class: `equip-stats` });
    let accRow = Z(`div`, { class: `acc-col` }, Z(`small`, { class: `acc-title` }, `Acessórios`));
            t.body.append(Z(`div`, { class: `equip-layout` }, statsBox, Z(`div`, { class: `equip-center` }, grid), accRow));
            for (let k of ACC_SLOTS) {
              let it = p.equipment[k],
                mini = Z(`div`, { class: `slot slot-mini` });
              if (it) {
                attachItemTip(mini, it.itemId);
                mini.append(Z(`span`, { class: `item-icon` }, icEl(it.itemId)));
                mini.addEventListener(`contextmenu`, (ev) =>
                  openItemMenu(ev, ta(it.itemId), [
                    {
                      label: `Desequipar`,
                      fn: () => {
                        let r = this.s.unequip(k);
                        (r.ok || this.notify(r.message ?? `Mochila e banco cheios.`, `warning`), n());
                      },
                    },
                    {
                      label: `Dropar`,
                      color: `#ff5c5c`,
                      fn: async () => {
                        if (!(await ocMini(this.host, `Dropar ${ta(it.itemId)}?`))) return;
                        let u = this.s.unequip(k);
                        if (!u.ok) return (this.notify(u.message ?? `Mochila e banco cheios.`, `warning`), n());
                        let d = this.s.drop(it.itemId, 1);
                        (d.ok ? this.notify(`${ta(it.itemId)} largado no chão.`, `success`) : this.notify(d.message ?? `Falhou.`, `warning`), n());
                      },
                    },
                  ]),
                );
              } else mini.append(Z(`span`, { class: `silhouette` }, `✦`));
              accRow.append(mini);
            }
            let tot = {};
            for (let sl of [...ua, ...ACC_SLOTS]) {
              let i = p.equipment[sl];
              if (i) for (let [k, v] of Object.entries(ea[i.itemId]?.stats || {})) tot[k] = (tot[k] || 0) + v;
            }
            statsBox.append(Z(`h3`, {}, `Status`));
            for (let k of Object.keys(STAT_LABEL))
              statsBox.append(Z(`div`, { class: `stat-row`, title: STAT_LABEL[k] }, Z(`span`, {}, STAT_ABBR[k]), Z(`strong`, {}, `+${tot[k] || 0}`)));
            for (let k of Object.keys(tot))
              STAT_LABEL[k] || statsBox.append(Z(`div`, { class: `stat-row` }, Z(`span`, {}, k.slice(0, 3)), Z(`strong`, {}, `+${tot[k]}`)));
          } else if (tab === `skills`) {
            let sk = Z(`div`, { class: `option-list` });
            let any = !1;
            for (let [id, r] of Object.entries(p.unlockedSkills)) {
              if (r <= 0) continue;
              let d = ar.find((x) => x.id === id);
              any = !0;
              sk.append(
                Z(
                  `div`,
                  { class: `skill skill-acquirida` },
                  Z(`strong`, {}, `${d ? d.name : id} ${r}/${d ? d.maxRank : r}`),
                  Z(`p`, {}, d ? d.description : ``),
                ),
              );
            }
            t.body.append(Z(`h3`, {}, `Habilidades`));
            any || sk.append(Z(`p`, {}, `Nenhuma habilidade adquirida ainda.`));
            t.body.append(sk);
          } else if (tab === `souls`) {
            let bag = Array.isArray(p.soulBag) ? p.soulBag : Array.from({ length: 30 }, () => null),
              eqs = Array.isArray(p.soulEquipped) ? p.soulEquipped : Array.from({ length: 5 }, () => null),
              run = (r) => {
                r.ok || this.notify(r.message ?? `Falhou.`, `warning`);
                n();
              };
            t.body.append(Z(`h3`, {}, `Almas equipadas (${eqs.filter(Boolean).length}/5)`));
            let eqRow = Z(`div`, { class: `shop-area` });
            eqRow.style.cssText = `display:flex;gap:10px;justify-content:center;`;
            eqs.forEach((s, i) => {
              let box = Z(`div`, { class: `slot slot-bare${s ? `` : ` slot-empty`}` });
              box.style.cssText = `width:56px;height:56px;border-radius:4px;border:2px solid ${s ? colorHex(s.color ?? 0xc9a24a) : `#3a3550`};background:#0b0a18;display:flex;align-items:center;justify-content:center;`;
              if (s) {
                attachSoulTip(box, s);
                box.append(Z(`span`, { class: `item-icon` }, soulIconEl(soulColorOf(s))));
                box.addEventListener(`click`, () => run(this.s.unequipSoul(i)));
                box.addEventListener(`contextmenu`, (ev) =>
                  openItemMenu(ev, s.name, [
                    { label: `Guardar`, fn: () => run(this.s.unequipSoul(i)) },
                    {
                      label: `Dropar`,
                      color: `#ff6b6b`,
                      fn: async () => {
                        if (!(await ocMini(this.host, `Dropar ${s.name}?`))) return;
                        run(this.s.dropSoul(`eq`, i));
                      },
                    },
                  ]),
                );
              }
              eqRow.append(box);
            });
            t.body.append(eqRow);
            t.body.append(Z(`h3`, {}, `Almas guardadas`));
            let store = Z(`div`, { class: `bag-grid shop-area` });
            bag.forEach((s, i) => {
              let box = Z(`div`, { class: `slot slot-bare${s ? `` : ` slot-empty`}` });
              if (s) {
                attachSoulTip(box, s);
                box.append(Z(`span`, { class: `item-icon` }, soulIconEl(soulColorOf(s))));
                box.addEventListener(`click`, () => run(this.s.equipSoul(i)));
                box.addEventListener(`contextmenu`, (ev) =>
                  openItemMenu(ev, s.name, [
                    { label: `Equipar`, fn: () => run(this.s.equipSoul(i)) },
                    {
                      label: `Vender (${soulPrice(s)} moedas)`,
                      color: `#f2c12e`,
                      fn: () => run(this.s.sellSoul(i)),
                    },
                    {
                      label: `Dropar`,
                      color: `#ff6b6b`,
                      fn: async () => {
                        if (!(await ocMini(this.host, `Dropar ${s.name}?`))) return;
                        run(this.s.dropSoul(`bag`, i));
                      },
                    },
                  ]),
                );
              }
              store.append(box);
            });
            t.body.append(store);
          } else {
            let a = Z(`div`, { class: `bag-grid shop-area` });
            p.inventory.forEach((it) => {
              if (!it) {
                a.append(Z(`div`, { class: `slot slot-bare slot-empty` }));
                return;
              }
              let box = Z(`div`, { class: `slot slot-bare` }, Z(`span`, { class: `item-icon` }, icEl(it.itemId)));
              if (it.quantity > 1) box.append(Z(`small`, {}, `×${it.quantity}`));
              itemHover(box, it.itemId);
              box.addEventListener(`contextmenu`, (ev) => {
                ev.preventDefault();
                document.getElementById(`ctx-menu`)?.remove();
                let m = document.createElement(`div`);
                m.id = `ctx-menu`;
                m.style.cssText = `position:fixed;left:${ev.clientX}px;top:${ev.clientY}px;z-index:99999;background:#3e3529;border:1px solid #000;box-shadow:inset 1px 1px 0 #6b5f48,2px 2px 0 rgba(0,0,0,0.5);display:flex;flex-direction:column;min-width:140px;font:12px Georgia,serif`;
                let head = document.createElement(`div`);
                head.textContent = ta(it.itemId);
                head.style.cssText = `padding:3px 8px;color:#ff981f;border-bottom:1px solid #000;background:#2e271d;font-weight:bold`;
                m.append(head);
                let add = (txt, fn, color) => {
                  let b = document.createElement(`button`);
                  b.textContent = txt;
                  b.style.cssText = `padding:3px 8px;cursor:pointer;text-align:left;color:${color || `#ffffff`};background:transparent;border:0;font:inherit`;
                  b.onmouseenter = () => {
                    b.style.background = color === `#ff5c5c` ? `#7a2a2a` : `#6b5f48`;
                    b.style.color = color === `#ff5c5c` ? `#ffffff` : `#ffff00`;
                  };
                  b.onmouseleave = () => {
                    b.style.background = `transparent`;
                    b.style.color = color || `#ffffff`;
                  };
                  b.onclick = () => {
                    m.remove();
                    fn();
                  };
                  m.append(b);
                };
                add(`Equipar`, () => {
                  let r = this.s.equip(it.itemId);
                  (r.ok || this.notify(r.message ?? `Não é possível equipar.`, `warning`), n());
                });
                add(`Guardar`, () => {
                  let r = this.s.moveToBank(it.itemId, it.quantity);
                  (r.ok || this.notify(r.message ?? `Falhou.`, `warning`), n());
                });
                add(
                  `Vender`,
                  () => {
                    let r = this.s.sell(it.itemId, it.quantity);
                    (r.ok || this.notify(r.message ?? `Não foi possível vender.`, `warning`), n());
                  },
                  `#f2c12e`,
                );
                add(
                  `Dropar`,
                  async () => {
                    if (!(await ocMini(this.host, `Dropar ${ta(it.itemId)}?`))) return;
                    let r = this.s.drop(it.itemId, it.quantity);
                    (r.ok ? this.notify(`${ta(it.itemId)} largado no chão.`, `success`) : this.notify(r.message ?? `Falhou.`, `warning`), n());
                  },
                  `#ff5c5c`,
                );
                document.body.append(m);
                let close = () => {
                  m.remove();
                  document.removeEventListener(`click`, close);
                  document.removeEventListener(`keydown`, onKey);
                };
                let onKey = (k) => k.key === `Escape` && close();
                setTimeout(() => {
                  document.addEventListener(`click`, close);
                  document.addEventListener(`keydown`, onKey);
                }, 0);
              });
              a.append(box);
            });
            t.body.append(a);
          }
        };
      n();
    }
    showBank(e) {
      let t = this.open(`Banco`, { wide: !0, onClose: e }),
        tab = `bank`,
        n = () => {
          let p = this.s.getProfile();
          t.body.replaceChildren();
          t.body.append(
            goldLine(p.bankGold),
            Z(
              `div`,
              { class: `row` },
              ia(
                `Banco`,
                () => {
                  tab = `bank`;
                  n();
                },
                tab === `bank` ? `primary` : `ghost`,
              ),
              ia(
                `Mochila`,
                () => {
                  tab = `bag`;
                  n();
                },
                tab === `bag` ? `primary` : `ghost`,
              ),
            ),
          );
          let grid = Z(`div`, { class: `bag-grid shop-area` }),
            list = tab === `bank` ? p.bankItems : p.inventory.filter(Boolean),
            go = (fn, fail) => {
              let r = fn();
              (r.ok || this.notify(r.message ?? fail, `warning`), n());
            };
          for (let it of list) {
            let box = Z(`div`, { class: `slot slot-bare` }, Z(`span`, { class: `item-icon` }, icEl(it.itemId)));
            it.quantity > 1 && box.append(Z(`small`, {}, `×${it.quantity}`));
            itemHover(box, it.itemId);
            box.addEventListener(`contextmenu`, (ev) =>
              openItemMenu(
                ev,
                ta(it.itemId),
                tab === `bank`
                  ? [
                      {
                        label: `Retirar`,
                        fn: () => go(() => this.s.moveFromBank(it.itemId, it.quantity), `Mochila cheia.`),
                      },
                    ]
                  : [
                      {
                        label: `Guardar`,
                        fn: () => go(() => this.s.moveToBank(it.itemId, it.quantity), `Falhou.`),
                      },
                      {
                        label: `Dropar`,
                        color: `#ff5c5c`,
                        fn: async () => {
                          if (!(await ocMini(this.host, `Dropar ${ta(it.itemId)}?`))) return;
                          go(() => this.s.drop(it.itemId, it.quantity), `Falhou.`);
                        },
                      },
                    ],
              ),
            );
            grid.append(box);
          }
          for (let i = list.length; i < 30; i++)
            grid.append(Z(`div`, { class: `slot slot-bare slot-empty` }));
          t.body.append(grid);
        };
      n();
    }
    showShop(e) {
      let t = this.open(`Loja`, { wide: !0, onClose: e }),
        tab = `weapon`,
        n = () => {
          t.body.replaceChildren();
          t.body.append(goldLine(this.s.getProfile().bankGold));
          let tabs = [
            [`weapon`, `Armas`],
            [`helmet`, `Elmos`],
            [`armor`, `Armaduras`],
            [`relic`, `Relíquias`],
            [`accessory`, `Equipáveis`],
          ];
          t.body.append(
            Z(
              `div`,
              { class: `tabs` },
              ...tabs.map(([k, l]) =>
                ia(
                  l,
                  () => {
                    tab = k;
                    n();
                  },
                  tab === k ? `primary` : `ghost`,
                ),
              ),
            ),
          );
          let grid = Z(`div`, { class: `bag-grid shop-area` });
          for (let it of sr.filter((x) => x.category === tab)) {
            let req = it.requiredClass ? ` · ${nr[it.requiredClass].name}` : ``,
              box = Z(`div`, { class: `slot slot-bare` }, Z(`span`, { class: `item-icon` }, icEl(it.itemId)));
            box.addEventListener(`mouseenter`, (ev) => shopTipShow(ev, `${it.name}${req}`, it.price));
            box.addEventListener(`mousemove`, (ev) => shopTipMove(ev));
            box.addEventListener(`mouseleave`, shopTipHide);
            box.addEventListener(`contextmenu`, (ev) =>
              openItemMenu(ev, it.name, [
                {
                  label: `Comprar`,
                  fn: () => {
                    let res = this.s.buy(it.itemId);
                    (this.notify(
                      res.ok ? `Comprado: ${it.name}.` : (res.message ?? `Não foi possível comprar.`),
                      res.ok ? `success` : `warning`,
                    ),
                      n());
                  },
                },
              ]),
            );
            grid.append(box);
          }
          t.body.append(grid);
        };
      n();
    }
    showLevelUp(opts, pick) {
      let p = this.open(`Subiu de nível!`, { closable: !1, wide: !0 });
      p.body.append(
        Z(`p`, {}, `Escolha uma melhoria temporária (válida só nesta expedição)`),
        Z(
          `div`,
          { class: `lvl-row` },
          ...opts.map((id) => {
            let u = tm.find((x) => x.id === id);
            return Z(
              `button`,
              {
                class: `lvl-card`,
                type: `button`,
                onclick: () => {
                  (p.close(), pick(id));
                },
              },
              Z(`strong`, {}, u ? u.name : id),
              Z(`span`, {}, u ? u.description : ``),
            );
          }),
        ),
      );
    }
    showIntro(done) {
      let panel = this.open(`Bem-vindo`, { closable: !1 }),
        b = panel.body,
        step2 = (gender) => {
          (b.replaceChildren(), b.append(Z(`p`, {}, `Escolha a classe inicial:`)));
          let list = Z(`div`, { class: `option-list` });
          for (let id of tr) {
            let c = nr[id];
            list.append(
              ia(
                `${c.name} — ${c.description}`,
                () => {
                  (panel.close(), done({ gender: gender, classId: id }));
                },
                `ghost`,
              ),
            );
          }
          b.append(list);
        };
      b.append(
        Z(`p`, {}, `Escolha seu personagem:`),
        Z(
          `div`,
          { class: `row` },
          ia(`Masculino`, () => step2(`masculino`), `primary`),
          ia(`Feminino`, () => step2(`feminino`), `primary`),
        ),
      );
    }
    showResult(e, t, n) {
      let r = this.open(e, { closable: !1 });
      for (let e of t) r.body.append(Z(`p`, {}, e));
      r.body.append(
        ia(`Voltar à cidade`, () => {
          (this.close(r), n());
        }),
      );
    }
    closeAll() {
      for (let e of [...this.openPanels]) e.close();
      this.openPanels = [];
    }
    destroy() {
      for (let e of this.unsubs.splice(0)) e();
      (this.closeAll(), this.notifier.destroy?.());
    }
    open(e, t = {}) {
      let n = { ref: null },
        r = aa(this.host, e, {
          closable: t.closable,
          wide: t.wide,
          onClose: () => {
            (n.ref && (this.openPanels = this.openPanels.filter((e) => e !== n.ref)), t.onClose?.());
          },
        });
      return ((n.ref = r), this.openPanels.push(r), r);
    }
    close(e) {
      e.close();
    }
  },
  eo = { base: 20, growth: 10 },
  to = { base: 100, growth: 50 },
  no = { attribute: 1, skill: 1 },
  ro = [
    `damage_up`,
    `attack_speed_up`,
    `max_hp_up`,
    `crit_up`,
    `area_up`,
    `projectile_up`,
    `move_speed_up`,
    `xp_gain_up`,
  ],
  io = [`strength`, `agility`, `intellect`, `vitality`],
  ao = {
    basePhysicalDamage: 10,
    physicalPerStrength: 2,
    baseMagicDamage: 10,
    magicPerIntellect: 2,
    baseMaxHp: 100,
    hpPerVitality: 10,
    defensePerVitality: 0.5,
    attackSpeedPerAgility: 0.01,
    critPerAgility: 0.005,
    critCap: 0.75,
  };
function oo(e, t) {
  if (!Number.isInteger(e) || e < 0) throw RangeError(`${t} deve ser inteiro não negativo: ${e}`);
}
function so(e, t) {
  if (!Number.isInteger(e) || e < 1) throw RangeError(`level deve ser inteiro >= 1: ${e}`);
  return t.base + e * t.growth;
}
function co(e, t, n) {
  (oo(t, `amount`), oo(e.xp, `xp`));
  let r = e.level,
    i = e.xp + t,
    a = 0,
    o = so(r, n);
  for (; i >= o;) ((i -= o), (r += 1), (a += 1), (o = so(r, n)));
  return { level: r, xp: i, levelsGained: a };
}
function lo(e) {
  for (let t of io) oo(e[t], t);
  let t = ao,
    { strength: n, agility: r, intellect: i, vitality: a } = e;
  return {
    physicalDamage: t.basePhysicalDamage + n * t.physicalPerStrength,
    magicDamage: t.baseMagicDamage + i * t.magicPerIntellect,
    maxHp: t.baseMaxHp + a * t.hpPerVitality,
    defense: a * t.defensePerVitality,
    attackSpeedBonus: r * t.attackSpeedPerAgility,
    critChance: Math.min(t.critCap, r * t.critPerAgility),
  };
}
function uo(e) {
  return { ok: !0, value: e };
}
function es(e) {
  return { ok: !1, error: e };
}
function ts(e) {
  return JSON.parse(JSON.stringify(e));
}
function ns() {
  return { id: null, xp: 0, level: 1, upgrades: [], pendingChoices: [] };
}
function rs() {
  return {
    run: ns(),
    profile: {
      xp: 0,
      level: 1,
      attributePoints: 0,
      skillPoints: 0,
      attributes: { strength: 0, agility: 0, intellect: 0, vitality: 0 },
    },
    bankedRunIds: [],
  };
}
var is = class {
  rng;
  persist;
  state;
  listeners = new Set();
  constructor(e, t = Math.random, n) {
    ((this.rng = t), (this.persist = n), (this.state = e ? ts(e) : rs()));
  }
  startRun(e) {
    return e
      ? this.state.run.id === null
        ? this.state.bankedRunIds.includes(e)
          ? es(`expedição já bancada`)
          : ((this.state.run = { ...ns(), id: e }),
            this.emit({ type: `runStarted`, runId: e }),
            this.emit({ type: `runXpChanged`, xp: 0, level: 1 }),
            this.commit(),
            uo(void 0))
        : es(`já existe uma expedição ativa`)
      : es(`runId obrigatório`);
  }
  addRunXp(e) {
    if (this.state.run.id === null) return es(`nenhuma expedição ativa`);
    if (!Number.isInteger(e) || e < 0) return es(`quantidade de XP inválida`);
    let t = this.state.run,
      n = co({ level: t.level, xp: t.xp }, e, eo);
    if (((t.level = n.level), (t.xp = n.xp), n.levelsGained > 0)) {
      this.emit({ type: `runLevelUp`, level: t.level, levelsGained: n.levelsGained });
      for (let e = 0; e < n.levelsGained; e += 1) {
        let e = this.drawUpgradeChoices();
        (t.pendingChoices.push(e), this.emit({ type: `upgradeOffered`, choices: e }));
      }
    }
    return (
      this.emit({ type: `runXpChanged`, xp: t.xp, level: t.level }),
      this.commit(),
      uo({ levelsGained: n.levelsGained })
    );
  }
  chooseRunUpgrade(e) {
    if (this.state.run.id === null) return es(`nenhuma expedição ativa`);
    let t = this.state.run.pendingChoices[0];
    return t
      ? t.includes(e)
        ? (this.state.run.pendingChoices.shift(),
          this.state.run.upgrades.push(e),
          this.emit({ type: `upgradeChosen`, upgradeId: e }),
          this.commit(),
          uo(e))
        : es(`melhoria não oferecida nesta escolha`)
      : es(`nenhuma escolha pendente`);
  }
  bankRunProgress(e) {
    if (this.state.bankedRunIds.includes(e.id)) return uo({ xpBanked: 0, levelsGained: 0, duplicate: !0 });
    if (this.state.run.id !== e.id) return es(`expedição não está ativa`);
    let t = this.state.run.xp;
    this.state.bankedRunIds.push(e.id);
    let n = this.grantProfileXp(t);
    return (
      (this.state.run = ns()),
      this.emitProfileChanges(n),
      this.emit({ type: `runBanked`, runId: e.id, xpBanked: t, levelsGained: n }),
      this.commit(),
      uo({ xpBanked: t, levelsGained: n, duplicate: !1 })
    );
  }
  addProfileXp(e) {
    if (!Number.isInteger(e) || e < 0) return es(`quantidade de XP inválida`);
    let t = this.grantProfileXp(e);
    return (this.emitProfileChanges(t), this.commit(), uo({ levelsGained: t }));
  }
  allocateAttribute(e) {
    if (!io.includes(e)) return es(`atributo desconhecido`);
    let t = this.state.profile;
    return t.attributePoints <= 0
      ? es(`pontos de atributo insuficientes`)
      : t.attributes[e] >= 99
        ? es(`limite do atributo atingido`)
        : (--t.attributePoints,
          (t.attributes[e] += 1),
          this.emit({ type: `attributeAllocated`, attribute: e, value: t.attributes[e] }),
          this.commit(),
          uo(t.attributes[e]));
  }
  spendSkillPoint() {
    return this.state.profile.skillPoints <= 0
      ? es(`pontos de skill insuficientes`)
      : (--this.state.profile.skillPoints,
        this.emit({ type: `skillPointSpent`, skillPoints: this.state.profile.skillPoints }),
        this.commit(),
        uo(this.state.profile.skillPoints));
  }
  getXpForNextLevel(e) {
    return so(e, to);
  }
  getDerivedStats() {
    return lo(this.state.profile.attributes);
  }
  getMaxHp() {
    return this.getDerivedStats().maxHp;
  }
  hydrateProfile(e, t) {
    ((this.state.profile = { ...e, attributes: { ...e.attributes } }), (this.state.bankedRunIds = [...t]));
  }
  getSnapshot() {
    return ts(this.state);
  }
  on(e) {
    return (
      this.listeners.add(e),
      () => {
        this.listeners.delete(e);
      }
    );
  }
  grantProfileXp(e) {
    let t = this.state.profile,
      n = co({ level: t.level, xp: t.xp }, e, to);
    return (
      (t.level = n.level),
      (t.xp = n.xp),
      (t.attributePoints += n.levelsGained * no.attribute),
      (t.skillPoints += n.levelsGained * no.skill),
      n.levelsGained
    );
  }
  emitProfileChanges(e) {
    let t = this.state.profile;
    (this.emit({ type: `profileXpChanged`, xp: t.xp, level: t.level }),
      e > 0 &&
        this.emit({
          type: `profileLevelUp`,
          level: t.level,
          levelsGained: e,
          attributePoints: t.attributePoints,
          skillPoints: t.skillPoints,
        }));
  }
  drawUpgradeChoices() {
    let e = [...ro],
      t = Math.min(3, e.length);
    for (let n = 0; n < t; n += 1) {
      let t = n + Math.floor(this.rng() * (e.length - n));
      [e[n], e[t]] = [e[t], e[n]];
    }
    return e.slice(0, t);
  }
  emit(e) {
    for (let t of this.listeners) t(e);
  }
  commit() {
    if (this.persist)
      try {
        this.persist(ts(this.state));
      } catch (e) {
        console.warn(`[progression] falha ao salvar perfil`, e);
      }
  }
};
function as(e) {
  return { ok: !0, value: e };
}
function os(e, t) {
  return { ok: !1, code: e, message: t };
}
var ss = {
  NOT_IN_CITY: `NOT_IN_CITY`,
  UNKNOWN_CLASS: `UNKNOWN_CLASS`,
  UNKNOWN_SKILL: `UNKNOWN_SKILL`,
  WRONG_BRANCH: `WRONG_BRANCH`,
  MAX_RANK: `MAX_RANK`,
  PREREQUISITE_MISSING: `PREREQUISITE_MISSING`,
  INSUFFICIENT_POINTS: `INSUFFICIENT_POINTS`,
  INSUFFICIENT_GOLD: `INSUFFICIENT_GOLD`,
};
const TM_CAT = {
  might: `ataque`,
  haste: `ataque`,
  reach: `ataque`,
  multishot: `ataque`,
  arcane_focus: `ataque`,
  war_cry: `ataque`,
  reaping_arc: `ataque`,
  death_mark: `ataque`,
  crit: `ataque`,
  fury2: `ataque`,
  cool2: `ataque`,
  swift: `utilidade`,
  dash: `utilidade`,
  swift2: `utilidade`,
  vigor: `sobrevivencia`,
  bulwark: `sobrevivencia`,
  vigor2: `sobrevivencia`,
  vampire: `sobrevivencia`,
};
function swapProgress(o, e) {
  let pk = (x) => ({
      profileLevel: x.profileLevel,
      profileXp: x.profileXp,
      unspentAttributePoints: x.unspentAttributePoints,
      unspentSkillPoints: x.unspentSkillPoints,
      attributes: { ...x.attributes },
      unlockedSkills: { ...x.unlockedSkills },
    }),
    saved = { ...(o.classProgress || {}), [o.classId]: pk(o) },
    nx = saved[e] || {
      profileLevel: 1,
      profileXp: 0,
      unspentAttributePoints: 0,
      unspentSkillPoints: 0,
      attributes: { strength: 0, agility: 0, intellect: 0, vitality: 0 },
      unlockedSkills: {},
    };
  return {
    ...nx,
    attributes: { ...nx.attributes },
    unlockedSkills: { ...nx.unlockedSkills },
    classProgress: saved,
  };
}
function condMet(e, t) {
  return (
    !e.cond ||
    (e.cond.type === `wave`
      ? t.bestWave >= e.cond.value
      : t.claimedBossRewards.some((r) => r.startsWith(`boss-${e.cond.value}:`)))
  );
}
function cs(e, t) {
  return e.cls === t;
}
function ls(e, t = ar) {
  let n = 0;
  for (let r of t) n += (e[r.id] ?? 0) * r.costPerRank;
  return n;
}
function us(e, t, n = ar) {
  let r = new Map(n.map((e) => [e.id, e.name]));
  return e.requires
    .filter((e) => (t[e.skillId] ?? 0) < e.rank)
    .map((e) => `${r.get(e.skillId) ?? e.skillId} (rank ${e.rank})`);
}
function ds(e, t, n, r, i = ar) {
  let a = t[e.id] ?? 0,
    o = cs(e, n),
    s = us(e, t, i),
    c = [];
  o
    ? a < e.maxRank &&
      (s.length > 0 && c.push(`Requer ${s.join(`, `)}`), r < e.costPerRank && c.push(`Pontos insuficientes`))
    : c.push(`Pertence a outra classe`);
  let l = s.length === 0,
    u = a > 0 ? `acquired` : o && l ? `available` : `locked`;
  return {
    def: e,
    rank: a,
    maxRank: e.maxRank,
    status: u,
    cost: e.costPerRank,
    canBuy: o && a < e.maxRank && l && r >= e.costPerRank,
    reasons: c,
  };
}
function ec(e, t, n, r, i = ar) {
  let a = i.find((e) => e.id === t);
  if (!a) return os(ss.UNKNOWN_SKILL, `Habilidade desconhecida: ${t}`);
  if (!cs(a, n)) return os(ss.WRONG_BRANCH, `${a.name} não pertence à classe atual`);
  let o = e[t] ?? 0;
  if (o >= a.maxRank) return os(ss.MAX_RANK, `${a.name} já está no rank máximo`);
  let s = us(a, e, i);
  return s.length > 0
    ? os(ss.PREREQUISITE_MISSING, `Requer: ${s.join(`, `)}`)
    : r < a.costPerRank
      ? os(ss.INSUFFICIENT_POINTS, `Pontos insuficientes: precisa de ${a.costPerRank}, possui ${r}`)
      : as({ unlocked: { ...e, [t]: o + 1 }, cost: a.costPerRank, rank: o + 1 });
}
function tc(e, t, n = ar) {
  let r = { ...rr };
  for (let i of n) {
    if (!cs(i, t)) continue;
    let n = e[i.id] ?? 0;
    if (!(n <= 0)) for (let e of Object.keys(i.perRank)) r[e] += (i.perRank[e] ?? 0) * n;
  }
  return r;
}
var nc = class {
    ports;
    constructor(e) {
      this.ports = e;
    }
    getClassDefinition(e) {
      return tr.includes(e) ? as(nr[e]) : os(ss.UNKNOWN_CLASS, `Classe desconhecida: ${e}`);
    }
    getCurrentClass() {
      return nr[this.ports.store.getProfile().classId];
    }
    getEffectiveAttributes() {
      let e = this.ports.store.getProfile(),
        t = nr[e.classId].baseAttributes;
      return {
        strength: e.attributes.strength + t.strength,
        agility: e.attributes.agility + t.agility,
        intellect: e.attributes.intellect + t.intellect,
        vitality: e.attributes.vitality + t.vitality,
      };
    }
    changeClass(e, free) {
      let t = this.requireCity();
      if (!t.ok) return t;
      if (!free && this.ports.tickets.count() < 1)
        return os(`NO_TICKET`, `Você precisa de um Ticket de Troca de Classe.`);
      if (!tr.includes(e)) return os(ss.UNKNOWN_CLASS, `Classe desconhecida: ${e}`);
      let n = this.ports.store.getProfile();
      if (n.classId === e) return as({ classId: e, movedWeapon: null });
      let r = nr[e],
        i = null,
        a = n.equipment.weapon;
      if (a !== null && this.ports.items.getWeaponType(a.itemId) !== r.weaponType) {
        let e = this.ports.inventory.unequip(`weapon`);
        if (!e.ok) return os(e.code, e.message);
        i = e.value.destination;
      }
      if (this.ports.store.getProfile().equipment.weapon === null) {
        let e = this.ports.inventory.grantAndEquip(r.baseWeaponItemId);
        if (!e.ok) return os(e.code, e.message);
      }
      if (!free) {
        let sp = this.ports.tickets.spend();
        if (!sp.ok) return os(`NO_TICKET`, `Você precisa de um Ticket de Troca de Classe.`);
      }
      let o = this.ports.store.getProfile();
      return (
        this.ports.store.setProfile({ ...o, ...swapProgress(o, e), classId: e }),
        this.ports.events.emit(`class:changed`, { classId: e }),
        as({ classId: e, movedWeapon: i })
      );
    }
    allocateSkill(e) {
      let t = this.requireCity();
      if (!t.ok) return t;
      let n = this.ports.store.getProfile(),
        cd = ar.find((x) => x.id === e),
        r =
          cd && !condMet(cd, n)
            ? os(`COND`, `Condição não cumprida: ${cd.cond.label}`)
            : ec(n.unlockedSkills, e, n.classId, n.unspentSkillPoints);
      return r.ok
        ? (this.ports.store.setProfile({
            ...n,
            unlockedSkills: r.value.unlocked,
            unspentSkillPoints: n.unspentSkillPoints - r.value.cost,
          }),
          as({ skillId: e, rank: r.value.rank }))
        : os(r.code, r.message);
    }
    previewRespec() {
      return {
        refundedPoints: ls(this.ports.store.getProfile().unlockedSkills),
        goldCost: ir.respecGoldCost,
      };
    }
    respecSkills() {
      let e = this.requireCity();
      if (!e.ok) return e;
      if (ls(this.ports.store.getProfile().unlockedSkills) === 0)
        return as({ refundedPoints: 0, goldCost: 0 });
      let t = ir.respecGoldCost;
      if (t > 0) {
        let e = this.ports.economy.spendBankGold(t);
        if (!e.ok) return os(e.code, e.message);
      }
      let n = this.ports.store.getProfile(),
        r = ls(n.unlockedSkills);
      return (
        this.ports.store.setProfile({
          ...n,
          unlockedSkills: {},
          unspentSkillPoints: n.unspentSkillPoints + r,
        }),
        as({ refundedPoints: r, goldCost: t })
      );
    }
    getSkillTree() {
      let e = this.ports.store.getProfile(),
        t = ar.map((t) => ds(t, e.unlockedSkills, e.classId, e.unspentSkillPoints));
      return {
        classId: e.classId,
        points: e.unspentSkillPoints,
        spentPoints: ls(e.unlockedSkills),
        general: t.filter((e) => e.def.branch === `general`),
        classBranch: t.filter((t) => t.def.branch === e.classId),
      };
    }
    getActiveModifiers() {
      let e = this.ports.store.getProfile(),
        t = tc(e.unlockedSkills, e.classId),
        n = nr[e.classId].passive.modifiers;
      for (let e of Object.keys(n)) t[e] += n[e] ?? 0;
      return t;
    }
    requireCity() {
      return this.ports.store.getMode() === `city`
        ? as(void 0)
        : os(ss.NOT_IN_CITY, `Esta ação só pode ser feita na cidade`);
    }
  },
  rc = [`helmet`, `armor`, `weapon`, `relic`, ...ACC_SLOTS],
  ic = (e, t) => Object.prototype.hasOwnProperty.call(e, t),
  ac = (e) => typeof e == `object` && !!e && !Array.isArray(e),
  oc = (e) => typeof e == `number` && Number.isInteger(e) && e > 0,
  sc = (e) => ({ ok: !0, value: e }),
  Q = (e, t) => ({ ok: !1, error: { code: e, message: t } });
function cc() {
  return { helmet: null, armor: null, weapon: null, relic: null, acc1: null, acc2: null, acc3: null };
}
function lc(e, t, n, r) {
  let i = n;
  for (let n = 0; n < e.length && i > 0; n++) {
    let a = e[n];
    if (a && a.itemId === t && a.quantity < r) {
      let e = Math.min(r - a.quantity, i);
      ((a.quantity += e), (i -= e));
    }
  }
  for (let n = 0; n < e.length && i > 0; n++)
    if (e[n] === null) {
      let a = Math.min(r, i);
      ((e[n] = { itemId: t, quantity: a }), (i -= a));
    }
  return i;
}
function uc(e, t, n) {
  let r = n;
  for (let n = e.length - 1; n >= 0 && r > 0; n--) {
    let i = e[n];
    if (i && i.itemId === t) {
      let t = Math.min(i.quantity, r);
      ((i.quantity -= t), (r -= t), i.quantity === 0 && (e[n] = null));
    }
  }
  return r;
}
function dc(e, t) {
  let n = 0;
  for (let r of e) r && r.itemId === t && (n += r.quantity);
  return n;
}
function el(e, t, n) {
  let r = e.find((e) => e.itemId === t);
  r ? (r.quantity += n) : e.push({ itemId: t, quantity: n });
}
function tl(e, t, n) {
  let r = n;
  for (let n = e.length - 1; n >= 0 && r > 0; n--) {
    let i = e[n];
    if (i.itemId !== t) continue;
    let a = Math.min(i.quantity, r);
    ((i.quantity -= a), (r -= a), i.quantity === 0 && e.splice(n, 1));
  }
}
var nl = (e) => e.map((e) => (e ? { ...e } : null)),
  rl = (e) => e.map((e) => ({ ...e }));
function il(e, t, n) {
  let r = ac(e) ? e : {},
    i = typeof r.classId == `string` && r.classId.length > 0 ? r.classId : n,
    a = Array.from({ length: 30 }, () => null),
    o = [],
    s = new Set(),
    c = !1,
    l = (e) =>
      !ac(e) || typeof e.itemId != `string` || !ic(t, e.itemId) || !oc(e.quantity)
        ? null
        : { itemId: e.itemId, quantity: e.quantity, def: t[e.itemId] },
    u = (e, t, n) => {
      (n.unique && s.has(e), el(o, e, t));
    },
    d = (e) => {
      e.unique && s.add(e.id);
    },
    f = Array.isArray(r.bag) ? r.bag : [];
  for (let e of f) {
    let t = l(e);
    if (!t) continue;
    let n = lc(a, t.itemId, t.quantity, t.def.stackMax);
    (d(t.def), n > 0 && ((c = !0), u(t.itemId, n, t.def)));
  }
  let p = cc(),
    m = ac(r.equipped) ? r.equipped : {};
  for (let e of rc) {
    let t = l(m[e]);
    if (!t) continue;
    let { def: n } = t,
      r = !n.classRestriction || n.classRestriction === i;
    if (!slotFits(n.slot, e) || !r || (n.unique && s.has(n.id))) {
      let e = lc(a, t.itemId, t.quantity, n.stackMax);
      e > 0 && ((c = !0), u(t.itemId, e, n));
    } else
      ((p[e] = { itemId: t.itemId, quantity: 1 }), d(n), t.quantity > 1 && u(t.itemId, t.quantity - 1, n));
  }
  let h = Array.isArray(r.bank) ? r.bank : [];
  for (let e of h) {
    let t = l(e);
    t && u(t.itemId, t.quantity, t.def);
  }
  return { state: { version: 1, classId: i, bag: a, bank: o, equipped: p }, overflowed: c };
}
var al = class {
    catalog;
    notifier;
    state;
    constructor(e = {}, t) {
      ((this.catalog = e.catalog ?? ea), (this.notifier = e.notify ?? (() => {})));
      let n = il(t, this.catalog, e.initialClassId ?? `vanguard`);
      ((this.state = n.state), n.overflowed && this.notifier(`Itens excedentes foram enviados ao banco.`));
    }
    getItemDef(e) {
      return ic(this.catalog, e) ? this.catalog[e] : void 0;
    }
    getClassId() {
      return this.state.classId;
    }
    getBag() {
      return nl(this.state.bag);
    }
    getBank() {
      return rl(this.state.bank);
    }
    getEquipped() {
      let e = cc();
      for (let t of rc) {
        let n = this.state.equipped[t];
        e[t] = n ? { ...n } : null;
      }
      return e;
    }
    getTotal(e) {
      return dc(this.state.bag, e) + this.bankCount(e);
    }
    getViewModel() {
      let e = (e) => {
          let t = this.getItemDef(e.itemId);
          return t ? { def: t, quantity: e.quantity } : null;
        },
        t = cc();
      for (let n of rc) {
        let r = this.state.equipped[n];
        t[n] = r ? e(r) : null;
      }
      return {
        classId: this.state.classId,
        bagSize: 30,
        bagUsed: this.state.bag.filter((e) => e !== null).length,
        bag: this.state.bag.map((t) => (t ? e(t) : null)),
        bank: this.state.bank.map(e).filter((e) => e !== null),
        equipped: t,
      };
    }
    serialize() {
      return {
        version: 1,
        classId: this.state.classId,
        bag: nl(this.state.bag),
        bank: rl(this.state.bank),
        equipped: this.getEquipped(),
      };
    }
    addItem(e, t = 1, n = `manual`) {
      let r = this.getItemDef(e);
      if (!r) return Q(`INVALID_ITEM`, `Item desconhecido: ${e}`);
      if (!oc(t)) return Q(`INVALID_QUANTITY`, `Quantidade deve ser inteiro positivo`);
      if (r.unique && t !== 1)
        return Q(`INVALID_QUANTITY`, `Item único só pode ser adicionado em quantidade 1`);
      if (r.unique && this.ownsUnique(e)) return Q(`UNIQUE_VIOLATION`, `Você já possui ${r.name}`);
      let i = nl(this.state.bag),
        a = lc(i, e, t, r.stackMax);
      if (a > 0 && n === `manual`) return Q(`BAG_FULL`, `Mochila cheia: libere um slot antes de adicionar`);
      if (((this.state.bag = i), a > 0)) {
        let t = rl(this.state.bank);
        (el(t, e, a),
          (this.state.bank = t),
          this.notifier(`Mochila cheia: ${r.name} (x${a}) foi enviado ao banco.`));
      }
      return sc({ inBag: t - a, inBank: a });
    }
    addToBank(e, t = 1) {
      let n = this.getItemDef(e);
      if (!n) return Q(`INVALID_ITEM`, `Item desconhecido: ${e}`);
      if (!oc(t)) return Q(`INVALID_QUANTITY`, `Quantidade deve ser inteiro positivo`);
      if (n.unique && t !== 1)
        return Q(`INVALID_QUANTITY`, `Item único só pode ser adicionado em quantidade 1`);
      if (n.unique && this.ownsUnique(e)) return Q(`UNIQUE_VIOLATION`, `Você já possui ${n.name}`);
      let r = rl(this.state.bank);
      return (el(r, e, t), (this.state.bank = r), sc(void 0));
    }
    removeFromBank(e, t = 1) {
      if (!oc(t)) return Q(`INVALID_QUANTITY`, `Quantidade deve ser inteiro positivo`);
      if (this.bankCount(e) < t) return Q(`INSUFFICIENT_QUANTITY`, `Quantidade insuficiente no banco`);
      let n = rl(this.state.bank);
      return (tl(n, e, t), (this.state.bank = n), sc(void 0));
    }
    removeItem(e, t = 1) {
      if (!this.getItemDef(e)) return Q(`INVALID_ITEM`, `Item desconhecido: ${e}`);
      if (!oc(t)) return Q(`INVALID_QUANTITY`, `Quantidade deve ser inteiro positivo`);
      if (dc(this.state.bag, e) < t) return Q(`INSUFFICIENT_QUANTITY`, `Quantidade insuficiente na mochila`);
      let n = nl(this.state.bag);
      return (uc(n, e, t), (this.state.bag = n), sc(void 0));
    }
    consumeTicket() {
      let r = this.removeItem(`material_class_ticket`, 1);
      return r.ok ? r : this.removeFromBank(`material_class_ticket`, 1);
    }
    equip(e, target) {
      let t = this.getItemDef(e);
      if (!t) return Q(`INVALID_ITEM`, `Item desconhecido: ${e}`);
      if (!t.slot) return Q(`NOT_EQUIPPABLE`, `${t.name} não pode ser equipado`);
      if (t.classRestriction && t.classRestriction !== this.state.classId)
        return Q(`CLASS_MISMATCH`, `${t.name} exige a classe ${t.classRestriction}`);
      let n = nl(this.state.bag);
      if (uc(n, e, 1) !== 0) return Q(`NOT_FOUND`, `${t.name} não está na mochila`);
      let r = rl(this.state.bank),
        i =
          t.slot === `accessory`
            ? ACC_SLOTS.includes(target)
              ? target
              : (ACC_SLOTS.find((k) => !this.state.equipped[k]) ?? ACC_SLOTS[0])
            : t.slot,
        a = this.state.equipped[i],
        o = null;
      if (a) {
        let e = this.catalog[a.itemId];
        o = this.stash(n, r, a.itemId, a.quantity, e);
      }
      return (
        (this.state.bag = n),
        (this.state.bank = r),
        (this.state.equipped[i] = { itemId: e, quantity: 1 }),
        sc({ slot: i, replaced: a ? { ...a } : null, replacedTo: o })
      );
    }
    unequip(e) {
      if (!rc.includes(e)) return Q(`INVALID_SLOT`, `Slot inválido: ${e}`);
      let t = this.state.equipped[e];
      if (!t) return Q(`NOT_FOUND`, `Slot vazio`);
      let n = nl(this.state.bag),
        r = rl(this.state.bank),
        i = this.stash(n, r, t.itemId, t.quantity, this.catalog[t.itemId]);
      return (
        (this.state.bag = n),
        (this.state.bank = r),
        (this.state.equipped[e] = null),
        sc({ location: i, stack: { ...t } })
      );
    }
    moveToBank(e, t = 1) {
      if (!this.getItemDef(e)) return Q(`INVALID_ITEM`, `Item desconhecido: ${e}`);
      if (!oc(t)) return Q(`INVALID_QUANTITY`, `Quantidade deve ser inteiro positivo`);
      if (dc(this.state.bag, e) < t) return Q(`INSUFFICIENT_QUANTITY`, `Quantidade insuficiente na mochila`);
      let n = nl(this.state.bag);
      uc(n, e, t);
      let r = rl(this.state.bank);
      return (el(r, e, t), (this.state.bag = n), (this.state.bank = r), sc(void 0));
    }
    moveFromBank(e, t = 1) {
      let n = this.getItemDef(e);
      if (!n) return Q(`INVALID_ITEM`, `Item desconhecido: ${e}`);
      if (!oc(t)) return Q(`INVALID_QUANTITY`, `Quantidade deve ser inteiro positivo`);
      if (this.bankCount(e) < t) return Q(`INSUFFICIENT_QUANTITY`, `Quantidade insuficiente no banco`);
      let r = nl(this.state.bag);
      if (lc(r, e, t, n.stackMax) > 0) return Q(`BAG_FULL`, `Mochila cheia: nada foi movido`);
      let i = rl(this.state.bank);
      return (tl(i, e, t), (this.state.bag = r), (this.state.bank = i), sc(void 0));
    }
    onClassChanged(e) {
      if (typeof e != `string` || e.length === 0) return Q(`INVALID_CLASS`, `Classe inválida`);
      this.state.classId = e;
      let t = [],
        n = nl(this.state.bag),
        r = rl(this.state.bank);
      for (let i of rc) {
        let a = this.state.equipped[i];
        if (!a) continue;
        let o = this.catalog[a.itemId];
        if (o.classRestriction && o.classRestriction !== e) {
          let e = this.stash(n, r, a.itemId, a.quantity, o);
          ((this.state.equipped[i] = null), t.push({ slot: i, location: e }));
        }
      }
      return ((this.state.bag = n), (this.state.bank = r), sc(t));
    }
    bankCount(e) {
      return this.state.bank.reduce((t, n) => (n.itemId === e ? t + n.quantity : t), 0);
    }
    ownsUnique(e) {
      return (
        dc(this.state.bag, e) > 0 ||
        this.bankCount(e) > 0 ||
        rc.some((t) => this.state.equipped[t]?.itemId === e)
      );
    }
    stash(e, t, n, r, i) {
      let a = lc(e, n, r, i.stackMax);
      return a === 0
        ? `bag`
        : (el(t, n, a), this.notifier(`Mochila cheia: ${i.name} foi enviado ao banco.`), `bank`);
    }
  },
  ol = (e) => ({ ok: !0, value: e }),
  $ = (e, t) => ({ ok: !1, code: e, message: t }),
  sl = (e) => typeof e == `number` && Number.isSafeInteger(e) && e > 0,
  cl = (e) => typeof e == `number` && Number.isSafeInteger(e) && e >= 0,
  ll = (e) => (e instanceof Error ? e.message : String(e)),
  ul = class {
    deps;
    settledRuns = new Set();
    constructor(e) {
      this.deps = e;
    }
    getBankGold() {
      return this.deps.profile.getProfile().bankGold;
    }
    getWalletGold() {
      return this.deps.wallet.getGold();
    }
    getBankItems() {
      return this.deps.inventory.listBank();
    }
    getShopCatalog() {
      return sr.map((e) => ({ ...e, sellValue: ur(e) }));
    }
    buy(e, t = 1) {
      if (!sl(t) || t > or.maxQuantityPerTransaction) return $(`invalid-amount`, `Quantidade inválida.`);
      let n = lr(e);
      if (!n) return $(`not-for-sale`, `Este item não está à venda.`);
      let r = n.price * t;
      if (!Number.isSafeInteger(r)) return $(`overflow`, `Valor da compra excede o limite.`);
      let i = this.deps.profile.getProfile();
      if (i.bankGold < r) return $(`insufficient-funds`, `Saldo bancário insuficiente.`);
      let a = `pocket`,
        o = this.transact(
          () => {
            let n = this.deps.inventory.addToPocket(e, t);
            if (n.ok) return ol(void 0);
            if (n.code !== `inventory-full`) return n;
            let r = this.deps.inventory.addToBank(e, t);
            return r.ok ? ((a = `bank`), ol(void 0)) : r;
          },
          () => this.writeEconomy({ bankGold: i.bankGold - r }),
        );
      if (!o.ok) return o;
      let s = this.getBankGold();
      return (
        this.deps.events.emit(`economy:changed`, { bankGold: s }),
        this.deps.events.emit(`inventory:changed`, {}),
        this.notify(
          a === `bank` ? `Mochila cheia: ${n.name} foi enviado ao banco.` : `Comprado: ${n.name}.`,
          a === `bank` ? `warning` : `success`,
        ),
        ol({ itemId: e, quantity: t, totalPrice: r, destination: a, bankGoldAfter: s })
      );
    }
    sell(e, t = 1, n) {
      if (!sl(t) || t > or.maxQuantityPerTransaction) return $(`invalid-amount`, `Quantidade inválida.`);
      let r = lr(e);
      if (!r) return $(`not-sellable`, `Este item não pode ser vendido.`);
      let i = ur(r) * t,
        a = this.deps.profile.getProfile().bankGold + i;
      if (!Number.isSafeInteger(a)) return $(`overflow`, `Saldo excederia o limite.`);
      let o = this.transact(
        () => this.deps.inventory.removeItem(e, t, n),
        () => this.writeEconomy({ bankGold: a }),
      );
      return o.ok
        ? (this.deps.events.emit(`economy:changed`, { bankGold: a }),
          this.deps.events.emit(`inventory:changed`, {}),
          this.notify(`Vendido: ${r.name} por ${i} moedas.`, `success`),
          ol({ itemId: e, quantity: t, goldReceived: i, bankGoldAfter: a }))
        : o;
    }
    depositGold(e) {
      if (!sl(e)) return $(`invalid-amount`, `Valor de depósito inválido.`);
      let t = this.deps.wallet.getGold();
      if (e > t) return $(`insufficient-funds`, `Moedas insuficientes na carteira.`);
      let n = this.deps.profile.getProfile().bankGold + e;
      if (!Number.isSafeInteger(n)) return $(`overflow`, `Saldo excederia o limite.`);
      try {
        this.writeEconomy({ bankGold: n, walletGold: t - e });
      } catch (e) {
        return $(`commit-failed`, `Não foi possível salvar o depósito: ${ll(e)}`);
      }
      return (this.deps.events.emit(`economy:changed`, { bankGold: n }), ol(n));
    }
    withdrawGold(e) {
      if (!sl(e)) return $(`invalid-amount`, `Valor de saque inválido.`);
      let t = this.deps.profile.getProfile().bankGold;
      if (e > t) return $(`insufficient-funds`, `Saldo bancário insuficiente.`);
      let n = this.deps.wallet.getGold() + e;
      if (!Number.isSafeInteger(n)) return $(`overflow`, `Carteira excederia o limite.`);
      try {
        this.writeEconomy({ bankGold: t - e, walletGold: n });
      } catch (e) {
        return $(`commit-failed`, `Não foi possível salvar o saque: ${ll(e)}`);
      }
      return (this.deps.events.emit(`economy:changed`, { bankGold: t - e }), ol(t - e));
    }
    settleRun(e, t) {
      if (typeof e != `string` || e.length === 0) return $(`invalid-run`, `Identificador de run inválido.`);
      if (this.settledRuns.has(e)) return ol({ credited: 0, duplicate: !0 });
      if (!cl(t)) return $(`invalid-amount`, `Moedas da run inválidas.`);
      let n = this.deps.profile.getProfile().bankGold + t;
      if (!Number.isSafeInteger(n)) return $(`overflow`, `Saldo excederia o limite.`);
      try {
        this.writeEconomy({ bankGold: n });
      } catch (e) {
        return $(`commit-failed`, `Não foi possível salvar as moedas da run: ${ll(e)}`);
      }
      return (
        this.settledRuns.add(e),
        this.deps.events.emit(`economy:changed`, { bankGold: n }),
        t > 0 && this.notify(`+${t} moedas depositadas no banco.`, `info`),
        ol({ credited: t, duplicate: !1 })
      );
    }
    transact(e, t) {
      let n = this.deps.inventory.snapshot();
      try {
        let r = e();
        return r.ok ? (t(), r) : (this.deps.inventory.restore(n), r);
      } catch (e) {
        return (
          this.deps.inventory.restore(n),
          $(`commit-failed`, `Não foi possível salvar a transação: ${ll(e)}`)
        );
      }
    }
    writeEconomy(e) {
      let t = this.deps.profile.getProfile(),
        n = this.deps.wallet.getGold();
      e.walletGold !== void 0 && this.deps.wallet.setGold(e.walletGold);
      try {
        this.deps.profile.saveProfile({ ...t, bankGold: e.bankGold ?? t.bankGold });
      } catch (e) {
        throw (this.deps.wallet.setGold(n), e);
      }
    }
    notify(e, t) {
      this.deps.events.emit(`ui:notification`, { message: e, kind: t });
    }
  },
  dl = {
    helmet: (e) => `${e.id}:helmet`,
    armor: (e) => `${e.id}:armor`,
    relic: (e) => `${e.id}:relic`,
    weapon: (e, t) => `${e.id}:weapon:${t}`,
  },
  eu = (e) => Array.from(new Set(e)),
  tu = (e) => {
    let t = ei.indexOf(e);
    return [...ei.slice(t), ...ei.slice(0, t)];
  };
function nu(e, t, n) {
  let r = new Set(t);
  if (!r.has(dl.helmet(e))) {
    let t = [
      { itemId: e.loot.helmet.id, quantity: 1, kind: `helmet`, rewardId: dl.helmet(e) },
      { itemId: e.loot.armor.id, quantity: 1, kind: `armor`, rewardId: dl.armor(e) },
      { itemId: e.relicId, quantity: 1, kind: `relic`, rewardId: dl.relic(e) },
    ];
    return (
      r.has(dl.weapon(e, n)) ||
        t.push({ itemId: e.loot.weapons[n].id, quantity: 1, kind: `weapon`, rewardId: dl.weapon(e, n) }),
      {
        phase: `first`,
        grants: t,
        gold: 100 * e.portal,
        newRewardIds: eu(t.map((e) => e.rewardId).filter((e) => e !== null)),
      }
    );
  }
  let i = tu(n).find((t) => !r.has(dl.weapon(e, t)));
  if (i) {
    let t = dl.weapon(e, i);
    return {
      phase: `weapon`,
      grants: [{ itemId: e.loot.weapons[i].id, quantity: 1, kind: `weapon`, rewardId: t }],
      gold: 0,
      newRewardIds: [t],
    };
  }
  return {
    phase: `farm`,
    grants: [{ itemId: dr, quantity: 2, kind: `material`, rewardId: null }],
    gold: 150 * e.portal,
    newRewardIds: [],
  };
}
function ru(e, t) {
  let n = new Set(t),
    r = Object.fromEntries(ei.map((t) => [t, n.has(dl.weapon(e, t))])),
    i = n.has(dl.helmet(e)),
    a = n.has(dl.armor(e)),
    o = n.has(dl.relic(e));
  return { helmet: i, armor: a, relic: o, weapons: r, complete: i && a && o && ei.every((e) => r[e]) };
}
var iu = (e) => ({ ok: !0, value: e }),
  au = (e, t) => ({ ok: !1, code: e, message: t }),
  ou = (e) => ({ read: () => e.getProfile(), commit: (t) => e.patchProfile(t) }),
  su = (e) => Array.from(new Set(e)),
  cu = class {
    deps;
    constructor(e) {
      this.deps = e;
    }
    isPortalUnlocked(e) {
      return this.deps.profile.read().unlockedBossPortals.includes(e);
    }
    unlockMilestone(e) {
      if (!Number.isInteger(e) || e < 100 || e % 100 != 0) return iu(null);
      let t = e / 100;
      if (t > 10) return iu(null);
      if (this.isPortalUnlocked(t)) return iu({ portal: t, newlyUnlocked: !1 });
      let n = this.deps.profile.read().unlockedBossPortals,
        r = this.deps.profile.commit({ unlockedBossPortals: su([...n, t]).sort((e, t) => e - t) });
      if (!r.ok) return au(r.code, r.message);
      let i = oi.get(t);
      return (
        this.deps.events.emit(`boss:portal-unlocked`, { portal: t, requiredWave: e }),
        this.deps.events.emit(`ui:notification`, {
          message: `Portal ${t} aberto: ${i?.name ?? `chefe`}.`,
          kind: `success`,
        }),
        this.deps.telemetry?.record(`boss.portal_unlocked`, { portal: t, requiredWave: e }),
        iu({ portal: t, newlyUnlocked: !0 })
      );
    }
    startBoss(e) {
      let t = oi.get(e);
      return t
        ? this.isPortalUnlocked(e)
          ? (this.deps.telemetry?.record(`boss.start`, { bossId: t.id }), iu(t))
          : au(`portal-locked`, `O portal ${e} ainda está bloqueado.`)
        : au(`unknown-portal`, `Portal ${e} não existe.`);
    }
    recordBossVictory(e, t) {
      let n = ai.get(e);
      if (!n) return au(`unknown-boss`, `Chefe ${e} não existe.`);
      if (!this.isPortalUnlocked(n.portal))
        return au(`portal-locked`, `O portal ${n.portal} está bloqueado.`);
      let r = this.deps.profile.read(),
        i = nu(n, r.claimedBossRewards, t),
        a = this.applyGrants(i);
      if (!a.ok) return au(a.code, a.message);
      let o = this.deps.profile.commit({
        claimedBossRewards: su([...r.claimedBossRewards, ...i.newRewardIds]),
      });
      if (!o.ok) return (this.rollback(i), au(o.code, o.message));
      this.deps.events.emit(`boss:defeated`, { bossId: n.id });
      for (let e of i.grants)
        this.deps.events.emit(`ui:notification`, { message: `Recompensa: ${e.itemId}`, kind: `success` });
      return (
        this.deps.telemetry?.record(`boss.victory`, {
          bossId: n.id,
          phase: i.phase,
          grants: i.grants.map((e) => e.itemId),
          gold: i.gold,
        }),
        iu(i)
      );
    }
    getBossRewards(e) {
      let t = ai.get(e);
      return t
        ? iu(ru(t, this.deps.profile.read().claimedBossRewards))
        : au(`unknown-boss`, `Chefe ${e} não existe.`);
    }
    applyGrants(e) {
      let t = [];
      for (let n of e.grants) {
        let e = this.deps.inventory.addItem(n.itemId, n.quantity);
        if (!e.ok) return (this.removeAll(t), au(e.code, e.message));
        t.push(n);
      }
      if (e.gold > 0) {
        let n = this.deps.economy.depositGold(e.gold);
        if (!n.ok) return (this.removeAll(t), au(n.code, n.message));
      }
      return iu(void 0);
    }
    rollback(e) {
      (this.removeAll(e.grants), e.gold > 0 && this.deps.economy.withdrawGold(e.gold));
    }
    removeAll(e) {
      for (let t of e) this.deps.inventory.removeItem(t.itemId, t.quantity);
    }
  },
  lu = { radial: 1, zone: 2.5, charge: 4, summon: 6 },
  uu = class {
    phases;
    patterns;
    rng;
    cooldowns = { ...lu };
    telegraph = null;
    phaseIndex = -1;
    constructor(e, t, n = Math.random) {
      if (((this.phases = e), (this.patterns = t), (this.rng = n), e.length === 0))
        throw Error(`PatternScheduler precisa de ao menos uma fase`);
    }
    get currentPhaseIndex() {
      return this.phaseIndex;
    }
    get speedMul() {
      return this.phases[Math.max(0, this.phaseIndex)].speedMul;
    }
    get activeTelegraph() {
      return this.telegraph?.kind ?? null;
    }
    phaseFor(e) {
      let t = this.phases.findIndex((t) => e >= t.minHpRatio);
      return t === -1 ? this.phases.length - 1 : t;
    }
    update(e, t) {
      let n = [],
        r = this.phaseFor(t);
      if (
        (r !== this.phaseIndex &&
          ((this.phaseIndex = r), (this.telegraph = null), n.push({ type: `phase`, phaseIndex: r })),
        e <= 0)
      )
        return n;
      let i = this.phases[r];
      if (this.telegraph) {
        if (((this.telegraph.remaining -= e), this.telegraph.remaining <= 0)) {
          let { kind: e } = this.telegraph;
          ((this.telegraph = null),
            (this.cooldowns[e] = this.patterns[e].cooldown),
            n.push({ type: `fire`, kind: e }));
        }
        return n;
      }
      for (let t of i.use) this.cooldowns[t] -= e;
      let a = i.use.filter((e) => this.cooldowns[e] <= 0);
      if (a.length > 0) {
        let e = a[Math.min(a.length - 1, Math.floor(this.rng() * a.length))],
          t = this.patterns[e].telegraph;
        ((this.telegraph = { kind: e, remaining: t }), n.push({ type: `telegraph`, kind: e, duration: t }));
      }
      return n;
    }
  },
  du = class {
    def;
    cooldownLeft = 0;
    rebirthSpent = !1;
    constructor(e) {
      this.def = e;
    }
    get cooldownRemaining() {
      return this.cooldownLeft;
    }
    get isReady() {
      return this.def !== null && !this.isPassive && this.cooldownLeft <= 0;
    }
    get isPassive() {
      return this.def?.effect.kind === `ember-rebirth`;
    }
    update(e) {
      this.cooldownLeft > 0 && (this.cooldownLeft = Math.max(0, this.cooldownLeft - e));
    }
    tryActivate() {
      return this.def
        ? this.isPassive
          ? { ok: !1, reason: `passive` }
          : this.cooldownLeft > 0
            ? { ok: !1, reason: `cooldown` }
            : ((this.cooldownLeft = this.def.cooldown), { ok: !0, effect: this.def.effect })
        : { ok: !1, reason: `none` };
    }
    consumeRebirth() {
      return !this.def || this.def.effect.kind !== `ember-rebirth` || this.rebirthSpent
        ? null
        : ((this.rebirthSpent = !0), this.def.effect.healFraction);
    }
    reset() {
      ((this.cooldownLeft = 0), (this.rebirthSpent = !1));
    }
  },
  ed = class {
    remaining = new Map();
    start(e, t) {
      this.remaining.set(e, Math.max(t, this.remaining.get(e) ?? 0));
    }
    update(e) {
      for (let [t, n] of this.remaining) {
        let r = n - e;
        r <= 0 ? this.remaining.delete(t) : this.remaining.set(t, r);
      }
    }
    isActive(e) {
      return this.remaining.has(e);
    }
    clear() {
      this.remaining.clear();
    }
  },
  td = ii.map((e) => ({ portal: e.portal, requiredWave: e.requiredWave, bossId: e.id, name: e.name }));
function nd(e) {
  return td.find((t) => t.portal === e);
}
var rd = () => ({ ok: !0, value: void 0 }),
  id = (e, t) => ({ ok: !1, code: e, message: t }),
  ad = {
    returned: { message: `Você voltou à cidade.`, kind: `info` },
    death: { message: `Você caiu. Seu progresso permanente foi preservado.`, kind: `warning` },
    "boss-victory": { message: `Chefe derrotado!`, kind: `success` },
    "boss-death": { message: `O chefe venceu desta vez.`, kind: `warning` },
  },
  od = class {
    state = `idle`;
    deps;
    changeListeners = new Set();
    unsubscribers = [];
    constructor(e) {
      ((this.deps = e),
        this.unsubscribers.push(
          e.events.subscribe(`run:ended`, ({ reason: e }) => this.handleRunEnded(e)),
          e.events.subscribe(`boss:defeated`, () => this.notifyChange()),
          e.events.subscribe(`boss:portal-unlocked`, ({ portal: t }) => {
            (this.notifyChange(),
              e.events.emit(`ui:notification`, { message: `Portal ${t} desbloqueado.`, kind: `success` }));
          }),
        ));
    }
    get currentState() {
      return this.state;
    }
    isPortalUnlocked(e) {
      return this.deps.boss.isPortalUnlocked(e);
    }
    onChange(e) {
      return (this.changeListeners.add(e), () => this.changeListeners.delete(e));
    }
    interactFrom(e, t, n) {
      return Math.hypot(e.x - t, e.y - n) > e.radius
        ? (this.deps.events.emit(`ui:notification`, { message: `Aproxime-se: ${e.label}`, kind: `info` }),
          id(`too-far`, `${e.label} está longe.`))
        : this.interact(e);
    }
    interact(e) {
      if (this.state !== `idle`) {
        this.state = `idle`;
        this.notifyChange();
      }
      switch (e.kind) {
        case `trainer`:
          return this.openPanel((e) => this.deps.classes.openTrainer(e));
        case `shop`:
          return this.openPanel((e) => this.deps.economy.openShop(e));
        case `bank`:
          return this.openPanel((e) => this.deps.economy.openBank(e));
        case `expedition`:
          return this.startExpedition();
        case `boss`:
          return e.portal === void 0 ? id(`unknown-portal`, `Portal inválido.`) : this.startBoss(e.portal);
      }
    }
    dispose() {
      for (let e of this.unsubscribers.splice(0)) e();
      this.changeListeners.clear();
    }
    openPanel(e) {
      return (
        (this.state = `panel`),
        e(() => {
          this.state === `panel` && ((this.state = `idle`), this.notifyChange());
        }),
        rd()
      );
    }
    startExpedition() {
      let e = this.deps.combat.startExpedition(1);
      return e.ok ? (this.enterRun(), rd()) : (this.notify(e.message, `warning`), e);
    }
    startBoss(e) {
      let t = nd(e);
      if (!t) return id(`unknown-portal`, `Portal inválido.`);
      if (!this.isPortalUnlocked(e)) {
        let e = `Portal bloqueado: requer wave ${t.requiredWave}.`;
        return (this.notify(e, `warning`), id(`locked`, e));
      }
      let n = this.deps.boss.startBoss(e);
      return n.ok ? (this.enterRun(), rd()) : (this.notify(n.message, `warning`), n);
    }
    enterRun() {
      ((this.state = `away`), this.notifyChange());
    }
    handleRunEnded(e) {
      if (this.state !== `away`) return;
      this.state = `idle`;
      let { message: t, kind: n } = ad[e];
      (this.notify(t, n), this.notifyChange());
    }
    notify(e, t) {
      this.deps.events.emit(`ui:notification`, { message: e, kind: t });
    }
    notifyChange() {
      for (let e of this.changeListeners) e();
    }
  },
  sd = {
    vanguard: {
      id: `longsword`,
      classId: `vanguard`,
      name: `Espada`,
      kind: `arc`,
      damage: 18,
      cooldown: 0.62,
      range: 78,
      arcHalfAngle: 0.95,
      projectileSpeed: 0,
      projectileRadius: 0,
      color: 0xf2c46d,
    },
    reaper: {
      id: `scythe`,
      classId: `reaper`,
      name: `Foice`,
      kind: `sweep`,
      damage: 10,
      cooldown: 0.85,
      range: 92,
      arcHalfAngle: 0,
      projectileSpeed: 0,
      projectileRadius: 0,
      color: 0xb36cff,
    },
    arcanist: {
      id: `staff`,
      classId: `arcanist`,
      name: `Cajado`,
      kind: `bolt`,
      damage: 14,
      cooldown: 0.5,
      range: 420,
      arcHalfAngle: 0,
      projectileSpeed: 360,
      projectileRadius: 6,
      color: 6543103,
    },
  };
function cd(e) {
  return sd[e] ?? sd.vanguard;
}
var ld = 0.5,
  ud = 0.9;
function dd(e) {
  let t = { strength: 0, agility: 0, intellect: 0, vitality: 0 };
  for (let n of Object.values(e)) {
    if (!n) continue;
    let e = ea[n.itemId];
    e &&
      ((t.strength += e.stats.str ?? 0),
      (t.agility += e.stats.agi ?? 0),
      (t.intellect += e.stats.int ?? 0),
      (t.vitality += e.stats.vit ?? 0));
  }
  return t;
}
function ef(e) {
  let t = e.modifiers ?? rr,
    n = dd(e.equipment),
    r = lo({
      strength: e.effectiveAttributes.strength + n.strength,
      agility: e.effectiveAttributes.agility + n.agility,
      intellect: e.effectiveAttributes.intellect + n.intellect,
      vitality: e.effectiveAttributes.vitality + n.vitality,
    }),
    i = lo(nr[e.classId].baseAttributes),
    a = sd[e.classId],
    o =
      (a.kind === `bolt` ? r.magicDamage / i.magicDamage : r.physicalDamage / i.physicalDamage) *
      (1 + t.damagePct / 100),
    s = 1 + (r.attackSpeedBonus - i.attackSpeedBonus + t.attackSpeedPct) / 100,
    c = Math.max(ld, 1 / (1 + Math.max(0, r.defense - i.defense + t.defensePct) / 100));
  return {
    maxHp: Math.round(r.maxHp * (1 + t.maxHpPct / 100)),
    bonuses: {
      damageMult: o,
      attackSpeedMult: s,
      incomingDamageMult: c,
      critChance: Math.min(ud, r.critChance + t.critChancePct / 100),
      lifesteal: t.lifestealPct || 0,
    },
    basicDamage: Math.round(a.damage * o),
  };
}
var tf = (e) => ({ ok: !0, value: e }),
  nf = (e, t) => ({ ok: !1, code: e, message: t });
function rf(e) {
  if (e.ok) return { ok: !0, value: e.value };
  let t = e.code ?? `error`,
    n = e.message ?? `Operação recusada.`;
  return (
    typeof e.error == `string` ? (n = e.error) : e.error && ((t = e.error.code), (n = e.error.message)),
    { ok: !1, code: t, message: n }
  );
}
function af(e) {
  let t = rf(e);
  return t.ok ? { ok: !0 } : { ok: !1, message: t.message };
}
function of(e) {
  let t = { x: 0, y: 0, radius: 0, label: `` };
  if (e === `main-portal`) return { ...t, id: e, kind: `expedition` };
  if (e === `trainer`) return { ...t, id: e, kind: `trainer` };
  if (e === `shop`) return { ...t, id: e, kind: `shop` };
  if (e === `bank`) return { ...t, id: e, kind: `bank` };
  let n = Number(e.replace(`boss-portal-`, ``));
  return { ...t, id: e, kind: `boss`, portal: n };
}
var sf = class {
    progression;
    classes;
    economy;
    bosses;
    hub;
    inventory;
    store;
    bus;
    nav = null;
    mode = `city`;
    runId = null;
    runSeq = 0;
    runBestWave = 0;
    pending = null;
    unsubs = [];
    constructor(e) {
      ((this.store = e.store), (this.bus = e.bus));
      let t = this.store.getProfile();
      ((this.inventory = new al(
        { catalog: ea, initialClassId: t.classId, notify: (e) => this.notify(e, `warning`) },
        this.inventorySnapshotFrom(t),
      )),
        this.syncInventory(),
        (this.progression = new is(this.progressionFrom(t), e.rng ?? Math.random, (e) =>
          this.writeProgression(e),
        )),
        this.progression.hydrateProfile(this.profileSlice(), t.bankedRunIds),
        (this.classes = new nc({
          store: {
            getProfile: () => this.store.getProfile(),
            setProfile: (e) => this.setProfile(e),
            getMode: () => this.mode,
          },
          inventory: {
            unequip: (e) => {
              let t = rf(this.inv(() => this.inventory.unequip(e)));
              return t.ok ? { ok: !0, value: { destination: t.value.location } } : t;
            },
            grantAndEquip: (e) => this.grantAndEquip(e),
          },
          economy: { spendBankGold: (e) => this.spendBankGold(e) },
          items: { getWeaponType: (e) => ra(e) },
          tickets: {
            count: () => this.inventory.getTotal(`material_class_ticket`),
            spend: () => this.inv(() => this.inventory.consumeTicket()),
          },
          events: { emit: (e, t) => this.bus.emit(e, t) },
        })),
        (this.economy = new ul({
          profile: {
            getProfile: () => this.store.getProfile(),
            saveProfile: (e) => {
              this.store.update((t) => ({ ...t, bankGold: e.bankGold }));
            },
          },
          wallet: {
            getGold: () => this.store.getProfile().walletGold,
            setGold: (e) => this.store.update((t) => ({ ...t, walletGold: e })),
          },
          inventory: this.economyInventoryPort(),
          events: { emit: (e, t) => this.bus.emit(e, t) },
        })));
      let n = {
        getProfile: () => this.store.getProfile(),
        patchProfile: (e) => (this.store.update((t) => ({ ...t, ...e })), tf(void 0)),
      };
      ((this.bosses = new cu({
        profile: ou(n),
        inventory: {
          addItem: (e, t) => {
            let n = rf(this.inv(() => this.inventory.addItem(e, t, `loot`)));
            return n.ok ? tf(void 0) : n;
          },
          removeItem: (e, t) => rf(this.inv(() => this.inventory.removeItem(e, t))),
        },
        economy: {
          depositGold: (e) => (this.store.update((t) => ({ ...t, bankGold: t.bankGold + e })), tf(void 0)),
          withdrawGold: (e) => this.spendBankGold(e),
        },
        events: { emit: (e, t) => this.bus.emit(e, t) },
      })),
        this.ensureStarterGear(t),
        (this.hub = new od({
          combat: { startExpedition: (e) => this.startExpedition(e) },
          boss: {
            isPortalUnlocked: (e) => this.bosses.isPortalUnlocked(e),
            startBoss: (e) => this.startBoss(e),
          },
          classes: { openTrainer: (e) => this.ui?.showTrainer(e) },
          economy: { openShop: (e) => this.ui?.showShop(e), openBank: (e) => this.ui?.showBank(e) },
          events: { subscribe: (e, t) => this.bus.on(e, t), emit: (e, t) => this.bus.emit(e, t) },
        })),
        this.unsubs.push(
          this.bus.on(`combat:wave-complete`, ({ wave: e }) => {
            ((this.runBestWave = Math.max(this.runBestWave, e)), this.bosses.unlockMilestone(e));
          }),
          this.bus.on(`run:checkpoint`, (e) => this.saveCheckpoint(e)),
          this.bus.on(`expedition:pickup`, ({ itemId: id }) => this.pickupRunLoot(id)),
          this.bus.on(`expedition:soul`, ({ soul }) => this.bankSouls([soul])),
          this.bus.on(`expedition:souls`, ({ souls }) => ACTIVE_SIM && ACTIVE_SIM.setSouls(souls)),
        ));
    }
    pickupRunLoot(id) {
      let r = this.inv(() => this.inventory.addItem(id, 1, `loot`));
      r.ok || this.notify(r.error?.message ?? `Não foi possível guardar o item.`, `warning`);
    }
    saveCheckpoint(e) {
      let s = e.snapshot;
      if (this.runId === null || !s) return;
      this.store.update((t) => ({
        ...t,
        pendingRun: {
          runId: this.runId,
          wave: e.wave,
          drops: [...s.drops],
          souls: [...(s.souls || [])],
          totalXp: s.totalXp,
          runCoins: s.runCoins,
          runKills: s.runKills,
        },
      }));
      this.notify(`Progresso salvo na horda ${e.wave}.`, `success`);
    }
    bankSouls(list) {
      if (!list.length) return;
      let p = this.store.getProfile(),
        bag = Array.isArray(p.soulBag) ? [...p.soulBag] : Array.from({ length: 30 }, () => null),
        lost = 0;
      for (let s of list) {
        let i = bag.indexOf(null);
        i < 0 ? lost++ : (bag[i] = s);
      }
      this.store.update((t) => ({ ...t, soulBag: bag }));
      lost && this.notify(`Armazenamento de almas cheio: ${lost} alma(s) perdida(s).`, `warning`);
    }
    soulDrop(where, idx) {
      let p = this.store.getProfile(),
        bag = Array.isArray(p.soulBag) ? [...p.soulBag] : Array.from({ length: 30 }, () => null),
        eq = Array.isArray(p.soulEquipped) ? [...p.soulEquipped] : Array.from({ length: 5 }, () => null),
        arr = where === `eq` ? eq : bag;
      if (!arr[idx]) return nf(`NOT_FOUND`, `Alma não encontrada.`);
      arr[idx] = null;
      this.store.update((t) => ({ ...t, soulBag: bag, soulEquipped: eq }));
      this.bus.emit(`expedition:souls`, { souls: eq.filter(Boolean) });
      return tf(void 0);
    }
    soulSell(idx) {
      let p = this.store.getProfile(),
        bag = Array.isArray(p.soulBag) ? [...p.soulBag] : Array.from({ length: 30 }, () => null),
        s = bag[idx];
      if (!s) return nf(`NOT_FOUND`, `Alma não encontrada.`);
      let price = soulPrice(s);
      bag[idx] = null;
      this.store.update((t) => ({ ...t, soulBag: bag, bankGold: (t.bankGold || 0) + price }));
      this.notify(`Vendido: ${s.name} por ${price} moedas.`, `success`);
      return tf(void 0);
    }
    soulAction(kind, idx) {
      let p = this.store.getProfile(),
        bag = Array.isArray(p.soulBag) ? [...p.soulBag] : Array.from({ length: 30 }, () => null),
        eq = Array.isArray(p.soulEquipped) ? [...p.soulEquipped] : Array.from({ length: 5 }, () => null);
      if (kind === `equip`) {
        let s = bag[idx];
        if (!s) return nf(`NOT_FOUND`, `Alma não encontrada.`);
        let slot = eq.indexOf(null);
        if (slot < 0) return nf(`SLOTS_FULL`, `Os 5 slots de alma estão cheios.`);
        ((eq[slot] = s), (bag[idx] = null));
      } else {
        let s = eq[idx];
        if (!s) return nf(`NOT_FOUND`, `Slot vazio.`);
        let slot = bag.indexOf(null);
        if (slot < 0) return nf(`BAG_FULL`, `Armazenamento de almas cheio.`);
        ((bag[slot] = s), (eq[idx] = null));
      }
      this.bus.emit(`expedition:souls`, { souls: eq.filter(Boolean) });
      return (this.store.update((t) => ({ ...t, soulBag: bag, soulEquipped: eq })), tf(void 0));
    }
    settleRunResult(t, e, wave) {
      this.bankSouls(e.souls || []);
      let n = rf(this.prog(() => this.progression.addRunXp(e.totalXp)));
      n.ok || this.notify(n.message, `warning`);
      let r = rf(this.prog(() => this.progression.bankRunProgress({ id: t })));
      r.ok || this.notify(r.message, `warning`);
      let i = this.economy.settleRun(t, e.runCoins);
      i.ok || this.notify(i.message, `warning`);
      this.store.update((p) => ({
        ...p,
        pendingRun: null,
        bestWave: Math.max(p.bestWave, wave),
        lifetimeKills: p.lifetimeKills + e.runKills,
      }));
    }
    recoverInterruptedRun() {
      let r = this.store.getProfile().pendingRun;
      if (!r || typeof r.runId != `string`) return;
      this.settleRunResult(r.runId, r, r.wave || 0);
      this.notify(
        `Expedição interrompida recuperada: horda ${r.wave}, +${r.totalXp} XP e +${r.runCoins} moedas.`,
        `success`,
      );
    }
    ui = null;
    attachNavigator(e) {
      this.nav = e;
    }
    attachUI(e) {
      this.ui = e;
    }
    uiServices() {
      return {
        bus: this.bus,
        tickets: () => this.inventory.getTotal(`material_class_ticket`),
        getProfile: () => this.store.getProfile(),
        xpForNextLevel: (e) => this.progression.getXpForNextLevel(e),
        allocateAttribute: (e) => af(this.prog(() => this.progression.allocateAttribute(e))),
        changeClass: (e) => af(this.classes.changeClass(e)),
        allocateSkill: (e) => af(this.classes.allocateSkill(e)),
        respecSkills: () => af(this.classes.respecSkills()),
        equip: (e, t) => this.equipAndEvent(e, t),
        unequip: (e) => this.unequipAndEvent(e),
        moveToBank: (e, t) => af(this.inv(() => this.inventory.moveToBank(e, t))),
        moveFromBank: (e, t) => af(this.inv(() => this.inventory.moveFromBank(e, t))),
        equipSoul: (i) => this.soulAction(`equip`, i),
        unequipSoul: (i) => this.soulAction(`unequip`, i),
        sellSoul: (i) => this.soulSell(i),
        dropSoul: (where, i) => this.soulDrop(where, i),
        sell: (e, t = 1) => af(this.economy.sell(e, t)),
        drop: (e, t = 1) => {
          let r = this.inv(() => this.inventory.removeItem(e, t));
          if (r.ok && this.mode === `expedition`) this.bus.emit(`expedition:drop`, { itemId: e, quantity: t });
          return af(r);
        },
        buy: (e) => this.buyAndEvent(e),
      };
    }
    interact(e) {
      return this.mode === `city`
        ? this.hub.interact(of(e))
        : nf(`not-in-city`, `Ação disponível só na cidade.`);
    }
    chooseStart(e) {
      this.classes.changeClass(e, !0);
    }
    takePendingResult() {
      let e = this.pending;
      return ((this.pending = null), e);
    }
    getMode() {
      return this.mode;
    }
    enterCity() {
      ((this.mode = `city`), (this.runId = null));
    }
    dispose() {
      for (let e of this.unsubs.splice(0)) e();
      this.hub.dispose();
    }
    startExpedition(e) {
      if (!this.nav) return nf(`no-navigator`, `Navegação indisponível.`);
      if (this.mode !== `city`) return nf(`busy`, `Já existe uma atividade em andamento.`);
      let t = `run-${Date.now()}-${++this.runSeq}`,
        n = rf(this.prog(() => this.progression.startRun(t)));
      if (!n.ok) return n;
      ((this.runId = t), (this.runBestWave = 0), (this.mode = `expedition`));
      let r = this.currentStats();
      return (
        this.nav.toExpedition({
          bus: this.bus,
          classId: this.store.getProfile().classId,
          maxHp: r.maxHp,
          bonuses: r.bonuses,
          startWave: e,
          souls: this.store.getProfile().soulEquipped.filter(Boolean),
          onEnd: (e) => this.finishExpedition(e),
        }),
        tf(void 0)
      );
    }
    finishExpedition(e) {
      let t = this.runId;
      if (t === null) return;
      ((this.runId = null), (this.mode = `city`));
      (this.settleRunResult(t, e, this.runBestWave),
        this.notify(
          `Expedição encerrada: wave ${this.runBestWave}, +${e.totalXp} XP e +${e.runCoins} moedas guardadas.`,
          `success`,
        ),
        this.nav?.toCity());
    }
    startBoss(e) {
      if (!this.nav) return nf(`no-navigator`, `Navegação indisponível.`);
      if (this.mode !== `city`) return nf(`busy`, `Já existe uma atividade em andamento.`);
      let t = rf(this.bosses.startBoss(e));
      if (!t.ok) return t;
      let n = t.value;
      this.mode = `boss`;
      let r = this.store.getProfile(),
        i = this.currentStats();
      return (
        this.nav.toBoss({
          bossId: n.id,
          classId: r.classId,
          playerMaxHp: i.maxHp,
          playerDamage: i.basicDamage,
          relicId: n.relicId,
          onFinish: (e) => this.finishBoss(n, e),
        }),
        tf(void 0)
      );
    }
    finishBoss(e, t) {
      if (((this.mode = `city`), this.bus.emit(`run:ended`, { reason: t }), t === `boss-victory`)) {
        let t = this.store.getProfile(),
          n = rf(this.bosses.recordBossVictory(e.id, t.classId));
        if (n.ok) {
          let t = n.value.grants.map((e) => `Recebido: ${ta(e.itemId)}`);
          (n.value.gold > 0 && t.push(`+${n.value.gold} moedas no banco.`),
            t.length === 0 && t.push(`Você já coletou todas as recompensas únicas deste chefe.`),
            (this.pending = { title: `${e.name} derrotado`, lines: t }));
        } else this.pending = { title: `Recompensa não concedida`, lines: [n.message] };
      } else
        this.pending = {
          title: `Derrota`,
          lines: [`O chefe venceu desta vez. Seu progresso permanente foi preservado.`],
        };
      this.nav?.toCity();
    }
    ensureStarterGear(e) {
      if (!(
        e.profileLevel === 1 &&
        e.profileXp === 0 &&
        e.lifetimeKills === 0 &&
        e.bestWave === 0 &&
        e.equipment.weapon === null &&
        e.bankItems.length === 0 &&
        e.inventory.every((e) => e === null)
      ))
        return;
      let t = nr[e.classId].baseWeaponItemId;
      this.grantAndEquip(t);
    }
    profileSlice() {
      let e = this.store.getProfile();
      return {
        xp: e.profileXp,
        level: e.profileLevel,
        attributePoints: e.unspentAttributePoints,
        skillPoints: e.unspentSkillPoints,
        attributes: { ...e.attributes },
      };
    }
    progressionFrom(e) {
      let t = rs();
      return (
        (t.profile = {
          xp: e.profileXp,
          level: e.profileLevel,
          attributePoints: e.unspentAttributePoints,
          skillPoints: e.unspentSkillPoints,
          attributes: { ...e.attributes },
        }),
        (t.bankedRunIds = [...e.bankedRunIds]),
        t
      );
    }
    writeProgression(e) {
      this.store.update((t) => ({
        ...t,
        profileXp: e.profile.xp,
        profileLevel: e.profile.level,
        unspentAttributePoints: e.profile.attributePoints,
        unspentSkillPoints: e.profile.skillPoints,
        attributes: { ...e.profile.attributes },
        bankedRunIds: [...e.bankedRunIds],
      }));
    }
    prog(e) {
      return (
        this.progression.hydrateProfile(this.profileSlice(), this.store.getProfile().bankedRunIds),
        e()
      );
    }
    currentStats() {
      let e = this.store.getProfile();
      return ef({
        classId: e.classId,
        effectiveAttributes: this.classes.getEffectiveAttributes(),
        equipment: e.equipment,
        modifiers: this.classes.getActiveModifiers(),
      });
    }
    setProfile(e) {
      let t = this.store.getProfile();
      (this.store.update(() => e),
        e.classId !== t.classId &&
          (this.inv(() => this.inventory.onClassChanged(e.classId)),
          this.bus.emit(`class:changed`, { classId: e.classId })));
    }
    spendBankGold(e) {
      let t = this.store.getProfile();
      return e <= 0 || !Number.isSafeInteger(e)
        ? nf(`invalid-amount`, `Quantidade inválida.`)
        : t.bankGold < e
          ? nf(`insufficient-funds`, `Saldo bancário insuficiente.`)
          : (this.store.update((t) => ({ ...t, bankGold: t.bankGold - e })), tf(void 0));
    }
    inventorySnapshotFrom(e) {
      return { version: 1, classId: e.classId, bag: e.inventory, bank: e.bankItems, equipped: e.equipment };
    }
    syncInventory() {
      let e = this.inventory.serialize();
      this.store.update((t) => ({ ...t, inventory: e.bag, bankItems: e.bank, equipment: e.equipped }));
    }
    inv(e) {
      let t = e();
      return (this.syncInventory(), this.bus.emit(`inventory:changed`, {}), t);
    }
    grantAndEquip(e) {
      let t = ea[e];
      if (!t) return nf(`INVALID_ITEM`, `Item desconhecido: ${e}`);
      if (this.inventory.getTotal(e) === 0) {
        let t = rf(this.inv(() => this.inventory.addItem(e, 1, `manual`)));
        if (!t.ok) return t;
      }
      t.classRestriction && this.inv(() => this.inventory.onClassChanged(t.classRestriction));
      let n = rf(this.inv(() => this.inventory.equip(e)));
      return n.ok ? tf(void 0) : n;
    }
    equipAndEvent(e, target) {
      let t = this.inv(() => this.inventory.equip(e, target));
      return (t.ok && this.bus.emit(`equipment:changed`, { slot: t.value?.slot ?? ea[e].slot }), af(t));
    }
    unequipAndEvent(e) {
      let t = this.inv(() => this.inventory.unequip(e));
      return (t.ok && this.bus.emit(`equipment:changed`, { slot: e }), af(t));
    }
    buyAndEvent(e) {
      return af(this.economy.buy(e));
    }
    economyInventoryPort() {
      return {
        snapshot: () => JSON.parse(JSON.stringify(this.inventory.serialize())),
        restore: (e) => {
          ((this.inventory = new al(
            {
              catalog: ea,
              initialClassId: this.store.getProfile().classId,
              notify: (e) => this.notify(e, `warning`),
            },
            e,
          )),
            this.syncInventory());
        },
        addToPocket: (e, t) => {
          let n = rf(this.inv(() => this.inventory.addItem(e, t, `manual`)));
          return n.ok ? tf(void 0) : { ...n, code: n.code === `BAG_FULL` ? `inventory-full` : n.code };
        },
        addToBank: (e, t) => rf(this.inv(() => this.inventory.addToBank(e, t))),
        removeItem: (e, t, n) =>
          rf(
            n === `bank`
              ? this.inv(() => this.inventory.removeFromBank(e, t))
              : this.inv(() => this.inventory.removeItem(e, t)),
          ),
        listBank: () => this.inventory.getBank(),
      };
    }
    notify(e, t) {
      this.bus.emit(`ui:notification`, { message: e, kind: t });
    }
  },
  cf = `services`;
function lf(e) {
  let t = e.registry.get(cf);
  if (!t) throw Error(`Serviços da aplicação não foram registrados.`);
  return t;
}
function _mvK(r, t) {
  let b = r.texture.key.slice(0, 3),
    k = b + (r.x !== t.sx || r.y !== t.sy ? `-run` : `-idle`);
  r.anims && r.anims.currentAnim?.key !== k && r.play(k, !0);
}
var uf = class extends l.default.Scene {
    constructor() {
      super({ key: `BootScene` });
    }
    preload() {
      for (let [tid, mt] of Object.entries(MON_ANIMS))
        for (let [an, v] of Object.entries(mt.anims))
          this.load.spritesheet(`mon-${tid}-${an}`, v.file, { frameWidth: v.fw, frameHeight: v.fh });
      for (let h of HERO.sheets)
        this.load.spritesheet(`hero-${h.anim}-${h.dir}`, h.file, { frameWidth: HERO.fw, frameHeight: HERO.fh });
      this.load.image(`city-ground-map`, CITY_MAP.ground);
      for (let [k, p] of Object.entries(CITY_MAP.sprites)) this.load.image(`cs-${k}`, p);
      this.load.image(`poste-medieval`, `assets/sprites/poste-medieval.png`);
      this.load.image(`exp-ground-art`, `assets/exp/exp-ground.png`);
      (this.load.image(`portalRing`, `assets/sprites/portalRing.png`),
        this.load.spritesheet(`portalSwirl`, `assets/sprites/portalSwirl.png`, {
          frameWidth: 32,
          frameHeight: 32,
        }),
        this.load.image(`statueImg`, `assets/sprites/statueImg.png`),
        this.load.image(`merchantImg`, `assets/sprites/merchantImg.png`),
        this.load.image(`tsStone`, `assets/sprites/tsStone.png`),
        this.load.image(`city-ground-map`, CITY_MAP.ground),
        this.load.image(`tsGrass`, `assets/sprites/tsGrass.png`),
        this.load.image(`city-scene`, `assets/sprites/city-scene.png`),
        this.load.image(`pack-wall-cap`, `assets/sprites/pack-wall-cap.png`),
        this.load.image(`pack-wall-body`, `assets/sprites/pack-wall-body.png`),
        this.load.image(`pack-wall-base`, `assets/sprites/pack-wall-base.png`),
        this.load.image(`monSoul`, `assets/sprites/alma-monstro.png`),
        this.load.image(`soulOrb`, `assets/sprites/alma-boss.png`),
        this.load.image(`hud-slot`, `assets/hud/hud_slot.png`),
        this.load.spritesheet(`vanIdle`, `assets/sprites/vanIdle.png`, { frameWidth: 100, frameHeight: 100 }),
        this.load.spritesheet(`vanRun`, `assets/sprites/vanRun.png`, { frameWidth: 100, frameHeight: 100 }),
        this.load.spritesheet(`reaIdle`, `assets/sprites/reaIdle.png`, { frameWidth: 100, frameHeight: 100 }),
        this.load.spritesheet(`reaRun`, `assets/sprites/reaRun.png`, { frameWidth: 100, frameHeight: 100 }),
        this.load.spritesheet(`arcIdle`, `assets/sprites/arcIdle.png`, { frameWidth: 100, frameHeight: 100 }),
        this.load.spritesheet(`knightIdle`, `assets/sprites/knightIdle.png`, { frameWidth: 120, frameHeight: 120 }),
        this.load.spritesheet(`koboldIdle`, `assets/sprites/koboldIdle.png`, { frameWidth: 120, frameHeight: 120 }),
        this.load.spritesheet(`vikingIdle`, `assets/sprites/vikingIdle.png`, { frameWidth: 120, frameHeight: 120 }),
        this.load.spritesheet(`arcRun`, `assets/sprites/arcRun.png`, { frameWidth: 100, frameHeight: 100 }),
        this.load.spritesheet(`bloodWalk`, `assets/sprites/bloodWalk.png`, {
          frameWidth: 100,
          frameHeight: 100,
        }),
        this.load.spritesheet(`bloodAtk`, `assets/sprites/bloodAtk.png`, {
          frameWidth: 100,
          frameHeight: 100,
        }),
        this.load.spritesheet(`demonWalk`, `assets/sprites/demonWalk.png`, {
          frameWidth: 100,
          frameHeight: 100,
        }),
        this.load.spritesheet(`demonAtk`, `assets/sprites/demonAtk.png`, {
          frameWidth: 100,
          frameHeight: 100,
        }),
        this.load.spritesheet(`orcAtk`, `assets/sprites/orcAtk.png`, { frameWidth: 100, frameHeight: 100 }),
        this.load.spritesheet(`orcWalk`, `assets/sprites/orcWalk.png`, {
          frameWidth: 100,
          frameHeight: 100,
        }));
    }
    create() {
      (te(this), ne(this), re(this));
      let { width: e, height: t } = this.scale;
      for (let h of HERO.sheets)
        this.anims.create({
          key: `ad-${h.anim}-${h.dir}`,
          frames: this.anims.generateFrameNumbers(`hero-${h.anim}-${h.dir}`, { start: 0, end: HERO.frames - 1 }),
          frameRate: HERO.fps[h.anim],
          repeat: h.anim === `atk1` || h.anim === `atk2` ? 0 : -1,
        });
      for (let [tid, mt] of Object.entries(MON_ANIMS))
        for (let [an, v] of Object.entries(mt.anims))
          this.anims.create({
            key: `mon-${tid}-${an}`,
            frames: this.anims.generateFrameNumbers(`mon-${tid}-${an}`, { start: v.start, end: v.end }),
            frameRate: v.fps,
            repeat: v.loop ? -1 : 0,
          });
      this.anims.create({ key: `trainer-idle`, frames: this.anims.generateFrameNumbers(`knightIdle`, { start: 0, end: 13 }), frameRate: 8, repeat: -1 }), this.anims.create({ key: `merchant-idle`, frames: this.anims.generateFrameNumbers(`vikingIdle`, { start: 0, end: 12 }), frameRate: 8, repeat: -1 }), this.anims.create({ key: `banker-idle`, frames: this.anims.generateFrameNumbers(`koboldIdle`, { start: 0, end: 5 }), frameRate: 8, repeat: -1 }), (this.anims.create({
        key: `van-idle`,
        frames: this.anims.generateFrameNumbers(`vanIdle`, { start: 0, end: 5 }),
        frameRate: 8,
        repeat: -1,
      }),
        this.anims.create({
          key: `van-run`,
          frames: this.anims.generateFrameNumbers(`vanRun`, { start: 0, end: 7 }),
          frameRate: 12,
          repeat: -1,
        }),
        this.anims.create({
          key: `rea-idle`,
          frames: this.anims.generateFrameNumbers(`reaIdle`, { start: 0, end: 5 }),
          frameRate: 8,
          repeat: -1,
        }),
        this.anims.create({
          key: `rea-run`,
          frames: this.anims.generateFrameNumbers(`reaRun`, { start: 0, end: 7 }),
          frameRate: 12,
          repeat: -1,
        }),
        this.anims.create({
          key: `arc-idle`,
          frames: this.anims.generateFrameNumbers(`arcIdle`, { start: 0, end: 5 }),
          frameRate: 8,
          repeat: -1,
        }),
        this.anims.create({
          key: `arc-run`,
          frames: this.anims.generateFrameNumbers(`arcRun`, { start: 0, end: 7 }),
          frameRate: 12,
          repeat: -1,
        }),
        this.anims.create({
          key: `m-blood`,
          frames: this.anims.generateFrameNumbers(`bloodWalk`, { start: 0, end: 7 }),
          frameRate: 10,
          repeat: -1,
        }),
        this.anims.create({
          key: `m-demon`,
          frames: this.anims.generateFrameNumbers(`demonWalk`, { start: 0, end: 7 }),
          frameRate: 10,
          repeat: -1,
        }),
        this.anims.create({
          key: `a-orc`,
          frames: this.anims.generateFrameNumbers(`orcAtk`, { start: 0, end: 5 }),
          frameRate: 14,
          repeat: 0,
        }),
        this.anims.create({
          key: `a-blood`,
          frames: this.anims.generateFrameNumbers(`bloodAtk`, { start: 0, end: 7 }),
          frameRate: 14,
          repeat: 0,
        }),
        this.anims.create({
          key: `a-demon`,
          frames: this.anims.generateFrameNumbers(`demonAtk`, { start: 0, end: 6 }),
          frameRate: 14,
          repeat: 0,
        }),
        this.anims.create({
          key: `m-brute`,
          frames: this.anims.generateFrameNumbers(`orcWalk`, { start: 0, end: 7 }),
          frameRate: 10,
          repeat: -1,
        }),
        this.anims.create({
          key: `portal-spin`,
          frames: this.anims.generateFrameNumbers(`portalSwirl`, { start: 0, end: 5 }),
          frameRate: 8,
          repeat: -1,
        }),
        null &&
          this.add
            .text(e / 2, t / 2, `Carregando cidade…`, {
              fontFamily: `Cinzel, Georgia, serif`,
              fontSize: `18px`,
              color: `#f2e6ff`,
            })
            .setOrigin(0.5),
        this.scene.start(`CityScene`));
    }
  },
  df = class {
    container;
    bg;
    label;
    chip;
    constructor(e) {
      ((this.bg = e.add.graphics()),
        (this.chip = e.add
          .text(0, 0, `E`, {
            fontFamily: `Cinzel, Georgia, serif`,
            fontSize: `12px`,
            color: `#0d0f1a`,
            fontStyle: `bold`,
          })
          .setOrigin(0.5)),
        (this.label = e.add
          .text(0, 0, ``, { fontFamily: `Cinzel, Georgia, serif`, fontSize: `13px`, color: `#f2e6ff` })
          .setOrigin(0, 0.5)),
        (this.container = e.add.container(0, 0, [this.bg, this.chip, this.label])),
        this.container.setDepth(1e5).setVisible(!1));
    }
    show(e) {
      let t = ie(e.x, e.y);
      this.label.setText(e.label);
      let n = 30 + this.label.width + 16;
      (this.bg.clear(),
        this.bg.fillStyle(U.ink, 0.88),
        this.bg.fillRoundedRect(-n / 2, -14, n, 28, 8),
        this.bg.lineStyle(1, U.gold, 0.8),
        this.bg.strokeRoundedRect(-n / 2, -14, n, 28, 8),
        this.bg.fillStyle(U.gold, 1),
        this.bg.fillCircle(-n / 2 + 8 + 11, 0, 11),
        this.chip.setPosition(-n / 2 + 8 + 11, 0),
        this.label.setPosition(-n / 2 + 8 + 22 + 8, 0),
        this.container.setPosition(t.x, t.y - 112).setVisible(!0));
    }
    hide() {
      this.container.setVisible(!1);
    }
    destroy() {
      this.container.destroy(!0);
    }
  },
  ep = 0.1,
  tp = 1 / 60,
  np = class extends l.default.Scene {
    services;
    anchors = [];
    solids = [];
    bounds;
    art = null;
    avatar = null;
    prompt = null;
    vignette = null;
    keys;
    dash = new ln();
    pos = { x: CITY_MAP.spawn[0], y: CITY_MAP.spawn[1] };
    facing = { x: 0, y: 1 };
    nearby = null;
    camTarget = { x: 0, y: 0 };
    camReady = !1;
    cleanups = [];
    joyPointer = -1;
    joyOrigin = { x: 0, y: 0 };
    interactButton = null;
    constructor() {
      super({ key: `CityScene` });
    }
    create() {
      this.services = lf(this);
      let { world: e, store: t, bus: n, session: r, ui: i } = this.services;
      ((this.anchors = B()),
        (this.solidsByFloor = { 1: R(1), 2: R(2), 3: R(3) }),
        (this.floor = 1),
        (this.onStair = null),
        (this.stairLift = 0),
        (this.solids = this.solidsByFloor[1]),
        (this.bounds = z()),
        (CITY_MASK = makeMask(this, `city-ground-map`, 512, 512, 0, 0, 1)),
        (this.blackBg = this.add.rectangle(512, 512, 8192, 8192, 0x000000).setDepth(-2e6)),
        (this.art = en(this, this.anchors)),
        (this.avatar = new rn(this, t.getProfile().classId, this.pos)),
        (this.prompt = new df(this)),
        re(this),
        (this.vignette = this.add.image(0, 0, `fx-vignette`).setScrollFactor(0).setDepth(99999).setVisible(false)),
        (this.keys = this.createKeys()),
        this.input.keyboard?.addCapture(`UP,DOWN,LEFT,RIGHT,SPACE`));
      for (let t = 1; t <= 10; t += 1) e.isBossPortalUnlocked(t) && this.art.setBossPortalUnlocked(t, !0);
      (this.cleanups.push(e.onBossPortalChange((e, t) => this.art?.setBossPortalUnlocked(e, t))),
        this.cleanups.push(n.on(`class:changed`, ({ classId: e }) => this.avatar?.setClass(this, e))),
        e.enterScene(`city`),
        r.enterCity(),
        this.cleanups.push(
          n.on(`world:interact`, ({ point: e }) => {
            r.interact(e);
          }),
        ));
      let a = r.takePendingResult();
      (a && i.showResult(a.title, a.lines, () => void 0),
        this.createTouchControls(),
        this.scale.on(`resize`, this.layout, this),
        this.cleanups.push(() => this.scale.off(`resize`, this.layout, this)),
        this.layout(),
        (this.camReady = !1),
        this.events.once(l.default.Scenes.Events.SHUTDOWN, this.teardown, this));
    }
    update(e, t) {
      if (!this.cameras || !this.cameras.main || !this.sys.isActive()) return;
      if (this.services.session.getMode() !== `city`) this.services.session.enterCity();
      let n = Math.min(t / 1e3, ep),
        r = Math.max(1, Math.ceil(n / tp)),
        i = n / r,
        a = this.readMoveInput(),
        o = on(a.x, a.y);
      ((o.x !== 0 || o.y !== 0) && (this.facing = o),
        (l.default.Input.Keyboard.JustDown(this.keys.dash) ||
          l.default.Input.Keyboard.JustDown(this.keys.shift)) &&
          this.dash.tryStart(o, this.facing));
      for (let e = 0; e < r; e += 1) this.simulate(i, o);
      let s = o.x !== 0 || o.y !== 0 || this.dash.isDashing();
      (this.avatar?.update({
        pos: this.pos,
        facingX: this.facing.x,
        moving: s,
        dashing: this.dash.isDashing(),
        timeMs: e,
        stairLift: this.stairLift,
      }),
        this.updateInteractions(this.services.world),
        this.updateCamera(n),
        this.art?.update(e));
    }
    simulate(e, t) {
      let n = t,
        r = T.speed,
        i = this.dash.update(e);
      (i && ((n = i.direction), (r = i.speed)),
        (this.pos = cityFit(sn(this.pos, n, r * e, T.radius, this.solidsByFloor[this.floor], this.bounds))),
        this.updateFloor());
    }
    updateFloor() {
      const p = this.pos;
      let hit = -1;
      for (let i = 0; i < CITY_MAP.stairs.length; i += 1) {
        const s = CITY_MAP.stairs[i];
        if (p.x > s.x - 4 && p.x < s.x + s.w + 4 && p.y > s.y - 4 && p.y < s.y + s.h + 4) {
          hit = i;
          break;
        }
      }
      if (hit >= 0) {
        const s = CITY_MAP.stairs[hit];
        this.onStair = hit;
        const near = s.axis === `y` ? (p.y < s.y + s.h / 2 ? `n` : `s`) : p.x < s.x + s.w / 2 ? `w` : `e`;
        this.floor = s.ends[near] ?? this.floor;
        let frac = 0;
        if (s.axis === `y` && s.ends.n !== s.ends.s) {
          const t = (p.y - s.y) / s.h;
          frac = s.ends.n > s.ends.s ? 1 - t : t;
        } else if (s.axis === `x` && s.ends.w !== s.ends.e) {
          const t = (p.x - s.x) / s.w;
          frac = s.ends.e > s.ends.w ? t : 1 - t;
        }
        this.stairLift = Math.max(0, Math.min(1, frac)) * 22;
        return;
      }
      if (this.onStair !== null) {
        const s = CITY_MAP.stairs[this.onStair];
        const side = s.axis === `y` ? (p.y < s.y ? `n` : `s`) : p.x < s.x ? `w` : `e`;
        this.floor = s.ends[side] ?? this.floor;
        this.onStair = null;
        this.stairLift = 0;
      }
    }
    updateInteractions(e) {
      this.keys.inv &&
        l.default.Input.Keyboard.JustDown(this.keys.inv) &&
        this.services.bus.emit(`ui:inventory-request`, { onClose: () => {} });
      let t = un(this.pos, this.anchors, D.radius);
      (t?.id !== this.nearby?.id &&
        ((this.nearby = t),
        this.art?.setNearby(t?.id ?? null),
        t ? this.prompt?.show(t) : this.prompt?.hide()),
        this.interactButton?.setVisible(t !== null),
        t && l.default.Input.Keyboard.JustDown(this.keys.interact) && e.interact(t.id));
    }
    updateCamera(e) {
      if (!this.cameras || !this.cameras.main) return;
      let t = ie(this.pos.x, this.pos.y);
      (this.camReady
        ? ((this.camTarget.x = er(this.camTarget.x, t.x, e)),
          (this.camTarget.y = er(this.camTarget.y, t.y, e)))
        : ((this.camTarget = { x: t.x, y: t.y }), (this.camReady = !0)),
        this.cameras.main.centerOn(this.camTarget.x, this.camTarget.y));
    }
    readMoveInput() {
      let e = this.keys,
        t = (e.right.isDown || e.arrowRight.isDown ? 1 : 0) - (e.left.isDown || e.arrowLeft.isDown ? 1 : 0),
        n = (e.down.isDown || e.arrowDown.isDown ? 1 : 0) - (e.up.isDown || e.arrowUp.isDown ? 1 : 0),
        r = this.services.world.getMoveInput();
      return { x: Math.max(-1, Math.min(1, t + r.x)), y: Math.max(-1, Math.min(1, n + r.y)) };
    }
    layout = () => {
      let e = this.scale.width,
        t = this.scale.height,
        n = this.cameras.main;
      n.setZoom(dn(e, t));
      let r = ae();
      (n.setBounds(r.x, r.y, r.width, r.height),
        this.vignette?.setPosition(e / 2, t / 2).setDisplaySize(e, t),
        this.interactButton?.setPosition(e - 24, t - 24));
    };
    createKeys() {
      let e = this.input.keyboard;
      if (!e) throw Error(`Teclado indisponível no Phaser.`);
      return e.addKeys({
        up: `W`,
        down: `S`,
        left: `A`,
        right: `D`,
        arrowUp: `UP`,
        arrowDown: `DOWN`,
        arrowLeft: `LEFT`,
        arrowRight: `RIGHT`,
        dash: `SPACE`,
        shift: `SHIFT`,
        interact: `E`,
        inv: `H`,
      });
    }
    createTouchControls() {
      ((this.interactButton = this.add
        .text(0, 0, `Interagir`, {
          fontFamily: `Cinzel, Georgia, serif`,
          fontSize: `18px`,
          color: `#f5e6c8`,
          backgroundColor: `#1d1a2e`,
          padding: { x: 16, y: 10 },
        })
        .setOrigin(1, 1)
        .setScrollFactor(0)
        .setDepth(99998)
        .setVisible(!1)
        .setInteractive({ useHandCursor: !0 })),
        this.interactButton.on(`pointerdown`, () => this.interactNearby()),
        this.input.on(`pointerdown`, this.onPointerDown, this),
        this.input.on(`pointermove`, this.onPointerMove, this),
        this.input.on(`pointerup`, this.onPointerUp, this),
        this.layout());
    }
    interactNearby() {
      let e = this.nearby;
      e && this.services.world.interact(e.id);
    }
    onPointerDown = (e) => {
      !e.wasTouch ||
        this.joyPointer !== -1 ||
        e.x > this.scale.width / 2 ||
        ((this.joyPointer = e.id), (this.joyOrigin = { x: e.x, y: e.y }));
    };
    onPointerMove = (e) => {
      if (e.id !== this.joyPointer) return;
      let t = Math.max(-1, Math.min(1, (e.x - this.joyOrigin.x) / 60)),
        n = Math.max(-1, Math.min(1, (e.y - this.joyOrigin.y) / 60));
      this.services.world.setMoveInput(t, n);
    };
    onPointerUp = (e) => {
      e.id === this.joyPointer && ((this.joyPointer = -1), this.services.world.setMoveInput(0, 0));
    };
    teardown() {
      for (let e of this.cleanups) e();
      ((this.cleanups = []),
        this.art?.destroy(),
        (this.art = null),
        this.avatar?.destroy(),
        (this.avatar = null),
        this.prompt?.destroy(),
        (this.prompt = null),
        this.input.off(`pointerdown`, this.onPointerDown, this),
        this.input.off(`pointermove`, this.onPointerMove, this),
        this.input.off(`pointerup`, this.onPointerUp, this),
        this.interactButton?.destroy(),
        (this.interactButton = null),
        (this.joyPointer = -1),
        this.services.world.setMoveInput(0, 0),
        this.vignette?.destroy(),
        (this.vignette = null),
        (this.nearby = null),
        this.dash.reset(),
        (this.camReady = !1),
        this.input.keyboard?.removeCapture(`UP,DOWN,LEFT,RIGHT,SPACE`));
    }
  },
  rp = [`brute`, `swarmer`, `shooter`, `slime`, `mimic`, `rat`, `bat`, `goblin`, `soldier`, `skeleton`, `mushroom`, `flyingeye`],
  ip = {
    brute: {
      id: `brute`,
      name: `Brutamontes`,
      kind: `melee`,
      hp: 42,
      speed: 58,
      damage: 12,
      radius: 15,
      xp: 2,
      coinMultiplier: 1.4,
      contactRange: 20,
      windup: 0.6,
      attackCooldown: 1.5,
      preferredRange: 0,
      projectileSpeed: 0,
      projectileRadius: 0,
      color: 7023930,
      accent: 0xd9664f,
    },
    swarmer: {
      id: `swarmer`,
      name: `Sombra Veloz`,
      kind: `melee`,
      hp: 14,
      speed: 118,
      damage: 6,
      radius: 9,
      xp: 1,
      coinMultiplier: 0.6,
      contactRange: 14,
      windup: 0.2,
      attackCooldown: 0.8,
      preferredRange: 0,
      projectileSpeed: 0,
      projectileRadius: 0,
      color: 3877407,
      accent: 0xffb86b,
    },
    shooter: {
      id: `shooter`,
      name: `Conjurador Sombrio`,
      kind: `ranged`,
      hp: 26,
      speed: 52,
      damage: 9,
      radius: 12,
      xp: 3,
      coinMultiplier: 1.2,
      contactRange: 0,
      windup: 0.6,
      attackCooldown: 2.2,
      preferredRange: 210,
      projectileSpeed: 190,
      projectileRadius: 6,
      color: 2964331,
      accent: 0x9d7bff,
    },
    slime: { id: `slime`, name: `Limo Vivo`, kind: `melee`, hp: 30, speed: 40, damage: 9, radius: 14, xp: 2, coinMultiplier: 1, contactRange: 16, windup: 0.5, attackCooldown: 1.4, preferredRange: 0, projectileSpeed: 0, projectileRadius: 0, color: 0x3aa653, accent: 0x9ff5b0, skin: `slime` },
    mimic: { id: `mimic`, name: `Mímico Faminto`, kind: `melee`, hp: 60, speed: 36, damage: 16, radius: 16, xp: 3, coinMultiplier: 1.3, contactRange: 20, windup: 0.9, attackCooldown: 1.8, preferredRange: 0, projectileSpeed: 0, projectileRadius: 0, color: 0x8a5a2b, accent: 0xf2c46b, skin: `mimic` },
    rat: { id: `rat`, name: `Ratazana Veloz`, kind: `melee`, hp: 12, speed: 110, damage: 5, radius: 9, xp: 1, coinMultiplier: 0.6, contactRange: 12, windup: 0.15, attackCooldown: 0.7, preferredRange: 0, projectileSpeed: 0, projectileRadius: 0, color: 0x6b5b4d, accent: 0xd9c2a0, skin: `rat` },
    bat: { id: `bat`, name: `Morcego Sombrio`, kind: `melee`, hp: 16, speed: 95, damage: 7, radius: 10, xp: 1, coinMultiplier: 0.8, contactRange: 14, windup: 0.2, attackCooldown: 0.9, preferredRange: 0, projectileSpeed: 0, projectileRadius: 0, color: 0x3b2a4f, accent: 0xb48cff, skin: `bat` },
    goblin: { id: `goblin`, name: `Goblin Saqueador`, kind: `melee`, hp: 24, speed: 80, damage: 8, radius: 12, xp: 2, coinMultiplier: 1, contactRange: 14, windup: 0.3, attackCooldown: 1, preferredRange: 0, projectileSpeed: 0, projectileRadius: 0, color: 0x5a8f2a, accent: 0xc8f07a, skin: `goblin` },
    soldier: { id: `soldier`, name: `Soldado Caído`, kind: `melee`, hp: 50, speed: 55, damage: 14, radius: 15, xp: 3, coinMultiplier: 1.4, contactRange: 18, windup: 0.6, attackCooldown: 1.6, preferredRange: 0, projectileSpeed: 0, projectileRadius: 0, color: 0x7d8796, accent: 0xd0d8e6, skin: `soldier` },
    skeleton: { id: `skeleton`, name: `Esqueleto Errante`, kind: `melee`, hp: 34, speed: 62, damage: 11, radius: 13, xp: 2, coinMultiplier: 1.1, contactRange: 16, windup: 0.5, attackCooldown: 1.3, preferredRange: 0, projectileSpeed: 0, projectileRadius: 0, color: 0xc9c2b0, accent: 0xffffff, skin: `skeleton` },
    mushroom: { id: `mushroom`, name: `Cogumelo Venenoso`, kind: `ranged`, hp: 28, speed: 30, damage: 8, radius: 13, xp: 3, coinMultiplier: 1.2, contactRange: 0, windup: 0.6, attackCooldown: 2, preferredRange: 190, projectileSpeed: 170, projectileRadius: 6, color: 0xb0365c, accent: 0xff8fb0, skin: `mushroom` },
    flyingeye: { id: `flyingeye`, name: `Olho Voador`, kind: `ranged`, hp: 22, speed: 70, damage: 6, radius: 11, xp: 3, coinMultiplier: 1.2, contactRange: 0, windup: 0.5, attackCooldown: 1.8, preferredRange: 220, projectileSpeed: 200, projectileRadius: 5, color: 0x5b3f8c, accent: 0xff5a5a, skin: `flyingeye` },
  },
  ap = { halfWidth: 780, halfHeight: 780 },
  op = {
    radius: 14,
    speed: 185,
    maxHp: 100,
    invulnSeconds: 0.55,
    dashDistance: 120,
    dashDuration: 0.16,
    dashCooldown: 1.1,
    pickupRadius: 32,
    knockback: 140,
  },
  sp = {
    xpBaseNeeded: 36,
    xpGrowth: 1.45,
    checkpointEvery: 10,
    maxEnemies: 400,
    maxProjectiles: 180,
    maxCrystals: 360,
    maxEffects: 160,
    spawnRingMin: 420,
    spawnRingMax: 520,
    coinChance: 0.14,
    magnetSpeed: 340,
    crystalCollectRadius: 10,
    maxStepSeconds: 0.05,
  };
function cp(e) {
  return Math.floor(sp.xpBaseNeeded * sp.xpGrowth ** (Math.max(1, e) - 1));
}
function lp(e) {
  return 1 + Math.floor(e / 2);
}
const WAVE_COMBOS = [
  [`brute`],
  [`brute`, `rat`],
  [`swarmer`, `slime`],
  [`brute`, `goblin`, `shooter`],
  [`rat`, `bat`, `swarmer`],
  [`mimic`, `skeleton`, `shooter`],
  [`soldier`, `mushroom`, `brute`],
  [`flyingeye`, `goblin`, `bat`],
  [`slime`, `mimic`, `swarmer`, `rat`],
  [`soldier`, `skeleton`, `mushroom`, `flyingeye`],
];
function waveCombo(w) {
  return WAVE_COMBOS[(w - 1) % WAVE_COMBOS.length];
}
function up(e) {
  let t = Math.max(1, Math.floor(e)),
    n = t - 1,
    r = Object.fromEntries(rp.map((k) => [k, 0]));
  for (let k of waveCombo(t)) r[k] = 1;
  for (let e of rp) r[e] = Math.max(0, r[e]);
  return {
    wave: t,
    durationSeconds: 40,
    budget: Math.min(100, 10 + 4 * n),
    spawnInterval: Math.max(0.18, 0.85 * 0.92 ** n),
    spawnCount: Math.min(16, 1 + Math.floor(n / 3)),
    maxAlive: Math.min(sp.maxEnemies, 6 + 2 * n),
    hpMultiplier: 1 + 0.35 * n + 0.012 * n * n,
    speedMultiplier: Math.min(2.4, 1 + 0.05 * n),
    damageMultiplier: 1 + 0.15 * n + 0.006 * n * n,
    weights: r,
  };
}
function dp(e) {
  let t = e >>> 0;
  return {
    next() {
      t = (t + 0x6d2b79f5) >>> 0;
      let e = t;
      return (
        (e = Math.imul(e ^ (e >>> 15), e | 1)),
        (((e ^= e + Math.imul(e ^ (e >>> 7), e | 61)) ^ (e >>> 14)) >>> 0) / 4294967296
      );
    },
  };
}
function em() {
  return {
    damageMult: 1,
    cooldownMult: 1,
    rangeMult: 1,
    speedMult: 1,
    maxHpBonus: 0,
    pickupMult: 1,
    dashCooldownMult: 1,
    extraProjectiles: 0,
    incomingDamageMult: 1,
    critChance: 0,
    critMult: 2,
    lifesteal: 0,
  };
}
var tm = [
  {
    id: `might`,
    name: `Fúria`,
    description: `+20% de dano`,
    apply: (e) => {
      e.damageMult *= 1.2;
    },
  },
  {
    id: `haste`,
    name: `Pressa Ancestral`,
    description: `−15% no tempo entre ataques`,
    apply: (e) => {
      e.cooldownMult *= 0.85;
    },
  },
  {
    id: `swift`,
    name: `Passo Leve`,
    description: `+12% de velocidade`,
    apply: (e) => {
      e.speedMult *= 1.12;
    },
  },
  {
    id: `vigor`,
    name: `Vigor`,
    description: `+20 de vida máxima (cura o mesmo valor)`,
    apply: (e) => {
      e.maxHpBonus += 20;
    },
  },
  {
    id: `crit`,
    name: `Olho Certeiro`,
    description: `+8% de chance de crítico`,
    apply: (e) => {
      e.critChance += 0.08;
    },
  },
  {
    id: `vigor2`,
    name: `Couro Reforçado`,
    description: `+30 de vida máxima`,
    apply: (e) => {
      e.maxHpBonus += 30;
    },
  },
  {
    id: `fury2`,
    name: `Fúria Intensa`,
    description: `+15% de dano`,
    apply: (e) => {
      e.damageMult *= 1.15;
    },
  },
  {
    id: `swift2`,
    name: `Pés Ligeiros`,
    description: `+10% de velocidade de movimento`,
    apply: (e) => {
      e.speedMult *= 1.1;
    },
  },
  {
    id: `cool2`,
    name: `Ritmo Frenético`,
    description: `-10% no tempo entre ataques`,
    apply: (e) => {
      e.cooldownMult *= 0.9;
    },
  },
  {
    id: `vampire`,
    name: `Sede de Sangue`,
    description: `+4% do dano causado vira vida`,
    apply: (e) => {
      e.lifesteal += 4;
    },
  },
  {
    id: `reach`,
    name: `Alcance Ampliado`,
    description: `+20% de alcance dos ataques`,
    apply: (e) => {
      e.rangeMult *= 1.2;
    },
  },
  {
    id: `dash`,
    name: `Esquiva Rápida`,
    description: `−25% no cooldown do dash`,
    apply: (e) => {
      e.dashCooldownMult *= 0.75;
    },
  },
  {
    id: `multishot`,
    name: `Projétil Extra`,
    description: `+1 projétil`,
    classes: [`arcanist`],
    minRunLevel: 2,
    apply: (e) => {
      e.extraProjectiles += 1;
    },
  },
  {
    id: `arcane_focus`,
    name: `Foco Arcano`,
    description: `+25% de dano e +10% de cadência`,
    classes: [`arcanist`],
    minRunLevel: 2,
    apply: (e) => {
      ((e.damageMult *= 1.25), (e.cooldownMult *= 0.9));
    },
  },
  {
    id: `war_cry`,
    name: `Brado de Guerra`,
    description: `+10% de dano e +25% de alcance`,
    classes: [`vanguard`],
    minRunLevel: 2,
    apply: (e) => {
      ((e.damageMult *= 1.1), (e.rangeMult *= 1.25));
    },
  },
  {
    id: `bulwark`,
    name: `Bastião`,
    description: `−15% de dano recebido`,
    classes: [`vanguard`],
    minRunLevel: 2,
    apply: (e) => {
      e.incomingDamageMult *= 0.85;
    },
  },
  {
    id: `reaping_arc`,
    name: `Foice Ampla`,
    description: `+30% de alcance da foice`,
    classes: [`reaper`],
    minRunLevel: 2,
    apply: (e) => {
      e.rangeMult *= 1.3;
    },
  },
  {
    id: `death_mark`,
    name: `Marca da Ceifa`,
    description: `+12% de chance de crítico`,
    classes: [`reaper`],
    minRunLevel: 2,
    apply: (e) => {
      e.critChance += 0.12;
    },
  },
];
function nm(e, t, n) {
  let r = n
      ? tm.filter((e) =>
          (function (e, t) {
            return !((e.minRunLevel ?? 1) > t.runLevel || (e.classes && !e.classes.includes(t.classId)));
          })(e, n),
        )
      : [...tm],
    i = [];
  for (; i.length < t && r.length > 0;) {
    let t = Math.floor(e.next() * r.length);
    i.push(...r.splice(t, 1));
  }
  return i;
}
function rm(e, t) {
  let n = (function (e) {
    return tm.find((t) => t.id === e);
  })(t);
  return n ? (n.apply(e), !0) : !1;
}
var im = { moveX: 0, moveY: 0, dash: !1 },
  am = rp;
const ARENA_R = 1120;
let CITY_MASK = null,
  ARENA_MASK = null;
function makeMask(scene, key, cx, cy, ox, oy, sy) {
  const src = scene.textures.get(key).getSourceImage(),
    w = src.width,
    h = src.height,
    c = document.createElement(`canvas`);
  c.width = w;
  c.height = h;
  const cx2 = c.getContext(`2d`, { willReadFrequently: true });
  cx2.drawImage(src, 0, 0);
  const d = cx2.getImageData(0, 0, w, h).data,
    a = new Uint8Array(w * h);
  for (let k = 0; k < w * h; k++) a[k] = d[k * 4 + 3];
  return { a, w, h, cx, cy, ox, oy, sy };
}
function maskPoint(M, x, y) {
  const px = Math.floor(x + M.ox),
    py = Math.floor(y * M.sy + M.oy);
  if (px < 0 || py < 0 || px >= M.w || py >= M.h) return false;
  return M.a[py * M.w + px] >= 250;
}
function maskOk(M, x, y) {
  if (!maskPoint(M, x, y)) return false;
  for (let k = 0; k < 8; k++) {
    const an = (k * Math.PI) / 4;
    if (!maskPoint(M, x + 12 * Math.cos(an), y + 12 * Math.sin(an))) return false;
  }
  return true;
}
function maskFit(M, x, y) {
  if (maskOk(M, x, y)) return { x, y };
  let lo = 0,
    hi = 1;
  for (let k = 0; k < 16; k++) {
    const m = (lo + hi) / 2;
    if (maskOk(M, M.cx + (x - M.cx) * m, M.cy + (y - M.cy) * m)) lo = m;
    else hi = m;
  }
  return { x: M.cx + (x - M.cx) * lo, y: M.cy + (y - M.cy) * lo };
}
function cityFit(p) {
  return CITY_MASK ? maskFit(CITY_MASK, p.x, p.y) : p;
}
function arenaPt(x, y) {
  if (ARENA_MASK) return maskFit(ARENA_MASK, x, y);
  const d = Math.hypot(x, y);
  return d > ARENA_R ? { x: (x * ARENA_R) / d, y: (y * ARENA_R) / d } : { x, y };
}
function arenaFit(o) {
  const q = arenaPt(o.x, o.y);
  o.x = q.x;
  o.y = q.y;
  return o;
}
function om(e, t, n) {
  return Math.min(n, Math.max(t, e));
}
function sm(e) {
  let t = e % (Math.PI * 2);
  return (t > Math.PI && (t -= Math.PI * 2), t < -Math.PI && (t += Math.PI * 2), t);
}
function cm() {
  return {
    active: !1,
    archetype: `brute`,
    x: 0,
    y: 0,
    hp: 0,
    maxHp: 0,
    speed: 0,
    damage: 0,
    radius: 0,
    cooldown: 0,
    windup: 0,
    windupMax: 0,
    flash: 0,
    kbX: 0,
    kbY: 0,
    strafeSign: 1,
  };
}
function lm() {
  return { active: !1, x: 0, y: 0, vx: 0, vy: 0, damage: 0, radius: 0, life: 0, hostile: !1 };
}
function um() {
  return { active: !1, x: 0, y: 0, kind: `xp`, value: 0 };
}
var dm = class {
    classId;
    weapon;
    mods = em();
    rng;
    baseMaxHp;
    player;
    enemies;
    projectiles;
    crystals;
    effects = [];
    wave = 1;
    waveElapsed = 0;
    elapsed = 0;
    spawnTimer = 0;
    runXp = 0;
    totalXp = 0;
    runLevel = 1;
    runCoins = 0;
    runKills = 0;
    bossSouls = [];
    soulDrops = [];
    soulAllies = [];
    soulMinions = [];
    soulSeq = 0;
    temporaryUpgrades = [];
    drops = [];
    loot = [];
    corpses = [];
    allies = [];
    pendingLevelUps = 0;
    levelChoice = null;
    recentOffers = [];
    abilityCd = 0;
    whirls = [];
    checkpointPending = !1;
    ended = !1;
    endReason = null;
    paused = !1;
    aliveEnemies = 0;
    events = [];
    constructor(e) {
      ((this.classId = e.classId),
        (this.weapon = cd(e.classId)),
        (this.rng = dp(e.seed ?? 1)),
        (this.baseMaxHp = e.maxHp),
        (this.soulAllies = (e.souls || []).slice(0, 5).map((soul) => ({ soul, x: 0, y: 0, ready: !1, cd: 0, atkT: 0, minionT: 0 }))));
      this.ghostForce = 0;
      this.bossCount = 0;
      let t = e.bonuses;
      (t &&
        ((this.mods.damageMult *= t.damageMult),
        (this.mods.cooldownMult /= t.attackSpeedMult),
        (this.mods.incomingDamageMult *= t.incomingDamageMult),
        (this.mods.critChance = t.critChance),
        (this.mods.lifesteal = t.lifesteal || 0)),
        (this.player = {
          x: 0,
          y: 0,
          hp: e.maxHp,
          facingX: 1,
          facingY: 0,
          invuln: 0,
          dashTimer: 0,
          dashCooldown: 0,
          dashDirX: 1,
          dashDirY: 0,
          attackCooldown: 0,
          kbX: 0,
          kbY: 0,
        }),
        (this.enemies = Array.from({ length: sp.maxEnemies }, cm)),
        (this.projectiles = Array.from({ length: sp.maxProjectiles }, lm)),
        (this.crystals = Array.from({ length: sp.maxCrystals }, um)),
        this.beginWave(Math.max(1, e.startWave ?? 1)),
        this.push({ type: `health`, current: this.player.hp, max: this.maxHp }),
        this.push({ type: `run-xp`, current: 0, needed: cp(1), level: 1 }));
    }
    get maxHp() {
      return this.baseMaxHp + this.mods.maxHpBonus;
    }
    step(e, t = im) {
      if (!(this.ended || this.paused || this.levelChoice !== null || this.checkpointPending) && e > 0) {
        let n = Math.min(e, sp.maxStepSeconds);
        ((this.elapsed += n),
          this.tickEffects(n),
          this.tickAbility(n),
          this.tickAllies(n),
          this.separateAllies(),
          this.tickSouls(n),
          this.separateSouls(),
          this.consumeGhosts(n, !!t.consume),
          t.ability && this.useAbility(),
          t.pick && this.pickup(),
          this.updatePlayer(n, t),
          this.updateWave(n),
          this.updateAttack(n),
          this.updateEnemies(n),
          this.separateBosses(),
          this.updateHorde(n),
          this.updateProjectiles(n),
          this.updateCrystals());
      }
      return this.drain();
    }
    chooseUpgrade(e) {
      if (!this.levelChoice || !this.levelChoice.includes(e)) return !1;
      let t = this.maxHp;
      if (!rm(this.mods, e)) return !1;
      let n = this.maxHp - t;
      return (
        n > 0 && (this.player.hp = Math.min(this.maxHp, this.player.hp + n)),
        this.temporaryUpgrades.push(e),
        (this.levelChoice = null),
        this.push({ type: `health`, current: this.player.hp, max: this.maxHp }),
        this.pendingLevelUps > 0 && this.openLevelChoice(),
        !0
      );
    }
    resolveCheckpoint(e) {
      return this.checkpointPending
        ? ((this.checkpointPending = !1),
          e === `continue` ? this.beginWave(this.wave + 1) : this.end(`returned`),
          !0)
        : !1;
    }
    rollCrit() {
      return this.mods.critChance <= 0 ? !1 : this.rng.next() < this.mods.critChance;
    }
    damagePlayer(e, t, n) {
      let r = this.player;
      if (this.ended || r.invuln > 0 || r.dashTimer > 0) return !1;
      let i = Math.max(1, Math.round(e * this.mods.incomingDamageMult));
      ((r.hp = Math.max(0, r.hp - i)), (r.invuln = op.invulnSeconds));
      let a = Math.hypot(r.x - t, r.y - n) || 1;
      return (
        (r.kbX += ((r.x - t) / a) * op.knockback),
        (r.kbY += ((r.y - n) / a) * op.knockback),
        this.addEffect({ kind: `damage`, x: r.x, y: r.y - 20, life: 0.7, color: 0xff6b6b, text: `-${i}` }),
        this.push({ type: `health`, current: r.hp, max: this.maxHp }),
        r.hp <= 0 && this.end(`death`),
        !0
      );
    }
    dropFactor() {
      return Math.min(1, 0.25 + 0.075 * (this.wave - 1));
    }
    dropTier() {
      let b = Math.min(5, 1 + Math.floor((this.wave - 1) / 10));
      return this.rng.next() < 0.6 && b > 1 ? b - 1 : b;
    }
    grantDrop(tier, x = this.player.x, y = this.player.y) {
      let slots = [`helmet`, `armor`, `weapon`, `accessory`],
        slot = slots[Math.floor(this.rng.next() * slots.length)],
        kinds = Object.keys(ACC_KINDS),
        id =
          slot === `weapon`
            ? `drop_weapon_${this.classId}_${tier}`
            : slot === `accessory`
              ? `drop_acc_${kinds[Math.floor(this.rng.next() * kinds.length)]}_${tier}`
              : `drop_${slot}_${tier}`;
      this.addLoot(id, x, y);
    }
    addLoot(id, x, y) {
      this.loot.length < 60 && this.loot.push({ id, x, y, w: this.wave });
    }
    grantXp(e) {
      this.addXp(e);
    }
    spawnEnemyAt(e, t, n) {
      return this.placeEnemy(e, t, n, up(this.wave));
    }
    toRunState() {
      return {
        mode: `expedition`,
        wave: this.wave,
        runXp: this.runXp,
        totalXp: this.totalXp,
        runLevel: this.runLevel,
        runCoins: this.runCoins,
        runKills: this.runKills,
        elapsedSeconds: this.elapsed,
        temporaryUpgrades: [...this.temporaryUpgrades],
        currentHp: this.player.hp,
        maxHp: this.maxHp,
        paused: this.paused,
        bossId: null,
      };
    }
    push(e) {
      this.events.push(e);
    }
    drain() {
      if (this.events.length === 0) return [];
      let e = this.events;
      return ((this.events = []), e);
    }
    collectGround() {
      for (let e of this.crystals)
        e.active &&
          ((e.active = !1),
          e.kind === `xp`
            ? ((this.totalXp += e.value), (this.runXp += e.value))
            : (this.runCoins += e.value));
    }
    end(e) {
      this.ended ||
        (this.collectGround(),
        (this.ended = !0),
        (this.endReason = e),
        this.push({ type: `ended`, reason: e }));
    }
    beginWave(e) {
      ((this.wave = e),
        (this.waveElapsed = 0),
        (this.waveSpawned = 0),
        this.enemies.forEach((m) => (m.waveTag = !1)),
        (this.spawnTimer = 0.5),
        this.push({ type: `wave-start`, wave: e }),
        e % 7 === 0 && e > 0 && this.spawnHordeBoss(e));
    }
    spawnHordeBoss(w) {
      let k = w / 7,
        cfg = up(w),
        ang = this.rng.next() * Math.PI * 2,
        x = arenaPt(this.player.x + Math.cos(ang) * sp.spawnRingMax, this.player.y + Math.sin(ang) * sp.spawnRingMax).x,
        y = arenaPt(this.player.x + Math.cos(ang) * sp.spawnRingMax, this.player.y + Math.sin(ang) * sp.spawnRingMax).y,
        bv = this.bossVariant(),
        b = this.placeEnemy(`brute`, x, y, {
          ...cfg,
          hpMultiplier: cfg.hpMultiplier * HORDE.bossHpMult * bonusMult(bv, `vida`),
          damageMultiplier: cfg.damageMultiplier * HORDE.bossDamageMult * bonusMult(bv, `dano`),
          speedMultiplier: cfg.speedMultiplier * bonusMult(bv, `vel`),
        });
      if (b) {
        ((b.isBoss = !0),
          (b.skin = bv.skin),
          (b.minionSkin = bv.minionSkin),
          (b.bonus = bv.bonus),
          (b.bossIdx = bv.idx),
          (this.bossCount += 1),
          (b.radius *= HORDE.bossRadiusMult),
          (b.maxHp = b.hp),
          (this.hordeActive = !1),
          (this.hordeRespawn = 0),
          this.push({ type: `boss-spawn`, wave: w }));
      }
    }
    completeWave() {
      this.collectGround();
      let e = this.wave;
      this.loot = this.loot.filter((l) => l.w >= e);
      (this.push({ type: `wave-complete`, wave: e }),
        this.rng.next() < 0.3 * this.dropFactor() && this.grantDrop(this.dropTier()),
        this.rng.next() < 0.2 && this.addLoot(`material_class_ticket`, this.player.x, this.player.y),
        this.pendingLevelUps++,
        this.levelChoice === null && this.openLevelChoice(),
        e % sp.checkpointEvery === 0
          ? ((this.checkpointPending = !0), this.push({ type: `checkpoint`, wave: e }))
          : this.beginWave(e + 1));
    }
    updatePlayer(e, t) {
      let n = this.player;
      ((n.invuln = Math.max(0, n.invuln - e)), (n.dashCooldown = Math.max(0, n.dashCooldown - e)));
      let r = Math.hypot(t.moveX, t.moveY),
        i = r > 0 ? t.moveX / r : 0,
        a = r > 0 ? t.moveY / r : 0,
        o = Math.min(1, r);
      if (n.dashTimer > 0) {
        n.dashTimer = Math.max(0, n.dashTimer - e);
        let t = op.dashDistance / op.dashDuration;
        ((n.x += n.dashDirX * t * e), (n.y += n.dashDirY * t * e));
      } else if (t.dash && n.dashCooldown <= 0)
        (r > 0 ? ((n.dashDirX = i), (n.dashDirY = a)) : ((n.dashDirX = n.facingX), (n.dashDirY = n.facingY)),
          (n.facingX = n.dashDirX),
          (n.facingY = n.dashDirY),
          (n.dashTimer = op.dashDuration),
          (n.dashCooldown = op.dashCooldown * this.mods.dashCooldownMult),
          (n.invuln = Math.max(n.invuln, op.dashDuration)),
          this.addEffect({
            kind: `burst`,
            x: n.x,
            y: n.y,
            radius: 26,
            life: 0.22,
            color: this.weapon.color,
          }));
      else {
        let t = op.speed * this.mods.speedMult;
        ((n.x += i * o * t * e), (n.y += a * o * t * e), r > 0 && ((n.facingX = i), (n.facingY = a)));
      }
      ((n.x += n.kbX * e), (n.y += n.kbY * e));
      let s = Math.exp(-9 * e);
      ((n.kbX *= s),
        (n.kbY *= s),
        arenaFit(n));
    }
    updateWave(e) {
      this.waveElapsed += e;
      let t = up(this.wave);
      if (((this.spawnTimer -= e), this.spawnTimer <= 0)) {
        this.spawnTimer = t.spawnInterval;
        for (let i = 0; i < t.spawnCount && this.waveSpawned < t.budget && this.aliveEnemies < t.maxAlive; i++)
          this.spawnWaveEnemy(t) && this.waveSpawned++;
      }
      let alive = this.enemies.reduce((n, m) => n + (m.active && m.waveTag ? 1 : 0), 0);
      (this.waveElapsed >= t.durationSeconds || (this.waveSpawned >= t.budget && alive === 0)) && this.completeWave();
    }
    spawnWaveEnemy(e) {
      let t = this.pickArchetype(e.weights),
        n = this.rng.next() * Math.PI * 2,
        r = sp.spawnRingMin + this.rng.next() * (sp.spawnRingMax - sp.spawnRingMin),
        i = arenaPt(this.player.x + Math.cos(n) * r, this.player.y + Math.sin(n) * r).x,
        a = arenaPt(this.player.x + Math.cos(n) * r, this.player.y + Math.sin(n) * r).y;
      let m = this.placeEnemy(t, i, a, e);
      return m && ((m.waveTag = !0), m);
    }
    pickArchetype(e) {
      let t = 0;
      for (let n of am) t += e[n];
      if (t <= 0) return `brute`;
      let n = this.rng.next() * t;
      for (let t of am) if (!(e[t] <= 0) && (n -= e[t]) <= 0) return t;
      return `brute`;
    }
    placeEnemy(e, t, n, r) {
      let i = this.enemies.find((e) => !e.active);
      if (!i) return null;
      let a = ip[e];
      return (
        (i.active = !0),
        (i.isBoss = !1),
        (i.waveTag = !1),
        (i.horde = !1),
        (i.skin = null),
        (i.archetype = e),
        (i.x = t),
        (i.y = n),
        (i.hp = a.hp * r.hpMultiplier),
        (i.maxHp = i.hp),
        (i.speed = a.speed * r.speedMultiplier),
        (i.damage = a.damage * r.damageMultiplier),
        (i.radius = a.radius),
        (i.cooldown = a.attackCooldown * 0.5),
        (i.windup = 0),
        (i.windupMax = a.windup),
        (i.flash = 0),
        (i.kbX = 0),
        (i.kbY = 0),
        (i.strafeSign = this.rng.next() < 0.5 ? -1 : 1),
        (i.frozen = 0),
        this.aliveEnemies++,
        i
      );
    }
    updateHorde(e) {
      let boss = this.enemies.find((m) => m.active && m.isBoss);
      if (!boss) {
        if (this.hordeActive) {
          for (let m of this.enemies)
            if (m.active && m.horde) {
              m.active = !1;
              this.aliveEnemies--;
            }
          this.hordeActive = !1;
        }
        return;
      }
      this.hordeActive = !0;
      let count = this.enemies.reduce((n, m) => n + (m.active && m.horde ? 1 : 0), 0);
      if (count >= HORDE.minionsMax) return;
      this.hordeRespawn = (this.hordeRespawn ?? 0) - e;
      if (this.hordeRespawn > 0) return;
      this.hordeRespawn = HORDE.minionRespawnSeconds;
      this.spawnMinion(boss);
    }
    spawnMinion(boss) {
      let cfg = up(this.wave),
        ang = this.rng.next() * Math.PI * 2,
        d = 90 + this.rng.next() * 40,
        x = arenaPt(boss.x + Math.cos(ang) * d, boss.y + Math.sin(ang) * d).x,
        y = arenaPt(boss.x + Math.cos(ang) * d, boss.y + Math.sin(ang) * d).y,
        m = this.placeEnemy(`brute`, x, y, {
          ...cfg,
          hpMultiplier: cfg.hpMultiplier * HORDE.minionHpMult,
          speedMultiplier: cfg.speedMultiplier * HORDE.minionSpeedMult,
          damageMultiplier: cfg.damageMultiplier * HORDE.minionDamageMult,
        });
      if (m) {
        m.horde = !0;
        m.skin = boss.minionSkin || pickSkin(this.rng);
      }
    }
    updateEnemies(e) {
      let t = this.player;
      for (let n of this.enemies) {
        if (!n.active) continue;
        let r = ip[n.archetype];
        if (n.frozen > 0) {
          n.frozen = Math.max(0, n.frozen - e);
          n.flash = Math.max(0, n.flash - e);
          continue;
        }
        ((n.flash = Math.max(0, n.flash - e)),
          (n.cooldown = Math.max(0, n.cooldown - e)),
          (n.x += n.kbX * e),
          (n.y += n.kbY * e));
        let i = Math.exp(-10 * e);
        ((n.kbX *= i), (n.kbY *= i));
        let a = t.x - n.x,
          o = t.y - n.y,
          s = Math.hypot(a, o) || 1e-4,
          c = a / s,
          l = o / s;
        if (n.windup > 0)
          ((n.windup = Math.max(0, n.windup - e)), n.windup === 0 && this.resolveEnemyAttack(n, r));
        else {
          if (r.kind === `melee`)
            s > r.contactRange
              ? this.moveEnemy(n, c, l, n.speed * e)
              : n.cooldown <= 0 && (n.windup = n.windupMax);
          else {
            let t = r.preferredRange;
            (s > t + 30
              ? this.moveEnemy(n, c, l, n.speed * e)
              : s < t - 30
                ? this.moveEnemy(n, -c, -l, n.speed * e)
                : this.moveEnemy(n, -l * n.strafeSign, c * n.strafeSign, n.speed * 0.5 * e),
              n.cooldown <= 0 && s <= t + 220 && (n.windup = n.windupMax));
          }
          arenaFit(n);
        }
      }
    }
    moveEnemy(e, t, n, r) {
      ((e.x += t * r), (e.y += n * r));
    }
    resolveEnemyAttack(e, t) {
      let n = this.player;
      if (((e.cooldown = t.attackCooldown), t.kind === `melee`)) {
        Math.hypot(n.x - e.x, n.y - e.y) <= t.contactRange + e.radius + op.radius + 6 &&
          this.damagePlayer(e.damage, e.x, e.y);
        return;
      }
      let r = Math.hypot(n.x - e.x, n.y - e.y) || 1e-4,
        i = ((n.x - e.x) / r) * t.projectileSpeed,
        a = ((n.y - e.y) / r) * t.projectileSpeed;
      this.spawnProjectile(e.x, e.y, i, a, e.damage, t.projectileRadius, 3, !0);
    }
    spawnProjectile(e, t, n, r, i, a, o, s) {
      let c = this.projectiles.find((e) => !e.active);
      return c
        ? ((c.active = !0),
          (c.x = e),
          (c.y = t),
          (c.vx = n),
          (c.vy = r),
          (c.damage = i),
          (c.radius = a),
          (c.life = o),
          (c.hostile = s),
          (c.ghost = !1),
          !0)
        : !1;
    }
    updateProjectiles(e) {
      let t = this.player;
      for (let n of this.projectiles) {
        if (!n.active) continue;
        ((n.x += n.vx * e), (n.y += n.vy * e), (n.life -= e));
        let r = Math.hypot(n.x, n.y) > ARENA_R + 80;
        if (n.life <= 0 || r) n.active = !1;
        else if (n.hostile)
          Math.hypot(t.x - n.x, t.y - n.y) <= op.radius + n.radius &&
            ((n.active = !1), this.damagePlayer(n.damage, n.x, n.y));
        else
          for (let e of this.enemies)
            if (e.active && Math.hypot(e.x - n.x, e.y - n.y) <= e.radius + n.radius) {
              (this.damageEnemy(e, n.damage, n.x, n.y), (n.active = !1));
              break;
            }
      }
    }
    updateAttack(e) {
      let t = this.player;
      ((t.attackCooldown = Math.max(0, t.attackCooldown - e)),
        t.attackCooldown > 0 ||
          (this.fireWeapon() &&
            ((t.attackCooldown = this.weapon.cooldown * this.mods.cooldownMult), (t.attackId = (t.attackId || 0) + 1))));
    }
    fireWeapon() {
      let e = this.player,
        t = this.weapon,
        n = (t.damage + this.ghostForce) * this.mods.damageMult * (this.rollCrit() ? this.mods.critMult : 1),
        r = t.range * this.mods.rangeMult;
      switch (t.kind) {
        case `arc`: {
          let i = this.nearestEnemy(e.x, e.y, r);
          if (!i) return !1;
          let a = Math.atan2(i.y - e.y, i.x - e.x);
          ((e.facingX = Math.cos(a)), (e.facingY = Math.sin(a)));
          for (let i of this.enemies)
            i.active &&
              (Math.hypot(i.x - e.x, i.y - e.y) - i.radius > r ||
                (Math.abs(sm(Math.atan2(i.y - e.y, i.x - e.x) - a)) <= t.arcHalfAngle &&
                  this.damageEnemy(i, n, e.x, e.y)));
          return (
            this.addEffect({
              kind: `arc`,
              x: e.x,
              y: e.y,
              angle: a,
              halfArc: t.arcHalfAngle,
              radius: r,
              life: 0.16,
              color: t.color,
            }),
            !0
          );
        }
        case `sweep`: {
          let i = 0;
          for (let t of this.enemies)
            t.active &&
              Math.hypot(t.x - e.x, t.y - e.y) - t.radius <= r &&
              (this.damageEnemy(t, n, e.x, e.y), i++);
          return (
            i !== 0 &&
            (this.addEffect({
              kind: `sweep`,
              x: e.x,
              y: e.y,
              angle: this.elapsed * 9,
              halfArc: 0,
              radius: r,
              life: 0.3,
              color: t.color,
            }),
            !0)
          );
        }
        case `bolt`: {
          let i = this.nearestEnemy(e.x, e.y, r);
          if (!i) return !1;
          let a = Math.atan2(i.y - e.y, i.x - e.x),
            o = 1 + this.mods.extraProjectiles,
            s = (r + 40) / t.projectileSpeed,
            c = !1;
          for (let r = 0; r < o; r++) {
            let i = a + (r - (o - 1) / 2) * 0.14,
              l = Math.cos(i) * t.projectileSpeed,
              u = Math.sin(i) * t.projectileSpeed;
            this.spawnProjectile(e.x, e.y, l, u, n, t.projectileRadius, s, !1) && (c = !0);
          }
          return (c && ((e.facingX = Math.cos(a)), (e.facingY = Math.sin(a))), c);
        }
      }
    }
    nearestEnemy(e, t, n) {
      let r = null,
        i = 1 / 0;
      for (let a of this.enemies) {
        if (!a.active) continue;
        let o = Math.hypot(a.x - e, a.y - t) - a.radius;
        o <= n && o < i && ((r = a), (i = o));
      }
      return r;
    }
    damageEnemy(e, t, n, r) {
      if (!e.active) return;
      let i = Math.max(1, Math.round(t));
      ((e.hp -= i),
        (e.flash = 0.08),
        this.mods.lifesteal > 0 && this.healPlayer((i * this.mods.lifesteal) / 100));
      let a = Math.hypot(e.x - n, e.y - r) || 1;
      ((e.kbX += ((e.x - n) / a) * 70),
        (e.kbY += ((e.y - r) / a) * 70),
        this.addEffect({
          kind: `damage`,
          x: e.x,
          y: e.y - e.radius - 6,
          life: 0.6,
          color: 0xffe9a8,
          text: String(i),
        }),
        e.hp <= 0 && this.killEnemy(e));
    }
    killEnemy(e) {
      let t = ip[e.archetype];
      if (
        ((e.active = !1),
        this.aliveEnemies--,
        this.runKills++,
        this.push({
          type: `enemy-killed`,
          enemyId: e.archetype,
          typeId: e.isBoss || e.horde ? e.skin : TYPE_OF[e.archetype],
          x: e.x,
          y: e.y,
          big: !!e.isBoss,
        }),
        e.isBoss && this.dropBossSoul(e),
        this.spawnCrystal(e.x, e.y, `xp`, t.xp * 3),
        this.rng.next() < sp.coinChance * t.coinMultiplier)
      ) {
        let t = (this.rng.next() - 0.5) * 20;
        this.spawnCrystal(e.x + t, e.y + t, `coin`, lp(this.wave) * 5);
      }
      (this.classId === `reaper` &&
        this.corpses.length < 200 &&
        this.corpses.push({ x: e.x, y: e.y, arch: e.archetype }),
        this.rng.next() < 0.03 * this.dropFactor() && this.grantDrop(this.dropTier(), e.x, e.y),
        this.addEffect({
          kind: `burst`,
          x: e.x,
          y: e.y,
          radius: e.radius * 2.2,
          life: 0.3,
          color: t.accent,
        }));
    }
    spawnCrystal(e, t, n, r) {
      (n === `xp` ? this.addXp(r) : (this.runCoins += r),
        this.addEffect({
          kind: `damage`,
          x: e,
          y: t - 14,
          life: 0.9,
          color: n === `xp` ? 8057087 : 0xf2c46b,
          text: `+${r}`,
        }));
    }
    updateCrystals() {
      let e = this.player,
        t = op.pickupRadius * this.mods.pickupMult;
      for (let n of this.crystals) {
        if (!n.active) continue;
        let r = e.x - n.x,
          i = e.y - n.y,
          a = Math.hypot(r, i);
        if (a <= t && a > 0) {
          let e = Math.min(a, sp.magnetSpeed * 0.05);
          ((n.x += (r / a) * e), (n.y += (i / a) * e));
        }
        Math.hypot(e.x - n.x, e.y - n.y) <= sp.crystalCollectRadius + op.radius * 0.5 &&
          ((n.active = !1), n.kind === `xp` ? this.addXp(n.value) : (this.runCoins += n.value));
      }
    }
    addXp(e) {
      for (this.totalXp += e, this.runXp += e; this.runXp >= cp(this.runLevel);)
        ((this.runXp -= cp(this.runLevel)), this.runLevel++, this.pendingLevelUps++);
      (this.push({ type: `run-xp`, current: this.runXp, needed: cp(this.runLevel), level: this.runLevel }),
        this.pendingLevelUps > 0 && this.levelChoice === null && this.openLevelChoice());
    }
    openLevelChoice() {
      this.pendingLevelUps--;
      let ok = (u) =>
          !(
            (u.minRunLevel ?? 1) > this.runLevel ||
            (u.classes && !u.classes.includes(this.classId)) ||
            (u.id === `reach` && this.classId === `arcanist`)
          ),
        all = tm.filter(ok),
        picks = [];
      for (let cat of [`ataque`, `utilidade`, `sobrevivencia`]) {
        let pool = all.filter((u) => TM_CAT[u.id] === cat),
          fresh = pool.filter(
            (u) => !this.temporaryUpgrades.includes(u.id) && !this.recentOffers.includes(u.id),
          ),
          src = fresh.length ? fresh : pool,
          u = src[Math.floor(this.rng.next() * src.length)];
        u && picks.push(u.id);
      }
      ((this.recentOffers = [...this.recentOffers, ...picks].slice(-9)),
        (this.levelChoice = (() => {
          let fam = (id) => (id === `might` || id === `fury2` ? `dano` : id === `haste` || id === `cool2` ? `cadencia` : id),
            out = [],
            add = (id) => {
              if (id && out.length < 3 && !out.some((o) => fam(o) === fam(id))) out.push(id);
            };
          let d = all.filter((u) => u.id === `might` || u.id === `fury2`);
          if (d.length) add(d[Math.floor(this.rng.next() * d.length)].id);
          for (let p of picks) add(p);
          let rest = all.filter((u) => !out.some((o) => fam(o) === fam(u.id)));
          while (out.length < 3 && rest.length) {
            add(rest[Math.floor(this.rng.next() * rest.length)].id);
            rest = all.filter((u) => !out.some((o) => fam(o) === fam(u.id)));
          }
          return out;
        })()),
        this.push({ type: `level-choice`, options: picks }));
    }
    healPlayer(e) {
      let p = this.player;
      p.hp <= 0 ||
        ((p.hp = Math.min(this.maxHp, p.hp + e)),
        this.push({ type: `health`, current: p.hp, max: this.maxHp }));
    }
    pickup() {
      let p = this.player,
        best = null,
        bd = 40;
      for (let l of this.loot) {
        let d = Math.hypot(l.x - p.x, l.y - p.y);
        d <= bd && ((bd = d), (best = l));
      }
      if (best) {
        ((this.loot = this.loot.filter((l) => l !== best)),
          this.drops.push(best.id),
          this.onPickup && this.onPickup(best.id),
          this.push({ type: `drop`, name: ea[best.id].name }));
        return;
      }
      let sb = null,
        sd = 40;
      for (let s of this.soulDrops) {
        let d = Math.hypot(s.x - p.x, s.y - p.y);
        d <= sd && ((sd = d), (sb = s));
      }
      if (sb) {
        this.soulDrops = this.soulDrops.filter((s) => s !== sb);
        this.onSoulPick && this.onSoulPick(sb.soul);
        this.push({ type: `soul`, name: sb.soul.name });
        this.addEffect({ kind: `burst`, x: sb.x, y: sb.y, radius: 40, life: 0.3, color: 0xffa23a });
        return;
      }
      let cb = null,
        cd = 40;
      for (let c of this.corpses) {
        let d = Math.hypot(c.x - p.x, c.y - p.y);
        d <= cd && ((cd = d), (cb = c));
      }
      cb &&
        ((this.corpses = this.corpses.filter((c) => c !== cb)),
        (this.allies.length < 200
          ? this.allies.push({ x: cb.x, y: cb.y, arch: cb.arch, cd: 0 })
          : this.armyFull()),
        this.push({ type: `ghost` }),
        this.addEffect({ kind: `burst`, x: cb.x, y: cb.y, radius: 40, life: 0.3, color: 0xbfe9ff }));
    }
    armyFull() {
      if (this.elapsed - (this.armyWarnAt ?? -9) < 1.5) return;
      this.armyWarnAt = this.elapsed;
      this.addEffect({ kind: `damage`, x: this.player.x, y: this.player.y - 40, life: 1.4, color: 0xff9a9a, text: `Seu exército de almas está cheio.` });
    }
    harvestSouls() {
      let left = [],
        taken = 0;
      for (let c of this.corpses) {
        if (this.allies.length < 200) {
          this.allies.push({ x: c.x, y: c.y, arch: c.arch, cd: 0 });
          taken++;
        } else left.push(c);
      }
      this.corpses = left;
      taken && this.addEffect({ kind: `burst`, x: this.player.x, y: this.player.y, radius: 120, life: 0.4, color: 0xbfe9ff });
      left.length && this.armyFull();
    }
    setSouls(list) {
      const old = this.soulAllies;
      this.soulAllies = list.slice(0, 5).map((soul) => {
        const ex = old.find((a) => a.soul.id === soul.id);
        return ex ? { ...ex, soul } : { soul, x: 0, y: 0, ready: !1, cd: 0, atkT: 0, minionT: 0 };
      });
    }
    separateSouls() {
      const A = this.soulAllies,
        R = 72;
      for (let i = 0; i < A.length; i++)
        for (let j = i + 1; j < A.length; j++) {
          const a = A[i],
            b = A[j],
            dx = b.x - a.x,
            dy = b.y - a.y,
            d = Math.hypot(dx, dy);
          if (d >= R) continue;
          const ux = d > 0.001 ? dx / d : Math.cos(i * 1.3),
            uy = d > 0.001 ? dy / d : Math.sin(i * 1.3),
            push = (R - d) / 2;
          a.x -= ux * push;
          a.y -= uy * push;
          b.x += ux * push;
          b.y += uy * push;
          arenaFit(a);
          arenaFit(b);
        }
    }
    separateAllies() {
      const A = this.allies,
        R = 24;
      for (let i = 0; i < A.length; i++)
        for (let j = i + 1; j < A.length; j++) {
          const a = A[i],
            b = A[j],
            dx = b.x - a.x,
            dy = b.y - a.y,
            d = Math.hypot(dx, dy);
          if (d >= R) continue;
          const ux = d > 0.001 ? dx / d : Math.cos(i * 1.7),
            uy = d > 0.001 ? dy / d : Math.sin(i * 1.7),
            push = (R - d) / 2;
          a.x -= ux * push;
          a.y -= uy * push;
          b.x += ux * push;
          b.y += uy * push;
        }
    }
    separateBosses() {
      for (let k = 0; k < 3; k++) this.separateBossesOnce();
    }
    separateBossesOnce() {
      const B = this.enemies.filter((m) => m.active && m.isBoss);
      for (let i = 0; i < B.length; i++)
        for (let j = i + 1; j < B.length; j++) {
          const a = B[i],
            b = B[j],
            R = (a.radius + b.radius) * 1.2,
            dx = b.x - a.x,
            dy = b.y - a.y,
            d = Math.hypot(dx, dy);
          if (d >= R) continue;
          const ux = d > 0.001 ? dx / d : Math.cos(i * 2.1),
            uy = d > 0.001 ? dy / d : Math.sin(i * 2.1),
            push = (R - d) / 2;
          a.x -= ux * push;
          a.y -= uy * push;
          b.x += ux * push;
          b.y += uy * push;
          const qa = arenaPt(a.x, a.y),
            qb = arenaPt(b.x, b.y);
          a.x = qa.x;
          a.y = qa.y;
          b.x = qb.x;
          b.y = qb.y;
        }
    }
    consumeGhosts(e, held) {
      if (!held || !this.allies.length) {
        this.consumeAcc = 0;
        return;
      }
      this.consumeAcc = (this.consumeAcc || 0) + e * 8;
      while (this.consumeAcc >= 1 && this.allies.length) {
        this.consumeAcc -= 1;
        this.allies.pop();
        this.ghostForce += 1;
      }
    }
    spawnGhostShot(x, y, vx, vy, dmg, radius = 6, color = 0x7fdcff) {
      let c = this.projectiles.find((e) => !e.active);
      c &&
        ((c.active = !0),
        (c.x = x),
        (c.y = y),
        (c.vx = vx),
        (c.vy = vy),
        (c.damage = dmg),
        (c.radius = radius),
        (c.life = 1.4),
        (c.hostile = !1),
        (c.ghost = !0),
        (c.gcolor = color));
    }
    bossVariant() {
      const idx = this.bossCount,
        kind = POWER_KINDS[Math.floor(this.rng.next() * POWER_KINDS.length)],
        value = kind.base * (1 + 0.3 * idx);
      return {
        idx,
        skin: pickSkin(this.rng),
        minionSkin: pickSkin(this.rng),
        bonus: { kind: kind.id, value },
      };
    }
    dropBossSoul(e) {
      const seq = ++this.soulSeq,
        idx = e.bossIdx ?? 0,
        bump = this.rng.next() < 0.25 ? 1 : 0,
        rar = SOUL_RARITY[Math.min(SOUL_RARITY.length - 1, idx + bump)];
      this.soulDrops.push({
        x: e.x,
        y: e.y,
        soul: {
          id: `soul-${seq}-${this.wave}`,
          name: `Alma ${SOUL_RARITY_NAME[rar]} · Horda ${this.wave}`,
          color: soulColor(seq),
          skin: e.skin || BOSS_SKIN,
          minionSkin: e.minionSkin || null,
          bonus: e.bonus || null,
          rarity: rar,
          wave: this.wave,
        },
      });
    }
    tickSouls(e) {
      let p = this.player,
        n = this.soulAllies.length,
        dmg = (this.weapon.damage + this.ghostForce) * this.mods.damageMult;
      this.soulAllies.forEach((s, i) => {
        if (!s.ready) ((s.x = p.x + 60 * (i - 2)), (s.y = p.y + 40), (s.ready = !0));
        ((s.cd = Math.max(0, s.cd - e)), (s.atkT = Math.max(0, s.atkT - e)), (s.minionT -= e));
        let tgt = null,
          td = 600;
        for (let o of this.enemies) {
          if (!o.active) continue;
          let d = Math.hypot(o.x - s.x, o.y - s.y);
          d < td && ((td = d), (tgt = o));
        }
        if (tgt) {
          let reach = tgt.radius + 46;
          if (td > reach) {
            let k = (150 * soulMult(s.soul, `vel`) * e) / td;
            ((s.x += (tgt.x - s.x) * k), (s.y += (tgt.y - s.y) * k));
          } else if (s.cd <= 0) {
            ((s.cd = 1.6), (s.atkT = 0.4));
            this.damageEnemy(tgt, dmg * 2 * soulMult(s.soul, `dano`), s.x, s.y);
          }
        } else {
          let dp = Math.hypot(p.x - s.x, p.y - s.y);
          if (dp > 170) {
            let k = (150 * soulMult(s.soul, `vel`) * e) / dp;
            ((s.x += (p.x - s.x) * k), (s.y += (p.y - s.y) * k));
          }
        }
        arenaFit(s);
        if (s.minionT <= 0 && this.soulMinions.filter((m) => m.owner === s).length < HORDE.minionsMax) {
          s.minionT = HORDE.minionRespawnSeconds * Math.max(0.3, 1 - (s.soul.bonus && s.soul.bonus.kind === `vida` ? s.soul.bonus.value : 0));
          this.soulMinions.push({ x: s.x, y: s.y, skin: s.soul.minionSkin || pickSkin(this.rng), owner: s, life: 14, cd: 0, atkT: 0, tt: 0, tgt: null });
        }
      });
      for (let m of this.soulMinions) {
        ((m.life -= e), (m.tt -= e), (m.cd = Math.max(0, m.cd - e)), (m.atkT = Math.max(0, m.atkT - e)));
        if (m.tt <= 0 || !m.tgt || !m.tgt.active) {
          ((m.tt = 0.3), (m.tgt = null));
          let bd = 600;
          for (let o of this.enemies) {
            if (!o.active) continue;
            let d = Math.hypot(o.x - m.x, o.y - m.y);
            d < bd && ((bd = d), (m.tgt = o));
          }
        }
        let t = m.tgt,
          ref = t || m.owner,
          d = Math.hypot(ref.x - m.x, ref.y - m.y) || 1;
        if (t) {
          if (d > t.radius + 16) {
            let k = (130 * e) / d;
            ((m.x += (t.x - m.x) * k), (m.y += (t.y - m.y) * k));
          } else if (m.cd <= 0) {
            ((m.cd = 1.1), (m.atkT = 0.35));
            this.damageEnemy(t, dmg * 0.6, m.x, m.y);
          }
        } else if (d > 70) {
          let k = (110 * e) / d;
          ((m.x += (ref.x - m.x) * k), (m.y += (ref.y - m.y) * k));
        }
      }
      this.soulMinions = this.soulMinions.filter((m) => m.life > 0 && this.soulAllies.includes(m.owner));
    }
    tickAllies(e) {
      for (let g of this.allies) {
        g.tt = (g.tt || 0) - e;
        if (g.tt <= 0 || !g.tgt || !g.tgt.active) {
          ((g.tt = 0.25), (g.tgt = null));
          let bd = 700;
          for (let o of this.enemies) {
            if (!o.active) continue;
            let d = Math.hypot(o.x - g.x, o.y - g.y);
            d < bd && ((bd = d), (g.tgt = o));
          }
        }
        ((g.atkT = Math.max(0, (g.atkT || 0) - e)), (g.cd = Math.max(0, g.cd - e)));
        let best = g.tgt,
          p = this.player;
        if (best) {
          let d = Math.hypot(best.x - g.x, best.y - g.y),
            spec = ip[g.arch] || {},
            ranged = spec.kind === `ranged`,
            reach = ranged ? Math.min(260, spec.preferredRange || 230) : best.radius + Math.max(22, (spec.contactRange || 0) + 4);
          if (d > reach) {
            let k = (110 * e) / d;
            ((g.x += (best.x - g.x) * k), (g.y += (best.y - g.y) * k));
          } else if (g.cd <= 0) {
            ((g.cd = this.weapon.cooldown * this.mods.cooldownMult), (g.atkT = 0.4));
            let dmg = (this.weapon.damage + this.ghostForce) * this.mods.damageMult * (this.rollCrit() ? this.mods.critMult : 1);
            if (ranged) {
              let spd = Math.max(220, (spec.projectileSpeed || 190) * 1.35),
                vx = ((best.x - g.x) / d) * spd,
                vy = ((best.y - g.y) / d) * spd;
              this.spawnGhostShot(g.x, g.y, vx, vy, dmg, spec.projectileRadius || 6, spec.accent || 0x7fdcff);
            } else this.damageEnemy(best, dmg, g.x, g.y);
          }
        } else {
          let d = Math.hypot(p.x - g.x, p.y - g.y);
          if (d > 70) {
            let k = (110 * e) / d;
            ((g.x += (p.x - g.x) * k), (g.y += (p.y - g.y) * k));
          }
        }
      }
    }
    abilityStatus() {
      let d = nr[this.classId].activeAbility;
      return this.abilityCd > 0 ? `${d.name} ${this.abilityCd.toFixed(1)}s` : `${d.name} PRONTA (Q)`;
    }
    useAbility() {
      let a = nr[this.classId].activeAbility;
      if (this.abilityCd > 0) return;
      this.abilityCd = a.cooldownSeconds;
      if (a.soulHarvest) this.harvestSouls();
      for (let o of [this.player, ...this.allies]) this.castAt(a, o);
    }
    castAt(a, o) {
      let p = this.player,
        isHero = o === p,
        dmg = (this.weapon.damage + this.ghostForce) * this.mods.damageMult * a.damageMultiplier,
        hit = (en, x, y) => this.damageEnemy(en, dmg * (this.rollCrit() ? this.mods.critMult : 1), x, y);
      if (a.effect === `dash-impact`) {
        if (isHero) {
          o.x += o.facingX * 140;
          o.y += o.facingY * 140;
          arenaFit(o);
        }
        for (let e of this.enemies)
          e.active && Math.hypot(e.x - o.x, e.y - o.y) <= 110 + e.radius && hit(e, o.x, o.y);
        this.addEffect({ kind: `burst`, x: o.x, y: o.y, radius: 90, life: 0.3, color: this.weapon.color });
      } else if (a.effect === `spectral-whirl`) {
        this.whirls.push({ o, left: a.durationSeconds, tick: 0, dmg });
      } else if (a.effect === `arcane-explosion`) {
        for (let e of this.enemies) e.active && (e.frozen = Math.max(e.frozen || 0, a.freezeSeconds || 0));
        for (let e of this.enemies)
          e.active && Math.hypot(e.x - o.x, e.y - o.y) <= 150 + e.radius && hit(e, o.x, o.y);
        this.addEffect({ kind: `burst`, x: o.x, y: o.y, radius: 150, life: 0.35, color: this.weapon.color });
      }
    }
    tickAbility(e) {
      this.abilityCd = Math.max(0, this.abilityCd - e);
      for (let w of this.whirls) {
        ((w.left -= e), (w.tick -= e));
        if (w.tick <= 0) {
          w.tick = 0.4;
          for (let o of this.enemies)
            o.active &&
              Math.hypot(o.x - w.o.x, o.y - w.o.y) - o.radius <= 110 &&
              this.damageEnemy(o, w.dmg, w.o.x, w.o.y);
          this.addEffect({
            kind: `sweep`,
            x: w.o.x,
            y: w.o.y,
            angle: this.elapsed * 9,
            halfArc: 0,
            radius: 110,
            life: 0.25,
            color: this.weapon.color,
          });
        }
      }
      this.whirls = this.whirls.filter((w) => w.left > 0);
    }
    addEffect(e) {
      (this.effects.length >= sp.maxEffects && this.effects.shift(),
        this.effects.push({
          angle: 0,
          halfArc: 0,
          radius: 0,
          maxLife: e.life,
          color: 0xffffff,
          text: ``,
          ...e,
        }));
    }
    tickEffects(e) {
      for (let t = this.effects.length - 1; t >= 0; t--) {
        let n = this.effects[t];
        ((n.life -= e), n.life <= 0 && this.effects.splice(t, 1));
      }
    }
  },
  eh = class {
    bus;
    sim = null;
    constructor(e) {
      this.bus = e;
      this.bus.on(`expedition:drop`, ({ itemId: id, quantity: q }) => {
        if (!this.sim || this.sim.ended) return;
        for (let i = 0; i < q; i++) this.sim.addLoot(id, this.sim.player.x, this.sim.player.y);
      });
    }
    start(e) {
      let t = e.seed ?? Math.floor(Math.random() * 0x7fffffff);
      return (
        (this.sim = new dm({
          classId: e.classId,
          maxHp: e.maxHp,
          seed: t,
          startWave: e.startWave,
          bonuses: e.bonuses,
          souls: e.souls,
        })),
        (this.sim.onPickup = (id) => this.bus.emit(`expedition:pickup`, { itemId: id })),
        (this.sim.onSoulPick = (soul) => this.bus.emit(`expedition:soul`, { soul })),
        (ACTIVE_SIM = this.sim),
        this.bus.emit(`scene:change`, { scene: `expedition` }),
        this.sim
      );
    }
    update(e, t = im) {
      if (!this.sim) return [];
      let n = this.sim.step(e, t);
      for (let e of n) this.publish(e);
      return n;
    }
    chooseUpgrade(e) {
      return this.sim?.chooseUpgrade(e) ?? !1;
    }
    resolveCheckpoint(e) {
      return this.sim?.resolveCheckpoint(e) ?? !1;
    }
    result() {
      let e = this.sim;
      return e
        ? {
            drops: [...e.drops],
            souls: [...e.bossSouls],
            reason: e.endReason ?? `returned`,
            wave: e.wave,
            runLevel: e.runLevel,
            totalXp: e.totalXp,
            runCoins: e.runCoins,
            runKills: e.runKills,
            elapsedSeconds: e.elapsed,
            temporaryUpgrades: [...e.temporaryUpgrades],
          }
        : null;
    }
    dispose() {
      this.sim = null;
    }
    publish(e) {
      switch (e.type) {
        case `health`:
          this.bus.emit(`player:health`, { current: e.current, max: e.max });
          break;
        case `run-xp`:
          this.bus.emit(`player:run-xp`, { current: e.current, needed: e.needed, level: e.level });
          break;
        case `wave-start`:
          this.bus.emit(`combat:wave-start`, { wave: e.wave });
          break;
        case `wave-complete`:
          this.bus.emit(`combat:wave-complete`, { wave: e.wave });
          break;
        case `checkpoint`:
          this.bus.emit(`run:checkpoint`, { wave: e.wave, snapshot: this.result() });
          break;
        case `enemy-killed`:
          this.bus.emit(`combat:enemy-killed`, { enemyId: e.enemyId, typeId: e.typeId, x: e.x, y: e.y, big: e.big });
          break;
        case `level-choice`:
          this.bus.emit(`combat:level-choice`, { options: [...e.options] });
          break;
        case `ended`:
          this.bus.emit(`run:ended`, { reason: e.reason });
          break;
        case `ghost`:
          this.bus.emit(`ui:notification`, { message: `Fantasma aliado invocado!`, kind: `success` });
          break;
        case `drop`:
          this.bus.emit(`ui:notification`, { message: `Item pego: ${e.name}`, kind: `success` });
      }
    }
  },
  th = 0.8,
  nh = 1100,
  rh = 700,
  ih = 40,
  ah = {
    fontFamily: `Cinzel, Georgia, serif`,
    fontSize: `14px`,
    color: `#e8e4f5`,
    stroke: `#000000`,
    strokeThickness: 3,
  },
  oh = { vanguard: 5214166, reaper: 0x9c5cc9, arcanist: 4179637 },
  sh = { vanguard: `Vanguarda`, reaper: `Ceifador`, arcanist: `Arcanista` };
// Tom vermelho progressivo: quanto maior a wave, mais o monstro puxa para o vermelho.
function heatTint(w) {
  let f = Math.min(0.6, Math.max(0, (w - 1) * 0.02)),
    g = Math.round(255 - (255 - 59) * f);
  return (255 << 16) | (g << 8) | g;
}
function ch(e, t) {
  return { sx: e, sy: t * th, s: 1 + (t / ap.halfHeight) * 0.08 };
}
function lh(e, t) {
  return new l.default.Math.Vector2(e, t);
}
function uh(e) {
  return `#${e.toString(16).padStart(6, `0`)}`;
}
var dh = class extends l.default.Scene {
    sceneData;
    director;
    sim;
    worldLayer;
    uiLayer;
    uiCam;
    gfx;
    hudGfx;
    hudClass;
    hudHp;
    hudXp;
    hudDash;
    hudWave;
    hudHint;
    textPool = [];
    textViews = new Map();
    keys;
    joyId = -1;
    joyOx = 0;
    joyOy = 0;
    dashQueued = !1;
    camX = 0;
    camY = 0;
    overlayKey = null;
    overlayLayer = null;
    finished = !1;
    playerSprite = null;
    constructor() {
      super({ key: `expedition` });
    }
    init(e) {
      ((this.sceneData = e),
        (this.finished = !1),
        (this.overlayKey = null),
        (this.overlayLayer = null),
        (this.joyId = -1),
        (this.dashQueued = !1),
        (this.textViews = new Map()),
        (this.textPool = []),
        (this.invOpen = !1));
    }
    create() {
      ((this.director = new eh(this.sceneData.bus)),
        (this.corpseOff = this.sceneData.bus.on(`combat:enemy-killed`, (d) => this.spawnCorpse(d))),
        (this.onLevelKey = (ev) => {
          let i = [`1`, `2`, `3`].indexOf(ev.key),
            opts = this.sim?.levelChoice;
          i >= 0 && opts && opts[i] && this.director.chooseUpgrade(opts[i]);
        }),
        this.input.keyboard?.on(`keydown`, this.onLevelKey),
        this.events.once(`shutdown`, () => this.input.keyboard?.off(`keydown`, this.onLevelKey)),
        this.events.once(`shutdown`, () => this.corpseOff?.()),
        this.events.once(`shutdown`, () => (ACTIVE_SIM = null)),
        (this.sim = this.director.start({
          classId: this.sceneData.classId,
          maxHp: this.sceneData.maxHp,
          seed: this.sceneData.seed,
          startWave: this.sceneData.startWave,
          bonuses: this.sceneData.bonuses,
          souls: this.sceneData.souls,
        })),
        (this.worldLayer = this.add.container(0, 0)),
        (this.uiLayer = this.add.container(0, 0).setDepth(100)));
      let e = this.add.graphics();
      (this.worldLayer.add(e),
        e.setDepth(-1e6),
        this.drawGround(e),
        (this.gfx = this.add.graphics().setDepth(-5e5)),
        this.worldLayer.add(this.gfx));
      let t = an(this, this.sceneData.classId);
      ((this.playerSprite = this.add.sprite(0, 0, t.key, 0).setOrigin(t.originX, t.originY).setVisible(!1)),
        this.worldLayer.add(this.playerSprite));
      this.enemyImgs = [];
      this.bossOutline = this.add
        .sprite(0, 0, `mon-mimicboss-idle`, 0)
        .setVisible(!1)
        .setOrigin(0.5, 0.5)
        .setTint(0xb48cff)
        .setAlpha(0.85);
      this.worldLayer.add(this.bossOutline);
      this.allyImgs = [];
      this.allyGlowImgs = [];
      this.soulGroundImgs = [];
      this.soulAllyImgs = [];
      this.soulMinionImgs = [];
      this.corpseImgs = [];
      for (let i = 0; i < sp.maxEnemies; i++) {
        let im = this.add.sprite(0, 0, `orcWalk`, 0).setVisible(!1).setOrigin(0.5, 0.5);
        (this.worldLayer.add(im), this.enemyImgs.push(im));
      }
      for (let i = 0; i < 200; i++) {
        let im = this.add
          .sprite(0, 0, `orcWalk`, 0)
          .setVisible(!1)
          .setOrigin(0.5, 0.8)
          .setTint(0x9fd8ff)
          .setAlpha(0.5);
        (this.worldLayer.add(im), this.allyImgs.push(im));
      }
      let cap = this.add.graphics();
      cap.fillStyle(0x0b0b10, 1).fillRoundedRect(-12, -58, 24, 24, 5);
      cap.fillStyle(0x3a3a48, 1).fillRoundedRect(-12, -62, 24, 22, 5);
      cap.lineStyle(2, 0xb8b8cc, 1).strokeRoundedRect(-12, -62, 24, 22, 5);
      cap.fillStyle(0xffffff, 0.12).fillRoundedRect(-9, -60, 18, 4, 2);
      this.pickKeyTxt = this.add.text(0, -51, `E`, { ...ah, fontSize: `13px`, fontStyle: `bold`, color: `#ffffff` }).setOrigin(0.5);
      this.pickLabel = this.add.text(18, -51, `pegar`, { ...ah, fontSize: `12px`, color: `#f2e6ff` }).setOrigin(0, 0.5);
      this.pickIcon = this.add.image(0, -14).setScale(1.5).setVisible(!1);
      this.pickEmoji = this.add.text(0, -14, ``, { fontSize: `30px` }).setOrigin(0.5).setVisible(!1);
      this.pickPrompt = this.add
        .container(0, 0, [cap, this.pickKeyTxt, this.pickLabel, this.pickIcon, this.pickEmoji])
        .setVisible(!1);
      this.worldLayer.add(this.pickPrompt);
      for (let e = 0; e < ih; e++) {
        let e = this.add
          .text(0, 0, ``, { ...ah, fontSize: `16px`, fontStyle: `bold` })
          .setOrigin(0.5)
          .setVisible(!1);
        (this.worldLayer.add(e), this.textPool.push(e));
      }
      (this.buildHud(),
        this.cameras.main.ignore(this.uiLayer),
        (this.uiCam = this.cameras.add(0, 0, this.scale.width, this.scale.height, !1, `ui`)),
        this.uiCam.ignore(this.worldLayer));
      let n = ch(this.sim.player.x, this.sim.player.y);
      ((this.camX = n.sx), (this.camY = n.sy), this.applyZoom());
      let r = this.input.keyboard;
      (r &&
        (this.keys = r.addKeys({
          up: `W`,
          down: `S`,
          left: `A`,
          right: `D`,
          arrowUp: `UP`,
          arrowDown: `DOWN`,
          arrowLeft: `LEFT`,
          arrowRight: `RIGHT`,
          dash: `SPACE`,
          dashShift: `SHIFT`,
          pause: `ESC`,
          inv: `H`,
          ability: `Q`,
          consume: `R`,
          pick: `E`,
        })),
        this.input.addPointer(2),
        this.input.on(`pointerdown`, this.onPointerDown, this),
        this.input.on(`pointerup`, this.onPointerUp, this),
        this.scale.on(`resize`, this.onResize, this),
        this.events.once(l.default.Scenes.Events.SHUTDOWN, this.cleanup, this));
    }
    update(e, t) {
      if (this.finished) return;
      let n = this.sim;
      this.keys &&
        l.default.Input.Keyboard.JustDown(this.keys.pause) &&
        !n.ended &&
        !this.invOpen &&
        !n.checkpointPending &&
        n.levelChoice === null &&
        (n.paused = !n.paused);
      this.keys &&
        l.default.Input.Keyboard.JustDown(this.keys.inv) &&
        !this.invOpen &&
        !n.paused &&
        !n.ended &&
        !n.checkpointPending &&
        n.levelChoice === null &&
        ((this.invOpen = !0),
        (n.paused = !0),
        this.sceneData.bus.emit(`ui:inventory-request`, {
          onClose: () => {
            ((this.invOpen = !1), (n.paused = !1));
          },
        }));
      let r = this.readInput();
      (this.director.update(t / 1e3, r),
        n.ended && n.endReason === `returned`
          ? this.finish()
          : (this.syncOverlay(), this.updateCamera(), this.drawWorld(), this.updateHud()));
    }
    readInput() {
      let e = this.keys,
        t = 0,
        n = 0;
      if (
        (e &&
          ((t =
            (e.right.isDown || e.arrowRight.isDown ? 1 : 0) - (e.left.isDown || e.arrowLeft.isDown ? 1 : 0)),
          (n = (e.down.isDown || e.arrowDown.isDown ? 1 : 0) - (e.up.isDown || e.arrowUp.isDown ? 1 : 0))),
        this.joyId !== -1)
      ) {
        let e = this.input.manager.pointers.find((e) => e && e.id === this.joyId);
        if (e && e.isDown) {
          let r = e.x - this.joyOx,
            i = e.y - this.joyOy,
            a = Math.hypot(r, i);
          if (a > 10) {
            let e = Math.min(1, (a - 10) / 50);
            ((t = (r / a) * e), (n = (i / a) * e));
          } else n = t = 0;
        } else this.joyId = -1;
      }
      let r = this.dashQueued;
      return (
        (this.dashQueued = !1),
        e &&
          (l.default.Input.Keyboard.JustDown(e.dash) && (r = !0),
          l.default.Input.Keyboard.JustDown(e.dashShift) && (r = !0)),
        {
          moveX: Math.max(-1, Math.min(1, t)),
          moveY: Math.max(-1, Math.min(1, n)),
          dash: r,
          ability: !!e && l.default.Input.Keyboard.JustDown(e.ability),
          consume: !!e && !!e.consume && e.consume.isDown,
          pick: !!e && l.default.Input.Keyboard.JustDown(e.pick),
        }
      );
    }
    onPointerDown = (e) => {
      this.finished ||
        (e.x < this.scale.width / 2
          ? ((this.joyId = e.id), (this.joyOx = e.x), (this.joyOy = e.y))
          : (this.dashQueued = !0));
    };
    onPointerUp = (e) => {
      e.id === this.joyId && (this.joyId = -1);
    };
    buildHud() {
      ((this.hudGfx = this.add.graphics()),
        this.uiLayer.add(this.hudGfx),
        (this.hudClass = this.add.text(24, 18, ``, ah)),
        (this.hudHp = this.add.text(24, 44, ``, { ...ah, fontSize: `12px` })),
        (this.hudXp = this.add.text(24, 82, ``, { ...ah, fontSize: `12px` })),
        (this.hudWave = this.add
          .text(0, 14, ``, { ...ah, fontSize: `15px`, fontStyle: `bold` })
          .setOrigin(0.5, 0)),
        (this.hudHint = this.add
          .text(0, 0, ``, { ...ah, fontSize: `11px`, color: `#9a93b5` })
          .setOrigin(0, 1)),
        (this.hudDmg = this.add.text(0, 0, ``, {
          ...ah,
          fontSize: `12px`,
          color: `#f2c12e`,
          fontStyle: `bold`,
        })),
        (this.hudGhost = this.add.text(0, 0, ``, { ...ah, fontSize: `12px`, color: `#bfe9ff` })),
        this.buildHudExtras(),
        this.uiLayer.add([
          this.hudClass,
          this.hudHp,
          this.hudXp,
          this.hudWave,
          this.hudHint,
          this.hudDmg,
          this.hudGhost,
        ]));
    }
    updateHud() {
      let e = this.sim,
        W = this.scale.width,
        g = this.hudGfx,
        ac = oh[e.classId],
        PANEL = 0x0b0a18,
        EDGE = 0x2a2648,
        TRACK = 0x1c1a33;
      g.clear();
      let HH = this.scale.height,
        BX = W / 2 - 180;
      let hp = Math.max(0, Math.min(1, e.player.hp / e.maxHp)),
        bf = Math.max(0, Math.min(1, e.baseMaxHp / e.maxHp));
      g.fillStyle(0, 0.55).fillRect(BX - 6, HH - 80, 372, 42);
      (g.fillStyle(TRACK, 1).fillRect(BX, HH - 74, 360, 14),
        g.fillStyle(0x6b5420, 1).fillRect(BX + 360 * bf, HH - 74, 360 * (1 - bf), 14),
        g.fillStyle(0xe0524f, 1).fillRect(BX, HH - 74, 360 * hp, 14));
      let xp = Math.min(1, e.runXp / cp(e.runLevel));
      (g.fillStyle(TRACK, 1).fillRect(BX, HH - 52, 360, 10),
        g.fillStyle(0x3ddc5c, 1).fillRect(BX, HH - 52, 360 * xp, 10));
      let i = op.dashCooldown * e.mods.dashCooldownMult,
        a = 1 - Math.min(1, e.player.dashCooldown / i);
      let dmgNow = (e.weapon.damage + e.ghostForce) * e.mods.damageMult,
        SIDE_H = 110,
        SIDE_Y = Math.round(HH * 0.5 - SIDE_H / 2),
        RW = 78,
        RX = W - 16 - RW,
        ROW1 = SIDE_Y + SIDE_H * 0.27,
        ROW2 = SIDE_Y + SIDE_H * 0.73,
        critPct = Math.round((e.mods.critChance || 0) * 100);
      (g.fillStyle(PANEL, 0.6).fillRoundedRect(RX, SIDE_Y, RW, SIDE_H, 8),
        g.lineStyle(1, EDGE, 0.5).strokeRoundedRect(RX, SIDE_Y, RW, SIDE_H, 8));
      // ícone de projétil (seta) com dano
      g.fillStyle(0xf2c12e, 1).fillRect(RX + 10, ROW1 - 2, 14, 4),
        g.fillStyle(0xf2c12e, 1).fillTriangle(RX + 24, ROW1 - 6, RX + 24, ROW1 + 6, RX + 31, ROW1);
      // ícone de crítico (alvo) com taxa atual
      g.lineStyle(2, 0xff6b6b, 1).strokeCircle(RX + 18, ROW2, 6),
        g.fillStyle(0xff6b6b, 1).fillCircle(RX + 18, ROW2, 2);
      let ab = nr[e.classId].activeAbility,
        qr = ab.cooldownSeconds > 0 ? 1 - Math.min(1, e.abilityCd / ab.cooldownSeconds) : 1;
      let ready = qr >= 1,
        QX = 24,
        QW = 16,
        QH = 110,
        QY = Math.round(HH * 0.5 - QH / 2);
      (g.fillStyle(PANEL, 0.6).fillRoundedRect(QX - 6, QY - 6, QW + 12, QH + 12, 8),
        g.fillStyle(TRACK, 1).fillRect(QX, QY, QW, QH),
        g.fillStyle(0x3a7bff, 0.9).fillRect(QX, QY + QH * (1 - qr), QW, QH * qr));
      if (ready) {
        let pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(this.time.now / 130));
        g.lineStyle(2, 0xff2a2a, pulse).strokeRoundedRect(QX - 3, QY - 3, QW + 6, QH + 6, 4);
      }
      this.hudQ
        .setText(`Q`)
        .setPosition(QX + QW / 2, QY - 16)
        .setOrigin(0.5);
      let o = up(e.wave),
        s = Math.min(1, e.waveElapsed / o.durationSeconds);
      (g.fillStyle(PANEL, 0.88).fillRect(W / 2 - 170, 10, 340, 44),
        g.lineStyle(1, EDGE, 1).strokeRect(W / 2 - 170, 10, 340, 44),
        g.fillStyle(TRACK, 1).fillRect(W / 2 - 150, 42, 300, 4),
        g.fillStyle(0xf6d27a, 1).fillRect(W / 2 - 150, 42, 300 * s, 4),
        this.hudClass.setText(`${sh[e.classId].toUpperCase()}  ·  NÍVEL ${e.runLevel}`).setColor(uh(ac)),
        this.hudHp.setText(`VIDA  ${Math.ceil(e.player.hp)} / ${e.maxHp}`),
        this.hudXp.setText(
          `XP ${e.runXp}/${cp(e.runLevel)}`,
        ),
        this.hudWave
          .setPosition(W / 2, 18)
          .setText(`HORDA ${e.wave}   ·   ${Math.max(0, o.durationSeconds - e.waveElapsed).toFixed(0)}s`));
      (this.hudHp.setPosition(W / 2, HH - 67).setOrigin(0.5),
        this.hudXp.setPosition(W / 2, HH - 47).setOrigin(0.5),
        this.hudDmg
          .setText(`${Math.round(dmgNow)}`)
          .setPosition(RX + 38, ROW1)
          .setOrigin(0, 0.5),
        this.hudCrit
          .setText(`${critPct}%`)
          .setPosition(RX + 30, ROW2)
          .setOrigin(0, 0.5),
        this.hudGhost
          .setText(`FANTASMAS ${e.allies.length + e.soulAllies.length}/200`)
          .setPosition(W / 2, HH - 14)
          .setOrigin(0.5));
      this.updateHudExtras(e, W, HH, ac, a);
      let c = this.sys.game.device.input.touch;
      this.hudHint
        .setPosition(16, this.scale.height - 12)
        .setText(
          c
            ? ``
            : ``,
        );
    }
    buildHudExtras() {
      this.hudKillIcon = this.add.text(0, 0, `💀`, { ...ah, fontSize: `20px` });
      this.hudCrit = this.add.text(0, 0, ``, { ...ah, fontSize: `14px`, fontStyle: `bold` });
      this.hudGoldNum = this.add.text(0, 0, ``, { ...ah, fontSize: `22px`, fontStyle: `bold` });
      this.hudKillNum = this.add.text(0, 0, ``, { ...ah, fontSize: `22px`, fontStyle: `bold` });
      this.dashGfx = this.add.graphics().setDepth(1e5);
      this.worldLayer.add(this.dashGfx);
      this.soulViews = [];
      this.soulTip = this.add
        .text(0, 0, ``, { ...ah, fontSize: `12px`, color: `#f2e6ff`, backgroundColor: `#0d0f1ad9`, padding: { x: 4, y: 2 } })
        .setVisible(!1);
      this.hudQ = this.add.text(0, 0, ``, { ...ah, fontSize: `10px`, fontStyle: `bold`, color: `#ffffff`, stroke: `#000000`, strokeThickness: 3 });
      this.uiLayer.add([this.hudKillIcon, this.hudKillNum, this.hudGoldNum, this.hudCrit, this.soulTip, this.hudQ]);
      return 0;
    }
    updateHudExtras(e, W, HH, ac, a) {
      let bw = 96,
        bh = 44,
        ky = 16,
        kx = W - 16 - bw,
        gx = kx - 8 - bw,
        cyc = ky + bh / 2,
        g2 = this.hudGfx;
      g2.fillStyle(0x0b0a18, 0.88).fillRoundedRect(kx, ky, bw, bh, 6);
      g2.lineStyle(2, ac, 1).strokeRoundedRect(kx, ky, bw, bh, 6);
      g2.fillStyle(0x0b0a18, 0.88).fillRoundedRect(gx, ky, bw, bh, 6);
      g2.lineStyle(2, 0xf2c46b, 1).strokeRoundedRect(gx, ky, bw, bh, 6);
      g2.fillStyle(0xf2c46b, 1).fillCircle(gx + 22, cyc, 11);
      g2.lineStyle(2, 0x8a6420, 1).strokeCircle(gx + 22, cyc, 11);
      g2.lineStyle(1.5, 0xffe9a8, 1).strokeCircle(gx + 22, cyc, 6);
      this.hudKillIcon.setPosition(kx + 8, cyc).setOrigin(0, 0.5);
      this.hudKillNum.setPosition(kx + 42, cyc).setOrigin(0, 0.5).setText(`${e.runKills}`);
      this.hudGoldNum.setPosition(gx + 42, cyc).setOrigin(0, 0.5).setText(`${e.runCoins}`);
      let q = ch(e.player.x, e.player.y),
        rx = 26 * q.s,
        ry = rx * 0.5,
        cx = q.sx,
        cy = q.sy + 44 * q.s,
        g = this.dashGfx.setDepth(q.sy - 1);
      g.clear();
      if (a > 0) {
        g.fillStyle(0xff6a3d, 0.2).beginPath().moveTo(cx, cy);
        let steps = Math.max(8, Math.ceil(48 * a));
        for (let k = 0; k <= steps; k++) {
          let th = -Math.PI / 2 + ((Math.PI * 2 * a) * k) / steps;
          g.lineTo(cx + rx * Math.cos(th), cy + ry * Math.sin(th));
        }
        g.closePath().fillPath();
      }
            let souls = (e.soulAllies || []).map((a) => a.soul);
      while (this.soulViews.length < souls.length) {
        let i = this.soulViews.length,
          x = 16 + i * 32,
          y = 16,
          frame = this.add.image(x, y, `hud-slot`).setOrigin(0, 0),
          orb = this.add.graphics(),
          zone = this.add.zone(x, y, 14, 14).setOrigin(0.5).setInteractive();
        zone.on(`pointerover`, () => {
          let s = this.sim.soulAllies[i]?.soul;
          s && this.soulTip.setText(soulInfoText(s)).setPosition(zone.x + 18, zone.y - 6).setVisible(!0);
        });
        zone.on(`pointerout`, () => this.soulTip.setVisible(!1));
        this.uiLayer.add([frame, orb, zone]);
        this.soulViews.push({ frame, orb, zone, x, y });
      }
      let gh = this.hudGhost,
        ghX = gh.x + gh.displayWidth / 2 + 12,
        ghY = gh.y;
      this.soulViews.forEach((v, i) => {
        let s = souls[i],
          cx = ghX + i * 18 + 6;
        v.frame.setVisible(!1);
        v.zone.setPosition(cx, ghY);
        v.orb.clear();
        if (s) v.orb.fillStyle(soulColorOf(s), 1).fillCircle(cx, ghY, 6).lineStyle(1, 0xffffff, 0.8).strokeCircle(cx, ghY, 6);
      });
    }
    syncOverlay() {
      let e = this.sim,
        t = null;
      (e.ended
        ? (t = e.endReason === `death` ? `death` : null)
        : e.checkpointPending
          ? (t = `checkpoint`)
          : e.levelChoice
            ? (t = `level:${e.levelChoice.join(`|`)}`)
            : e.paused && (t = `pause`),
        t !== this.overlayKey &&
          (this.clearOverlay(),
          (this.overlayKey = t),
          t !== null &&
            (t === `death`
              ? this.buildDeathOverlay()
              : t === `checkpoint`
                ? this.buildCheckpointOverlay()
                : t === `pause`
                  ? this.buildPauseOverlay()
                  : e.levelChoice && this.buildLevelOverlay(e.levelChoice))));
    }
    clearOverlay() {
      ((this.overlayLayer &&= (this.overlayLayer.destroy(!0), null)), (this.overlayKey = null));
    }
    newOverlayLayer() {
      let e = this.scale.width,
        t = this.scale.height,
        n = this.add.container(0, 0);
      return (
        n.add(this.add.rectangle(0, 0, e, t, 394507, 0.72).setOrigin(0)),
        this.uiLayer.add(n),
        (this.overlayLayer = n),
        n
      );
    }
    buildLevelOverlay(e) {
      let t = this.scale.width,
        n = this.scale.height,
        r = this.add.container(0, 0);
      (this.uiLayer.add(r), (this.overlayLayer = r));
      let w = 230,
        h = 150,
        gap = 18,
        total = w * e.length + gap * (e.length - 1),
        x0 = t / 2 - total / 2 + w / 2;
      e.forEach((id, i) => {
        let u = tm.find((x) => x.id === id),
          btn = this.makeButton(x0 + i * (w + gap), n * 0.62, w, h, ``, () => this.director.chooseUpgrade(id));
        btn.add([
          this.add
            .text(0, -52, `${i + 1} · ${u?.name ?? id}`, { ...ah, fontSize: `17px`, fontStyle: `bold`, color: `#f2c46d`, wordWrap: { width: w - 20 }, align: `center` })
            .setOrigin(0.5),
          this.add
            .text(0, 8, u?.description ?? ``, { ...ah, fontSize: `13px`, color: `#e8e0f5`, wordWrap: { width: w - 28 }, align: `center` })
            .setOrigin(0.5),
        ]);
        r.add(btn);
      });
    }
    buildCheckpointOverlay() {
      let e = this.scale.width,
        t = this.scale.height,
        n = this.sim.wave,
        r = this.newOverlayLayer();
      (r.add(
        this.add
          .text(e / 2, t * 0.32, `Checkpoint · Wave ${n} concluída`, {
            ...ah,
            fontSize: `24px`,
            fontStyle: `bold`,
          })
          .setOrigin(0.5),
      ),
        r.add(
          this.add
            .text(
              e / 2,
              t * 0.39,
              `Voltar à cidade consolida o XP e as moedas desta expedição.
Continuar inicia a wave ${n + 1}.`,
              { ...ah, fontSize: `15px`, align: `center` },
            )
            .setOrigin(0.5),
        ),
        r.add(
          this.makeButton(e / 2 - 130, t * 0.55, 220, 52, `Continuar`, () =>
            this.director.resolveCheckpoint(`continue`),
          ),
        ),
        r.add(
          this.makeButton(e / 2 + 130, t * 0.55, 220, 52, `Voltar à cidade`, () =>
            this.director.resolveCheckpoint(`return`),
          ),
        ));
    }
    buildPauseOverlay() {
      let e = this.scale.width,
        t = this.scale.height,
        n = this.newOverlayLayer();
      (n.add(
        this.add
          .text(e / 2, t * 0.4, `Pausado`, { ...ah, fontSize: `28px`, fontStyle: `bold` })
          .setOrigin(0.5),
      ),
        n.add(
          this.makeButton(e / 2, t * 0.52, 240, 52, `Retomar`, () => {
            this.sim.paused = !1;
          }),
        ));
    }
    buildDeathOverlay() {
      let e = this.scale.width,
        t = this.scale.height,
        n = this.sim,
        r = this.newOverlayLayer();
      (r.add(
        this.add
          .text(e / 2, t * 0.3, `Você caiu`, { ...ah, fontSize: `32px`, fontStyle: `bold`, color: `#ff7b7b` })
          .setOrigin(0.5),
      ),
        r.add(
          this.add
            .text(
              e / 2,
              t * 0.4,
              `Wave ${n.wave} · Nível ${n.runLevel} · Abates ${n.runKills}
XP ${n.totalXp} · Moedas ${n.runCoins}`,
              { ...ah, fontSize: `15px`, align: `center` },
            )
            .setOrigin(0.5),
        ),
        r.add(this.makeButton(e / 2, t * 0.6, 260, 52, `Voltar à cidade`, () => this.finish())));
    }
    makeButton(e, t, n, r, i, a) {
      let o = this.add.rectangle(0, 0, n, r, 2760520, 1).setStrokeStyle(2, 0xc9a24a, 0.9);
      (o.setInteractive({ useHandCursor: !0 }),
        o.on(`pointerover`, () => o.setFillStyle(4008806, 1)),
        o.on(`pointerout`, () => o.setFillStyle(2760520, 1)),
        o.on(`pointerdown`, a));
      let s = [o];
      return (
        i && s.push(this.add.text(0, 0, i, { ...ah, fontSize: `18px`, fontStyle: `bold` }).setOrigin(0.5)),
        this.add.container(e, t, s)
      );
    }
    makeSprite(key, isImage = !1) {
      let o = isImage ? this.add.image(0, 0, key) : this.add.sprite(0, 0, key, 0);
      this.worldLayer.add(o);
      return o;
    }
    drawGround(e) {
      try {
        ARENA_MASK = makeMask(this, `exp-ground-art`, 0, 0, 1300, 1040, 0.8);
      } catch (err) {
        ARENA_MASK = null;
        console.error(err);
      }
      let ts = this.add.image(-1300, -1040, `exp-ground-art`).setOrigin(0, 0).setDepth(-1e6);
      this.worldLayer.add(ts);
    }
    updateCamera() {
      let e = ch(this.sim.player.x, this.sim.player.y);
      ((this.camX += (e.sx - this.camX) * 0.15),
        (this.camY += (e.sy - this.camY) * 0.15),
        this.cameras.main.centerOn(this.camX, this.camY));
    }
    applyZoom() {
      let e = Math.min(this.scale.width / nh, this.scale.height / rh);
      this.cameras.main.setZoom(e);
    }
    onResize = () => {
      (this.uiCam.setSize(this.scale.width, this.scale.height), this.applyZoom());
    };
    drawWorld() {
      let e = this.sim,
        t = this.gfx;
      (t.clear(), t.fillStyle(0, 0.35));
      for (let n of e.crystals) {
        if (!n.active) continue;
        let e = ch(n.x, n.y);
        t.fillEllipse(e.sx, e.sy + 4, 12 * e.s, 5 * e.s);
      }
      for (let n of e.enemies) {
        if (!n.active) continue;
        let e = ch(n.x, n.y);
      }
      let n = ch(e.player.x, e.player.y);
      for (let i = 0; i < e.corpses.length; i++) {
        let c = e.corpses[i],
          q = ch(c.x, c.y),
          im = this.corpseImgs[i] || (this.corpseImgs[i] = this.makeSprite(`monSoul`, !0));
        let gy = q.sy - 16 * q.s + Math.sin(this.time.now / 220 + c.x) * 2,
          gp = 0.5 + 0.5 * Math.sin(this.time.now / 260 + c.x);
        t.fillStyle(0x2a2a3a, 0.9).fillEllipse(q.sx, q.sy, 26 * q.s, 10 * q.s);
        t.fillStyle(0x3fffd9, 0.1 + 0.08 * gp).fillCircle(q.sx, gy, 22 * q.s);
        t.fillStyle(0x3fffd9, 0.18 + 0.12 * gp).fillCircle(q.sx, gy, 15 * q.s);
        im.setVisible(!0).setPosition(q.sx, gy).setScale(q.s * 2.1).setDepth(q.sy);
      }
      for (let i = e.corpses.length; i < this.corpseImgs.length; i++) this.corpseImgs[i].visible && this.corpseImgs[i].setVisible(!1);
      let tm = this.time.now;
      for (let l of e.loot) {
        let q = ch(l.x, l.y),
          rc = lootHex(l.id),
          pulse = 0.5 + 0.5 * Math.sin(tm / 260 + l.y),
          rar = ea[l.id].rarity,
          bob = Math.sin(tm / 220 + l.x) * 2,
          y = q.sy - 8 * q.s + bob;
        t.fillStyle(0x000000, 0.35).fillEllipse(q.sx, q.sy, 22 * q.s, 8 * q.s);
        t.lineStyle(2, rc, 0.4 + 0.4 * pulse).strokeEllipse(q.sx, q.sy, 24 * q.s, 10 * q.s);
        if (l.id === `material_class_ticket`) {
          drawTicketGround(t, q.sx, y, q.s, tm);
          continue;
        }
        let r = 7 * q.s;
        t.fillStyle(rc, 0.1 + 0.08 * pulse).fillCircle(q.sx, y, 14 * q.s);
        t.fillStyle(rc, 0.22).fillCircle(q.sx, y, 9.5 * q.s);
        t.fillStyle(0x000000, 0.55).fillPoints([lh(q.sx, y - r - 1.5), lh(q.sx + r + 1.5, y), lh(q.sx, y + r + 1.5), lh(q.sx - r - 1.5, y)], !0);
        t.fillStyle(rc, 1).fillPoints([lh(q.sx, y - r), lh(q.sx + r, y), lh(q.sx, y + r), lh(q.sx - r, y)], !0);
        t.fillStyle(0xffffff, 0.4).fillPoints([lh(q.sx, y - r * 0.9), lh(q.sx + r * 0.55, y - r * 0.1), lh(q.sx, y + r * 0.05), lh(q.sx - r * 0.55, y - r * 0.1)], !0);
        t.fillStyle(0xffffff, 0.95).fillCircle(q.sx - r * 0.35, y - r * 0.5, 1.1 * q.s);
        if (rar === `epic` || rar === `legendary` || rar === `mythic`) {
          let sa = tm / 300 + l.x;
          t.fillStyle(rc, 0.9).fillCircle(q.sx + Math.cos(sa) * (r + 5 * q.s), y + Math.sin(sa) * (r * 0.6 + 3 * q.s), 1.3 * q.s);
        }
      }
      let tmS = this.time.now,
        pulseS = 0.5 + 0.5 * Math.sin(tmS / 260);
      for (let i = 0; i < e.soulDrops.length; i++) {
        let s = e.soulDrops[i],
          q = ch(s.x, s.y),
          y = q.sy - 12 * q.s + Math.sin(tmS / 220 + s.x) * 3,
          im = this.soulGroundImgs[i] || (this.soulGroundImgs[i] = this.makeSprite(`soulOrb`, !0));
        (t.fillStyle(s.soul?.color ?? 0xffa23a, 0.12 + 0.1 * pulseS).fillCircle(q.sx, y, 20 * q.s),
          t.fillStyle(0x000000, 0.35).fillEllipse(q.sx, q.sy, 22 * q.s, 8 * q.s));
        im.setVisible(!0).setPosition(q.sx, y).setScale(q.s * 1.6).setDepth(q.sy);
      }
      for (let i = e.soulDrops.length; i < this.soulGroundImgs.length; i++)
        this.soulGroundImgs[i].visible && this.soulGroundImgs[i].setVisible(!1);
      let pk = null,
        pd = 40;
      for (let l of e.loot) {
        let d = Math.hypot(l.x - e.player.x, l.y - e.player.y);
        d <= pd && ((pd = d), (pk = { x: l.x, y: l.y, id: l.id, t: `pegar` }));
      }
      for (let c of e.corpses) {
        let d = Math.hypot(c.x - e.player.x, c.y - e.player.y);
        d <= pd && ((pd = d), (pk = { x: c.x, y: c.y, t: `Pegar` }));
      }
      for (let s of e.soulDrops) {
        let d = Math.hypot(s.x - e.player.x, s.y - e.player.y);
        d <= pd && ((pd = d), (pk = { x: s.x, y: s.y, t: `pegar`, soul: !0 }));
      }
      if (this.pickPrompt) {
        if (pk) {
          let q = ch(pk.x, pk.y),
            key = pk.soul ? `soulOrb` : pk.id ? pickIconKey(this, pk.id) : null;
          this.pickPrompt.setVisible(!0).setPosition(q.sx, q.sy - 22 * q.s);
          this.pickLabel.setText(`Pegar`);
          if (key) {
            this.pickIcon.setTexture(key).setScale(48 / this.textures.get(key).getSourceImage().width).setVisible(!0);
            this.pickEmoji.setVisible(!1);
          } else {
            this.pickIcon.setVisible(!1);
            pk.id ? this.pickEmoji.setText(na(pk.id)).setVisible(!0) : this.pickEmoji.setVisible(!1);
          }
        } else this.pickPrompt.setVisible(!1);
      }
      let MK = { brute: `orcWalk`, swarmer: `bloodWalk`, shooter: `demonWalk` },
        MA = { brute: `m-brute`, swarmer: `m-blood`, shooter: `m-demon` },
        MKA = { brute: `orcAtk`, swarmer: `bloodAtk`, shooter: `demonAtk` },
        MAA = { brute: `a-orc`, swarmer: `a-blood`, shooter: `a-demon` },
        TC = { brute: 0xffffff, swarmer: 0xffffff, shooter: 0xffffff },
        ip0 = ip;
      e.enemies.forEach((m, i) => {
        let im = this.enemyImgs[i];
        if (!im) return;
        if (!m.active) {
          im.visible && im.setVisible(!1);
          im.lastSx = void 0;
          return;
        }
        let q = ch(m.x, m.y),
          tid = m.isBoss || m.horde ? m.skin : TYPE_OF[m.archetype],
          ma = MON_ANIMS[tid],
          dxs = im.lastSx === void 0 ? 0 : q.sx - im.lastSx,
          moved = im.lastSx !== void 0 && Math.abs(dxs) + Math.abs(q.sy - im.lastSy) > 0.4,
          big = m.isBoss ? 5.2 : 2.5,
          dist = m.isBoss ? 1.1 : 1,
          norm = MON_REF / ma.size,
          atkNow = m.windup > 0 || m.cooldown > ip0[m.archetype].attackCooldown - 0.3,
          tint = m.frozen > 0 ? 0x9fdcff : m.flash > 0 ? 0xff8a8a : m.horde && !m.isBoss ? 0xff3b3b : m.isBoss ? 0xffffff : heatTint(e.wave);
        if (m.flash > 0) im.hurtUntil = this.time.now + 260;
        let st = this.time.now < (im.hurtUntil || 0) ? `hurt` : atkNow ? `attack` : moved ? `walk` : `idle`,
          key = `mon-${tid}-${st}`;
        if (im.curKey !== key) {
          im.curKey = key;
          im.play(key, !0);
        }
        Math.abs(dxs) > 0.4 && im.setFlipX(dxs < 0);
        im.lastSx = q.sx;
        im.lastSy = q.sy;
        let fy = 0;
        if (m.isBoss) {
          fy = (30 + 7 * Math.sin(this.time.now / 380)) * q.s;
          t.fillStyle(0, 0.35).fillEllipse(q.sx, q.sy, 110 * q.s, 34 * q.s);
          let ol = this.bossOutline;
          ol &&
            (ol
              .setVisible(!0)
              .setPosition(q.sx, q.sy - fy)
              .setScale(q.s * big * norm * 1.12, q.s * big * norm * dist * 1.12)
              .setDepth(q.sy - 1),
            ol.curKey !== key && (ol.curKey = key, ol.play(key, !0)));
        }
        im.setVisible(!0)
          .setPosition(q.sx, q.sy - fy)
          .setScale(q.s * big * norm, q.s * big * norm * dist)
          .setTint(m.isBoss ? 0xe6d4ff : tint)
          .setDepth(q.sy);
        if (m.windup > 0) {
          let k = 1 - m.windup / m.windupMax,
            ip = ip0[m.archetype];
          if (ip.kind === `melee`) {
            let rr = (ip.contactRange + m.radius + op.radius + 6) * q.s;
            (t.fillStyle(0xff3b3b, 0.1 + 0.2 * k),
              t.fillEllipse(q.sx, q.sy, rr * 2, rr * 2 * th),
              t.lineStyle(2, 0xff5555, 0.6 + 0.4 * k),
              t.strokeEllipse(q.sx, q.sy, rr * 2, rr * 2 * th));
          }
        }
        if (m.hp < m.maxHp) {
          let w = Math.max(18, m.radius * q.s * 2.2),
            top = q.sy - m.radius * q.s * 2.6 - 10;
          (t.fillStyle(0, 0.6),
            t.fillRect(q.sx - w / 2, top, w, 4),
            t.fillStyle(7077770, 1),
            t.fillRect(q.sx - w / 2, top, w * Math.max(0, m.hp / m.maxHp), 4));
        }
      });
      this.bossOutline && !e.enemies.some((m) => m.active && m.isBoss) && this.bossOutline.setVisible(!1);
      for (let i = e.enemies.length; i < this.enemyImgs.length; i++)
        this.enemyImgs[i].visible && this.enemyImgs[i].setVisible(!1);
      e.allies.forEach((g, i) => {
        let im = this.allyImgs[i];
        if (!im) return;
        let q = ch(g.x, g.y);
        let atk = g.atkT > 0;
        let tid = TYPE_OF[g.arch] || g.arch,
          ma = MON_ANIMS[tid];
        if (!ma) {
          im.setVisible(!1);
          return;
        }
        im.setVisible(!0)
          .play(`mon-${tid}-${atk ? `attack` : `walk`}`, !0)
          .setPosition(q.sx, q.sy)
          .setScale(q.s * 2.5 * (MON_REF / ma.size))
          .setTint(0xbfe9ff)
          .setAlpha(0.55)
          .setDepth(q.sy - 1);
      });
      for (let i = 0; i < e.allies.length; i++) {
        let gl = this.allyGlowImgs[i];
        if (!gl) {
          gl = this.allyGlowImgs[i] = this.add.image(0, 0, te(this)).setBlendMode(l.default.BlendModes.ADD);
          this.worldLayer.add(gl);
        }
        let q = ch(e.allies[i].x, e.allies[i].y);
        gl.setVisible(!0).setPosition(q.sx, q.sy - 6).setScale(q.s * 0.45).setTint(0x7fdcff).setAlpha(0.2).setDepth(q.sy - 1.5);
      }
      for (let i = e.allies.length; i < this.allyGlowImgs.length; i++) this.allyGlowImgs[i] && this.allyGlowImgs[i].setVisible(!1);
      for (let i = e.allies.length; i < this.allyImgs.length; i++)
        this.allyImgs[i].visible && this.allyImgs[i].setVisible(!1);
      e.soulAllies.forEach((s, i) => {
        let sk = s.soul.skin || BOSS_SKIN,
          mk = MON_ANIMS[sk] || MON_ANIMS[BOSS_SKIN],
          nk = MON_REF / mk.size,
          im = this.soulAllyImgs[i] || (this.soulAllyImgs[i] = this.makeSprite(`mon-${sk}-walk`));
        let q = ch(s.x, s.y),
          fy = (30 + 7 * Math.sin(tmS / 380)) * q.s;
        (t.fillStyle(0, 0.3).fillEllipse(q.sx, q.sy, 110 * q.s, 34 * q.s),
          im
            .setVisible(!0)
            .play(`mon-${sk}-${s.atkT > 0 ? `attack` : `walk`}`, !0)
            .setPosition(q.sx, q.sy - fy)
            .setScale(q.s * 5.2 * nk, q.s * 5.2 * nk * 1.1)
            .setTint(0xffffff)
            .setAlpha(1)
            .setDepth(q.sy));
      });
      for (let i = e.soulAllies.length; i < this.soulAllyImgs.length; i++)
        this.soulAllyImgs[i].visible && this.soulAllyImgs[i].setVisible(!1);
      e.soulMinions.forEach((m, i) => {
        let im = this.soulMinionImgs[i] || (this.soulMinionImgs[i] = this.makeSprite(`mon-${m.skin}-walk`));
        let q = ch(m.x, m.y),
          ma = MON_ANIMS[m.skin];
        im.setVisible(!0)
          .play(`mon-${m.skin}-${m.atkT > 0 ? `attack` : `walk`}`, !0)
          .setPosition(q.sx, q.sy)
          .setScale(q.s * 2.5 * (MON_REF / ma.size))
          .setTint(0xdfe8ff)
          .setAlpha(0.6)
          .setDepth(q.sy - 1);
      });
      for (let i = e.soulMinions.length; i < this.soulMinionImgs.length; i++)
        this.soulMinionImgs[i].visible && this.soulMinionImgs[i].setVisible(!1);
      (this.drawPlayer(), this.worldLayer.sort(`depth`));
      for (let t of e.projectiles) t.active && this.drawProjectile(t);
      for (let t of e.effects) t.kind !== `damage` && this.drawEffect(t);
      this.syncDamageTexts(e.effects);
    }
    drawPlayer() {
      let e = this.sim.player,
        t = ch(e.x, e.y),
        n = e.invuln > 0 && e.dashTimer <= 0 && Math.floor(this.time.now / 70) % 2 == 0 ? 0.7 : 1,
        r = this.playerSprite;
      r &&
        (heroUpdate(
          r,
          t.sx - (r.heroX ?? t.sx),
          t.sy - (r.heroY ?? t.sy),
          r.x !== t.sx || r.y !== t.sy,
          e.attackId,
          this.time.now,
        ),
        (r.heroX = t.sx),
        (r.heroY = t.sy),
        r
          .setVisible(!0)
          .setDepth(t.sy)
          .setPosition(t.sx, t.sy)
          .setScale(t.s * HERO.scale * (1 + 0.025 * Math.sin(this.time.now / 260)))
          .setAlpha(n));
    }
    weapon() {
      return cd(this.sim.classId);
    }
    drawEnemy(e) {
      let t = ip[e.archetype],
        n = ch(e.x, e.y),
        r = n.sx,
        i = n.sy - 10 * n.s,
        a = e.radius * n.s,
        o = e.flash > 0 ? 0xffffff : t.color,
        s = this.gfx,
        c = this.sim.player,
        l = ch(c.x, c.y);
      if (e.windup > 0) {
        let a = 1 - e.windup / e.windupMax;
        if (t.kind === `melee`) {
          let r = (t.contactRange + e.radius + op.radius + 6) * n.s;
          (s.fillStyle(0xff3b3b, 0.1 + 0.2 * a),
            s.fillEllipse(n.sx, n.sy, r * 2, r * 2 * th),
            s.lineStyle(2, 0xff5555, 0.6 + 0.4 * a),
            s.strokeEllipse(n.sx, n.sy, r * 2, r * 2 * th));
        } else (s.lineStyle(2, 0xff8a4a, 0.3 + 0.6 * a), s.lineBetween(r, i, l.sx, l.sy - 12 * l.s));
      }
      if ((s.fillStyle(o, 1), t.id === `swarmer`)) {
        let t = Math.atan2(c.y - e.y, c.x - e.x);
        s.fillTriangle(
          r + Math.cos(t) * a * 1.5,
          i + Math.sin(t) * a * 1.5,
          r + Math.cos(t + 2.3) * a,
          i + Math.sin(t + 2.3) * a,
          r + Math.cos(t - 2.3) * a,
          i + Math.sin(t - 2.3) * a,
        );
      } else
        t.id === `brute`
          ? (s.fillCircle(r, i, a),
            s.lineStyle(3, t.accent, 1),
            s.strokeCircle(r, i, a * 0.6),
            s.fillStyle(0xffe36b, 1),
            s.fillCircle(r - a * 0.3, i - a * 0.2, 2.5),
            s.fillCircle(r + a * 0.3, i - a * 0.2, 2.5))
          : (s.fillPoints([lh(r, i - a * 1.3), lh(r + a, i), lh(r, i + a * 0.8), lh(r - a, i)], !0),
            s.fillStyle(t.accent, 1),
            s.fillCircle(r, i - a * 0.1, a * 0.35));
      (s.lineStyle(2, 0x07060f, 0.9).strokeCircle(r, i, a * 1.05),
        s.fillStyle(0xffffff, 1),
        s.fillCircle(r - a * 0.35, i - a * 0.25, a * 0.22),
        s.fillCircle(r + a * 0.35, i - a * 0.25, a * 0.22),
        s.fillStyle(0x07060f, 1),
        s.fillCircle(r - a * 0.35, i - a * 0.22, a * 0.11),
        s.fillCircle(r + a * 0.35, i - a * 0.22, a * 0.11));
      if (e.hp < e.maxHp) {
        let t = Math.max(18, a * 2.2);
        (s.fillStyle(0, 0.6),
          s.fillRect(r - t / 2, i - a - 10, t, 4),
          s.fillStyle(7077770, 1),
          s.fillRect(r - t / 2, i - a - 10, t * Math.max(0, e.hp / e.maxHp), 4));
      }
    }
    drawCrystal(e) {
      let t = ch(e.x, e.y),
        n = this.gfx,
        r = Math.sin(this.time.now / 180 + e.x) * 2,
        i = t.sy - 6 * t.s + r;
      if (e.kind === `xp`) {
        let e = 6 * t.s;
        (n.fillStyle(8057087, 1),
          n.fillPoints([lh(t.sx, i - e), lh(t.sx + e * 0.7, i), lh(t.sx, i + e), lh(t.sx - e * 0.7, i)], !0));
      } else
        (n.fillStyle(0xf2c46d, 1),
          n.fillCircle(t.sx, i, 5 * t.s),
          n.lineStyle(1.5, 0xfff1c4, 1),
          n.strokeCircle(t.sx, i, 5 * t.s));
    }
    drawProjectile(e) {
      let t = ch(e.x, e.y),
        n = t.sy - 14 * t.s,
        r = this.gfx;
      if (e.hostile)
        (r.fillStyle(0xff6b3d, 0.35),
          r.fillCircle(t.sx, n, (e.radius + 5) * t.s),
          r.fillStyle(0xffd0a0, 1),
          r.fillCircle(t.sx, n, e.radius * t.s));
      else {
        let i = e.ghost ? (e.gcolor ?? 0x7fdcff) : this.weapon().color;
        (r.fillStyle(i, 0.3),
          r.fillCircle(t.sx, n, (e.radius + 6) * t.s),
          r.fillStyle(0xffffff, 1),
          r.fillCircle(t.sx, n, e.radius * t.s));
      }
    }
    drawEffect(e) {
      let t = this.gfx,
        n = Math.max(0, e.life / e.maxLife),
        r = ch(e.x, e.y);
      if (e.kind === `arc`)
        (t.fillStyle(e.color, 0.35 * n),
          t.slice(r.sx, r.sy - 12 * r.s, e.radius, e.angle - e.halfArc, e.angle + e.halfArc, !1),
          t.fillPath(),
          t.lineStyle(4, 0xffffff, 0.8 * n),
          t.beginPath(),
          t.arc(r.sx, r.sy - 12 * r.s, e.radius, e.angle - e.halfArc, e.angle + e.halfArc, !1),
          t.strokePath());
      else if (e.kind === `sweep`)
        (t.fillStyle(e.color, 0.14 * n),
          t.fillCircle(r.sx, r.sy - 12 * r.s, e.radius),
          t.lineStyle(10 * n, e.color, 0.6 * n),
          t.strokeCircle(r.sx, r.sy - 12 * r.s, e.radius),
          t.lineStyle(6, 0xffffff, 0.8 * n),
          t.beginPath(),
          t.arc(r.sx, r.sy - 12 * r.s, e.radius, e.angle, e.angle + 0.9, !1),
          t.strokePath());
      else if (e.kind === `burst`) {
        let i = 1 + (1 - n) * 0.8;
        (t.fillStyle(e.color, 0.6 * n), t.fillCircle(r.sx, r.sy - 6 * r.s, e.radius * i));
      }
    }
    syncDamageTexts(e) {
      let t = new Set();
      for (let n of e) {
        if (n.kind !== `damage`) continue;
        t.add(n);
        let e = this.textViews.get(n);
        if (!e) {
          if (!(e = this.textPool.find((e) => !e.visible))) continue;
          (e.setText(n.text).setColor(uh(n.color)).setVisible(!0), this.textViews.set(n, e));
        }
        let r = 1 - n.life / n.maxLife,
          i = ch(n.x, n.y);
        e.setPosition(i.sx, i.sy - 30 - r * 26).setAlpha(1 - r * 0.9);
      }
      for (let [e, n] of this.textViews) t.has(e) || (n.setVisible(!1), this.textViews.delete(e));
    }
    spawnCorpse(d) {
      let ma = MON_ANIMS[d.typeId];
      if (!ma || !ma.anims.death) return;
      let q = ch(d.x, d.y),
        key = `mon-${d.typeId}-death`,
        big = d.big ? 4 : 2.5,
        norm = MON_REF / ma.size,
        c = this.add
          .sprite(q.sx, q.sy, key, 0)
          .setOrigin(0.5, 0.5)
          .setScale(q.s * big * norm, q.s * big * norm * (d.big ? 1.1 : 1))
          .setDepth(q.sy - 2);
      (this.worldLayer.add(c), c.play(key), c.once(`animationcomplete`, () => c.destroy()));
    }
    finish() {
      if (this.finished) return;
      this.finished = !0;
      let e = this.director.result();
      e && this.sceneData.onEnd(e);
    }
    cleanup() {
      (this.input.off(`pointerdown`, this.onPointerDown, this),
        this.input.off(`pointerup`, this.onPointerUp, this),
        this.scale.off(`resize`, this.onResize, this),
        this.clearOverlay(),
        this.director.dispose(),
        this.textViews.clear(),
        (this.textPool = []));
    }
  },
  eg = 260,
  tg = 12,
  ng = 40,
  rg = 14,
  ig = 240,
  ag = 620,
  og = 0.18,
  sg = 1.2,
  cg = 0.45,
  lg = 520,
  ug = 150,
  dg = 60,
  e_ = { vanguard: 0xe0b060, reaper: 0xb08cff, arcanist: 7327999 },
  t_ = (e, t, n, r) => Math.hypot(e - n, t - r),
  n_ = (e, t, n, r, i, a) => {
    let o = i - n,
      s = a - r,
      c = o * o + s * s || 1,
      l = Math.max(0, Math.min(1, ((e - n) * o + (t - r) * s) / c));
    return t_(e, t, n + o * l, r + s * l);
  },
  r_ = class extends l.default.Scene {
    cfg;
    boss;
    scheduler;
    relic;
    timers = new ed();
    cx = 0;
    cy = 0;
    arenaR = 0;
    bossHp = 0;
    bossX = 0;
    bossY = 0;
    bossStun = 0;
    bossFlash = 0;
    px = 0;
    py = 0;
    pHp = 0;
    pMax = 0;
    pFlash = 0;
    dirX = 0;
    dirY = -1;
    dashLeft = 0;
    dashCd = 0;
    fireTimer = 0;
    cloakMul = 1;
    echoCopies = 1;
    singularityPull = 0;
    telegraph = null;
    shots = [];
    minions = [];
    meteors = [];
    flashes = [];
    arenaGfx;
    bossGfx;
    playerGfx;
    telegraphGfx;
    entityGfx;
    hudGfx;
    phaseText;
    warnText;
    relicText;
    toastText;
    pauseText;
    endText;
    toastLife = 0;
    lastRelicLabel = ``;
    keys;
    cursors;
    finished = !1;
    exitDelay = -1;
    endReason = null;
    paused = !1;
    constructor() {
      super({ key: `BossScene` });
    }
    init(e) {
      this.cfg = e;
    }
    create() {
      let e = ai.get(this.cfg.bossId);
      if (!e) throw Error(`Chefe desconhecido: ${this.cfg.bossId}`);
      ((this.boss = e),
        this.cameras.main.setBackgroundColor(`#07070d`),
        (this.cx = this.scale.width / 2),
        (this.cy = this.scale.height / 2),
        (this.arenaR = Math.min(this.scale.width, this.scale.height) * e.arenaRadius),
        (this.bossHp = e.maxHp),
        (this.bossX = this.cx),
        (this.bossY = this.cy - this.arenaR * 0.45),
        (this.pMax = this.cfg.playerMaxHp),
        (this.pHp = this.pMax),
        (this.px = this.cx),
        (this.py = this.cy + this.arenaR * 0.45),
        (this.scheduler = new uu(e.phases, e.patterns)));
      let t = this.cfg.relicId ? (ri.get(this.cfg.relicId) ?? null) : null;
      ((this.relic = new du(t)),
        (this.arenaGfx = this.add.graphics()),
        this.drawArena(),
        (this.telegraphGfx = this.add.graphics()),
        (this.entityGfx = this.add.graphics()),
        (this.bossGfx = this.add.graphics()),
        (this.playerGfx = this.add.graphics()),
        (this.playerSpr = this.add.sprite(0, 0, `hero-idle-down`, 0).setOrigin(0.5, 0.5).setScale(0.5).setDepth(5)),
        (this.hudGfx = this.add.graphics()),
        this.buildHud());
      let n = this.input.keyboard;
      if (!n) throw Error(`Teclado indisponível para a luta de chefe`);
      ((this.keys = n.addKeys(`W,A,S,D,SPACE,Q,ESC`)),
        (this.cursors = n.createCursorKeys()),
        this.events.once(l.default.Scenes.Events.SHUTDOWN, () => this.cleanup()));
    }
    update(e, t) {
      if (this.finished) {
        this.exitDelay >= 0 &&
          ((this.exitDelay -= t / 1e3),
          this.exitDelay < 0 && ((this.exitDelay = -1), this.cfg.onFinish(this.endReason)));
        return;
      }
      if ((l.default.Input.Keyboard.JustDown(this.keys.ESC) && this.togglePause(), this.paused)) return;
      let n = Math.min(t / 1e3, 0.05);
      (this.relic.update(n),
        this.timers.update(n),
        (this.bossStun = Math.max(0, this.bossStun - n)),
        (this.bossFlash = Math.max(0, this.bossFlash - n)),
        (this.pFlash = Math.max(0, this.pFlash - n)),
        l.default.Input.Keyboard.JustDown(this.keys.Q) && this.useRelic(),
        this.updatePlayer(n));
      let r = this.timers.isActive(`time-stop`),
        i = r || this.bossStun > 0 ? 0 : n;
      (this.updateBoss(i),
        this.updatePattern(i),
        this.updateShots(r ? 0 : n, n),
        this.updateMinions(r ? 0 : n),
        this.updateMeteors(n),
        this.updatePlayerFire(n),
        this.updateFlashes(n),
        this.toastLife > 0 &&
          ((this.toastLife -= n), this.toastText.setAlpha(Math.max(0, Math.min(1, this.toastLife)))),
        this.drawBoss(),
        this.drawPlayer(),
        this.drawTelegraph(),
        this.drawEntities(),
        this.drawHud());
    }
    drawArena() {
      let e = this.arenaGfx;
      (e.clear(), e.fillStyle(1184543, 1).fillCircle(this.cx, this.cy, this.arenaR));
      for (let t = 1; t <= 4; t++)
        e.fillStyle(this.boss.palette.glow, 0.035 * t).fillCircle(
          this.cx,
          this.cy,
          this.arenaR * (1 - t * 0.18),
        );
      e.lineStyle(3, this.boss.palette.accent, 0.7).strokeCircle(this.cx, this.cy, this.arenaR);
    }
    buildHud() {
      let e = { fontFamily: `Cinzel, Georgia, serif`, fontSize: `16px`, color: `#f3e7d3` };
      (this.add
        .text(this.cx, 16, `${this.boss.name} — ${this.boss.title}`, { ...e, fontSize: `20px` })
        .setOrigin(0.5, 0),
        (this.phaseText = this.add.text(16, 48, ``, e)),
        (this.warnText = this.add
          .text(this.cx, this.cy, ``, { ...e, fontSize: `22px`, color: `#ffd27a` })
          .setOrigin(0.5)
          .setDepth(50)),
        (this.relicText = this.add.text(16, this.scale.height - 36, ``, e)),
        (this.toastText = this.add
          .text(this.cx, this.scale.height - 80, ``, e)
          .setOrigin(0.5)
          .setAlpha(0)),
        (this.pauseText = this.add
          .text(this.cx, this.cy, `PAUSADO`, { ...e, fontSize: `24px` })
          .setOrigin(0.5)
          .setVisible(!1)
          .setDepth(60)),
        (this.endText = this.add
          .text(this.cx, this.cy, ``, { ...e, fontSize: `40px` })
          .setOrigin(0.5)
          .setVisible(!1)
          .setDepth(60)),
        this.add
          .text(
            this.scale.width - 16,
            this.scale.height - 36,
            ``,
            { ...e, fontSize: `13px`, color: `#8a8fa8` },
          )
          .setOrigin(1, 0));
    }
    updatePlayer(e) {
      let t = 0,
        n = 0,
        r = this.keys,
        i = this.cursors;
      ((r.A.isDown || i.left.isDown) && --t,
        (r.D.isDown || i.right.isDown) && (t += 1),
        (r.W.isDown || i.up.isDown) && --n,
        (r.S.isDown || i.down.isDown) && (n += 1));
      let a = this.input.activePointer;
      if (t === 0 && n === 0 && a.isDown) {
        let e = t_(a.x, a.y, this.px, this.py);
        e > 8 && ((t = (a.x - this.px) / e), (n = (a.y - this.py) / e));
      }
      let o = Math.hypot(t, n);
      (o > 0 && ((t /= o), (n /= o), (this.dirX = t), (this.dirY = n)),
        l.default.Input.Keyboard.JustDown(r.SPACE) &&
          this.dashCd <= 0 &&
          this.dashLeft <= 0 &&
          ((this.dashLeft = og), (this.dashCd = sg)),
        (this.dashLeft = Math.max(0, this.dashLeft - e)),
        (this.dashCd = Math.max(0, this.dashCd - e)));
      let s = this.dashLeft > 0,
        c = s ? ag : ig,
        u = o > 0 || s;
      ((this.px += (o > 0 ? t : this.dirX) * c * e * +!!u),
        (this.py += (o > 0 ? n : this.dirY) * c * e * +!!u));
      let d = t_(this.px, this.py, this.cx, this.cy),
        f = this.arenaR - rg;
      d > f &&
        ((this.px = this.cx + ((this.px - this.cx) / d) * f),
        (this.py = this.cy + ((this.py - this.cy) / d) * f));
    }
    canBeHit() {
      return !this.timers.isActive(`cloak`) && this.dashLeft <= 0;
    }
    damagePlayer(e) {
      if (
        this.finished ||
        e <= 0 ||
        !this.canBeHit() ||
        ((this.pHp = Math.max(0, this.pHp - e)), (this.pFlash = 0.15), this.pHp > 0)
      )
        return;
      let t = this.relic.consumeRebirth();
      t === null
        ? this.finish(`boss-death`)
        : ((this.pHp = Math.max(1, Math.round(this.pMax * t))),
          this.toast(`Fênix de Brasa Antiga: você renasceu!`),
          this.spawnFlash((e, t) => {
            e.lineStyle(6, 0xff6a2a, 1 - t).strokeCircle(this.px, this.py, 30 + t * 160);
          }, 0.6));
    }
    useRelic() {
      let e = this.relic.tryActivate();
      e.ok
        ? this.applyRelic(e.effect)
        : e.reason === `cooldown` &&
          this.toast(`Relíquia recarregando: ${this.relic.cooldownRemaining.toFixed(1)}s`);
    }
    applyRelic(e) {
      let t = this.relic.def?.name ?? `Relíquia`;
      switch ((this.toast(t), e.kind)) {
        case `time-stop`:
          (this.timers.start(`time-stop`, e.seconds),
            this.spawnFlash((e, t) => {
              e.fillStyle(0xd9a441, 0.25 * (1 - t)).fillRect(0, 0, this.scale.width, this.scale.height);
            }, 0.6));
          break;
        case `chain-lightning`:
          (this.damageBoss(e.damage * e.jumps), this.spawnLightning());
          break;
        case `phase-cloak`:
          (this.timers.start(`cloak`, e.seconds), (this.cloakMul = e.playerDamageMul));
          break;
        case `stellar-collapse`:
          ((this.shots = this.shots.filter((t) => !t.hostile || t_(t.x, t.y, this.px, this.py) > e.radius)),
            t_(this.bossX, this.bossY, this.px, this.py) <= e.radius &&
              (this.damageBoss(e.damage), this.knockBoss(e.knockback)),
            this.spawnFlash((t, n) => {
              t.lineStyle(8, 0xffe08a, 1 - n).strokeCircle(this.px, this.py, e.radius * n);
            }, 0.5));
          break;
        case `mirror-echo`:
          (this.timers.start(`echo`, e.seconds), (this.echoCopies = e.copies));
          break;
        case `inverted-gravity`:
          t_(this.bossX, this.bossY, this.px, this.py) <= e.radius &&
            ((this.bossStun = e.stunSeconds),
            (this.bossY = Math.max(this.cy - this.arenaR + this.boss.bossRadius, this.bossY - 90)),
            (this.bossFlash = e.stunSeconds));
          break;
        case `meteor-rain`:
          for (let t = 0; t < e.count && this.meteors.length < ng; t++) {
            let n = Math.random() * Math.PI * 2,
              r = Math.sqrt(Math.random()) * this.arenaR * 0.85;
            this.meteors.push({
              x: this.cx + Math.cos(n) * r,
              y: this.cy + Math.sin(n) * r,
              remaining: 0.9 + t * 0.07,
              damage: e.damage,
            });
          }
          break;
        case `singularity`:
          (this.timers.start(`singularity`, e.seconds), (this.singularityPull = e.pullSpeed));
          break;
        case `reverse-cycle`:
          ((this.pHp = Math.min(this.pMax, this.pHp + this.pMax * e.healFraction)),
            (this.shots = this.shots.filter((e) => !e.hostile)),
            (this.minions = []),
            (this.telegraph = null),
            this.warnText.setText(``));
      }
    }
    toast(e) {
      (this.toastText.setText(e).setAlpha(1), (this.toastLife = 1.6));
    }
    updateBoss(e) {
      if (e <= 0) return;
      let t = this.px - this.bossX,
        n = this.py - this.bossY,
        r = Math.hypot(t, n);
      if (r > ug) {
        let i = dg * this.scheduler.speedMul * e;
        ((this.bossX += (t / r) * Math.min(i, r - ug)), (this.bossY += (n / r) * Math.min(i, r - ug)));
      }
      let i = t_(this.bossX, this.bossY, this.cx, this.cy),
        a = this.arenaR - this.boss.bossRadius;
      i > a &&
        ((this.bossX = this.cx + ((this.bossX - this.cx) / i) * a),
        (this.bossY = this.cy + ((this.bossY - this.cy) / i) * a));
    }
    knockBoss(e) {
      let t = t_(this.bossX, this.bossY, this.px, this.py) || 1;
      ((this.bossX += ((this.bossX - this.px) / t) * e * 0.25),
        (this.bossY += ((this.bossY - this.py) / t) * e * 0.25));
    }
    damageBoss(e) {
      this.finished ||
        e <= 0 ||
        ((this.bossHp = Math.max(0, this.bossHp - e)),
        (this.bossFlash = 0.08),
        this.bossHp <= 0 && this.finish(`boss-victory`));
    }
    updatePattern(e) {
      let t = this.scheduler.update(e, this.bossHp / this.boss.maxHp);
      for (let e of t)
        e.type === `phase`
          ? (this.phaseText.setText(`Fase ${e.phaseIndex + 1}/${this.boss.phases.length}`),
            this.toast(`${this.boss.name} muda de fase!`),
            (this.bossFlash = 0.3))
          : e.type === `telegraph`
            ? this.startTelegraph(e.kind)
            : this.resolveTelegraph();
      this.telegraph && (this.telegraph.elapsed += e);
    }
    startTelegraph(e) {
      let t = this.boss.patterns[e],
        n = Math.atan2(this.py - this.bossY, this.px - this.bossX),
        r = t_(this.bossX, this.bossY, this.px, this.py) + 120;
      ((this.telegraph = {
        kind: e,
        duration: t.telegraph,
        elapsed: 0,
        x: e === `zone` ? this.px : this.bossX,
        y: e === `zone` ? this.py : this.bossY,
        ax: this.bossX + Math.cos(n) * r,
        ay: this.bossY + Math.sin(n) * r,
        radius: t.radius,
      }),
        this.warnText.setText(t.label));
    }
    resolveTelegraph() {
      let e = this.telegraph;
      if (((this.telegraph = null), this.warnText.setText(``), !e)) return;
      let t = this.boss.patterns[e.kind];
      switch (e.kind) {
        case `radial`: {
          let e = Math.random() * Math.PI * 2;
          for (let n = 0; n < t.count; n++) {
            let r = e + (n / t.count) * Math.PI * 2;
            this.spawnShot(
              this.bossX,
              this.bossY,
              Math.cos(r) * t.speed,
              Math.sin(r) * t.speed,
              t.damage,
              !0,
            );
          }
          break;
        }
        case `zone`:
          (t_(this.px, this.py, e.x, e.y) <= e.radius && this.damagePlayer(t.damage),
            this.spawnFlash((t, n) => {
              t.fillStyle(this.boss.palette.accent, 0.35 * (1 - n)).fillCircle(e.x, e.y, e.radius);
            }, 0.35));
          break;
        case `charge`:
          (n_(this.px, this.py, e.x, e.y, e.ax, e.ay) <= t.radius + rg && this.damagePlayer(t.damage),
            this.spawnFlash((n, r) => {
              n.lineStyle(t.radius * 2 * (1 - r * 0.5), this.boss.palette.glow, 0.8 * (1 - r)).lineBetween(
                e.x,
                e.y,
                e.ax,
                e.ay,
              );
            }, 0.3));
          break;
        case `summon`:
          for (let e = 0; e < t.count && this.minions.length < tg; e++)
            this.minions.push({ x: this.bossX, y: this.bossY, life: 14 });
      }
    }
    spawnShot(e, t, n, r, i, a) {
      let o = a ? eg : eg * 2;
      this.shots.length >= o || this.shots.push({ x: e, y: t, vx: n, vy: r, life: 4, damage: i, hostile: a });
    }
    updateShots(e, t) {
      let n = this.timers.isActive(`singularity`),
        r = [];
      for (let i of this.shots)
        if (i.hostile) {
          if (e > 0) {
            if (n) {
              let t = t_(i.x, i.y, this.px, this.py) || 1;
              ((i.x += ((this.px - i.x) / t) * this.singularityPull * e),
                (i.y += ((this.py - i.y) / t) * this.singularityPull * e));
            } else ((i.x += i.vx * e), (i.y += i.vy * e));
          }
          ((i.life -= e),
            t_(i.x, i.y, this.px, this.py) <= 18
              ? n || this.damagePlayer(i.damage)
              : i.life > 0 &&
                i.x > this.cx - this.arenaR * 1.5 &&
                i.x < this.cx + this.arenaR * 1.5 &&
                i.y > this.cy - this.arenaR * 1.5 &&
                i.y < this.cy + this.arenaR * 1.5 &&
                r.push(i));
        } else {
          if (
            ((i.x += i.vx * t),
            (i.y += i.vy * t),
            (i.life -= t),
            i.life > 0 && t_(i.x, i.y, this.bossX, this.bossY) <= this.boss.bossRadius)
          ) {
            this.damageBoss(i.damage * (this.timers.isActive(`cloak`) ? this.cloakMul : 1));
            continue;
          }
          i.life > 0 && r.push(i);
        }
      this.shots = r;
    }
    updateMinions(e) {
      if (e <= 0 || this.minions.length === 0) return;
      let t = this.timers.isActive(`singularity`),
        n = this.boss.patterns.summon,
        r = [];
      for (let i of this.minions) {
        let a = t_(i.x, i.y, this.px, this.py) || 1,
          o = t ? this.singularityPull : n.speed;
        ((i.x += ((this.px - i.x) / a) * o * e),
          (i.y += ((this.py - i.y) / a) * o * e),
          (i.life -= e),
          t_(i.x, i.y, this.px, this.py) < 22 ? t || this.damagePlayer(n.damage) : i.life > 0 && r.push(i));
      }
      this.minions = r;
    }
    updateMeteors(e) {
      if (this.meteors.length === 0) return;
      let t = [];
      for (let n of this.meteors)
        ((n.remaining -= e),
          n.remaining > 0
            ? t.push(n)
            : (t_(n.x, n.y, this.bossX, this.bossY) <= 70 + this.boss.bossRadius * 0.5 &&
                this.damageBoss(n.damage),
              this.spawnFlash((e, t) => {
                e.lineStyle(4, 0xd08c4a, 1 - t).strokeCircle(n.x, n.y, 70 * (0.5 + t));
              }, 0.35)));
      this.meteors = t;
    }
    updatePlayerFire(e) {
      if (((this.fireTimer -= e), this.fireTimer > 0)) return;
      this.fireTimer = cg;
      let t = this.timers.isActive(`cloak`),
        n = this.cfg.playerDamage * (t ? this.cloakMul : 1),
        r = Math.atan2(this.bossY - this.py, this.bossX - this.px),
        i = this.timers.isActive(`echo`) ? this.echoCopies : 1;
      for (let e = 0; e < i; e++) {
        let t = r + (e - (i - 1) / 2) * 0.18;
        this.spawnShot(this.px, this.py, Math.cos(t) * lg, Math.sin(t) * lg, n, !1);
      }
    }
    spawnLightning() {
      let e = [];
      for (let t = 0; t <= 6; t++) {
        let n = t / 6,
          r = t === 0 || t === 6 ? 0 : (Math.random() - 0.5) * 40;
        e.push({ x: this.px + (this.bossX - this.px) * n + r, y: this.py + (this.bossY - this.py) * n + r });
      }
      this.spawnFlash((t, n) => {
        (t.lineStyle(4, this.relic.def?.color ?? 9425919, 1 - n), t.beginPath(), t.moveTo(e[0].x, e[0].y));
        for (let n of e.slice(1)) t.lineTo(n.x, n.y);
        t.strokePath();
      }, 0.3);
    }
    spawnFlash(e, t) {
      let n = this.add.graphics().setDepth(20);
      this.flashes.push({ gfx: n, life: t, maxLife: t, draw: e });
    }
    updateFlashes(e) {
      let t = [];
      for (let n of this.flashes)
        ((n.life -= e),
          n.life <= 0 ? n.gfx.destroy() : (n.gfx.clear(), n.draw(n.gfx, 1 - n.life / n.maxLife), t.push(n)));
      this.flashes = t;
    }
    drawBoss() {
      let e = this.bossGfx,
        t = this.boss,
        n = Math.max(0, this.scheduler.currentPhaseIndex),
        r = this.bossFlash > 0 ? 0xffffff : t.palette.body;
      (e.clear(),
        e
          .fillStyle(0, 0.35)
          .fillEllipse(this.bossX, this.bossY + t.bossRadius * 0.9, t.bossRadius * 2, t.bossRadius * 0.7),
        e.fillStyle(r, 1).fillCircle(this.bossX, this.bossY, t.bossRadius),
        e.lineStyle(4, t.palette.accent, 1).strokeCircle(this.bossX, this.bossY, t.bossRadius),
        e
          .lineStyle(
            2,
            t.palette.glow,
            0.5 + 0.3 * Math.sin(this.scheduler.currentPhaseIndex + performance.now() / 300),
          )
          .strokeCircle(this.bossX, this.bossY, t.bossRadius + 8));
      let i = n + 3;
      e.fillStyle(t.palette.accent, 1);
      for (let n = 0; n < i; n++) {
        let r = -Math.PI / 2 + (n - (i - 1) / 2) * 0.42,
          a = this.bossX + Math.cos(r) * (t.bossRadius + 26),
          o = this.bossY + Math.sin(r) * (t.bossRadius + 26),
          s = this.bossX + Math.cos(r) * t.bossRadius,
          c = this.bossY + Math.sin(r) * t.bossRadius;
        e.fillTriangle(s - 6, c, s + 6, c, a, o);
      }
      e.fillStyle(t.palette.glow, 1)
        .fillCircle(this.bossX - t.bossRadius * 0.35, this.bossY - 6, 5)
        .fillCircle(this.bossX + t.bossRadius * 0.35, this.bossY - 6, 5);
    }
    drawPlayer() {
      let e = this.playerGfx,
        t = e_[this.cfg.classId],
        n = this.timers.isActive(`cloak`),
        sp = this.playerSpr,
        dx = this.px - (this.heroLastPx ?? this.px),
        dy = this.py - (this.heroLastPy ?? this.py),
        moving = Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01;
      (this.heroLastPx = this.px),
        (this.heroLastPy = this.py),
        0,
        e.clear(),
        e.fillStyle(0, 0.4).fillEllipse(this.px, this.py + rg, 28, rg * 0.8),
        this.timers.isActive(`echo`) && e.lineStyle(2, t, 0.6).strokeCircle(this.px, this.py, 24);
      if (sp) {
        heroUpdate(sp, dx, dy, moving, undefined, this.time.now);
        sp.setPosition(this.px, this.py)
          .setAlpha(n ? 0.3 : 1)
          .setTint(this.pFlash > 0 ? 0xff5555 : 0xffffff);
      }
    }
    drawTelegraph() {
      let e = this.telegraphGfx;
      e.clear();
      let t = this.telegraph;
      if (!t) return;
      let n = Math.min(1, t.elapsed / t.duration),
        r = 0.25 + 0.35 * Math.abs(Math.sin(t.elapsed * 12)),
        i = this.boss.palette.accent;
      switch (t.kind) {
        case `radial`:
          e.lineStyle(3, i, r).strokeCircle(this.bossX, this.bossY, this.boss.bossRadius + 20 + n * 200);
          break;
        case `zone`:
          (e.fillStyle(i, r * 0.4).fillCircle(t.x, t.y, t.radius),
            e.lineStyle(2, i, r).strokeCircle(t.x, t.y, t.radius * n));
          break;
        case `charge`:
          (e.lineStyle(this.boss.patterns.charge.radius * 2, i, r * 0.4).lineBetween(t.x, t.y, t.ax, t.ay),
            e.lineStyle(2, i, r).lineBetween(t.x, t.y, t.ax, t.ay));
          break;
        case `summon`:
          e.lineStyle(3, i, r).strokeCircle(this.bossX, this.bossY, this.boss.bossRadius + 40 * n);
      }
    }
    drawEntities() {
      let e = this.entityGfx;
      e.clear();
      for (let t of this.shots)
        t.hostile
          ? e.fillStyle(this.boss.palette.glow, 1).fillCircle(t.x, t.y, 6)
          : e.fillStyle(e_[this.cfg.classId], 1).fillCircle(t.x, t.y, 4);
      for (let t of this.minions)
        (e.fillStyle(this.boss.palette.body, 1).fillCircle(t.x, t.y, 10),
          e.lineStyle(2, this.boss.palette.accent, 1).strokeCircle(t.x, t.y, 10));
      for (let t of this.meteors)
        (e.lineStyle(2, 0xd08c4a, 0.6).strokeCircle(t.x, t.y, 36),
          e.fillStyle(0xffb36b, 0.5).fillCircle(t.x, t.y, 10 + (1 - Math.min(1, t.remaining)) * 16));
    }
    drawHud() {
      let e = this.hudGfx;
      e.clear();
      let t = Math.min(520, this.scale.width * 0.6),
        n = this.cx - t / 2;
      (e.fillStyle(0, 0.6).fillRect(n - 2, 44, t + 4, 14),
        e.fillStyle(this.boss.palette.accent, 1).fillRect(n, 46, t * (this.bossHp / this.boss.maxHp), 10),
        e.fillStyle(0, 0.6).fillRect(16, this.scale.height - 66, 224, 14),
        e.fillStyle(8377983, 1).fillRect(18, this.scale.height - 64, 220 * (this.pHp / this.pMax), 10));
      let r = this.relic.def
        ? this.relic.isPassive
          ? `${this.relic.def.name}: passiva`
          : this.relic.cooldownRemaining > 0
            ? `${this.relic.def.name}: ${this.relic.cooldownRemaining.toFixed(1)}s`
            : `${this.relic.def.name}: PRONTA (Q)`
        : `Sem relíquia`;
      r !== this.lastRelicLabel && (this.relicText.setText(r), (this.lastRelicLabel = r));
    }
    togglePause() {
      ((this.paused = !this.paused), this.pauseText.setVisible(this.paused));
    }
    finish(e) {
      this.finished ||
        ((this.finished = !0),
        (this.telegraph = null),
        this.warnText.setText(``),
        this.endText.setText(e === `boss-victory` ? `VITÓRIA` : `DERROTA`).setVisible(!0),
        (this.endReason = e),
        (this.exitDelay = 0.9));
    }
    cleanup() {
      for (let e of this.flashes) e.gfx.destroy();
      ((this.flashes = []),
        (this.shots = []),
        (this.minions = []),
        (this.meteors = []),
        this.timers.clear(),
        this.time.removeAllEvents());
    }
  };
function i_(e) {
  return {
    type: l.default.AUTO,
    parent: C.parentId,
    backgroundColor: C.backgroundColor,
    resolution: Math.min(2, Math.max(1, window.devicePixelRatio || 1)),
    width: window.innerWidth,
    height: window.innerHeight,
    scale: { mode: l.default.Scale.RESIZE },
    render: { antialias: !0, pixelArt: !1, roundPixels: !1 },
    input: { keyboard: !0, mouse: !0, touch: { capture: !0 } },
    scene: [uf, np, dh, r_],
    callbacks: {
      preBoot: (t) => {
        t.registry.set(cf, e);
      },
    },
  };
}
new (class {
  bus = new u();
  save;
  store;
  modules = new f();
  world = new V();
  session;
  game = null;
  ui = null;
  unsubscribePersist = null;
  constructor(e = g()) {
    ((this.save = new _(e)),
      (this.store = new d(this.save.load())),
      (this.session = new sf({ store: this.store, bus: this.bus })));
  }
  start() {
    if (this.game) return;
    (this.modules.register(this.world),
      this.modules.initAll({ bus: this.bus, store: this.store, save: this.save }),
      (this.unsubscribePersist = this.store.subscribe((e) => {
        let t = this.save.save(e);
        t.ok || this.bus.emit(`ui:notification`, { message: t.message, kind: `warning` });
      })),
      this.save.lastWarning &&
        this.bus.emit(`ui:notification`, { message: this.save.lastWarning, kind: `warning` }));
    let e = document.getElementById(C.parentId) ?? document.body;
    ((this.ui = new da(this.session.uiServices(), e)),
      this.session.attachUI(this.ui),
      this.session.attachNavigator(this.navigator()),
      this.session.recoverInterruptedRun());
    let t = {
      bus: this.bus,
      store: this.store,
      save: this.save,
      world: this.world,
      session: this.session,
      ui: this.ui,
    };
    this.store.getProfile().gender ? this.bootGame(t) : this.showIntro(t);
  }
  bootGame(t) {
    ((this.game = new l.default.Game(i_(t))), (window.__game = this.game), this.exposeDebugHook());
  }
  showIntro(t) {
    this.ui.showIntro((e) => {
      (this.session.chooseStart(e.classId),
        this.store.update((t) => ({ ...t, gender: e.gender })),
        this.bootGame(t));
    });
  }
  exposeDebugHook() {
    new URLSearchParams(window.location.search).get(`debug`) === `1` &&
      (window.__survivors = {
        session: this.session,
        store: this.store,
        bus: this.bus,
        game: () => this.game,
      });
  }
  destroy() {
    (this.unsubscribePersist?.(),
      (this.unsubscribePersist = null),
      this.ui?.destroy(),
      (this.ui = null),
      this.session.dispose(),
      this.game?.destroy(!0),
      (this.game = null),
      this.modules.destroyAll(),
      this.bus.clear());
  }
  switchTo(e, t) {
    let n = this.game;
    if (n) {
      for (let t of n.scene.getScenes(!0)) t.scene.key !== e && n.scene.stop(t.scene.key);
      n.scene.start(e, t);
    }
  }
  navigator() {
    return {
      toCity: () => this.switchTo(`CityScene`),
      toExpedition: (e) => {
        let t = {
          bus: e.bus,
          classId: e.classId,
          maxHp: e.maxHp,
          bonuses: e.bonuses,
          startWave: e.startWave,
          souls: e.souls,
          onEnd: e.onEnd,
        };
        this.switchTo(`expedition`, t);
      },
      toBoss: (e) => {
        let t = {
          bossId: e.bossId,
          classId: e.classId,
          playerMaxHp: e.playerMaxHp,
          playerDamage: e.playerDamage,
          relicId: e.relicId,
          onFinish: e.onFinish,
        };
        this.switchTo(`BossScene`, t);
      },
    };
  }
})().start();

/* ---------- Identidade visual: ícone, título e tela inicial ---------- */
(function brandAndTitle() {
  document.title = `Survivors Hell`;
  const setMeta = (name, content, prop) => {
    let m = document.querySelector(`meta[${prop || 'name'}="${name}"]`);
    if (!m) {
      m = document.createElement(`meta`);
      m.setAttribute(prop || `name`, name);
      document.head.appendChild(m);
    }
    m.setAttribute(`content`, content);
  };
  const icon = document.createElement(`link`);
  icon.rel = `icon`;
  icon.type = `image/png`;
  icon.href = `assets/ui/icon-512.png`;
  document.head.appendChild(icon);
  const apple = document.createElement(`link`);
  apple.rel = `apple-touch-icon`;
  apple.href = `assets/ui/icon-512.png`;
  document.head.appendChild(apple);
  setMeta(`og:image`, `assets/ui/logo.png`, `property`);
  setMeta(`og:title`, `Survivors Hell`, `property`);
  setMeta(`description`, `Sobreviva ao inferno: classes, skill tree e chefes.`);

  const style = document.createElement(`style`);
  style.textContent = `
    #title-screen{position:fixed;inset:0;z-index:10000;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:22px;padding-bottom:9vh;
      background:#050405 center/cover no-repeat;font-family:'Courier New',monospace;transition:opacity .45s ease}
    #title-screen::before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 35%,rgba(0,0,0,.85) 100%);pointer-events:none}
    #title-screen .start{position:relative;cursor:pointer;margin:0;padding:18px 44px;border:0;outline:0;
      font:700 22px 'Courier New',monospace;letter-spacing:4px;color:#fff4d6;text-shadow:3px 3px 0 #000;
      background:#9e1717;clip-path:polygon(10px 0,calc(100% - 10px) 0,calc(100% - 10px) 4px,100% 4px,100% calc(100% - 4px),calc(100% - 10px) calc(100% - 4px),calc(100% - 10px) 100%,10px 100%,10px calc(100% - 4px),0 calc(100% - 4px),0 4px,10px 4px);
      }
    #title-screen .frame{position:relative;padding:4px;background:#000;
      clip-path:polygon(14px 0,calc(100% - 14px) 0,calc(100% - 14px) 4px,100% 4px,100% calc(100% - 4px),calc(100% - 14px) calc(100% - 4px),calc(100% - 14px) 100%,14px 100%,14px calc(100% - 4px),0 calc(100% - 4px),0 4px,14px 4px);
      animation:st-bob 1.2s steps(2,end) infinite}
    #title-screen .start:hover{background:#c12020}
    #title-screen .start:active{background:#6e0f0f;transform:translateY(4px)}
    #title-screen .start:focus-visible{background:#c12020}
    @keyframes st-bob{0%{transform:translateY(0)}50%{transform:translateY(-3px)}100%{transform:translateY(0)}}
    #title-screen .hint{position:relative;color:#f0d9c2;font-size:13px;letter-spacing:2px;text-shadow:2px 2px 0 #000}
    #title-screen.out{opacity:0;pointer-events:none}`;
  document.head.appendChild(style);

  const screen = document.createElement(`div`);
  screen.id = `title-screen`;
  screen.style.backgroundImage = `url(assets/ui/title-bg.png)`;
  screen.innerHTML = `
    <div class="frame"><button class="start" type="button">START GAME!</button></div>
    <div class="hint">ENTER / CLIQUE PARA INICIAR</div>`;
  document.body.appendChild(screen);
  const start = () => {
    if (screen.classList.contains(`out`)) return;
    screen.classList.add(`out`);
    setTimeout(() => screen.remove(), 500);
    window.removeEventListener(`keydown`, onKey);
  };
  const onKey = (e) => {
    if (e.key === `Enter` || e.key === ` `) start();
  };
  screen.querySelector(`.start`).addEventListener(`click`, start);
  window.addEventListener(`keydown`, onKey);
})();
