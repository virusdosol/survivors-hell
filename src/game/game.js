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
  book: { name: `Livro`, w: { int: 1.7 } },
  ring: { name: `Anel`, w: { agi: 1.8 } },
  amulet: { name: `Amuleto`, w: { vit: 1.9 } },
  talisman: { name: `Talismã`, w: { str: 1.6 } },
  bracelet: { name: `Bracelete`, w: { str: 0.5, agi: 0.5, int: 0.5, vit: 0.5 } },
};
// Curva única de poder: todo item do mesmo nível (0 a ~10) tem força parecida, venha da loja, da horda ou de chefe.
// Os atributos crescem 25% por nível e o preço 80%: melhorar sempre compensa, mas fica cada vez mais caro.
const ITEM_POW = (nivel) => 1.25 ** nivel;
const ITEM_COST = (nivel) => 1.8 ** nivel;
const ITEM_PRICE = { weapon: 180, armor: 145, helmet: 100, relic: 155, accessory: 90 };
const ITEM_W = {
  helmet: { elmo: { vit: 2.6, str: 1 }, capacete: { vit: 2.6, agi: 1.1 }, coroa: { vit: 2.4, int: 1.2 }, base: { vit: 3 } },
  armor: { armadura: { vit: 5.6 }, peitoral: { vit: 4, agi: 1.6 }, couraca: { vit: 4, str: 1.4 }, base: { vit: 5 } },
  relic: { relicario: { str: 2.4, vit: 2 }, orbe: { int: 2.8, vit: 1.8 }, amuleto: { agi: 2.8, vit: 1.8 }, base: { str: 1.5, agi: 1.5, int: 1.5, vit: 1.5 } },
  weapon: { vanguard: { str: 6 }, reaper: { str: 3.6, agi: 3 }, arcanist: { int: 6.6 } },
};
const DROP_LEVEL = [0, 2, 4, 6, 8]; // drop de tier 1 a 5 equivale a estes níveis da loja
const ACC_LEVEL = [0, 2, 4, 6, 8, 9];
const bossLevel = (n) => 4 + 0.7 * (n - 1);
function itemStats(w, nivel) {
  return Object.fromEntries(Object.entries(w).map(([k, v]) => [k, Math.max(1, Math.round(v * ITEM_POW(nivel)))]));
}
function itemPrice(slot, nivel) {
  let p = ITEM_PRICE[slot] * ITEM_COST(nivel),
    r = p < 200 ? 5 : p < 2000 ? 10 : 50;
  return Math.round(p / r) * r;
}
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
      description: `Linha de frente. Golpes fortes em arco, muita vida e defesa.`,
      accentColor: `#c8843a`,
      weaponType: `sword`,
      baseWeaponItemId: `weapon_vanguard_iron_sword`,
      baseAttributes: { strength: 6, agility: 3, intellect: 1, vitality: 7 },
      activeAbility: {
        id: `vanguard_charge`,
        name: `Investida`,
        description: `Avança sem poder ser ferido, atordoa quem estiver no caminho e recebe 35% menos dano por 3 s.`,
        cooldownSeconds: 7,
        durationSeconds: 0,
        stunSeconds: 1.2,
        guardSeconds: 3,
        damageMultiplier: 3.2,
        effect: `dash-impact`,
      },
      passive: { name: `Couraça`, description: `+8% de vida máxima e +8 de defesa.`, modifiers: { maxHpPct: 8, defensePct: 8 } },
    },
    reaper: {
      id: `reaper`,
      name: `Ceifador`,
      description: `Foice que acerta tudo ao redor e almas que lutam ao seu lado.`,
      accentColor: `#7b4fb8`,
      weaponType: `scythe`,
      baseWeaponItemId: `weapon_reaper_iron_scythe`,
      baseAttributes: { strength: 4, agility: 5, intellect: 2, vitality: 4 },
      activeAbility: {
        id: `reaper_spectral_whirl`,
        name: `Redemoinho Espectral`,
        description: `Gira a foice por 3 s, ferindo tudo ao redor, e recolhe as almas do chão. Os fantasmas mais próximos giram junto.`,
        cooldownSeconds: 9,
        durationSeconds: 3,
        damageMultiplier: 0.9,
        effect: `spectral-whirl`,
        soulHarvest: true,
      },
      passive: {
        name: `Sede Espectral`,
        description: `+3% do dano causado vira vida e +12 de defesa.`,
        modifiers: { lifestealPct: 3, defensePct: 12 },
      },
    },
    arcanist: {
      id: `arcanist`,
      name: `Arcanista`,
      description: `Projéteis de longo alcance que queimam, congelam e eletrocutam. Pouca vida.`,
      accentColor: `#4aa3df`,
      weaponType: `staff`,
      baseWeaponItemId: `weapon_arcanist_oak_staff`,
      baseAttributes: { strength: 1, agility: 3, intellect: 7, vitality: 3 },
      activeAbility: {
        id: `arcanist_arcane_blast`,
        name: `Explosão Arcana`,
        description: `Explode onde há mais inimigos e congela os monstros próximos por 2 s. Chefes só ficam lentos.`,
        cooldownSeconds: 9,
        durationSeconds: 0,
        freezeSeconds: 2,
        freezeRadius: 320,
        damageMultiplier: 4.5,
        effect: `arcane-explosion`,
      },
      passive: {
        name: `Afinidade Elemental`,
        description: `+12% de chance de efeito elemental.`,
        modifiers: { effectChancePct: 12 },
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
      description: `+5% de chance de um corte espectral extra (60% do dano) por rank`,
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
      description: `+6% de chance de queimar, congelar ou eletrocutar por rank`,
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
    { itemId: `helmet_leather`, name: `Elmo de Couro`, category: `helmet`, rarity: `common`, price: 30 },
    { itemId: `helmet_iron`, name: `Elmo de Ferro`, category: `helmet`, rarity: `uncommon`, price: 90 },
    { itemId: `armor_leather`, name: `Armadura de Couro`, category: `armor`, rarity: `common`, price: 40 },
    { itemId: `armor_chain`, name: `Cota de Malha`, category: `armor`, rarity: `uncommon`, price: 160 },
    {
      itemId: `weapon_vanguard_iron_sword`,
      name: `Espada de Ferro`,
      category: `weapon`,
      rarity: `common`,
      price: 50,
      requiredClass: `vanguard`,
    },
    {
      itemId: `weapon_reaper_iron_scythe`,
      name: `Foice de Ferro`,
      category: `weapon`,
      rarity: `common`,
      price: 50,
      requiredClass: `reaper`,
    },
    {
      itemId: `weapon_arcanist_oak_staff`,
      name: `Cajado de Carvalho`,
      category: `weapon`,
      rarity: `common`,
      price: 50,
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
    AADJ = [`Simples`, `Templário`, `Brasonado`, `Arcano`, `Celeste`, `Imortal`],
    ARAR = [`common`, `uncommon`, `rare`, `epic`, `legendary`, `mythic`],
    out = [],
    // concorda o adjetivo com o nome: Espada Arcana, Elmo Arcano
    named = (name, adj) => `${name} ${/^(Armadura|Couraça|Espada|Foice|Pulseira)/.test(name) ? adj.replace(/o$/, `a`) : adj}`,
    add = (category, id, name, w, extra = {}) => {
      for (let i = 0; i < 10; i++)
        out.push({
          itemId: `${id}_${i + 1}`,
          name: named(name, ADJ[i]),
          category,
          rarity: RAR[i],
          price: itemPrice(category, i),
          stats: itemStats(w, i),
          ...extra,
        });
    };
  add(`helmet`, `shop_helmet_elmo`, `Elmo`, ITEM_W.helmet.elmo);
  add(`helmet`, `shop_helmet_capacete`, `Capuz`, ITEM_W.helmet.capacete);
  add(`helmet`, `shop_helmet_coroa`, `Chapéu`, ITEM_W.helmet.coroa);
  add(`armor`, `shop_armor_armadura`, `Armadura`, ITEM_W.armor.armadura);
  add(`armor`, `shop_armor_peitoral`, `Peitoral`, ITEM_W.armor.peitoral);
  add(`armor`, `shop_armor_couraca`, `Couraça`, ITEM_W.armor.couraca);
  for (let [cls, name] of [[`vanguard`, `Espada`], [`reaper`, `Foice`], [`arcanist`, `Cajado`]])
    add(`weapon`, `shop_weapon_${cls}`, name, ITEM_W.weapon[cls], { requiredClass: cls });
  add(`relic`, `shop_relic_relicario`, `Relicário`, ITEM_W.relic.relicario);
  add(`relic`, `shop_relic_orbe`, `Orbe`, ITEM_W.relic.orbe);
  add(`relic`, `shop_relic_amuleto`, `Amuleto Sagrado`, ITEM_W.relic.amuleto);
  for (let [kind, def] of Object.entries(ACC_KINDS))
    for (let i = 0; i < 6; i++)
      out.push({
        itemId: `shop_acc_${kind}_${i + 1}`,
        name: named(def.name, AADJ[i]),
        category: `accessory`,
        rarity: ARAR[i],
        price: itemPrice(`accessory`, ACC_LEVEL[i]),
        stats: itemStats(def.w, ACC_LEVEL[i]),
      });
  return out;
}
function lr(e) {
  return cr.get(e);
}
function ur(e) {
  return Math.max(or.minSellValue, Math.floor(e.price * or.sellRatio));
}
// Valor de venda de qualquer item: metade do preço da loja; drops e itens de chefe usam um valor de referência.
function sellValue(id) {
  let shop = lr(id);
  if (shop) return ur(shop);
  let v = ea[id]?.value ?? 0;
  return v > 0 ? Math.max(1, Math.floor(v * or.sellRatio)) : 0;
}
var dr = `material-boss-shard`,
  ei = [`vanguard`, `reaper`, `arcanist`],
  ni = (e, t) => {
    let n = `boss-${e}`,
      rar = e <= 3 ? `epic` : e <= 7 ? `legendary` : `mythic`;
    return {
      helmet: { id: `${n}-helmet`, name: t.helmet, slot: `helmet`, rarity: rar, bossId: n },
      armor: { id: `${n}-armor`, name: t.armor, slot: `armor`, rarity: rar, bossId: n },
      weapons: {
        vanguard: {
          id: `${n}-weapon-vanguard`,
          name: t.vanguard,
          slot: `weapon`,
          rarity: rar,
          bossId: n,
          classId: `vanguard`,
        },
        reaper: {
          id: `${n}-weapon-reaper`,
          name: t.reaper,
          slot: `weapon`,
          rarity: rar,
          bossId: n,
          classId: `reaper`,
        },
        arcanist: {
          id: `${n}-weapon-arcanist`,
          name: t.arcanist,
          slot: `weapon`,
          rarity: rar,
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
        description: `Para o tempo de monstros e projéteis; chefes ficam muito lentos.`,
        cooldown: 26,
        effect: { kind: `time-stop`, seconds: 3 },
        color: 0xd9a441,
      },
      {
        id: `relic-2`,
        name: `Coroa de Relâmpagos Cegos`,
        description: `Relâmpago salta entre até 7 alvos, com 250% do seu dano.`,
        cooldown: 8,
        effect: { kind: `chain-lightning`, jumps: 7, power: 2.5 },
        color: 9425919,
      },
      {
        id: `relic-3`,
        name: `Manto de Ninguém`,
        description: `Fica intocável por 3 s e causa 60% mais dano.`,
        cooldown: 26,
        effect: { kind: `phase-cloak`, seconds: 3, damageMul: 1.6 },
        color: 0xb08cff,
      },
      {
        id: `relic-4`,
        name: `Punho do Colapso Estelar`,
        description: `Explosão de 600% do seu dano que apaga projéteis e empurra tudo.`,
        cooldown: 16,
        effect: { kind: `stellar-collapse`, radius: 300, power: 6 },
        color: 0xffe08a,
      },
      {
        id: `relic-5`,
        name: `Espelho de Mil Ecos`,
        description: `Por 7 s cada ataque ecoa: mais dois golpes com 40% do dano.`,
        cooldown: 22,
        effect: { kind: `mirror-echo`, seconds: 7, copies: 2, power: 0.4 },
        color: 8097023,
      },
      {
        id: `relic-6`,
        name: `Coração de Gravidade Invertida`,
        description: `Paralisa por 2 s tudo ao redor e causa 250% do seu dano.`,
        cooldown: 16,
        effect: { kind: `inverted-gravity`, radius: 260, seconds: 2, power: 2.5 },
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
        description: `Doze meteoros de 180% do seu dano caem sobre os inimigos.`,
        cooldown: 16,
        effect: { kind: `meteor-rain`, count: 12, power: 1.8 },
        color: 0xd08c4a,
      },
      {
        id: `relic-9`,
        name: `Singularidade Negra`,
        description: `Por 3 s um vórtice à sua frente puxa e fere monstros e engole projéteis.`,
        cooldown: 20,
        effect: { kind: `singularity`, seconds: 3, power: 0.6 },
        color: 4930938,
      },
      {
        id: `relic-10`,
        name: `Ciclo Reverso`,
        description: `Cura 35% da vida e cancela projéteis e ataques em curso.`,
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
      requiredWave: 5,
      name: `Sentinela de Ferro Oxidado`,
      title: `Guardiã da primeira ponte`,
      palette: { body: 7031342, accent: 0xd08c4a, glow: 0xffb36b },
      labels: { radial: `Rajada de rebites`, zone: `Pisão de bigorna`, charge: `Investida de vigia`, summon: `Ferrugem viva` },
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
      requiredWave: 10,
      name: `Mãe das Marés Cinzentas`,
      title: `Voz que afoga`,
      palette: { body: 2902635, accent: 8374504, glow: 0xbfe9ff },
      labels: { radial: `Espiral de espuma`, zone: `Poça de maré`, charge: `Onda rasteira`, summon: `Cardume de névoa` },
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
      requiredWave: 15,
      name: `Eco Sem Rosto`,
      title: `O que repete tua voz`,
      palette: { body: 3877455, accent: 0xb08cff, glow: 0xd9c7ff },
      labels: { radial: `Ressonância`, zone: `Eco de ruído`, charge: `Duplo mergulho`, summon: `Sussurros` },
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
      requiredWave: 20,
      name: `Titã de Vidro Quebrado`,
      title: `Colosso de estilhaços`,
      palette: { body: 2768207, accent: 0x9be3ff, glow: 0xe0f7ff },
      labels: { radial: `Estilhaçamento`, zone: `Queda de cacos`, charge: `Arrasto de cristal`, summon: `Fragmentos vivos` },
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
      requiredWave: 25,
      name: `Rei-Corvo das Tempestades`,
      title: `Senhor das asas de raio`,
      palette: { body: 1711403, accent: 6122454, glow: 0xa7b4ff },
      labels: { radial: `Revoada de penas`, zone: `Raio no chão`, charge: `Mergulho de tempestade`, summon: `Bando de sombras` },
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
      requiredWave: 30,
      name: `Ceifeiro das Estações Perdidas`,
      title: `Quem colhe o tempo`,
      palette: { body: 4151866, accent: 0xb5d48a, glow: 0xe2f5b8 },
      labels: { radial: `Colheita circular`, zone: `Raiz que prende`, charge: `Foicinhada veloz`, summon: `Safra sombria` },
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
      requiredWave: 35,
      name: `Arauto das Brasas Eternas`,
      title: `Fogo que nunca apaga`,
      palette: { body: 5906196, accent: 0xff6a2a, glow: 0xffc27a },
      labels: { radial: `Chuva de faíscas`, zone: `Poça de magma`, charge: `Cometa de brasa`, summon: `Cinzas rastejantes` },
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
      requiredWave: 40,
      name: `Colosso de Sal e Ossos`,
      title: `Montanha de tudo que foi`,
      palette: { body: 9210496, accent: 0xe8e2d0, glow: 0xfffbea },
      labels: { radial: `Estilhaço de sal`, zone: `Desmoronamento`, charge: `Passo de colosso`, summon: `Ossos que se erguem` },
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
      requiredWave: 45,
      name: `Senhor do Vazio Dourado`,
      title: `Coroa que devora a luz`,
      palette: { body: 2826512, accent: 0xd9a441, glow: 0xffe08a },
      labels: { radial: `Órbita de ouro`, zone: `Buraco dourado`, charge: `Corte do vazio`, summon: `Vassalos de ouro` },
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
      requiredWave: 50,
      name: `Coração Coroado de Estrelas Mortas`,
      title: `O fim que pulsa`,
      palette: { body: 1773358, accent: 0xc86bff, glow: 0xffffff },
      labels: { radial: `Supernova anelar`, zone: `Buraco de estrela`, charge: `Queda de cometa`, summon: `Estrelas órfãs` },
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
  portalOfWave = (w) => ii.find((b) => b.requiredWave === w)?.portal ?? 0,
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
  ui = {
    helmet_leather: { vit: 2 },
    helmet_iron: { vit: 4 },
    armor_leather: { vit: 3 },
    armor_chain: { vit: 9 },
    weapon_vanguard_iron_sword: { str: 4 },
    weapon_reaper_iron_scythe: { str: 2, agi: 2 },
    weapon_arcanist_oak_staff: { int: 4 },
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
      let lv = bossLevel(+t.bossId.slice(5)),
        n = itemStats(t.slot === `weapon` && t.classId ? ITEM_W.weapon[t.classId] : ITEM_W[t.slot].base, lv);
      e[t.id] = {
        id: t.id,
        name: t.name,
        rarity: t.rarity,
        type: di[t.slot],
        slot: t.slot,
        stackMax: 1,
        stats: n,
        price: 0,
        value: itemPrice(t.slot, lv),
        unique: !0,
        ...(t.classId ? { classRestriction: t.classId } : {}),
      };
    }
    for (let t = 1; t <= 5; t++) {
      let rar = [`common`, `uncommon`, `rare`, `epic`, `legendary`][t - 1],
        tn = [`Comum`, `Incomum`, `Rara`, `Épica`, `Lendária`][t - 1],
        lv = DROP_LEVEL[t - 1];
      e[`drop_helmet_${t}`] = {
        id: `drop_helmet_${t}`,
        name: `Elmo de Campanha ${tn}`,
        rarity: rar,
        type: `helmet`,
        slot: `helmet`,
        stackMax: 1,
        stats: itemStats(ITEM_W.helmet.base, lv),
        price: 0,
        value: itemPrice(`helmet`, lv) * 0.5,
        unique: !1,
      };
      e[`drop_armor_${t}`] = {
        id: `drop_armor_${t}`,
        name: `Armadura de Campanha ${tn}`,
        rarity: rar,
        type: `armor`,
        slot: `armor`,
        stackMax: 1,
        stats: itemStats(ITEM_W.armor.base, lv),
        price: 0,
        value: itemPrice(`armor`, lv) * 0.5,
        unique: !1,
      };
      for (let [c, wn] of [
        [`vanguard`, `Espada`],
        [`reaper`, `Foice`],
        [`arcanist`, `Cajado`],
      ])
        e[`drop_weapon_${c}_${t}`] = {
          id: `drop_weapon_${c}_${t}`,
          name: `${wn} de Campanha ${tn}`,
          rarity: rar,
          type: `weapon`,
          slot: `weapon`,
          classRestriction: c,
          stackMax: 1,
          stats: itemStats(ITEM_W.weapon[c], lv),
          price: 0,
          value: itemPrice(`weapon`, lv) * 0.5,
          unique: !1,
        };
    }
    for (let [kind, def] of Object.entries(ACC_KINDS))
      for (let t = 1; t <= 5; t++) {
        let id = `drop_acc_${kind}_${t}`;
        e[id] = {
          id,
          name: `${def.name} de Campanha ${[`Comum`, `Incomum`, `Raro`, `Épico`, `Lendário`][t - 1]}`,
          rarity: [`common`, `uncommon`, `rare`, `epic`, `legendary`][t - 1],
          type: `accessory`,
          slot: `accessory`,
          stackMax: 1,
          stats: itemStats(def.w, DROP_LEVEL[t - 1]),
          price: 0,
          value: itemPrice(`accessory`, DROP_LEVEL[t - 1]) * 0.5,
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
      value: 120,
      unique: !1,
    };
    return (
      (e[dr] = {
        id: dr,
        name: `Fragmento de Chefe`,
        rarity: `epic`,
        type: `material`,
        stackMax: 99,
        stats: {},
        price: 0,
        value: 500,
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

// Chefes desenhados por tools/gerar_chefes.py: uma linha de 26 quadros de 116x116 por chefe, pés em y=108.
const CHEFE_SHEETS = [
  `assets/bosses/chefe-1.png`,
  `assets/bosses/chefe-2.png`,
  `assets/bosses/chefe-3.png`,
  `assets/bosses/chefe-4.png`,
  `assets/bosses/chefe-5.png`,
  `assets/bosses/chefe-6.png`,
  `assets/bosses/chefe-7.png`,
  `assets/bosses/chefe-8.png`,
  `assets/bosses/chefe-9.png`,
  `assets/bosses/chefe-10.png`,
];
CHEFE_SHEETS.forEach((file, i) => {
  let q = (start, end, fps, loop = false) => ({ file, fw: 116, fh: 116, start, end, fps, loop });
  MON_ANIMS[`chefe${i + 1}`] = {
    size: 42,
    footY: 108 / 116,
    sheet: `chefe${i + 1}`,
    anims: { idle: q(0, 3, 6, true), walk: q(4, 9, 9, true), cast: q(10, 12, 7), attack: q(13, 16, 12), hurt: q(17, 18, 12), death: q(19, 25, 8) },
  };
});
// Textura de uma animação: os chefes usam uma folha só para todas.
const monTex = (tid, an) => (MON_ANIMS[tid].sheet ? `mon-${tid}` : `mon-${tid}-${an}`);
const HORDE = {
  every: 7, // chefe a cada 7 hordas
  minionsMax: 5,
  soulMinionsMax: 3,
  minionRespawnSeconds: 5,
  bossHpMult: 14,
  bossDamageMult: 1.5,
  bossRadius: 32,
  enrageSeconds: 90,
  minionHpMult: 0.8,
  minionSpeedMult: 1.1,
  minionDamageMult: 0.8,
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
const SOUL_PRICE = { common: 500, uncommon: 1200, rare: 3000, legendary: 8000, mythic: 18000 };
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
// Dano da alma aliada em relação ao golpe do herói, por raridade.
const SOUL_POWER = { common: 0.5, uncommon: 0.6, rare: 0.7, legendary: 0.8, mythic: 0.95 };
const soulPower = (s) => SOUL_POWER[s?.rarity] ?? 0.5;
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
// Ícones: elmos e armaduras usam as folhas originais; o resto vem de icones.png (tools/gerar_icones.py).
const ICONES_SRC = `assets/sprites/icones.png`,
  ICONE_COLS = 20,
  ICONE_FAMILIAS = [
    [`sword`, 26], [`scythe`, 26], [`staff`, 26], [`relicario`, 10], [`orbe`, 10], [`amuleto`, 10], [`bossrelic`, 10],
    [`book`, 11], [`ring`, 11], [`amulet`, 11], [`talisman`, 11], [`bracelet`, 11], [`misc`, 6], [`glyph`, 16],
  ],
  ICONE_BASE = {};
ICONE_FAMILIAS.reduce((n, [k, q]) => ((ICONE_BASE[k] = n), n + q), 0);
const icone = (fam, i = 0) => ICONE_BASE[fam] + i;
const GLYPH = { damage: 0, crit: 1, haste: 2, dash: 3, range: 4, cooldown: 5, hp: 6, defense: 7, leech: 8, effect: 9, helmet: 10, armor: 11, relic: 12, acc: 13, lock: 14, soul: 15 };
const MOD_GLYPH = {
  damagePct: `damage`, critChancePct: `crit`, attackSpeedPct: `haste`, dashCooldownReductionPct: `dash`, rangePct: `range`,
  cooldownReductionPct: `cooldown`, maxHpPct: `hp`, defensePct: `defense`, lifestealPct: `leech`, effectChancePct: `effect`,
};
const skillGlyph = (x) => MOD_GLYPH[Object.keys(x.perRank)[0]] ?? `effect`;
const CLASS_WEAPON_FAM = { vanguard: `sword`, reaper: `scythe`, arcanist: `staff` };
const loadSheet = (src) => {
  let i = new Image();
  return ((i.src = src), i);
};
const ICONES_IMG = loadSheet(ICONES_SRC),
  ARMOUR_IMG = loadSheet(`assets/sprites/armours.png`),
  HELMET_IMG = loadSheet(`assets/sprites/helmets.png`),
  ICON_CACHE = {};
// Célula do item: {img, cell, size, cols, hue?, tint?}. Cada item tem uma combinação própria.
function iconCell(id) {
  let m,
    ico = (fam, i) => ({ img: ICONES_IMG, cell: icone(fam, i), size: 32, cols: ICONE_COLS }),
    elmo = (cell, o = {}) => ({ img: HELMET_IMG, cell, size: 32, cols: 32, ...o }),
    arm = (cell, o = {}) => ({ img: ARMOUR_IMG, cell, size: 16, cols: 9, ...o }),
    boss = (n) => ii[n - 1].palette.accent;
  if ((m = id.match(/^weapon_(\w+?)_/))) return ico(CLASS_WEAPON_FAM[m[1]], 0);
  if ((m = id.match(/^shop_weapon_(\w+)_(\d+)$/))) return ico(CLASS_WEAPON_FAM[m[1]], +m[2]);
  if ((m = id.match(/^drop_weapon_(\w+)_(\d)$/))) return ico(CLASS_WEAPON_FAM[m[1]], 10 + +m[2]);
  if ((m = id.match(/^boss-(\d+)-weapon-(\w+)$/))) return ico(CLASS_WEAPON_FAM[m[2]], 15 + +m[1]);
  if ((m = id.match(/^shop_relic_(\w+)_(\d+)$/))) return ico(m[1], +m[2] - 1);
  if ((m = id.match(/^relic-(\d+)$/))) return ico(`bossrelic`, +m[1] - 1);
  if ((m = id.match(/^shop_acc_(\w+)_(\d)$/))) return ico(m[1], +m[2] - 1);
  if ((m = id.match(/^drop_acc_(\w+)_(\d)$/))) return ico(m[1], 5 + +m[2]);
  if (id === `helmet_leather`) return elmo(28);
  if (id === `helmet_iron`) return elmo(0);
  if ((m = id.match(/^shop_helmet_elmo_(\d+)$/))) return elmo(+m[1]);
  if ((m = id.match(/^shop_helmet_capacete_(\d+)$/))) return elmo(16 + ((+m[1] - 1) % 5), { hue: +m[1] > 5 ? 150 : 0 });
  if ((m = id.match(/^shop_helmet_coroa_(\d+)$/))) return elmo([21, 22, 23, 24, 25, 26, 27, 29, 30, 31][+m[1] - 1]);
  if ((m = id.match(/^drop_helmet_(\d)$/))) return elmo(10 + +m[1]);
  if ((m = id.match(/^boss-(\d+)-helmet$/))) return elmo([2, 16, 21, 4, 17, 22, 8, 14, 12, 24][+m[1] - 1], { tint: boss(+m[1]) });
  if (id === `armor_leather`) return arm(0);
  if (id === `armor_chain`) return arm(18);
  if ((m = id.match(/^shop_armor_(\w+)_(\d+)$/))) return arm(20 + [`armadura`, `peitoral`, `couraca`].indexOf(m[1]) * 10 + (+m[2] - 1));
  if ((m = id.match(/^drop_armor_(\d)$/))) return arm(59 + +m[1]);
  if ((m = id.match(/^boss-(\d+)-armor$/))) return arm(69 + +m[1], { tint: boss(+m[1]) });
  let mi = [`material_class_ticket`, `material_iron_ore`, `material_leather_scrap`, dr].indexOf(id);
  return mi >= 0 ? ico(`misc`, mi) : null;
}
// Recolore preservando luz e sombra: `tint` pinta com a cor do chefe, `hue` gira a matiz.
function recolor(x, { hue, tint }) {
  if (!hue && tint == null) return;
  let d = x.getImageData(0, 0, 32, 32),
    p = d.data,
    c = hue ? Math.cos((hue * Math.PI) / 180) : 0,
    s = hue ? Math.sin((hue * Math.PI) / 180) : 0;
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue;
    let [r, g, b] = [p[i], p[i + 1], p[i + 2]];
    if (tint != null) {
      let k = ((r * 0.3 + g * 0.59 + b * 0.11) / 255) * 1.7;
      [r, g, b] = [(tint >> 16) & 255, (tint >> 8) & 255, tint & 255].map((v, j) => v * k * 0.82 + p[i + j] * 0.18);
    } else {
      let y = 0.299 * r + 0.587 * g + 0.114 * b,
        u = (b - y) * 0.565,
        v = (r - y) * 0.713,
        u2 = u * c - v * s,
        v2 = u * s + v * c;
      [r, g, b] = [y + 1.403 * v2, y - 0.344 * u2 - 0.714 * v2, y + 1.77 * u2];
    }
    p[i] = Math.max(0, Math.min(255, r));
    p[i + 1] = Math.max(0, Math.min(255, g));
    p[i + 2] = Math.max(0, Math.min(255, b));
  }
  x.putImageData(d, 0, 0);
}
function cellUrl(key, c) {
  if (ICON_CACHE[key]) return ICON_CACHE[key];
  if (!c || !c.img.complete || !c.img.naturalWidth) return null;
  let cv = document.createElement(`canvas`);
  cv.width = cv.height = 32;
  let x = cv.getContext(`2d`);
  x.imageSmoothingEnabled = !1;
  x.drawImage(c.img, (c.cell % c.cols) * c.size, Math.floor(c.cell / c.cols) * c.size, c.size, c.size, 0, 0, 32, 32);
  recolor(x, c);
  return (ICON_CACHE[key] = cv.toDataURL());
}
function icUrl(id) {
  return cellUrl(id, iconCell(id));
}
// <img> de uma célula de icones.png (glifos, moedas, silhuetas).
function icoEl(fam, i = 0, size = 32, cls = ``) {
  let k = fam === `glyph` && typeof i == `string` ? GLYPH[i] : i,
    u = cellUrl(`${fam}#${k}`, { img: ICONES_IMG, cell: icone(fam, k), size: 32, cols: ICONE_COLS }),
    el = document.createElement(`img`);
  u && (el.src = u);
  el.width = el.height = size;
  el.alt = ``;
  el.className = `ico ${cls}`;
  return el;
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
const SLOT_LABEL = { helmet: `Elmo`, armor: `Armadura`, weapon: `Arma`, relic: `Relíquia`, accessory: `Acessório`, material: `Material` };
let TIP_PROFILE = null; // função que devolve o perfil, para comparar com o que está equipado
function fillItemTip(t, itemId, o = {}) {
  let d = ea[itemId],
    rar = d.rarity || `common`,
    line = (txt, css = ``) => {
      let n = document.createElement(`div`);
      ((n.textContent = txt), (n.style.cssText = css));
      return n;
    };
  t.replaceChildren(line(d.name, `font-weight:bold;color:${RARITY_COLOR[rar] || `#fff`}`));
  t.append(line(`${SLOT_LABEL[d.slot || d.type] || ``} · ${RARITY_LABEL[rar] || rar}${d.classRestriction ? ` · ${nr[d.classRestriction].name}` : ``}`, `font-size:11px;color:#9a93b5`));
  let p = TIP_PROFILE?.(),
    cur = null;
  if (p && d.slot && !o.equipped && (!d.classRestriction || d.classRestriction === p.classId)) {
    let keys = d.slot === `accessory` ? ACC_SLOTS : [d.slot];
    // acessório: compara com o espaço que receberia o item
    cur = keys.some((k) => !p.equipment[k]) ? {} : ea[p.equipment[keys[0]].itemId]?.stats || {};
  }
  let keys = Object.keys(STAT_LABEL).filter((k) => d.stats?.[k] || cur?.[k]);
  if (keys.length) {
    let box = line(``, `margin-top:6px;border-top:1px solid #333;padding-top:4px`);
    for (let k of keys) {
      let v = d.stats?.[k] || 0,
        row = line(`${STAT_LABEL[k]} +${v}`);
      if (cur) {
        let df = v - (cur[k] || 0),
          s = document.createElement(`span`);
        s.textContent = df === 0 ? `  =` : `  (${df > 0 ? `+` : ``}${df})`;
        s.style.color = df > 0 ? `#7fd18a` : df < 0 ? `#ff7b7b` : `#8a83a6`;
        row.append(s);
      }
      box.append(row);
    }
    cur && box.append(line(`Entre parênteses: diferença para o equipado`, `font-size:10px;color:#8a83a6;margin-top:3px`));
    t.append(box);
  }
  let rel = ri.get(itemId);
  rel && t.append(line(`${rel.cooldown ? `Tecla F (recarga ${rel.cooldown}s): ` : `Passiva: `}${rel.description}`, `margin-top:6px;color:#e6b8ff;font-size:12px`));
  if (itemId === `material_class_ticket`) t.append(line(`Usado no Treinador para trocar de classe.`, `margin-top:6px;font-size:12px`));
  if (itemId === dr) t.append(line(`Prova de vitória contra um chefe. Vale um bom preço.`, `margin-top:6px;font-size:12px`));
  let sv = sellValue(itemId);
  if (o.price) t.append(line(`Preço: ${o.price} moedas`, `margin-top:6px;color:${o.poor ? `#ff7b7b` : `#f2c46b`}`));
  else if (sv) t.append(line(`Venda: ${sv} moedas${o.qty > 1 ? ` cada` : ``}`, `margin-top:6px;color:#f2c46b`));
}
function moveTip(t, ev) {
  let w = t.offsetWidth,
    h = t.offsetHeight;
  t.style.left = `${Math.max(4, Math.min(ev.clientX + 14, innerWidth - w - 6))}px`;
  t.style.top = `${Math.max(4, Math.min(ev.clientY + 14, innerHeight - h - 6))}px`;
}
function hideItemTip() {
  let t = document.getElementById(`item-tip`);
  t && (t.style.display = `none`);
}
function attachItemTip(el, itemId, o = {}) {
  if (!ea[itemId]) return el;
  el.addEventListener(`mouseenter`, (ev) => {
    let t = itemTipEl();
    fillItemTip(t, itemId, o);
    t.style.display = `block`;
    moveTip(t, ev);
  });
  el.addEventListener(`mousemove`, (ev) => moveTip(itemTipEl(), ev));
  el.addEventListener(`mouseleave`, hideItemTip);
  return el;
}
function icEl(e) {
  let u = icUrl(e);
  if (!u) return na(e);
  let i = document.createElement(`img`);
  i.src = u;
  i.width = 32;
  i.height = 32;
  i.alt = ta(e);
  i.className = `ico`;
  return i;
}
// Só aparece se a folha de ícones ainda não carregou.
function na(e) {
  return { weapon: `⚔️`, helmet: `🪖`, armor: `🦺`, relic: `💍`, accessory: `✦` }[ea[e]?.type] || `📦`;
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
// Célula de item igual em todos os menus: ícone, quantidade no canto, dica no hover, clique e menu do botão direito.
function itemBox(st, o = {}) {
  let box = Z(`div`, { class: `slot slot-bare cell rar-${ea[st.itemId]?.rarity || `common`}${o.cls ? ` ${o.cls}` : ``}` }, icEl(st.itemId));
  st.quantity > 1 && box.append(Z(`small`, { class: `qty` }, `${st.quantity}`));
  attachItemTip(box, st.itemId, { qty: st.quantity, ...o.tip });
  o.click && box.addEventListener(`click`, o.click);
  o.menu && box.addEventListener(`contextmenu`, (ev) => openItemMenu(ev, ta(st.itemId), o.menu()));
  return box;
}
const emptyBox = () => Z(`div`, { class: `slot slot-bare cell slot-empty` });
const ITEM_ORDER = [`weapon`, `helmet`, `armor`, `relic`, `accessory`, `material`];
const RARITY_ORDER = [`common`, `uncommon`, `rare`, `epic`, `legendary`, `mythic`];
function sortItems(list) {
  let k = (i) => {
    let d = ea[i.itemId];
    return [ITEM_ORDER.indexOf(d.slot || d.type), d.classRestriction || ``, 9 - RARITY_ORDER.indexOf(d.rarity), d.name];
  };
  return [...list].sort((a, b) => {
    let x = k(a),
      y = k(b);
    for (let i = 0; i < 4; i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1;
    return 0;
  });
}
function goldLine(v) {
  return Z(
    `p`,
    { class: `gold-line` },
    Z(`span`, { class: `coin coin-lg` }),
    Z(`span`, { class: `gold-num` }, String(v)),
  );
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
  hideItemTip();
  for (let o of opts) {
    if (!o) continue;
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
  // nunca abre fora da tela
  m.style.left = `${Math.max(4, Math.min(ev.clientX, innerWidth - m.offsetWidth - 6))}px`;
  m.style.top = `${Math.max(4, Math.min(ev.clientY, innerHeight - m.offsetHeight - 6))}px`;
  setTimeout(() => {
    document.addEventListener(`click`, close);
    document.addEventListener(`keydown`, onKey);
  }, 0);
}
function ocMini(host, text, okLabel = `Dropar`) {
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
    row.append(mk(`Cancelar`, !1, `#eee`), mk(okLabel, !0, `#ff5c5c`));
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
        t.append(r);
        // no máximo 4 avisos na tela, para não cobrir o HUD
        while (t.children.length > 4) t.firstChild.remove();
        setTimeout(() => r.remove(), 3200);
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
        (TIP_PROFILE = () => e.getProfile()),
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
                  icoEl(CLASS_WEAPON_FAM[id], 3, 40),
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
                    icoEl(CLASS_WEAPON_FAM[id], 3, 40),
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
              Z(`span`, { class: `icon` }, icoEl(`glyph`, skillGlyph(x), 32)),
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
          hideItemTip();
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
            let eqMenu = (key, id) => () => [
                {
                  label: `Desequipar`,
                  fn: () => {
                    let r = this.s.unequip(key);
                    (r.ok || this.notify(r.message ?? `Mochila e banco cheios.`, `warning`), n());
                  },
                },
                {
                  label: this.s.inRun() ? `Dropar` : `Descartar`,
                  color: `#ff5c5c`,
                  fn: async () => {
                    if (!(await this.confirmDrop(id))) return;
                    let u = this.s.unequip(key);
                    if (!u.ok) return (this.notify(u.message ?? `Mochila e banco cheios.`, `warning`), n());
                    this.dropItem({ itemId: id, quantity: 1 });
                    n();
                  },
                },
              ],
              eqCell = (key, cls, glyph, label) => {
                let i = p.equipment[key],
                  box = Z(`div`, { class: `slot ${cls}`, title: i ? `` : label });
                if (i) {
                  attachItemTip(box, i.itemId, { equipped: !0 });
                  box.append(icEl(i.itemId));
                  box.addEventListener(`contextmenu`, (ev) => openItemMenu(ev, ta(i.itemId), eqMenu(key, i.itemId)()));
                } else box.append(icoEl(`glyph`, glyph, 32, `silhouette`));
                return box;
              };
            for (let sl of ua) {
              let box = eqCell(sl, `equip-slot`, sl === `weapon` ? `damage` : sl, la[sl]);
              box.style.gridArea = sl;
              grid.append(box);
            }
            let statsBox = Z(`div`, { class: `equip-stats` }),
              accRow = Z(`div`, { class: `acc-col` }, Z(`small`, { class: `acc-title` }, `Acessórios`));
            t.body.append(Z(`div`, { class: `equip-layout` }, statsBox, Z(`div`, { class: `equip-center` }, grid), accRow));
            for (let k of ACC_SLOTS) accRow.append(eqCell(k, `slot-mini`, `acc`, `Acessório vazio`));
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
            let store = Z(`div`, { class: `bag-grid shop-area cols-10` });
            bag.forEach((s, i) => {
              let box = Z(`div`, { class: `slot slot-bare cell${s ? `` : ` slot-empty`}` });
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
            let a = Z(`div`, { class: `bag-grid shop-area cols-10` });
            t.body.append(Z(`p`, {}, `Clique para equipar · botão direito para mais opções`));
            p.inventory.forEach((it) => {
              if (!it) return a.append(emptyBox());
              let d = ea[it.itemId],
                run = (r, fail) => {
                  r.ok || this.notify(r.message ?? fail, `warning`);
                  n();
                },
                equip = () => run(this.s.equip(it.itemId), `Não é possível equipar.`);
              a.append(
                itemBox(it, {
                  cls: this.canEquip(d) ? `` : `off`,
                  click: d.slot ? equip : null,
                  menu: () => [
                    this.canEquip(d) && { label: `Equipar`, fn: equip },
                    { label: `Guardar no banco`, fn: () => run(this.s.moveToBank(it.itemId, it.quantity), `Falhou.`) },
                    this.sellOption(it, `bag`, n),
                    this.dropOption(it, n),
                  ],
                }),
              );
            });
            t.body.append(a);
          }
        };
      n();
    }
    canEquip(d) {
      return !!d.slot && (!d.classRestriction || d.classRestriction === this.s.getProfile().classId);
    }
    confirmDrop(id) {
      let run = this.s.inRun();
      return ocMini(this.host, run ? `Dropar ${ta(id)} no chão?` : `Descartar ${ta(id)} para sempre?`, run ? `Dropar` : `Descartar`);
    }
    dropItem(it) {
      let r = this.s.drop(it.itemId, it.quantity);
      this.notify(r.ok ? `${ta(it.itemId)} ${this.s.inRun() ? `largado no chão` : `descartado`}.` : (r.message ?? `Falhou.`), r.ok ? `success` : `warning`);
    }
    dropOption(it, done) {
      return {
        label: this.s.inRun() ? `Dropar` : `Descartar`,
        color: `#ff5c5c`,
        fn: async () => {
          if (!(await this.confirmDrop(it.itemId))) return;
          this.dropItem(it);
          done();
        },
      };
    }
    sellOption(it, from, done) {
      let v = sellValue(it.itemId);
      return (
        v > 0 && {
          label: `Vender${it.quantity > 1 ? ` ×${it.quantity}` : ``} (${v * it.quantity} moedas)`,
          color: `#f2c12e`,
          fn: async () => {
            if (ea[it.itemId].unique && !(await ocMini(this.host, `${ta(it.itemId)} é único e não volta. Vender?`, `Vender`))) return;
            let r = this.s.sell(it.itemId, it.quantity, from);
            (r.ok || this.notify(r.message ?? `Não foi possível vender.`, `warning`), done());
          },
        }
      );
    }
    showBank(e) {
      let t = this.open(`Banco`, { wide: !0, onClose: e }),
        cat = `all`,
        page = 0,
        PER = 40,
        CATS = [[`all`, `Tudo`], [`weapon`, `Armas`], [`helmet`, `Elmos`], [`armor`, `Armaduras`], [`relic`, `Relíquias`], [`accessory`, `Acessórios`], [`material`, `Materiais`]],
        n = () => {
          hideItemTip();
          let p = this.s.getProfile(),
            all = sortItems(p.bankItems),
            list = all.filter((i) => cat === `all` || (ea[i.itemId].slot || ea[i.itemId].type) === cat),
            pages = Math.max(1, Math.ceil(list.length / PER)),
            run = (r, fail) => {
              r.ok || this.notify(r.message ?? fail, `warning`);
              n();
            };
          page = Math.min(page, pages - 1);
          let bank = Z(`div`, { class: `bag-grid shop-area cols-10` }),
            bag = Z(`div`, { class: `bag-grid shop-area cols-10` }),
            view = list.slice(page * PER, page * PER + PER);
          for (let it of view) {
            let take = () => run(this.s.moveFromBank(it.itemId, it.quantity), `Mochila cheia.`);
            bank.append(
              itemBox(it, {
                cls: this.canEquip(ea[it.itemId]) || !ea[it.itemId].slot ? `` : `off`,
                click: take,
                menu: () => [
                  { label: `Retirar`, fn: take },
                  this.canEquip(ea[it.itemId]) && { label: `Equipar`, fn: () => run(this.s.equip(it.itemId), `Não é possível equipar.`) },
                  this.sellOption(it, `bank`, n),
                ],
              }),
            );
          }
          for (let i = view.length; i < PER; i++) bank.append(emptyBox());
          for (let it of p.inventory) {
            if (!it) {
              bag.append(emptyBox());
              continue;
            }
            let put = () => run(this.s.moveToBank(it.itemId, it.quantity), `Falhou.`);
            bag.append(
              itemBox(it, {
                click: put,
                menu: () => [{ label: `Guardar`, fn: put }, this.sellOption(it, `bag`, n), this.dropOption(it, n)],
              }),
            );
          }
          t.body.classList.add(`bank-body`);
          t.body.replaceChildren(
            Z(`div`, { class: `tabs` }, ...CATS.map(([k, l]) => ia(l, () => ((cat = k), (page = 0), n()), cat === k ? `primary` : `ghost`))),
            Z(
              `div`,
              { class: `bank-head` },
              Z(`h3`, {}, `Banco · ${all.length} itens`),
              pages > 1 && ia(`‹`, () => (page--, n()), `ghost`, page === 0),
              pages > 1 && Z(`span`, {}, `${page + 1}/${pages}`),
              pages > 1 && ia(`›`, () => (page++, n()), `ghost`, page === pages - 1),
              goldLine(p.bankGold),
            ),
            bank,
            Z(
              `div`,
              { class: `bank-head` },
              Z(`h3`, {}, `Mochila · ${p.inventory.filter(Boolean).length}/30`),
              Z(`span`, {}, `Clique move o item · botão direito abre opções`),
              ia(
                `Guardar tudo`,
                () => {
                  for (let it of p.inventory) it && this.s.moveToBank(it.itemId, it.quantity);
                  n();
                },
                `ghost`,
                !p.inventory.some(Boolean),
              ),
            ),
            bag,
          );
        };
      n();
    }
    showShop(e) {
      let t = this.open(`Loja`, { wide: !0, onClose: e }),
        tab = `weapon`,
        cls = this.s.getProfile().classId,
        n = () => {
          hideItemTip();
          let gold = this.s.getProfile().bankGold,
            tabs = [[`weapon`, `Armas`], [`helmet`, `Elmos`], [`armor`, `Armaduras`], [`relic`, `Relíquias`], [`accessory`, `Acessórios`]],
            fam = (id) => id.replace(/_\d+$/, ``),
            rows = new Map();
          t.body.replaceChildren(
            goldLine(gold),
            Z(`div`, { class: `tabs` }, ...tabs.map(([k, l]) => ia(l, () => ((tab = k), n()), tab === k ? `primary` : `ghost`))),
          );
          if (tab === `weapon`)
            t.body.append(
              Z(
                `div`,
                { class: `cls-row` },
                ...tr.map((id) =>
                  Z(
                    `button`,
                    { class: `icon-btn${cls === id ? ` on` : ``}`, title: nr[id].name, type: `button`, onclick: () => ((cls = id), n()) },
                    icoEl(CLASS_WEAPON_FAM[id], 3, 40),
                  ),
                ),
              ),
            );
          // uma linha por família, do mais barato ao mais caro; os itens iniciais ficam na primeira linha
          for (let it of sr) {
            if (it.category !== tab || (tab === `weapon` && it.requiredClass !== cls)) continue;
            let k = it.itemId.startsWith(`shop_`) ? fam(it.itemId) : `base`;
            rows.has(k) || rows.set(k, []);
            rows.get(k).push(it);
          }
          let area = Z(`div`, { class: `shop-area shop-rows` });
          for (let list of rows.values()) {
            let row = Z(`div`, { class: `shop-row` });
            for (let it of list) {
              let buy = () => {
                let r = this.s.buy(it.itemId);
                (r.ok || this.notify(r.message ?? `Não foi possível comprar.`, `warning`), n());
              };
              row.append(
                itemBox(
                  { itemId: it.itemId, quantity: 1 },
                  { cls: gold < it.price ? `poor` : ``, tip: { price: it.price, poor: gold < it.price }, menu: () => [{ label: `Comprar (${it.price} moedas)`, color: `#f2c12e`, fn: buy }] },
                ),
              );
            }
            area.append(row);
          }
          t.body.append(area, Z(`p`, {}, `Botão direito para comprar · apagado = moedas insuficientes`));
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
              icoEl(`glyph`, TM_GLYPH[id] ?? `effect`, 40),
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
            (hideItemTip(),
              document.getElementById(`ctx-menu`)?.remove(),
              n.ref && (this.openPanels = this.openPanels.filter((e) => e !== n.ref)), t.onClose?.());
          },
        });
      return ((n.ref = r), this.openPanels.push(r), r);
    }
    close(e) {
      e.close();
    }
  },
  to = { base: 150, growth: 100 },
  no = { attribute: 1, skill: 1 },
  io = [`strength`, `agility`, `intellect`, `vitality`],
  ao = {
    basePhysicalDamage: 10,
    physicalPerStrength: 2,
    baseMagicDamage: 10,
    magicPerIntellect: 2,
    baseMaxHp: 100,
    hpPerVitality: 10,
    defensePerVitality: 0.5,
    attackSpeedPerAgility: 0.012,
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
  return { id: null };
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
            this.commit(),
            uo(void 0))
        : es(`já existe uma expedição ativa`)
      : es(`runId obrigatório`);
  }
  // Guarda no perfil todo o XP da expedição, uma única vez por run (vale também para run interrompida).
  bankRunProgress({ id, xp }) {
    if (this.state.bankedRunIds.includes(id)) return uo({ xpBanked: 0, levelsGained: 0, duplicate: !0 });
    if (this.state.run.id !== null && this.state.run.id !== id) return es(`expedição não está ativa`);
    let t = Math.max(0, Math.floor(xp || 0));
    this.state.bankedRunIds = [...this.state.bankedRunIds, id].slice(-50);
    let n = this.grantProfileXp(t);
    return (
      (this.state.run = ns()),
      this.emitProfileChanges(n),
      this.emit({ type: `runBanked`, runId: id, xpBanked: t, levelsGained: n }),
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
// Banco: material empilha até o limite; equipamento ocupa uma célula por peça.
function el(e, t, n) {
  let max = ea[t]?.stackMax ?? 99,
    left = n;
  for (let r of e) {
    if (left <= 0) break;
    if (r.itemId !== t || r.quantity >= max) continue;
    let k = Math.min(max - r.quantity, left);
    ((r.quantity += k), (left -= k));
  }
  for (; left > 0; left -= max) e.push({ itemId: t, quantity: Math.min(max, left) });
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
    // item único repetido é descartado; id antigo do fragmento vira o atual
    l = (e) => {
      if (!ac(e)) return null;
      let id = e.itemId === `material_boss_shard` ? dr : e.itemId;
      if (typeof id != `string` || !ic(t, id) || !oc(e.quantity)) return null;
      let def = t[id];
      return def.unique && s.has(id) ? null : { itemId: id, quantity: def.unique ? 1 : e.quantity, def };
    },
    u = (e, t, n) => {
      if (n.unique) {
        if (s.has(e)) return;
        s.add(e);
      }
      el(o, e, t);
    },
    d = (e) => {
      e.unique && s.add(e.id);
    },
    f = Array.isArray(r.bag) ? r.bag : [];
  for (let e of f) {
    let t = l(e);
    if (!t) continue;
    let n = lc(a, t.itemId, t.quantity, t.def.stackMax);
    n > 0 ? ((c = !0), u(t.itemId, n, t.def)) : d(t.def);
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
      e > 0 ? ((c = !0), u(t.itemId, e, n)) : d(n);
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
        return Q(`CLASS_MISMATCH`, `${t.name} só pode ser usado por ${nr[t.classRestriction].name}.`);
      let n = nl(this.state.bag),
        r = rl(this.state.bank);
      if (uc(n, e, 1) !== 0) {
        if (this.bankCount(e) < 1) return Q(`NOT_FOUND`, `${t.name} não está na mochila nem no banco`);
        tl(r, e, 1);
      }
      let i =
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
      let r = nl(this.state.bag),
        moved = t - lc(r, e, t, n.stackMax);
      if (moved === 0) return Q(`BAG_FULL`, `Mochila cheia: nada foi movido`);
      let i = rl(this.state.bank);
      return (tl(i, e, moved), (this.state.bag = r), (this.state.bank = i), sc(moved));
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
      let v = sellValue(e);
      if (!v) return $(`not-sellable`, `Este item não pode ser vendido.`);
      let i = v * t,
        a = this.deps.profile.getProfile().bankGold + i;
      if (!Number.isSafeInteger(a)) return $(`overflow`, `Saldo excederia o limite.`);
      let o = this.transact(
        () => this.deps.inventory.removeItem(e, t, n),
        () => this.writeEconomy({ bankGold: a }),
      );
      return o.ok
        ? (this.deps.events.emit(`economy:changed`, { bankGold: a }),
          this.deps.events.emit(`inventory:changed`, {}),
          this.notify(`Vendido: ${ta(e)}${t > 1 ? ` ×${t}` : ``} por ${i} moedas.`, `success`),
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
for (let p of P) {
  let b = ii.find((x) => p.id === `boss-portal-${x.portal}`);
  b && (p.label = `Portal ${b.portal} · ${b.name} · horda ${b.requiredWave}`);
}
const bossGold = (portal) => Math.round((600 * 1.45 ** (portal - 1)) / 10) * 10;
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
        gold: bossGold(e.portal),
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
    gold: Math.round(bossGold(e.portal) * 0.6),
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
      let t = portalOfWave(e);
      if (!t) return iu(null);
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
          e.events.subscribe(`boss:portal-unlocked`, () => this.notifyChange()),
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
        let e = `Portal bloqueado: vença a horda ${t.requiredWave} para abrir.`;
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
      damage: 21,
      cooldown: 0.58,
      range: 92,
      arcHalfAngle: 1.1,
      projectileSpeed: 0,
      projectileRadius: 0,
      color: 0xf2c46d,
    },
    reaper: {
      id: `scythe`,
      classId: `reaper`,
      name: `Foice`,
      kind: `sweep`,
      damage: 16,
      cooldown: 0.8,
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
      damage: 15,
      cooldown: 0.53,
      range: 380,
      arcHalfAngle: 0,
      projectileSpeed: 360,
      projectileRadius: 6,
      color: 6543103,
    },
  };
function cd(e) {
  return sd[e] ?? sd.vanguard;
}
var ld = 0.4, // o equipamento reduz no máximo 60% do dano recebido
  ud = 0.6, // teto de crítico fora da run
  AS_CAP = 2.2; // teto de velocidade de ataque vinda de atributos e skills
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
    // Ceifador: a foice usa Força e Agilidade.
    power = (st, agi) => (a.kind === `bolt` ? st.magicDamage : st.physicalDamage + (a.kind === `sweep` ? agi * 1.5 : 0)),
    o =
      (power(r, e.effectiveAttributes.agility + n.agility) / power(i, nr[e.classId].baseAttributes.agility)) *
      (1 + t.damagePct / 100),
    s = Math.min(AS_CAP, 1 + r.attackSpeedBonus - i.attackSpeedBonus + t.attackSpeedPct / 100),
    c = Math.max(ld, 1 / (1 + Math.max(0, r.defense - i.defense + t.defensePct) / 100));
  return {
    maxHp: Math.round(r.maxHp * (1 + t.maxHpPct / 100)),
    bonuses: {
      damageMult: o,
      attackSpeedMult: s,
      incomingDamageMult: c,
      critChance: Math.min(ud, r.critChance + t.critChancePct / 100),
      lifesteal: t.lifestealPct || 0,
      rangeMult: 1 + t.rangePct / 100,
      abilityCdMult: 1 - Math.min(45, t.cooldownReductionPct) / 100,
      dashCdMult: 1 - Math.min(40, t.dashCooldownReductionPct) / 100,
      effectChance: Math.min(0.5, t.effectChancePct / 100),
    },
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
        this.syncPortals(),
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
          this.bus.on(`equipment:changed`, () => this.refreshRun()),
          this.bus.on(`expedition:soul`, ({ soul }) => this.bankSouls([soul])),
          this.bus.on(`expedition:souls`, ({ souls }) => ACTIVE_SIM && ACTIVE_SIM.setSouls(souls)),
        ));
    }
    pickupRunLoot(id) {
      let r = this.inv(() => this.inventory.addItem(id, 1, `loot`));
      r.ok || this.notify(r.error?.message ?? `Não foi possível guardar o item.`, `warning`);
    }
    // Saves antigos: abre os portais que a melhor horda já alcançou.
    syncPortals() {
      let p = this.store.getProfile(),
        open = [...p.unlockedBossPortals];
      for (let b of ii) p.bestWave >= b.requiredWave && !open.includes(b.portal) && open.push(b.portal);
      open.length !== p.unlockedBossPortals.length &&
        this.store.update((t) => ({ ...t, unlockedBossPortals: open.sort((a, b) => a - b) }));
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
      let r = rf(this.prog(() => this.progression.bankRunProgress({ id: t, xp: e.totalXp })));
      r.ok
        ? r.value.levelsGained > 0 &&
          this.notify(`Nível ${this.store.getProfile().profileLevel}! Distribua seus pontos no Treinador.`, `success`)
        : this.notify(r.message, `warning`);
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
        inRun: () => this.mode !== `city`,
        sell: (e, t = 1, from) => af(this.economy.sell(e, t, from)),
        drop: (e, t = 1) => {
          let r = this.inv(() => this.inventory.removeItem(e, t));
          if (r.ok && this.mode !== `city`) this.bus.emit(`expedition:drop`, { itemId: e, quantity: t });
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
          ...this.runLoadout(),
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
          `Expedição encerrada: horda ${this.runBestWave}, +${e.totalXp} XP e +${e.runCoins} moedas guardadas.`,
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
      let i = this.currentStats();
      return (
        this.nav.toExpedition({
          bus: this.bus,
          classId: this.store.getProfile().classId,
          maxHp: i.maxHp,
          bonuses: i.bonuses,
          ...this.runLoadout(),
          boss: n,
          onEnd: (e) => this.finishBoss(n, e.reason),
        }),
        tf(void 0)
      );
    }
    runLoadout() {
      let p = this.store.getProfile();
      return { souls: p.soulEquipped.filter(Boolean), relicId: p.equipment.relic?.itemId ?? null };
    }
    // Equipamento trocado durante a luta passa a valer na hora.
    refreshRun() {
      if (this.mode === `city` || !ACTIVE_SIM) return;
      let s = this.currentStats();
      ACTIVE_SIM.setBase({ ...s, ...this.runLoadout() });
    }
    finishBoss(e, t) {
      if (((this.mode = `city`), t === `boss-victory`)) {
        let t = this.store.getProfile(),
          n = rf(this.bosses.recordBossVictory(e.id, t.classId));
        if (n.ok) {
          let t = n.value.grants.map((e) => `Recebido: ${ta(e.itemId)}`);
          (n.value.gold > 0 && t.push(`+${n.value.gold} moedas no banco.`),
            t.length === 0 && t.push(`Você já coletou todas as recompensas únicas deste chefe.`),
            (this.pending = { title: `${e.name} derrotado`, lines: t }));
        } else this.pending = { title: `Recompensa não concedida`, lines: [n.message] };
      } else if (t === `death`)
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
          this.load.spritesheet(monTex(tid, an), v.file, { frameWidth: v.fw, frameHeight: v.fh });
      this.load.spritesheet(`icones`, ICONES_SRC, { frameWidth: 32, frameHeight: 32 });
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
            frames: this.anims.generateFrameNumbers(monTex(tid, an), { start: v.start, end: v.end }),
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
    knockback: 140,
  },
  sp = {
    xpBaseNeeded: 36,
    xpGrowth: 1.45,
    checkpointEvery: 10,
    maxEnemies: 400,
    maxProjectiles: 180,
    maxEffects: 160,
    spawnRingMin: 420,
    spawnRingMax: 520,
    coinChance: 0.14,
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
    // depois da horda 13 a curva acelera, para acompanhar o equipamento da loja
    hpMultiplier: (1 + 0.35 * n + 0.012 * n * n) * 1.09 ** Math.max(0, n - 12),
    speedMultiplier: Math.min(2.4, 1 + 0.05 * n),
    damageMultiplier: (1 + 0.15 * n + 0.006 * n * n) * 1.055 ** Math.max(0, n - 12),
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
    dashCooldownMult: 1,
    abilityCdMult: 1,
    extraProjectiles: 0,
    incomingDamageMult: 1,
    critChance: 0,
    critMult: 2,
    lifesteal: 0,
    effectChance: 0,
    regen: 0,
  };
}
const RUN_BASE = { damageMult: 1, attackSpeedMult: 1, incomingDamageMult: 1, critChance: 0, lifesteal: 0, rangeMult: 1, abilityCdMult: 1, dashCdMult: 1, effectChance: 0 };
const RUN_UPS = { dmg: 0, haste: 0, range: 0, speed: 0, hp: 0, dash: 0, ability: 0, shots: 0, guard: 0, crit: 0, leech: 0, effect: 0, regen: 0 };
// `add` soma em RUN_UPS; `max` é quantas vezes a melhoria pode ser escolhida na run.
var tm = [
  { id: `might`, cat: `ataque`, glyph: `damage`, name: `Fúria`, description: `+20% de dano`, max: 5, add: { dmg: 0.2 } },
  { id: `fury2`, cat: `ataque`, glyph: `damage`, name: `Fúria Intensa`, description: `+15% de dano`, max: 5, add: { dmg: 0.15 } },
  { id: `haste`, cat: `ataque`, glyph: `haste`, name: `Pressa Ancestral`, description: `+18% de velocidade de ataque`, max: 4, add: { haste: 0.18 } },
  { id: `cool2`, cat: `ataque`, glyph: `haste`, name: `Ritmo Frenético`, description: `+12% de velocidade de ataque`, max: 4, add: { haste: 0.12 } },
  { id: `crit`, cat: `ataque`, glyph: `crit`, name: `Olho Certeiro`, description: `+8% de chance de crítico`, max: 4, add: { crit: 0.08 } },
  { id: `reach`, cat: `ataque`, glyph: `range`, name: `Alcance Ampliado`, description: `+15% de alcance dos ataques`, max: 3, classes: [`vanguard`, `reaper`], add: { range: 0.15 } },
  { id: `multishot`, cat: `ataque`, glyph: `damage`, name: `Projétil Extra`, description: `+1 projétil com 55% do dano`, max: 4, classes: [`arcanist`], minRunLevel: 2, add: { shots: 1 } },
  { id: `arcane_focus`, cat: `ataque`, glyph: `effect`, name: `Foco Arcano`, description: `+10% de dano e +8% de chance de efeito elemental`, max: 3, classes: [`arcanist`], minRunLevel: 2, add: { dmg: 0.1, effect: 0.08 } },
  { id: `war_cry`, cat: `ataque`, glyph: `damage`, name: `Brado de Guerra`, description: `+15% de dano e +10% de alcance`, max: 3, classes: [`vanguard`], minRunLevel: 2, add: { dmg: 0.15, range: 0.1 } },
  { id: `reaping_arc`, cat: `ataque`, glyph: `range`, name: `Foice Ampla`, description: `+10% de alcance e +10% de dano`, max: 3, classes: [`reaper`], minRunLevel: 2, add: { range: 0.1, dmg: 0.1 } },
  { id: `death_mark`, cat: `ataque`, glyph: `crit`, name: `Marca da Ceifa`, description: `+10% de chance de crítico`, max: 3, classes: [`reaper`], minRunLevel: 2, add: { crit: 0.1 } },
  { id: `swift`, cat: `utilidade`, glyph: `dash`, name: `Passo Leve`, description: `+12% de velocidade de movimento`, max: 2, add: { speed: 0.12 } },
  { id: `swift2`, cat: `utilidade`, glyph: `dash`, name: `Pés Ligeiros`, description: `+8% de velocidade e +15% de recarga da esquiva`, max: 3, add: { speed: 0.08, dash: 0.15 } },
  { id: `dash`, cat: `utilidade`, glyph: `dash`, name: `Esquiva Rápida`, description: `Esquiva recarrega 30% mais rápido`, max: 3, add: { dash: 0.3 } },
  { id: `mastery`, cat: `utilidade`, glyph: `cooldown`, name: `Domínio`, description: `Habilidade (Q) e relíquia (F) recarregam 15% mais rápido`, max: 4, add: { ability: 0.15 } },
  { id: `vigor`, cat: `sobrevivencia`, glyph: `hp`, name: `Vigor`, description: `+15% de vida máxima (cura o mesmo valor)`, max: 4, add: { hp: 0.15 } },
  { id: `vigor2`, cat: `sobrevivencia`, glyph: `hp`, name: `Couro Reforçado`, description: `+10% de vida máxima e −5% de dano recebido`, max: 4, add: { hp: 0.1, guard: 0.05 } },
  { id: `vampire`, cat: `sobrevivencia`, glyph: `leech`, name: `Sede de Sangue`, description: `+2% do dano causado vira vida`, max: 3, add: { leech: 2 } },
  { id: `regen`, cat: `sobrevivencia`, glyph: `hp`, name: `Regeneração`, description: `Recupera 0,5% da vida máxima por segundo`, max: 4, add: { regen: 0.005 } },
  { id: `bulwark`, cat: `sobrevivencia`, glyph: `defense`, name: `Bastião`, description: `−12% de dano recebido`, max: 4, classes: [`vanguard`], minRunLevel: 2, add: { guard: 0.12 } },
];
const TM_GLYPH = Object.fromEntries(tm.map((u) => [u.id, u.glyph]));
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
// ===== Golpes de chefe =====
// tele = aviso (s), rec = brecha depois do golpe (s, chefe recebe +25% de dano), dmg = multiplicador do dano do chefe.
const BOSS_MOVES = {
  slam: { label: `zone`, tele: 0.8, rec: 1.2, dmg: 1.2, anim: `attack`, ok: (d) => d < 190 },
  stomp: { label: `zone`, tele: 1, rec: 1, dmg: 1, anim: `attack`, ok: (d) => d < 200 },
  charge: { label: `charge`, tele: 0.85, rec: 1.4, dmg: 1.1, anim: `cast`, ok: (d) => d > 120 },
  blink: { label: `charge`, tele: 0.5, rec: 1.2, dmg: 1, anim: `cast`, ok: (d) => d > 90 },
  volley: { label: `radial`, tele: 0.65, rec: 1, dmg: 0.55, anim: `cast`, ok: () => !0 },
  fan: { label: `radial`, tele: 0.9, rec: 1.1, dmg: 0.55, anim: `cast`, ok: () => !0 },
  rain: { label: `zone`, tele: 0.8, rec: 1.2, dmg: 0.9, anim: `cast`, ok: () => !0 },
  pull: { label: `zone`, tele: 0.7, rec: 1.4, dmg: 1.2, anim: `cast`, ok: (d) => d < 430 },
  summon: { label: `summon`, tele: 1, rec: 0.7, dmg: 0, anim: `cast`, ok: () => !0 },
};
// Personalidade de cada chefe (1 a 10): peso dos golpes, distância preferida e velocidade.
const BOSS_KIT = [
  { w: { slam: 3, charge: 3, stomp: 2, summon: 1 }, keep: 0, speed: 1 },
  { w: { volley: 3, fan: 2, stomp: 1, charge: 1, summon: 1 }, keep: 170, speed: 0.95 },
  { w: { blink: 3, fan: 2, volley: 1, summon: 1 }, keep: 130, speed: 1.05 },
  { w: { fan: 3, slam: 2, stomp: 2, summon: 1 }, keep: 0, speed: 0.8 },
  { w: { charge: 3, rain: 3, fan: 1, summon: 1 }, keep: 160, speed: 1.2 },
  { w: { slam: 3, blink: 2, rain: 1, fan: 1, summon: 1 }, keep: 0, speed: 1.05 },
  { w: { rain: 3, charge: 2, slam: 2, summon: 1 }, keep: 0, speed: 1 },
  { w: { stomp: 3, summon: 3, slam: 2, charge: 1 }, keep: 0, speed: 0.75 },
  { w: { pull: 3, fan: 2, blink: 1, slam: 1, summon: 1 }, keep: 120, speed: 0.95 },
  { w: { rain: 2, fan: 2, pull: 2, volley: 1, stomp: 1, summon: 1 }, keep: 140, speed: 0.9 },
];
const PORTAL_ARENA_R = 520;
// Força do chefe do portal n (1 a 10).
const portalBossHp = (n) => 3800 * 1.37 ** (n - 1);
const portalBossDamage = (n) => 30 * 1.29 ** (n - 1);
// Almas consumidas pelo Ceifador: +1 de dano cada até 20, depois rende cada vez menos.
const ghostBonus = (n) => (n <= 20 ? n : 20 + 1.6 * Math.sqrt(n - 20));
// Dano de cada fantasma em relação à foice: 25% com poucos, diluído em exércitos grandes.
const ghostShare = (n) => 0.25 / (1 + n / 20);
var dm = class {
    classId;
    weapon;
    mods = em();
    rng;
    baseMaxHp;
    player;
    enemies;
    projectiles;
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
    ups = { ...RUN_UPS };
    hazards = [];
    relicCd = 0;
    buffs = { guard: 0, cloak: 0, echo: 0, vortex: 0, timeStop: 0 };
    rebirthUsed = !1;
    leechPool = 0;
    bossOrder = [];
    portalBoss = null;
    arenaR = 0;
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
      this.base = { ...RUN_BASE, ...(e.bonuses || {}) };
      this.relicId = e.relicId ?? null;
      this.recalc();
      ((this.player = {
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
        e.boss ? this.beginPortalFight(e.boss) : this.beginWave(Math.max(1, e.startWave ?? 1)),
        this.push({ type: `health`, current: this.player.hp, max: this.maxHp }),
        this.push({ type: `run-xp`, current: 0, needed: cp(1), level: 1 }));
    }
    get maxHp() {
      return this.baseMaxHp + this.mods.maxHpBonus;
    }
    trackPlayer(e, t) {
      let p = this.player,
        x = p.x,
        y = p.y;
      this.updatePlayer(e, t);
      ((p.vx = Math.max(-260, Math.min(260, (p.x - x) / e))), (p.vy = Math.max(-260, Math.min(260, (p.y - y) / e))));
    }
    // Junta o que vem da cidade (base) com as melhorias da run (ups). As melhorias somam entre si e têm teto.
    recalc() {
      let b = this.base,
        u = this.ups,
        m = this.mods;
      m.damageMult = b.damageMult * (1 + u.dmg);
      m.cooldownMult = Math.max(0.35, 1 / (b.attackSpeedMult + u.haste));
      m.rangeMult = Math.min(this.weapon.kind === `bolt` ? 1.4 : 1.9, b.rangeMult + u.range);
      m.speedMult = 1 + Math.min(0.45, u.speed);
      m.dashCooldownMult = Math.max(0.4, b.dashCdMult / (1 + u.dash));
      m.abilityCdMult = Math.max(0.45, b.abilityCdMult / (1 + u.ability));
      m.critChance = Math.min(0.75, b.critChance + u.crit);
      m.lifesteal = b.lifesteal + u.leech;
      m.incomingDamageMult = Math.max(0.25, b.incomingDamageMult * (1 - Math.min(0.5, u.guard)));
      m.maxHpBonus = Math.round(this.baseMaxHp * u.hp);
      m.extraProjectiles = u.shots;
      m.effectChance = Math.min(0.6, b.effectChance + u.effect);
      m.regen = u.regen;
    }
    // Trocar equipamento no meio da expedição vale na hora.
    setBase({ maxHp, bonuses, relicId }) {
      let k = this.player.hp / this.maxHp;
      this.baseMaxHp = maxHp;
      this.base = { ...RUN_BASE, ...bonuses };
      this.relicId = relicId ?? null;
      this.recalc();
      this.player.hp = Math.max(1, Math.min(this.maxHp, this.maxHp * k));
      this.push({ type: `health`, current: this.player.hp, max: this.maxHp });
    }
    // Dano de um golpe comum, sem crítico.
    get hitPower() {
      return (this.weapon.damage + ghostBonus(this.ghostForce)) * this.mods.damageMult * (this.buffs.cloak > 0 ? 1.6 : 1);
    }
    fit(o) {
      arenaFit(o);
      if (this.arenaR) {
        let d = Math.hypot(o.x, o.y);
        d > this.arenaR && ((o.x *= this.arenaR / d), (o.y *= this.arenaR / d));
      }
      return o;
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
          t.relic && this.useRelic(),
          t.pick && this.pickup(),
          this.trackPlayer(n, t),
          this.updateWave(n),
          this.updateAttack(n),
          this.updateEnemies(n),
          this.separateEnemies(),
          this.updateHorde(),
          this.tickHazards(n),
          this.tickRelic(n),
          this.updateProjectiles(n));
      }
      return this.drain();
    }
    chooseUpgrade(e) {
      if (!this.levelChoice || !this.levelChoice.includes(e)) return !1;
      let t = this.maxHp,
        up = tm.find((x) => x.id === e);
      if (!up) return !1;
      for (let [k, v] of Object.entries(up.add)) this.ups[k] += v;
      this.recalc();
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
      if (this.ended || this.won || r.invuln > 0 || r.dashTimer > 0 || this.buffs.cloak > 0) return !1;
      let i = Math.max(1, Math.round(e * this.mods.incomingDamageMult * (this.buffs.guard > 0 ? 0.65 : 1)));
      ((r.hp = Math.max(0, r.hp - i)), (r.invuln = op.invulnSeconds));
      let a = Math.hypot(r.x - t, r.y - n) || 1;
      return (
        (r.kbX += ((r.x - t) / a) * op.knockback),
        (r.kbY += ((r.y - n) / a) * op.knockback),
        this.addEffect({ kind: `damage`, x: r.x, y: r.y - 20, life: 0.7, color: 0xff6b6b, text: `-${i}` }),
        this.push({ type: `health`, current: r.hp, max: this.maxHp }),
        r.hp <= 0 && (this.tryRebirth() || this.end(`death`)),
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
    push(e) {
      this.events.push(e);
    }
    drain() {
      if (this.events.length === 0) return [];
      let e = this.events;
      return ((this.events = []), e);
    }
    end(e) {
      this.ended ||
        ((this.ended = !0),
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
        e % HORDE.every === 0 && this.spawnHordeBoss(e));
    }
    // Sorteia um dos 10 chefes sem repetir até todos aparecerem.
    nextBossDesign() {
      if (!this.bossOrder.length) {
        this.bossOrder = ii.map((b) => b.portal);
        for (let i = 9; i > 0; i--) {
          let j = Math.floor(this.rng.next() * (i + 1));
          [this.bossOrder[i], this.bossOrder[j]] = [this.bossOrder[j], this.bossOrder[i]];
        }
      }
      return this.bossOrder.pop();
    }
    spawnHordeBoss(w) {
      let cfg = up(w),
        ang = this.rng.next() * Math.PI * 2,
        at = this.fit({ x: this.player.x + Math.cos(ang) * sp.spawnRingMin, y: this.player.y + Math.sin(ang) * sp.spawnRingMin }),
        bv = this.bossVariant(),
        design = this.nextBossDesign(),
        b = this.placeEnemy(`brute`, at.x, at.y, {
          ...cfg,
          hpMultiplier: cfg.hpMultiplier * HORDE.bossHpMult * bonusMult(bv, `vida`),
          damageMultiplier: cfg.damageMultiplier * HORDE.bossDamageMult * bonusMult(bv, `dano`),
          speedMultiplier: Math.min(2, cfg.speedMultiplier) * 1.35 * bonusMult(bv, `vel`),
        });
      if (!b) return;
      this.setupBoss(b, design, `Eco: ${oi.get(design).name}`);
      ((b.minionSkin = bv.minionSkin), (b.bonus = bv.bonus), (b.bossIdx = bv.idx), (this.bossCount += 1));
      this.push({ type: `boss-spawn`, wave: w, name: b.bossName });
    }
    setupBoss(b, design, name) {
      b.isBoss = !0;
      b.design = design;
      b.skin = `chefe${design}`;
      b.bossName = name;
      b.radius = HORDE.bossRadius;
      b.maxHp = b.hp;
      b.ai = { state: `roar`, t: 1.4, tMax: 1.4, phase: 0, move: null, last: null, touch: 0, life: 0, enraged: !1, dx: 0, dy: 1, shots: 0, shotT: 0 };
      this.hordeActive = !0;
    }
    // Luta do portal: mesma simulação da horda, numa arena fechada e sem ondas nem subida de nível.
    beginPortalFight(def) {
      let n = def.portal;
      this.portalBoss = def;
      this.arenaR = PORTAL_ARENA_R;
      this.wave = def.requiredWave;
      ((this.player.x = -150), (this.player.y = 40));
      let b = this.placeEnemy(`brute`, 150, 40, {
        hpMultiplier: portalBossHp(n) / ip.brute.hp,
        damageMultiplier: portalBossDamage(n) / ip.brute.damage,
        speedMultiplier: 1.5 + 0.06 * n,
      });
      this.setupBoss(b, n, def.name);
      b.minionSkin = HORDE_SKINS[(n * 3) % HORDE_SKINS.length].id;
      this.push({ type: `boss-spawn`, wave: this.wave, name: b.bossName });
    }
    completeWave() {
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
        this.fit(n));
      this.mods.regen > 0 && n.hp > 0 && n.hp < this.maxHp && this.healPlayer(this.maxHp * this.mods.regen * e);
      this.leechPool = Math.min(this.maxHp * 0.03, this.leechPool + this.maxHp * 0.03 * e);
    }
    updateWave(e) {
      if (this.portalBoss) {
        this.won && (this.wonT -= e) <= 0 && this.end(`boss-victory`);
        return;
      }
      this.waveElapsed += e;
      let boss = this.boss,
        t = up(this.wave);
      // com chefe em campo a horda vem pela metade: a luta é com ele
      this.wave % HORDE.every === 0 && ((t.budget = Math.ceil(t.budget / 2)), (t.maxAlive = Math.ceil(t.maxAlive / 2)));
      if (((this.spawnTimer -= e), this.spawnTimer <= 0)) {
        this.spawnTimer = t.spawnInterval;
        for (let i = 0; i < t.spawnCount && this.waveSpawned < t.budget && this.aliveEnemies < t.maxAlive; i++)
          this.spawnWaveEnemy(t) && this.waveSpawned++;
      }
      let alive = this.enemies.reduce((n, m) => n + (m.active && m.waveTag ? 1 : 0), 0);
      // a horda só termina depois que o chefe cai
      !boss && (this.waveElapsed >= t.durationSeconds || (this.waveSpawned >= t.budget && alive === 0)) && this.completeWave();
    }
    spawnWaveEnemy(e) {
      let t = this.pickArchetype(e.weights),
        n = this.rng.next() * Math.PI * 2,
        r = sp.spawnRingMin + this.rng.next() * (sp.spawnRingMax - sp.spawnRingMin),
        q = this.fit({ x: this.player.x + Math.cos(n) * r, y: this.player.y + Math.sin(n) * r }),
        m = this.placeEnemy(t, q.x, q.y, e);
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
        (i.chill = 0),
        (i.burn = 0),
        (i.burnDps = 0),
        (i.ai = null),
        (i.bossName = null),
        this.aliveEnemies++,
        i
      );
    }
    get boss() {
      return this.enemies.find((m) => m.active && m.isBoss) ?? null;
    }
    // Quando o chefe cai, os servos dele caem junto.
    updateHorde() {
      if (!this.hordeActive || this.boss) return;
      for (let m of this.enemies)
        if (m.active && m.horde) {
          m.active = !1;
          this.aliveEnemies--;
          this.addEffect({ kind: `burst`, x: m.x, y: m.y, radius: 24, life: 0.3, color: 0xffffff });
        }
      this.hordeActive = !1;
      this.hazards = this.hazards.filter((h) => h.friendly);
    }
    spawnMinion(boss) {
      if (this.enemies.reduce((n, m) => n + (m.active && m.horde ? 1 : 0), 0) >= HORDE.minionsMax) return;
      let cfg = up(this.wave);
      // no portal os servos acompanham o chefe, não a horda
      this.portalBoss && ((cfg.hpMultiplier = (boss.maxHp * 0.025) / ip.brute.hp), (cfg.damageMultiplier = (boss.damage * 0.5) / ip.brute.damage), (cfg.speedMultiplier = 1.5));
      let ang = this.rng.next() * Math.PI * 2,
        d = 80 + this.rng.next() * 40,
        q = this.fit({ x: boss.x + Math.cos(ang) * d, y: boss.y + Math.sin(ang) * d }),
        m = this.placeEnemy(`brute`, q.x, q.y, {
          hpMultiplier: cfg.hpMultiplier * HORDE.minionHpMult,
          speedMultiplier: cfg.speedMultiplier * HORDE.minionSpeedMult,
          damageMultiplier: cfg.damageMultiplier * HORDE.minionDamageMult,
        });
      m && ((m.horde = !0), (m.skin = boss.minionSkin || pickSkin(this.rng)));
    }
    // ===== IA dos chefes: persegue → avisa → golpeia → cansa (brecha) =====
    updateBoss(b, e) {
      let a = b.ai,
        p = this.player,
        kit = BOSS_KIT[b.design - 1],
        dt = e * (this.buffs.timeStop > 0 ? 0.25 : b.chill > 0 ? 0.6 : 1) * (a.enraged ? 1.2 : 1),
        dx = p.x - b.x,
        dy = p.y - b.y,
        d = Math.hypot(dx, dy) || 1e-4,
        ux = dx / d,
        uy = dy / d;
      a.life += e;
      a.touch = Math.max(0, a.touch - e);
      if (!a.enraged && a.life > HORDE.enrageSeconds) {
        a.enraged = !0;
        this.push({ type: `boss-enrage`, name: b.bossName });
      }
      let ph = b.hp > b.maxHp * 0.66 ? 0 : b.hp > b.maxHp * 0.33 ? 1 : 2;
      if (ph > a.phase) {
        // troca de fase: ruge, interrompe o golpe e chama reforços
        a.phase = ph;
        this.hazards = this.hazards.filter((h) => h.src !== b);
        this.bossState(b, `roar`, 1.2);
        for (let i = 0; i < ph + 1; i++) this.spawnMinion(b);
        this.addEffect({ kind: `burst`, x: b.x, y: b.y, radius: 120, life: 0.5, color: this.bossGlow(b) });
        this.push({ type: `boss-phase`, phase: ph + 1, name: b.bossName });
        return;
      }
      a.t -= dt;
      switch (a.state) {
        case `chase`: {
          b.face = ux < 0 ? -1 : 1;
          // giro com inércia: dá para enganar o chefe mudando de direção
          let turn = Math.min(1, dt * 4),
            want = d > kit.keep + 40 ? 1 : d < kit.keep - 40 ? -0.8 : 0,
            side = want === 0 ? b.strafeSign * 0.6 : 0;
          a.dx += (ux * want - uy * side - a.dx) * turn;
          a.dy += (uy * want + ux * side - a.dy) * turn;
          if (d > b.radius + op.radius || want < 0) this.moveEnemy(b, a.dx, a.dy, b.speed * kit.speed * (1 + 0.12 * a.phase) * dt);
          this.fit(b);
          if (d <= b.radius + op.radius + 4 && a.touch <= 0) ((a.touch = 1), this.damagePlayer(b.damage * 0.5, b.x, b.y));
          a.t <= 0 && this.bossPick(b, kit, d);
          break;
        }
        case `tele`:
          a.t <= 0 && this.bossAct(b, a.move);
          break;
        case `act`:
          this.bossActing(b, dt, d, ux, uy);
          break;
        default:
          // roar e rec terminam voltando à perseguição
          a.t <= 0 && this.bossState(b, `chase`, a.state === `roar` ? 0.5 : 0.9 - 0.2 * a.phase);
      }
    }
    bossGlow(b) {
      return oi.get(b.design).palette.accent;
    }
    bossState(b, state, t) {
      ((b.ai.state = state), (b.ai.t = t), (b.ai.tMax = t));
      state === `tele` || state === `act` || (b.ai.move = null);
    }
    bossPick(b, kit, d) {
      let a = b.ai,
        full = this.enemies.reduce((n, m) => n + (m.active && m.horde ? 1 : 0), 0) >= HORDE.minionsMax,
        opts = Object.entries(kit.w).filter(([k]) => k !== a.last && BOSS_MOVES[k].ok(d) && !(k === `summon` && full)),
        n = this.rng.next() * opts.reduce((t, [, w]) => t + w, 0);
      if (!opts.length) return;
      let k = opts.find(([, w]) => (n -= w) <= 0)?.[0] ?? opts[0][0],
        mv = BOSS_MOVES[k],
        t = mv.tele * (1 - 0.1 * a.phase),
        p = this.player,
        ang = Math.atan2(p.y - b.y, p.x - b.x);
      ((a.move = k), (a.last = k), (a.ang = ang), (a.shots = 0));
      this.bossState(b, `tele`, t);
      // o aviso no chão mostra exatamente a área do golpe
      if (k === `slam`) this.addHazard(b, { shape: `cone`, x: b.x, y: b.y, r: 175, ang, half: 0.8, t, dmg: mv.dmg });
      else if (k === `stomp`) this.addHazard(b, { shape: `circle`, x: b.x, y: b.y, r: 150, t, dmg: mv.dmg });
      else if (k === `charge`) {
        a.len = 420;
        this.addHazard(b, { shape: `line`, x: b.x, y: b.y, ang, len: a.len, w: b.radius + 8, t, dmg: 0 });
      } else if (k === `pull`) this.addHazard(b, { shape: `circle`, x: b.x, y: b.y, r: 160, t: t + 1.6, dmg: mv.dmg });
    }
    bossAct(b, k) {
      let a = b.ai,
        mv = BOSS_MOVES[k],
        p = this.player,
        glow = this.bossGlow(b);
      if (k === `slam`) this.bossState(b, `rec`, mv.rec);
      else if (k === `stomp`) {
        // a partir da 2ª fase o tremor continua num anel por fora: entre no centro para escapar
        a.phase > 0 && this.addHazard(b, { shape: `ring`, x: b.x, y: b.y, r: 270, r0: 150, t: 0.65, dmg: mv.dmg * 0.8 });
        this.bossState(b, `rec`, mv.rec);
      } else if (k === `charge`) this.bossState(b, `act`, a.len / 640);
      else if (k === `blink`) {
        this.addEffect({ kind: `burst`, x: b.x, y: b.y, radius: 60, life: 0.4, color: glow });
        let q = this.fit({ x: p.x - p.facingX * 70, y: p.y - p.facingY * 70 });
        ((b.x = q.x), (b.y = q.y));
        this.addEffect({ kind: `burst`, x: b.x, y: b.y, radius: 60, life: 0.4, color: glow });
        this.addHazard(b, { shape: `circle`, x: b.x, y: b.y, r: 120, t: 0.7, dmg: mv.dmg });
        this.bossState(b, `act`, 0.7);
      } else if (k === `volley`) this.bossState(b, `act`, 0.35 * (3 + a.phase));
      else if (k === `fan`) this.bossState(b, `act`, 0.5 * (1 + a.phase));
      else if (k === `rain`) {
        let n = 5 + 3 * a.phase;
        for (let i = 0; i < n; i++) {
          let r = i === 0 ? 0 : 50 + this.rng.next() * 190,
            g = this.rng.next() * Math.PI * 2,
            q = this.fit({ x: p.x + Math.cos(g) * r, y: p.y + Math.sin(g) * r });
          this.addHazard(b, { shape: `circle`, x: q.x, y: q.y, r: 58, t: 0.95 + i * 0.13, dmg: mv.dmg });
        }
        this.bossState(b, `act`, 0.9);
      } else if (k === `pull`) this.bossState(b, `act`, 1.6);
      else {
        for (let i = 0; i < 2 + a.phase; i++) this.spawnMinion(b);
        this.addEffect({ kind: `burst`, x: b.x, y: b.y, radius: 90, life: 0.4, color: glow });
        this.bossState(b, `rec`, mv.rec);
      }
    }
    bossActing(b, dt, d, ux, uy) {
      let a = b.ai,
        mv = BOSS_MOVES[a.move],
        shoot = (ang, spd) => this.spawnProjectile(b.x + Math.cos(ang) * b.radius, b.y + Math.sin(ang) * b.radius, Math.cos(ang) * spd, Math.sin(ang) * spd, b.damage * mv.dmg, 8, 3.2, !0, this.bossGlow(b));
      if (a.move === `charge`) {
        this.moveEnemy(b, Math.cos(a.ang), Math.sin(a.ang), 640 * dt);
        let x = b.x,
          y = b.y;
        this.fit(b);
        d <= b.radius + op.radius + 8 && this.damagePlayer(b.damage * mv.dmg, b.x, b.y);
        // bater na borda da arena atordoa por mais tempo
        if (Math.hypot(x - b.x, y - b.y) > 4) {
          this.addEffect({ kind: `burst`, x: b.x, y: b.y, radius: 70, life: 0.35, color: 0xffffff });
          this.push({ type: `shake`, power: 0.008 });
          return this.bossState(b, `rec`, mv.rec + 0.8);
        }
      } else if (a.move === `volley`) {
        b.face = ux < 0 ? -1 : 1;
        if (a.tMax - a.t >= a.shots * 0.35 && a.shots < 3 + a.phase) {
          a.shots++;
          // mira onde o jogador vai estar; ficar mudando de direção engana a mira
          let p = this.player,
            lead = (d / 240) * (0.45 + 0.2 * a.phase),
            g = Math.atan2(p.y + (p.vy || 0) * lead - b.y, p.x + (p.vx || 0) * lead - b.x);
          for (let i = -1; i <= 1; i++) shoot(g + i * 0.22, 240);
        }
      } else if (a.move === `fan`) {
        if (a.tMax - a.t >= a.shots * 0.5 && a.shots < 1 + a.phase) {
          // rajada em volta com uma brecha que muda de lugar
          let n = 16,
            gap = Math.floor(this.rng.next() * n),
            off = a.shots * 0.2;
          a.shots++;
          for (let i = 0; i < n; i++) (i - gap + n) % n < 3 || shoot(off + (i / n) * Math.PI * 2, 185);
        }
      } else if (a.move === `pull`) {
        let p = this.player,
          k = Math.min(d, 105 * dt);
        d < 430 && p.dashTimer <= 0 && ((p.x -= ux * k), (p.y -= uy * k));
      }
      a.t <= 0 && this.bossState(b, `rec`, mv.rec);
    }
    // ===== Áreas de perigo no chão =====
    addHazard(src, h) {
      this.hazards.length < 80 && this.hazards.push({ ang: 0, half: 0, len: 0, w: 0, r: 0, r0: 0, friendly: !1, ...h, src, tMax: h.t, color: src?.isBoss ? this.bossGlow(src) : (h.color ?? 0xffffff) });
    }
    hazardHits(h, x, y, pad) {
      let dx = x - h.x,
        dy = y - h.y,
        d = Math.hypot(dx, dy);
      if (h.shape === `ring`) return d <= h.r + pad && d >= h.r0 - pad;
      if (h.shape === `cone`) return d <= h.r + pad && (d < 40 || Math.abs(sm(Math.atan2(dy, dx) - h.ang)) <= h.half);
      return d <= h.r + pad;
    }
    tickHazards(e) {
      if (!this.hazards.length) return;
      let p = this.player,
        slow = this.buffs.timeStop > 0 ? 0.25 : 1,
        done = [];
      for (let h of this.hazards) {
        h.t -= h.friendly ? e : e * slow;
        h.t <= 0 && done.push(h);
      }
      if (!done.length) return;
      this.hazards = this.hazards.filter((h) => h.t > 0);
      for (let h of done) {
        if (h.shape === `line`) continue;
        this.addEffect({ kind: `quake`, x: h.x, y: h.y, radius: h.r, r0: h.r0, shape: h.shape, angle: h.ang, halfArc: h.half, life: 0.35, color: h.color });
        if (h.friendly) {
          for (let m of this.enemies) m.active && this.hazardHits(h, m.x, m.y, m.radius) && this.damageEnemy(m, h.dmg, h.x, h.y);
        } else {
          h.r >= 120 && this.push({ type: `shake`, power: 0.006 });
          h.src?.active && this.hazardHits(h, p.x, p.y, op.radius * 0.6) && this.damagePlayer(h.src.damage * h.dmg, h.x, h.y);
        }
      }
    }
    // ===== Relíquia de chefe equipada (tecla F) =====
    get relicDef() {
      return ri.get(this.relicId) ?? null;
    }
    tryRebirth() {
      let r = this.relicDef;
      if (this.rebirthUsed || r?.effect.kind !== `ember-rebirth`) return !1;
      this.rebirthUsed = !0;
      let p = this.player;
      ((p.hp = Math.round(this.maxHp * r.effect.healFraction)), (p.invuln = 2));
      this.addEffect({ kind: `burst`, x: p.x, y: p.y, radius: 160, life: 0.6, color: r.color });
      this.push({ type: `health`, current: p.hp, max: this.maxHp });
      this.push({ type: `notice`, text: `${r.name}: você renasceu!` });
      return !0;
    }
    clearHostileShots(x = 0, y = 0, r = 1e9) {
      for (let q of this.projectiles) q.active && q.hostile && Math.hypot(q.x - x, q.y - y) <= r && (q.active = !1);
    }
    near(x, y, r) {
      return this.enemies.filter((m) => m.active && Math.hypot(m.x - x, m.y - y) - m.radius <= r);
    }
    useRelic() {
      let r = this.relicDef,
        p = this.player;
      if (!r || !r.cooldown || this.relicCd > 0) return;
      let f = r.effect,
        pow = this.hitPower,
        boom = (radius, life = 0.45) => this.addEffect({ kind: `burst`, x: p.x, y: p.y, radius, life, color: r.color });
      this.relicCd = r.cooldown * this.mods.abilityCdMult;
      switch (f.kind) {
        case `time-stop`:
          ((this.buffs.timeStop = f.seconds), boom(200));
          for (let m of this.enemies) m.active && this.stun(m, f.seconds);
          break;
        case `chain-lightning`: {
          let from = p,
            seen = new Set();
          for (let i = 0; i < f.jumps; i++) {
            let to = null,
              bd = i === 0 ? 420 : 240;
            for (let m of this.enemies) {
              if (!m.active || seen.has(m)) continue;
              let d = Math.hypot(m.x - from.x, m.y - from.y);
              d < bd && ((bd = d), (to = m));
            }
            if (!to) break;
            seen.add(to);
            this.addEffect({ kind: `bolt`, x: from.x, y: from.y, x2: to.x, y2: to.y, life: 0.3, color: r.color });
            from = { x: to.x, y: to.y };
            this.damageEnemy(to, pow * f.power, from.x, from.y);
          }
          break;
        }
        case `phase-cloak`:
          ((this.buffs.cloak = f.seconds), boom(70));
          break;
        case `stellar-collapse`:
          boom(f.radius, 0.6);
          this.clearHostileShots(p.x, p.y, f.radius);
          for (let m of this.near(p.x, p.y, f.radius)) {
            m.isBoss || ((m.kbX += (m.x - p.x) * 3), (m.kbY += (m.y - p.y) * 3));
            this.damageEnemy(m, pow * f.power, p.x, p.y);
          }
          this.push({ type: `shake`, power: 0.01 });
          break;
        case `mirror-echo`:
          ((this.buffs.echo = f.seconds), boom(70));
          break;
        case `inverted-gravity`:
          boom(f.radius);
          for (let m of this.near(p.x, p.y, f.radius)) (this.stun(m, f.seconds), this.damageEnemy(m, pow * f.power, p.x, p.y));
          break;
        case `meteor-rain`:
          for (let i = 0; i < f.count; i++) {
            let live = this.enemies.filter((m) => m.active && Math.hypot(m.x - p.x, m.y - p.y) < 520),
              m = this.boss && i % 2 === 0 ? this.boss : live[Math.floor(this.rng.next() * live.length)];
            if (!m) break;
            this.addHazard(null, { shape: `circle`, friendly: !0, x: m.x + (this.rng.next() - 0.5) * 50, y: m.y + (this.rng.next() - 0.5) * 50, r: 60, t: 0.35 + i * 0.12, dmg: pow * f.power, color: r.color });
          }
          break;
        case `singularity`:
          this.buffs.vortex = f.seconds;
          this.vortex = this.fit({ x: p.x + p.facingX * 170, y: p.y + p.facingY * 170 });
          this.vortex.tick = 0;
          break;
        case `reverse-cycle`:
          (boom(140), this.healPlayer(this.maxHp * f.healFraction), this.clearHostileShots());
          this.hazards = this.hazards.filter((h) => h.friendly);
      }
    }
    tickRelic(e) {
      this.relicCd = Math.max(0, this.relicCd - e);
      for (let k of Object.keys(this.buffs)) this.buffs[k] = Math.max(0, this.buffs[k] - e);
      if (this.buffs.vortex <= 0) return;
      let v = this.vortex;
      v.tick -= e;
      this.clearHostileShots(v.x, v.y, 190);
      let near = this.near(v.x, v.y, 230);
      for (let m of near) m.isBoss || ((m.x += (v.x - m.x) * Math.min(1, 3 * e)), (m.y += (v.y - m.y) * Math.min(1, 3 * e)));
      if (v.tick <= 0) {
        v.tick = 0.5;
        for (let m of near) this.damageEnemy(m, this.hitPower * this.relicDef.effect.power, v.x, v.y);
        this.addEffect({ kind: `sweep`, x: v.x, y: v.y, angle: this.elapsed * 7, radius: 150, life: 0.45, color: 0xd9a441 });
      }
    }
    // Atordoa monstros; chefes só ficam lentos.
    stun(m, s) {
      m.isBoss ? (m.chill = Math.max(m.chill, s * 0.75)) : (m.frozen = Math.max(m.frozen, s));
    }
    updateEnemies(e) {
      let t = this.player;
      for (let n of this.enemies) {
        if (!n.active) continue;
        let r = ip[n.archetype];
        n.chill = Math.max(0, n.chill - e);
        if (n.burn > 0) {
          n.burn -= e;
          n.hp -= n.burnDps * e;
          if (n.hp <= 0) {
            this.killEnemy(n);
            continue;
          }
        }
        if (n.isBoss) {
          n.flash = Math.max(0, n.flash - e);
          this.updateBoss(n, e);
          continue;
        }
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
          l = o / s,
          v = n.chill > 0 ? 0.6 : 1;
        if (n.windup > 0)
          ((n.windup = Math.max(0, n.windup - e)), n.windup === 0 && this.resolveEnemyAttack(n, r));
        else {
          if (r.kind === `melee`)
            s > r.contactRange
              ? this.moveEnemy(n, c, l, n.speed * v * e)
              : n.cooldown <= 0 && (n.windup = n.windupMax);
          else {
            let t = r.preferredRange;
            (s > t + 30
              ? this.moveEnemy(n, c, l, n.speed * v * e)
              : s < t - 30
                ? this.moveEnemy(n, -c, -l, n.speed * v * e)
                : this.moveEnemy(n, -l * n.strafeSign, c * n.strafeSign, n.speed * 0.5 * v * e),
              n.cooldown <= 0 && s <= t + 220 && (n.windup = n.windupMax));
          }
          this.fit(n);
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
    spawnProjectile(e, t, n, r, i, a, o, s, color = null, crit = !1) {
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
          (c.color = color),
          (c.crit = crit),
          !0)
        : !1;
    }
    updateProjectiles(e) {
      let t = this.player;
      for (let n of this.projectiles) {
        if (!n.active || (n.hostile && this.buffs.timeStop > 0)) continue;
        ((n.x += n.vx * e), (n.y += n.vy * e), (n.life -= e));
        let r = Math.hypot(n.x, n.y) > (this.arenaR || ARENA_R) + 80;
        if (n.life <= 0 || r) n.active = !1;
        else if (n.hostile)
          Math.hypot(t.x - n.x, t.y - n.y) <= op.radius + n.radius &&
            ((n.active = !1), this.damagePlayer(n.damage, n.x, n.y));
        else
          for (let e of this.enemies)
            if (e.active && Math.hypot(e.x - n.x, e.y - n.y) <= e.radius + n.radius) {
              (this.damageEnemy(e, n.damage, n.x, n.y, { crit: n.crit, proc: !n.ghost }), (n.active = !1));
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
        crit = this.rollCrit(),
        n = this.hitPower * (crit ? this.mods.critMult : 1),
        echo = this.buffs.echo > 0 ? 1.8 : 1, // Espelho de Mil Ecos
        o = { crit, proc: !0 },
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
                  this.damageEnemy(i, n * echo, e.x, e.y, o)));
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
              (this.damageEnemy(t, n * echo, e.x, e.y, o), i++);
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
            o = 1 + this.mods.extraProjectiles + (this.buffs.echo > 0 ? 2 : 0),
            s = (r + 40) / t.projectileSpeed,
            c = !1;
          for (let r = 0; r < o; r++) {
            // o primeiro vai reto com dano cheio; os extras abrem em leque com 55%
            let i = a + Math.ceil(r / 2) * (r % 2 ? 1 : -1) * 0.14,
              l = Math.cos(i) * t.projectileSpeed,
              u = Math.sin(i) * t.projectileSpeed;
            this.spawnProjectile(e.x, e.y, l, u, r ? n * 0.55 : n, t.projectileRadius, s, !1, null, crit) && (c = !0);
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
    damageEnemy(e, t, n, r, o = {}) {
      if (!e.active) return;
      if (e.isBoss) {
        // cansado depois do golpe = brecha; rugindo = quase imune
        let st = e.ai.state;
        t *= st === `rec` ? 1.25 : st === `roar` ? 0.3 : 1;
      }
      let i = Math.max(1, Math.round(t));
      ((e.hp -= i), (e.flash = 0.08));
      if (this.mods.lifesteal > 0 && this.leechPool > 0) {
        let h = Math.min((i * this.mods.lifesteal) / 100, this.leechPool);
        ((this.leechPool -= h), this.healPlayer(h));
      }
      if (!e.isBoss) {
        let a = Math.hypot(e.x - n, e.y - r) || 1;
        ((e.kbX += ((e.x - n) / a) * 70), (e.kbY += ((e.y - r) / a) * 70));
      }
      this.addEffect({ kind: `damage`, x: e.x, y: e.y - e.radius - 6, life: 0.6, color: o.crit ? 0xffb02e : 0xffe9a8, text: o.crit ? `${i}!` : String(i) });
      if (e.hp <= 0) return this.killEnemy(e);
      o.proc && this.mods.effectChance > 0 && this.rng.next() < this.mods.effectChance && this.procEffect(e, i);
    }
    // Efeito por chance: Arcanista queima, gela ou eletrocuta; as outras classes dão um corte espectral.
    procEffect(e, dmg) {
      if (this.classId !== `arcanist`) {
        this.addEffect({ kind: `burst`, x: e.x, y: e.y, radius: 26, life: 0.25, color: 0xb36cff });
        return this.damageEnemy(e, dmg * 0.6, e.x, e.y);
      }
      let k = Math.floor(this.rng.next() * 3);
      if (k === 0) ((e.burn = 3), (e.burnDps = Math.max(e.burnDps, (dmg * 0.6) / 3)));
      else if (k === 1) e.chill = Math.max(e.chill, e.isBoss ? 1 : 2);
      else {
        let to = null,
          bd = 170;
        for (let m of this.enemies) {
          if (!m.active || m === e) continue;
          let d = Math.hypot(m.x - e.x, m.y - e.y);
          d < bd && ((bd = d), (to = m));
        }
        if (to) {
          this.addEffect({ kind: `bolt`, x: e.x, y: e.y, x2: to.x, y2: to.y, life: 0.2, color: 0x8fe0ff });
          this.damageEnemy(to, dmg * 0.5, e.x, e.y);
        }
      }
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
        e.isBoss && this.bossReward(e),
        this.portalBoss || this.reward(e.x, e.y, `xp`, t.xp * 3),
        !this.portalBoss && this.rng.next() < sp.coinChance * t.coinMultiplier)
      ) {
        let t = (this.rng.next() - 0.5) * 20;
        this.reward(e.x + t, e.y + t, `coin`, lp(this.wave) * 5);
      }
      (this.classId === `reaper` &&
        this.corpses.length < 200 &&
        this.corpses.push({ x: e.x, y: e.y, arch: e.archetype }),
        !this.portalBoss && this.rng.next() < 0.03 * this.dropFactor() && this.grantDrop(this.dropTier(), e.x, e.y),
        this.addEffect({
          kind: `burst`,
          x: e.x,
          y: e.y,
          radius: e.radius * 2.2,
          life: 0.3,
          color: t.accent,
        }));
    }
    bossReward(b) {
      this.addEffect({ kind: `quake`, x: b.x, y: b.y, radius: 220, r0: 0, shape: `circle`, life: 0.7, color: this.bossGlow(b) });
      this.push({ type: `shake`, power: 0.014 });
      this.clearHostileShots();
      if (this.portalBoss) return ((this.won = !0), (this.wonT = 1.8));
      let k = this.wave / HORDE.every;
      this.dropBossSoul(b);
      this.grantDrop(this.dropTier(), b.x + 50, b.y);
      this.reward(b.x, b.y - 10, `xp`, 60 * k);
      this.reward(b.x, b.y + 14, `coin`, Math.round(15 * k ** 1.3) * 10);
      this.push({ type: `boss-down`, name: b.bossName });
    }
    reward(e, t, n, r) {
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
    addXp(e) {
      for (this.totalXp += e, this.runXp += e; this.runXp >= cp(this.runLevel);)
        ((this.runXp -= cp(this.runLevel)), this.runLevel++, this.pendingLevelUps++);
      (this.push({ type: `run-xp`, current: this.runXp, needed: cp(this.runLevel), level: this.runLevel }),
        this.pendingLevelUps > 0 && this.levelChoice === null && this.openLevelChoice());
    }
    // Uma oferta de cada tipo (ataque, utilidade, sobrevivência), sem repetir as recentes e sem passar do limite.
    openLevelChoice() {
      this.pendingLevelUps--;
      let taken = (id) => this.temporaryUpgrades.reduce((n, x) => n + (x === id ? 1 : 0), 0),
        all = tm.filter(
          (u) => (u.minRunLevel ?? 1) <= this.runLevel && (!u.classes || u.classes.includes(this.classId)) && taken(u.id) < u.max,
        ),
        out = [],
        pick = (pool) => {
          let fresh = pool.filter((u) => !this.recentOffers.includes(u.id)),
            src = fresh.length ? fresh : pool,
            u = src[Math.floor(this.rng.next() * src.length)];
          u && out.push(u.id);
        };
      for (let cat of [`ataque`, `utilidade`, `sobrevivencia`]) pick(all.filter((u) => u.cat === cat));
      while (out.length < 3 && all.some((u) => !out.includes(u.id))) pick(all.filter((u) => !out.includes(u.id)));
      if (!out.length) return void (this.healPlayer(this.maxHp * 0.2), (this.pendingLevelUps = 0));
      this.recentOffers = [...this.recentOffers, ...out].slice(-6);
      this.levelChoice = out;
      this.push({ type: `level-choice`, options: out });
    }
    healPlayer(e) {
      let p = this.player;
      p.hp <= 0 ||
        ((p.hp = Math.min(this.maxHp, p.hp + e)),
        this.push({ type: `health`, current: p.hp, max: this.maxHp }));
    }
    // O alvo da tecla E é sempre o mais próximo; o aviso na tela usa esta mesma função.
    nearestPickup() {
      let p = this.player,
        best = null,
        bd = 44;
      for (let [kind, list] of [[`loot`, this.loot], [`soul`, this.soulDrops], [`corpse`, this.corpses]])
        for (let o of list) {
          let d = Math.hypot(o.x - p.x, o.y - p.y);
          d <= bd && ((bd = d), (best = { kind, o }));
        }
      return best;
    }
    pickup() {
      let t = this.nearestPickup();
      if (!t) return;
      let o = t.o;
      if (t.kind === `loot`) {
        this.loot = this.loot.filter((l) => l !== o);
        this.drops.push(o.id);
        this.onPickup && this.onPickup(o.id);
        this.push({ type: `drop`, name: ea[o.id].name });
        return;
      }
      if (t.kind === `soul`) {
        this.soulDrops = this.soulDrops.filter((s) => s !== o);
        this.onSoulPick && this.onSoulPick(o.soul);
        this.push({ type: `soul`, name: o.soul.name });
        this.addEffect({ kind: `burst`, x: o.x, y: o.y, radius: 40, life: 0.3, color: 0xffa23a });
        return;
      }
      if (this.allies.length >= 200) return this.armyFull();
      this.corpses = this.corpses.filter((c) => c !== o);
      this.allies.push({ x: o.x, y: o.y, arch: o.arch, cd: 0 });
      this.push({ type: `ghost` });
      this.addEffect({ kind: `burst`, x: o.x, y: o.y, radius: 40, life: 0.3, color: 0xbfe9ff });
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
          this.fit(a);
          this.fit(b);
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
            dy = b.y - a.y;
          if (dx >= R || dx <= -R || dy >= R || dy <= -R) continue;
          const d = Math.sqrt(dx * dx + dy * dy);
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
    // Monstros não ficam empilhados num ponto só (desligado em multidões para não pesar).
    separateEnemies() {
      let A = this.enemies.filter((m) => m.active);
      if (A.length > 140) return;
      for (let i = 0; i < A.length; i++)
        for (let j = i + 1; j < A.length; j++) {
          let a = A[i],
            b = A[j],
            R = (a.radius + b.radius) * 0.85,
            dx = b.x - a.x,
            dy = b.y - a.y;
          if (Math.abs(dx) >= R || Math.abs(dy) >= R) continue;
          let d = Math.hypot(dx, dy);
          if (d >= R) continue;
          let ux = d > 0.001 ? dx / d : Math.cos(i * 2.1),
            uy = d > 0.001 ? dy / d : Math.sin(i * 2.1),
            // o chefe abre caminho: só o monstro sai da frente
            wa = a.isBoss ? 0 : b.isBoss ? 1 : 0.5,
            push = (R - d) * 0.5;
          ((a.x -= ux * push * wa), (a.y -= uy * push * wa), (b.x += ux * push * (1 - wa)), (b.y += uy * push * (1 - wa)));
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
        (c.color = null),
        (c.crit = !1),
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
          skin: e.skin,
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
        dmg = this.hitPower;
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
            this.damageEnemy(tgt, dmg * soulPower(s.soul) * soulMult(s.soul, `dano`), s.x, s.y);
          }
        } else {
          let dp = Math.hypot(p.x - s.x, p.y - s.y);
          if (dp > 170) {
            let k = (150 * soulMult(s.soul, `vel`) * e) / dp;
            ((s.x += (p.x - s.x) * k), (s.y += (p.y - s.y) * k));
          }
        }
        this.fit(s);
        if (s.minionT <= 0 && this.soulMinions.filter((m) => m.owner === s).length < HORDE.soulMinionsMax) {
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
            this.damageEnemy(t, dmg * 0.12, m.x, m.y);
          }
        } else if (d > 70) {
          let k = (110 * e) / d;
          ((m.x += (ref.x - m.x) * k), (m.y += (ref.y - m.y) * k));
        }
      }
      this.soulMinions = this.soulMinions.filter((m) => m.life > 0 && this.soulAllies.includes(m.owner));
    }
    tickAllies(e) {
      let share = ghostShare(this.allies.length);
      for (let g of this.allies) {
        g.tt = (g.tt || 0) - e;
        if (g.tt <= 0 || !g.tgt || !g.tgt.active) {
          ((g.tt = 0.25), (g.tgt = null));
          let bd = 700;
          for (let o of this.enemies) {
            if (!o.active) continue;
            let dx = o.x - g.x,
              dy = o.y - g.y,
              d = Math.sqrt(dx * dx + dy * dy);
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
            let dmg = this.hitPower * share * (this.rollCrit() ? this.mods.critMult : 1);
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
    useAbility() {
      let a = nr[this.classId].activeAbility,
        p = this.player;
      if (this.abilityCd > 0) return;
      this.abilityCd = a.cooldownSeconds * this.mods.abilityCdMult;
      let dmg = this.hitPower * a.damageMultiplier,
        hit = (en, k = 1) => {
          let c = this.rollCrit();
          this.damageEnemy(en, dmg * k * (c ? this.mods.critMult : 1), p.x, p.y, { crit: c });
        };
      if (a.effect === `dash-impact`) {
        // Investida: atravessa a horda, atordoa e levanta a guarda
        let x0 = p.x,
          y0 = p.y;
        ((p.x += p.facingX * 150), (p.y += p.facingY * 150), this.fit(p));
        let dx = p.x - x0,
          dy = p.y - y0,
          L = dx * dx + dy * dy || 1;
        for (let m of this.enemies) {
          if (!m.active) continue;
          let k = Math.max(0, Math.min(1, ((m.x - x0) * dx + (m.y - y0) * dy) / L));
          if (Math.hypot(m.x - x0 - dx * k, m.y - y0 - dy * k) > (k === 1 ? 115 : 70) + m.radius) continue;
          (this.stun(m, a.stunSeconds), hit(m));
        }
        ((p.invuln = Math.max(p.invuln, 0.4)), (this.buffs.guard = a.guardSeconds));
        for (let k = 0; k <= 3; k++)
          this.addEffect({ kind: `burst`, x: x0 + (dx * k) / 3, y: y0 + (dy * k) / 3, radius: 40 + k * 18, life: 0.2 + k * 0.05, color: this.weapon.color });
      } else if (a.effect === `spectral-whirl`) {
        this.harvestSouls();
        this.whirls.push({ o: p, left: a.durationSeconds, tick: 0, k: a.damageMultiplier, r: 115 });
        // só os 5 fantasmas mais próximos giram, com metade do dano
        [...this.allies]
          .sort((g, h) => Math.hypot(g.x - p.x, g.y - p.y) - Math.hypot(h.x - p.x, h.y - p.y))
          .slice(0, 5)
          .forEach((o) => this.whirls.push({ o, left: a.durationSeconds, tick: 0.2, k: a.damageMultiplier * 0.25, r: 80 }));
      } else {
        // Explosão Arcana: procura o grupo mais denso ao alcance
        let live = this.near(p.x, p.y, 420),
          best = { x: p.x, y: p.y },
          bn = 0;
        for (let c of live.slice(0, 80)) {
          let n = live.reduce((t, m) => t + (Math.hypot(m.x - c.x, m.y - c.y) <= 150 ? (m.isBoss ? 6 : 1) : 0), 0);
          n > bn && ((bn = n), (best = { x: c.x, y: c.y }));
        }
        for (let m of this.near(p.x, p.y, a.freezeRadius)) this.stun(m, a.freezeSeconds);
        for (let m of this.near(best.x, best.y, 150)) hit(m);
        this.addEffect({ kind: `burst`, x: best.x, y: best.y, radius: 110, life: 0.4, color: this.weapon.color });
        this.addEffect({ kind: `sweep`, x: p.x, y: p.y, angle: 0, radius: a.freezeRadius, life: 0.35, color: 0xbfe9ff });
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
              Math.hypot(o.x - w.o.x, o.y - w.o.y) - o.radius <= w.r &&
              this.damageEnemy(o, this.hitPower * w.k, w.o.x, w.o.y);
          this.addEffect({
            kind: `sweep`,
            x: w.o.x,
            y: w.o.y,
            angle: this.elapsed * 9,
            halfArc: 0,
            radius: w.r,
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
      this.off = this.bus.on(`expedition:drop`, ({ itemId: id, quantity: q }) => {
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
          relicId: e.relicId,
          boss: e.boss,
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
      this.off?.();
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
          // sem aviso: o contador FANTASMAS já mostra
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
const e_glow = (b) => oi.get(b.design).palette.accent;
function mixHex(a, b, k) {
  let c = (s) => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k);
  return (c(16) << 16) | (c(8) << 8) | c(0);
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
    touchQueue = {};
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
          relicId: this.sceneData.relicId,
          boss: this.sceneData.boss,
        })),
        (this.worldLayer = this.add.container(0, 0)),
        (this.uiLayer = this.add.container(0, 0).setDepth(100)));
      let e = this.add.graphics();
      (this.worldLayer.add(e),
        e.setDepth(-1e6),
        this.drawGround(),
        (this.gfx = this.add.graphics().setDepth(-5e5)),
        this.worldLayer.add(this.gfx));
      let t = an(this, this.sceneData.classId);
      ((this.playerSprite = this.add.sprite(0, 0, t.key, 0).setOrigin(t.originX, t.originY).setVisible(!1)),
        this.worldLayer.add(this.playerSprite));
      this.enemyImgs = [];
      this.allyImgs = [];
      this.allyGlowImgs = [];
      this.soulGroundImgs = [];
      this.soulAllyImgs = [];
      this.soulMinionImgs = [];
      this.corpseImgs = [];
      this.lootImgs = [];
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
      this.pickPrompt = this.add
        .container(0, 0, [cap, this.pickKeyTxt, this.pickLabel, this.pickIcon])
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
          relic: `F`,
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
      for (let ev of this.director.update(t / 1e3, r)) this.onSimEvent(ev);
      (n.ended && n.endReason !== `death`
          ? this.finish()
          : (this.syncOverlay(), this.updateCamera(), this.drawWorld(), this.updateHud()));
    }
    onSimEvent(ev) {
      let cor = { 1: `#f2c46b`, 2: `#ff9a3d`, 3: `#ff5c5c` };
      switch (ev.type) {
        case `shake`:
          this.cameras.main.shake(180, ev.power);
          break;
        case `boss-spawn`:
          (this.banner(ev.name, `#ff9a9a`, 2600), this.cameras.main.shake(500, 0.006));
          break;
        case `boss-phase`:
          this.banner(`Fase ${ev.phase}`, cor[ev.phase], 1400);
          break;
        case `boss-enrage`:
          this.banner(`O chefe está furioso!`, `#ff5c5c`, 1800);
          break;
        case `boss-down`:
          this.banner(`${ev.name} derrotado!`, `#7fd18a`, 2200);
          break;
        case `notice`:
          this.banner(ev.text, `#f6d27a`, 2000);
          break;
        case `wave-start`:
          this.sceneData.boss || this.banner(`Horda ${ev.wave}`, `#f6d27a`, 1000);
      }
    }
    // Faixa de aviso no terço de cima da tela.
    banner(text, color, ms) {
      this.bannerTxt.setText(text).setColor(color).setAlpha(1).setVisible(!0).setPosition(this.scale.width / 2, this.scale.height * 0.24);
      this.tweens.killTweensOf(this.bannerTxt);
      this.tweens.add({ targets: this.bannerTxt, alpha: 0, delay: ms, duration: 400 });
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
      let r = this.dashQueued,
        q = this.touchQueue;
      this.touchQueue = {};
      return (
        (this.dashQueued = !1),
        e &&
          (l.default.Input.Keyboard.JustDown(e.dash) && (r = !0),
          l.default.Input.Keyboard.JustDown(e.dashShift) && (r = !0)),
        {
          moveX: Math.max(-1, Math.min(1, t)),
          moveY: Math.max(-1, Math.min(1, n)),
          dash: r,
          ability: !!q.ability || (!!e && l.default.Input.Keyboard.JustDown(e.ability)),
          relic: !!q.relic || (!!e && l.default.Input.Keyboard.JustDown(e.relic)),
          consume: !!e && !!e.consume && e.consume.isDown,
          pick: !!q.pick || (!!e && l.default.Input.Keyboard.JustDown(e.pick)),
        }
      );
    }
    onPointerDown = (e, over) => {
      // clicar num botão não pode virar esquiva
      this.finished ||
        over?.length ||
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
      let dmgNow = e.hitPower,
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
        qr = 1 - Math.min(1, e.abilityCd / (ab.cooldownSeconds * e.mods.abilityCdMult));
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
      // relíquia de chefe equipada: segunda barra, tecla F
      let rd = e.relicDef,
        FX = QX + 36;
      this.hudF.setVisible(!!rd).setText(rd?.cooldown ? `F` : `✦`).setPosition(FX + QW / 2, QY - 16);
      if (rd) {
        let k = rd.cooldown ? 1 - Math.min(1, e.relicCd / (rd.cooldown * e.mods.abilityCdMult)) : e.rebirthUsed ? 0 : 1;
        g.fillStyle(PANEL, 0.6).fillRoundedRect(FX - 6, QY - 6, QW + 12, QH + 12, 8);
        g.fillStyle(TRACK, 1).fillRect(FX, QY, QW, QH);
        g.fillStyle(k >= 1 ? 0xd98cff : 0x7a4cc4, 0.9).fillRect(FX, QY + QH * (1 - k), QW, QH * k);
        k >= 1 && g.lineStyle(2, 0xf6d27a, 0.8).strokeRoundedRect(FX - 3, QY - 3, QW + 6, QH + 6, 4);
      }
      let o = up(e.wave),
        boss = e.boss,
        left = o.durationSeconds - e.waveElapsed,
        s = Math.min(1, e.waveElapsed / o.durationSeconds);
      this.drawBossBar(g, boss, W);
      (g.fillStyle(PANEL, 0.88).fillRect(W / 2 - 170, 10, 340, 44),
        g.lineStyle(1, EDGE, 1).strokeRect(W / 2 - 170, 10, 340, 44),
        g.fillStyle(TRACK, 1).fillRect(W / 2 - 150, 42, 300, 4),
        g.fillStyle(0xf6d27a, 1).fillRect(W / 2 - 150, 42, 300 * s, 4),
        this.hudClass.setText(`${sh[e.classId].toUpperCase()}  ·  NÍVEL ${e.runLevel}`).setColor(uh(ac)),
        this.hudHp.setText(`VIDA  ${Math.ceil(e.player.hp)} / ${e.maxHp}`),
        this.hudXp.setText(
          this.sceneData.boss ? `` : `XP ${e.runXp}/${cp(e.runLevel)}`,
        ),
        this.hudWave
          .setPosition(W / 2, 18)
          .setText(
            this.sceneData.boss
              ? `PORTAL ${this.sceneData.boss.portal}`
              : `HORDA ${e.wave}   ·   ${boss && left <= 0 ? `DERROTE O CHEFE` : `${Math.max(0, left).toFixed(0)}s`}`,
          ));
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
          .setText(
            e.classId === `reaper`
              ? `FANTASMAS ${e.allies.length}/200${e.ghostForce ? `   ·   FORÇA +${Math.round(ghostBonus(e.ghostForce))} (R consome)` : e.allies.length ? `   ·   segure R para absorver` : ``}`
              : e.soulAllies.length
                ? `ALMAS`
                : ``,
          )
          .setPosition(W / 2, HH - 14)
          .setOrigin(0.5));
      this.updateHudExtras(e, W, HH, ac, a);
    }
    // Barra do chefe: nome, vida com marcas de fase e o golpe que está vindo.
    drawBossBar(g, b, W) {
      let v = !!b;
      (this.bossName.setVisible(v), this.bossMove.setVisible(v));
      if (!v) return void (this.bossLag = null);
      let bw = Math.min(520, W * 0.5),
        x = W / 2 - bw / 2,
        y = 84,
        k = Math.max(0, b.hp / b.maxHp),
        a = b.ai,
        glow = e_glow(b);
      // rastro claro que mostra quanto o último golpe tirou
      this.bossLag = Math.max(k, (this.bossLag ?? 1) - 0.004);
      g.fillStyle(0x0b0a18, 0.88).fillRect(x - 4, y - 4, bw + 8, 20);
      g.fillStyle(0x1c1a33, 1).fillRect(x, y, bw, 12);
      g.fillStyle(0xffe9a8, 0.8).fillRect(x, y, bw * this.bossLag, 12);
      g.fillStyle(a.enraged ? 0xff2a2a : 0xc8324a, 1).fillRect(x, y, bw * k, 12);
      g.fillStyle(0x0b0a18, 1).fillRect(x + bw * 0.33 - 1, y, 2, 12).fillRect(x + bw * 0.66 - 1, y, 2, 12);
      this.bossName.setText(b.bossName).setPosition(W / 2, y - 14);
      let def = oi.get(b.design),
        txt = a.state === `tele` ? def.labels[BOSS_MOVES[a.move].label] : a.state === `rec` ? `Vulnerável!` : ``;
      this.bossMove.setText(txt).setColor(a.state === `rec` ? `#7fd18a` : uh(glow)).setPosition(W / 2, y + 26);
    }
    buildHudExtras() {
      this.hudKillIcon = this.add.image(0, 0, `icones`, icone(`misc`, 5)).setScale(0.8);
      this.hudCoinIcon = this.add.image(0, 0, `icones`, icone(`misc`, 4)).setScale(0.8);
      this.hudF = this.add.text(0, 0, `F`, { ...ah, fontSize: `10px`, fontStyle: `bold`, color: `#ffffff` }).setOrigin(0.5);
      this.bossName = this.add.text(0, 0, ``, { ...ah, fontSize: `15px`, fontStyle: `bold`, color: `#ffd9c2` }).setOrigin(0.5);
      this.bossMove = this.add.text(0, 0, ``, { ...ah, fontSize: `13px`, fontStyle: `bold` }).setOrigin(0.5);
      this.bannerTxt = this.add.text(0, 0, ``, { ...ah, fontSize: `30px`, fontStyle: `bold`, strokeThickness: 5 }).setOrigin(0.5).setVisible(!1);
      this.uiLayer.add([this.hudCoinIcon, this.hudF, this.bossName, this.bossMove, this.bannerTxt]);
      // toque: botões para o que no teclado é Q, F e E
      if (this.sys.game.device.input.touch && !this.sys.game.device.os.desktop)
        [[`Q`, `ability`], [`F`, `relic`], [`E`, `pick`]].forEach(([t, k], i) =>
          this.uiLayer.add(this.makeButton(this.scale.width - 50 - i * 72, this.scale.height - 120, 60, 60, t, () => (this.touchQueue[k] = !0))),
        );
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
      this.hudCoinIcon.setPosition(gx + 24, cyc);
      this.hudKillIcon.setPosition(kx + 24, cyc);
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
        h = 170,
        gap = 18,
        total = w * e.length + gap * (e.length - 1),
        x0 = t / 2 - total / 2 + w / 2;
      e.forEach((id, i) => {
        let u = tm.find((x) => x.id === id),
          btn = this.makeButton(x0 + i * (w + gap), n * 0.62, w, h, ``, () => this.director.chooseUpgrade(id));
        let have = this.sim.temporaryUpgrades.filter((x) => x === id).length;
        btn.add([
          this.add.image(0, -56, `icones`, icone(`glyph`, GLYPH[u?.glyph ?? `effect`])).setScale(1.25),
          this.add.text(0, 62, `${have + 1} de ${u?.max ?? 1}`, { ...ah, fontSize: `11px`, color: `#9a93b5` }).setOrigin(0.5),
          this.add
            .text(0, -18, `${i + 1} · ${u?.name ?? id}`, { ...ah, fontSize: `17px`, fontStyle: `bold`, color: `#f2c46d`, wordWrap: { width: w - 20 }, align: `center` })
            .setOrigin(0.5),
          this.add
            .text(0, 24, u?.description ?? ``, { ...ah, fontSize: `13px`, color: `#e8e0f5`, wordWrap: { width: w - 28 }, align: `center` })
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
          .text(e / 2, t * 0.32, `Descanso · horda ${n} vencida`, {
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
Continuar inicia a horda ${n + 1}.`,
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
        ),
        n.add(
          this.makeButton(e / 2, t * 0.62, 240, 52, this.sceneData.boss ? `Desistir da luta` : `Voltar à cidade`, () => {
            ((this.sim.paused = !1), this.sim.end(`returned`), this.finish());
          }),
        ),
        n.add(
          this.add
            .text(
              e / 2,
              t * 0.74,
              `${this.sceneData.boss ? `` : `XP, moedas e itens desta expedição ficam com você.\n`}WASD move · Espaço esquiva · Q habilidade · F relíquia · E pega${this.sim.classId === `reaper` ? ` · R absorve fantasmas` : ``} · H mochila`,
              { ...ah, fontSize: `13px`, color: `#b9b2d0`, align: `center`, wordWrap: { width: e * 0.8 } },
            )
            .setOrigin(0.5),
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
              this.sceneData.boss
                ? `${this.sceneData.boss.name} venceu desta vez.\nObserve os avisos no chão e ataque quando ele cansar.`
                : `Horda ${n.wave} · Nível ${n.runLevel} · Abates ${n.runKills}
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
    drawGround() {
      try {
        ARENA_MASK = makeMask(this, `exp-ground-art`, 0, 0, 1300, 1040, 0.8);
      } catch (err) {
        ARENA_MASK = null;
        console.error(err);
      }
      let ts = this.add.image(-1300, -1040, `exp-ground-art`).setOrigin(0, 0).setDepth(-1e6);
      this.worldLayer.add(ts);
      // portal: o chão pega a cor do chefe
      this.sceneData.boss && ts.setTint(mixHex(0xffffff, this.sceneData.boss.palette.accent, 0.35));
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
      t.clear();
      this.drawHazards(t);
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
      let nl = 0;
      for (let l of e.loot) {
        let q = ch(l.x, l.y),
          rc = lootHex(l.id),
          pulse = 0.5 + 0.5 * Math.sin(tm / 260 + l.y),
          key = pickIconKey(this, l.id);
        t.fillStyle(0x000000, 0.35).fillEllipse(q.sx, q.sy, 26 * q.s, 10 * q.s);
        t.fillStyle(rc, 0.12 + 0.1 * pulse).fillEllipse(q.sx, q.sy, 44 * q.s, 20 * q.s);
        t.lineStyle(2, rc, 0.4 + 0.4 * pulse).strokeEllipse(q.sx, q.sy, 32 * q.s, 13 * q.s);
        if (!key) continue;
        let im = this.lootImgs[nl] || (this.lootImgs[nl] = this.makeSprite(key, !0));
        im.setTexture(key).setVisible(!0).setPosition(q.sx, q.sy - (16 + 2 * Math.sin(tm / 220 + l.x)) * q.s).setScale(q.s * 0.95).setDepth(q.sy);
        nl++;
      }
      for (let i = nl; i < this.lootImgs.length; i++) this.lootImgs[i].setVisible(!1);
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
      let np = e.nearestPickup(),
        pk = np && { x: np.o.x, y: np.o.y, id: np.kind === `loot` ? np.o.id : null, soul: np.kind === `soul` };
      if (this.pickPrompt) {
        if (pk) {
          let q = ch(pk.x, pk.y),
            key = pk.soul ? `soulOrb` : pk.id ? pickIconKey(this, pk.id) : null;
          this.pickPrompt.setVisible(!0).setPosition(q.sx, q.sy - 22 * q.s);
          this.pickLabel.setText(`Pegar`);
          if (key) {
            this.pickIcon.setTexture(key).setScale(48 / this.textures.get(key).getSourceImage().width).setVisible(!0);
          } else {
            this.pickIcon.setVisible(!1);
          }
        } else this.pickPrompt.setVisible(!1);
      }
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
          a = m.ai,
          big = m.isBoss ? 5.2 : 2.5,
          k = q.s * big * (MON_REF / ma.size),
          now = this.time.now,
          st;
        if (m.isBoss) {
          // a pose segue o estado da luta, então dá para ler o golpe pelo corpo do chefe
          let mv = a.move && BOSS_MOVES[a.move];
          st =
            a.state === `roar`
              ? `cast`
              : a.state === `tele`
                ? mv.anim === `attack` && a.t < 0.2
                  ? `attack`
                  : `cast`
                : a.state === `act`
                  ? a.move === `charge`
                    ? `walk`
                    : `attack`
                  : a.state === `rec`
                    ? a.t > a.tMax - 0.25
                      ? `attack`
                      : `idle`
                    : moved
                      ? `walk`
                      : `idle`;
        } else {
          if (m.flash > 0) im.hurtUntil = now + 260;
          st = now < (im.hurtUntil || 0) ? `hurt` : m.windup > 0 || m.cooldown > ip[m.archetype].attackCooldown - 0.3 ? `attack` : moved ? `walk` : `idle`;
        }
        let key = `mon-${tid}-${st}`;
        if (im.curKey !== key) {
          im.curKey = key;
          im.play(key, !0);
        }
        m.isBoss ? im.setFlipX(m.face < 0) : Math.abs(dxs) > 0.4 && im.setFlipX(dxs < 0);
        im.lastSx = q.sx;
        im.lastSy = q.sy;
        let sx = k,
          sy = k,
          ox = 0;
        if (m.isBoss) {
          // sombra, aura da fase, tremor antes do golpe e corpo pesado quando cansa
          t.fillStyle(0, 0.4).fillEllipse(q.sx, q.sy, 120 * q.s, 38 * q.s);
          a.phase > 0 && t.lineStyle(3, e_glow(m), 0.35 + 0.25 * Math.sin(now / 160)).strokeEllipse(q.sx, q.sy, (126 + 14 * a.phase) * q.s, (44 + 6 * a.phase) * q.s);
          if (a.state === `tele`) ox = Math.sin(now / 24) * 1.6 * (1 - a.t / a.tMax);
          if (a.state === `rec`) ((sy = k * (0.96 + 0.02 * Math.sin(now / 200))), (sx = k * 1.02));
        }
        im.setVisible(!0)
          .setOrigin(0.5, ma.footY ?? 0.5)
          .setPosition(q.sx + ox, q.sy + (m.isBoss ? 6 * q.s : 0))
          .setScale(sx, sy)
          .setTint(m.frozen > 0 || m.chill > 0 ? 0x9fdcff : m.flash > 0 ? 0xff9a9a : m.burn > 0 ? 0xffb070 : m.isBoss ? (a.enraged ? 0xffb0a0 : 0xffffff) : m.horde ? 0xff7a7a : heatTint(e.wave))
          .setDepth(q.sy);
        if (m.isBoss) return;
        if (m.windup > 0) {
          let k = 1 - m.windup / m.windupMax,
            sp = ip[m.archetype];
          if (sp.kind === `melee`) {
            let rr = (sp.contactRange + m.radius + op.radius + 6) * q.s;
            (t.fillStyle(0xff3b3b, 0.1 + 0.2 * k),
              t.fillEllipse(q.sx, q.sy, rr * 2, rr * 2 * th),
              t.lineStyle(2, 0xff5555, 0.6 + 0.4 * k),
              t.strokeEllipse(q.sx, q.sy, rr * 2, rr * 2 * th));
          } else {
            // atirador: a carga brilha antes do disparo
            t.fillStyle(sp.accent, 0.25 + 0.35 * k).fillCircle(q.sx, q.sy - 14 * q.s, (4 + 10 * k) * q.s);
            t.lineStyle(1.5, sp.accent, 0.2 + 0.35 * k).lineBetween(q.sx, q.sy - 12 * q.s, q.sx + (n.sx - q.sx) * 0.4, q.sy + (n.sy - q.sy) * 0.4 - 12 * q.s);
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
        let sk = MON_ANIMS[s.soul.skin] ? s.soul.skin : BOSS_SKIN,
          mk = MON_ANIMS[sk],
          im = this.soulAllyImgs[i] || (this.soulAllyImgs[i] = this.makeSprite(monTex(sk, `walk`))),
          q = ch(s.x, s.y),
          k = q.s * 3 * (MON_REF / mk.size),
          dx = q.sx - (im.lastSx ?? q.sx);
        im.lastSx = q.sx;
        Math.abs(dx) > 0.4 && im.setFlipX(dx < 0);
        t.fillStyle(soulColorOf(s.soul), 0.25).fillEllipse(q.sx, q.sy, 70 * q.s, 24 * q.s);
        im.setVisible(!0)
          .play(`mon-${sk}-${s.atkT > 0 ? `attack` : `walk`}`, !0)
          .setOrigin(0.5, mk.footY ?? 0.6)
          .setPosition(q.sx, q.sy)
          .setScale(k)
          .setAlpha(0.85)
          .setDepth(q.sy);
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
          .setAlpha(this.sim.buffs.cloak > 0 ? 0.35 : n));
      this.sim.buffs.guard > 0 && this.gfx.lineStyle(3, 0xf2c46d, 0.7).strokeEllipse(t.sx, t.sy, 60 * t.s, 24 * t.s);
    }
    // Áreas de perigo: o contorno mostra o alcance e o preenchimento cresce até a hora do golpe.
    drawHazards(g) {
      let sim = this.sim;
      if (sim.arenaR) {
        let c = ch(0, 0),
          p = 0.5 + 0.2 * Math.sin(this.time.now / 400),
          w = (sim.arenaR + 24) * 2;
        g.lineStyle(6, sim.portalBoss.palette.accent, p).strokeEllipse(c.sx, c.sy, w, w * th, 96);
        g.lineStyle(2, sim.portalBoss.palette.glow, 0.8).strokeEllipse(c.sx, c.sy, w + 14, (w + 14) * th, 96);
      }
      for (let h of sim.hazards) {
        let k = 1 - h.t / h.tMax,
          c = h.friendly ? h.color : 0xff3b3b,
          q = ch(h.x, h.y),
          at = (r, a) => lh(q.sx + Math.cos(a) * r, q.sy + Math.sin(a) * r * th);
        if (h.shape === `line`) {
          let ux = Math.cos(h.ang),
            uy = Math.sin(h.ang),
            quad = (len) => [[0, 1], [len, 1], [len, -1], [0, -1]].map(([l, s]) => {
                let w = ch(h.x + ux * l - uy * h.w * s, h.y + uy * l + ux * h.w * s);
                return lh(w.sx, w.sy);
              });
          g.fillStyle(c, 0.14).fillPoints(quad(h.len), !0);
          g.fillStyle(c, 0.28).fillPoints(quad(h.len * k), !0);
          g.lineStyle(2, 0xffb0a0, 0.5 + 0.4 * k).strokePoints(quad(h.len), !0);
        } else if (h.shape === `cone`) {
          let fan = (r) => [lh(q.sx, q.sy), ...Array.from({ length: 13 }, (_, i) => at(r, h.ang - h.half + (i / 12) * h.half * 2))];
          g.fillStyle(c, 0.14).fillPoints(fan(h.r), !0);
          g.fillStyle(c, 0.28).fillPoints(fan(h.r * k), !0);
          g.lineStyle(2, 0xffb0a0, 0.5 + 0.4 * k).strokePoints(fan(h.r), !0);
        } else if (h.shape === `ring`) {
          let m = (h.r + h.r0) / 2,
            w = h.r - h.r0;
          g.lineStyle(w * 0.9, c, 0.12 + 0.2 * k).strokeEllipse(q.sx, q.sy, m * 2, m * 2 * th, 64);
          g.lineStyle(2, 0xffb0a0, 0.8).strokeEllipse(q.sx, q.sy, h.r0 * 2, h.r0 * 2 * th, 64).strokeEllipse(q.sx, q.sy, h.r * 2, h.r * 2 * th, 64);
        } else {
          g.fillStyle(c, 0.14).fillEllipse(q.sx, q.sy, h.r * 2, h.r * 2 * th, 48);
          g.fillStyle(c, 0.28).fillEllipse(q.sx, q.sy, h.r * 2 * k, h.r * 2 * k * th, 48);
          g.lineStyle(2, h.friendly ? c : 0xffb0a0, 0.5 + 0.4 * k).strokeEllipse(q.sx, q.sy, h.r * 2, h.r * 2 * th, 48);
        }
      }
    }
    weapon() {
      return cd(this.sim.classId);
    }
    drawProjectile(e) {
      let t = ch(e.x, e.y),
        n = t.sy - 14 * t.s,
        r = this.gfx;
      if (e.hostile)
        (r.fillStyle(e.color ?? 0xff6b3d, 0.45),
          r.fillCircle(t.sx, n, (e.radius + 5) * t.s),
          r.fillStyle(e.color ? 0xffffff : 0xffd0a0, 1),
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
      else if (e.kind === `quake`) {
        // impacto: onda que abre no chão
        let k = 1.05 - n * 0.35;
        if (e.shape === `cone`) {
          let pts = [lh(r.sx, r.sy), ...Array.from({ length: 13 }, (_, i) => {
              let a = e.angle - e.halfArc + (i / 12) * e.halfArc * 2;
              return lh(r.sx + Math.cos(a) * e.radius * k, r.sy + Math.sin(a) * e.radius * k * th);
            })];
          t.fillStyle(e.color, 0.55 * n).fillPoints(pts, !0);
        } else {
          e.shape === `ring` || t.fillStyle(e.color, 0.45 * n).fillEllipse(r.sx, r.sy, e.radius * 2 * k, e.radius * 2 * k * th, 48);
          t.lineStyle(8 * n, 0xffffff, 0.8 * n).strokeEllipse(r.sx, r.sy, e.radius * 2 * k, e.radius * 2 * k * th, 48);
        }
      } else if (e.kind === `bolt`) {
        let q = ch(e.x2, e.y2),
          pts = Array.from({ length: 6 }, (_, i) => lh(r.sx + ((q.sx - r.sx) * i) / 5 + (i % 5 ? (Math.random() - 0.5) * 22 : 0), r.sy - 14 + ((q.sy - r.sy) * i) / 5 + (i % 5 ? (Math.random() - 0.5) * 22 : 0)));
        t.lineStyle(6, e.color, 0.4 * n).strokePoints(pts);
        t.lineStyle(2, 0xffffff, n).strokePoints(pts);
      } else if (e.kind === `burst`) {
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
        k = q.s * (d.big ? 5.2 : 2.5) * (MON_REF / ma.size),
        c = this.add
          .sprite(q.sx, q.sy, monTex(d.typeId, `death`), 0)
          .setOrigin(0.5, ma.footY ?? 0.5)
          .setScale(k)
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
    scene: [uf, np, dh],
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
          relicId: e.relicId,
          boss: e.boss,
          onEnd: e.onEnd,
        };
        this.switchTo(`expedition`, t);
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
