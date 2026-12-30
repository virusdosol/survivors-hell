// Abre o game.js inteiro no Node, sem navegador, e devolve o que for pedido pelo nome.
// Uso: const X = require('./carrega_jogo')(['sf', 'dm', 'ea'], { localStorage });
// Vai até antes de `i_()`, a função que cria o jogo do Phaser: tem as regras, a sessão e as aventuras, mas nada é desenhado.
const fs = require('fs'), vm = require('vm'), path = require('path');
const RAIZ = path.join(__dirname, '../src/game');
const junta = (f) =>
  fs.readFileSync(path.join(RAIZ, f), 'utf8').replace(/^import \{([^}]*)\} from "\.\/([\w-]+\.js)";\n/gm, (_, n, g) => `const {${n}}=(()=>{${junta(g).replace(/^export /gm, '')}\nreturn {${n}}})();\n`);
module.exports = (nomes, extra = {}) => {
  let s = junta('game.js');
  s = s.slice(0, s.indexOf('function i_(e)')).replace(/\(function \(\) \{\n  let e = document\.createElement\(`link`\)[\s\S]*?\n\}\)\(\);\n/, '');
  s += `;globalThis.X={${nomes.join(',')}};globalThis.X.poeMascara=(m)=>(ARENA_MASK=m);globalThis.X.poeSim=(s)=>(ACTIVE_SIM=s);`;
  // responde a qualquer coisa que o código peça da página ou do Phaser
  const nada = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === 'prototype' ? {} : nada), apply: () => nada, construct: () => ({}) });
  const w = {
    location: { search: '', protocol: 'file:' }, navigator: { userAgent: '', maxTouchPoints: 0 }, matchMedia: () => ({ matches: false }), devicePixelRatio: 1,
    console, Math, process, performance, URL, URLSearchParams, setTimeout: () => 0, clearTimeout: () => {}, requestAnimationFrame: () => 0, Image: function () {}, HTMLElement: class {}, document: nada,
    localStorage: undefined, innerWidth: 1280, innerHeight: 720, addEventListener: () => {}, dispatchEvent: () => {}, fetch: () => {},
    Phaser: { Scene: class {}, GameObjects: { Container: class {}, Graphics: class {} }, Math: nada, Textures: nada, Input: nada, Scale: nada, Scenes: nada, AUTO: 0 },
    ...extra,
  };
  w.window = w.globalThis = w;
  vm.createContext(w);
  vm.runInContext(s, w, { filename: 'game.js' });
  return w.X;
};
// `localStorage` de mentira. `cheio` faz a gravação falhar, como num aparelho sem espaço.
module.exports.guarda = (dados = {}) => {
  const m = new Map(Object.entries(dados));
  return { m, cheio: false, gravou: 0, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem(k, v) { if (this.cheio) throw Error('QuotaExceededError'); this.gravou++; m.set(k, String(v)); }, removeItem: (k) => void m.delete(k) };
};
