import { criaAventura } from "./aventura.js";
import { criaVale } from "./vale.js";
import { criaCastelo } from "./castelo.js";
import { ICO_ACAO } from "./icones-acao.js";
import { toca, preparaSom, volumeSom, poeVolume, criaOuvido, criaPassos } from "./som.js";
import { perfilNovo, lePerfil, retratoValido, ALMAS_GUARDADAS, MOCHILA } from "./perfil.js";
import { CONTA_ESPACOS, leConta, gravaConta, contaHistoria, apagaConta, novoUid, copiaSuspeita, semBancoDaConta, textoSelado, seloCerto, carimbo, deCasa } from "./conta.js";
import { ASC_HP, ASC_DANO, ASC_ALVO, iniciaAsc, tickAsc, defesaAsc, seguraQueda, drawAsc } from "./ascensao.js";
import { HABS_NOVAS, tickHabs, seguraGolpe, caiu, pontaIrma } from "./habilidades.js";
import { BASE, MAE, CLASSES, INICIAIS, ARVORE, PASSIVAS, GRAUS, NIVEL_GRAU, caminhoDe, raizDe, grauDe, filhasDe, CHAVE_CLASSE, LIBERA, trancaDe, classeAberta, potencia, recarga, habsDoCaminho, maxHab, nivelHab, pontosGastos, pontosLivres, historiaFeita, travaHab, somaPassivas, distribui, arrumaHabil, opcoes, podeRenascer } from "./classes.js";
import { PROVAS, BRASAS, PIRAS, ordemPiras, provaNova, brasasDe, etapaDa, abertaEm, provaFeita, passosDaProva, resumoDa, falaDoCalado, defRito, versos, iniciaRito, tickRito, defesaRito, drawRito } from "./limiar.js";
import { VILA_ARTE } from "./vila-arte.js";
import { BICHOS, GENTE } from "./castelo-bichos.js";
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
  weapon: { vanguard: { str: 6 }, reaper: { str: 3.6, agi: 3 }, arcanist: { int: 6.6 }, archer: { str: 3, agi: 3.5 } },
};
const DROP_LEVEL = [0, 2, 4, 6, 8]; // drop de tier 1 a 5 equivale a estes níveis da loja
const ACC_LEVEL = [0, 2, 4, 6, 8, 9];
// Item de chefe começa acima do melhor da loja (nível 9) e custa bem mais. Além dos atributos, traz bônus em % (`mods`) e um dom.
const bossLevel = (n) => 10.5 + 0.35 * (n - 1);
const BOSS_W = {
  helmet: { vit: 3.4, str: 1.2, agi: 1.2, int: 1.2 },
  armor: { vit: 6.4, str: 1.2, agi: 1.2, int: 1.2 },
  relic: { str: 2.4, agi: 2.4, int: 2.4, vit: 2.6 },
  weapon: { vanguard: { str: 7.4, vit: 1.8 }, reaper: { str: 4.5, agi: 3.8, vit: 1.4 }, arcanist: { int: 8.2, vit: 1.6 }, archer: { str: 3.8, agi: 4.3, vit: 1.4 } },
};
const BOSS_PRECO = 1.5; // sobre a curva de preço comum
// Por portão (1 a 10): bônus do elmo, da armadura e da arma. Valores do portão 1; crescem 7% por portão.
const BOSS_MODS = [
  { helmet: { defensePct: 10, cooldownReductionPct: 6 }, armor: { maxHpPct: 10, defensePct: 10 }, weapon: { damagePct: 14, critChancePct: 5 } },
  { helmet: { cooldownReductionPct: 9, maxHpPct: 6 }, armor: { maxHpPct: 9, lifestealPct: 1 }, weapon: { damagePct: 12, rangePct: 10 } },
  { helmet: { critChancePct: 6, dashCooldownReductionPct: 10 }, armor: { dashCooldownReductionPct: 12, damagePct: 6 }, weapon: { attackSpeedPct: 10, critChancePct: 6 } },
  { helmet: { critChancePct: 7, damagePct: 5 }, armor: { defensePct: 14, critChancePct: 3 }, weapon: { critChancePct: 8, damagePct: 10 } },
  { helmet: { attackSpeedPct: 9, critChancePct: 4 }, armor: { attackSpeedPct: 7, maxHpPct: 7 }, weapon: { attackSpeedPct: 12, damagePct: 9 } },
  { helmet: { lifestealPct: 1, maxHpPct: 7 }, armor: { maxHpPct: 12, lifestealPct: 1 }, weapon: { damagePct: 12, lifestealPct: 1.2 } },
  { helmet: { damagePct: 8, maxHpPct: 5 }, armor: { damagePct: 7, maxHpPct: 9 }, weapon: { damagePct: 17, effectChancePct: 5 } },
  { helmet: { maxHpPct: 10, defensePct: 9 }, armor: { maxHpPct: 13, defensePct: 12 }, weapon: { damagePct: 14, maxHpPct: 7 } },
  { helmet: { cooldownReductionPct: 10, damagePct: 6 }, armor: { cooldownReductionPct: 9, defensePct: 11 }, weapon: { damagePct: 14, cooldownReductionPct: 8 } },
  { helmet: { damagePct: 9, critChancePct: 5, maxHpPct: 6 }, armor: { maxHpPct: 12, defensePct: 12, damagePct: 6 }, weapon: { damagePct: 16, attackSpeedPct: 8, critChancePct: 5 } },
];
const RELIC_MODS = { damagePct: 6, maxHpPct: 6, cooldownReductionPct: 5 };
const bossMods = (slot, n) => Object.fromEntries(Object.entries(slot === `relic` ? RELIC_MODS : BOSS_MODS[n - 1][slot]).map(([k, v]) => [k, Math.round(v * (1 + 0.07 * (n - 1)) * 10) / 10]));
// Dom de cada arma e de cada armadura de chefe. O efeito está em `donArma` e `donFerido`/`tickDons` da simulação.
const DONS = {
  weapon: [
    [`Rebites Vivos`, `A cada 5 ataques, 10 rebites voam para todos os lados`],
    [`Maré Cortante`, `A cada 4 ataques, uma onda atravessa a fila e deixa lento`],
    [`Eco Cruel`, `25% de chance de o ataque se repetir com 80% do dano`],
    [`Estilhaçar`, `Quem morre explode em 5 cacos de vidro`],
    [`Ira do Céu`, `A cada 5 ataques, um raio salta por 6 inimigos`],
    [`Colheita de Raízes`, `A cada 6 ataques, raízes prendem e ferem 5 inimigos`],
    [`Rastro de Brasa`, `O golpe deixa o chão em chamas sob o alvo`],
    [`Fileira de Ossos`, `A cada 5 ataques, uma fileira de ossos sai do chão`],
    [`Fome do Vazio`, `A cada 9 ataques, um buraco dourado suga e explode`],
    [`Queda das Estrelas`, `A cada 5 ataques, 5 estrelas caem sobre os inimigos`],
  ],
  armor: [
    [`Placa Forjada`, `A cada 20 s ganha uma barreira que anula um golpe`],
    [`Névoa Gélida`, `Ao ser ferido, congela quem está em volta (a cada 6 s)`],
    [`Passo de Eco`, `15% de chance de o golpe passar sem ferir`],
    [`Vidro Vivo`, `Ao ser ferido, solta 8 estilhaços em volta`],
    [`Contragolpe Elétrico`, `Ao ser ferido, um raio atinge 5 inimigos (a cada 3 s)`],
    [`Seiva Eterna`, `Regenera 0,8% da vida por segundo`],
    [`Pele de Brasa`, `Queima sem parar quem chega perto`],
    [`Osso Duro`, `Com menos de 40% da vida, recebe 35% menos dano`],
    [`Fluxo Dourado`, `Cada abate adianta a habilidade e a relíquia em 0,15 s`],
    [`Coração Reserva`, `Uma vez por partida, volta da morte com a vida cheia`],
  ],
};
// Três peças do mesmo chefe (elmo, armadura, arma ou relíquia) despertam o conjunto.
const CONJUNTO = { damagePct: 20, maxHpPct: 15, critChancePct: 5 };
// Itens da terceira luta: o mesmo chefe e o mesmo dom, só que mais fortes. Três peças ascendidas, de quaisquer chefes, somam `CONJUNTO_ASC`.
const ascLevel = (n) => 14.8 + 0.3 * (n - 1);
const ASC_MODS = 1.45; // sobre os bônus da peça comum do chefe
const DOM_ASC = 1.6; // força do dom ascendido
const CONJUNTO_ASC = { damagePct: 25, maxHpPct: 20, attackSpeedPct: 10 };
const ehAsc = (id) => (id ?? ``).startsWith(`asc-`);
const conjuntoAsc = (eq) => [`helmet`, `armor`, `weapon`].every((k) => ehAsc(eq?.[k]?.itemId));
const chefeDoItem = (id) => +(/^(?:boss|relic|asc)-(\d+)/.exec(id ?? ``)?.[1] ?? 0);
function conjuntoAtivo(eq) {
  let n = {};
  for (let k of [`helmet`, `armor`, `weapon`, `relic`]) {
    let c = chefeDoItem(eq?.[k]?.itemId);
    c && (n[c] = (n[c] ?? 0) + 1);
  }
  return +(Object.keys(n).find((c) => n[c] >= 3) ?? 0);
}
// Soma dos bônus em % do que está equipado.
function modsDoEquipamento(eq) {
  let t = {};
  for (let i of Object.values(eq ?? {})) for (let [k, v] of Object.entries(ea[i?.itemId]?.mods ?? {})) t[k] = (t[k] ?? 0) + v;
  if (conjuntoAtivo(eq)) for (let [k, v] of Object.entries(CONJUNTO)) t[k] = (t[k] ?? 0) + v;
  if (conjuntoAsc(eq)) for (let [k, v] of Object.entries(CONJUNTO_ASC)) t[k] = (t[k] ?? 0) + v;
  return t;
}
const donsDoEquipamento = (eq) => ({ arma: chefeDoItem(eq?.weapon?.itemId), armadura: chefeDoItem(eq?.armor?.itemId), armaAsc: ehAsc(eq?.weapon?.itemId), armaduraAsc: ehAsc(eq?.armor?.itemId) });
const MOD_TXT = {
  maxHpPct: `de vida máxima`, damagePct: `de dano`, attackSpeedPct: `de velocidade de ataque`, cooldownReductionPct: `de recarga da habilidade`, dashCooldownReductionPct: `de recarga da esquiva`,
  defensePct: `de defesa`, effectChancePct: `de chance de efeito`, critChancePct: `de crítico`, rangePct: `de alcance`, lifestealPct: `do dano vira vida`,
};
const modTxt = (k, v) => `${/Reduction/.test(k) ? `−` : `+`}${String(v).replace(`.`, `,`)}% ${MOD_TXT[k]}`;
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
// O save. A forma do perfil e o conserto de saves estragados ficam em perfil.js.
const h = `cidade-2-5d:profile`;
// Dez jogos salvos por aparelho. O 1 usa a chave antiga, então quem já jogava continua nele.
const SLOTS = 10,
  chaveSlot = (n) => (n > 1 ? `${h}:${n}` : h),
  // cópia do jogo como estava na última vez que abriu, e o texto original de um save que não deu para ler
  chaveCopia = (chave) => `${chave}#copia`,
  chaveResgate = (chave) => `${chave}#resgate`;
// As ferramentas de teste (`__survivors`, `__game`) só aparecem no computador de quem desenvolve, nunca no site.
const LOCAL = [`localhost`, `127.0.0.1`, ``].includes(globalThis.location?.hostname ?? ``);
// Recomeço geral: a versão 3 do save apaga todos os jogos de antes dela, o banco da conta e as classes liberadas, uma vez por aparelho. Só o progresso sai; as preferências ficam.
// Devolve se havia algum jogo guardado, para a tela de entrada avisar.
const EPOCA = `3`;
const RECOMECOU = (() => {
  let l = g(),
    havia = !1;
  if (!l) return !1;
  try {
    let primeira = l.getItem(`survivors:epoca`) !== EPOCA;
    for (let n = 1; n <= SLOTS; n++)
      for (let k of [chaveSlot(n), chaveCopia(chaveSlot(n)), chaveResgate(chaveSlot(n))]) {
        let t = l.getItem(k);
        if (t === null) continue;
        let q = lePerfil(t, CLASSES);
        // depois da primeira vez, só sai o que uma aba esquecida na versão antiga ainda gravou
        if (q.ok || !(primeira || q.code === `old-version`)) continue;
        l.removeItem(k);
        havia = !0;
      }
    if (primeira) (apagaConta(), l.removeItem(`survivors:slot`), l.setItem(`survivors:epoca`, EPOCA));
  } catch {}
  return havia;
})();
// Lê um save do aparelho. Texto que não foi o jogo que gravou não vale: abre a cópia boa no lugar dele.
function leSave(texto) {
  let q = lePerfil(texto, CLASSES);
  return q.ok && !seloCerto(texto) ? { ok: !1, code: `alterado`, message: `ele foi alterado fora do jogo` } : q;
}
function slotAtual() {
  let n = Math.floor(+(g()?.getItem(`survivors:slot`) ?? 1));
  return n >= 1 && n <= SLOTS ? n : 1;
}
// Perfil guardado num slot, ou nulo se estiver vazio (ou se o jogador saiu antes de escolher o herói).
function leSlot(n) {
  let q = leSave(g()?.getItem(chaveSlot(n)) ?? ``);
  return q.ok && q.value.gender ? q.value : null;
}
// Histórias terminadas em qualquer jogo salvo abrem classes para a conta. No jogo em uso, quem avisa e registra é a tela de fim de história.
function juntaHistorias() {
  let atual = slotAtual();
  for (let n = 1; n <= SLOTS; n++) {
    let q = leSlot(n);
    if (q) for (let k of [`vale`, `castelo`]) historiaFeita(q, k) && (n !== atual || (q.festas ?? []).includes(k)) && contaHistoria(k);
  }
}
// Jogo salvo trocado por um mais velho, ou repetido em outro slot, vira cópia ao abrir.
function semDobro(p) {
  let atual = slotAtual(),
    outros = Array.from({ length: SLOTS }, (_, i) => (i + 1 === atual ? null : leSlot(i + 1))).filter(Boolean);
  return p.uid && !p.semConta && copiaSuspeita(p, outros) ? semBancoDaConta(p) : p;
}
// Há algo no slot, mas não dá para ler.
const slotEstragado = (n) => {
  let t = g()?.getItem(chaveSlot(n));
  return !!t && !leSave(t).ok;
};
function g() {
  let e;
  try {
    e = globalThis.localStorage;
    if (!e) return null;
    e.getItem(h);
  } catch {
    return null;
  }
  // aparelho sem espaço ainda lê: o jogo salvo tem que aparecer, mesmo que não dê para gravar
  return e;
}
var _ = class {
  storage;
  key;
  lastWarning = null;
  trava = !1; // ligada quando o slot foi trocado, apagado ou aberto em outra aba: nada mais pode escrever nele
  constructor(e, t = chaveSlot(slotAtual())) {
    ((this.storage = e), (this.key = t));
  }
  le(chave) {
    try {
      return this.storage?.getItem(chave) ?? null;
    } catch {
      return null;
    }
  }
  poe(chave, texto) {
    try {
      return (this.storage.setItem(chave, texto), !0);
    } catch {
      return !1;
    }
  }
  // Abre o jogo salvo. Se não der para ler, guarda o texto original e volta para a cópia da última abertura.
  load() {
    this.lastWarning = null;
    if (!this.storage) return ((this.lastWarning = `Este navegador não deixa guardar o progresso: ele vale só até fechar o jogo.`), perfilNovo());
    let texto = this.le(this.key);
    if (texto === null) return perfilNovo();
    let q = leSave(texto);
    if (q.ok) return (q.value.gender && this.poe(chaveCopia(this.key), texto), (this.contaN = q.value.contaN), q.value);
    this.poe(chaveResgate(this.key), texto);
    let c = leSave(this.le(chaveCopia(this.key)) ?? ``);
    this.lastWarning = c.ok
      ? `O jogo salvo não abriu (${q.message}). Voltamos para a cópia da última vez que você jogou.`
      : `O jogo salvo não abriu (${q.message}). Ele foi guardado: veja em Jogos salvos.`;
    return c.ok ? c.value : perfilNovo();
  }
  save(e) {
    if (this.trava) return { ok: !0, value: void 0 };
    if (!this.storage) return { ok: !1, code: `storage-unavailable`, message: `Este navegador não deixa guardar o progresso.` };
    let texto = textoSelado({ ...e, salvoEm: Date.now() });
    // sem espaço: a cópia de segurança dá lugar ao progresso de agora
    if (this.poe(this.key, texto)) {
      // quem guardou no banco da conta não pode voltar, pela cópia de segurança, a ter o que guardou
      e.contaN !== this.contaN && e.gender && (this.poe(chaveCopia(this.key), texto), (this.contaN = e.contaN));
      return { ok: !0, value: void 0 };
    }
    try {
      this.storage.removeItem(chaveCopia(this.key));
    } catch {}
    return this.poe(this.key, texto)
      ? { ok: !0, value: void 0 }
      : { ok: !1, code: `storage-failed`, message: `Não deu para salvar: falta espaço no aparelho. Baixe uma cópia em Configurações.` };
  }
};
// Cidade: tudo é medido em blocos de 64 a partir do centro da praça, em espelho. O chão, com os mesmos números, sai de
// tools/gerar_cenario.py. Cada mundo tem a sua avenida (oeste, norte, leste e sul) e cada morador, o seu pátio.
// Chão que o herói pisa na cidade, para o som dos passos. É o `bloco()` do gerador, só que separando mato, tapete e calçamento.
const pisoDaCidade = (x, y) => {
  let u = Math.floor(x / 64) + 0.5 - 17,
    v = Math.floor(y / 64) + 0.5 - 16,
    au = Math.abs(u),
    av = Math.abs(v);
  for (let [px, py] of [[-6, -5], [6, -5], [-6, 5], [6, 5]]) {
    let a = Math.abs(x / 64 - 17 - px),
      b = Math.abs(y / 64 - 16 - py);
    if (a < 1.5 && b < 1.5) return `tapete`;
    if (a < 2 && b < 2) return `pedra`;
  }
  if ((au <= 4 && av <= 4) || (av < 1 && au <= 12) || (au < 1 && av <= 11)) return `pedra`;
  for (let [mx, my] of [[-12, 0], [12, 0], [0, -11], [0, 11]]) if (Math.abs(u - mx) <= 3 && Math.abs(v - my) <= 3 && Math.abs(u - mx) + Math.abs(v - my) <= 3) return `pedra`;
  return `grama`;
};
const bl = (u, v) => [17 * 64 + u * 64, 16 * 64 + v * 64],
  // repete [u, v, …] nos lados pedidos: `x` espelha na horizontal, `y` na vertical
  espelho = (eixos, ...l) => l.flatMap(([u, v, ...r]) => [[u, v, ...r], ...(eixos.includes(`x`) ? [[-u, v, ...r]] : []), ...(eixos.includes(`y`) ? [[u, -v, ...r]] : []), ...(eixos.length > 1 ? [[-u, -v, ...r]] : [])]),
  perto = (cx, cy, l) => l.map(([u, v, ...r]) => [cx + u, cy + v, ...r]);
var CITY_MAP = {
  W: 34 * 64,
  H: 32 * 64,
  ground: "assets/city/chao.png",
  spawn: bl(0, 2.3),
  santa: bl(0, 0.6), // estátua no centro da praça
  portal: bl(0, 11.2),
  porta: bl(0, -10.6), // porta do labirinto
  vale: bl(-12, 0.5),
  castelo: bl(12, 0.5),
  trainer: bl(-6, -4.8),
  merchant: bl(6, -4.8),
  banker: bl(-6, 5.2),
  tecela: bl(6, 5.2),
  mestra: bl(0, -2.6), // na praça, de frente para quem chega
  postes: espelho(`xy`, [1.5, 4.4]).concat(espelho(`x`, [4.4, -1.4], [4.4, 1.7])).map(([u, v]) => bl(u, v)),
  // fogos-fátuos: dois por trecho da avenida e quatro em volta de cada portal
  luzes: {
    vale: perto(-12, 0, espelho(`xy`, [2.6, 1.6])).concat(espelho(`y`, [-6, 1.3], [-8, 1.3])),
    castelo: perto(12, 0, espelho(`xy`, [2.6, 1.6])).concat(espelho(`y`, [6, 1.3], [8, 1.3])),
    labirinto: perto(0, -11, espelho(`xy`, [2.6, 1.6])).concat(espelho(`x`, [1.3, -6.2])),
    expedicao: perto(0, 11, espelho(`xy`, [2.6, 1.6])).concat(espelho(`x`, [1.3, 6.2])),
  },
  // [bloco u, bloco v, folha, quadro, escala, tinta]
  pecas: [
    // jardins da cidade
    ...espelho(`x`, [2.6, -5.3, `av-grandes`, 6, 1.2], [2.6, -7.3, `av-grandes`, 6, 1.2], [2.6, 5.9, `av-grandes`, 6, 1.2], [2.6, 7.8, `av-grandes`, 6, 1.2], [8.5, -5.6, `av-grandes`, 4, 1.2], [8.6, 6.4, `av-grandes`, 4, 1.2]),
    ...espelho(`x`, ...[5.5, 6.5, 7.5].flatMap((u) => [[u, -1.6, `av-pecas`, `arbusto`, 1.7], [u, 2.4, `av-pecas`, `arbusto`, 1.7]])),
    ...espelho(`x`, [2.3, -1.5, `adornos`, 36, 2]),
    // Vale das Runas
    ...perto(-12, 0, [...espelho(`x`, [1.6, 0.4, `av-pecas`, `pedrarruna`, 1.5], [2.3, -2.1, `av-grandes`, 0, 1.4], [1.1, -3.1, `av-grandes`, 0, 1.4], [3.3, 2.5, `av-grandes`, 0, 1.2]), [-2.2, 3.1, `av-pecas`, `arbusto`, 2], [2.2, 3.1, `av-pecas`, `arbusto`, 2], [-3.4, -0.6, `av-pecas`, `monolito`, 1.5]]),
    // Castelo Carmesim
    ...perto(12, 0, [...espelho(`x`, [1.45, 0.4, `becos`, 4, 2], [2.4, -2.1, `av-grandes`, 5, 1.4], [1.1, -3.1, `av-grandes`, 5, 1.4], [3.3, 2.5, `av-grandes`, 5, 1.2], [2.2, 2.7, `av-pecas`, `lapide`, 2]), [3.4, -0.4, `av-pecas`, `caixao`, 2]]),
    // Labirinto dos chefes
    ...perto(0, -11, espelho(`x`, [1.5, 0.3, `moveis`, 0, 2], [2.6, -1.2, `moveis`, 0, 2], [1.7, 2, `braseiro`, `fogo`, 2], [3.4, 1.4, `becos`, 1, 2])),
    // Expedição
    ...perto(0, 11, espelho(`x`, [1.6, -1, `adornos`, 0, 2], [1.6, 1.5, `adornos`, 0, 2], [3.3, 0.4, `av-grandes`, 6, 1.2], [3.3, 3, `av-grandes`, 6, 1.2])),
    // pátios: pilar atrás e vaso na frente, menos no canto por onde se entra vindo da praça
    ...[[-6, -5], [6, -5], [-6, 5], [6, 5]].flatMap(([u, v]) => {
      let f = Math.sign(u) * 1.75;
      return perto(u, v, v < 0 ? [[f, -1.6, `moveis`, 1, 2], [-f, -1.6, `moveis`, 1, 2], [f, 1.8, `moveis`, 2, 1.6]] : [[f, -1.6, `adornos`, 0, 2], [f, 1.8, `moveis`, 2, 1.6], [-f, 1.8, `moveis`, 2, 1.6]]);
    }),
    ...perto(-6, -5, espelho(`x`, [1.1, -0.7, `adornos`, 4, 2], [1.25, 0.6, `moveis`, 7, 1.6])),
    ...perto(6, -5, espelho(`x`, [1.1, -0.7, `moveis`, 6, 1.6], [1.25, 0.6, `moveis`, 5, 2])),
    ...perto(-6, 5, espelho(`x`, [1.2, -0.1, `moveis`, 3, 2], [1.2, 1.2, `moveis`, 4, 2])),
    ...perto(6, 5, espelho(`x`, [1.2, -0.1, `av-pecas`, `cubo`, 2], [1.2, 1.2, `moveis`, `fogo`, 2])),
  ].map(([u, v, ...r]) => [...bl(u, v), ...r]),
  // nomes gravados na entrada de cada avenida
  rumos: [[-6.5, 0, `‹ Vale das Runas`, `#b9e3a0`], [6.5, 0, `Castelo Carmesim ›`, `#ffaca4`], [0, -5.6, `Labirinto`, `#b9c8f0`], [0, 5.6, `Expedição`, `#d3b8f5`]].map(([u, v, ...r]) => [...bl(u, v), ...r]),
};
// Labirinto dos chefes: 64 unidades do mundo por casa. # parede, . chão, , salão do chefe final, 1-9 e X portões, S entrada, b braseiro, o enfeite de beco sem saída, C o Calado, p piras mortas (na ordem de `PIRAS`).
// <labirinto> gerado por tools/gerar_labirinto.py
const LAB_MAPA = [
  `####################################################`,
  `####################################################`,
  `####################,b,,,,X,,,b,####################`,
  `####################,,,,,,,,,,,,####################`,
  `####################,,,,,,,,,,,,####################`,
  `####################,b,,,,,,,,b,####################`,
  `#########################,,#########################`,
  `#########################,,#########################`,
  `#......b..............b....#.....#.9.............b.#`,
  `#..........................#.....#.................#`,
  `#..##########..#############..#..####..#..#######..#`,
  `#........#.....#.5#...........#........#........#..#`,
  `#........#.p...#..#...........#........#........#p.#`,
  `#..####..####..#..#..################..####..#..####`,
  `#.....#..#...........#.......6#...b......7#o.#.....#`,
  `#....o#..#.o.........#o.......#...........#..#.....#`,
  `#######..##########..####..####..################..#`,
  `#...b......4#...........#.................#b.......#`,
  `#...........#...........#.................#........#`,
  `#..#..#######..#######..####..####..#..#..#..####..#`,
  `#..#o.#.....#...b.#.o#...........#..#..#.....#..#..#`,
  `#..#..#.....#.....#..#..........o#..#..#.....#o.#..#`,
  `#..####..#..####..#..####..#######..#..#######..#..#`,
  `#........#....................#b....#.....#o.......#`,
  `#........#....................#.....#.....#........#`,
  `#######..####..#######..#..#..#..####..#..####..#..#`,
  `#....2#...b.#....3#..#..#.C#..#.....#..#.....#.o#..#`,
  `#.....#.....#.....#o.#..#..#..#.....#..#.....#..#..#`,
  `#..####..#..#..####..#..####..#..#..#..####..####..#`,
  `#........#..#.....#..#.....#.....#........#.....#.o#`,
  `#........#o.#.....#..#.....#.....#........#.....#..#`,
  `#..#..#######..#..#..####..#..##########..####..####`,
  `#..#..#........#......b....#......b....#.........b.#`,
  `#..#p.#........#...........#...........#...........#`,
  `#..####..######################..#..#..#..#..####..#`,
  `#...b....#................o#.....#..#..#..#..#o.#..#`,
  `#........#.................#.....#..#.o#..#o.#..#..#`,
  `#..#..####..####..####..####..####..####..####..#..#`,
  `#..#........#.1......#....S#....8#.....#...b....#.p#`,
  `#o.#........#......o.#.....#.....#...o.#........#..#`,
  `####################################################`,
];
// </labirinto>
const LAB_CEL = 64;
const PIXEL = 2; // 1 pixel do desenho = 2 unidades do mundo
var C = { parentId: `game-root`, backgroundColor: `#0d0f1a` },
  w = { width: CITY_MAP.W, depth: CITY_MAP.H, projectionY: 1, maxRise: 40, bottomPad: 0, edgeMargin: 16 },
  T = {
    speed: 165,
    radius: 13,
    height: 46,
    dashSpeed: 520,
    dashDuration: 0.16,
    dashCooldown: 1.1,
  },
  E = { visibleWidth: 720, visibleHeight: 460, minZoom: 0.7, maxZoom: 2.4, followLerp: 0.12 },
  D = { cidade: 76, labirinto: 52 }, // alcance da tecla E; no labirinto é menor para o herói não voltar do chefe já no portão
  LAB = { w: LAB_MAPA[0].length * LAB_CEL, h: LAB_MAPA.length * LAB_CEL, braseiros: [], becos: [], portoes: {}, piras: [], calado: null, spawn: null };
LAB_MAPA.forEach((l, y) =>
  [...l].forEach((c, x) => {
    // o lugar fica no meio do corredor de duas casas, encostado na parede de cima
    let q = { x: x * LAB_CEL, y: y * LAB_CEL + 44 };
    c === `b` ? LAB.braseiros.push({ x: q.x + 32, y: y * LAB_CEL + 34 }) : c === `o` ? LAB.becos.push({ x: q.x + 32, y: y * LAB_CEL + 44 }) : c === `p` ? LAB.piras.push({ x: q.x + 32, y: y * LAB_CEL + 44 }) : c === `C` ? (LAB.calado = { x: q.x + 32, y: y * LAB_CEL + 44 }) : c === `S` ? (LAB.spawn = q) : /[1-9X]/.test(c) && (LAB.portoes[c === `X` ? 10 : +c] = q);
  }),
);
const PORTAO_FINAL_Y = 2 * LAB_CEL + 100; // o portão 10 é maior e fica sobre degraus
LAB.portoes[10].y = PORTAO_FINAL_Y;
// Pontos onde a tecla E funciona, em cada lugar.
var P = [
  { id: `main-portal`, lugar: `cidade`, label: `Portal de expedição`, x: CITY_MAP.portal[0], y: CITY_MAP.portal[1] },
  { id: `labirinto`, lugar: `cidade`, label: `Descer ao labirinto`, x: CITY_MAP.porta[0], y: CITY_MAP.porta[1] },
  { id: `vale`, lugar: `cidade`, label: `Entrar no Vale das Runas`, x: CITY_MAP.vale[0], y: CITY_MAP.vale[1] },
  { id: `castelo`, lugar: `cidade`, label: `Entrar no Castelo Carmesim`, x: CITY_MAP.castelo[0], y: CITY_MAP.castelo[1] },
  { id: `trainer`, lugar: `cidade`, label: `Treinador`, x: CITY_MAP.trainer[0], y: CITY_MAP.trainer[1] },
  { id: `mestra`, lugar: `cidade`, label: `Mestra das Classes`, x: CITY_MAP.mestra[0], y: CITY_MAP.mestra[1] },
  { id: `shop`, lugar: `cidade`, label: `Mercador`, x: CITY_MAP.merchant[0], y: CITY_MAP.merchant[1] },
  { id: `bank`, lugar: `cidade`, label: `Banco`, x: CITY_MAP.banker[0], y: CITY_MAP.banker[1] },
  { id: `tecela`, lugar: `cidade`, label: `Tecelã de Almas`, x: CITY_MAP.tecela[0], y: CITY_MAP.tecela[1] },
  { id: `saida`, lugar: `labirinto`, label: `Voltar à cidade`, x: LAB.spawn.x, y: LAB.spawn.y },
  { id: `calado`, lugar: `labirinto`, label: `O Calado`, x: LAB.calado.x, y: LAB.calado.y },
  ...LAB.piras.map((q, i) => ({ id: `pira-${i}`, lugar: `labirinto`, label: PIRAS[i].nome, x: q.x, y: q.y })),
  ...Object.entries(LAB.portoes).map(([n, q]) => ({ id: `boss-portal-${n}`, lugar: `labirinto`, label: `Portal do chefe ${n}`, x: q.x, y: q.y })),
];
function F(e, t, n, r) {
  return { x: e - n / 2, y: t - r / 2, w: n, h: r };
}
const POSTES = CITY_MAP.postes.map(([x, y]) => ({ x, y }));
// Obstáculos retangulares de cada lugar.
function R(lugar) {
  if (lugar === `labirinto`)
    return [...LAB.braseiros.map((b) => F(b.x, b.y - 6, 40, 20)), ...LAB.becos.map((b) => F(b.x, b.y - 8, 44, 18)), ...LAB.piras.map((b) => F(b.x, b.y - 6, 40, 20)), F(LAB.calado.x, LAB.calado.y - 4, 30, 18), ...Object.entries(LAB.portoes).map(([n, q]) => F(q.x, q.y - 8, +n === 10 ? 170 : 72, 16)), F(LAB.spawn.x, LAB.spawn.y - 12, 72, 16)];
  return [
    ...POSTES.map((p) => F(p.x, p.y - 7, 22, 14)),
    ...[`trainer`, `mestra`, `merchant`, `banker`, `tecela`].map((k) => F(CITY_MAP[k][0], CITY_MAP[k][1], 32, 28)),
    F(CITY_MAP.portal[0], CITY_MAP.portal[1], 40, 24),
    ...[`vale`, `castelo`].map((k) => F(CITY_MAP[k][0], CITY_MAP[k][1] - 12, 96, 20)),
    ...CITY_MAP.pecas.map(([x, y, f]) => (f === `av-grandes` ? F(x, y - 6, 26, 14) : F(x, y - 10, 44, 18))),
    F(CITY_MAP.porta[0], CITY_MAP.porta[1] - 12, 84, 20),
    F(CITY_MAP.santa[0], CITY_MAP.santa[1] - 16, 74, 34),
  ];
}
const tamanhoLugar = (lugar) => (lugar === `labirinto` ? { w: LAB.w, h: LAB.h } : { w: w.width, h: w.depth });
function z(lugar) {
  let e = w.edgeMargin,
    t = tamanhoLugar(lugar);
  return { minX: e, minY: e, maxX: t.w - e, maxY: t.h - e };
}
function B(lugar) {
  return P.filter((e) => e.lugar === lugar).map((e) => ({ id: e.id, label: e.label, x: e.x, y: e.y }));
}
function labMask() {
  let W = LAB_MAPA[0].length,
    a = new Uint8Array(W * LAB_MAPA.length);
  LAB_MAPA.forEach((l, y) => [...l].forEach((c, x) => (a[y * W + x] = c === `#` ? 0 : 255)));
  return { a, w: W, h: LAB_MAPA.length, cel: LAB_CEL, cx: LAB.spawn.x, cy: LAB.spawn.y + 40, ox: 0, oy: 0, sy: 1 };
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
const X = -1e3; // profundidade do chão
const POSTE = { scale: 2, h: 74, flameFromBase: 0.78 };
function posteMagico(e, bx, by, d, glow, add, ups) {
  add(e.add.image(bx, by, `poste`).setOrigin(0.5, 1).setScale(POSTE.scale).setDepth(d));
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
const MORADORES = [`eremita`, `mercador`, `cavaleiro`, `viking`, `kira`, `pim`, `boticaria`, `jardineiro`, `ferreiro`, `coveiro`, `mestra`];
// moradores do Vale: uma linha cada em moradores.png, na ordem de tools/gerar_herois.py
const NPCS_VALE = Object.fromEntries(MORADORES.map((k, i) => [`m-${k}`, { tex: `moradores`, fr: i * 2, anim: `morador-${i}`, esc: 2, oy: 72 / 80 }]));
const NPCS = {
  trainer: { tex: `knightIdle`, anim: `trainer-idle`, esc: 2, oy: 0.6, nome: `Treinador` },
  merchant: { tex: `vikingIdle`, anim: `merchant-idle`, esc: 1.9, oy: 0.6, nome: `Mercador` },
  banker: { tex: `koboldIdle`, anim: `banker-idle`, esc: 1.15, oy: 0.6, nome: `Banco` },
  mestra: { ...NPCS_VALE[`m-mestra`], nome: `Mestra das Classes` },
  tecela: { tex: `tecela`, esc: PIXEL, oy: 46 / 48, nome: `Tecelã de Almas` },
};
const PLACA = { fontFamily: `Cinzel, Georgia, serif`, fontSize: `12px`, color: `#d9cfe8`, stroke: `#0b0a12`, strokeThickness: 3 };
// Cidade ou labirinto: desenha tudo e devolve como atualizar e desmontar.
function en(e, lugar) {
  let r = [],
    ups = [],
    a = (o) => (r.push(o), o),
    glow = te(e),
    s = new Map(),
    calado = null,
    piras = [],
    placa = (x, y, t, d) => a(e.add.text(x, y, t, PLACA).setOrigin(0.5).setDepth(d).setResolution(2)),
    // nome do mundo e, embaixo, o estilo de jogo dele
    mundo = (x, y, nome, estilo, d) => (placa(x, y - 9, nome, d), placa(x, y + 11, estilo, d).setScale(0.78).setColor(`#c9bfa8`)),
    luz = (x, y, cor, sx, sy, alpha, d) => a(e.add.image(x, y, glow).setTint(cor).setScale(sx, sy).setAlpha(alpha).setBlendMode(l.default.BlendModes.ADD).setDepth(d));
  if (lugar === `cidade`) {
    a(e.add.image(0, 0, `city-ground-map`).setOrigin(0, 0).setScale(PIXEL).setDepth(X));
    for (let p of POSTES) posteMagico(e, p.x, p.y, p.y, glow, a, ups);
    for (let [x, y, folha, q, esc] of CITY_MAP.pecas) {
      let planta = folha === `av-grandes` || q === `arbusto`,
        im = a(e.add.sprite(x, y + 4, folha, q === `fogo` ? (folha === `moveis` ? 8 : 0) : typeof q == `string` ? base.AV_FR[q] : q).setOrigin(0.5, 1).setScale(esc).setDepth(y));
      planta && im.setTint(0xb8b2c8); // a cidade é noturna
      if (q !== `fogo`) continue;
      let ini = folha === `moveis` ? 8 : 0,
        brasa = luz(x, y - (ini ? 14 : 60), 0xff8a3a, 1.2, 1, 0.3, y + 1);
      ups.push((t) => (im.setFrame(ini + (Math.floor(t / 140 + x) & 3)), brasa.setAlpha(0.26 + 0.08 * Math.sin(t / 110 + x))));
    }
    for (let [x, y, nome, cor] of CITY_MAP.rumos) placa(x, y, nome, X + 2).setColor(cor).setAlpha(0.75);
    for (let [k, n] of Object.entries(NPCS)) {
      let [x, y] = CITY_MAP[k],
        im = a(e.add.sprite(x, y, n.tex, n.fr ?? 0).setOrigin(0.5, n.oy).setScale(n.esc).setDepth(y));
      a(e.add.ellipse(x, y + 2, 44, 14, 0x0a0612, 0.4).setDepth(y - 0.5));
      n.anim ? im.play(n.anim) : ups.push((t) => im.setPosition(x, y + Math.round(Math.sin(t / 420)) * PIXEL));
      placa(x, y - 104, n.nome, y + 2);
    }
    let [px, py] = CITY_MAP.portal,
      brilho = luz(px, py - 40, 0xa07cff, 2, 2, 0.4, py + 1);
    a(e.add.sprite(px, py - 40, `portalSwirl`, 0).setScale(PIXEL).setDepth(py).play(`portal-spin`));
    ups.push((t) => brilho.setAlpha(0.35 + 0.12 * Math.sin(t / 360)));
    mundo(px, py + 36, `Expedição`, `Hordas sem fim`, py + 2);
    // a santa, no centro da praça
    let [ax, ay] = CITY_MAP.santa;
    a(e.add.image(ax, ay, `statueImg`).setOrigin(0.5, 1).setScale(PIXEL).setDepth(ay));
    // a porta do labirinto: runas que pulsam, luz por baixo e fogos-fátuos na trilha
    let [dx, dy] = CITY_MAP.porta,
      porta = a(e.add.sprite(dx, dy, `porta`, 0).setOrigin(0.5, 1).setScale(PIXEL).setDepth(dy)),
      chama = luz(dx, dy - 46, 0x9a5cff, 1.5, 1.7, 0.2, dy + 1),
      fresta = luz(dx, dy + 8, 0xb48cff, 1.7, 0.5, 0.3, X + 1);
    ups.push((t) => {
      let k = 0.5 + 0.5 * Math.sin(t / 900);
      (porta.setFrame(Math.min(3, Math.floor(k * 4))), chama.setAlpha(0.1 + 0.2 * k), fresta.setAlpha(0.2 + 0.3 * k));
    });
    for (let [k, cor] of [[`vale`, 0xc8ff8a], [`castelo`, 0xff7a6a], [`labirinto`, 0x9ab8ff], [`expedicao`, 0xc9a6ff]])
      CITY_MAP.luzes[k].forEach((b, i) => {
        let [x, y] = bl(...b),
          f = a(e.add.sprite(x, y, `tiros`, 9).setScale(PIXEL).setTint(cor).setDepth(y + 40));
        ups.push((t) => f.setPosition(x + Math.sin(t / 1500 + i * 2) * 22, y - 30 + Math.sin(t / 900 + i * 3) * 12).setAlpha(0.45 + 0.45 * Math.sin(t / 560 + i * 1.7)));
      });
    mundo(dx, dy - 118, `Labirinto`, `Os dez chefes`, dy + 2);
    // os portais das aventuras: um arco de cipó no bosque e um portão gótico entre túmulos
    [[`vale`, 0, 0x9fe85a, `Vale das Runas`, `Aventura vista de cima`], [`castelo`, 1, 0xff3a4a, `Castelo Carmesim`, `Aventura de lado`]].forEach(([k, q, cor, nome, estilo]) => {
      let [x, y] = CITY_MAP[k],
        halo = luz(x, y - 50, cor, 2.2, 2.2, 0.3, y + 1),
        poca = luz(x, y + 10, cor, 2.6, 0.8, 0.3, X + 1);
      a(e.add.image(x, y + 4, `av-arcos`, q).setOrigin(0.5, 1).setScale(PIXEL * 1.15).setDepth(y));
      ups.push((t) => (halo.setAlpha(0.26 + 0.12 * Math.sin(t / 500 + q)), poca.setAlpha(0.28 + 0.1 * Math.sin(t / 700))));
      mundo(x, y - 164, nome, estilo, y + 2);
    });
  } else {
    a(e.add.image(0, 0, labTextura(e)).setOrigin(0, 0).setScale(PIXEL).setDepth(X));
    // escuridão em degraus que acompanha o herói
    let trevas = a(e.add.image(0, 0, trevasTextura(e)).setScale(4).setDepth(9e4));
    ups.push(() => trevas.setPosition(e.pos.x, e.pos.y - 30));
    LAB.braseiros.forEach((b, i) => {
      let im = a(e.add.sprite(b.x, b.y, `braseiro`, 0).setOrigin(0.5, 46 / 48).setScale(PIXEL).setDepth(b.y)),
        halo = luz(b.x, b.y - 60, 0xff9a4a, 2.4, 2, 0.3, 9e4 + 1),
        chao = luz(b.x, b.y, 0xff7a2a, 3, 1.4, 0.2, X + 1);
      ups.push((t) => {
        im.setFrame(Math.floor(t / 130 + i) & 3);
        let k = 0.85 + 0.15 * Math.sin(t / 90 + i * 2);
        (halo.setAlpha(0.32 * k), chao.setAlpha(0.3 * k));
      });
    });
    LAB.becos.forEach((b, i) => a(e.add.image(b.x, b.y + 4, `becos`, (i * 5 + (i >> 2)) % 6).setOrigin(0.5, 46 / 48).setScale(PIXEL).setDepth(b.y)));
    // o Calado: sempre no mesmo beco, quase apagado até a missão o acordar
    {
      let { x, y } = LAB.calado,
        n = NPCS_VALE[`m-coveiro`],
        im = a(e.add.sprite(x, y, n.tex, n.fr).setOrigin(0.5, n.oy).setScale(n.esc).setDepth(y)),
        luzinha = luz(x, y - 34, 0xb48cff, 1.3, 1.5, 0, 9e4 + 1);
      a(e.add.ellipse(x, y + 2, 40, 12, 0x0a0612, 0.5).setDepth(y - 0.5));
      calado = { im, luzinha, vivo: !1 };
      ups.push((t) => {
        im.setTint(calado.vivo ? 0xd8c8ff : 0x6a647c).setFrame(calado.vivo ? n.fr + (Math.floor(t / 620) & 1) : n.fr);
        luzinha.setAlpha(calado.vivo ? 0.22 + 0.1 * Math.sin(t / 480) : 0);
      });
    }
    LAB.piras.forEach((b, i) => {
      let im = a(e.add.sprite(b.x, b.y, `braseiro`, 0).setOrigin(0.5, 46 / 48).setScale(PIXEL).setDepth(b.y)),
        halo = luz(b.x, b.y - 60, PIRAS[i].cor, 2.6, 2.2, 0, 9e4 + 1),
        q = { acesa: !1, chama: !1 };
      piras.push(q);
      ups.push((t) => {
        im.setFrame(q.acesa ? Math.floor(t / 130 + i) & 3 : 0).setTint(q.acesa ? PIRAS[i].cor : 0x575268);
        halo.setAlpha(q.acesa ? 0.42 + 0.06 * Math.sin(t / 90 + i * 2) : q.chama ? 0.08 + 0.06 * Math.sin(t / 700 + i) : 0);
      });
    });
    a(e.add.image(LAB.spawn.x, LAB.spawn.y, `porta`, 2).setOrigin(0.5, 1).setScale(PIXEL).setDepth(LAB.spawn.y));
    placa(LAB.spawn.x, LAB.spawn.y - 104, `Saída`, 9e4 + 2);
    for (let b of ii) {
      let q = LAB.portoes[b.portal],
        fim = b.portal === 10,
        im = a(e.add.sprite(q.x, q.y + 6, fim ? `portoes` : `portais`, 0).setOrigin(0.5, 1).setScale(PIXEL).setDepth(q.y)),
        g = luz(q.x, q.y - (fim ? 90 : 44), b.palette.accent, fim ? 2.6 : 1.2, fim ? 2.6 : 1.2, 0, 9e4 + 1),
        t = placa(q.x, q.y - (fim ? 206 : 106), ``, 9e4 + 2).setAlign(`center`),
        o = {
          aberto: !1,
          pinta() {
            im.setFrame(fim ? (o.aberto ? 0 : 1) : o.aberto ? b.portal - 1 : 9 + b.portal);
            t.setText(
              `${b.portal} · ` + ({ primeira: b.name, segunda: `${b.name}\nsegunda luta`, terceira: `${b.name}\nterceira luta`, fechado: `${b.name}\nportão fechado`, vencido: `${b.name}\nvencido` }[o.estado] ?? `Selado\nvença a horda ${b.requiredWave}`),
            ).setColor(o.estado === `terceira` ? `#ffe9a0` : o.aberto ? `#f2d08a` : `#b7b0cc`);
            g.setTint(o.estado === `terceira` ? 0xffe9a0 : b.palette.accent);
            o.aberto || g.setAlpha(0);
          },
        };
      (o.pinta(), s.set(b.portal, o));
      ups.push((tm) => o.aberto && g.setAlpha(0.28 + 0.14 * Math.sin(tm / 420 + b.portal)));
    }
  }
  return {
    setPortao(n, estado) {
      let o = s.get(n);
      o && ((o.aberto = [`primeira`, `segunda`, `terceira`].includes(estado)), (o.estado = estado), o.pinta());
    },
    // Estado da missão no labirinto: se o Calado acordou e quais piras ardem.
    setProva(v) {
      if (!calado) return;
      calado.vivo = !!etapaDa(v);
      let ordem = v ? ordemPiras(v.classe) : [];
      piras.forEach((q, i) => ((q.acesa = !!v && ordem.indexOf(i) < v.piras), (q.chama = etapaDa(v) === `piras`)));
    },
    update(t) {
      for (let f of ups) f(t);
    },
    destroy() {
      for (let o of r) o.destroy();
      ((r.length = 0), (ups.length = 0));
    },
  };
}
// Chão e paredes do labirinto numa textura de 32 pixels por casa.
function labTextura(e) {
  let key = `lab-mapa`;
  if (e.textures.exists(key)) return key;
  let W = LAB_MAPA[0].length,
    H = LAB_MAPA.length,
    tex = e.textures.createCanvas(key, W * 32, H * 32),
    c = tex.getContext(),
    src = e.textures.get(`lab-ladrilhos`).getSourceImage(),
    em = (x, y) => LAB_MAPA[y]?.[x] ?? `#`,
    h = (x, y) => (Math.imul(x * 73856093, 19349663) ^ Math.imul(y * 83492791, 2654435)) >>> 0;
  c.imageSmoothingEnabled = !1;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let t = em(x, y),
        sala = (a) => a === `,` || a === `X` || (y < 6 && a === `b`),
        v = h(x, y) >>> 4,
        sul = em(x, y + 1),
        n;
      if (t === `#`) n = sul === `#` ? 14 + (v & 1) : sala(sul) ? 16 + (v & 1) : v % 9 === 0 ? 12 + (v & 1) : 8 + (v & 3);
      else n = sala(t) ? 6 + (v & 1) : v % 6;
      c.drawImage(src, n * 32, 0, 32, 32, x * 32, y * 32, 32, 32);
      let sombra = (al, ...q) => ((c.fillStyle = `rgba(6,4,12,${al})`), c.fillRect(...q));
      if (t !== `#`) {
        em(x, y - 1) === `#` && (sombra(0.5, x * 32, y * 32, 32, 4), sombra(0.25, x * 32, y * 32 + 4, 32, 4));
        em(x - 1, y) === `#` && sombra(0.3, x * 32, y * 32, 3, 32);
        em(x + 1, y) === `#` && sombra(0.3, x * 32 + 29, y * 32, 3, 32);
      }
    }
  tex.refresh();
  tex.setFilter(l.default.Textures.FilterMode.NEAREST);
  return key;
}
// Véu escuro com um círculo claro no meio, em degraus para combinar com o pixel dos sprites.
function trevasTextura(e) {
  let key = `lab-trevas`;
  if (e.textures.exists(key)) return key;
  let W = 480,
    H = 320,
    tex = e.textures.createCanvas(key, W, H),
    c = tex.getContext();
  c.fillStyle = `rgba(6,4,14,.8)`;
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = `destination-out`;
  for (let r of [96, 80, 66, 54, 44]) {
    c.fillStyle = `rgba(0,0,0,.42)`;
    for (let y = -r; y <= r; y++) {
      let L = Math.round(Math.sqrt(r * r - y * y));
      c.fillRect(W / 2 - L, H / 2 + Math.round(y * 0.8), L * 2, 1);
    }
  }
  tex.refresh();
  tex.setFilter(l.default.Textures.FilterMode.NEAREST);
  return key;
}
var rn = class {
    sprite;
    shadow;
    classId;
    constructor(e, t, n) {
      ((this.classId = t),
        ne(e),
        (this.shadow = e.add.image(0, 0, `fx-shadow`).setScale(0.55, 0.2).setAlpha(0)));
      ((this.sprite = poeHeroi(e, t)),
        this.applyPosition(n));
    }
    setClass(e, t) {
      this.classId = t;
      this.sprite.heroId = heroiDe(t);
    }
    update(e) {
      let p = ie(e.pos.x, e.pos.y),
        dx = p.x - (this.lastIx ?? p.x),
        dy = p.y - (this.lastIy ?? p.y);
      ((this.lastIx = p.x), (this.lastIy = p.y));
      // encostado num obstáculo ele não sai do lugar, mas olha para onde a tecla manda
      Math.abs(dx) + Math.abs(dy) < 0.05 && ((dx = e.facingX ?? 0), (dy = e.facingY ?? 0));
      (this.applyPosition(e.pos),
        heroUpdate(this.sprite, dx, dy, !!e.moving, undefined, e.timeMs),
        this.sprite.setAlpha(e.dashing ? 0.6 : 1));
    }
    destroy() {
      (this.sprite.destroy(), this.shadow.destroy());
    }
    applyPosition(e) {
      let n = ie(e.x, e.y),
        r = q(e.y);
      (this.shadow.setPosition(n.x, n.y).setDepth(r - 0.2),
        this.sprite.setPosition(n.x, n.y).setDepth(r + 0.1));
    }
  };
function poeHeroi(cena, cls) {
  let id = heroiDe(cls),
    sp = cena.add.sprite(0, 0, `hero-${id}`, 0).setScale(HERO.scale);
  sp.heroId = id;
  return sp;
}
function on(e, t) {
  let n = Math.hypot(e, t);
  return n < 1e-9 ? { x: 0, y: 0 } : n <= 1 ? { x: e, y: t } : { x: e / n, y: t / n };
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
  // com o celular em pé, a altura não pode aproximar demais a câmera
  let n = TOQUE && t > e ? e / 420 : Math.max(e / E.visibleWidth, t / E.visibleHeight);
  return Math.min(E.maxZoom, Math.max(E.minZoom, n));
}
function er(e, t, n) {
  let r = 1 - (1 - E.followLerp) ** (n * 60);
  return e + (t - e) * r;
}
// As classes formam uma árvore (classes.js). Há quatro tipos de arma (`CLASSES_ARMA`): as outras classes usam a da linhagem de onde
// vêm, e o Esgrimista e quem vem dele usam as espadas da Vanguarda.
const CLASSES_ARMA = [`vanguard`, `reaper`, `arcanist`, `archer`],
  armaDe = (c) => (c === BASE || raizDe(c) === `fencer` ? `vanguard` : raizDe(c)),
  serveNaClasse = (d, c) => c === BASE || !d.classRestriction || d.classRestriction === armaDe(c),
  nomesDaArma = (c) => (c === `vanguard` ? `${nr.vanguard.name}, ${nr.fencer.name} e quem vem deles` : `${nr[c].name} e quem vem dele`),
  // as que juntam almas do chão e absorvem fantasmas
  CEIFA_ALMAS = [`reaper`, `necromancer`, `deathlord`];
var tr = CLASSES,
  nr = {
    novice: { name: `Noviço`, description: `Todos começam aqui. Usa espada, foice ou cajado, aprende o básico e, no nível 25, escolhe o próprio caminho.`, accentColor: `#6fb3d9`, passiva: [`Vontade de Aprender`, { maxHpPct: 14, defensePct: 10, damagePct: 6, lifestealPct: 1.5 }] },
    vanguard: { name: `Vanguarda`, description: `Linha de frente. Golpes fortes em arco, muita vida e defesa.`, accentColor: `#c8843a`, passiva: [`Couraça`, { maxHpPct: 8, defensePct: 8, lifestealPct: 1 }] },
    reaper: { name: `Ceifador`, description: `Foice que acerta tudo ao redor. As almas dos mortos explodem ou lutam ao seu lado.`, accentColor: `#7b4fb8`, passiva: [`Sede Espectral`, { lifestealPct: 2, defensePct: 12 }] },
    arcanist: { name: `Arcanista`, description: `Projéteis de longo alcance que queimam, congelam e eletrocutam. Pouca vida.`, accentColor: `#4aa3df`, passiva: [`Afinidade Elemental`, { effectChancePct: 12, maxHpPct: 10 }] },
    archer: { name: `Arqueiro`, description: `Flechas rápidas de muito longe. Bate forte no crítico e vive de manter distância.`, accentColor: `#7fbf5a`, passiva: [`Mira Firme`, { critChancePct: 6, critDamagePct: 15, maxHpPct: 10 }] },
    fencer: { name: `Esgrimista`, description: `Estocadas velozes em linha reta. Entra e sai da luta, apara golpes e responde na hora.`, accentColor: `#d86a78`, passiva: [`Pulso Rápido`, { attackSpeedPct: 6, critChancePct: 5, maxHpPct: 8, lifestealPct: 1 }] },
    marksman: { name: `Atirador`, description: `Flechas pesadas que furam a fila, outras que fazem a curva, e uma chuva delas no meio do grupo.`, accentColor: `#e0964a`, passiva: [`Fôlego Preso`, { critChancePct: 8, critDamagePct: 20, damagePct: 10, maxHpPct: 20, defensePct: 8, lifestealPct: 1 }] },
    sharpshooter: { name: `Franco-Atirador`, description: `Duas flechas por disparo, de um lado ao outro da arena. Nada que ele enxerga está longe.`, accentColor: `#ffd35a`, passiva: [`Vista de Falcão`, { critChancePct: 10, critDamagePct: 30, damagePct: 14, maxHpPct: 18, lifestealPct: 0.8 }] },
    duelist: { name: `Duelista`, description: `Escolhe o adversário mais forte e dança em volta do resto. A capa apaga tiros e afasta a multidão.`, accentColor: `#e04a4a`, passiva: [`Sangue Quente`, { attackSpeedPct: 8, critChancePct: 6, maxHpPct: 14, defensePct: 8, lifestealPct: 1.4 }] },
    swordmaster: { name: `Mestre de Armas`, description: `Quatro espadas o seguem, e mil cortes chegam ao mesmo tempo. O florete mais rápido que existe.`, accentColor: `#c04a6a`, passiva: [`Lâmina Sem Dono`, { attackSpeedPct: 10, critChancePct: 8, damagePct: 10, maxHpPct: 20, defensePct: 14, lifestealPct: 1.8 }] },
    paladin: { name: `Paladino`, description: `Troca a espada pela lança: golpes retos que furam a fila, luz e cura.`, accentColor: `#7fa8ff`, passiva: [`Guarda Jurada`, { maxHpPct: 16, defensePct: 14, damagePct: 8, lifestealPct: 1.2 }] },
    templar: { name: `Templário`, description: `Espada e fé. A cada três golpes, uma onda sagrada atravessa os inimigos.`, accentColor: `#e8c860`, passiva: [`Voto de Aço`, { maxHpPct: 16, defensePct: 14, damagePct: 8, lifestealPct: 1.2 }] },
    hunter: { name: `Caçador`, description: `Corrente longa que fura a fila; a ponta fere mais. Rápido e certeiro.`, accentColor: `#c8503a`, passiva: [`Instinto`, { critChancePct: 10, dashCooldownReductionPct: 15, lifestealPct: 2, damagePct: 8, defensePct: 12, maxHpPct: 6 }] },
    necromancer: { name: `Necromante`, description: `Os mortos obedecem. Ergue legiões de fantasmas e faz os ossos lutarem.`, accentColor: `#5fb8a8`, passiva: [`Voz do Além`, { ghostPct: 15, lifestealPct: 2.5, damagePct: 8, defensePct: 14, maxHpPct: 10 }] },
    druid: { name: `Druida`, description: `Sementes que perseguem o alvo, raízes que prendem e cura.`, accentColor: `#6fbf4a`, passiva: [`Seiva Antiga`, { maxHpPct: 18, lifestealPct: 2, effectChancePct: 10, damagePct: 8, defensePct: 5 }] },
    elementalist: { name: `Elementalista`, description: `Fogo, gelo e trovão. Quase todo tiro queima, congela ou eletrocuta.`, accentColor: `#e8823a`, passiva: [`Sangue Elemental`, { effectChancePct: 16, damagePct: 10, maxHpPct: 14, defensePct: 5 }] },
    royal: { name: `Cavaleiro Real`, description: `O Paladino ganha um cavalo de guerra. Sem parar de andar, ele embala: corre mais, bate mais forte e atropela.`, accentColor: `#9fc0ff`, passiva: [`Montaria de Guerra`, { maxHpPct: 26, defensePct: 22, damagePct: 20, lifestealPct: 1.5, speedPct: 4 }] },
    marshal: { name: `Marechal`, description: `Comanda do meio da batalha. A onda sagrada sai a cada dois golpes e o estandarte dobra a luta a seu favor.`, accentColor: `#ffd76a`, passiva: [`Voz de Comando`, { maxHpPct: 28, defensePct: 26, damagePct: 18, attackSpeedPct: 5, lifestealPct: 1.5 }] },
    executioner: { name: `Algoz`, description: `Escolhe um nome e apaga. Corrente mais longa, críticos brutais e sentenças que não erram.`, accentColor: `#e0483a`, passiva: [`Frieza`, { critChancePct: 14, critDamagePct: 15, dashCooldownReductionPct: 20, lifestealPct: 2.5, damagePct: 18, defensePct: 16, maxHpPct: 12 }] },
    deathlord: { name: `Arauto da Morte`, description: `Veste a própria morte. A foice alcança mais, os fantasmas batem mais forte e a praga se espalha sozinha.`, accentColor: `#8fdc4a`, passiva: [`Trono Vazio`, { ghostPct: 30, lifestealPct: 3, damagePct: 18, defensePct: 20, maxHpPct: 18 }] },
    archdruid: { name: `Arquidruida`, description: `A mata inteira num corpo só. Quatro sementes por disparo, pele de árvore e espinheiros que caçam.`, accentColor: `#a8e060`, passiva: [`Coração da Floresta`, { maxHpPct: 28, lifestealPct: 2.5, effectChancePct: 12, damagePct: 18, defensePct: 10 }] },
    archmage: { name: `Arquimago`, description: `Dois tiros por vez, estrelas que caem e estrelas que morrem. O maior dano do jogo num corpo frágil.`, accentColor: `#b48aff`, passiva: [`Mente Suprema`, { effectChancePct: 22, damagePct: 22, maxHpPct: 20, defensePct: 10, cooldownReductionPct: 5 }] },
  },
  LINHAGEM = {
    archer: { weaponType: `bow`, baseWeaponItemId: `weapon_archer_short_bow`, baseAttributes: { strength: 4, agility: 6, intellect: 1, vitality: 5 } },
    fencer: { weaponType: `sword`, baseWeaponItemId: `weapon_vanguard_iron_sword`, baseAttributes: { strength: 5, agility: 4, intellect: 2, vitality: 5 } },
    novice: { weaponType: `sword`, baseWeaponItemId: `weapon_vanguard_iron_sword`, baseAttributes: { strength: 4, agility: 4, intellect: 4, vitality: 5 } },
    vanguard: { weaponType: `sword`, baseWeaponItemId: `weapon_vanguard_iron_sword`, baseAttributes: { strength: 6, agility: 3, intellect: 1, vitality: 7 } },
    reaper: { weaponType: `scythe`, baseWeaponItemId: `weapon_reaper_iron_scythe`, baseAttributes: { strength: 4, agility: 5, intellect: 2, vitality: 4 } },
    arcanist: { weaponType: `staff`, baseWeaponItemId: `weapon_arcanist_oak_staff`, baseAttributes: { strength: 1, agility: 3, intellect: 7, vitality: 5 } },
  },
  // como cada bônus se lê
  NOME_MOD = {
    maxHpPct: `de vida máxima`, damagePct: `de dano`, attackSpeedPct: `de velocidade de ataque`, cooldownReductionPct: `de recarga das habilidades`, dashCooldownReductionPct: `de recarga da esquiva`, defensePct: `de defesa`,
    effectChancePct: `de chance de efeito`, critChancePct: `de crítico`, critDamagePct: `de dano crítico`, rangePct: `de alcance`, lifestealPct: `do dano vira vida`, speedPct: `de velocidade ao andar`, ghostPct: `de dano dos fantasmas`,
  },
  leMods = (m, n = 1) =>
    Object.entries(m)
      .map(([k, v]) => `${/Reduction/.test(k) ? `−` : `+`}${String(+(v * n).toFixed(1)).replace(`.`, `,`)}${k === `defensePct` ? `` : `%`} ${NOME_MOD[k]}`)
      .join(`, `);
// O que é igual em toda a linhagem (arma e atributos de base) entra aqui, e a passiva ganha o texto.
for (let id of tr) {
  let { passiva: [name, modifiers], ...c } = nr[id];
  nr[id] = { id, ...c, ...LINHAGEM[raizDe(id)], passive: { name, description: `${leMods(modifiers)}.`, modifiers } };
}
// As habilidades que já vinham com as primeiras classes. As outras estão em habilidades.js.
const HABS_BASE = {
  vanguard_charge: { id: `vanguard_charge`, name: `Investida`, description: `Avança sem poder ser ferido, atordoa quem estiver no caminho e recebe 32% menos dano por 3 s.`, cooldownSeconds: 7, durationSeconds: 0, stunSeconds: 1.2, guardSeconds: 3, damageMultiplier: 3.2, effect: `dash-impact`, ico: [`poder`, 11] },
  reaper_spectral_whirl: { id: `reaper_spectral_whirl`, name: `Redemoinho Espectral`, description: `Todas as almas do chão explodem, ferem quem estiver em volta e viram dano para a foice, que gira por 3 s. Só as almas pegas com E viram fantasmas.`, cooldownSeconds: 9, durationSeconds: 3, damageMultiplier: 0.9, effect: `spectral-whirl`, ico: [`poder`, 10] },
  arcanist_arcane_blast: { id: `arcanist_arcane_blast`, name: `Explosão Arcana`, description: `Explode onde há mais inimigos e congela os monstros próximos por 2 s. Chefes só ficam lentos.`, cooldownSeconds: 9, durationSeconds: 0, freezeSeconds: 2, freezeRadius: 320, damageMultiplier: 4.5, effect: `arcane-explosion`, ico: [`poder`, 7] },
  paladin_charge: { id: `paladin_charge`, name: `Carga Montada`, description: `Galopa por 1,6 s sem poder ser ferido. Você guia o cavalo: ele atropela, joga longe e atordoa quem estiver na frente.`, cooldownSeconds: 9, durationSeconds: 1.6, stunSeconds: 0.9, damageMultiplier: 2.6, effect: `carga`, ico: [`habil`, 6] },
  empinar: { id: `empinar`, name: `Empinar`, description: `O cavalo empina e desce com tudo: fere e atordoa em volta por 1,3 s, cura 6% da vida e deixa você 3 s mais resistente.`, cooldownSeconds: 12, stunSeconds: 1.3, guardSeconds: 3, damageMultiplier: 2.4, raio: 165, ico: [`habil`, 7] },
  templar_ground: { id: `templar_ground`, name: `Solo Consagrado`, description: `Consagra o chão por 6 s: cura você, fere quem entrar e reduz 25% do dano recebido lá dentro.`, cooldownSeconds: 11, durationSeconds: 6, damageMultiplier: 0.75, effect: `consagrar`, ico: [`habil`, 12] },
  druid_roots: { id: `druid_roots`, name: `Abraço da Mata`, description: `Raízes prendem todos em volta por 2,2 s e ferem. Cura 12% da sua vida.`, cooldownSeconds: 10, durationSeconds: 0, damageMultiplier: 2.6, effect: `raizes`, ico: [`poder`, 13] },
  hunter_barrage: { id: `hunter_barrage`, name: `Tempestade de Adagas`, description: `Três voltas de adagas saem em todas as direções e atravessam os inimigos. Você fica intocável enquanto lança.`, cooldownSeconds: 9, durationSeconds: 0.6, damageMultiplier: 1.1, effect: `adagas`, ico: [`habil`, 16] },
};
var rr = {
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
    critDamagePct: 0,
    speedPct: 0,
    ghostPct: 0,
  },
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
      itemId: `weapon_archer_short_bow`,
      name: `Arco Curto`,
      category: `weapon`,
      rarity: `common`,
      price: 50,
      requiredClass: `archer`,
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
  for (let [cls, name] of [[`vanguard`, `Espada`], [`reaper`, `Foice`], [`arcanist`, `Cajado`], [`archer`, `Arco`]])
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
  ei = [`vanguard`, `reaper`, `arcanist`, `archer`],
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
        archer: {
          id: `${n}-weapon-archer`,
          name: t.archer,
          slot: `weapon`,
          rarity: rar,
          bossId: n,
          classId: `archer`,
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
      requiredWave: 100,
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
        archer: `Arco de Molas`,
      }),
    },
    {
      id: `boss-2`,
      portal: 2,
      requiredWave: 200,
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
        archer: `Arco de Coral`,
      }),
    },
    {
      id: `boss-3`,
      portal: 3,
      requiredWave: 300,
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
        archer: `Arco do Último Eco`,
      }),
    },
    {
      id: `boss-4`,
      portal: 4,
      requiredWave: 400,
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
        archer: `Arco de Vidro Talhado`,
      }),
    },
    {
      id: `boss-5`,
      portal: 5,
      requiredWave: 500,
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
        archer: `Arco do Trovão`,
      }),
    },
    {
      id: `boss-6`,
      portal: 6,
      requiredWave: 600,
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
        archer: `Arco de Galho Vivo`,
      }),
    },
    {
      id: `boss-7`,
      portal: 7,
      requiredWave: 700,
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
        archer: `Arco de Brasa`,
      }),
    },
    {
      id: `boss-8`,
      portal: 8,
      requiredWave: 800,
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
        archer: `Arco de Osso Branco`,
      }),
    },
    {
      id: `boss-9`,
      portal: 9,
      requiredWave: 900,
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
        archer: `Arco do Eclipse Dourado`,
      }),
    },
    {
      id: `boss-10`,
      portal: 10,
      requiredWave: 1000,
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
        archer: `Arco da Estrela Cadente`,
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
    weapon_archer_short_bow: { str: 2, agi: 2 },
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
          stackMax: 99,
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
        stackMax: 99,
        ...(t.requiredClass ? { classRestriction: t.requiredClass } : {}),
        stats: t.stats ?? ui[t.itemId] ?? {},
        price: t.price,
        unique: !1,
        ...(t.icon ? { icon: t.icon } : {}),
      };
    }
    for (let t of si) {
      let portao = +t.bossId.slice(5),
        lv = bossLevel(portao),
        n = itemStats(t.slot === `weapon` ? BOSS_W.weapon[t.classId] : BOSS_W[t.slot], lv);
      e[t.id] = {
        id: t.id,
        name: t.name,
        rarity: t.rarity,
        type: di[t.slot],
        slot: t.slot,
        stackMax: 99,
        stats: n,
        price: 0,
        value: Math.round(itemPrice(t.slot, lv) * BOSS_PRECO),
        mods: bossMods(t.slot, portao),
        don: DONS[t.slot]?.[portao - 1],
        chefe: portao,
        unique: !0,
        ...(t.classId ? { classRestriction: t.classId } : {}),
      };
      // a peça ascendida, da terceira luta
      if (t.slot === `relic`) continue;
      let id = t.id.replace(`boss-`, `asc-`),
        la = ascLevel(portao);
      e[id] = {
        ...e[t.id],
        id,
        name: `${t.name} Ascendente`,
        rarity: `divine`,
        stats: itemStats(t.slot === `weapon` ? BOSS_W.weapon[t.classId] : BOSS_W[t.slot], la),
        value: Math.round(itemPrice(t.slot, la) * BOSS_PRECO),
        mods: Object.fromEntries(Object.entries(e[t.id].mods).map(([k, v]) => [k, Math.round(v * ASC_MODS * 10) / 10])),
        asc: !0,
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
        stackMax: 99,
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
        stackMax: 99,
        stats: itemStats(ITEM_W.armor.base, lv),
        price: 0,
        value: itemPrice(`armor`, lv) * 0.5,
        unique: !1,
      };
      for (let [c, wn] of [
        [`vanguard`, `Espada`],
        [`reaper`, `Foice`],
        [`arcanist`, `Cajado`],
        [`archer`, `Arco`],
      ])
        e[`drop_weapon_${c}_${t}`] = {
          id: `drop_weapon_${c}_${t}`,
          name: `${wn} de Campanha ${tn}`,
          rarity: rar,
          type: `weapon`,
          slot: `weapon`,
          classRestriction: c,
          stackMax: 99,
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
          stackMax: 99,
          stats: itemStats(def.w, DROP_LEVEL[t - 1]),
          price: 0,
          value: itemPrice(`accessory`, DROP_LEVEL[t - 1]) * 0.5,
          unique: !1,
        };
      }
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
const HORDE_SKINS = [`slime`, `mimic`, `rat`, `bat`, `goblin`, `mushroom`, `flyingeye`, `skeleton`, `soldier`].map((id) => ({ id }));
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
// Monstros com a arte original de cada pacote. `corpo` é a altura do corpo no desenho (define a escala, para todos terem o mesmo porte),
// `lado` o tamanho do quadro, `pe` a linha dos pés, `voa` a altura do voo e `alt`/`larg` a medida do corpo, tudo em pixels do desenho.
// Cada animação é [folha, primeiro quadro, último, quadros por segundo].
function monstro(corpo, lado, pe, voa, alt, larg, an) {
  let anims = {};
  for (let [k, [file, start, end, fps]] of Object.entries(an)) anims[k] = { file, fw: lado, fh: lado, start, end, fps, loop: k === `idle` || k === `walk` };
  return { corpo, footY: (pe + voa) / lado, alt, larg, voa, anims };
}
const MON_ANIMS = {
  orc: monstro(18, 100, 59, 0, 20, 24, {
    idle: [`assets/monsters/orc-idle.png`, 0, 5, 6],
    walk: [`assets/monsters/orc-walk.png`, 0, 7, 9],
    attack: [`assets/monsters/orc-attack.png`, 0, 5, 14],
    hurt: [`assets/monsters/orc-hurt.png`, 0, 3, 12],
    death: [`assets/monsters/orc-death.png`, 0, 3, 10],
  }),
  blood: monstro(15, 100, 59, 0, 19, 22, {
    idle: [`assets/monsters/blood-idle.png`, 0, 5, 6],
    walk: [`assets/monsters/blood-walk.png`, 0, 7, 9],
    attack: [`assets/monsters/blood-attack.png`, 0, 7, 14],
    hurt: [`assets/monsters/blood-hurt.png`, 0, 3, 12],
    death: [`assets/monsters/blood-death.png`, 0, 3, 10],
  }),
  demon: monstro(20, 100, 59, 0, 22, 22, {
    idle: [`assets/monsters/demon-idle.png`, 0, 5, 6],
    walk: [`assets/monsters/demon-walk.png`, 0, 7, 9],
    attack: [`assets/monsters/demon-attack.png`, 0, 6, 14],
    hurt: [`assets/monsters/demon-hurt.png`, 0, 3, 12],
    death: [`assets/monsters/demon-death.png`, 0, 3, 10],
  }),
  soldier: monstro(21, 100, 59, 0, 22, 19, {
    idle: [`assets/monsters/soldier-idle.png`, 0, 5, 6],
    walk: [`assets/monsters/soldier-walk.png`, 0, 7, 9],
    attack: [`assets/monsters/soldier-attack.png`, 0, 5, 14],
    hurt: [`assets/monsters/soldier-hurt.png`, 0, 3, 12],
    death: [`assets/monsters/soldier-death.png`, 0, 3, 10],
  }),
  slime: monstro(18, 156, 87, 0, 20, 39, {
    idle: [`assets/monsters/slime-idle.png`, 0, 13, 6],
    walk: [`assets/monsters/slime-walk.png`, 0, 5, 9],
    attack: [`assets/monsters/slime-attack.png`, 0, 18, 14],
    hurt: [`assets/monsters/slime-hurt.png`, 0, 2, 12],
    death: [`assets/monsters/slime-death.png`, 0, 10, 10],
  }),
  mimic: monstro(28, 146, 83, 0, 28, 34, {
    idle: [`assets/monsters/mimic-walk.png`, 0, 2, 4],
    walk: [`assets/monsters/mimic-walk.png`, 0, 5, 9],
    attack: [`assets/monsters/mimic-attack.png`, 0, 13, 14],
    hurt: [`assets/monsters/mimic-hurt.png`, 0, 2, 12],
    death: [`assets/monsters/mimic-death.png`, 0, 5, 10],
  }),
  rat: monstro(19, 70, 45, 0, 20, 34, {
    idle: [`assets/monsters/rat-idle.png`, 0, 9, 6],
    walk: [`assets/monsters/rat-walk.png`, 0, 7, 9],
    attack: [`assets/monsters/rat-attack.png`, 0, 11, 14],
    hurt: [`assets/monsters/rat-hurt.png`, 0, 2, 12],
    death: [`assets/monsters/rat-death.png`, 0, 5, 10],
  }),
  bat: monstro(24, 87, 63, 8, 25, 44, {
    idle: [`assets/monsters/bat-idle.png`, 0, 10, 6],
    walk: [`assets/monsters/bat-walk.png`, 0, 10, 9],
    attack: [`assets/monsters/bat-attack.png`, 0, 10, 14],
    hurt: [`assets/monsters/bat-hurt.png`, 0, 2, 12],
    death: [`assets/monsters/bat-death.png`, 0, 3, 10],
  }),
  goblin: monstro(37, 150, 101, 0, 37, 32, {
    idle: [`assets/monsters/goblin-attack.png`, 0, 3, 5],
    walk: [`assets/monsters/goblin-attack.png`, 0, 11, 10],
    attack: [`assets/monsters/goblin-attack.png`, 0, 11, 16],
    hurt: [`assets/monsters/goblin-attack.png`, 0, 1, 14],
    death: [`assets/monsters/goblin-attack.png`, 0, 11, 8],
  }),
  mushroom: monstro(37, 150, 101, 0, 37, 27, {
    idle: [`assets/monsters/mushroom-attack.png`, 0, 3, 5],
    walk: [`assets/monsters/mushroom-attack.png`, 0, 10, 10],
    attack: [`assets/monsters/mushroom-attack.png`, 0, 10, 16],
    hurt: [`assets/monsters/mushroom-attack.png`, 0, 1, 14],
    death: [`assets/monsters/mushroom-attack.png`, 0, 10, 8],
  }),
  flyingeye: monstro(24, 150, 91, 10, 23, 28, {
    idle: [`assets/monsters/flyingeye-attack.png`, 0, 3, 5],
    walk: [`assets/monsters/flyingeye-attack.png`, 0, 5, 10],
    attack: [`assets/monsters/flyingeye-attack.png`, 0, 5, 16],
    hurt: [`assets/monsters/flyingeye-attack.png`, 0, 1, 14],
    death: [`assets/monsters/flyingeye-attack.png`, 0, 5, 8],
  }),
  skeleton: monstro(50, 150, 101, 0, 50, 38, {
    idle: [`assets/monsters/skeleton-attack.png`, 0, 3, 5],
    walk: [`assets/monsters/skeleton-attack.png`, 0, 5, 10],
    attack: [`assets/monsters/skeleton-attack.png`, 0, 5, 16],
    hurt: [`assets/monsters/skeleton-attack.png`, 0, 1, 14],
    death: [`assets/monsters/skeleton-attack.png`, 0, 5, 8],
  }),
};
// Altura, a partir do chão, por onde passam os tiros e os golpes.
const TIRO_ALT = 26,
  GOLPE_ALT = 20;
// Altura de cada monstro no mundo: [comum, chefe de horda]. O herói a pé tem perto de 96; cada bicho fica no porte que se espera dele.
const PORTE = {
  slime: [25, 100], rat: [32, 92], bat: [34, 88], flyingeye: [42, 104], mimic: [44, 118], blood: [44, 100], orc: [60, 130],
  mushroom: [62, 146], soldier: [63, 140], demon: [62, 130], goblin: [68, 150], skeleton: [86, 172],
};
const monEsc = (tid, grande) => (PORTE[tid] ? PORTE[tid][grande ? 1 : 0] / MON_ANIMS[tid].corpo : PIXEL);

// Chefes desenhados por tools/gerar_chefes.py: 26 quadros por chefe em duas linhas; pés em 108/116 da altura.
// Os nove primeiros têm quadros de 174x174 e o chefe final de 220x220.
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
  let t = i === 9 ? 220 : 174,
    q = (start, end, fps, loop = false) => ({ file, fw: t, fh: t, start, end, fps, loop });
  MON_ANIMS[`chefe${i + 1}`] = {
    footY: 108 / 116,
    alt: Math.round((84 * t) / 116),
    larg: Math.round((58 * t) / 116),
    voa: 0,
    anims: { idle: q(0, 3, 6, true), walk: q(4, 9, 9, true), cast: q(10, 12, 7), attack: q(13, 16, 12), hurt: q(17, 18, 12), death: q(19, 25, 8) },
  };
});
// Inimigos e chefes do Castelo: uma folha por bicho, de tools/gerar_gotico.py. O tamanho vem em escala, não em altura.
for (let [id, { file, fw, fh, pe, alt, larg, voa, esc, anims }] of Object.entries(BICHOS)) {
  let an = {};
  for (let [k, [start, end, fps]] of Object.entries(anims)) an[k] = { file, fw, fh, start, end, fps, loop: k === `idle` || k === `walk` };
  MON_ANIMS[id] = { corpo: alt, footY: (pe + voa) / fh, alt, larg, voa, anims: an };
  PORTE[id] = esc.map((v) => v * alt);
}
// Cores dos golpes dos chefes das aventuras (11 a 19). Eles usam os sprites de monstros e chefes que já existem.
const CHEFE_AV_COR = { 11: 0x8fe05a, 12: 0x5ac8ff, 13: 0xff8a2a, 14: 0xb48cff, 15: 0x9fc0ff, 16: 0xc05cf0, 17: 0xf2c43a, 18: 0xff4a5a, 19: 0xff2a3a, 21: 0xff7a3a, 22: 0xc8d0e8, 23: 0xff4a5a, 24: 0x9af05a, 25: 0x7ad86a, 26: 0x7ae8f0, 27: 0xb48cff, 31: 0x9fe0ff, 32: 0xf0c070, 33: 0xb8a0ff, 34: 0xffc05a, 35: 0xa8d85a, 36: 0xe07aff };
// Totem que protege os chefes: um desenho parado.
{
  let q = { file: `assets/bosses/totem.png`, fw: 48, fh: 64, start: 0, end: 0, fps: 1, loop: true };
  MON_ANIMS.totem = { footY: 62 / 64, alt: 46, larg: 26, voa: 0, anims: { idle: q, walk: q, attack: q, hurt: q } };
}
// Uma textura por folha; `monTex` é a do monstro parado.
// O nome sai do monstro e da animação, nunca do caminho: no `jogar.html` o caminho vira o código da imagem embutida.
const FOLHA_NOME = new Map();
for (let [tid, mt] of Object.entries(MON_ANIMS)) for (let [an, v] of Object.entries(mt.anims)) FOLHA_NOME.has(v.file) || FOLHA_NOME.set(v.file, `mon-${tid}-${an}`);
const folhaTex = (file) => FOLHA_NOME.get(file);
const monTex = (tid) => folhaTex(MON_ANIMS[tid].anims.idle.file);
const HORDE = {
  every: 7, // chefe a cada 7 hordas
  minionsMax: 5,
  minionRespawnSeconds: 5,
  // força do n-ésimo chefe de horda em relação ao monstro comum da mesma horda
  // o primeiro (k < 1) é a porta de entrada do jogo: mais leve, para não barrar quem ainda não tem equipamento
  // do segundo em diante o reforço cresce junto: pouco no começo, mais que o dobro do 5º em diante
  bossHpMult: (k) => (k < 1 ? 6 : (4 + 7 * k) * (1 + Math.min(1.4, 0.28 * (k - 1)))),
  bossDamageMult: (k) => (k < 1 ? 0.85 : (0.85 + 0.25 * k) * (1 + Math.min(0.4, 0.1 * (k - 1)))),
  enrageSeconds: 90,
  minionHpMult: 0.8,
  minionSpeedMult: 1.1,
  minionDamageMult: 0.8,
};
// Dificuldade da horda. Sobe rápido no começo e devagar depois, para dar tempo de chegar à horda 1000:
// 6 → 6 · 100 → 17 · 300 → 26 · 500 → 32 · 1000 → 42. Vida, dano, elites, ouro e almas usam este número, não o da horda.
const nivelHorda = (w) => (w <= 6 ? w : 6 * (w / 6) ** 0.38);
// Almas dos chefes de horda. O nível (1 a 6) dá a cor, a mesma das raridades dos itens; o tipo (`aspecto`, 1 a 9) é o monstro que a deixou.
const SOUL_RARITY = [`common`, `uncommon`, `rare`, `epic`, `legendary`, `mythic`];
const SOUL_CORES = [0xb9bcc8, 0x5fd35f, 0x4da6ff, 0xa855f7, 0xffa23a, 0xff4f7b];
const SOUL_FORCA = [1, 1.7, 2.6, 3.8, 5.4, 7.5]; // quanto o bônus do aspecto rende em cada nível
const ROMANO = [`I`, `II`, `III`, `IV`, `V`, `VI`];
const pct = (v) => `${String(Math.round(v * 10) / 10).replace(`.`, `,`)}%`;
const SOUL_ASPECTOS = [
  { id: `muralha`, name: `Muralha`, txt: (k) => `−${pct(3 * k)} de dano recebido e devolve ${pct(40 * k)} do golpe a quem bater` },
  { id: `mare`, name: `Maré`, txt: (k) => `Regenera ${pct(0.12 * k)} da vida por segundo e cura ${pct(0.8 * k)} a cada 15 abates` },
  { id: `eco`, name: `Eco`, txt: (k) => `${pct(Math.min(60, 4 * k))} de chance de o ataque se repetir com 60% do dano` },
  { id: `estilhaco`, name: `Estilhaço`, txt: (k) => `+${pct(1.5 * k)} de crítico; cada crítico solta cacos com ${pct(12 * k)} do dano` },
  { id: `tempestade`, name: `Tempestade`, txt: (k) => `A cada 7 ataques, um raio atinge 4 inimigos com ${pct(45 * k)} do dano` },
  { id: `colheita`, name: `Colheita`, txt: (k) => `Cada abate dá +${pct(0.35 * k)} de dano por 6 s (até 25 vezes)` },
  { id: `combustao`, name: `Combustão`, txt: (k) => `${pct(Math.min(70, 7 * k))} de chance de o monstro explodir ao morrer (${pct(60 + 12 * k)} do dano)` },
  { id: `ossos`, name: `Ossos`, txt: (k) => `+${pct(3.5 * k)} de vida máxima e +${pct(1.2 * k)} de dano` },
  { id: `vazio`, name: `Vazio`, txt: (k) => `Poderes, habilidade e relíquia recarregam ${pct(2.5 * k)} mais rápido; a cada 6 s um pulso atrai e fere (${pct(20 * k)} do dano)` },
];
const FUSAO_CUSTO = [300, 900, 2600, 7500, 21000]; // ouro para juntar 3 almas do nível 1, 2, 3, 4 ou 5
const soulLevel = (s) => Math.max(1, SOUL_RARITY.indexOf(s?.rarity) + 1);
// Tipo da alma (1 a 9), a posição em SOUL_TIPOS. Almas antigas eram dos chefes dos portões: cada uma vira a do monstro com o mesmo bônus.
const soulAspecto = (s) => {
  let n = s?.aspecto ?? (SOUL_TIPOS.findIndex((x) => x.id === s?.skin) + 1 || +(/^chefe(\d+)$/.exec(s?.skin ?? ``)?.[1] ?? 0));
  if (n === 10) return 8;
  if (!n) for (let ch of String(s?.id ?? ``)) n = (n * 31 + ch.charCodeAt(0)) >>> 0;
  return ((n - 1 + 9) % 9) + 1;
};
const soulTipo = (s) => SOUL_TIPOS[soulAspecto(s) - 1];
const soulNome = (s) => `Alma de ${soulTipo(s).nome} ${ROMANO[soulLevel(s) - 1]}`;
function novaAlma(nivel, aspecto, seq) {
  return { id: `soul-${Date.now().toString(36)}-${seq}`, rarity: SOUL_RARITY[nivel - 1], aspecto };
}
// Soma dos aspectos das almas equipadas: `{muralha: k, …}`.
function soulSoma(list) {
  let f = Object.fromEntries(SOUL_ASPECTOS.map((a) => [a.id, 0]));
  for (let s of list) s && (f[SOUL_ASPECTOS[soulAspecto(s) - 1].id] += SOUL_FORCA[soulLevel(s) - 1]);
  return f;
}
let ACTIVE_SIM = null;
// Celular ou tablet (dedo como ponteiro principal): a interface muda para a de toque. `?celular=1` força no computador.
const TOUCH_FORCADO = /[?&]celular=1/.test(location.search);
const TOQUE = TOUCH_FORCADO || matchMedia(`(pointer: coarse)`).matches || (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent) && navigator.maxTouchPoints > 0);
const SOUL_PRICE = { common: 150, uncommon: 550, rare: 2000, epic: 6500, legendary: 20000, mythic: 60000 };
function soulPrice(s) {
  return SOUL_PRICE[s?.rarity] ?? 10000;
}
const soulColorOf = (s) => SOUL_CORES[soulLevel(s) - 1];
// Retrato parado de um monstro ou chefe, recortado da folha dele.
function monRetrato(skin, lado) {
  let a = MON_ANIMS[skin]?.anims.idle,
    cv = document.createElement(`canvas`);
  cv.width = cv.height = lado;
  cv.className = `ico retrato`;
  if (!a) return cv;
  let img = (RETRATOS[a.file] ??= loadSheet(a.file)),
    pinta = () => {
      let cols = Math.max(1, Math.floor(img.naturalWidth / a.fw)),
        t = document.createElement(`canvas`);
      ((t.width = a.fw), (t.height = a.fh));
      let g = t.getContext(`2d`, { willReadFrequently: !0 });
      g.drawImage(img, (a.start % cols) * a.fw, Math.floor(a.start / cols) * a.fh, a.fw, a.fh, 0, 0, a.fw, a.fh);
      let d = g.getImageData(0, 0, a.fw, a.fh).data,
        x0 = a.fw, y0 = a.fh, x1 = 0, y1 = 0;
      for (let y = 0; y < a.fh; y++)
        for (let x = 0; x < a.fw; x++) d[(y * a.fw + x) * 4 + 3] > 60 && ((x0 = Math.min(x0, x)), (x1 = Math.max(x1, x)), (y0 = Math.min(y0, y)), (y1 = Math.max(y1, y)));
      let w = x1 - x0 + 1,
        h = y1 - y0 + 1,
        k = lado / Math.max(w, h),
        c = cv.getContext(`2d`);
      (k >= 1 && (k = Math.floor(k)), (c.imageSmoothingEnabled = k < 1));
      c.drawImage(t, x0, y0, w, h, Math.round((lado - w * k) / 2), Math.round(lado - h * k), Math.round(w * k), Math.round(h * k));
    };
  img.complete && img.naturalWidth ? pinta() : img.addEventListener(`load`, pinta, { once: !0 });
  return cv;
}
const RETRATOS = {};
// Dica da alma: o chefe e o golpe dele, o monstro que ele invoca e o golpe do monstro, e o bônus.
function fillSoulTip(t, s) {
  let n = soulLevel(s),
    g = soulTipo(s),
    sv = soulServo(s),
    m = SERVO_GOLPES[sv],
    asp = SOUL_ASPECTOS[soulAspecto(s) - 1],
    bloco = (im, rot, nome, golpe, txt) =>
      Z(`div`, { class: `alma-linha` }, im, Z(`div`, {}, Z(`small`, {}, rot), Z(`strong`, {}, nome), Z(`p`, {}, golpe && Z(`em`, {}, `${golpe}: `), txt)));
  let nome = Z(`strong`, { class: `tip-nome` }, soulNome(s));
  nome.style.color = colorHex(soulColorOf(s));
  t.replaceChildren(
    nome,
    Z(`small`, { class: `tip-sub` }, `Alma de chefe de horda · nível ${n} · ${RARITY_LABEL[s.rarity] ?? `Comum`}`),
    bloco(monRetrato(g.id, 56), `Chefe aliado`, `${g.nome} Colossal`, g.name, `${g.txt} (${Math.round(soulPower(s) * 100)}% do seu dano)`),
    bloco(monRetrato(sv, 56), `Invoca até ${soulQtdServos(s)}`, m.nome, m.name, m.txt),
    bloco(soulIconEl(s), `Bônus para você`, asp.name, ``, asp.txt(SOUL_FORCA[n - 1])),
  );
}
function attachSoulTip(el, s) {
  return ligaDica(el, (t) => fillSoulTip(t, s));
}
function colorHex(c) {
  return `#${((c >>> 0) & 0xffffff).toString(16).padStart(6, `0`)}`;
}
// Dano da alma aliada em relação ao golpe do herói, por nível.
const SOUL_POWER = [0.35, 0.45, 0.55, 0.7, 0.85, 1.05];
const soulPower = (s) => SOUL_POWER[soulLevel(s) - 1];
// Os 9 tipos de alma, na ordem de SOUL_ASPECTOS: o monstro, a cor e o golpe dele como chefe aliado. O número do tipo também diz
// quais golpes ele usa quando é o chefe da horda (BOSS_KIT). cd = recarga, alc = distância para golpear. O efeito está em `golpeAlma`.
const SOUL_TIPOS = [
  { id: `soldier`, nome: `Soldado`, cor: 0xaec2e0, name: `Pisada Marcial`, cd: 2, alc: 60, txt: `golpeia o chão e atordoa todos em volta` },
  { id: `slime`, nome: `Limo`, cor: 0x7fdc8a, name: `Onda de Limo`, cd: 1.9, alc: 250, txt: `lança uma onda que atravessa a fila e deixa lento` },
  { id: `goblin`, nome: `Goblin`, cor: 0xb8e05a, name: `Golpe Traiçoeiro`, cd: 1.5, alc: 420, txt: `surge atrás do alvo e golpeia duas vezes` },
  { id: `mimic`, nome: `Mímico`, cor: 0xf2c46b, name: `Cuspe de Dentes`, cd: 1.8, alc: 270, txt: `cospe cinco dentes em leque` },
  { id: `flyingeye`, nome: `Olho Voador`, cor: 0xc58cff, name: `Raio Ocular`, cd: 2, alc: 320, txt: `um raio salta por até quatro inimigos` },
  { id: `bat`, nome: `Morcego`, cor: 0xff5a6e, name: `Dança de Sangue`, cd: 1.7, alc: 80, txt: `corta em círculo e devolve vida a você` },
  { id: `mushroom`, nome: `Cogumelo`, cor: 0xffa04a, name: `Esporos Ardentes`, cd: 2.4, alc: 260, txt: `deixa o chão em brasa por três segundos` },
  { id: `skeleton`, nome: `Esqueleto`, cor: 0xe8e2d0, name: `Esporões de Osso`, cd: 2.1, alc: 260, txt: `ergue uma fileira de ossos sob os inimigos` },
  { id: `rat`, nome: `Rato`, cor: 0xc9a27a, name: `Turbilhão Faminto`, cd: 2.5, alc: 300, txt: `puxa os inimigos para um ponto e morde todos` },
];
// Golpe de cada monstro invocado pelas almas. O efeito está em `golpeServo`.
const SERVO_GOLPES = {
  slime: { nome: `Limo`, name: `Poça Ácida`, cd: 2, alc: 20, txt: `deixa ácido no chão` },
  mimic: { nome: `Mímico`, name: `Bocarra`, cd: 2.3, alc: 18, txt: `uma mordida só, com o triplo do dano` },
  rat: { nome: `Rato`, name: `Mordidas`, cd: 0.45, alc: 16, txt: `ataca muito rápido` },
  bat: { nome: `Morcego`, name: `Sugar Sangue`, cd: 1, alc: 18, txt: `cada mordida cura você` },
  goblin: { nome: `Goblin`, name: `Bomba Caseira`, cd: 2.2, alc: 170, txt: `arremessa uma bomba que explode em área` },
  mushroom: { nome: `Cogumelo`, name: `Esporos`, cd: 2.4, alc: 40, txt: `solta uma nuvem que fere e deixa lento` },
  flyingeye: { nome: `Olho Voador`, name: `Olhar Maldito`, cd: 1.2, alc: 240, txt: `dispara um orbe que persegue` },
  skeleton: { nome: `Esqueleto`, name: `Corte Largo`, cd: 1.4, alc: 24, txt: `acerta todos em volta` },
  soldier: { nome: `Soldado`, name: `Flecha Longa`, cd: 1.6, alc: 280, txt: `flecha que atravessa a fila` },
};
// Monstro que a alma invoca. Almas antigas sem essa informação ganham um fixo, tirado do aspecto.
// Almas iguais (nível, tipo e monstro) aparecem numa pilha só: `l` são as posições delas em `soulBag`.
const pilhasDeAlma = (bag, celulas = 30) => {
  let m = new Map();
  bag.forEach((s, i) => {
    if (!s) return;
    let k = `${soulLevel(s)}|${soulAspecto(s)}|${soulServo(s)}`;
    m.has(k) ? m.get(k).l.push(i) : m.set(k, { s, l: [i] });
  });
  let r = [...m.values()].sort((a, b) => soulLevel(b.s) - soulLevel(a.s) || soulAspecto(a.s) - soulAspecto(b.s));
  return [...r, ...Array.from({ length: Math.max(0, celulas - r.length) }, () => ({}))];
};
const soulServo = (s) => (SERVO_GOLPES[s?.minionSkin] ? s.minionSkin : SOUL_TIPOS[(soulAspecto(s) * 2) % 9].id);
const soulQtdServos = (s) => (soulLevel(s) >= 5 ? 4 : soulLevel(s) >= 3 ? 3 : 2);
function soulInfoText(s) {
  if (!s) return ``;
  let a = soulTipo(s),
    m = SERVO_GOLPES[soulServo(s)];
  return [soulNome(s), `${a.nome} Colossal · ${a.name}`, `Invoca ${m.nome} · ${m.name}`, SOUL_ASPECTOS[soulAspecto(s) - 1].txt(SOUL_FORCA[soulLevel(s) - 1])].join(`\n`);
}
function pickSkin(rng) {
  return HORDE_SKINS[Math.floor(rng.next() * HORDE_SKINS.length)].id;
}
// Quantos quadros tem o golpe de cada herói. Escrito por tools/gerar_herois.py.
const HERO_GOLPE = { 'novice-m': 4, 'novice-f': 4, 'vanguard-m': 4, 'vanguard-f': 6, 'reaper-m': 3, 'reaper-f': 3, 'arcanist-m': 4, 'arcanist-f': 4, 'paladin-m': 3, 'paladin-f': 7, 'templar-m': 3, 'templar-f': 6, 'hunter-m': 4, 'hunter-f': 4, 'necromancer-m': 3, 'necromancer-f': 3, 'druid-m': 4, 'druid-f': 4, 'elementalist-m': 4, 'elementalist-f': 4, 'archer-m': 4, 'archer-f': 4, 'marksman-m': 4, 'marksman-f': 4, 'sharpshooter-m': 5, 'sharpshooter-f': 5, 'fencer-m': 5, 'fencer-f': 4, 'duelist-m': 4, 'duelist-f': 4, 'swordmaster-m': 5, 'swordmaster-f': 6, 'royal-m': 6, 'royal-f': 6, 'marshal-m': 5, 'marshal-f': 4, 'executioner-m': 4, 'executioner-f': 4, 'deathlord-m': 3, 'deathlord-f': 4, 'archdruid-m': 4, 'archdruid-f': 6, 'archmage-m': 4, 'archmage-f': 4 };
// Herói: um por classe e gênero (unidades do Battle for Wesnoth, preparadas por tools/gerar_herois.py).
const HERO = {
  w: 96,
  h: 80,
  pe: 72, // linha dos pés no quadro: a posição do herói é onde ele pisa
  scale: 2.0,
  montado: { w: 160, h: 112, pe: 100 }, // quadro do Cavaleiro Real, que anda a cavalo
  // Duas linhas por herói, olhando para a direita: de frente e de costas. Em cada uma, 2 parado, 8 andando e o golpe (HERO_GOLPE). O jogo espelha.
  sheets: {
    'novice-m': `assets/hero/novice-m.png`,
    'novice-f': `assets/hero/novice-f.png`,
    'vanguard-m': `assets/hero/vanguard-m.png`,
    'vanguard-f': `assets/hero/vanguard-f.png`,
    'reaper-m': `assets/hero/reaper-m.png`,
    'reaper-f': `assets/hero/reaper-f.png`,
    'arcanist-m': `assets/hero/arcanist-m.png`,
    'arcanist-f': `assets/hero/arcanist-f.png`,
    'paladin-m': `assets/hero/paladin-m.png`,
    'paladin-f': `assets/hero/paladin-f.png`,
    'templar-m': `assets/hero/templar-m.png`,
    'templar-f': `assets/hero/templar-f.png`,
    'hunter-m': `assets/hero/hunter-m.png`,
    'hunter-f': `assets/hero/hunter-f.png`,
    'necromancer-m': `assets/hero/necromancer-m.png`,
    'necromancer-f': `assets/hero/necromancer-f.png`,
    'druid-m': `assets/hero/druid-m.png`,
    'druid-f': `assets/hero/druid-f.png`,
    'elementalist-m': `assets/hero/elementalist-m.png`,
    'elementalist-f': `assets/hero/elementalist-f.png`,
    'royal-m': `assets/hero/royal-m.png`,
    'royal-f': `assets/hero/royal-f.png`,
    'marshal-m': `assets/hero/marshal-m.png`,
    'marshal-f': `assets/hero/marshal-f.png`,
    'executioner-m': `assets/hero/executioner-m.png`,
    'executioner-f': `assets/hero/executioner-f.png`,
    'deathlord-m': `assets/hero/deathlord-m.png`,
    'deathlord-f': `assets/hero/deathlord-f.png`,
    'archdruid-m': `assets/hero/archdruid-m.png`,
    'archdruid-f': `assets/hero/archdruid-f.png`,
    'archmage-m': `assets/hero/archmage-m.png`,
    'archmage-f': `assets/hero/archmage-f.png`,
    'archer-m': `assets/hero/archer-m.png`,
    'archer-f': `assets/hero/archer-f.png`,
    'marksman-m': `assets/hero/marksman-m.png`,
    'marksman-f': `assets/hero/marksman-f.png`,
    'sharpshooter-m': `assets/hero/sharpshooter-m.png`,
    'sharpshooter-f': `assets/hero/sharpshooter-f.png`,
    'fencer-m': `assets/hero/fencer-m.png`,
    'fencer-f': `assets/hero/fencer-f.png`,
    'duelist-m': `assets/hero/duelist-m.png`,
    'duelist-f': `assets/hero/duelist-f.png`,
    'swordmaster-m': `assets/hero/swordmaster-m.png`,
    'swordmaster-f': `assets/hero/swordmaster-f.png`,
  },
  attackMs: 480,
};
const generoHeroi = () => (TIP_PROFILE?.()?.gender === `feminino` ? `f` : `m`),
  heroiDe = (cls, g = generoHeroi()) => `${HERO.sheets[`${cls}-${g}`] ? cls : `vanguard`}-${g}`;
const quadroHeroi = (id) => (id.startsWith(`royal`) ? HERO.montado : HERO);
function carregaHerois(cena) {
  for (let [id, folha] of Object.entries(HERO.sheets)) cena.load.spritesheet(`hero-${id}`, folha, { frameWidth: quadroHeroi(id).w, frameHeight: quadroHeroi(id).h });
}
const PASSO_FPS = 15;
// A sombra do herói, no fim da missão da 3ª classe: um "monstro" com a folha do próprio herói. Devolve o nome do corpo.
function sombraDoHeroi(cena, heroi) {
  let id = `eu-${heroi}`,
    m = quadroHeroi(heroi),
    n = HERO_GOLPE[heroi],
    q = (start, end, fps, loop = !1) => ({ file: HERO.sheets[heroi], fw: m.w, fh: m.h, start, end, fps, loop });
  if (!MON_ANIMS[id]) {
    MON_ANIMS[id] = { corpo: 48, footY: m.pe / m.h, alt: 48, larg: 34, voa: 0, anims: { idle: q(0, 1, 1.8, !0), walk: q(2, 9, 12, !0), cast: q(10, 10 + Math.floor(n / 2), 8), attack: q(10, 9 + n, 14), hurt: q(0, 1, 6), death: q(0, 1, 6) } };
    PORTE[id] = [96, 165];
    FOLHA_NOME.set(HERO.sheets[heroi], `hero-${heroi}`);
  }
  for (let [an, v] of Object.entries(MON_ANIMS[id].anims)) {
    let key = `mon-${id}-${an}`;
    cena.anims.exists(key) || cena.anims.create({ key, frames: cena.anims.generateFrameNumbers(`hero-${heroi}`, { start: v.start, end: v.end }), frameRate: v.fps, repeat: v.loop ? -1 : 0 });
  }
  return id;
}
function animaHerois(cena) {
  for (let id of Object.keys(HERO.sheets)) {
    let tex = `hero-${id}`,
      t = cena.textures.get(tex),
      n = HERO_GOLPE[id],
      m = quadroHeroi(id);
    for (let q of t.getFrameNames()) ((t.get(q).customPivot = !0), (t.get(q).pivotX = 0.5), (t.get(q).pivotY = m.pe / m.h));
    let cria = (nome, ini, qtd, fps, volta) =>
      cena.anims.create({ key: `ad-${id}-${nome}`, frames: cena.anims.generateFrameNumbers(tex, { start: ini, end: ini + qtd - 1 }), frameRate: fps, repeat: volta });
    let linha = t.getSourceImage().width / m.w;
    for (let [c, i] of [[``, 0], [`-c`, linha]]) {
      cria(`idle${c}`, i, 2, 1.8, -1);
      cria(`run${c}`, i + 2, 8, PASSO_FPS, -1);
      cria(`atk${c}`, i + 10, n, (n * 1000) / HERO.attackMs, 0);
    }
  }
}
// Figura do herói para os menus: o quadro parado, de frente (anda quando a opção está em foco).
function heroEl(cls, g, esc = 2) {
  let id = heroiDe(cls, g),
    el = Z(`span`, { class: `figura${quadroHeroi(id) === HERO ? `` : ` montado`}`, "aria-hidden": `true` });
  el.style.cssText = `--e:${esc};background-image:url("${HERO.sheets[id]}")`;
  return el;
}
// Lado para onde o herói olha, pelo movimento na tela, e se está de costas: subindo mais do que indo de lado, ele mostra as costas;
// descendo, a frente. Entre um e outro fica como estava, para não piscar na diagonal.
function viraHeroi(sp, dx, dy = 0) {
  if (Math.abs(dx) > 0.05) sp.setFlipX(dx < 0);
  let a = Math.abs(dx) * 0.45 + 0.05;
  dy < -a ? (sp.costas = !0) : (dy > a * 0.4 || Math.abs(dx) > Math.abs(dy) * 3.2) && (sp.costas = !1);
}
// Escolhe e toca a animação do herói (parado, andando ou golpe). `mira` = para onde vai o golpe.
// `moving` pode falhar por um quadro (tela mais rápida que a simulação, encostar na parede): só para de andar depois de 0,12 s.
function heroUpdate(sp, dx, dy, moving, attackId, now, mira) {
  let golpeando = now < (sp.heroAtkUntil || 0);
  if (moving) (golpeando || viraHeroi(sp, dx, dy), (sp.heroAnda = now));
  else moving = now - (sp.heroAnda ?? -1e9) < 120;
  if (attackId !== undefined && attackId !== sp.heroAtkSeen) {
    // golpes seguidos encurtam a animação, para cada um aparecer inteiro
    // e, andando, o golpe é mais curto, para as pernas não deslizarem paradas
    let ms = Math.max(170, Math.min(moving ? 260 : HERO.attackMs, now - (sp.heroAtkAt ?? 0)));
    ((sp.heroAtkSeen = attackId), (sp.heroAtkAt = now), (sp.heroAtkUntil = now + ms));
    // parado, ele se vira para o alvo; andando, continua virado para onde vai
    mira && !moving && viraHeroi(sp, mira.x, mira.y);
    sp.play(`ad-${sp.heroId}-atk${sp.costas ? `-c` : ``}`, !1);
    sp.anims.timeScale = HERO.attackMs / ms;
    return;
  }
  if (golpeando) return;
  let key = `ad-${sp.heroId}-${moving ? `run` : `idle`}${sp.costas ? `-c` : ``}`;
  // o passo segue o relógio: depois do golpe, continua de onde estaria
  if (sp.anims.currentAnim?.key !== key) ((sp.anims.timeScale = 1), sp.play({ key, startFrame: moving ? Math.floor((now * PASSO_FPS) / 1000) % 8 : 0 }, !0));
}
// Ícones: todos vêm de icones.png (tools/gerar_icones.py), na ordem das famílias abaixo.
const ICONES_SRC = `assets/sprites/icones.png`,
  ICONE_COLS = 20,
  ICONE_FAMILIAS = [
    [`sword`, 26], [`scythe`, 26], [`staff`, 26], [`relicario`, 10], [`orbe`, 10], [`amuleto`, 10], [`bossrelic`, 10],
    [`book`, 11], [`ring`, 11], [`amulet`, 11], [`talisman`, 11], [`bracelet`, 11], [`helmet`, 47], [`armor`, 47], [`misc`, 6], [`glyph`, 16], [`poder`, 24], [`hud`, 6], [`habil`, 19], [`classe`, 8], [`arvore`, 47], [`extra`, 12], [`bow`, 26], [`linhagem`, 28], [`divino`, 60],
  ],
  ICONE_BASE = {};
ICONE_FAMILIAS.reduce((n, [k, q]) => ((ICONE_BASE[k] = n), n + q), 0);
const icone = (fam, i = 0) => ICONE_BASE[fam] + i;
const GLYPH = { damage: 0, crit: 1, haste: 2, dash: 3, range: 4, cooldown: 5, hp: 6, defense: 7, leech: 8, effect: 9, helmet: 10, armor: 11, relic: 12, acc: 13, lock: 14, soul: 15 };
const FAM_ARMA = { novice: `sword`, vanguard: `sword`, reaper: `scythe`, arcanist: `staff`, archer: `bow`, fencer: `sword` },
  CLASS_WEAPON_FAM = Object.fromEntries(CLASSES.map((c) => [c, FAM_ARMA[raizDe(c)]]));
// arma que representa a classe; as iniciais usam a 3
const CLASS_ICO = { novice: 0, paladin: 12, templar: 8, hunter: 13, necromancer: 9, druid: 5, elementalist: 9, royal: 25, marshal: 22, executioner: 21, deathlord: 25, archdruid: 14, archmage: 25, marksman: 7, sharpshooter: 24, fencer: 6, duelist: 7, swordmaster: 18 };
const classeIco = (c, lado = 40) => icoEl(CLASS_WEAPON_FAM[c], CLASS_ICO[c] ?? 3, lado);
const loadSheet = (src) => {
  let i = new Image();
  return ((i.src = src), i);
};
const ICONES_IMG = loadSheet(ICONES_SRC),
  ICON_CACHE = {};
// Célula do item em icones.png. Cada item tem a sua.
function iconCell(id) {
  let m,
    ico = (fam, i) => ({ img: ICONES_IMG, cell: icone(fam, i), size: 32, cols: ICONE_COLS });
  if ((m = id.match(/^weapon_(\w+?)_/))) return ico(CLASS_WEAPON_FAM[m[1]], 0);
  if ((m = id.match(/^shop_weapon_(\w+)_(\d+)$/))) return ico(CLASS_WEAPON_FAM[m[1]], +m[2]);
  if ((m = id.match(/^drop_weapon_(\w+)_(\d)$/))) return ico(CLASS_WEAPON_FAM[m[1]], 10 + +m[2]);
  if ((m = id.match(/^boss-(\d+)-weapon-(\w+)$/))) return ico(CLASS_WEAPON_FAM[m[2]], 15 + +m[1]);
  if ((m = id.match(/^shop_relic_(\w+)_(\d+)$/))) return ico(m[1], +m[2] - 1);
  if ((m = id.match(/^relic-(\d+)$/))) return ico(`bossrelic`, +m[1] - 1);
  if ((m = id.match(/^shop_acc_(\w+)_(\d)$/))) return ico(m[1], +m[2] - 1);
  if ((m = id.match(/^drop_acc_(\w+)_(\d)$/))) return ico(m[1], 5 + +m[2]);
  // elmos e armaduras: 0-1 iniciais, 2-31 as três linhas da loja, 32-36 queda, 37-46 chefe
  if ((m = id.match(/^(helmet|armor)_(leather|iron|chain)$/))) return ico(m[1], m[2] === `leather` ? 0 : 1);
  if ((m = id.match(/^shop_(helmet|armor)_(\w+)_(\d+)$/)))
    return ico(m[1], 1 + { elmo: 0, capacete: 10, coroa: 20, armadura: 0, peitoral: 10, couraca: 20 }[m[2]] + +m[3]);
  if ((m = id.match(/^drop_(helmet|armor)_(\d)$/))) return ico(m[1], 31 + +m[2]);
  if ((m = id.match(/^boss-(\d+)-(helmet|armor)$/))) return ico(m[2], 36 + +m[1]);
  if ((m = id.match(/^asc-(\d+)-(helmet|armor|weapon-(\w+))$/))) return ico(`divino`, [`helmet`, `armor`, `weapon-vanguard`, `weapon-reaper`, `weapon-arcanist`, `weapon-archer`].indexOf(m[2]) * 10 + +m[1] - 1);
  let mi = [null, // célula do antigo ticket, sem uso
     `material_iron_ore`, `material_leather_scrap`, dr].indexOf(id);
  return mi >= 0 ? ico(`misc`, mi) : null;
}
function cellUrl(key, c) {
  if (ICON_CACHE[key]) return ICON_CACHE[key];
  if (!c || !c.img.complete || !c.img.naturalWidth) return null;
  let cv = document.createElement(`canvas`);
  cv.width = cv.height = 32;
  let x = cv.getContext(`2d`);
  x.imageSmoothingEnabled = !1;
  x.drawImage(c.img, (c.cell % c.cols) * c.size, Math.floor(c.cell / c.cols) * c.size, c.size, c.size, 0, 0, 32, 32);
  return (ICON_CACHE[key] = cv.toDataURL());
}
function icUrl(id) {
  return cellUrl(id, iconCell(id));
}
// <img> de uma célula de icones.png (glifos, moedas, silhuetas).
// Ícones dos poderes das aventuras: bumerangue, raízes, fada, chicote, água benta e morcegos (células já existentes).
const PODER_CEL = [45, 158, 282, 43, 92, 102];
function icoEl(fam, i = 0, size = 32, cls = ``) {
  let k = fam === `glyph` && typeof i == `string` ? GLYPH[i] : i,
    u = cellUrl(`${fam}#${k}`, { img: ICONES_IMG, cell: fam === `cel` ? k : fam === `poder` && k > 11 && k < 18 ? PODER_CEL[k - 12] : icone(fam, k), size: 32, cols: ICONE_COLS }),
    el = document.createElement(`img`);
  u && (el.src = u);
  el.width = el.height = size;
  el.alt = ``;
  el.className = `ico ${cls}`;
  return el;
}
const RARITY_LABEL = { common: `Comum`, uncommon: `Incomum`, rare: `Raro`, epic: `Épico`, legendary: `Lendário`, mythic: `Mítico`, divine: `Divino` },
  RARITY_COLOR = { common: `#d8d8d8`, uncommon: `#55dd55`, rare: `#4da6ff`, epic: `#b983ff`, legendary: `#ffa23a`, mythic: `#ff5c8a`, divine: `#ffe9a0` };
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
// Cor atrás do mapa: limpar a tela já com ela sai de graça, um retângulo por cima não.
function corDeFundo(cena, cor) {
  cena.sys.renderer.config.backgroundColor.setTo(cor >> 16, (cor >> 8) & 255, cor & 255);
}
// Tira da conta a borda transparente de cada quadro: a posição na tela é a mesma, mas a placa de vídeo pinta só o desenho.
function aparaQuadros(texturas) {
  let cv = document.createElement(`canvas`),
    c = cv.getContext(`2d`, { willReadFrequently: !0 });
  for (let k of texturas.getTextureKeys()) {
    let tx = texturas.get(k),
      nomes = tx.getFrameNames();
    // folhas dos chefes de portão ficam de fora: são grandes de ler e só há um chefe por vez
    if (nomes.length < 2 || k.startsWith(`__`) || k.includes(`chefe-`)) continue;
    let src = tx.getSourceImage(),
      W = src.width,
      H = src.height;
    ((cv.width = W), (cv.height = H), c.drawImage(src, 0, 0));
    let px = new Uint32Array(c.getImageData(0, 0, W, H).data.buffer),
      vazia = (x0, y0, w, h) => {
        for (let y = y0; y < y0 + h; y++) for (let i = y * W + x0, f = i + w; i < f; i++) if (px[i] >>> 24) return !1;
        return !0;
      };
    for (let n of nomes) {
      let f = tx.get(n),
        { cutX: X, cutY: Y, cutWidth: w, cutHeight: h } = f,
        a = 0,
        b = w,
        t = 0,
        e = h;
      while (t < h - 1 && vazia(X, Y + t, w, 1)) t++;
      while (e > t + 1 && vazia(X, Y + e - 1, w, 1)) e--;
      while (a < w - 1 && vazia(X + a, Y + t, 1, e - t)) a++;
      while (b > a + 1 && vazia(X + b - 1, Y + t, 1, e - t)) b--;
      if (b - a === w && e - t === h) continue;
      f.setSize(b - a, e - t, X + a, Y + t);
      f.setTrim(w, h, a, t, b - a, e - t);
    }
  }
}
// Ordena por profundidade. A lista muda pouco de um quadro para o outro, então inserir no lugar sai quase de graça.
function ordenaProfundidade(v) {
  for (let i = 1; i < v.length; i++) {
    let o = v[i],
      d = o._depth,
      j = i - 1;
    if (v[j]._depth <= d) continue;
    while (j >= 0 && v[j]._depth > d) ((v[j + 1] = v[j]), j--);
    v[j + 1] = o;
  }
}
const BONUS_IMG = loadSheet(`assets/sprites/bonus.png`);
// Quadro de uma folha de 32x32 como imagem.
function folhaEl(img, n, cols) {
  let i = document.createElement(`img`),
    u = cellUrl(`folha${cols}#${n}`, { img, cell: n, size: 32, cols });
  u && (i.src = u);
  ((i.width = i.height = 32), (i.alt = ``), (i.className = `ico`));
  return i;
}
// Ícone da alma: uma runa por tipo; a cor vem do nível.
const ALMAS_IMG = loadSheet(`assets/sprites/almas.png`);
const soulFrame = (s) => (soulLevel(s) - 1) * 9 + soulAspecto(s) - 1;
function soulIconEl(s) {
  let n = soulFrame(s),
    u = cellUrl(`alma#${n}`, { img: ALMAS_IMG, cell: n, size: 32, cols: 9 }),
    i = document.createElement(`img`);
  u && (i.src = u);
  i.width = i.height = 32;
  i.alt = ``;
  i.className = `ico`;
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
  t.append(line(`${SLOT_LABEL[d.slot || d.type] || ``} · ${RARITY_LABEL[rar] || rar}${d.classRestriction ? ` · ${nomesDaArma(d.classRestriction)}` : ``}`, `font-size:11px;color:#9a93b5`));
  let p = TIP_PROFILE?.(),
    cur = null;
  d.txt && t.append(line(d.txt, `margin-top:6px;max-width:230px`));
  if (p && d.slot && !o.equipped && serveNaClasse(d, p.classId)) {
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
  if (d.mods) {
    let box = line(``, `margin-top:6px;border-top:1px solid #333;padding-top:4px;color:#9fe0b0`);
    for (let [k, v] of Object.entries(d.mods)) box.append(line(modTxt(k, v)));
    d.don && box.append(line(d.asc ? `${d.don[0]} · ascendido` : d.don[0], `margin-top:5px;font-weight:bold;color:#f2c46b`), line(d.don[1], `color:#e8d9b8`));
    let on = p && conjuntoAtivo(p.equipment) === d.chefe;
    box.append(line(`Conjunto (3 peças deste chefe): ${Object.entries(CONJUNTO).map(([k, v]) => modTxt(k, v)).join(`, `)}`, `margin-top:5px;font-size:11px;color:${on ? `#7fd18a` : `#8a83a6`}`));
    d.asc && box.append(line(`Conjunto Ascendente (elmo, armadura e arma divinos): ${Object.entries(CONJUNTO_ASC).map(([k, v]) => modTxt(k, v)).join(`, `)}`, `margin-top:3px;font-size:11px;color:${p && conjuntoAsc(p.equipment) ? `#7fd18a` : `#8a83a6`}`));
    t.append(box);
  }
  let rel = ri.get(itemId);
  rel && t.append(line(`${rel.cooldown ? `${TOQUE ? `Botão Relíquia` : `Tecla F`} (recarga ${rel.cooldown}s): ` : `Passiva: `}${rel.description}`, `margin-top:6px;color:#e6b8ff;font-size:12px`));
  if (itemId === dr) t.append(line(`Prova de vitória contra um chefe. Vale um bom preço.`, `margin-top:6px;font-size:12px`));
  let sv = sellValue(itemId);
  if (o.price) t.append(line(`Preço: ${numero(o.price)} moedas`, `margin-top:6px;color:${o.poor ? `#ff7b7b` : `#f2c46b`}`));
  else if (sv) t.append(line(`Venda: ${numero(sv)} moedas${o.qty > 1 ? ` cada` : ``}`, `margin-top:6px;color:#f2c46b`));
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
// Mostra uma dica enquanto o cursor está em cima. No toque, aparece ao segurar o dedo (ou com um toque, se `toca`).
function ligaDica(el, enche, toca = !1) {
  el.enche = enche;
  if (TOQUE) {
    let t = null,
      abre = (ev) => {
        let d = itemTipEl();
        (enche(d), (d.style.display = `block`), moveTip(d, ev));
        setTimeout(() => document.addEventListener(`pointerdown`, hideItemTip, { once: !0, capture: !0 }), 0);
      };
    if (toca) return el.addEventListener(`click`, abre), el;
    el.addEventListener(`pointerdown`, (ev) => {
      t = setTimeout(() => ((el.segurou = !0), abre(ev)), 380);
    });
    for (let k of [`pointerup`, `pointercancel`, `pointerleave`]) el.addEventListener(k, () => clearTimeout(t));
    // o toque que abriu a dica não vale como clique
    el.addEventListener(`click`, (ev) => el.segurou && ((el.segurou = !1), ev.stopImmediatePropagation()), !0);
    el.addEventListener(`contextmenu`, (ev) => ev.preventDefault());
    return el;
  }
  el.addEventListener(`mouseenter`, (ev) => {
    let t = itemTipEl();
    enche(t);
    t.style.display = `block`;
    moveTip(t, ev);
  });
  el.addEventListener(`mousemove`, (ev) => moveTip(itemTipEl(), ev));
  el.addEventListener(`mouseleave`, hideItemTip);
  return el;
}
// Clique faz a ação principal e o botão direito abre as opções. No toque, um toque abre a ficha com tudo.
function ligaAcoes(el, titulo, click, menu) {
  if (TOQUE) menu && el.addEventListener(`click`, (ev) => openItemMenu(ev, titulo, menu(), el.enche));
  else {
    // sem ação principal (loja), o clique esquerdo abre as mesmas opções
    el.addEventListener(`click`, click || ((ev) => menu && openItemMenu(ev, titulo, menu())));
    menu && el.addEventListener(`contextmenu`, (ev) => openItemMenu(ev, titulo, menu()));
  }
  return el;
}
function attachItemTip(el, itemId, o = {}) {
  return ea[itemId] ? ligaDica(el, (t) => fillItemTip(t, itemId, o)) : el;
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
    case `archer`:
      return `bow`;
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
        : typeof n == `boolean`
          ? r.toggleAttribute(e, n) // disabled="false" também desliga o botão
          : r.setAttribute(e, n);
  for (let e of n) e != null && e !== !1 && r.append(typeof e == `string` ? document.createTextNode(e) : e);
  return r;
}
// Ícone de ação do HUD, em uma cor só (icones-acao.js).
function acaoEl(nome, px = 28) {
  let i = Z(`i`, { class: `ico glifo`, style: `width:${px}px;height:${px}px` });
  i.innerHTML = `<svg viewBox="0 0 512 512" aria-hidden="true">${ICO_ACAO[nome]}</svg>`;
  return i;
}
function ia(e, t, n = `primary`, r = !1) {
  let i = Z(`button`, { class: `btn btn-${n}`, type: `button`, onclick: t }, e);
  return ((i.disabled = r), i);
}
// X dos menus que ficam por cima da luta e das aventuras (os da cidade já nascem com o seu em `aa`).
const xis = (fn) => Z(`button`, { class: `panel-close`, type: `button`, "aria-label": `Fechar`, onclick: fn }, `✕`);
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
        Z(`header`, { class: `panel-header` }, Z(`i`, { class: `caveira` }), Z(`h2`, {}, t), r ? a : null),
        i,
      ),
    ),
    s = (e) => {
      // com janelas empilhadas, o Esc fecha só a de cima
      e.key === `Escape` && r && !document.querySelector(`.pergunta`) && [...document.querySelectorAll(`.panel-backdrop`)].at(-1) === o && c.close();
    },
    c = {
      root: o,
      body: i,
      close() {
        (toca(`fecha`), document.removeEventListener(`keydown`, s), o.remove(), n.onClose?.());
      },
    };
  // tocar fora da janela também fecha (o toque precisa começar e terminar fora, para não fechar o menu que acabou de abrir)
  let fora = !1;
  o.addEventListener(`pointerdown`, (e) => (fora = e.target === o));
  o.addEventListener(`click`, (e) => r && fora && e.target === o && c.close());
  return (
    a.addEventListener(`click`, () => c.close()),
    document.addEventListener(`keydown`, s),
    e.append(o),
    toca(`abre`),
    o.querySelector(`button`)?.focus(),
    c
  );
}
// Célula de item igual em todos os menus: ícone, quantidade no canto, dica no hover, clique e menu do botão direito.
function itemBox(st, o = {}) {
  let box = Z(`div`, { class: `slot slot-bare cell rar-${ea[st.itemId]?.rarity || `common`}${o.cls ? ` ${o.cls}` : ``}` }, icEl(st.itemId));
  st.quantity > 1 && box.append(Z(`small`, { class: `qty` }, `${st.quantity}`));
  attachItemTip(box, st.itemId, { qty: st.quantity, ...o.tip });
  return ligaAcoes(box, ta(st.itemId), o.click, o.menu);
}
const emptyBox = () => Z(`div`, { class: `slot slot-bare cell slot-empty` });
const ITEM_ORDER = [`weapon`, `helmet`, `armor`, `relic`, `accessory`, `material`];
const RARITY_ORDER = [`common`, `uncommon`, `rare`, `epic`, `legendary`, `mythic`, `divine`];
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
// Número com ponto de milhar, como se escreve em português.
const numero = (v) => Math.round(v).toLocaleString(`pt-BR`);
// A tecla foi apertada desde a última pergunta? O `JustDown` do Phaser esquece o toque que começa e termina entre dois quadros.
function tocou(k) {
  if (!k.timeDown || k.timeDown === k.visto) return !1;
  k.visto = k.timeDown;
  return performance.now() - k.timeDown < 250;
}
function goldLine(v) {
  return Z(
    `p`,
    { class: `gold-line` },
    icoEl(`misc`, 4, 24, `coin-ico`),
    Z(`span`, { class: `gold-num` }, numero(v)),
  );
}
function openItemMenu(ev, title, opts, enche) {
  ev.preventDefault();
  document.getElementById(`ctx-menu`)?.remove();
  let m = document.createElement(`div`);
  m.id = `ctx-menu`;
  if (enche) {
    let info = Z(`div`, { class: `ficha-info` });
    (enche(info), m.append(info));
  } else m.append(Z(`strong`, {}, title));
  let onKey = (k) => k.key === `Escape` && close();
  let close = () => {
    m.remove();
    document.removeEventListener(`click`, close);
    document.removeEventListener(`keydown`, onKey);
  };
  hideItemTip();
  for (let o of opts) {
    if (!o) continue;
    let b = document.createElement(`button`);
    b.textContent = o.label;
    b.className = `btn`;
    o.color && (b.style.color = o.color);
    b.onclick = () => {
      close();
      o.fn();
    };
    m.append(b);
  }
  document.body.append(m);
  if (TOQUE) return void ((m.className = `ficha`), setTimeout(() => document.addEventListener(`click`, close), 0));
  // nunca abre fora da tela
  m.style.left = `${Math.max(4, Math.min(ev.clientX, innerWidth - m.offsetWidth - 6))}px`;
  m.style.top = `${Math.max(4, Math.min(ev.clientY, innerHeight - m.offsetHeight - 6))}px`;
  setTimeout(() => {
    document.addEventListener(`click`, close);
    document.addEventListener(`keydown`, onKey);
  }, 0);
}
function ocMini(host, text, okLabel = `Descartar`) {
  return new Promise((resolve) => {
    let fim = (ok) => (document.removeEventListener(`keydown`, tecla, !0), bd.remove(), resolve(ok)),
      // Esc cancela, e nenhuma tecla chega ao jogo que está por baixo
      tecla = (ev) => (ev.stopPropagation(), ev.key === `Escape` && (ev.preventDefault(), fim(!1))),
      bd = Z(`div`, { class: `pergunta`, role: `alertdialog`, "aria-modal": `true`, "aria-label": text }, Z(`div`, {}, text, Z(`div`, { class: `row row-centro` }, ia(`Cancelar`, () => fim(!1), `ghost`), ia(okLabel, () => fim(!0), `danger`))));
    bd.addEventListener(`click`, (ev) => ev.target === bd && fim(!1));
    document.addEventListener(`keydown`, tecla, !0);
    document.body.append(bd);
    bd.querySelector(`button`).focus();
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
let NA_ENTRADA = !0; // a tela de entrada cobre tudo: os avisos dados enquanto isso esperam ela sair
function sa(e) {
  let t = Z(`div`, { class: `toast-stack`, "aria-live": `polite` });
  return (
    e.append(t),
    {
      show(e, n = `info`) {
        if (NA_ENTRADA) return void window.addEventListener(`entrou`, () => this.show(e, n), { once: !0 });
        let r = Z(`div`, { class: `toast toast-${n}` }, e);
        n !== `info` && toca(n === `warning` ? `erro` : `certo`);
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
// ===== Festa de classe nova =====
// Cobre a tela inteira por cima de tudo: raios de luz, o herói grande de cada classe e o que ela traz. Devolve uma promessa que se cumpre ao fechar.
function celebra(host, { titulo, classes, genero, txt, habs = [], botao = `Continuar` }) {
  return new Promise((fim) => {
    let deitado = innerHeight < 520,
      esc = classes.length === 1 ? (deitado ? 2.5 : 4) : classes.length === 2 ? (deitado || innerWidth < 640 ? 2 : 3) : deitado || innerWidth < 760 ? 1.5 : 2,
      fecha = () => {
        (document.removeEventListener(`keydown`, tecla, !0), el.remove(), toca(`fecha`), fim());
      },
      tecla = (ev) => {
        // nenhuma tecla chega ao jogo parado atrás; Enter, Espaço, E e Esc fecham
        (ev.stopPropagation(), [`Enter`, ` `, `Escape`, `e`, `E`].includes(ev.key) && !ev.repeat && pronto && (ev.preventDefault(), fecha()));
      },
      pronto = !1,
      el = Z(
        `div`,
        { class: `festa`, role: `dialog`, "aria-modal": `true`, "aria-label": titulo },
        Z(`i`, { class: `festa-raios`, "aria-hidden": `true` }),
        Z(`div`, { class: `festa-poeira`, "aria-hidden": `true` }, ...Array.from({ length: 22 }, (_, i) => Z(`i`, { style: `left:${(i * 37) % 100}%;--dx:${((i * 53) % 90) - 45}px;animation-delay:${-((i * 0.61) % 7).toFixed(2)}s;animation-duration:${(5 + ((i * 1.7) % 5)).toFixed(1)}s` }))),
        Z(
          `div`,
          { class: `festa-corpo` },
          Z(`small`, { class: `festa-sobre` }, `Parabéns!`),
          Z(`h2`, {}, titulo),
          Z(`div`, { class: `festa-herois n${classes.length}` }, ...classes.map((c) => Z(`figure`, {}, heroEl(c, genero, esc), Z(`figcaption`, {}, Z(`strong`, {}, nr[c].name), Z(`small`, {}, GRAUS[grauDe(c)]))))),
          Z(`p`, {}, txt),
          habs.length ? Z(`div`, { class: `festa-habs` }, ...habs.map((id) => Z(`div`, {}, Z(`span`, { class: `hc-ico` }, icoEl(...icoHab(id), 32)), Z(`small`, {}, nomeHab(id))))) : ``,
          ia(botao, fecha, `primary`),
        ),
      );
    (host.append(el), toca(`festa`), document.addEventListener(`keydown`, tecla, !0));
    // um instante de espera: quem estava batendo ou pulando fala não fecha a tela sem ver
    setTimeout(() => ((pronto = !0), el.classList.add(`pronta`), el.querySelector(`.btn`)?.focus()), 900);
  });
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
        tab = `habilidades`,
        render = () => {
          let p = this.s.getProfile(),
            cls = nr[p.classId];
          t.body.replaceChildren(
            Z(
              `div`,
              { class: `tabs` },
              ...[
                [`habilidades`, `Habilidades`],
                [`atributos`, `Atributos`],
              ].map(([k, l]) => ia(l, () => ((tab = k), render()), tab === k ? `primary` : `ghost`)),
            ),
          );
          if (tab === `habilidades`) t.body.append(...this.arvore(render));
          else {
            let gastos = ca.reduce((s, [k]) => s + p.attributes[k], 0);
            t.body.append(
              Z(
                `div`,
                { class: `row saldo-pontos` },
                Z(`h3`, {}, `Pontos disponíveis: ${p.unspentAttributePoints}`),
                ia(
                  `Redistribuir`,
                  async () => {
                    if (!(await oa(this.host, `Tirar todos os pontos dos atributos? Você recebe ${gastos} de volta para distribuir como quiser.`))) return;
                    let r = this.s.resetAttributes();
                    (this.notify(r.ok ? `${gastos} pontos devolvidos.` : (r.message ?? `Falhou.`), r.ok ? `success` : `warning`), render());
                  },
                  `danger`,
                  !gastos,
                ),
              ),
            );
            let novato = p.classId === BASE,
              magica = sd[p.classId].kind === `bolt` && !sd[p.classId].fisica,
              foice = [`sweep`, `lash`].includes(sd[p.classId].kind),
              // o que cada ponto dá para a classe atual (as contas estão em `ao` e `ef`)
              efeito = {
                strength: novato ? `+${ao.physicalPerStrength} de dano físico. O Noviço ataca com o que tiver de maior: Força ou Intelecto.` : magica ? `Dano físico. ${cls.name} ataca com magia: não aumenta o seu dano.` : `+${ao.physicalPerStrength} de dano físico, o dano da sua arma.`,
                agility: `+1,2% de velocidade de ataque e +0,5% de crítico.${foice ? ` Também aumenta o dano da sua arma.` : ``}`,
                intellect: novato ? `+${ao.magicPerIntellect} de dano mágico, para quem vai seguir o caminho do cajado.` : magica ? `+${ao.magicPerIntellect} de dano mágico, o dano do seu cajado.` : `Dano mágico, só para quem usa cajado. ${cls.name} não ganha nada.`,
                vitality: `+${ao.hpPerVitality} de vida e +0,5 de defesa.`,
              };
            for (let [k, l] of ca)
              t.body.append(
                Z(
                  `div`,
                  { class: `row atrib` },
                  Z(`span`, {}, `${l}: ${p.attributes[k]}`, Z(`small`, { class: `efeito` }, efeito[k])),
                  ...[1, 10].map((q) =>
                    ia(
                      `+${q}`,
                      () => {
                        let r = this.s.allocateAttribute(k, q);
                        (r.ok || this.notify(r.message ?? `Sem pontos.`, `warning`), render());
                      },
                      `ghost`,
                      p.unspentAttributePoints < q || p.attributes[k] >= TETO_ATRIBUTO,
                    ),
                  ),
                ),
              );
          }
        };
      render();
    }
    // ===== Árvore de habilidades =====
    // Uma aba por classe do caminho, os encaixes no alto, a grade com os requisitos e, ao lado, a habilidade escolhida.
    arvore(refaz) {
      let p = this.s.getProfile(),
        via = caminhoDe(p.classId),
        st = (this.arv ??= {}),
        naCidade = !this.s.inRun(),
        eq = habsEquipadas(p),
        livres = pontosLivres(p),
        muda = (o) => (Object.assign(st, o), refaz()),
        faz = (r, ok) => (r.ok ? ok && this.notify(ok, `success`) : this.notify(r.message ?? `Não foi possível.`, `warning`), refaz()),
        aprende = (id, q = 1) => {
          let r = { ok: !0 };
          for (let i = 0; i < q && r.ok; i++) ((r = this.s.aprende(id)), i && !r.ok && (r = { ok: !0, fim: !0 }));
          (r.ok && toca(`nivel`), faz(r));
        };
      via.includes(st.aba) || (st.aba = p.classId);
      let habs = ARVORE[st.aba].habs;
      habs.some((h) => h.id === st.sel) || (st.sel = habs[0].id);
      let sel = habs.find((h) => h.id === st.sel),
        no = (h) => {
          let nv = nivelHab(p, h.id),
            max = maxHab(p.classId, h.id),
            q = travaHab(p, h.id),
            falta = q?.req, // requisito que ainda não foi cumprido
            i = eq.indexOf(h.id);
          return Z(
            `button`,
            {
              class: `ha-no${nv ? ` tem` : ``}${falta ? ` trancada` : ``}${!q && naCidade ? ` pode` : ``}${st.sel === h.id ? ` sel` : ``}${HABS[h.id] ? ` ativa` : ``}${h.req ? ` filha` : ``}${h.req && nivelHab(p, h.req) >= h.reqNv ? ` ligada` : ``}`,
              style: `grid-column:${h.col + 1};grid-row:${h.lin + 1}`,
              type: `button`,
              "aria-label": `${nomeHab(h.id)}, nível ${nv} de ${max}`,
              onclick: () => muda({ sel: h.id }),
            },
            Z(`span`, { class: `hc-ico` }, icoEl(...icoHab(h.id), 32), i >= 0 ? Z(`kbd`, {}, TOQUE ? i + 1 : TECLAS_CLASSE[i]) : ``),
            Z(`b`, {}, `${nv}/${max}`),
            Z(`small`, {}, nomeHab(h.id)),
          );
        };
      return [
        Z(
          `div`,
          { class: `ha-topo` },
          Z(`div`, { class: `ha-pontos${livres > 0 ? ` tem` : ``}` }, Z(`strong`, {}, `${Math.max(0, livres)}`), Z(`span`, {}, livres === 1 ? `ponto de habilidade` : `pontos de habilidade`)),
          Z(
            `div`,
            { class: `ha-encaixes` },
            ...[0, 1, 2].map((i) =>
              i < eq.length
                ? Z(`button`, { class: `ha-encaixe`, type: `button`, "aria-label": eq[i] ? nomeHab(eq[i]) : `Encaixe vazio`, onclick: () => eq[i] && muda({ aba: habsDoCaminho(p.classId).find((h) => h.id === eq[i]).classe, sel: eq[i] }) }, Z(`span`, { class: `hc-ico` }, eq[i] ? icoEl(...icoHab(eq[i]), 32) : ``, Z(`kbd`, {}, TOQUE ? i + 1 : TECLAS_CLASSE[i])))
                : Z(`span`, { class: `ha-encaixe fechado`, title: `Abre com a 2ª classe` }, Z(`span`, { class: `hc-ico` }, icoEl(`glyph`, GLYPH.lock, 32))),
            ),
          ),
        ),
        Z(
          `div`,
          { class: `ha-abas` },
          ...via.map((c, i) => Z(`button`, { class: st.aba === c ? `on` : ``, type: `button`, onclick: () => muda({ aba: c, sel: null }) }, Z(`small`, {}, GRAUS[grauDe(c)]), nr[c].name)),
          ...(filhasDe(p.classId).length ? [Z(`span`, { class: `ha-futura` }, Z(`small`, {}, GRAUS[grauDe(p.classId) + 1]), opcoes(p).some((o) => o.falta === `nivel`) ? `Nível ${opcoes(p)[0].nivel}` : `Veja a Mestra`)] : []),
        ),
        Z(`div`, { class: `ha-corpo` }, Z(`div`, { class: `ha-grade` }, ...habs.map(no)), this.fichaHab(p, sel, { eq, naCidade, aprende, faz })),
        naCidade
          ? Z(
              `div`,
              { class: `row row-centro ha-pe` },
              ia(`Distribuir por mim`, () => faz(this.s.refazHabil(!0), `Pontos distribuídos. Troque o que quiser.`), `ghost`, livres < 1),
              ia(
                `Refazer do zero`,
                async () => (await oa(this.host, `Devolver todos os pontos de habilidade? É de graça, e você distribui de novo como quiser.`)) && faz(this.s.refazHabil(!1), `Pontos devolvidos.`),
                `danger`,
                pontosGastos(p) < 1,
              ),
            )
          : Z(`p`, { class: `hc-nota` }, `Os pontos e os encaixes só mudam na cidade.`),
      ];
    }
    // A habilidade escolhida: o que faz agora, o que faz no próximo nível, e os botões de aprender e equipar.
    fichaHab(p, h, { eq, naCidade, aprende, faz }) {
      let a = HABS[h.id],
        nv = nivelHab(p, h.id),
        max = maxHab(p.classId, h.id),
        q = travaHab(p, h.id),
        efeito = (n) => (a ? `${n > 1 ? `+${Math.round((potencia(n) - 1) * 100)}% de força, ` : ``}recarga de ${String(+(a.cd * recarga(n)).toFixed(1)).replace(`.`, `,`)} s` : leMods(PASSIVAS[h.id].mods, n)),
        herdada = max === 10 && a;
      return Z(
        `div`,
        { class: `ha-ficha` },
        Z(`div`, { class: `ha-nome` }, Z(`span`, { class: `hc-ico` }, icoEl(...icoHab(h.id), 32)), Z(`div`, {}, Z(`strong`, {}, nomeHab(h.id)), Z(`small`, {}, `${a ? `Ativa` : `Passiva`} · nível ${nv} de ${max}`))),
        a ? Z(`p`, {}, a.txt) : ``,
        nv ? Z(`p`, { class: `ha-agora` }, Z(`b`, {}, `Agora: `), efeito(nv)) : ``,
        nv < max ? Z(`p`, { class: `ha-depois` }, Z(`b`, {}, nv ? `Próximo nível: ` : `No nível 1: `), efeito(nv + 1)) : ``,
        herdada ? Z(`p`, { class: `ha-herda` }, `A sua 3ª classe leva esta habilidade até o nível 10.`) : ``,
        q?.req ? Z(`p`, { class: `ha-falta` }, `Pede ${nomeHab(q.req)} no nível ${q.nv}.`) : ``,
        naCidade
          ? Z(
              `div`,
              { class: `ha-botoes` },
              nv < max ? Z(`button`, { class: `btn btn-primary`, type: `button`, disabled: q !== null, onclick: () => aprende(h.id) }, nv ? `Subir para ${nv + 1}` : `Aprender`) : ``,
              max - nv > 1 ? Z(`button`, { class: `btn btn-ghost`, type: `button`, disabled: q !== null || pontosLivres(p) < 2, onclick: () => aprende(h.id, max - nv) }, `Subir tudo`) : ``,
            )
          : ``,
        naCidade && a && nv
          ? Z(
              `div`,
              { class: `ha-equipa` },
              Z(`span`, {}, `Usar em`),
              ...eq.map((id, i) => Z(`button`, { class: id === h.id ? `ativo` : ``, type: `button`, disabled: id === h.id, "aria-label": `${a.nome} no encaixe ${TOQUE ? i + 1 : TECLAS_CLASSE[i]}`, onclick: () => faz(this.s.equipaHab(h.id, i)) }, TOQUE ? `${i + 1}` : TECLAS_CLASSE[i])),
            )
          : ``,
      );
    }
    // ===== Mestra das Classes =====
    // A linhagem inteira de um lado, a classe escolhida do outro. É aqui que se sobe de classe, sempre para a frente: não há troca.
    showMestra(e) {
      let t = this.open(`Mestra das Classes`, { wide: !0, onClose: e }),
        p = this.s.getProfile(),
        prox = opcoes(p),
        raiz = p.classId === BASE ? INICIAIS[0] : raizDe(p.classId),
        sel = prox.find((o) => o.id === p.prova?.classe)?.id ?? (prox.length === 1 ? prox[0].id : p.classId === BASE ? INICIAIS[0] : p.classId),
        feito = (id, r, titulo) => {
          if (!r.ok) return this.notify(r.message ?? `Não foi possível.`, `warning`);
          t.close();
          celebra(this.host, { titulo, classes: [id], genero: p.gender[0], txt: nr[id].description, habs: ARVORE[id].habs.map((h) => h.id), botao: `Continuar` });
        },
        render = () => {
          p = this.s.getProfile();
          prox = opcoes(p);
          let g = p.gender[0],
            via = caminhoDe(p.classId),
            carta = (id) => {
              let o = prox.find((x) => x.id === id),
                estado = id === p.classId ? `Você` : via.includes(id) ? `Já trilhada` : o ? (o.falta === `nivel` ? `Nível ${o.nivel}` : o.falta === `renascer` ? `Renasça antes` : o.falta === `prova` ? (p.prova ? `Em missão` : `Missão`) : o.falta === `conta` ? `Trancada` : `Disponível`) : !classeAberta(p, id) ? `Trancada` : p.classId !== BASE && !caminhoDe(id).includes(p.classId) ? `Outro caminho` : `Nível ${NIVEL_GRAU[grauDe(id)]}`,
                aberta = via.includes(id) || (o && (!o.falta || o.falta === `prova`));
              return Z(
                `button`,
                { class: `mc-carta${id === sel ? ` sel` : ``}${id === p.classId ? ` atual` : ``}${via.includes(id) ? ` via` : ``}${aberta ? `` : ` longe`}${o && !o.falta ? ` pronta` : ``}`, type: `button`, onclick: () => ((sel = id), render()) },
                heroEl(id, g, 1),
                Z(`strong`, {}, nr[id].name),
                Z(`small`, {}, estado),
              );
            },
            ramos = filhasDe(raiz),
            abas = Z(`div`, { class: `ha-abas linhagens` }, ...INICIAIS.map((c) => Z(`button`, { class: raiz === c ? `on` : ``, type: `button`, onclick: () => ((raiz = c), (sel = via.includes(c) ? p.classId : c), render()) }, Z(`small`, {}, `Linhagem`), nr[c].name)), Z(`button`, { class: raiz === BASE ? `on` : ``, type: `button`, onclick: () => ((raiz = sel = BASE), render()) }, Z(`small`, {}, nr[BASE].name), `Renascer`));
          if (raiz === BASE) return void t.body.replaceChildren(abas, this.fichaRenascer(p, t));
          t.body.replaceChildren(
            abas,
            Z(
              `div`,
              { class: `mc-corpo` },
              Z(`div`, { class: ramos.length > 1 ? `mc-arvore` : `mc-arvore unico` }, Z(`div`, { class: `mc-raiz` }, carta(raiz)), ...ramos.map((c) => Z(`div`, { class: `mc-ramo` }, carta(c), carta(filhasDe(c)[0])))),
              this.fichaClasse(p, sel, { prox, feito, render }),
            ),
          );
        };
      render();
    }
    // Renascer: o que fica, o que recomeça, o que pede e o botão.
    fichaRenascer(p, painel) {
      let pode = podeRenascer(p),
        soma = ca.reduce((k, [a]) => k + p.attributes[a], 0) + p.unspentAttributePoints,
        volta = grauDe(p.classId) === 2 ? nr[p.classId].name : `a sua 2ª classe`,
        lista = (titulo, cls, l) => Z(`div`, { class: `mc-rena ${cls}` }, Z(`strong`, {}, titulo), Z(`ul`, {}, ...l.map((x) => Z(`li`, {}, x)))),
        pede = (ok, nome, txt) => Z(`div`, { class: `mc-selo${ok ? ` tem` : ``}` }, icoEl(`glyph`, ok ? 6 : 5, 32), Z(`span`, {}, Z(`strong`, {}, nome), Z(`small`, {}, txt))),
        vai = async () => {
          if (!(await oa(this.host, `Renascer como Noviço, no nível 1? É uma vez só, e você volta pelo mesmo caminho, até ${nr[p.classId].name}. Seus ${soma} pontos de atributo ficam com você.`))) return;
          let r = this.s.renasce();
          if (!r.ok) return this.notify(r.message ?? `Não foi possível.`, `warning`);
          painel.close();
          celebra(this.host, { titulo: `Você renasceu`, classes: [BASE], genero: p.gender[0], txt: `Tudo o que o corpo aprendeu ficou. Refaça o seu caminho até ${nr[p.classId].name}: lá, a Mestra das Classes abre a missão da 3ª classe.`, habs: ARVORE[BASE].habs.map((h) => h.id), botao: `Recomeçar` });
        };
      return Z(
        `div`,
        { class: `mc-ficha mc-renascer` },
        Z(`div`, { class: `mc-topo` }, heroEl(BASE, p.gender[0], 1.5), Z(`div`, { class: `mc-nome` }, Z(`small`, {}, p.renascido ? `Você já renasceu` : `Uma vez só`), Z(`strong`, {}, `Renascimento`))),
        Z(`p`, {}, p.renascido ? (grauDe(p.classId) > 2 ? `Você morreu, voltou e chegou à 3ª classe. Não há outra vida depois desta.` : `Você está na sua segunda vida. O caminho é o mesmo de antes, até ${nr[p.linha]?.name ?? `a 2ª classe`}; de lá sai a missão da 3ª classe.`) : `A 3ª classe só existe para quem já morreu e voltou. Renascer devolve você ao começo sem apagar o que o corpo aprendeu.`),
        ...(p.renascido
          ? []
          : [
              Z(
                `div`,
                { class: `mc-renas` },
                lista(`Fica com você`, `fica`, [`Os ${soma} pontos de atributo, já distribuídos ou não`, `Equipamento, mochila, banco e moedas`, `Almas, histórias, portões e melhor horda`]),
                lista(`Recomeça`, `vai`, [`O nível, do 1, como Noviço`, `As habilidades, com os pontos dos níveis que ganhar`, `O caminho, que é o mesmo: você volta até ${volta}`]),
              ),
              Z(`div`, { class: `mc-selos` }, pede(grauDe(p.classId) === 2, `2ª classe`, `Você é ${nr[p.classId].name}, ${GRAUS[grauDe(p.classId)]}`), pede(p.profileLevel >= NIVEL_GRAU[3], `Nível ${NIVEL_GRAU[3]}`, `Você está no ${p.profileLevel}`)),
              ia(`Renascer`, vai, `primary`, !pode),
            ]),
      );
    }
    fichaClasse(p, id, { prox, feito, render }) {
      let c = nr[id],
        o = prox.find((x) => x.id === id),
        prova = PROVAS[id],
        partes = [];
      if (o?.falta === `conta`) partes.push(Z(`p`, { class: `ha-falta` }, `Classe trancada. Termine a história ${NOME_HISTORIA[CHAVE_CLASSE[id]]} em qualquer jogo salvo para abrir ${c.name} em todos.`));
      else if (o?.falta === `nivel`) partes.push(Z(`p`, { class: `ha-falta` }, `${grauDe(id) === 3 ? `Missão cumprida. ` : ``}Volte no nível ${o.nivel}. Você está no ${p.profileLevel}.`));
      else if (o?.falta === `renascer`) partes.push(Z(`p`, { class: `ha-falta` }, `A 3ª classe só vem depois de renascer. Abra a aba Renascer: ela pede a 2ª classe e o nível ${NIVEL_GRAU[3]}.`));
      else if (o?.falta === `prova`) {
        partes.push(Z(`h3`, {}, prova.titulo), Z(`p`, { class: `mc-fala` }, `“${prova.fala}”`));
        if (p.prova) {
          partes.push(
            Z(
              `ol`,
              { class: `mc-passos` },
              ...passosDaProva(p.prova).map((x) => Z(`li`, { class: x.feito ? `feito` : x.agora ? `agora` : ``, "aria-current": x.agora && !x.feito ? `step` : `false` }, Z(`small`, {}, x.onde), Z(`strong`, {}, x.nome), x.agora && !x.feito ? Z(`span`, {}, x.txt) : ``)),
            ),
          );
        } else
          partes.push(
            Z(`p`, {}, `A missão passa pelo labirinto, pela Expedição, pelo Vale e pelo Castelo. Ela começa com alguém que você talvez já tenha visto, parado num beco do labirinto.`),
            ia(`Aceitar a missão`, () => ((r) => (r.ok ? (this.notify(`Missão aceita. Procure o Calado no labirinto.`, `success`), render()) : this.notify(r.message, `warning`)))(this.s.comecaProva(id)), `primary`),
          );
      } else if (o) partes.push(ia(`Virar ${c.name}`, async () => (p.renascido || (await oa(this.host, `Virar ${c.name}? A escolha não tem volta neste jogo salvo.`))) && feito(id, this.s.evolui(id), [``, `Você escolheu o seu caminho`, `Você agora é da 2ª classe`, `Você alcançou a 3ª classe`][grauDe(id)]), `primary`));
      else if (id !== p.classId && !caminhoDe(p.classId).includes(id)) {
        let segue = caminhoDe(id).includes(p.classId),
          trancada = !classeAberta(p, id);
        partes.push(
          Z(
            `p`,
            { class: `ha-falta` },
            segue && !p.renascido
              ? `Primeiro siga o caminho até ${nr[MAE[id]].name}.`
              : p.renascido && grauDe(p.classId) < 2 && caminhoDe(p.linha).includes(MAE[id])
                ? `Primeiro volte até ${nr[MAE[id]].name}.`
                : p.renascido && grauDe(p.classId) < 2
                  ? `Você renasceu: o seu caminho é o mesmo de antes, até ${nr[p.linha]?.name ?? `a 2ª classe`}.`
                  : trancada
                    ? `Caminho trancado. Termine a história ${NOME_HISTORIA[CHAVE_CLASSE[trancaDe(id)]]} para abrir ${nr[trancaDe(id)].name} em todos os jogos salvos.`
                    : p.classId === BASE
                      ? `Primeiro vire ${nr[MAE[id]]?.name ?? c.name}.`
                      : `Este personagem já escolheu outro caminho. Para jogar com esta classe, comece em outro slot: o banco da conta é o mesmo em todos.`,
          ),
        );
      }
      return Z(
        `div`,
        { class: `mc-ficha` },
        Z(`div`, { class: `mc-topo` }, heroEl(id, p.gender[0], 1.5), Z(`div`, { class: `mc-nome` }, Z(`small`, {}, GRAUS[grauDe(id)]), Z(`strong`, {}, c.name))),
        Z(`p`, {}, c.description),
        Z(`p`, { class: `ha-agora` }, Z(`b`, {}, `${c.passive.name}: `), c.passive.description),
        Z(`div`, { class: `mc-habs` }, ...ARVORE[id].habs.filter((h) => HABS[h.id]).map((h) => ligaDica(Z(`span`, { class: `hc-ico` }, icoEl(...icoHab(h.id), 32)), (tip) => tip.replaceChildren(Z(`b`, {}, nomeHab(h.id)), Z(`div`, {}, HABS[h.id].txt))))),
        ...partes,
      );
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
            let eqMenu = (key, id) => () => [
                {
                  label: `Desequipar`,
                  fn: () => {
                    let r = this.s.unequip(key);
                    (r.ok || this.notify(r.message ?? `Mochila e banco cheios.`, `warning`), n());
                  },
                },
                {
                  label: `Descartar`,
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
                  box = Z(`div`, { class: `slot ${cls} ${i ? `rar-${ea[i.itemId]?.rarity ?? `common`}` : `slot-empty`}`, title: i ? `` : label });
                if (i) {
                  attachItemTip(box, i.itemId, { equipped: !0 });
                  box.append(icEl(i.itemId));
                  ligaAcoes(box, ta(i.itemId), null, eqMenu(key, i.itemId));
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
            statsBox.append(Z(`h3`, {}, `Equipamento dá`));
            for (let k of Object.keys(STAT_LABEL))
              statsBox.append(Z(`div`, { class: `stat-row`, title: STAT_LABEL[k] }, Z(`span`, {}, STAT_ABBR[k]), Z(`strong`, {}, `+${tot[k] || 0}`)));
            for (let k of Object.keys(tot))
              STAT_LABEL[k] || statsBox.append(Z(`div`, { class: `stat-row` }, Z(`span`, {}, k.slice(0, 3)), Z(`strong`, {}, `+${tot[k]}`)));
            // o herói de verdade: classe, pontos, nível da classe e equipamento já somados (os mesmos números da luta)
            let { maxHp, bonuses: b } = this.s.currentStats(),
              pc = (v) => `${numero(v * 100)}%`,
              arma = sd[p.classId];
            t.body.append(
              Z(
                `div`,
                { class: `resumo-heroi` },
                ...[
                  [`Dano`, numero(arma.damage * b.damageMult), `Dano de cada golpe, antes do crítico`],
                  [`Golpes/s`, (b.attackSpeedMult / arma.cooldown).toFixed(1).replace(`.`, `,`), `Golpes por segundo`],
                  [`Crítico`, pc(b.critChance), `Chance de acerto crítico`],
                  [`Vida`, numero(maxHp), `Vida máxima`],
                  [`Defesa`, pc(1 - b.incomingDamageMult), `Quanto do dano recebido é cortado`],
                ].map(([nome, v, dica]) => Z(`div`, { title: dica }, Z(`span`, {}, nome), Z(`strong`, {}, v))),
              ),
            );
          } else if (tab === `skills`) {
            t.body.append(...this.arvore(n));
          } else if (tab === `souls`) {
            let bag = Array.isArray(p.soulBag) ? p.soulBag : Array.from({ length: ALMAS_GUARDADAS }, () => null),
              eqs = Array.isArray(p.soulEquipped) ? p.soulEquipped : Array.from({ length: 5 }, () => null),
              run = (r) => {
                r.ok || this.notify(r.message ?? `Falhou.`, `warning`);
                n();
              };
            t.body.append(Z(`h3`, {}, `Almas equipadas (${eqs.filter(Boolean).length}/5)`));
            let eqRow = Z(`div`, { class: `shop-area` });
            eqRow.style.cssText = `display:flex;gap:10px;justify-content:center;`;
            eqs.forEach((s, i) => {
              let box = Z(`div`, { class: `slot slot-bare cell alma-eq${s ? ` rar-${s.rarity}` : ` slot-empty`}` });
              if (s) {
                attachSoulTip(box, s);
                box.append(soulIconEl(s));
                ligaAcoes(box, soulNome(s), () => run(this.s.unequipSoul(i)), () => [
                    { label: `Guardar`, fn: () => run(this.s.unequipSoul(i)) },
                    {
                      label: `Descartar`,
                      color: `#ff6b6b`,
                      fn: async () => {
                        if (!(await ocMini(this.host, `Descartar ${soulNome(s)} para sempre?`, `Descartar`))) return;
                        run(this.s.dropSoul(`eq`, i));
                      },
                    },
                  ]);
              }
              eqRow.append(box);
            });
            t.body.append(eqRow);
            let soma = soulSoma(eqs),
              efeitos = SOUL_ASPECTOS.filter((a) => soma[a.id] > 0);
            t.body.append(Z(`ul`, { class: `efeitos` }, ...(efeitos.length ? efeitos.map((a) => Z(`li`, {}, Z(`strong`, {}, a.name), ` ${a.txt(soma[a.id])}`)) : [Z(`li`, {}, `Equipe almas de chefe para ganhar os efeitos delas na expedição.`)])));
            t.body.append(Z(`h3`, {}, `Almas guardadas`));
            let store = Z(`div`, { class: `bag-grid shop-area cols-10` });
            pilhasDeAlma(bag).forEach(({ s, l }) => {
              let i = l?.at(-1),
                box = Z(`div`, { class: `slot slot-bare cell${s ? ` rar-${s.rarity}` : ` slot-empty`}` });
              if (s) {
                attachSoulTip(box, s);
                box.append(soulIconEl(s), l.length > 1 ? Z(`small`, { class: `qty` }, `${l.length}`) : ``);
                ligaAcoes(box, soulNome(s), () => run(this.s.equipSoul(i)), () => [
                    { label: `Equipar`, fn: () => run(this.s.equipSoul(i)) },
                    {
                      label: `Vender (${numero(soulPrice(s))} moedas)`,
                      color: `#f2c12e`,
                      fn: () => run(this.s.sellSoul(i)),
                    },
                    {
                      label: `Descartar`,
                      color: `#ff6b6b`,
                      fn: async () => {
                        if (!(await ocMini(this.host, `Descartar ${soulNome(s)} para sempre?`, `Descartar`))) return;
                        run(this.s.dropSoul(`bag`, i));
                      },
                    },
                  ]);
              }
              store.append(box);
            });
            t.body.append(store);
          } else {
            let a = Z(`div`, { class: `bag-grid shop-area cols-10` });
            t.body.append(TOQUE ? `` : Z(`p`, {}, `Clique para equipar · botão direito para mais opções`));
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
                    !this.s.inRun() && { label: `Guardar no banco da conta`, fn: () => run(this.s.contaGuarda(it.itemId, it.quantity), `Falhou.`) },
                    ...this.sellOption(it, `bag`, n),
                    ...this.dropOption(it, n),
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
      return !!d.slot && serveNaClasse(d, this.s.getProfile().classId);
    }
    confirmDrop(id, n = 1) {
      let run = this.s.inRun(),
        nome = `${ta(id)}${n > 1 ? ` ×${n}` : ``}`;
      return ocMini(this.host, run ? `Largar ${nome} no chão?` : `Descartar ${nome} para sempre?`, run ? `Largar` : `Descartar`);
    }
    dropItem(it, n = it.quantity) {
      let r = this.s.drop(it.itemId, n);
      this.notify(r.ok ? `${ta(it.itemId)}${n > 1 ? ` ×${n}` : ``} ${this.s.inRun() ? `largado no chão` : `descartado`}.` : (r.message ?? `Falhou.`), r.ok ? `success` : `warning`);
    }
    // Numa pilha dá para agir em um só ou em todos.
    quantias(it) {
      return it.quantity > 1 ? [1, it.quantity] : [1];
    }
    dropOption(it, done) {
      return this.quantias(it).map((n) => ({
        label: n > 1 ? `Descartar todos (${n})` : it.quantity > 1 ? `Descartar 1` : `Descartar`,
        color: `#ff5c5c`,
        fn: async () => {
          if (!(await this.confirmDrop(it.itemId, n))) return;
          this.dropItem(it, n);
          done();
        },
      }));
    }
    sellOption(it, from, done) {
      let v = sellValue(it.itemId);
      if (!(v > 0)) return [];
      return this.quantias(it).map((n) => ({
        label: `Vender${n > 1 ? ` todos (${n})` : it.quantity > 1 ? ` 1` : ``}: ${numero(v * n)} moedas`,
        color: `#f2c12e`,
        fn: async () => {
          if (ea[it.itemId].unique && !(await ocMini(this.host, `${ta(it.itemId)} é único e não volta. Vender?`, `Vender`))) return;
          let r = this.s.sell(it.itemId, n, from);
          (r.ok || this.notify(r.message ?? `Não foi possível vender.`, `warning`), done());
        },
      }));
    }
    // Dois bancos: o deste jogo, sem limite, e o da conta, que os dez jogos salvos dividem. Clicar na mochila guarda no que estiver aberto.
    showBank(e) {
      let t = this.open(`Banco`, { wide: !0, onClose: e }),
        cat = `all`,
        page = 0,
        qual = `meu`,
        PER = 60,
        CATS = [[`all`, `Tudo`], [`weapon`, `Armas`], [`helmet`, `Elmos`], [`armor`, `Armaduras`], [`relic`, `Relíquias`], [`accessory`, `Acessórios`], [`material`, `Materiais`]],
        n = () => {
          hideItemTip();
          let p = this.s.getProfile(),
            conta = qual === `conta`,
            all = sortItems(conta ? this.s.contaItens() : p.bankItems),
            list = all.filter((i) => cat === `all` || (ea[i.itemId].slot || ea[i.itemId].type) === cat),
            pages = Math.max(1, Math.ceil(list.length / PER)),
            run = (r, fail) => {
              r.ok || this.notify(r.message ?? fail, `warning`);
              n();
            },
            guarda = (it) => (conta ? this.s.contaGuarda(it.itemId, it.quantity) : this.s.moveToBank(it.itemId, it.quantity));
          page = Math.min(page, pages - 1);
          let bank = Z(`div`, { class: `bag-grid shop-area cols-10` }),
            bag = Z(`div`, { class: `bag-grid shop-area cols-10` }),
            view = list.slice(page * PER, page * PER + PER);
          for (let it of view) {
            let take = () => run(conta ? this.s.contaRetira(it.itemId, it.quantity) : this.s.moveFromBank(it.itemId, it.quantity), `Mochila cheia.`);
            bank.append(
              itemBox(it, {
                cls: this.canEquip(ea[it.itemId]) || !ea[it.itemId].slot ? `` : `off`,
                click: take,
                menu: () =>
                  conta
                    ? [
                        { label: `Retirar`, fn: take },
                        { label: `Passar para o meu banco`, fn: () => run(this.s.contaRetira(it.itemId, it.quantity, `bank`), `Falhou.`) },
                      ]
                    : [
                        { label: `Retirar`, fn: take },
                        this.canEquip(ea[it.itemId]) && { label: `Equipar`, fn: () => run(this.s.equip(it.itemId), `Não é possível equipar.`) },
                        { label: `Passar para o banco da conta`, fn: () => run(this.s.contaGuarda(it.itemId, it.quantity, `bank`), `Falhou.`) },
                        ...this.sellOption(it, `bank`, n),
                      ],
              }),
            );
          }
          for (let i = view.length; i < Math.max(30, Math.ceil(view.length / 10) * 10); i++) bank.append(emptyBox());
          for (let it of p.inventory) {
            if (!it) {
              bag.append(emptyBox());
              continue;
            }
            let put = () => run(guarda(it), `Falhou.`);
            bag.append(
              itemBox(it, {
                click: put,
                menu: () => [{ label: `Guardar`, fn: put }, ...this.sellOption(it, `bag`, n), ...this.dropOption(it, n)],
              }),
            );
          }
          t.body.classList.add(`bank-body`);
          t.body.replaceChildren(
            Z(
              `div`,
              { class: `ha-abas bancos` },
              ...[[`meu`, `Só deste jogo`, `Meu banco`], [`conta`, `Todos os jogos salvos`, `Banco da conta`]].map(([k, sobre, nome]) =>
                Z(`button`, { class: qual === k ? `on` : ``, type: `button`, "aria-pressed": String(qual === k), onclick: () => ((qual = k), (page = 0), n()) }, Z(`small`, {}, sobre), nome),
              ),
            ),
            Z(`div`, { class: `tabs` }, ...CATS.map(([k, l]) => ia(l, () => ((cat = k), (page = 0), n()), cat === k ? `primary` : `ghost`))),
            Z(
              `div`,
              { class: `bank-head` },
              Z(`h3`, {}, conta ? `Banco da conta · ${all.length}/${CONTA_ESPACOS}` : `Meu banco · ${all.length} itens`),
              pages > 1 && ia(`‹`, () => (page--, n()), `ghost`, page === 0),
              pages > 1 && Z(`span`, {}, `${page + 1}/${pages}`),
              pages > 1 && ia(`›`, () => (page++, n()), `ghost`, page === pages - 1),
              conta ? Z(`span`, {}, p.semConta ? `Esta cópia só retira daqui` : `Almas e moedas não entram aqui`) : goldLine(p.bankGold),
            ),
            bank,
            Z(
              `div`,
              { class: `bank-head` },
              Z(`h3`, {}, `Mochila · ${p.inventory.filter(Boolean).length}/${MOCHILA}`),
              TOQUE ? `` : Z(`span`, {}, `Clique move o item · botão direito abre opções`),
              ia(
                `Guardar tudo`,
                () => {
                  for (let it of p.inventory) {
                    let r = it && guarda(it);
                    if (r && !r.ok) {
                      this.notify(r.message, `warning`);
                      break;
                    }
                  }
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
        cls = armaDe(this.s.getProfile().classId),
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
                ...CLASSES_ARMA.map((id) =>
                  Z(
                    `button`,
                    { class: `icon-btn${cls === id ? ` on` : ``}`, title: nomesDaArma(id), type: `button`, onclick: () => ((cls = id), n()) },
                    classeIco(id),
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
                  { cls: gold < it.price ? `poor` : ``, tip: { price: it.price, poor: gold < it.price }, menu: () => [{ label: `Comprar (${numero(it.price)} moedas)`, color: `#f2c12e`, fn: buy }] },
                ),
              );
            }
            area.append(row);
          }
          t.body.append(area, Z(`p`, {}, `${TOQUE ? `Toque` : `Clique`} para comprar · apagado = moedas insuficientes`));
        };
      n();
    }
    // O Calado, no labirinto: as falas e, na hora certa, a porta para a última luta.
    showCalado(falas, acao) {
      let p = this.open(`O Calado`, {});
      p.root.classList.add(`calado`);
      p.body.append(...falas.map((t) => Z(`p`, { class: /^["“]/.test(t) ? `fala` : t.includes(`: “`) ? `verso` : `` }, t)), Z(`div`, { class: `row row-centro` }, ia(acao ? `Agora não` : `Sair`, () => p.close(), acao ? `ghost` : `primary`), acao ? ia(acao.rotulo, () => (p.close(), acao.faz()), `primary`) : ``));
    }
    // O portal da expedição enquanto a Vigília está aberta.
    showVigilia(vigilia, expedicao) {
      let p = this.open(`Portal de expedição`, {});
      p.body.append(
        Z(`p`, {}, `As quatro piras piscam em ordem no meio da arena. Repita a ordem parando dentro de cada uma, por três rodadas, e vença o Arauto das Cinzas. Errar apaga tudo.`),
        Z(`p`, {}, `É aqui que está a Brasa da Batalha.`),
        Z(`div`, { class: `row row-centro` }, ia(`Expedição comum`, () => (p.close(), expedicao()), `ghost`), ia(`Começar a Vigília`, () => (p.close(), vigilia()), `primary`)),
      );
    }
    // Portal com expedição pausada.
    showExpedicao(r, continua, encerra) {
      let p = this.open(`Expedição pausada`, {});
      p.body.append(
        Z(`p`, {}, `Horda ${r.wave} · nível ${r.runLevel} · ${numero(r.runKills)} abates`),
        Z(`p`, {}, `Você volta ao mesmo lugar, com os mesmos poderes. O equipamento e as almas de agora passam a valer.`),
        Z(
          `div`,
          { class: `row row-centro` },
          ia(`Encerrar`, async () => {
            if (!(await ocMini(this.host, `Encerrar a expedição da horda ${r.wave}? Os poderes dela se perdem.`, `Encerrar`))) return;
            (p.close(), encerra());
          }, `ghost`),
          ia(`Continuar`, () => (p.close(), continua()), `primary`),
        ),
      );
    }
    // Tecelã de Almas: junta 3 almas do mesmo nível em uma do nível seguinte.
    showTecela(e) {
      let t = this.open(`Tecelã de Almas`, { wide: !0, onClose: e }),
        sel = [],
        n = () => {
          let p = this.s.getProfile(),
            bag = p.soulBag,
            nivel = sel.length ? soulLevel(bag[sel[0]]) : 0,
            custo = FUSAO_CUSTO[nivel - 1] ?? 0,
            pronto = sel.length === 3,
            alterna = (i) => {
              let k = sel.indexOf(i),
                s = bag[i];
              if (k >= 0) sel.splice(k, 1);
              else if (soulLevel(s) >= SOUL_RARITY.length) return this.notify(`Esta alma já está no nível máximo.`, `warning`);
              else if (sel.length && soulLevel(s) !== nivel) sel = [i];
              else if (sel.length < 3) sel.push(i);
              n();
            },
            vaga = (i) => {
              let s = bag[sel[i]],
                box = Z(`div`, { class: `slot slot-bare cell alma-eq${s ? ` rar-${s.rarity}` : ` slot-empty`}` });
              s && (attachSoulTip(box, s), box.append(soulIconEl(s)), box.addEventListener(`click`, () => alterna(sel[i])));
              return box;
            },
            sai = Z(`div`, { class: `slot slot-bare cell alma-eq` });
          hideItemTip();
          if (pronto) {
            let f = { rarity: SOUL_RARITY[nivel], aspecto: soulAspecto(bag[sel[0]]), minionSkin: soulServo(bag[sel[0]]) };
            (attachSoulTip(sai, f), sai.append(soulIconEl(f)), sai.classList.add(`rar-${f.rarity}`));
          } else sai.classList.add(`slot-empty`);
          let grade = Z(`div`, { class: `bag-grid shop-area cols-10` });
          pilhasDeAlma(bag).forEach(({ s, l }) => {
            // cada toque põe mais uma da pilha; com todas postas, tira a última
            let postas = l?.filter((i) => sel.includes(i)) ?? [],
              i = l?.find((x) => !sel.includes(x)),
              box = Z(`div`, { class: `slot slot-bare cell${s ? ` rar-${s.rarity}` : ` slot-empty`}${postas.length ? ` escolhida` : ``}${s && nivel && soulLevel(s) !== nivel ? ` off` : ``}` });
            s &&
              (attachSoulTip(box, s),
              box.append(soulIconEl(s), l.length > 1 ? Z(`small`, { class: `qty` }, `${postas.length ? `${postas.length}/` : ``}${l.length}`) : ``),
              box.addEventListener(`click`, () => alterna(i === undefined || (postas.length && sel.length === 3) ? postas.at(-1) : i)));
            grade.append(box);
          });
          t.body.replaceChildren(
            Z(`p`, {}, `Junte 3 almas do mesmo nível. A nova alma sobe um nível e continua sendo do tipo da primeira que você escolher.${TOQUE ? ` Segure uma alma para ver os detalhes.` : ``}`),
            Z(`div`, { class: `fusao` }, vaga(0), vaga(1), vaga(2), Z(`span`, { class: `seta` }, `→`), sai),
            Z(
              `div`,
              { class: `row row-centro` },
              ia(`Escolher 3 iguais`, () => {
                sel = [];
                for (let l = 1; l < SOUL_RARITY.length && sel.length < 3; l++) sel = bag.flatMap((s, i) => (s && soulLevel(s) === l ? [i] : [])).slice(0, 3);
                sel.length < 3 && ((sel = []), this.notify(`Você ainda não tem 3 almas do mesmo nível guardadas.`));
                n();
              }, `ghost`),
              ia(pronto ? `Fundir por ${numero(custo)} moedas` : `Fundir`, () => {
                let r = this.s.fuseSouls(sel);
                this.notify(r.ok ? `Nova alma: ${soulNome(r.soul)}.` : r.message, r.ok ? `success` : `warning`);
                r.ok && (sel = []);
                n();
              }, `primary`, !pronto || p.bankGold < custo),
            ),
            pronto && p.bankGold < custo ? Z(`p`, {}, `Faltam ${numero(custo - p.bankGold)} moedas no banco.`) : ``,
            Z(`h3`, {}, `Almas guardadas`),
            grade,
            goldLine(p.bankGold),
          );
        };
      n();
    }
    showIntro(done) {
      let panel = this.open(`Bem-vindo`, { closable: !1 }),
        b = panel.body;
      b.append(
        Z(`p`, {}, `Escolha seu personagem. Todos começam como Noviço e escolhem a classe no nível ${NIVEL_GRAU[1]}.`),
        Z(
          `div`,
          { class: `row row-centro escolha-genero` },
          ...[`Masculino`, `Feminino`].map((n) =>
            Z(`button`, { class: `btn com-figura`, type: `button`, onclick: () => (panel.close(), done({ gender: n.toLowerCase() })) }, heroEl(BASE, n[0].toLowerCase(), 2), n),
          ),
        ),
      );
    }
    showResult(e, t, n) {
      let r = this.open(e, { closable: !1 });
      // linhas soltas viram texto; itens ganhos aparecem com ícone e dica
      let itens = t.filter((e) => e.itemId);
      itens.length && r.body.append(Z(`h3`, { class: `premio-titulo` }, `Você recebeu`), Z(`div`, { class: `premio` }, ...itens.map((e) => Z(`div`, {}, itemBox({ itemId: e.itemId, quantity: 1 }), Z(`span`, { style: `color:${RARITY_COLOR[ea[e.itemId]?.rarity || `common`]}` }, e.nome)))));
      for (let e of t) e.itemId || r.body.append(Z(`p`, {}, e));
      r.body.append(
        Z(
          `div`,
          { class: `row row-centro` },
          ia(`Continuar`, () => {
            (this.close(r), n());
          }),
        ),
      );
      r.body.querySelector(`.btn`).focus();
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
  // XP de cada nível. Somada, dá umas 13 mil até o 25, 57 mil até o 50 e 138 mil até o 75
  to = { base: 100, growth: 18, pot: 1.25 },
  TETO_ATRIBUTO = 9999,
  no = { attribute: 1, skill: 0 },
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
  return Math.round(t.base + t.growth * e ** t.pot);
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
  // Devolve todos os pontos de atributo gastos (os atributos começam em zero).
  resetAttributes() {
    let t = this.state.profile,
      n = io.reduce((s, k) => s + t.attributes[k], 0);
    for (let k of io) t.attributes[k] = 0;
    return ((t.attributePoints += n), this.commit(), uo(n));
  }
  allocateAttribute(e, q = 1) {
    if (!io.includes(e)) return es(`atributo desconhecido`);
    let t = this.state.profile;
    q = Math.max(1, Math.min(q, t.attributePoints, TETO_ATRIBUTO - t.attributes[e]));
    return t.attributePoints <= 0
      ? es(`pontos de atributo insuficientes`)
      : t.attributes[e] >= TETO_ATRIBUTO
        ? es(`limite do atributo atingido`)
        : ((t.attributePoints -= q),
          (t.attributes[e] += q),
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
// ===== Habilidades de classe =====
const nomeHab = (id) => HABS[id]?.nome ?? PASSIVAS[id].nome,
  icoHab = (id) => HABS[id]?.ico ?? PASSIVAS[id].ico;
// Todas as ativas, por id. Quem aprende cada uma está em `ARVORE` (classes.js).
const HABS = Object.fromEntries([...Object.values(HABS_BASE).map((a) => ({ id: a.id, nome: a.name, txt: a.description, cd: a.cooldownSeconds, ico: a.ico, base: a })), ...HABS_NOVAS].map((h) => [h.id, h]));
const ativasDe = (c) => habsDoCaminho(c).filter((h) => HABS[h.id]).map((h) => h.id),
  TECLAS_CLASSE = [`Q`, `X`, `C`],
  // o terceiro encaixe vem com a 2ª classe
  vagasHab = (p) => (grauDe(p.classId) > 1 ? 3 : 2);
// O que está nos encaixes Q, X e C, já sem repetidas nem o que não foi aprendido. Encaixe sem escolha fica com a primeira aprendida.
function habsEquipadas(p) {
  let sabe = ativasDe(p.classId).filter((id) => nivelHab(p, id) > 0),
    n = vagasHab(p),
    q = Array.from({ length: n }, (_, i) => (sabe.includes(p.encaixes?.[i]) ? p.encaixes[i] : null)).map((id, i, l) => (l.indexOf(id) === i ? id : null));
  for (let i = 0; i < n; i++) q[i] ??= sabe.find((id) => !q.includes(id)) ?? null;
  return q;
}
// Nível de cada ativa do caminho, para a simulação.
const niveisHab = (p) => Object.fromEntries(ativasDe(p.classId).map((id) => [id, Math.max(1, nivelHab(p, id))]));
const NOME_HISTORIA = { vale: `do Vale das Runas`, castelo: `do Castelo Carmesim` };
// O que a história terminada liberta, para a tela de festa. `nova`: a conta ainda não tinha esta classe.
function premioHistoria(p, k, nova = !0) {
  let c = LIBERA[k],
    nome = nr[c].name;
  if (!nova) return { titulo: `A história terminou`, classes: [p.classId], txt: `Você ganhou 3 pontos de habilidade. ${nome} já estava aberto nos seus jogos salvos.` };
  return {
    titulo: `Você liberou uma nova classe`,
    classes: [c],
    txt:
      !p.renascido && p.classId === BASE
        ? `${nome} está aberto em todos os seus jogos salvos. No nível ${NIVEL_GRAU[1]}, a Mestra das Classes oferece esse caminho.`
        : `${nome} está aberto em todos os seus jogos salvos. Este personagem segue o caminho dele: para jogar com a classe nova, comece em outro slot. O que você guardar no banco da conta espera lá.`,
  };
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
    // Muda a classe e, se a arma for de outra linhagem, guarda a que estava em uso e dá a inicial da nova.
    mudaPara(e, extra = {}) {
      if (!tr.includes(e)) return os(ss.UNKNOWN_CLASS, `Classe desconhecida: ${e}`);
      let p = this.ports.store.getProfile(),
        i = null,
        a = p.equipment.weapon;
      if (p.classId === e) return as({ classId: e, movedWeapon: null });
      if (a !== null && !serveNaClasse(ea[a.itemId] ?? {}, e)) {
        let t = this.ports.inventory.unequip(`weapon`);
        if (!t.ok) return os(t.code, t.message);
        i = t.value.destination;
      }
      if (this.ports.store.getProfile().equipment.weapon === null) {
        let t = this.ports.inventory.grantAndEquip(nr[e].baseWeaponItemId);
        if (!t.ok) return os(t.code, t.message);
      }
      let o = { ...this.ports.store.getProfile(), ...extra, classId: e };
      o.habil = arrumaHabil(o);
      this.ports.store.setProfile(o);
      this.ports.events.emit(`class:changed`, { classId: e });
      return as({ classId: e, movedWeapon: i });
    }
    // Volta a ser Noviço no nível 1, uma vez só. Atributos, itens, almas, histórias e portões ficam; o caminho de classes também (`linha`).
    renasce() {
      let t = this.requireCity(),
        p = this.ports.store.getProfile();
      if (!t.ok) return t;
      if (p.renascido) return os(`LOCKED`, `Só se renasce uma vez.`);
      if (!podeRenascer(p)) return os(`LOCKED`, `Renascer pede a 2ª classe e o nível ${NIVEL_GRAU[3]}.`);
      return this.mudaPara(BASE, { profileLevel: 1, profileXp: 0, prova: null, renascido: 1, linha: p.classId });
    }
    // Sobe de Noviço para a 1ª classe, e dela para a 2ª e a 3ª.
    evolui(id) {
      let t = this.requireCity(),
        p = this.ports.store.getProfile(),
        o = opcoes(p).find((x) => x.id === id);
      if (!t.ok) return t;
      if (!o) return os(`WRONG_PATH`, p.linha ? `Quem renasce segue o mesmo caminho: ${nr[p.linha].name}.` : `${nr[id]?.name ?? id} não vem da sua classe.`);
      if (o.falta) return os(`LOCKED`, { conta: `${nr[id].name} está trancado: termine a história ${NOME_HISTORIA[CHAVE_CLASSE[id]]}.`, nivel: `${nr[id].name} pede o nível ${o.nivel}.`, renascer: `A 3ª classe só vem depois de renascer.`, prova: `Termine antes a missão do Limiar.` }[o.falta]);
      return this.mudaPara(id, { prova: null });
    }
    // A missão da 3ª classe (limiar.js): só para quem renasceu e voltou à 2ª.
    comecaProva(id) {
      let p = this.ports.store.getProfile(),
        o = opcoes(p).find((x) => x.id === id);
      if (!o || grauDe(id) !== 3) return os(`WRONG_PATH`, `Esta missão não é da sua classe.`);
      if (o.falta === `renascer`) return os(`LOCKED`, `A 3ª classe só vem depois de renascer.`);
      if (p.prova?.classe !== id) this.ports.store.setProfile({ ...p, prova: provaNova(id) });
      return as(void 0);
    }
    // Pontos de habilidade: gastam-se e se devolvem na cidade, de graça.
    aprende(id) {
      let t = this.requireCity(),
        p = this.ports.store.getProfile(),
        q = travaHab(p, id);
      if (!t.ok) return t;
      if (q) return os(`LOCKED`, typeof q == `string` ? q : `Pede ${nomeHab(q.req)} no nível ${q.nv}.`);
      return (this.ports.store.setProfile({ ...p, habil: { ...p.habil, [id]: nivelHab(p, id) + 1 } }), as(void 0));
    }
    refazHabil(sugere) {
      let t = this.requireCity(),
        p = this.ports.store.getProfile();
      if (!t.ok) return t;
      let h = { ...p.habil };
      if (sugere) h = distribui(p);
      else for (let { id } of habsDoCaminho(p.classId)) delete h[id];
      return (this.ports.store.setProfile({ ...p, habil: h }), as(void 0));
    }
    // Põe a habilidade `id` no encaixe `i` (0 = Q, 1 = X, 2 = C). Se ela já estava em outro, as duas trocam de lugar.
    equipaHab(id, i) {
      let t = this.requireCity();
      if (!t.ok) return t;
      let p = this.ports.store.getProfile(),
        q = habsEquipadas(p);
      if (!HABS[id] || !ativasDe(p.classId).includes(id) || !(i in q)) return os(ss.UNKNOWN_SKILL, `Habilidade desconhecida: ${id}`);
      if (nivelHab(p, id) < 1) return os(`LOCKED`, `Aprenda ${HABS[id].nome} antes de equipar.`);
      let j = q.indexOf(id);
      j >= 0 && (q[j] = q[i]);
      q[i] = id;
      this.ports.store.setProfile({ ...p, encaixes: q });
      return as(q);
    }
    getActiveModifiers() {
      let e = this.ports.store.getProfile(),
        t = somaPassivas(e, { ...rr });
      for (let [k, v] of Object.entries(nr[e.classId].passive.modifiers)) t[k] += v;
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
// Banco: itens iguais ficam na mesma pilha.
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
    a = Array.from({ length: MOCHILA }, () => null),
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
      r = serveNaClasse(n, i);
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
        bagSize: MOCHILA,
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
    equip(e, target) {
      let t = this.getItemDef(e);
      if (!t) return Q(`INVALID_ITEM`, `Item desconhecido: ${e}`);
      if (!t.slot) return Q(`NOT_EQUIPPABLE`, `${t.name} não pode ser equipado`);
      if (!serveNaClasse(t, this.state.classId)) return Q(`CLASS_MISMATCH`, `${t.name} só pode ser usado por: ${nomesDaArma(t.classRestriction)}.`);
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
        if (!serveNaClasse(o, e)) {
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
          this.notify(`Vendido: ${ta(e)}${t > 1 ? ` ×${t}` : ``} por ${numero(i)} moedas.`, `success`),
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
    settleRun(e, t, calado = !1) {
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
        t > 0 && !calado && this.notify(`+${numero(t)} moedas depositadas no banco.`, `info`),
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
    asc: (e) => `${e.id}:ascensao`,
  },
  eu = (e) => Array.from(new Set(e)),
  tu = (e) => {
    let t = ei.indexOf(e);
    return [...ei.slice(t), ...ei.slice(0, t)];
  };
for (let p of P) {
  let b = ii.find((x) => p.id === `boss-portal-${x.portal}`);
  b && (p.label = `Enfrentar ${b.name}`);
}
const bossGold = (portal) => Math.round((2500 * 1.22 ** (portal - 1)) / 10) * 10;
// Com os dez portões fechados, todos se abrem de novo para uma terceira luta, mais difícil (ascensao.js).
const ascendeu = (feitos) => ii.every((b) => ru(b, feitos).complete);
const pecasAsc = (e, classe) => [`helmet`, `armor`, ...tu(classe).map((c) => `weapon-${c}`)].map((k) => ({ itemId: `asc-${e.portal}-${k}`, quantity: 1, kind: k.split(`-`)[0], classe: k.split(`-`)[1], rewardId: dl.asc(e) }));
// Cada portão tem duas lutas: a 1ª dá elmo, armadura e relíquia; a 2ª dá as armas de todas as linhagens. Aí ele se fecha até os dez caírem duas vezes; a 3ª dá as peças ascendidas.
function nu(e, t, n) {
  let r = new Set(t),
    primeira = !r.has(dl.helmet(e));
  if (ascendeu(t)) return { phase: `ascensao`, grants: pecasAsc(e, n), gold: Math.round(bossGold(e.portal) * 4), newRewardIds: [dl.asc(e)] };
  let grants = (
      primeira
        ? [
            { itemId: e.loot.helmet.id, quantity: 1, kind: `helmet`, rewardId: dl.helmet(e) },
            { itemId: e.loot.armor.id, quantity: 1, kind: `armor`, rewardId: dl.armor(e) },
            { itemId: e.relicId, quantity: 1, kind: `relic`, rewardId: dl.relic(e) },
          ]
        : tu(n).map((c) => ({ itemId: e.loot.weapons[c].id, quantity: 1, kind: `weapon`, classe: c, rewardId: dl.weapon(e, c) }))
    ).filter((g) => !r.has(g.rewardId)); // saves antigos podem já ter parte das armas
  return {
    phase: primeira ? `first` : `weapon`,
    grants,
    gold: Math.round(bossGold(e.portal) * (primeira ? 1 : 0.35)),
    newRewardIds: grants.map((g) => g.rewardId),
  };
}
// Em que pé está um portão: `selado`, `primeira`, `segunda` ou `terceira` luta, `fechado` (volta a abrir) ou `vencido` (acabou).
function portaoEstado(perfil, n) {
  let f = ru(oi.get(n), perfil.claimedBossRewards);
  if (f.complete) return perfil.claimedBossRewards.includes(dl.asc(oi.get(n))) ? `vencido` : ascendeu(perfil.claimedBossRewards) ? `terceira` : `fechado`;
  return !perfil.unlockedBossPortals.includes(n) ? `selado` : f.helmet ? `segunda` : `primeira`;
}
function ru(e, t) {
  let n = new Set(t),
    r = Object.fromEntries(ei.map((t) => [t, n.has(dl.weapon(e, t))])),
    i = n.has(dl.helmet(e)),
    a = n.has(dl.armor(e)),
    o = n.has(dl.relic(e));
  return { helmet: i, armor: a, relic: o, weapons: r, complete: i && a && o && ei.every((e) => r[e] || e === `archer`) }; // o arco veio depois: portão já fechado continua fechado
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
      let t = oi.get(e),
        p = this.deps.profile.read(),
        k = t && portaoEstado({ claimedBossRewards: p.claimedBossRewards, unlockedBossPortals: p.unlockedBossPortals }, e);
      return t
        ? this.isPortalUnlocked(e)
          ? k === `fechado` || k === `vencido`
            ? au(`portal-done`, k === `vencido` ? `Portão vencido: ${t.name} caiu três vezes.` : `Portão fechado: ${t.name} já caiu duas vezes. Ele se abre de novo quando os dez chefes caírem duas vezes.`)
            : (this.deps.telemetry?.record(`boss.start`, { bossId: t.id }), iu(k === `terceira` ? { ...t, name: `${t.name} Ascendente`, asc: !0 } : t))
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
        // peça que o jogador já tem não pode travar o portão: a luta conta e o resto do prêmio sai
        if (!e.ok && e.code !== `UNIQUE_VIOLATION`) return (this.removeAll(t), au(e.code, e.message));
        e.ok && t.push(n);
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
        case `mestra`:
          return this.openPanel((e) => this.deps.classes.openMestra(e));
        case `shop`:
          return this.openPanel((e) => this.deps.economy.openShop(e));
        case `bank`:
          return this.openPanel((e) => this.deps.economy.openBank(e));
        case `tecela`:
          return this.openPanel((e) => this.deps.economy.openTecela(e));
        case `labirinto`:
          return (this.deps.lugar(`labirinto`), rd());
        case `saida`:
          return (this.deps.lugar(`cidade`), rd());
        case `aventura`: {
          let n = this.deps.aventura(e.id);
          return n.ok ? (this.enterRun(), rd()) : (this.notify(n.message, `warning`), n);
        }
        case `expedition`:
          return this.startExpedition();
        case `calado`:
          return this.deps.calado();
        case `pira`:
          return this.deps.pira(e.portal);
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
      return e.ok ? (this.enterRun(), rd()) : (e.message && this.notify(e.message, `warning`), e);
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
      let a = ad[e]; // ao cair, a própria tela de derrota já avisa
      (a && this.notify(a.message, a.kind), this.notifyChange());
    }
    notify(e, t) {
      this.deps.events.emit(`ui:notification`, { message: e, kind: t });
    }
    notifyChange() {
      for (let e of this.changeListeners) e();
    }
  },
  sd = {
    novice: {
      id: `longsword`,
      classId: `novice`,
      name: `Porrete`,
      kind: `arc`,
      damage: 20,
      cooldown: 0.58,
      range: 88,
      arcHalfAngle: 1.05,
      projectileSpeed: 0,
      projectileRadius: 0,
      color: 0xf2dcaa,
    },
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
    // Armas da 2ª e da 3ª classe. `onda` = a cada quantos golpes sai a onda sagrada; `tiros` por disparo, cada um com `parte` do dano;
    // `lash` = linha reta de `largura`, com a ponta mais forte (`lanca` só muda o desenho).
    ...Object.fromEntries(
      Object.entries({
        paladin: { name: `Lança`, kind: `lash`, damage: 19, cooldown: 0.64, range: 138, color: 0xcfe0ff, largura: 34, lanca: !0 },
        templar: { name: `Espada`, kind: `arc`, damage: 20, cooldown: 0.61, range: 98, arcHalfAngle: 1.15, color: 0xffe08a, onda: 3 },
        hunter: { name: `Corrente`, kind: `lash`, damage: 20, cooldown: 0.64, range: 178, color: 0xff9a6a, largura: 27 },
        necromancer: { name: `Foice`, kind: `sweep`, damage: 17, cooldown: 0.78, range: 98, color: 0x5fe8dc },
        druid: { name: `Cajado`, kind: `bolt`, damage: 15.5, cooldown: 0.61, range: 350, projectileSpeed: 300, projectileRadius: 6, color: 0x8fe070, tiros: 3, parte: 0.44, persegue: 4.5 },
        elementalist: { name: `Cajado`, kind: `bolt`, damage: 16.5, cooldown: 0.52, range: 385, projectileSpeed: 370, projectileRadius: 7, color: 0xff9a4a },
        royal: { name: `Lança`, kind: `lash`, damage: 21, cooldown: 0.62, range: 150, color: 0xdfeaff, largura: 40, lanca: !0 },
        marshal: { name: `Espada`, kind: `arc`, damage: 21, cooldown: 0.6, range: 104, arcHalfAngle: 1.25, color: 0xffe08a, onda: 2 },
        executioner: { name: `Corrente`, kind: `lash`, damage: 22, cooldown: 0.61, range: 196, color: 0xff6a5a, largura: 31 },
        deathlord: { name: `Foice`, kind: `sweep`, damage: 19, cooldown: 0.75, range: 112, color: 0x8fdc4a },
        archdruid: { name: `Cajado`, kind: `bolt`, damage: 16.5, cooldown: 0.6, range: 365, projectileSpeed: 310, projectileRadius: 7, color: 0xb8f070, tiros: 4, parte: 0.42, persegue: 5 },
        // `fisica`: tiro que usa Força e Agilidade, no lugar do Intelecto; `spr` é o desenho do tiro
        archer: { name: `Arco`, kind: `bolt`, fisica: !0, spr: `flecha`, damage: 15.5, cooldown: 0.52, range: 390, projectileSpeed: 520, projectileRadius: 6, color: 0xd8f0b0 },
        marksman: { name: `Arco`, kind: `bolt`, fisica: !0, spr: `flecha`, damage: 19.5, cooldown: 0.52, range: 410, projectileSpeed: 560, projectileRadius: 7, color: 0xffc890 },
        sharpshooter: { name: `Arco`, kind: `bolt`, fisica: !0, spr: `flecha`, damage: 18, cooldown: 0.5, range: 430, projectileSpeed: 600, projectileRadius: 7, color: 0xffe08a, tiros: 2, parte: 0.62 },
        fencer: { name: `Florete`, kind: `lash`, damage: 15.5, cooldown: 0.47, range: 124, color: 0xdfe8ff, largura: 27, lanca: !0 },
        duelist: { name: `Florete`, kind: `lash`, damage: 17, cooldown: 0.46, range: 132, color: 0xffd0d0, largura: 30, lanca: !0 },
        swordmaster: { name: `Florete`, kind: `lash`, damage: 18.5, cooldown: 0.44, range: 140, color: 0xffb8c8, largura: 34, lanca: !0 },
        archmage: { name: `Cajado`, kind: `bolt`, damage: 17.5, cooldown: 0.51, range: 400, projectileSpeed: 390, projectileRadius: 7, color: 0xb48aff, tiros: 2, parte: 0.62 },
      }).map(([classId, w]) => [classId, { id: w.fisica ? `bow` : { arc: `longsword`, lash: `longsword`, sweep: `scythe`, bolt: `staff` }[w.kind], classId, arcHalfAngle: 0, projectileSpeed: 0, projectileRadius: 0, ...w }]),
    ),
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
    // Foice, corrente, florete e arco usam Força e Agilidade.
    // Noviço: vale o que a arma dele tiver de melhor, seja Força, Intelecto ou Força com Agilidade.
    novo = e.classId === BASE,
    maior = (st, agi) => Math.max(st.physicalDamage / i.physicalDamage, st.magicDamage / i.magicDamage, (st.physicalDamage + agi * 1.5) / (i.physicalDamage + nr[BASE].baseAttributes.agility * 1.5)),
    power = (st, agi) => (novo ? maior(st, agi) : a.kind === `bolt` && !a.fisica ? st.magicDamage : st.physicalDamage + (a.kind === `sweep` || a.kind === `lash` || a.fisica ? agi * 1.5 : 0)),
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
      critDmg: t.critDamagePct / 100,
      speed: t.speedPct / 100,
      ghost: 1 + t.ghostPct / 100,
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
  if (e === `mestra`) return { ...t, id: e, kind: `mestra` };
  if (e === `shop`) return { ...t, id: e, kind: `shop` };
  if ([`bank`, `tecela`, `labirinto`, `saida`, `calado`].includes(e)) return { ...t, id: e, kind: e };
  if (e === `vale` || e === `castelo`) return { ...t, id: e, kind: `aventura` };
  if (e.startsWith(`pira-`)) return { ...t, id: e, kind: `pira`, portal: +e.slice(5) };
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
    bancado = { xp: 0, coins: 0, kills: 0, n: 0 }; // o que desta expedição já foi para o perfil
    simPausada = null;
    lugar = `cidade`;
    portalUsado = null;
    pending = null;
    unsubs = [];
    constructor(e) {
      ((this.store = e.store), (this.bus = e.bus), (this.grava = e.grava ?? (() => !0))); // `grava`: põe o jogo salvo no aparelho na hora e diz se deu
      this.store.getProfile().uid || this.store.update((t) => ({ ...t, uid: novoUid() }));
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
          combat: { startExpedition: (e) => this.abrePortal(e) },
          boss: {
            isPortalUnlocked: (e) => this.bosses.isPortalUnlocked(e),
            startBoss: (e) => this.startBoss(e),
          },
          classes: { openTrainer: (e) => this.ui?.showTrainer(e), openMestra: (e) => this.ui?.showMestra(e) },
          economy: { openShop: (e) => this.ui?.showShop(e), openBank: (e) => this.ui?.showBank(e), openTecela: (e) => this.ui?.showTecela(e) },
          lugar: (e) => this.vaiPara(e),
          aventura: (e) => this.startAventura(e),
          calado: () => this.calado(),
          pira: (i) => this.pira(i),
          events: { subscribe: (e, t) => this.bus.on(e, t), emit: (e, t) => this.bus.emit(e, t) },
        })),
        this.unsubs.push(
          this.bus.on(`combat:wave-complete`, ({ wave: e }) => {
            ((this.runBestWave = Math.max(this.runBestWave, e)), this.bosses.unlockMilestone(e));
          }),
          this.bus.on(`run:checkpoint`, (e) => this.saveCheckpoint(e)),
          this.bus.on(`expedition:pickup`, ({ itemId: id }) => (this.pickupRunLoot(id), this.guardaChao())),
          this.bus.on(`equipment:changed`, () => (toca(`equipa`), this.refreshRun())),
          this.bus.on(`economy:changed`, () => this.mode === `city` && toca(`moeda`)),
          this.bus.on(`expedition:soul`, ({ soul }) => (this.bankSouls([soul]), this.guardaChao())),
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
    // Guarda a expedição inteira no save: a cada horda vencida e ao voltar para a cidade.
    saveCheckpoint(e) {
      let s = e.snapshot;
      if (this.runId === null || !s) return;
      this.store.update((t) => ({
        ...t,
        bestWave: Math.max(t.bestWave, this.runBestWave),
        pendingRun: { runId: this.runId, wave: s.wave, bestWave: this.runBestWave, totalXp: s.totalXp, runCoins: s.runCoins, runKills: s.runKills, bancado: { ...this.bancado }, retrato: e.retrato },
      }));
    }
    // O que saiu do chão para a mochila, ou o contrário, entra no save junto com a expedição: fechar o jogo à força não dobra nem some com nada.
    guardaChao() {
      let s = ACTIVE_SIM;
      if (this.mode !== `expedition` || !s || s.ended || !this.store.getProfile().pendingRun) return;
      this.saveCheckpoint({ snapshot: { wave: s.wave, totalXp: s.totalXp, runCoins: s.runCoins, runKills: s.runKills }, retrato: s.retrato() });
    }
    // Passa para o perfil só o que ainda não tinha sido guardado.
    bancaParcial(e, wave, calado = !1) {
      let b = this.bancado,
        id = `${this.runId}#${++b.n}`,
        ganho = { xp: Math.max(0, e.totalXp - b.xp), coins: Math.max(0, e.runCoins - b.coins), kills: Math.max(0, e.runKills - b.kills) };
      Object.assign(b, { xp: e.totalXp, coins: e.runCoins, kills: e.runKills });
      this.settleRunResult(id, { totalXp: ganho.xp, runCoins: ganho.coins, runKills: ganho.kills }, wave, calado);
      return ganho;
    }
    get pausada() {
      return this.mode !== `expedition` ? (this.store.getProfile().pendingRun ?? null) : null;
    }
    // Volta à cidade sem encerrar: a simulação fica parada na memória e o retrato dela no save.
    suspendExpedition(sim) {
      if (this.runId === null) return;
      this.bancaParcial({ totalXp: sim.totalXp, runCoins: sim.runCoins, runKills: sim.runKills }, this.runBestWave);
      this.saveCheckpoint({ snapshot: { wave: sim.wave, totalXp: sim.totalXp, runCoins: sim.runCoins, runKills: sim.runKills }, retrato: sim.retrato() });
      ((this.simPausada = sim), (this.mode = `city`), (this.lugar = `cidade`));
      this.notify(`Expedição pausada na horda ${sim.wave}. Use o portal para continuar.`, `info`);
      this.nav?.toCity();
    }
    abrePortal(e) {
      let r = this.pausada;
      // com a Vigília aberta, o portal pergunta para onde ir
      if (abertaEm(this.store.getProfile().prova, `expedicao`) && this.ui) {
        this.ui.showVigilia(() => this.comecaRito(`vigilia`), () => (this.abreExpedicao(e), this.hub.enterRun()));
        return nf(`escolha`, ``);
      }
      return this.abreExpedicao(e);
    }
    abreExpedicao(e) {
      let r = this.pausada;
      if (!r) return this.startExpedition(e);
      this.ui.showExpedicao(
        { wave: r.wave, runLevel: r.retrato.runLevel, runKills: r.runKills },
        () => this.retomaExpedicao(),
        () => this.encerraExpedicao(),
      );
      return tf(void 0);
    }
    retomaExpedicao() {
      let r = this.pausada;
      if (!r || !this.nav || this.mode !== `city`) return nf(`busy`, `Já existe uma atividade em andamento.`);
      ((this.runId = r.runId), (this.runBestWave = r.bestWave ?? 0), (this.bancado = { ...r.bancado }));
      return this.entraNaExpedicao({ sim: this.simPausada, salvo: r.retrato, startWave: r.wave });
    }
    encerraExpedicao() {
      let r = this.pausada;
      if (!r) return;
      ((this.runId = r.runId), (this.bancado = { ...r.bancado }));
      this.bancaParcial(r, r.bestWave ?? 0);
      ((this.runId = null), (this.simPausada = null));
      this.store.update((t) => ({ ...t, pendingRun: null }));
      this.notify(`Expedição da horda ${r.wave} encerrada.`, `success`);
    }
    // Troca entre cidade e labirinto.
    vaiPara(lugar) {
      ((this.lugar = lugar), (this.portalUsado = null), this.nav?.toCity());
    }
    fuseSouls(idx) {
      let p = this.store.getProfile(),
        bag = [...p.soulBag],
        l = idx.map((i) => bag[i]);
      if (l.length !== 3 || new Set(idx).size !== 3 || l.some((s) => !s)) return { ok: !1, message: `Escolha 3 almas guardadas.` };
      let nivel = soulLevel(l[0]);
      if (l.some((s) => soulLevel(s) !== nivel)) return { ok: !1, message: `As 3 almas precisam ser do mesmo nível.` };
      if (nivel >= SOUL_RARITY.length) return { ok: !1, message: `Almas míticas não sobem mais.` };
      if (!this.spendBankGold(FUSAO_CUSTO[nivel - 1]).ok) return { ok: !1, message: `Faltam moedas no banco.` };
      let soul = { ...novaAlma(nivel + 1, soulAspecto(l[0]), ++this.runSeq), minionSkin: l[0].minionSkin ?? null };
      for (let i of idx) bag[i] = null;
      bag[idx[0]] = soul;
      this.store.update((t) => ({ ...t, soulBag: bag }));
      return { ok: !0, soul };
    }
    bankSouls(list) {
      if (!list.length) return;
      let p = this.store.getProfile(),
        bag = Array.isArray(p.soulBag) ? [...p.soulBag] : Array.from({ length: ALMAS_GUARDADAS }, () => null),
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
        bag = Array.isArray(p.soulBag) ? [...p.soulBag] : Array.from({ length: ALMAS_GUARDADAS }, () => null),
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
        bag = Array.isArray(p.soulBag) ? [...p.soulBag] : Array.from({ length: ALMAS_GUARDADAS }, () => null),
        s = bag[idx];
      if (!s) return nf(`NOT_FOUND`, `Alma não encontrada.`);
      let price = soulPrice(s);
      bag[idx] = null;
      this.store.update((t) => ({ ...t, soulBag: bag, bankGold: (t.bankGold || 0) + price }));
      this.notify(`Vendido: ${soulNome(s)} por ${numero(price)} moedas.`, `success`);
      return tf(void 0);
    }
    soulAction(kind, idx) {
      let p = this.store.getProfile(),
        bag = Array.isArray(p.soulBag) ? [...p.soulBag] : Array.from({ length: ALMAS_GUARDADAS }, () => null),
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
    settleRunResult(t, e, wave, calado = !1) {
      this.bankSouls(e.souls || []);
      let r = rf(this.prog(() => this.progression.bankRunProgress({ id: t, xp: e.totalXp })));
      r.ok
        ? r.value.levelsGained > 0 &&
          this.notify(`Nível ${this.store.getProfile().profileLevel}! Você tem pontos novos: abra o Treinador.`, `success`)
        : this.notify(r.message, `warning`);
      let i = this.economy.settleRun(t, e.runCoins, calado);
      i.ok || this.notify(i.message, `warning`);
      this.store.update((p) => ({
        ...p,
        bestWave: Math.max(p.bestWave, wave),
        lifetimeKills: p.lifetimeKills + e.runKills,
      }));
    }
    // Ao abrir o jogo: o que a expedição interrompida rendeu vai para o perfil e ela fica pausada no portal.
    recoverInterruptedRun() {
      let r = this.store.getProfile().pendingRun;
      if (!r || typeof r.runId != `string`) return void (r && this.store.update((t) => ({ ...t, pendingRun: null })));
      let vale = retratoValido(r.retrato) && r.retrato.classId === this.store.getProfile().classId;
      this.runId = r.runId;
      this.bancado = { xp: 0, coins: 0, kills: 0, n: 0, ...r.bancado };
      let g = this.bancaParcial(r, r.bestWave ?? r.wave ?? 0);
      this.store.update((t) => ({ ...t, pendingRun: vale ? { ...r, bancado: { ...this.bancado } } : null }));
      this.runId = null;
      this.notify(vale ? `Expedição pausada na horda ${r.wave}. Use o portal para continuar.` : `Expedição interrompida recuperada: horda ${r.wave}, +${numero(g.xp)} XP e +${numero(g.coins)} moedas.`, `success`);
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
        getProfile: () => this.store.getProfile(),
        xpForNextLevel: (e) => this.progression.getXpForNextLevel(e),
        allocateAttribute: (e, q) => af(this.prog(() => this.progression.allocateAttribute(e, q))),
        resetAttributes: () => af(this.prog(() => this.progression.resetAttributes())),
        evolui: (id) => this.mudaClasse(() => this.classes.evolui(id)),
        renasce: () => this.mudaClasse(() => this.classes.renasce()),
        comecaProva: (id) => af(this.classes.comecaProva(id)),
        aprende: (id) => af(this.classes.aprende(id)),
        refazHabil: (sugere) => af(this.classes.refazHabil(sugere)),
        fuseSouls: (l) => this.fuseSouls(l),
        equipaHab: (id, i) => af(this.classes.equipaHab(id, i)),
        equip: (e, t) => this.equipAndEvent(e, t),
        unequip: (e) => this.unequipAndEvent(e),
        moveToBank: (e, t) => af(this.inv(() => this.inventory.moveToBank(e, t))),
        moveFromBank: (e, t) => af(this.inv(() => this.inventory.moveFromBank(e, t))),
        contaItens: () => leConta().itens.filter((i) => ic(ea, i.itemId)),
        contaGuarda: (e, t, de) => this.contaGuarda(e, t, de),
        contaRetira: (e, t, para) => this.contaRetira(e, t, para),
        equipSoul: (i) => this.soulAction(`equip`, i),
        unequipSoul: (i) => this.soulAction(`unequip`, i),
        currentStats: () => this.currentStats(),
        sellSoul: (i) => this.soulSell(i),
        dropSoul: (where, i) => this.soulDrop(where, i),
        inRun: () => this.mode !== `city`,
        sell: (e, t = 1, from) => af(this.economy.sell(e, t, from)),
        drop: (e, t = 1) => {
          let r = this.inv(() => this.inventory.removeItem(e, t));
          if (r.ok && this.mode !== `city`) (this.bus.emit(`expedition:drop`, { itemId: e, quantity: t }), this.guardaChao());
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
    // ===== Banco da conta (conta.js): o mesmo nos dez jogos salvos. Só itens: almas e moedas são de cada jogo =====
    // As duas gravações (conta e jogo) saem na mesma hora. Se uma falha, a outra volta atrás; e a que vem primeiro é a que recebe o item,
    // para um desligamento no meio nunca fazer nada sumir.
    contaGuarda(e, t = 1, de = `bag`) {
      if (this.mode !== `city`) return { ok: !1, message: `O banco da conta fica na cidade.` };
      let c = leConta(),
        { uid, contaN, semConta } = this.store.getProfile(),
        n = Math.max(contaN, c.usos[uid] ?? 0) + 1,
        itens = rl(c.itens),
        tem = de === `bank` ? this.inventory.bankCount(e) : dc(this.inventory.getBag(), e);
      if (semConta) return { ok: !1, message: `Este jogo é uma cópia: ele retira do banco da conta, mas não guarda nele.` };
      if (!ic(ea, e) || !oc(t) || tem < t) return { ok: !1, message: `Este item não está mais aí.` };
      el(itens, e, t);
      if (itens.length > CONTA_ESPACOS) return { ok: !1, message: `Banco da conta cheio.` };
      if (!gravaConta({ ...c, itens, usos: { ...c.usos, [uid]: n } })) return { ok: !1, message: `Não deu para guardar: falta espaço no aparelho.` };
      let antes = this.inventory.serialize();
      this.inv(() => (de === `bank` ? this.inventory.removeFromBank(e, t) : this.inventory.removeItem(e, t)));
      this.store.update((p) => ({ ...p, contaN: n }));
      if (this.gravaJa()) return { ok: !0 };
      (gravaConta(c), this.voltaInventario(antes), this.store.update((p) => ({ ...p, contaN })));
      return { ok: !1, message: `Não deu para guardar: falta espaço no aparelho.` };
    }
    contaRetira(e, t = 1, para = `bag`) {
      if (this.mode !== `city`) return { ok: !1, message: `O banco da conta fica na cidade.` };
      let c = leConta(),
        itens = rl(c.itens);
      if (!ic(ea, e) || !oc(t) || dc(itens, e) < t) return { ok: !1, message: `Este item já saiu do banco da conta.` };
      let antes = this.inventory.serialize(),
        r = rf(this.inv(() => (para === `bank` ? this.inventory.addToBank(e, t) : this.inventory.addItem(e, t, `manual`))));
      if (!r.ok) return { ok: !1, message: r.code === `BAG_FULL` ? `Mochila cheia.` : r.message };
      tl(itens, e, t);
      if (this.gravaJa() && gravaConta({ ...c, itens })) return { ok: !0 };
      (this.voltaInventario(antes), this.gravaJa());
      return { ok: !1, message: `Não deu para retirar: falta espaço no aparelho.` };
    }
    gravaJa() {
      return this.grava(this.store.getProfile());
    }
    voltaInventario(e) {
      this.economyInventoryPort().restore(e);
      this.bus.emit(`inventory:changed`, {});
    }
    mudaClasse(faz) {
      return this.pausada ? { ok: !1, message: `Encerre a expedição pausada antes de mudar de classe.` } : af(faz());
    }
    // ===== O Limiar (missão da 3ª classe) =====
    mudaProva(q) {
      this.store.update((t) => ({ ...t, prova: { ...t.prova, ...q } }));
    }
    // Uma brasa achada na Expedição, no Vale ou no Castelo.
    ganhaBrasa(k) {
      let v = this.store.getProfile().prova;
      if (!v || !v.acordou || v[k]) return;
      this.mudaProva({ [k]: 1 });
      let n = brasasDe(this.store.getProfile().prova);
      toca(`nivel`);
      this.notify(`${BRASAS[k].nome} (${n} de 3). ${n === 3 ? `Leve as três ao Calado, no labirinto.` : `Falta ${n === 2 ? `uma brasa` : `mais ${3 - n} brasas`}.`}`, `success`);
    }
    // Falar com o Calado: mostra o que ele diz e anda a missão.
    calado() {
      let p = this.store.getProfile(),
        v = p.prova,
        e = etapaDa(v),
        falas = falaDoCalado(p);
      if (e === `acordar`) (this.mudaProva({ acordou: 1 }), toca(`nivel`));
      this.ui?.showCalado(falas, e === `sombra` ? { rotulo: `Enfrentar a sombra`, faz: () => this.comecaRito(`sombra`) } : null);
      return tf(void 0);
    }
    // Uma das quatro piras mortas do labirinto. Fora de ordem, todas apagam.
    pira(i) {
      let v = this.store.getProfile().prova;
      if (etapaDa(v) !== `piras`) return (this.notify(v?.piras >= 4 ? `${PIRAS[i].nome}: acesa.` : `${PIRAS[i].nome}: fria há muito tempo.`, `info`), tf(void 0));
      let ordem = ordemPiras(v.classe);
      if (ordem.indexOf(i) < v.piras) return (this.notify(`Esta pira já está acesa.`, `info`), tf(void 0));
      if (ordem[v.piras] !== i) {
        this.mudaProva({ piras: 0 });
        (toca(`erro`), this.notify(v.piras ? `As chamas se recusam: todas as piras apagaram.` : `A brasa não pega. Não é esta a primeira.`, `warning`));
      } else {
        this.mudaProva({ piras: v.piras + 1 });
        (toca(`nivel`), this.notify(v.piras === 3 ? `As quatro piras ardem. Volte ao Calado.` : `${PIRAS[i].nome} acesa (${v.piras + 1} de 4).`, `success`));
      }
      this.bus.emit(`limiar:mudou`, {});
      return tf(void 0);
    }
    // As duas lutas próprias da missão: a vigília (portal da expedição) e a sombra (labirinto).
    comecaRito(tipo) {
      let v = this.store.getProfile().prova;
      if (!(tipo === `vigilia` ? abertaEm(v, `expedicao`) : etapaDa(v) === `sombra`)) return nf(`locked`, `Ainda não.`);
      if (!this.nav) return nf(`no-navigator`, `Navegação indisponível.`);
      if (this.mode !== `city`) return nf(`busy`, `Já existe uma atividade em andamento.`);
      ((this.mode = `boss`), (this.lugar = tipo === `sombra` ? `labirinto` : `cidade`), (this.portalUsado = tipo === `sombra` ? `calado` : null));
      let i = this.currentStats();
      this.hub.enterRun();
      this.nav.toExpedition({
        bus: this.bus,
        classId: this.store.getProfile().classId,
        maxHp: i.maxHp,
        bonuses: i.bonuses,
        ...this.runLoadout(),
        boss: defRito(tipo),
        onEnd: (e) => this.fimDoRito(tipo, e.reason),
      });
      return tf(void 0);
    }
    fimDoRito(tipo, motivo) {
      this.mode = `city`;
      if (motivo === `boss-victory`) {
        let nivel = this.store.getProfile().profileLevel,
          premio = tipo === `sombra` ? 2 : 1;
        this.settleRunResult(`rito-${tipo}-${Date.now()}`, { totalXp: Math.round(so(nivel, to) * premio), runCoins: 8000 * premio, runKills: 0 }, 0);
        if (tipo === `vigilia`) {
          this.ganhaBrasa(`expedicao`);
          this.pending = { title: BRASAS.expedicao.nome, lines: [`O Arauto caiu e deixou uma brasa que não queima. De perto, ela sussurra um verso:`, `“${versos(this.store.getProfile().prova.classe).expedicao}”`, `O Calado, no labirinto, guarda os versos que você ouvir.`] };
        } else {
          this.mudaProva({ sombra: 1 });
          let p = this.store.getProfile(),
            falta = NIVEL_GRAU[3] - p.profileLevel;
          this.pending = { title: `Agora só há um de você`, lines: [`A sombra se desfez, e com ela o que segurava você.`, falta > 0 ? `Chegue ao nível ${NIVEL_GRAU[3]} e a Mestra das Classes fará de você ${nr[p.prova.classe].name}.` : `Volte à Mestra das Classes: ela fará de você ${nr[p.prova.classe].name}.`] };
        }
      } else if (motivo === `death`) this.pending = { title: `Derrota`, lines: [tipo === `vigilia` ? `As piras se apagaram. A vigília pode ser tentada de novo pelo portal.` : `A sombra venceu desta vez. O Calado abre o Limiar de novo quando você quiser.`] };
      this.nav?.toCity();
    }
    // Histórias terminadas cuja festa ainda não apareceu.
    festasPendentes() {
      let p = this.store.getProfile();
      return [`vale`, `castelo`].filter((k) => historiaFeita(p, k) && !(p.festas ?? []).includes(k));
    }
    festaHistoria(k) {
      let p = this.store.getProfile(),
        nova = !leConta().historias.includes(k);
      contaHistoria(k);
      if ((p.festas ?? []).includes(k)) return null;
      this.store.update((t) => ({ ...t, festas: [...(t.festas ?? []), k] }));
      return premioHistoria(p, k, nova);
    }
    takePendingResult() {
      let e = this.pending;
      return ((this.pending = null), e);
    }
    getMode() {
      return this.mode;
    }
    enterCity() {
      this.mode = `city`;
    }
    dispose() {
      for (let e of this.unsubs.splice(0)) e();
      this.hub.dispose();
    }
    startExpedition(e) {
      if (!this.nav) return nf(`no-navigator`, `Navegação indisponível.`);
      if (this.mode !== `city`) return nf(`busy`, `Já existe uma atividade em andamento.`);
      if (this.pausada) return nf(`paused`, `Há uma expedição pausada: continue ou encerre pelo portal.`);
      ((this.runId = `run-${Date.now()}-${++this.runSeq}`), (this.runBestWave = 0), (this.bancado = { xp: 0, coins: 0, kills: 0, n: 0 }));
      return this.entraNaExpedicao({ startWave: e });
    }
    entraNaExpedicao(extra) {
      this.mode = `expedition`;
      this.simPausada = null;
      let r = this.currentStats();
      this.nav.toExpedition({
        bus: this.bus,
        classId: this.store.getProfile().classId,
        maxHp: r.maxHp,
        bonuses: r.bonuses,
        ...extra,
        ...this.runLoadout(),
        onEnd: (e) => this.finishExpedition(e),
        onPausa: (sim) => this.suspendExpedition(sim),
      });
      return tf(void 0);
    }
    finishExpedition(e) {
      if (this.runId === null) return;
      this.bancaParcial(e, this.runBestWave, !0);
      ((this.runId = null), (this.mode = `city`), (this.lugar = `cidade`));
      this.store.update((t) => ({ ...t, pendingRun: null }));
      this.notify(`Expedição encerrada na horda ${e.wave}: ${numero(e.totalXp)} XP e ${numero(e.runCoins)} moedas no total.`, `success`);
      this.nav?.toCity();
    }
    startBoss(e) {
      if (!this.nav) return nf(`no-navigator`, `Navegação indisponível.`);
      if (this.mode !== `city`) return nf(`busy`, `Já existe uma atividade em andamento.`);
      let t = rf(this.bosses.startBoss(e));
      if (!t.ok) return t;
      let n = t.value;
      ((this.mode = `boss`), (this.lugar = `labirinto`), (this.portalUsado = n.portal));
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
    // ===== Aventuras (Vale das Runas e Castelo Carmesim) =====
    // O progresso fica em `profile.aventuras[id]`; XP e moedas vão para o perfil a cada passo guardado.
    startAventura(id) {
      if (!this.nav) return nf(`no-navigator`, `Navegação indisponível.`);
      if (this.mode !== `city`) return nf(`busy`, `Já existe uma atividade em andamento.`);
      ((this.mode = `aventura`), (this.runId = `${id}-${Date.now()}-${++this.runSeq}`), (this.bancado = { xp: 0, coins: 0, kills: 0, n: 0 }));
      let r = this.currentStats(),
        p = this.store.getProfile();
      this.nav.toAventura(id, {
        bus: this.bus,
        classId: p.classId,
        maxHp: r.maxHp,
        bonuses: r.bonuses,
        ...this.runLoadout(),
        progresso: p.aventuras?.[id] ?? null,
        onGuarda: (prog, t) => this.guardaAventura(id, prog, t),
        onDescobre: (x) => this.store.update((t) => ({ ...t, descobertas: [...new Set([...(t.descobertas ?? []), x])] })),
        // história terminada: a festa das classes novas
        onHistoria: () => this.festaHistoria(id),
        // a parte da missão que fica neste mapa: aberta enquanto a brasa daqui faltar, e livre para rever depois
        limiar: p.prova?.acordou ? { aberto: abertaEm(p.prova, id), verso: versos(p.prova.classe)[id] } : null,
        onSelo: () => this.ganhaBrasa(id),
        ouro: () => this.store.getProfile().bankGold,
        onGasta: (v) => this.spendBankGold(v).ok,
        onSai: () => this.saiAventura(id),
        onEnd: () => this.saiAventura(id),
      });
      return tf(void 0);
    }
    guardaAventura(id, prog, t) {
      if (this.runId === null) return;
      let b = this.bancado;
      (t.totalXp > b.xp || t.runCoins > b.coins || t.runKills > b.kills) && this.bancaParcial(t, 0, !0);
      this.store.update((q) => ({ ...q, aventuras: { ...q.aventuras, [id]: prog } }));
    }
    saiAventura(id) {
      ((this.runId = null), (this.mode = `city`), (this.lugar = `cidade`), (this.portalUsado = id));
      this.nav?.toCity();
    }
    runLoadout() {
      let p = this.store.getProfile();
      return { souls: p.soulEquipped.filter(Boolean), relicId: p.equipment.relic?.itemId ?? null, dons: donsDoEquipamento(p.equipment), achados: p.descobertas ?? [], habs: habsEquipadas(p), niveis: niveisHab(p) };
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
          let t = n.value.grants.map((e) => ({ itemId: e.itemId, nome: `${ta(e.itemId)}${e.classe ? ` (${nr[e.classe].name})` : ``}` }));
          let fase = n.value.phase,
            feitos = this.store.getProfile().claimedBossRewards,
            venceu = ii.filter((b) => feitos.includes(dl.asc(b))).length;
          (n.value.gold > 0 && t.push(`+${numero(n.value.gold)} moedas no banco.`),
            t.push(
              fase === `first`
                ? `O portão continua aberto para uma segunda luta, que dá as armas.`
                : fase === `ascensao`
                  ? venceu < 10 ? `Chefes ascendentes vencidos: ${venceu} de 10.` : `Os dez chefes caíram três vezes. O labirinto é seu.`
                  : ascendeu(feitos)
                    ? `Os dez portões se abriram de novo! Os chefes voltaram mais fortes, com golpes novos e peças divinas.`
                    : `O portão se fechou. Quando os dez chefes caírem duas vezes, todos se abrem de novo.`,
            ),
            
            (this.pending = { title: `Vitória sobre ${e.name}`, lines: t }));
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
      let antes = this.store.getProfile(),
        g = grauDe(antes.classId),
        marco = NIVEL_GRAU[g + 1];
      if (marco && antes.profileLevel < marco && e.profile.level >= marco) this.notify(g === 0 ? `Nível ${marco}: você já pode escolher a sua 1ª classe com a Mestra das Classes, na praça.` : g === 1 ? `Nível ${marco}: você já pode escolher a sua 2ª classe com a Mestra das Classes, na praça.` : antes.renascido ? (provaFeita(antes.prova) ? `Nível ${marco}: a Mestra das Classes espera você para a 3ª classe.` : `Nível ${marco}: termine a missão do Limiar e a 3ª classe é sua.`) : `Nível ${marco}: a Mestra das Classes já pode fazer você renascer.`, `success`);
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
        modifiers: Object.entries(modsDoEquipamento(e.equipment)).reduce((m, [k, v]) => ((m[k] += v), m), this.classes.getActiveModifiers()),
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
        let t = rf(this.inv(() => this.inventory.addItem(e, 1, `loot`))); // mochila cheia: vai para o banco, e `equip` a tira de lá
        if (!t.ok) return t;
      }
      t.classRestriction && armaDe(this.inventory.getClassId()) !== t.classRestriction && this.inv(() => this.inventory.onClassChanged(t.classRestriction));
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
var uf = class extends l.default.Scene {
    constructor() {
      super({ key: `BootScene` });
    }
    preload() {
      let folhas = new Map();
      for (let mt of Object.values(MON_ANIMS)) for (let v of Object.values(mt.anims)) folhas.set(v.file, v);
      for (let v of folhas.values()) this.load.spritesheet(folhaTex(v.file), v.file, { frameWidth: v.fw, frameHeight: v.fh });
      this.load.spritesheet(`portais`, `assets/city/portais.png`, { frameWidth: 48, frameHeight: 48 });
      this.load.spritesheet(`tiros`, `assets/sprites/tiros.png`, { frameWidth: 16, frameHeight: 16 });
      this.load.spritesheet(`icones`, ICONES_SRC, { frameWidth: 32, frameHeight: 32 });
      carregaHerois(this);
      this.load.spritesheet(`moradores`, `assets/hero/moradores.png`, { frameWidth: HERO.w, frameHeight: HERO.h });
      this.load.image(`city-ground-map`, CITY_MAP.ground);
      this.load.spritesheet(`moveis`, `assets/city/moveis.png`, { frameWidth: 64, frameHeight: 96 });
      this.load.image(`statueImg`, `assets/sprites/statueImg.png`);
      this.load.image(`santaPreta`, `assets/exp/santa.png`);
      this.load.image(`poste`, `assets/city/poste.png`);
      this.load.image(`arenas`, `assets/exp/arenas.png`);
      this.load.image(`lab-ladrilhos`, `assets/maze/ladrilhos.png`);
      this.load.spritesheet(`cast-tijolos`, `assets/maze/ladrilhos.png`, { frameWidth: 32, frameHeight: 32 });
      this.load.spritesheet(`portoes`, `assets/maze/portoes.png`, { frameWidth: 96, frameHeight: 96 });
      this.load.spritesheet(`porta`, `assets/maze/porta.png`, { frameWidth: 48, frameHeight: 48 });
      this.load.spritesheet(`braseiro`, `assets/maze/braseiro.png`, { frameWidth: 40, frameHeight: 48 });
      this.load.spritesheet(`becos`, `assets/maze/becos.png`, { frameWidth: 48, frameHeight: 48 });
      this.load.image(`tecela`, `assets/city/tecela.png`);
      this.load.spritesheet(`poderes`, `assets/sprites/poderes.png`, { frameWidth: 32, frameHeight: 32 });
      this.load.spritesheet(`bonus`, `assets/sprites/bonus.png`, { frameWidth: 32, frameHeight: 32 });
      this.load.spritesheet(`saque`, `assets/sprites/saque.png`, { frameWidth: 32, frameHeight: 32 });
      this.load.spritesheet(`almas`, `assets/sprites/almas.png`, { frameWidth: 32, frameHeight: 32 });
      this.load.spritesheet(`adornos`, `assets/exp/adornos.png`, { frameWidth: 52, frameHeight: 52 });
      this.load.spritesheet(`efeitos`, `assets/sprites/efeitos.png`, { frameWidth: 32, frameHeight: 32 });
      // recortes de tools/recortar_aventuras.py
      this.load.spritesheet(`av-pecas`, `assets/aventura/pecas.png`, { frameWidth: 64, frameHeight: 64 });
      this.load.spritesheet(`av-grandes`, `assets/aventura/grandes.png`, { frameWidth: 112, frameHeight: 144 });
      this.load.spritesheet(`av-arcos`, `assets/aventura/arcos.png`, { frameWidth: 64, frameHeight: 64 });
      this.load.spritesheet(`av-vila`, VILA_ARTE, { frameWidth: 80, frameHeight: 88 });
      // Castelo: tools/gerar_gotico.py
      for (let [id, v] of Object.entries(GENTE)) this.load.spritesheet(`av-g-${id}`, v.file, { frameWidth: v.fw, frameHeight: v.fh });
      this.load.spritesheet(`av-gotico`, `assets/aventura/gotico/ladrilhos.png`, { frameWidth: 16, frameHeight: 16 });
      this.load.image(`av-g-objetos`, `assets/aventura/gotico/objetos.png`);
      this.load.spritesheet(`av-moveis`, `assets/aventura/gotico/moveis.png`, { frameWidth: 136, frameHeight: 112 });
      this.load.image(`av-f-nobre`, `assets/aventura/gotico/fundo-nobre.png`);
      this.load.image(`av-f-vitral`, `assets/aventura/gotico/fundo-vitral.png`);
      this.load.image(`av-f-gruta`, `assets/aventura/gotico/fundo-gruta.png`);
      this.load.image(`av-f-cristais`, `assets/aventura/gotico/fundo-cristais.png`);
      this.load.image(`av-f-sangue`, `assets/aventura/gotico/fundo-sangue.png`);
      this.load.image(`av-f-ouro`, `assets/aventura/gotico/fundo-ouro.png`);
      this.load.image(`av-f-ouro2`, `assets/aventura/gotico/fundo-ouro2.png`);
      this.load.image(`av-f-nuvens`, `assets/aventura/gotico/fundo-nuvens.png`);
      this.load.image(`av-f-vila`, `assets/aventura/gotico/fundo-vila.png`);
      this.load.image(`av-f-ceu`, `assets/aventura/gotico/fundo-ceu.png`);
      this.load.image(`av-f-cidade`, `assets/aventura/gotico/fundo-cidade.png`);
      this.load.image(`av-terreno`, `assets/aventura/terreno.png`);
      (this.load.spritesheet(`portalSwirl`, `assets/city/portal.png`, {
          frameWidth: 48,
          frameHeight: 48,
        }),
        this.load.image(`monSoul`, `assets/sprites/alma-monstro.png`),
        this.load.spritesheet(`knightIdle`, `assets/sprites/knightIdle.png`, { frameWidth: 120, frameHeight: 120 }),
        this.load.spritesheet(`koboldIdle`, `assets/sprites/koboldIdle.png`, { frameWidth: 120, frameHeight: 120 }),
        this.load.spritesheet(`vikingIdle`, `assets/sprites/vikingIdle.png`, { frameWidth: 120, frameHeight: 120 }));
    }
    create() {
      (te(this), ne(this), re(this));
      // pixel art nítida: só os sprites; chão pintado e brilhos continuam suaves
      for (let k of this.textures.getTextureKeys())
        /^(av-|cast-|mon-|hero-|moradores|moveis|portoes|porta|braseiro|becos|tecela|poderes|bonus|saque|almas|city-ground-map|adornos|efeitos|portais|tiros|poste|statueImg|santaPreta|portalSwirl|knightIdle|vikingIdle|koboldIdle|monSoul|icones)/.test(k) &&
          this.textures.get(k).setFilter(l.default.Textures.FilterMode.NEAREST);
      aparaQuadros(this.textures);
      animaHerois(this);
      MORADORES.forEach((_, i) => this.anims.create({ key: `morador-${i}`, frames: this.anims.generateFrameNumbers(`moradores`, { start: i * 2, end: i * 2 + 1 }), frameRate: 1.6, repeat: -1 }));
      for (let [tid, mt] of Object.entries(MON_ANIMS))
        for (let [an, v] of Object.entries(mt.anims))
          this.anims.create({
            key: `mon-${tid}-${an}`,
            frames: this.anims.generateFrameNumbers(folhaTex(v.file), { start: v.start, end: v.end }),
            frameRate: v.fps,
            repeat: v.loop ? -1 : 0,
          });
      for (let [id, v] of Object.entries(GENTE)) this.anims.create({ key: `gente-${id}`, frames: this.anims.generateFrameNumbers(`av-g-${id}`, { start: 0, end: v.n }), frameRate: v.fps, repeat: -1 });
      this.anims.create({ key: `trainer-idle`, frames: this.anims.generateFrameNumbers(`knightIdle`, { start: 0, end: 13 }), frameRate: 8, repeat: -1 }), this.anims.create({ key: `merchant-idle`, frames: this.anims.generateFrameNumbers(`vikingIdle`, { start: 0, end: 12 }), frameRate: 8, repeat: -1 }), this.anims.create({ key: `banker-idle`, frames: this.anims.generateFrameNumbers(`koboldIdle`, { start: 0, end: 5 }), frameRate: 8, repeat: -1 }), (this.anims.create({
          key: `portal-spin`,
          frames: this.anims.generateFrameNumbers(`portalSwirl`, { start: 0, end: 5 }),
          frameRate: 8,
          repeat: -1,
        }),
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
          .text(0, 0, TOQUE ? `!` : `E`, {
            fontFamily: `Cinzel, Georgia, serif`,
            fontSize: `12px`,
            color: `#ffe9d0`,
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
        this.bg.fillStyle(0x07050b, 1),
        this.bg.fillRect(-n / 2 - 2, -15, n + 4, 30),
        this.bg.fillStyle(0x4c4658, 1),
        this.bg.fillRect(-n / 2, -13, n, 26),
        this.bg.fillStyle(0x140e17, 1),
        this.bg.fillRect(-n / 2 + 2, -11, n - 4, 22),
        this.bg.fillStyle(0xa81c28, 1),
        this.bg.fillRect(-n / 2 + 5, -8, 18, 16),
        this.chip.setPosition(-n / 2 + 14, 0),
        this.label.setPosition(-n / 2 + 8 + 22 + 8, 0),
        this.container.setPosition(t.x, t.y + 40).setVisible(!0));
    }
    hide() {
      this.container.setVisible(!1);
    }
    destroy() {
      this.container.destroy(!0);
    }
  },
  // HUD da cidade e do labirinto, em HTML: classe e XP, moedas, mochila e o mapa do que já foi explorado.
  HubHud = class {
    static visto = new Set();
    constructor(s, lugar) {
      ((this.s = s), (this.lugar = lugar), (this.visto = HubHud.visto));
      this.el = Z(`div`, { class: `hub-hud` });
      s.ui.host.append(this.el);
      if (TOQUE) {
        this.controles = new Controles(s.ui.host, [
          { id: `dash`, cls: `tq-esquiva`, nome: `Esquiva`, ico: acaoEl(`esquiva`), aperta: () => (this.esquiva = !0) },
          { id: `acao`, cls: `tq-acao some`, nome: ``, ico: acaoEl(`falar`), aperta: () => (this.age = !0) },
        ]);
      }
      this.off = s.store.subscribe(() => this.pinta());
      this.pinta();
    }
    pinta() {
      let p = this.s.store.getProfile(),
        precisa = so(p.profileLevel, to),
        pontos = p.unspentAttributePoints,
        hab = pontosLivres(p),
        sobe = podeRenascer(p) || opcoes(p).some((o) => !o.falta || (o.falta === `prova` && !p.prova)),
        barra = Z(`i`, { class: `cheia` });
      barra.style.width = `${Math.min(100, (100 * p.profileXp) / precisa)}%`;
      this.mapa = this.lugar === `labirinto` ? Z(`canvas`, { class: `mini`, width: LAB_MAPA[0].length * 5, height: LAB_MAPA.length * 5, style: `width:${LAB_MAPA[0].length * 3}px` }) : null;
      this.el.replaceChildren(
        Z(
          `div`,
          { class: `hub-eu` },
          Z(`strong`, {}, `${nr[p.classId].name} · ${p.profileLevel}`),
          Z(`div`, { class: `fio`, title: `${p.profileXp} / ${precisa} XP` }, Z(`div`, { class: `cano` }, barra), Z(`i`, { class: `arte` })),
          hab > 0 ? Z(`small`, {}, `${hab} ${hab > 1 ? `pontos` : `ponto`} de habilidade no Treinador`) : ``,
          pontos ? Z(`small`, {}, `${pontos} ${pontos > 1 ? `pontos` : `ponto`} de atributo no Treinador`) : ``,
          sobe ? Z(`small`, { class: `sobe` }, `A Mestra das Classes chama você`) : ``,
          p.prova && !sobe ? Z(`small`, { class: `sobe` }, `${PROVAS[p.prova.classe].titulo}: ${resumoDa(p.prova)}`) : ``,
          p.pendingRun ? Z(`small`, { class: `pausa` }, `Expedição pausada · horda ${p.pendingRun.wave}`) : ``,
        ),
        Z(
          `div`,
          { class: `hub-dir` },
          Z(`span`, { class: `ouro` }, icoEl(`misc`, 4, 20), numero(p.bankGold)),
          Z(`button`, { class: `so-icone`, type: `button`, title: `Inventário (H)`, onclick: (ev) => (ev.currentTarget.blur(), this.s.bus.emit(`ui:inventory-request`, { onClose: () => {} })) }, acaoEl(`mochila`, 26)),
          Z(`button`, { class: `so-icone`, type: `button`, title: `Configurações`, onclick: (ev) => (ev.currentTarget.blur(), abreConfig()) }, acaoEl(`config`, 26)),
        ),
        this.mapa ?? ``,
      );
      this.cel = null;
    }
    update(pos) {
      if (!this.mapa) return;
      let cx = Math.floor(pos.x / LAB_CEL),
        cy = Math.floor(pos.y / LAB_CEL),
        k = cx + cy * 100;
      if (k === this.cel) return;
      this.cel = k;
      for (let y = cy - 3; y <= cy + 3; y++) for (let x = cx - 3; x <= cx + 3; x++) this.visto.add(x + y * 100);
      let g = this.mapa.getContext(`2d`),
        perfil = this.s.store.getProfile();
      g.clearRect(0, 0, 999, 999);
      LAB_MAPA.forEach((l, y) =>
        [...l].forEach((c, x) => {
          if (c === `#` || !this.visto.has(x + y * 100)) return;
          g.fillStyle = `#5b5470`;
          g.fillRect(x * 5, y * 5, 5, 5);
        }),
      );
      for (let [n, q] of Object.entries(LAB.portoes)) {
        let x = q.x / LAB_CEL,
          y = Math.floor(q.y / LAB_CEL);
        if (!this.visto.has(x + y * 100)) continue;
        g.fillStyle = { selado: `#a0455a`, fechado: `#3a3448`, vencido: `#3a3448`, terceira: `#fff2c0` }[portaoEstado(perfil, +n)] ?? `#f2c46b`;
        g.fillRect(x * 5 - 3, y * 5 - 1, 6, 6);
      }
      // a missão marca no mapa quem ou o que procurar
      let etapa = etapaDa(perfil.prova),
        marca = (q, cor, t = 7) => ((g.fillStyle = `#000`), g.fillRect((q.x / LAB_CEL) * 5 - t / 2 - 1, (q.y / LAB_CEL) * 5 - t / 2 - 2, t + 2, t + 2), (g.fillStyle = cor), g.fillRect((q.x / LAB_CEL) * 5 - t / 2, (q.y / LAB_CEL) * 5 - t / 2 - 1, t, t));
      if ([`acordar`, `sombra`].includes(etapa) || this.visto.has(Math.floor(LAB.calado.x / LAB_CEL) + Math.floor(LAB.calado.y / LAB_CEL) * 100)) marca(LAB.calado, [`acordar`, `sombra`].includes(etapa) ? `#ffe9a0` : `#8f86a8`, etapa ? 7 : 5);
      if (etapa === `piras`) LAB.piras.forEach((q, i) => marca(q, ordemPiras(perfil.prova.classe).indexOf(i) < perfil.prova.piras ? `#fff` : `#${PIRAS[i].cor.toString(16).padStart(6, `0`)}`));
      g.fillStyle = `#8fd0ff`;
      g.fillRect(LAB.spawn.x / LAB_CEL * 5 - 3, Math.floor(LAB.spawn.y / LAB_CEL) * 5, 5, 5);
      g.fillStyle = `#fff`;
      g.fillRect(cx * 5, cy * 5, 5, 5);
    }
    // Botão de ação do celular: aparece perto de alguém ou de um portão, com o nome da ação.
    acao(txt) {
      let b = this.controles?.botoes.acao;
      if (!b) return;
      (poeCls(b.el, `some`, !txt), poeTxt(b.el.lastChild, txt ?? ``));
      let ico = /^(Falar|Conversar)/.test(txt || `Falar`) ? `falar` : `entrar`;
      ico !== this.icoAcao && txt && (b.icoEl.replaceWith((b.icoEl = acaoEl(ico))), (this.icoAcao = ico));
    }
    destroy() {
      (this.off(), this.el.remove(), this.controles?.el.remove());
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
    constructor() {
      super({ key: `CityScene` });
    }
    // Dá para o herói pisar aqui? Limites do lugar, chão do mapa e obstáculos.
    livre = (x, y) => {
      let b = this.bounds,
        r = T.radius;
      if (x < b.minX + r || y < b.minY + r || x > b.maxX - r || y > b.maxY - r || !maskOk(CITY_MASK, x, y)) return !1;
      return !this.solids.some((q) => Math.hypot(x - Math.min(Math.max(x, q.x), q.x + q.w), y - Math.min(Math.max(y, q.y), q.y + q.h)) < r - 0.01);
    };
    create() {
      this.services = lf(this);
      let { world: e, store: t, bus: n, session: r, ui: i } = this.services;
      let lugar = r.lugar;
      this.pos = this.chegada(lugar, r.portalUsado);
      ((this.lugar = lugar),
        (this.anchors = B(lugar)),
        (this.solids = R(lugar)),
        (this.bounds = z(lugar)),
        (CITY_MASK = lugar === `labirinto` ? labMask() : makeMask(this, `city-ground-map`, ...CITY_MAP.spawn, 0, 0, 1, PIXEL)),
        (this.pos = livrePerto(this.livre, this.pos.x, this.pos.y)),
        corDeFundo(this, 0x07060c),
        (this.art = en(this, lugar)),
        (this.hud = new HubHud(this.services, lugar)),
        this.cleanups.push(() => this.hud.destroy()),
        (this.avatar = new rn(this, t.getProfile().classId, this.pos)),
        (this.prompt = new df(this)),
        re(this),
        (this.vignette = this.add.image(0, 0, `fx-vignette`).setScrollFactor(0).setDepth(99999).setVisible(false)),
        (this.keys = this.createKeys()),
        this.input.keyboard?.addCapture(`UP,DOWN,LEFT,RIGHT,SPACE`));
      let portoes = () => {
        for (let n = 1; n <= 10; n++) this.art?.setPortao(n, portaoEstado(t.getProfile(), n));
      };
      portoes();
      let limiar = () => (this.art?.setProva(t.getProfile().prova), (this.hud.cel = null));
      limiar();
      this.cleanups.push(t.subscribe(limiar));
      (this.cleanups.push(e.onBossPortalChange(portoes)),
        this.cleanups.push(n.on(`class:changed`, ({ classId: e }) => this.avatar?.setClass(this, e))),
        e.enterScene(lugar),
        r.enterCity(),
        this.cleanups.push(
          n.on(`world:interact`, ({ point: e }) => {
            r.interact(e);
          }),
        ));
      let a = r.takePendingResult();
      (a && i.showResult(a.title, a.lines, () => void 0),
        this.festas(r, i, !!a),
        this.scale.on(`resize`, this.layout, this),
        this.cleanups.push(() => this.scale.off(`resize`, this.layout, this)),
        this.layout(),
        (this.camReady = !1),
        this.events.once(l.default.Scenes.Events.SHUTDOWN, this.teardown, this));
    }
    // Histórias terminadas cuja festa não apareceu. Espera a tela de entrada e a janela de resultado saírem.
    festas(r, ui, espera) {
      if (NA_ENTRADA) return void window.addEventListener(`entrou`, () => this.sys.isActive() && this.festas(r, ui), { once: !0 });
      if (espera || ui.hasOpenPanel()) return void this.time.delayedCall(400, () => this.festas(r, ui));

      let k = r.festasPendentes()[0];
      k && celebra(ui.host, r.festaHistoria(k)).then(() => this.festas(r, ui));
    }
    // Onde o herói aparece: ao lado de onde ele veio.
    chegada(lugar, portal) {
      let veio = this.lugar;
      if (lugar === `labirinto`) {
        let q = portal === `calado` ? LAB.calado : portal ? LAB.portoes[portal] : LAB.spawn;
        // longe o bastante do portão para não entrar de novo sem querer
        return { x: q.x, y: q.y + 64 };
      }
      if (portal === `vale` || portal === `castelo`) return { x: CITY_MAP[portal][0], y: CITY_MAP[portal][1] + 80 };
      return veio === `labirinto` ? { x: CITY_MAP.porta[0], y: CITY_MAP.porta[1] + 36 } : { x: CITY_MAP.spawn[0], y: CITY_MAP.spawn[1] };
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
        (this.hud.esquiva || tocou(this.keys.dash) ||
          tocou(this.keys.shift)) &&
          this.dash.tryStart(o, this.facing) &&
          toca(`esquiva`));
      this.hud.esquiva = !1;
      for (let e = 0; e < r; e += 1) this.simulate(i, o);
      let s = o.x !== 0 || o.y !== 0 || this.dash.isDashing();
      (this.passos ??= criaPassos()).anda(this.pos.x, this.pos.y, this.lugar === `labirinto` ? `pedra` : pisoDaCidade(this.pos.x, this.pos.y), { montado: this.services.store.getProfile().classId === `royal`, calado: this.dash.isDashing() });
      (this.avatar?.update({
        pos: this.pos,
        facingX: this.facing.x,
        facingY: this.facing.y,
        moving: s,
        dashing: this.dash.isDashing(),
        timeMs: e,
      }),
        this.updateInteractions(this.services.world),
        this.updateCamera(n),
        this.hud.update(this.pos),
        this.art?.update(e));
    }
    simulate(e, t) {
      let n = t,
        r = T.speed,
        i = this.dash.update(e);
      (i && ((n = i.direction), (r = i.speed)),
        (this.pos = anda(this.livre, this.pos, { x: this.pos.x + n.x * r * e, y: this.pos.y + n.y * r * e })));
    }
    // Portão selado mostra o que falta em vez de convidar para a luta.
    rotulo(a) {
      let v = this.services.store.getProfile().prova,
        etapa = etapaDa(v);
      if (a.id === `calado`) return { ...a, label: etapa ? `Falar com o Calado` : `Falar com quem está no beco` };
      if (a.id.startsWith(`pira-`)) {
        let i = +a.id.slice(5),
          acesa = v && ordemPiras(v.classe).indexOf(i) < v.piras;
        return { ...a, parado: etapa !== `piras` || acesa, label: `${PIRAS[i].nome}: ${acesa ? `acesa` : etapa === `piras` ? `acender` : `apagada`}` };
      }
      let n = +(/^boss-portal-(\d+)$/.exec(a.id)?.[1] ?? 0);
      if (!n) return a;
      let b = ii[n - 1],
        e = portaoEstado(this.services.store.getProfile(), n);
      return { ...a, parado: [`selado`, `fechado`, `vencido`].includes(e), label: { selado: `Selado: vença a horda ${b.requiredWave}`, primeira: a.label, segunda: `Segunda luta: ${b.name}`, terceira: `Terceira luta: ${b.name} Ascendente`, fechado: `Portão fechado: ${b.name}`, vencido: `Vencido: ${b.name}` }[e] };
    }
    updateInteractions(e) {
      this.keys.inv &&
        tocou(this.keys.inv) &&
        this.services.bus.emit(`ui:inventory-request`, { onClose: () => {} });
      let t = un(this.pos, this.anchors, D[this.lugar]);
      let placa = t && this.rotulo(t);
      ((t?.id !== this.nearby?.id || placa?.label !== this.placa) &&
        ((this.nearby = t),
        (this.placa = placa?.label),
        t ? this.prompt?.show(placa) : this.prompt?.hide()),
        this.hud.acao(t && !this.rotulo(t).parado && this.rotulo(t).label),
        t && (this.hud.age || tocou(this.keys.interact)) && e.interact(t.id));
      this.hud.age = !1;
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
        r = this.hud.controles ?? this.services.world.getMoveInput();
      return { x: Math.max(-1, Math.min(1, t + r.x)), y: Math.max(-1, Math.min(1, n + r.y)) };
    }
    layout = () => {
      let e = this.scale.width,
        t = this.scale.height,
        n = this.cameras.main;
      n.setZoom(dn(e / NITIDEZ, t / NITIDEZ) * NITIDEZ);
      let r = tamanhoLugar(this.lugar);
      (n.setBounds(-200, -200, r.w + 400, r.h + 400),
        this.vignette?.setPosition(e / 2, t / 2).setDisplaySize(e, t));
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
    teardown() {
      for (let e of this.cleanups) e();
      ((this.cleanups = []),
        this.art?.destroy(),
        (this.art = null),
        this.avatar?.destroy(),
        (this.avatar = null),
        this.prompt?.destroy(),
        (this.prompt = null),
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
    maxEnemies: 400,
    maxProjectiles: 320,
    maxEffects: 200,
    spawnRingMin: 420,
    spawnRingMax: 520,
    coinChance: 0.1,
    maxStepSeconds: 0.05,
  };
// XP do nível da run: sobe devagar no começo e pesa nas hordas altas. Os níveis continuam saindo até a horda 1000.
function cp(e) {
  return Math.floor(30 + 3.3 * Math.max(1, e) ** 1.72);
}
// O que cada nível da expedição dá sozinho, além da melhoria escolhida, e o que dá cada Ascensão (nível ganho com tudo no máximo).
const POR_NIVEL = 0.01,
  POR_ASCENSAO = 0.04;
// Moedas por dificuldade da horda: rende menos depois do nível 8, para o ouro não disparar nas hordas altas.
function lp(e) {
  return 1 + Math.floor(e <= 8 ? e / 2 : 4 + (e - 8) * 0.15);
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
// Grau de perigo: um degrau a cada 10 hordas (1 a 10 = 0, 11 a 20 = 1…), por cima da curva de `nivelHorda`.
// Cada degrau soma vida, dano e monstros; como a curva de baixo também sobe, cada um pesa mais que o anterior.
const perigoDa = (w) => Math.floor((Math.max(1, w) - 1) / 10),
  reforcoVida = (d) => 1 + 0.22 * Math.min(d, 10) + 0.04 * Math.max(0, d - 10),
  reforcoDano = (d) => 1 + 0.09 * Math.min(d, 10) + 0.01 * Math.max(0, d - 10);
// E cada chefe que fica para trás (um a cada 7 hordas) deixa tudo que vem depois mais forte, o próximo chefe junto.
const chefesAntes = (w) => Math.floor((Math.max(1, w) - 1) / 7),
  porChefeVida = (c) => 1 + 0.03 * Math.min(c, 10) + 0.002 * Math.max(0, c - 10),
  porChefeDano = (c) => 1 + 0.01 * Math.min(c, 10) + 0.001 * Math.max(0, c - 10);
function up(e) {
  let t = Math.max(1, Math.floor(e)),
    n = nivelHorda(t) - 1,
    d = perigoDa(t),
    c = chefesAntes(t),
    r = Object.fromEntries(rp.map((k) => [k, 0]));
  for (let k of waveCombo(t)) r[k] = 1;
  for (let e of rp) r[e] = Math.max(0, r[e]);
  return {
    wave: t,
    durationSeconds: 40,
    budget: Math.floor(Math.min(140, 12 + 5 * n + 2 * d)),
    spawnInterval: Math.max(0.18, 0.85 * 0.92 ** n),
    spawnCount: Math.min(16, 1 + Math.floor(n / 3)),
    maxAlive: Math.floor(Math.min(110, 8 + 2.6 * n + d)),
    // do nível 13 (horda 46) em diante a curva acelera, para acompanhar o equipamento da loja
    hpMultiplier: (1 + 0.42 * n + 0.02 * n * n) * 1.1 ** Math.max(0, n - 12) * reforcoVida(d) * porChefeVida(c),
    speedMultiplier: Math.min(2.4, 1 + 0.05 * n),
    damageMultiplier: (1.15 + 0.2 * n + 0.009 * n * n) * 1.055 ** Math.max(0, n - 12) * reforcoDano(d) * porChefeDano(c),
    weights: r,
  };
}
// Elites: um monstro reforçado com um traço próprio. Aparecem da horda 4 em diante.
const ELITES = [
  { id: `veloz`, name: `Veloz`, cor: 0xffd24a, hp: 5, dano: 1.3, vel: 1.45 },
  { id: `blindado`, name: `Blindado`, cor: 0x9fb4d8, hp: 11, dano: 1.4, vel: 0.95 },
  { id: `explosivo`, name: `Explosivo`, cor: 0xff7a3a, hp: 6, dano: 1.4, vel: 1.1 },
  { id: `toxico`, name: `Tóxico`, cor: 0x7ddc4a, hp: 7, dano: 1.4, vel: 1.05 },
];
const elitesDaHorda = (w) => (w < 4 ? 0 : 1 + Math.floor(nivelHorda(w) / 12));
// Saque: chance por monstro abatido, espaço sorteado e nível do item conforme a horda.
const DROP = {
  monstro: 0.006,
  elite: 0.16,
  bonus: 0.014,
  espaco: [[`accessory`, 34], [`helmet`, 26], [`armor`, 22], [`weapon`, 18]],
  // horda mínima e peso de cada nível de item (1 a 5)
  nivel: [[1, 60], [15, 34], [90, 20], [300, 10], [600, 4]],
};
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
    bossDmg: 0,
    execDmg: 0,
    powerMult: 1,
    xpMult: 1,
  };
}
const RUN_BASE = { damageMult: 1, attackSpeedMult: 1, incomingDamageMult: 1, critChance: 0, lifesteal: 0, rangeMult: 1, abilityCdMult: 1, dashCdMult: 1, effectChance: 0, critDmg: 0, speed: 0, ghost: 1 };
const RUN_UPS = { asc: 0, dmg: 0, haste: 0, range: 0, speed: 0, hp: 0, dash: 0, ability: 0, shots: 0, guard: 0, crit: 0, critDmg: 0, leech: 0, effect: 0, regen: 0, luck: 0, boss: 0, power: 0, exec: 0, xp: 0 };
// Melhorias passivas da run. `add` soma em RUN_UPS a cada nível; `max` é o nível máximo.
var tm = [
  { id: `might`, semTeto: !0, glyph: `damage`, name: `Força Bruta`, description: `+12% de dano`, max: 5, add: { dmg: 0.12 } },
  { id: `haste`, glyph: `haste`, name: `Ritmo de Guerra`, description: `+10% de velocidade de ataque`, max: 5, add: { haste: 0.1 } },
  { id: `crit`, semTeto: !0, glyph: `crit`, name: `Olho Certeiro`, description: `+6% de chance e +12% de dano crítico`, max: 5, add: { crit: 0.06, critDmg: 0.12 } },
  { id: `reach`, glyph: `range`, name: `Alcance`, description: `+9% de alcance e de área dos poderes`, max: 4, add: { range: 0.09 } },
  { id: `mastery`, glyph: `cooldown`, name: `Domínio`, description: `Poderes, habilidade e relíquia recarregam 9% mais rápido`, max: 5, add: { ability: 0.09 } },
  { id: `multishot`, glyph: `damage`, name: `Projétil Extra`, description: `+1 projétil com 55% do dano`, max: 3, classes: [`arcanist`, `archer`], add: { shots: 1 } },
  { id: `war_cry`, semTeto: !0, glyph: `defense`, name: `Bastião`, description: `−8% de dano recebido e +6% de dano`, max: 4, classes: [`vanguard`], add: { guard: 0.08, dmg: 0.06 } },
  { id: `reaping`, semTeto: !0, glyph: `effect`, name: `Marca da Ceifa`, description: `+8% de dano e +4% de crítico`, max: 4, classes: [`reaper`], add: { dmg: 0.08, crit: 0.04 } },
  { id: `riposta`, semTeto: !0, glyph: `crit`, name: `Riposta`, description: `+7% de dano e +5% de crítico`, max: 4, classes: [`fencer`], add: { dmg: 0.07, crit: 0.05 } },
  { id: `swift`, glyph: `dash`, name: `Passo Leve`, description: `+6% de velocidade e esquiva 12% mais rápida`, max: 5, add: { speed: 0.06, dash: 0.12 } },
  { id: `vigor`, semTeto: !0, glyph: `hp`, name: `Vigor`, description: `+12% de vida máxima (cura o mesmo valor)`, max: 5, add: { hp: 0.12 } },
  { id: `hide`, glyph: `defense`, name: `Couro Reforçado`, description: `−4% de dano recebido e regenera 0,2% da vida por segundo`, max: 5, add: { guard: 0.04, regen: 0.002 } },
  { id: `vampire`, glyph: `leech`, name: `Sede de Sangue`, description: `+1,2% do dano causado vira vida`, max: 4, add: { leech: 1.2 } },
  { id: `luck`, glyph: `effect`, name: `Fortuna`, description: `+12% de chance de itens, moedas e bônus`, max: 4, add: { luck: 0.12 } },
  { id: `gigantes`, semTeto: !0, glyph: `damage`, name: `Mata-Gigantes`, description: `+15% de dano contra chefes e elites`, max: 5, add: { boss: 0.15 } },
  { id: `arsenal`, semTeto: !0, glyph: `effect`, name: `Arsenal Arcano`, description: `+12% de dano dos poderes`, max: 5, add: { power: 0.12 } },
  { id: `executor`, semTeto: !0, glyph: `crit`, name: `Golpe de Misericórdia`, description: `+18% de dano em quem está com menos de 30% da vida`, max: 5, add: { exec: 0.18 } },
  { id: `sabedoria`, glyph: `soul`, name: `Sabedoria`, description: `+10% de experiência: os níveis vêm mais cedo`, max: 5, add: { xp: 0.1 } },
  // `achado`: só aparecem depois de encontradas na aventura indicada
  { id: `coracao`, semTeto: !0, glyph: `hp`, name: `Coração do Bosque`, description: `+9% de vida máxima e regenera 0,25% da vida por segundo`, max: 4, achado: `vale`, add: { hp: 0.09, regen: 0.0025 } },
  { id: `trevo`, glyph: `crit`, name: `Trevo de Quatro Folhas`, description: `+5% de crítico e +10% de sorte`, max: 4, achado: `vale`, add: { crit: 0.05, luck: 0.1 } },
  { id: `pacto`, semTeto: !0, glyph: `leech`, name: `Pacto de Sangue`, description: `+13% de dano e +0,6% do dano vira vida`, max: 4, achado: `castelo`, add: { dmg: 0.13, leech: 0.6 } },
  { id: `ampulheta`, glyph: `cooldown`, name: `Relógio de Areia`, description: `+7% de velocidade de ataque e recargas 7% mais rápidas`, max: 4, achado: `castelo`, add: { haste: 0.07, ability: 0.07 } },
];
// Poderes: agem sozinhos. Do nível 1 ao 5 crescem aos poucos; o nível 6 é a forma final.
const PODER_POT = [0, 1, 1.35, 1.75, 2.2, 2.7, 3.7],
  PODER_MAX = 6,
  PODER_SLOTS = 8,
  PASSIVA_SLOTS = 9;
// Depois da forma final o poder segue sem teto: o comportamento é o do nível 6 e só o dano cresce.
const potPoder = (n) => (n <= PODER_MAX ? PODER_POT[n] : PODER_POT[PODER_MAX] + 0.6 * (n - PODER_MAX)),
  formaDe = (n) => Math.min(n, PODER_MAX);
const PODERES = [
  { id: `laminas`, name: `Lâminas Orbitais`, final: `Ciranda de Aço`, cd: 0, desc: `Machados giram ao seu redor e cortam quem encostar`, up: `Mais dano e mais machados` },
  { id: `chamas`, name: `Aura de Chamas`, final: `Sol Interior`, cd: 0, desc: `Um anel de fogo queima os inimigos próximos`, up: `Mais dano e anel maior` },
  { id: `gelo`, name: `Nova Glacial`, final: `Inverno Eterno`, cd: 6.5, desc: `Explode em estacas de gelo que ferem e congelam`, up: `Mais dano, alcance e tempo de gelo` },
  { id: `raio`, name: `Cadeia de Raios`, final: `Fúria do Trovão`, cd: 2.8, desc: `Um raio salta de inimigo em inimigo`, up: `Mais dano e mais um salto` },
  { id: `meteoro`, name: `Chuva de Meteoros`, final: `Apocalipse`, cd: 4, desc: `Rochas em chamas caem sobre os inimigos`, up: `Mais dano e mais meteoros` },
  { id: `lanca`, name: `Lança de Cristal`, final: `Tempestade de Cristal`, cd: 2.3, desc: `Lança que atravessa todos em linha reta`, up: `Mais dano e mais lanças` },
  { id: `veneno`, name: `Nuvem Tóxica`, final: `Pântano Mortal`, cd: 5, desc: `Névoa que envenena e deixa lento`, up: `Mais dano e névoa maior` },
  { id: `dardo`, name: `Dardos Arcanos`, final: `Enxame Arcano`, cd: 2.2, desc: `Dardos mágicos que perseguem o alvo`, up: `Mais dano e mais dardos` },
  { id: `tornado`, name: `Tornado`, final: `Olho do Furacão`, cd: 8, desc: `Um redemoinho vaga pela arena arrastando monstros`, up: `Mais dano e mais duração` },
  { id: `santuario`, name: `Santuário`, final: `Solo Sagrado`, cd: 15, desc: `Círculo que cura você e protege de 25% do dano`, up: `Cura mais e dura mais` },
  { id: `fenda`, name: `Fenda do Vazio`, final: `Buraco Negro`, cd: 11, desc: `Suga os inimigos para um ponto e explode`, up: `Mais dano e atração maior` },
  { id: `guarda`, name: `Guarda Espectral`, final: `Égide Imortal`, cd: 17, desc: `Barreira que anula um golpe e explode ao quebrar`, up: `Volta mais rápido e explode mais forte` },
  // achados do Vale das Runas
  { id: `bumerangue`, achado: `vale`, name: `Bumerangue Lunar`, final: `Lua Cheia`, cd: 2.4, desc: `Vai e volta, cortando todos nos dois sentidos`, up: `Mais dano e mais bumerangues` },
  { id: `raizes`, achado: `vale`, name: `Raízes Vivas`, final: `Floresta Faminta`, cd: 4.2, desc: `Raízes brotam sob os inimigos, ferem e prendem`, up: `Mais dano e mais raízes` },
  { id: `fada`, achado: `vale`, name: `Fada Guardiã`, final: `Corte das Fadas`, cd: 1.1, desc: `Uma fada atira luz e cura você aos poucos`, up: `Mais dano, cura e fadas` },
  // achados do Castelo Carmesim
  { id: `chicote`, achado: `castelo`, name: `Chicote Sagrado`, final: `Açoite do Juízo`, cd: 1.6, desc: `Estala dos dois lados e fura a fila inteira`, up: `Mais dano e mais alcance` },
  { id: `aguabenta`, achado: `castelo`, name: `Água Benta`, final: `Dilúvio Bento`, cd: 3.4, desc: `Frascos quebram e deixam chamas azuis no chão`, up: `Mais dano e mais frascos` },
  { id: `morcegos`, achado: `castelo`, name: `Enxame de Morcegos`, final: `Noite Viva`, cd: 2.6, desc: `Morcegos caçam os inimigos e trazem vida de volta`, up: `Mais dano e mais morcegos` },
  // poderes de reforço, para as hordas altas
  { id: `martelo`, name: `Martelo Celeste`, final: `Julgamento Final`, cd: 3.2, desc: `Um golpe do céu esmaga o inimigo mais forte por perto`, up: `Mais dano e mais alvos` },
  { id: `sismo`, name: `Onda Sísmica`, final: `Terremoto`, cd: 4.5, desc: `Uma onda de choque fere e empurra tudo em volta`, up: `Mais dano e alcance` },
  { id: `roda`, name: `Roda de Flechas`, final: `Chuva de Flechas`, cd: 3, desc: `Flechas saem em todas as direções e atravessam`, up: `Mais dano e mais flechas` },
  { id: `abismo`, name: `Toque do Abismo`, final: `Fim dos Tempos`, cd: 6, desc: `Arranca parte da vida máxima dos inimigos próximos (dos chefes, só um golpe forte)`, up: `Arranca mais vida` },
  { id: `solar`, name: `Raio Solar`, final: `Alvorada`, cd: 3.6, desc: `Um feixe de luz atravessa o maior grupo de inimigos`, up: `Mais dano e alcance` },
  { id: `minas`, name: `Minas Arcanas`, final: `Campo Minado`, cd: 2.4, desc: `Cargas ficam pelo caminho e explodem`, up: `Mais dano e mais cargas` },
];
const naoAchado = (x, achados) => x.achado && !achados.includes(x.id);
// Quadros de assets/sprites/poderes.png: [primeiro, quantos]. Séries de 8 são direções (0 = norte, sentido horário).
// <poderes> gerado por tools/gerar_poderes.py
const PODER_FR = { lamina: [0, 8], cristal: [8, 8], gelo: [16, 8], flecha: [24, 8], onda: [32, 8], dardo: [40, 4], brasa: [44, 4], veneno: [48, 3], frio: [51, 3], espectro: [54, 3], fenda: [57, 3], tornado: [60, 4], arcano: [64, 4], estouro: [68, 4], santo: [72, 1], pedra: [73, 1], bomba: [74, 1], osso: [75, 3], estrela: [78, 2], acido: [80, 3] };
// </poderes>
// Séries dos poderes das aventuras: as mesmas folhas, com outra cor.
const PODER_ALIAS = { lua: [`lamina`, 0xcfe4ff], raiz: [`osso`, 0x8fce5a], fada: [`arcano`, 0x9fe8ff], luz: [`arcano`, 0xffe58a], bento: [`frio`, 0x8fd0ff], martelo: [`lamina`, 0xffe58a], lancaluz: [`cristal`, 0xffe58a] };
const PODER_IDX = Object.fromEntries(PODERES.map((p, i) => [p.id, i]));
// Bônus momentâneos: frascos que caem no chão e valem por alguns segundos. A ordem é a de assets/sprites/bonus.png.
const BONUS = [
  { id: `furia`, name: `Fúria`, text: `+50% de dano`, seg: 10, cor: 0xff5a5a },
  { id: `pressa`, name: `Pressa`, text: `+35% de velocidade de ataque e movimento`, seg: 10, cor: 0xffc04a },
  { id: `barreira`, name: `Barreira`, text: `Nenhum dano atravessa`, seg: 5, cor: 0x5a9bff },
  { id: `cura`, name: `Elixir`, text: `Recupera 25% da vida`, seg: 0, cor: 0xff6ad5 },
  { id: `gelo`, name: `Tempo Congelado`, text: `Todos os inimigos param`, seg: 4, cor: 0x5fe3f0 },
  { id: `bomba`, name: `Bomba Alquímica`, text: `Explosão em toda a tela`, seg: 0, cor: 0xff8a3a },
  { id: `ouro`, name: `Febre do Ouro`, text: `Moedas em dobro e mais frequentes`, seg: 15, cor: 0xf2d24a },
  { id: `clareza`, name: `Clareza`, text: `Poderes e habilidades recarregam 3× mais rápido`, seg: 8, cor: 0xe8e8f4 },
];
var im = { moveX: 0, moveY: 0, dash: !1 },
  am = rp;
const ARENA_R = 1120;
// Estátua da santa no meio da arena das hordas (nos portões ela não aparece): base de 64x32 na tela, logo atrás de onde o herói nasce.
const SANTA = { x: 0, y: -60 };
let CITY_MASK = null,
  ARENA_MASK = null;
function makeMask(scene, key, cx, cy, ox, oy, sy, cel = 1) {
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
  return { a, w, h, cel, cx, cy, ox, oy, sy };
}
function maskPoint(M, x, y) {
  const cel = M.cel || 1,
    px = Math.floor((x + M.ox) / cel),
    py = Math.floor((y * M.sy + M.oy) / cel);
  if (px < 0 || py < 0 || px >= M.w || py >= M.h) return false;
  return M.a[py * M.w + px] >= 252;
}
function maskOk(M, x, y) {
  if (!maskPoint(M, x, y)) return false;
  for (let k = 0; k < 8; k++) {
    const an = (k * Math.PI) / 4;
    if (!maskPoint(M, x + 12 * Math.cos(an), y + 12 * Math.sin(an))) return false;
  }
  return true;
}
// Lugar livre mais próximo de um ponto. Só serve para nascer; quem já está andando usa `anda`.
function livrePerto(livre, x, y) {
  if (livre(x, y)) return { x, y };
  for (let r = 4; r <= 1400; r += r < 80 ? 4 : 16)
    for (let k = 0; k < 24; k++) {
      let u = x + r * Math.cos((k * Math.PI) / 12),
        v = y + r * Math.sin((k * Math.PI) / 12);
      if (livre(u, v)) return { x: u, y: v };
    }
  return { x, y };
}
// Vai de `a` até `b` em passos curtos e para no que estiver no caminho. A parede nunca empurra: só impede a passagem.
function anda(livre, a, b) {
  let n = Math.max(1, Math.ceil(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)) / 3)),
    dx = (b.x - a.x) / n,
    dy = (b.y - a.y) / n,
    x = a.x,
    y = a.y;
  for (let i = 0; i < n; i++)
    if (livre(x + dx, y + dy)) ((x += dx), (y += dy));
    else if (dx && livre(x + dx, y)) x += dx;
    else if (dy && livre(x, y + dy)) y += dy;
    else break;
  return { x, y };
}
const arenaLivre = (x, y) => (ARENA_MASK ? maskOk(ARENA_MASK, x, y) : Math.hypot(x, y) <= ARENA_R);
// Mantém `o` dentro da arena, partindo do último lugar livre em que ele esteve (okX, okY).
// `varre` confere o caminho todo, para o herói não atravessar um obstáculo num salto.
function arenaFit(o, varre) {
  let tem = o.okX !== undefined,
    q = !tem ? livrePerto(arenaLivre, o.x, o.y) : !varre && arenaLivre(o.x, o.y) ? o : anda(arenaLivre, { x: o.okX, y: o.okY }, o);
  ((o.x = q.x), (o.y = q.y), (o.okX = q.x), (o.okY = q.y));
  return o;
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
  cross: { label: `zone`, tele: 0.3, rec: 1, dmg: 1.1, anim: `cast`, ok: () => !0 },
  wall: { label: `radial`, tele: 0.8, rec: 0.8, dmg: 0.7, anim: `cast`, ok: () => !0 },
  spiral: { label: `radial`, tele: 0.8, rec: 1.3, dmg: 0.5, anim: `cast`, ok: () => !0 },
  orbs: { label: `radial`, tele: 0.7, rec: 0.9, dmg: 0.7, anim: `cast`, ok: () => !0 },
  laser: { label: `charge`, tele: 0.4, rec: 1.5, dmg: 1.1, anim: `cast`, ok: () => !0 },
  pools: { label: `zone`, tele: 0.7, rec: 0.9, dmg: 0.8, anim: `cast`, ok: () => !0 },
  mark: { label: `zone`, tele: 0.4, rec: 0.6, dmg: 1.5, anim: `cast`, ok: () => !0 },
  clones: { label: `summon`, tele: 0.9, rec: 0.6, dmg: 0, anim: `cast`, ok: () => !0, raro: 24 },
  totem: { label: `summon`, tele: 1, rec: 0.6, dmg: 0, anim: `cast`, ok: () => !0, raro: 30 },
  nova: { label: `zone`, tele: 0.5, rec: 1.6, dmg: 2.2, anim: `cast`, ok: () => !0, raro: 16 },
};
// Nomes dos golpes do chefe de horda; os chefes dos portões têm os seus em `ii`.
const GOLPE_HORDA = { zone: `Impacto`, charge: `Investida`, radial: `Rajada`, summon: `Chamado` };
// Nome na tela dos golpes que não têm rótulo próprio em `ii`.
const GOLPE_NOME = {
  cross: `Fendas cruzadas`, wall: `Muralha de energia`, spiral: `Espiral`, orbs: `Orbes perseguidores`, laser: `Raio giratório`, pools: `Solo profano`,
  mark: `Você foi marcado: corra!`, clones: `Reflexos`, totem: `Totens de proteção`, nova: `Colapso: entre num círculo seguro!`,
};
// Personalidade de cada chefe (1 a 10): peso dos golpes, distância preferida e velocidade.
// `fase` acrescenta golpes quando a vida cai: a chave é a fase (1, 2…) em que o golpe entra.
const BOSS_KIT = [
  { w: { slam: 3, charge: 3, stomp: 2, summon: 1 }, fase: { 1: { cross: 2 }, 2: { mark: 2 } }, keep: 0, speed: 1.05 },
  { w: { volley: 3, fan: 2, stomp: 1, summon: 1 }, fase: { 1: { wall: 4 }, 2: { pools: 3 } }, keep: 170, speed: 1 },
  { w: { blink: 3, fan: 2, volley: 1, summon: 1 }, fase: { 1: { clones: 5, orbs: 2 }, 2: { spiral: 2 } }, keep: 130, speed: 1.1 },
  { w: { fan: 3, slam: 2, stomp: 2, cross: 2 }, fase: { 1: { totem: 5 }, 2: { spiral: 3 } }, keep: 0, speed: 0.9 },
  { w: { charge: 3, rain: 3, fan: 1, orbs: 2 }, fase: { 1: { laser: 3 }, 2: { mark: 2, wall: 2 } }, keep: 160, speed: 1.25 },
  { w: { slam: 3, blink: 2, pools: 2, fan: 1, summon: 1 }, fase: { 1: { spiral: 3 }, 2: { clones: 5, mark: 2 } }, keep: 0, speed: 1.1 },
  { w: { rain: 3, charge: 2, slam: 2, pools: 2 }, fase: { 1: { cross: 3, mark: 2 }, 2: { laser: 3 }, 3: { nova: 6 } }, keep: 0, speed: 1.05 },
  { w: { stomp: 3, summon: 2, slam: 2, charge: 1, cross: 2 }, fase: { 1: { totem: 6 }, 2: { wall: 3 }, 3: { nova: 6, mark: 2 } }, keep: 0, speed: 0.85 },
  { w: { pull: 3, fan: 2, blink: 1, slam: 1, orbs: 2 }, fase: { 1: { laser: 3, clones: 4 }, 2: { spiral: 3, totem: 4 }, 3: { nova: 7 } }, keep: 120, speed: 1.05 },
  { w: { rain: 2, fan: 2, pull: 2, stomp: 1, orbs: 2, cross: 2 }, fase: { 1: { totem: 7, laser: 3, wall: 2 }, 2: { clones: 6, spiral: 3, mark: 3 }, 3: { nova: 8, pools: 2, blink: 2 }, 4: { spiral: 3, laser: 3, nova: 4 } }, keep: 140, speed: 1.05 },
  // chefes do Vale das Runas (11 a 14); os do Castelo (15 a 19) têm golpes próprios em castelo.js
  { w: { stomp: 3, fan: 2, pools: 2, summon: 2 }, fase: { 1: { rain: 3 }, 2: { spiral: 2 } }, keep: 0, speed: 0.55 },
  { w: { charge: 4, slam: 2, volley: 2, rain: 1 }, fase: { 1: { wall: 3 }, 2: { orbs: 2, stomp: 2 } }, keep: 0, speed: 1.15 },
  { w: { fan: 2, rain: 3, blink: 2, slam: 1 }, fase: { 1: { laser: 3, pools: 2 }, 2: { cross: 2, charge: 2 } }, keep: 150, speed: 1.1 },
  { w: { slam: 2, cross: 2, volley: 2, charge: 2, mark: 1 }, fase: { 1: { totem: 5, spiral: 2 }, 2: { clones: 4, laser: 3, nova: 5 } }, keep: 60, speed: 1.05 },
];
// Segunda metade do Vale (31 a 36): os golpes de sempre; o que cada um tem de seu está em `tickChefe`, no vale.js.
Object.assign(BOSS_KIT, {
  30: { w: { fan: 3, volley: 2, orbs: 2, rain: 1 }, fase: { 1: { wall: 3, blink: 2 }, 2: { spiral: 3, mark: 1 } }, keep: 170, speed: 1.05 },
  31: { w: { slam: 3, stomp: 3, cross: 2, summon: 1 }, fase: { 1: { rain: 3, totem: 4 }, 2: { pools: 2, charge: 2 } }, keep: 0, speed: 0.75 },
  32: { w: { charge: 3, fan: 2, rain: 2, blink: 2 }, fase: { 1: { clones: 4, orbs: 2 }, 2: { spiral: 2, laser: 2 } }, keep: 130, speed: 1.25 },
  33: { w: { charge: 3, slam: 3, volley: 2 }, fase: { 1: { pools: 3 }, 2: { rain: 2, mark: 2 } }, keep: 0, speed: 1.15 },
  34: { w: { slam: 3, blink: 3, fan: 2, pull: 2 }, fase: { 1: { cross: 3 }, 2: { clones: 4, mark: 2 } }, keep: 0, speed: 1.05 },
  35: { w: { blink: 2, fan: 2, orbs: 2, cross: 2, pull: 1 }, fase: { 1: { laser: 3, clones: 4 }, 2: { spiral: 3, wall: 2, nova: 4 } }, keep: 120, speed: 1.1 },
});
// Golpe que não está em BOSS_MOVES (os do Castelo) diz a própria pose.
const b_anim = (b) => b.poseGolpe ?? `cast`;
// Cor dos golpes: a do chefe do portão ou a do tipo de monstro.
// Chefes da missão da 3ª classe: o Arauto das Cinzas (41) e a sombra do herói (42).
BOSS_KIT[40] = { w: { fan: 3, volley: 2, pools: 2, slam: 2 }, fase: { 1: { rain: 3, cross: 2 }, 2: { spiral: 3, wall: 2 } }, keep: 120, speed: 1.05 };
BOSS_KIT[41] = { w: { charge: 3, slam: 3, blink: 2, fan: 2 }, fase: { 1: { orbs: 2, cross: 3, clones: 3 }, 2: { spiral: 2, laser: 3, mark: 2 } }, keep: 0, speed: 1.2 };
// Os outros dois guardam uma brasa: o Cervo Oco (37), no Vale, e a Viúva de Pedra (28), no Castelo, com golpes de lá.
BOSS_KIT[36] = { w: { charge: 5, stomp: 2, fan: 2 }, fase: { 1: { rain: 2, cross: 2 }, 2: { orbs: 2, spiral: 2 } }, keep: 0, speed: 1.15 };
Object.assign(CHEFE_AV_COR, { 28: 0xc8c4d8, 37: 0x8fe05a, 41: 0xff8a3a, 42: 0xb48cff });
const e_glow = (b) => CHEFE_AV_COR[b.design] ?? (b.skin.startsWith(`chefe`) ? oi.get(b.design).palette.accent : SOUL_TIPOS[b.design - 1].cor);
const PORTAL_ARENA_R = 520;
// Trocas de fase, em fração da vida.
const bossMarcas = (portal) => (portal >= 10 ? [0.8, 0.6, 0.4, 0.2] : portal >= 7 ? [0.75, 0.5, 0.25] : [0.66, 0.33]);
// Força do chefe do portão n (1 a 10), medida com o equipamento de quem chega às hordas 100, 200, … 1000.
// Do 2º em diante, contam com o conjunto que o portão anterior solta.
const PORTAL_HP = [38e3, 22e4, 39e4, 57e4, 8e5, 93e4, 105e4, 116e4, 127e4, 155e4],
  PORTAL_DANO = [85, 300, 430, 585, 765, 945, 1140, 1350, 1590, 1890];
const portalBossHp = (n) => PORTAL_HP[n - 1];
const portalBossDamage = (n) => PORTAL_DANO[n - 1];
// Quanto da vida do herói um golpe de chefe deve tirar. Sem isso, equipamento bom deixava o golpe em 1% a 6% da vida.
const GOLPE_ALVO = { horda: (k) => (k < 1 ? 0.2 : Math.min(0.38, 0.2 + 0.022 * k)), portao: (n) => 0.15 + 0.017 * (n - 1), aventura: 0.2, final: 0.175 };
const bossRaio = (d) => (d === 10 ? 54 : 44);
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
    poderes = {}; // id -> nível (1 a 6)
    pw = {}; // relógios e estado de cada poder
    zonas = []; // áreas que ficam no chão: fogo, veneno, santuário, tornado, fenda
    feixes = []; // raios giratórios dos chefes
    lascas = []; // estacas e cacos só visuais
    bonusChao = [];
    boons = { furia: 0, pressa: 0, barreira: 0, gelo: 0, ouro: 0, clareza: 0 };
    bonusEm = -9;
    escudos = 0;
    colheita = 0;
    colheitaT = 0;
    dons = {}; // número do chefe da arma e da armadura equipadas
    donT = {}; // relógios dos dons
    achados = [];
    adagas = null;
    galope = 0; // embalo do cavalo do Paladino, de 0 a 1
    cargaT = 0; // tempo que falta da Carga Montada
    segCd = 0; // recarga da habilidade do X (`abilityCd` é a do Q)
    terCd = 0; // recarga da habilidade do C
    niveis = {}; // nível de cada habilidade de classe
    encaixes = []; // habilidades de classe nos encaixes Q, X e C
    hc = {}; // habilidades de classe em andamento
    armas = []; // armadilhas do Caçador
    pisados = new Map(); // inimigo -> quando pode ser atropelado de novo
    aventura = null; // preenchido pelas aventuras (Vale e Castelo)
    trocas = 2; // trocas das opções de melhoria
    almas = soulSoma([]);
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
      this.dons = e.dons ?? {};
      this.achados = e.achados ?? [];
      this.poeHabs(e.habs, e.niveis);
      this.almas = soulSoma(e.souls || []);
      this.recalc();
      ((this.player = {
          x: 0,
          y: 0,
          hp: this.maxHp,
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
        e.boss?.rito ? this.comecaRito(e.boss) : e.boss ? this.beginPortalFight(e.boss) : e.salvo ? this.restaura(e.salvo) : this.beginWave(Math.max(1, e.startWave ?? 1)),
        this.push({ type: `health`, current: this.player.hp, max: this.maxHp }),
        this.push({ type: `run-xp`, current: this.runXp, needed: this.xpNivel(this.runLevel), level: this.runLevel }));
    }
    get maxHp() {
      return this.baseMaxHp + this.mods.maxHpBonus;
    }
    // XP para sair do nível `n` da partida (as aventuras têm a própria curva).
    xpNivel(n) {
      return cp(n);
    }
    trackPlayer(e, t) {
      let p = this.player,
        x = p.x,
        y = p.y;
      // na carga o cavalo não para: sem direção, segue em frente
      this.cargaT > 0 && Math.hypot(t.moveX, t.moveY) < 0.35 && (t = { ...t, moveX: p.facingX, moveY: p.facingY });
      this.updatePlayer(e, t);
      ((p.vx = Math.max(-260, Math.min(260, (p.x - x) / e))), (p.vy = Math.max(-260, Math.min(260, (p.y - y) / e))));
    }
    // Junta o que vem da cidade (base) com as melhorias da run (ups). As melhorias somam entre si e têm teto.
    recalc() {
      let b = this.base,
        u = this.ups,
        s = this.almas,
        m = this.mods;
      let nivel = this.aventura ? 0 : POR_NIVEL * (this.runLevel - 1) + POR_ASCENSAO * u.asc;
      m.damageMult = b.damageMult * (1 + u.dmg + (1.2 * s.ossos) / 100) * (1 + nivel);
      m.cooldownMult = Math.max(0.33, 1 / (b.attackSpeedMult + u.haste));
      m.rangeMult = Math.min(this.weapon.kind === `bolt` ? 1.4 : 1.9, b.rangeMult + u.range);
      m.area = 1 + u.range;
      m.speedMult = 1 + b.speed + Math.min(0.4, u.speed);
      m.dashCooldownMult = Math.max(0.4, b.dashCdMult / (1 + u.dash));
      m.abilityCdMult = Math.max(0.4, b.abilityCdMult / (1 + u.ability + (2.5 * s.vazio) / 100));
      m.poderCd = Math.max(0.45, 1 / (1 + u.ability + (2.5 * s.vazio) / 100));
      m.critChance = Math.min(0.75, b.critChance + u.crit + (1.5 * s.estilhaco) / 100);
      m.critMult = 2 + b.critDmg + u.critDmg;
      m.lifesteal = b.lifesteal + u.leech;
      m.incomingDamageMult = Math.max(0.3, b.incomingDamageMult * (1 - Math.min(0.55, u.guard + (3 * s.muralha) / 100)));
      m.maxHpBonus = Math.round(this.baseMaxHp * ((1 + u.hp + (3.5 * s.ossos) / 100) * (1 + nivel) - 1));
      m.extraProjectiles = u.shots;
      m.effectChance = Math.min(0.6, b.effectChance + u.effect);
      m.regen = u.regen + (0.12 * s.mare) / 100 + (this.dons?.armadura === 6 ? (this.dons.armaduraAsc ? 0.013 : 0.008) : 0);
      m.luck = 1 + u.luck;
      m.bossDmg = u.boss;
      m.execDmg = u.exec;
      m.powerMult = 1 + u.power;
      m.xpMult = 1 + u.xp;
    }
    // Encaixes Q, X e C. Sem escolha (robôs de teste), as primeiras ativas da classe.
    poeHabs(ids, niveis = {}) {
      this.niveis = niveis;
      this.encaixes = [0, 1, 2].map((i) => HABS[(ids ?? ativasDe(this.classId))[i]] ?? null);
    }
    nivelHab(id) {
      return this.niveis[id] ?? 1;
    }
    potHab(id) {
      return potencia(this.nivelHab(id));
    }
    get montado() {
      return this.classId === `royal`;
    }
    get ceifaAlmas() {
      return CEIFA_ALMAS.includes(this.classId);
    }
    // Trocar equipamento no meio da expedição vale na hora.
    setBase({ maxHp, bonuses, relicId, dons, achados, habs, niveis }) {
      // só as da classe que entrou na expedição, mesmo que o herói tenha mudado de classe durante a pausa
      habs?.some((id) => habsDoCaminho(this.classId).some((h) => h.id === id)) && this.poeHabs(habs, niveis);
      let k = this.player.hp / this.maxHp;
      this.baseMaxHp = maxHp;
      this.base = { ...RUN_BASE, ...bonuses };
      this.relicId = relicId ?? null;
      dons && (this.dons = dons);
      achados && (this.achados = achados);
      this.recalc();
      this.player.hp = Math.max(1, Math.min(this.maxHp, this.maxHp * k));
      this.push({ type: `health`, current: this.player.hp, max: this.maxHp });
    }
    // Retrato da expedição em dados simples: serve para continuar depois de fechar o jogo.
    retrato() {
      let limpa = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v === null || typeof v !== `object`));
      return JSON.parse(
        JSON.stringify({
          v: 1,
          classId: this.classId,
          wave: this.wave, waveElapsed: this.waveElapsed, waveSpawned: this.waveSpawned, elapsed: this.elapsed,
          runXp: this.runXp, totalXp: this.totalXp, runLevel: this.runLevel, runCoins: this.runCoins, runKills: this.runKills,
          ups: this.ups, temporaryUpgrades: this.temporaryUpgrades, poderes: this.poderes, trocas: this.trocas, escudos: this.escudos,
          drops: this.drops, loot: this.loot, soulDrops: this.soulDrops, corpses: this.corpses, bonusChao: this.bonusChao, boons: this.boons,
          elites: this.elites ?? [],
          allies: this.allies.filter((g) => !g.fim).map((g) => ({ x: g.x, y: g.y, arch: g.arch })),
          ghostForce: this.ghostForce, rebirthUsed: this.rebirthUsed, bossOrder: this.bossOrder, bossCount: this.bossCount, soulSeq: this.soulSeq,
          abilityCd: this.abilityCd, segCd: this.segCd, terCd: this.terCd, relicCd: this.relicCd, pendingLevelUps: this.pendingLevelUps + (this.levelChoice ? 1 : 0),
          player: limpa(this.player),
          inimigos: this.enemies.filter((m) => m.active).map((m) => ({ ...limpa(m), ai: m.ai && { ...limpa(m.ai), marcas: m.ai.marcas, raro: m.ai.raro } })),
        }),
      );
    }
    restaura(r) {
      let { v, classId, player, inimigos, allies, boons, ups, ...resto } = r;
      Object.assign(this, resto);
      ((this.ups = { ...RUN_UPS, ...ups }), (this.boons = { ...this.boons, ...boons }));
      this.recalc();
      Object.assign(this.player, player);
      ((this.player.hp = Math.min(this.player.hp, this.maxHp)), (this.player.invuln = 2));
      this.allies = allies.map((g) => ({ ...g, cd: 0 }));
      inimigos.forEach((m, i) => i < this.enemies.length && Object.assign(this.enemies[i], m));
      // partida salva antes de o chefe de horda voltar a ser um monstro grande
      for (let m of this.enemies) if (m.active && /^chefe/.test(m.skin ?? ``)) (m.isBoss && (m.design = m.design === 10 ? 8 : m.design), (m.skin = SOUL_TIPOS[(m.design ?? 1) - 1].id));
      this.bossOrder = this.bossOrder.filter((n) => n < 10);
      this.aliveEnemies = inimigos.length;
      this.hordeActive = !!this.boss;
      this.push({ type: `wave-start`, wave: this.wave, volta: !0 });
      this.pendingLevelUps > 0 && this.openLevelChoice();
    }
    // Dano de um golpe comum, sem crítico.
    get hitPower() {
      let k = (this.buffs.cloak > 0 ? 1.6 : 1) * (this.boons.furia > 0 ? 1.5 : 1) * (1 + (this.colheita * 0.35 * this.almas.colheita) / 100) * (1 + 0.25 * this.galope) * (this.naBandeira ? 1.3 : 1);
      return (this.weapon.damage + ghostBonus(this.ghostForce)) * this.mods.damageMult * k;
    }
    fit(o) {
      if (this.arenaR) {
        let d = Math.hypot(o.x, o.y);
        d > this.arenaR && ((o.x *= this.arenaR / d), (o.y *= this.arenaR / d));
      }
      return arenaFit(o, o === this.player);
    }
    step(e, t = im) {
      if (!(this.ended || this.paused || this.levelChoice !== null) && e > 0) {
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
          (t.habX || (t.consume && !this.ceifaAlmas)) && this.usaSegunda(),
          t.habC && !this.aventura && this.usaEncaixe(2),
          t.relic && this.useRelic(),
          t.pick && this.pickup(),
          this.trackPlayer(n, t),
          this.tickGalope(n, t),
          this.updateWave(n),
          this.updateAttack(n),
          this.updateEnemies(n),
          this.separateEnemies(),
          this.updateHorde(),
          this.tickHazards(n),
          this.tickRelic(n),
          this.tickFeixes(n),
          this.tickZonas(n),
          this.tickPoderes(n),
          this.tickDons(n),
          this.tickBonus(n),
          this.updateProjectiles(n));
      }
      return this.drain();
    }
    chooseUpgrade(e) {
      if (!this.levelChoice || !this.levelChoice.includes(e)) return !1;
      let t = this.maxHp,
        up = tm.find((x) => x.id === e);
      if (up) for (let [k, v] of Object.entries(up.add)) this.ups[k] += v;
      else if (e in PODER_IDX) {
        this.poderes[e] = (this.poderes[e] ?? 0) + 1;
        this.poderes[e] === PODER_MAX && this.push({ type: `notice`, text: `Forma final: ${PODERES[PODER_IDX[e]].final}` });
      } else return !1;
      this.recalc();
      let n = this.maxHp - t;
      n > 0 && (this.player.hp = Math.min(this.maxHp, this.player.hp + n));
      up && this.temporaryUpgrades.push(e);
      this.fechaEscolha();
      return !0;
    }
    fechaEscolha() {
      this.levelChoice = null;
      // um respiro depois do menu: nada acerta você enquanto se reposiciona
      this.player.invuln = Math.max(this.player.invuln, 0.8);
      this.push({ type: `health`, current: this.player.hp, max: this.maxHp });
      this.pendingLevelUps > 0 && this.openLevelChoice();
    }
    trocaOpcoes() {
      if (!this.levelChoice || this.trocas <= 0) return !1;
      this.trocas--;
      this.pendingLevelUps++;
      this.openLevelChoice();
      return !0;
    }
    valePular() {
      return 10 + Math.round(5 * nivelHorda(this.wave));
    }
    pulaEscolha() {
      if (!this.levelChoice) return !1;
      this.runCoins += this.valePular();
      this.fechaEscolha();
      return !0;
    }
    rollCrit() {
      return this.mods.critChance <= 0 ? !1 : this.rng.next() < this.mods.critChance;
    }
    damagePlayer(e, t, n, quem = null) {
      let r = this.player;
      if (this.ended || this.won || r.invuln > 0 || r.dashTimer > 0 || this.buffs.cloak > 0 || this.boons.barreira > 0) return !1;
      if (seguraGolpe(this, e * this.mods.incomingDamageMult)) return !1;
      if (this.escudos > 0) {
        this.escudos--;
        r.invuln = op.invulnSeconds;
        this.estouraGuarda();
        return !1;
      }
      if (this.dons.armadura === 3 && this.rng.next() < (this.dons.armaduraAsc ? 0.23 : 0.15)) {
        r.invuln = 0.35;
        this.addEffect({ kind: `damage`, x: r.x, y: r.y - 20, life: 0.6, color: 0xd9c7ff, text: `Eco` });
        return !1;
      }
      let i = Math.max(1, Math.round(e * this.mods.incomingDamageMult * (this.dons.armadura === 8 && r.hp < this.maxHp * 0.4 ? (this.dons.armaduraAsc ? 0.5 : 0.65) : 1) * (this.buffs.guard > 0 ? 0.68 : 1) * (this.noSantuario ? 0.75 : 1)));
      ((r.hp = Math.max(this.hc.morte ? 1 : 0, r.hp - i)), (r.invuln = op.invulnSeconds));
      let a = Math.hypot(r.x - t, r.y - n) || 1;
      ((r.kbX += ((r.x - t) / a) * op.knockback), (r.kbY += ((r.y - n) / a) * op.knockback));
      this.addEffect({ kind: `damage`, x: r.x, y: r.y - 20, life: 0.7, color: 0xff6b6b, text: `-${i}` });
      this.push({ type: `health`, current: r.hp, max: this.maxHp });
      this.push({ type: `ferido`, k: i / this.maxHp });
      r.hp <= 0 && (this.tryRebirth() || this.end(`death`));
      this.ended || this.donFerido();
      // Muralha devolve parte do golpe
      quem?.active && this.almas.muralha > 0 && this.damageEnemy(quem, (i * 0.4 * this.almas.muralha) / 1, r.x, r.y);
      return !0;
    }
    // Sorteia numa lista [valor, peso].
    sorteia(l) {
      let n = this.rng.next() * l.reduce((t, x) => t + x[1], 0);
      for (let [v, p] of l) if ((n -= p) <= 0) return v;
      return l[0][0];
    }
    dropTier(sorte = 1) {
      let l = DROP.nivel.map(([w, p], i) => [i + 1, this.wave >= w ? p * (i ? sorte : 1) : 0]);
      return this.sorteia(l);
    }
    grantDrop(tier, x = this.player.x, y = this.player.y) {
      let slot = this.sorteia(DROP.espaco),
        kinds = Object.keys(ACC_KINDS),
        id =
          slot === `weapon`
            ? `drop_weapon_${this.classId === BASE ? CLASSES_ARMA[Math.floor(this.rng.next() * 3)] : armaDe(this.classId)}_${tier}`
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
        (this.elites = Array.from({ length: elitesDaHorda(e) }, (_, i) => 4 + i * 5 + this.rng.next() * 8)),
        this.push({ type: `wave-start`, wave: e }),
        e % HORDE.every === 0 && this.spawnHordeBoss(e));
    }
    // Sorteia o monstro que será o chefe, sem repetir até os 9 tipos aparecerem.
    nextBossDesign() {
      if (!this.bossOrder.length) {
        this.bossOrder = SOUL_TIPOS.map((_, i) => i + 1);
        for (let i = 8; i > 0; i--) {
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
        k = nivelHorda(w) / HORDE.every,
        design = this.nextBossDesign(),
        tipo = SOUL_TIPOS[design - 1],
        b = this.placeEnemy(`brute`, at.x, at.y, {
          ...cfg,
          hpMultiplier: cfg.hpMultiplier * HORDE.bossHpMult(k),
          damageMultiplier: cfg.damageMultiplier * HORDE.bossDamageMult(k),
          speedMultiplier: Math.min(2, cfg.speedMultiplier) * 1.4,
        });
      if (!b) return;
      this.setupBoss(b, design, `${tipo.nome} Colossal`, tipo.id, GOLPE_ALVO.horda(k));
      do b.minionSkin = pickSkin(this.rng);
      while (b.minionSkin === tipo.id);
      this.bossCount += 1;
      this.push({ type: `boss-spawn`, wave: w, name: b.bossName });
    }
    // `skin` só vem no chefe de horda, que é um monstro comum maior; sem ela, é o chefe do portão.
    setupBoss(b, design, name, skin, alvo = 0) {
      this.pesaGolpe(b, alvo);
      ((b.isBoss = !0), (b.face = this.player.x < b.x ? -1 : 1)); // já entra olhando para o herói
      b.design = design;
      b.skin = skin ?? `chefe${design}`;
      b.bossName = name;
      b.radius = skin ? 36 : bossRaio(design);
      b.maxHp = b.hp;
      b.ai = { state: `roar`, t: 1.4, tMax: 1.4, phase: 0, move: null, last: null, touch: 0, life: 0, enraged: !1, dx: 0, dy: 1, shots: 0, shotT: 0, combo: 0, marcas: bossMarcas(this.portalBoss ? design : 1), raro: {} };
      this.hordeActive = !0;
    }
    // Puxa o dano do chefe para perto do alvo (parte da vida do herói). O expoente deixa vida e defesa ainda valerem a pena.
    pesaGolpe(b, alvo) {
      let cheio = (alvo * this.maxHp) / this.mods.incomingDamageMult;
      cheio > b.damage && (b.damage = b.damage ** 0.35 * cheio ** 0.65);
    }
    // Lutas próprias da missão da 3ª classe: a mesma arena fechada, com as regras de limiar.js.
    comecaRito(def) {
      this.portalBoss = def;
      this.arenaR = PORTAL_ARENA_R;
      this.wave = def.requiredWave;
      this.baseIp = ip;
      iniciaRito(this, def);
    }
    // Luta do portal: mesma simulação da horda, numa arena fechada e sem ondas nem subida de nível.
    beginPortalFight(def) {
      let n = def.portal;
      this.portalBoss = def;
      this.arenaR = PORTAL_ARENA_R;
      this.wave = def.requiredWave;
      ((this.player.x = -150), (this.player.y = 40));
      let b = this.placeEnemy(`brute`, 150, 40, {
        hpMultiplier: (def.asc ? ASC_HP[n - 1] : portalBossHp(n)) / ip.brute.hp,
        damageMultiplier: (def.asc ? ASC_DANO[n - 1] : portalBossDamage(n)) / ip.brute.damage,
        speedMultiplier: 1.6 + 0.06 * n,
      });
      this.setupBoss(b, n, def.name, void 0, def.asc ? ASC_ALVO(n) : GOLPE_ALVO.portao(n));
      b.minionSkin = HORDE_SKINS[(n * 3) % HORDE_SKINS.length].id;
      let asc = def.asc && iniciaAsc(this, b, n);
      this.push({ type: `boss-spawn`, wave: this.wave, name: b.bossName, asc });
    }
    // Tira do campo um cristal ou monte de ossos sem contar como abate.
    apagaFixo(m) {
      ((m.active = !1), this.aliveEnemies--);
      this.addEffect({ kind: `burst`, x: m.x, y: m.y, radius: 40, life: 0.3, color: 0xffffff });
    }
    completeWave() {
      let e = this.wave;
      this.loot = this.loot.filter((l) => l.w >= e);
      this.push({ type: `wave-complete`, wave: e });
      e % 10 === 0 && this.trocas++;
      this.beginWave(e + 1);
      // progresso gravado em silêncio
      this.push({ type: `salvar`, wave: e });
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
        let t = op.speed * this.mods.speedMult * this.passada * (this.boons.pressa > 0 ? 1.35 : 1);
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
        this.rito && tickRito(this, e);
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
      if (this.elites?.length && this.waveElapsed >= this.elites[0]) (this.elites.shift(), this.spawnElite(t));
      let alive = this.enemies.reduce((n, m) => n + (m.active && m.waveTag ? 1 : 0), 0);
      // a horda só termina depois que o chefe cai
      !boss && (this.waveElapsed >= t.durationSeconds || (this.waveSpawned >= t.budget && alive === 0 && !this.elites?.length)) && this.completeWave();
    }
    spawnWaveEnemy(e) {
      let t = this.pickArchetype(e.weights),
        n = this.rng.next() * Math.PI * 2,
        r = sp.spawnRingMin + this.rng.next() * (sp.spawnRingMax - sp.spawnRingMin),
        q = this.fit({ x: this.player.x + Math.cos(n) * r, y: this.player.y + Math.sin(n) * r }),
        m = this.placeEnemy(t, q.x, q.y, e);
      return m && ((m.waveTag = !0), m);
    }
    spawnElite(cfg) {
      let l = ELITES[Math.floor(this.rng.next() * ELITES.length)],
        m = this.spawnWaveEnemy({ ...cfg, hpMultiplier: cfg.hpMultiplier * l.hp, damageMultiplier: cfg.damageMultiplier * l.dano, speedMultiplier: cfg.speedMultiplier * l.vel });
      m && ((m.elite = l.id), (m.trilha = 0));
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
        (i.elite = null),
        (i.totem = !1),
        (i.fixo = i.asc = null),
        (i.clone = !1),
        (i.lamT = 0),
        (i.horde = i.rito = !1),
        (i.skin = i.tinta = i.dorme = null),
        (i.forte = i.semPremio = !1),
        (i.bicho = i.pose = i.alfa = i.escala = i.face = null),
        (i.guardiao = i.regra = null),
        (i.blindado = !1),
        (i.marca = 0),
        (i.archetype = e),
        (i.x = t),
        (i.y = n),
        (i.okX = void 0),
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
      this.zonas = this.zonas.filter((z) => z.amigo);
      this.feixes = [];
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
        dt = e * (this.buffs.timeStop > 0 ? 0.25 : b.chill > 0 ? 0.6 : 1) * (a.enraged ? 1.3 : 1),
        dx = p.x - b.x,
        dy = p.y - b.y,
        d = Math.hypot(dx, dy) || 1e-4,
        ux = dx / d,
        uy = dy / d;
      a.life += e;
      a.touch = Math.max(0, a.touch - e);
      if (!a.enraged && a.life > (this.portalBoss ? 150 + 10 * Math.min(10, b.design) : HORDE.enrageSeconds)) {
        a.enraged = !0;
        this.push({ type: `boss-enrage`, name: b.bossName });
      }
      if (b.asc) {
        tickAsc(this, b, e * (this.buffs.timeStop > 0 ? 0.25 : 1));
        if (!b.active || b.asc.monte > 0) return;
      }
      let ph = a.marcas.filter((k) => b.hp <= b.maxHp * k).length;
      for (let k in a.raro) a.raro[k] -= e;
      if (ph > a.phase) {
        // troca de fase: ruge, interrompe o golpe e chama reforços
        a.phase = ph;
        this.hazards = this.hazards.filter((h) => h.src !== b);
        this.bossState(b, `roar`, 1.2);
        this.feixes = [];
        for (let i = 0; i < Math.min(3, ph + 1); i++) this.spawnMinion(b);
        // a arena do chefe final encolhe nas duas últimas fases
        this.portalBoss && b.design === 10 && ph >= 3 && (this.arenaAlvo = ph === 3 ? 430 : 360);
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
          a.t <= 0 && this.bossState(b, `chase`, a.state === `roar` || a.combo > 0 ? 0.35 : Math.max(0.3, 0.85 - 0.16 * a.phase));
      }
    }
    bossGlow(b) {
      return e_glow(b);
    }
    bossState(b, state, t) {
      // golpes em sequência: a brecha encurta enquanto durar o combo
      state === `rec` && (b.ai.combo > 0 ? (b.ai.combo--, (t = 0.3)) : (t *= 1 - 0.08 * b.ai.phase));
      ((b.ai.state = state), (b.ai.t = t), (b.ai.tMax = t));
      state === `tele` || state === `act` || (b.ai.move = null);
    }
    bossPick(b, kit, d) {
      let a = b.ai,
        full = this.enemies.reduce((n, m) => n + (m.active && m.horde ? 1 : 0), 0) >= HORDE.minionsMax,
        pesos = { ...kit.w },
        temServo = (k) => this.enemies.some((m) => m.active && m[k]),
        _ = Object.entries(kit.fase ?? {}).forEach(([f, w]) => a.phase >= +f && Object.assign(pesos, w)),
        opts = Object.entries(pesos).filter(
          ([k]) => k !== a.last && BOSS_MOVES[k].ok(d) && !(k === `summon` && full) && !(a.raro[k] > 0) && !(k === `totem` && temServo(`totem`)) && !(k === `clones` && temServo(`clone`)),
        ),
        n = this.rng.next() * opts.reduce((t, [, w]) => t + w, 0);
      if (!opts.length) return;
      let k = opts.find(([, w]) => (n -= w) <= 0)?.[0] ?? opts[0][0],
        mv = BOSS_MOVES[k],
        t = mv.tele * (1 - 0.1 * a.phase),
        p = this.player,
        ang = Math.atan2(p.y - b.y, p.x - b.x);
      ((a.move = k), (a.last = k), (a.ang = ang), (a.shots = 0));
      mv.raro && (a.raro[k] = mv.raro);
      a.combo <= 0 && this.rng.next() < 0.13 * a.phase + (b.design === 10 && this.portalBoss ? 0.15 : 0) && (a.combo = a.phase >= 3 ? 2 : 1);
      this.bossState(b, `tele`, t);
      // o aviso no chão mostra exatamente a área do golpe
      if (k === `slam`) this.addHazard(b, { shape: `cone`, x: b.x, y: b.y, r: 145 + b.radius, ang, half: 0.8, t, dmg: mv.dmg });
      else if (k === `stomp`) this.addHazard(b, { shape: `circle`, x: b.x, y: b.y, r: 120 + b.radius, t, dmg: mv.dmg });
      else if (k === `charge`) {
        a.len = 420;
        this.addHazard(b, { shape: `line`, x: b.x, y: b.y, ang, len: a.len, w: b.radius + 8, t, dmg: 0 });
      } else if (k === `pull`) this.addHazard(b, { shape: `circle`, x: b.x, y: b.y, r: 130 + b.radius, t: t + 1.6, dmg: mv.dmg });
    }
    bossAct(b, k) {
      let a = b.ai,
        mv = BOSS_MOVES[k],
        p = this.player,
        glow = this.bossGlow(b);
      if (k === `slam`) this.bossState(b, `rec`, mv.rec);
      else if (k === `stomp`) {
        // a partir da 2ª fase o tremor continua num anel por fora: entre no centro para escapar
        a.phase > 0 && this.addHazard(b, { shape: `ring`, x: b.x, y: b.y, r: 240 + b.radius, r0: 120 + b.radius, t: 0.65, dmg: mv.dmg * 0.8 });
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
      else if (k === `cross`) {
        // fendas que cortam a arena: três paralelas e, da 2ª fase em diante, outras três cruzando
        let n = a.phase > 0 ? 2 : 1;
        for (let j = 0; j < n; j++) {
          let g = a.ang + (j * Math.PI) / 2,
            ux = Math.cos(g),
            uy = Math.sin(g);
          for (let i = -1; i <= 1; i++)
            this.addHazard(b, { shape: `line`, x: p.x - ux * 520 - uy * i * 150, y: p.y - uy * 520 + ux * i * 150, ang: g, len: 1040, w: 30, t: 1 + j * 0.55, dmg: mv.dmg });
        }
        this.bossState(b, `act`, 0.8 + n * 0.4);
      } else if (k === `wall`) {
        // muralha de projéteis que atravessa a arena com uma passagem
        for (let j = 0; j < 1 + (a.phase > 1 ? 1 : 0); j++) {
          let g = a.ang + j * Math.PI,
            ux = Math.cos(g),
            uy = Math.sin(g),
            vao = Math.floor(this.rng.next() * 11) + 2;
          for (let i = 0; i < 16; i++) {
            if (i >= vao && i < vao + 3) continue;
            let o = (i - 7.5) * 46;
            this.spawnProjectile(b.x - ux * 40 - uy * o, b.y - uy * 40 + ux * o, ux * 165, uy * 165, b.damage * mv.dmg, 9, 6, !0, glow);
          }
        }
        this.bossState(b, `act`, 0.6);
      } else if (k === `spiral`) this.bossState(b, `act`, 2.4 + 0.4 * a.phase);
      else if (k === `orbs`) {
        for (let i = 0, n = 3 + a.phase; i < n; i++) {
          let g = (i / n) * Math.PI * 2,
            c = this.spawnProjectile(b.x + Math.cos(g) * b.radius, b.y + Math.sin(g) * b.radius, Math.cos(g) * 130, Math.sin(g) * 130, b.damage * mv.dmg, 11, 5.5, !0, glow);
          c && (c.homing = 1.5);
        }
        this.bossState(b, `rec`, mv.rec);
      } else if (k === `laser`) {
        let n = 1 + (a.phase > 1 ? 1 : 0) + (b.design === 10 && a.phase > 3 ? 1 : 0),
          giro = (this.rng.next() < 0.5 ? -1 : 1) * (0.62 + 0.08 * a.phase);
        for (let i = 0; i < n; i++) this.feixes.push({ src: b, ang: a.ang + 0.9 * -Math.sign(giro) + (i / n) * Math.PI * 2, giro, len: 620, w: 17, aviso: 0.8, t: 3.2, dmg: mv.dmg, cor: glow });
        this.bossState(b, `act`, 4);
      } else if (k === `pools`) {
        for (let i = 0; i < 4 + a.phase; i++) {
          let g = this.rng.next() * Math.PI * 2,
            r = i ? 70 + this.rng.next() * 220 : 0,
            q = this.fit({ x: p.x + Math.cos(g) * r, y: p.y + Math.sin(g) * r });
          this.addHazard(b, { shape: `circle`, x: q.x, y: q.y, r: 62, t: 0.9 + i * 0.1, dmg: mv.dmg, poca: 6 });
        }
        this.bossState(b, `rec`, mv.rec);
      } else if (k === `mark`) {
        // a marca segue você e só para no último instante
        this.addHazard(b, { shape: `circle`, x: p.x, y: p.y, r: 105, t: 1.7, dmg: mv.dmg, segue: !0, poca: a.phase > 2 ? 5 : 0 });
        this.bossState(b, `rec`, mv.rec);
      } else if (k === `clones`) {
        for (let i = 0, n = 2 + (a.phase > 2 ? 1 : 0); i < n; i++) {
          let g = a.ang + Math.PI / 2 + (i / n) * Math.PI * 2,
            q = this.fit({ x: p.x + Math.cos(g) * 190, y: p.y + Math.sin(g) * 190 }),
            m = this.placeEnemy(`soldier`, q.x, q.y, { hpMultiplier: (b.maxHp * 0.035) / ip.soldier.hp, damageMultiplier: (b.damage * 0.8) / ip.soldier.damage, speedMultiplier: 2 });
          m && ((m.horde = !0), (m.clone = !0), (m.skin = b.skin), (m.radius = 26), this.addEffect({ kind: `burst`, x: q.x, y: q.y, radius: 60, life: 0.4, color: glow }));
        }
        this.bossState(b, `rec`, mv.rec);
      } else if (k === `totem`) {
        // enquanto houver totem de pé, o chefe quase não sente os golpes
        for (let i = 0, n = 2 + (a.phase > 1 ? 1 : 0); i < n; i++) {
          let g = this.rng.next() * 0.6 + (i / n) * Math.PI * 2,
            R = this.arenaR ? this.arenaR * 0.68 : 260,
            q = this.fit({ x: (this.arenaR ? 0 : b.x) + Math.cos(g) * R, y: (this.arenaR ? 0 : b.y) + Math.sin(g) * R }),
            m = this.placeEnemy(`brute`, q.x, q.y, { hpMultiplier: (b.maxHp * 0.03) / ip.brute.hp, damageMultiplier: 0, speedMultiplier: 0 });
          m && ((m.horde = !0), (m.totem = !0), (m.skin = `totem`), (m.radius = 24));
        }
        this.push({ type: `notice`, text: `Quebre os totens!` });
        this.bossState(b, `rec`, mv.rec);
      } else if (k === `nova`) {
        // explode a arena inteira, menos os círculos seguros
        let R = this.arenaR || 480,
          c = this.arenaR ? { x: 0, y: 0 } : { x: b.x, y: b.y },
          seguros = Array.from({ length: b.design === 10 && a.phase > 3 ? 1 : 2 }, (_, i) => {
            let g = this.rng.next() * Math.PI * 2,
              r = R * (0.25 + 0.5 * this.rng.next());
            return { ...this.fit({ x: c.x + Math.cos(g) * r, y: c.y + Math.sin(g) * r }), r: 74 };
          });
        this.addHazard(b, { shape: `safe`, x: c.x, y: c.y, r: R + 30, seguros, t: 2.5, dmg: mv.dmg });
        this.bossState(b, `act`, 2.5);
      } else {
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
      } else if (a.move === `spiral`) {
        if (a.tMax - a.t >= a.shots * 0.12) {
          let n = 2 + (a.phase > 1 ? 1 : 0) + (b.design === 10 && a.phase > 3 ? 1 : 0),
            lado = b.strafeSign || 1;
          for (let i = 0; i < n; i++) shoot(a.ang + lado * a.shots * 0.21 + (i / n) * Math.PI * 2, 175);
          a.shots++;
        }
      } else if (a.move === `laser` && !this.feixes.length) a.t = 0;
      else if (a.move === `pull`) {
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
      if (h.shape === `safe`) return d <= h.r && h.seguros.every((s) => Math.hypot(x - s.x, y - s.y) > s.r);
      if (h.shape === `line`) {
        let l = dx * Math.cos(h.ang) + dy * Math.sin(h.ang);
        return l >= 0 && l <= h.len && Math.abs(-dx * Math.sin(h.ang) + dy * Math.cos(h.ang)) <= h.w + pad;
      }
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
        h.segueAlvo?.active && ((h.x = h.segueAlvo.x), (h.y = h.segueAlvo.y));
        h.segue && h.t > 0.5 && ((h.x = p.x), (h.y = p.y));
        h.t <= 0 && done.push(h);
      }
      if (!done.length) return;
      this.hazards = this.hazards.filter((h) => h.t > 0);
      for (let h of done) {
        if (h.shape === `line` && !h.dmg) continue;
        this.addEffect({ kind: h.shape === `line` ? `fenda` : `quake`, len: h.len, w: h.w, x: h.x, y: h.y, radius: h.r, r0: h.r0, shape: h.shape, angle: h.ang, halfArc: h.half, life: 0.35, color: h.color });
        if (h.friendly) {
          h.osso && this.addEffect({ kind: `sobe`, fr: `osso`, x: h.x, y: h.y, life: 0.5 });
          h.raiz && this.addEffect({ kind: `sobe`, fr: `raiz`, x: h.x, y: h.y, life: 0.7 });
          for (let m of this.enemies) m.active && this.hazardHits(h, m.x, m.y, m.radius) && (h.prende && this.stun(m, h.prende), this.damageEnemy(m, h.dmg, h.x, h.y));
          h.fogo && this.addZona({ tipo: `fogo`, amigo: !0, x: h.x, y: h.y, r: h.r * 0.9, t: 3, dano: h.dmg * 0.12 });
        } else {
          h.r >= 120 && this.push({ type: `shake`, power: 0.006 });
          (h.bruto || h.src?.active) && this.hazardHits(h, p.x, p.y, op.radius * 0.6) && this.damagePlayer(h.bruto ?? h.src.damage * h.dmg, h.x, h.y);
          h.poca && this.addZona({ tipo: `profano`, x: h.x, y: h.y, r: h.r * 0.85, t: h.poca, dano: h.src.damage * 0.35, cor: h.color });
        }
      }
    }
    // ===== Relíquia de chefe equipada (tecla F) =====
    get relicDef() {
      return ri.get(this.relicId) ?? null;
    }
    tryRebirth() {
      let r = this.relicDef;
      if (this.dons.armadura === 10 && (this.donT.reserva ?? 0) < (this.dons.armaduraAsc ? 2 : 1)) {
        let p = this.player;
        ((this.donT.reserva = (this.donT.reserva ?? 0) + 1), (p.hp = this.maxHp), (p.invuln = 2.5));
        this.clearHostileShots();
        this.addEffect({ kind: `burst`, x: p.x, y: p.y, radius: 180, life: 0.6, color: 0xc86bff });
        this.push({ type: `health`, current: p.hp, max: this.maxHp });
        this.push({ type: `notice`, text: `Coração Reserva: você voltou!` });
        return !0;
      }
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
        case `chain-lightning`:
          this.cadeiaDeRaios(f.jumps, pow * f.power, r.color);
          break;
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
      for (let m of near) m.isBoss || m.totem || m.fixo || ((m.x += (v.x - m.x) * Math.min(1, 3 * e)), (m.y += (v.y - m.y) * Math.min(1, 3 * e)));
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
        if (n.totem || n.fixo) {
          n.flash = Math.max(0, n.flash - e);
          continue;
        }
        if (n.elite === `toxico` && (n.trilha -= e) <= 0) {
          n.trilha = 1.1;
          this.addZona({ tipo: `profano`, x: n.x, y: n.y, r: 34, t: 3.5, dano: n.damage * 0.35, cor: 0x7ddc4a });
        }
        if (n.frozen > 0 || this.boons.gelo > 0) {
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
      // contorna a estátua da santa em vez de empacar nela
      if (r > 0 && !this.portalBoss && !this.aventura && Math.abs(e.x) < 90 && Math.abs(e.y - SANTA.y) < 90 && !arenaLivre(e.x + t * 16, e.y + n * 16)) {
        let lado = 1.25 * e.strafeSign,
          c = Math.cos(lado),
          q = Math.sin(lado);
        [t, n] = [t * c - n * q, t * q + n * c];
      }
      ((e.x += t * r), (e.y += n * r));
    }
    resolveEnemyAttack(e, t) {
      let n = this.player;
      if (((e.cooldown = t.attackCooldown), t.kind === `melee`)) {
        Math.hypot(n.x - e.x, n.y - e.y) <= t.contactRange + e.radius + op.radius + 6 &&
          this.damagePlayer(e.damage, e.x, e.y, e);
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
          (c.homing = 0),
          (c.volta = 0),
          (c.voltou = !1),
          (c.cura = 0),
          (c.g = 0),
          (c.fura = null),
          (c.lento = 0),
          (c.prende = 0),
          (c.orbita = null),
          (c.peso = 0),
          (c.freia = 0),
          (c.passa = c.bento = c.acido = c.bolha = !1),
          (c.spr = null),
          (c.color = color),
          (c.crit = crit),
          c)
        : null;
    }
    updateProjectiles(e) {
      let t = this.player,
        vivos = this.enemies.filter((m) => m.active);
      for (let n of this.projectiles) {
        if (!n.active || (n.hostile && (this.buffs.timeStop > 0 || this.boons.gelo > 0))) continue;
        n.homing && this.persegue(n, e);
        if (n.volta && n.life < n.volta) {
          // bumerangue: na volta persegue o herói e corta todos de novo
          n.voltou || ((n.voltou = !0), n.fura.clear());
          let dx = t.x - n.x,
            dy = t.y - n.y,
            d = Math.hypot(dx, dy) || 1;
          if (d < 24) {
            n.active = !1;
            continue;
          }
          ((n.vx = (dx / d) * 430), (n.vy = (dy / d) * 430));
        }
        ((n.x += n.vx * e), (n.y += n.vy * e), (n.life -= e));
        if (n.orbita) {
          // Martelos da Fé: a espiral abre até a metade do tempo e fecha de volta
          let q = n.orbita,
            r = 46 + 190 * Math.sin(Math.PI * Math.min(1, (q.t += e) / q.T));
          q.g += (4.6 - (r / 236) * 1.6) * e;
          ((n.x = t.x + Math.cos(q.g) * r), (n.y = t.y + Math.sin(q.g) * r), (n.vx = -Math.sin(q.g)), (n.vy = Math.cos(q.g)));
          (q.limpa = (q.limpa ?? 0.55) - e) <= 0 && ((q.limpa = 0.55), n.fura.clear());
        }
        let r = Math.hypot(n.x, n.y) > (this.raioMundo || this.arenaR || ARENA_R) + 80;
        if (n.life <= 0 || r || (this.aventura && this.bateParede(n))) n.active = !1;
        else if (n.hostile)
          Math.hypot(t.x - n.x, t.y - n.y) <= op.radius + n.radius &&
            ((n.active = !1), this.damagePlayer(n.damage, n.x, n.y));
        else
          for (let e of vivos) {
            let dx = e.x - n.x,
              dy = e.y - n.y,
              R = e.radius + n.radius;
            if (dx * dx + dy * dy <= R * R && e.active && !n.fura?.has(e)) {
              if (n.fura) {
                (n.fura.add(e), n.lento && (e.chill = Math.max(e.chill, n.lento)), n.prende && this.stun(e, n.prende), this.damageEnemy(e, n.damage, n.x, n.y));
                continue;
              }
              (this.damageEnemy(e, n.damage, n.x, n.y, { crit: n.crit, proc: !n.ghost }), n.cura && this.healPlayer(this.maxHp * n.cura), (n.active = !1));
              break;
            }
          }
      }
    }
    updateAttack(e) {
      let t = this.player;
      ((t.attackCooldown = Math.max(0, t.attackCooldown - e)),
        t.attackCooldown > 0 ||
          (this.fireWeapon() &&
            ((t.attackCooldown = (this.weapon.cooldown * this.mods.cooldownMult) / (this.boons.pressa > 0 ? 1.35 : 1) / (this.naBandeira ? 1.25 : 1)), (t.attackId = (t.attackId || 0) + 1), this.aposAtaque())));
    }
    // Direção do golpe: o inimigo mais próximo ao alcance. As aventuras trocam por mira manual.
    mira(r) {
      let p = this.player,
        i = this.nearestEnemy(p.x, p.y, r);
      return i ? Math.atan2(i.y - p.y, i.x - p.x) : null;
    }
    fireWeapon(eco = 1) {
      let e = this.player,
        t = this.weapon,
        aguia = this.hc.aguia, // Olho de Águia
        crit = !!aguia || this.rollCrit(),
        n = this.hitPower * eco * (crit ? this.mods.critMult : 1),
        echo = this.buffs.echo > 0 ? 1.8 : 1, // Espelho de Mil Ecos
        o = { crit, proc: !0 },
        r = t.range * this.mods.rangeMult;
      switch (t.kind) {
        case `arc`: {
          let a = this.mira(r);
          if (a === null) return !1;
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
            (i !== 0 || !!this.aventura) &&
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
        case `lash`: {
          // corrente: linha reta que fura a fila; quem está na ponta recebe 40% a mais
          let a = this.mira(r);
          if (a === null) return !1;
          let ux = Math.cos(a),
            uy = Math.sin(a),
            w = t.largura * this.mods.area;
          ((e.facingX = ux), (e.facingY = uy));
          for (let m of this.near(e.x, e.y, r)) {
            let dx = m.x - e.x,
              dy = m.y - e.y,
              l = dx * ux + dy * uy;
            l > -m.radius && Math.abs(dy * ux - dx * uy) <= w + m.radius && this.damageEnemy(m, n * echo * (l > r * 0.62 ? 1.4 : 1), e.x, e.y, o);
          }
          this.addEffect({ kind: t.lanca ? `lanca` : `corrente`, x: e.x, y: e.y, angle: a, radius: r, life: 0.18, color: t.color });
          return !0;
        }
        case `bolt`: {
          let a = this.mira(r);
          if (a === null) return !1;
          let base = t.tiros ?? 1,
            o = base + this.mods.extraProjectiles + (this.buffs.echo > 0 ? 2 : 0) + (aguia ? 2 : 0),
            s = (r + 40) / t.projectileSpeed,
            c = !1;
          for (let r = 0; r < o; r++) {
            // o primeiro vai reto com dano cheio; os extras abrem em leque com 55%
            let i = a + Math.ceil(r / 2) * (r % 2 ? 1 : -1) * 0.14,
              l = Math.cos(i) * t.projectileSpeed,
              u = Math.sin(i) * t.projectileSpeed;
            let q = this.spawnProjectile(e.x, e.y, l, u, n * (r < base ? (t.parte ?? 1) : 0.55 * (t.parte ?? 1)), t.projectileRadius, s, !1, null, crit);
            q && ((c = !0), t.spr && (q.spr = t.spr), aguia && (q.fura = new Set()), t.persegue && ((q.homing = t.persegue), (q.alvo = null)));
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
        if (e.asc) {
          t *= defesaAsc(this, e);
          if (t <= 0) return;
        }
        if (this.rito && !defesaRito(this, e)) return;
        t *= (st === `rec` ? 1.25 : st === `roar` ? 0.3 : 1) * (this.enemies.some((m) => m.active && m.totem) ? 0.12 : 1);
      }
      if (this.hc.duelo?.m === e) t *= 1.35;
      (e.isBoss || e.elite) && (t *= 1 + this.mods.bossDmg);
      e.hp < e.maxHp * 0.3 && (t *= 1 + this.mods.execDmg);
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
      o.crit && o.proc && this.almas.estilhaco > 0 && this.soltaCacos(e, i);
      if (e.hp <= 0) return this.killEnemy(e);
      let z = this.hc.presa;
      if (z?.m === e && !z.eco) {
        // Presa Marcada: metade do golpe se espalha em volta
        z.eco = !0;
        for (let m of this.near(e.x, e.y, 210)) m !== e && this.damageEnemy(m, i * 0.5, e.x, e.y);
        z.eco = !1;
      }
      o.proc && this.mods.effectChance > 0 && this.rng.next() < this.mods.effectChance && this.procEffect(e, i);
    }
    // Efeito por chance: Arcanista queima, gela ou eletrocuta; as outras classes dão um corte espectral.
    procEffect(e, dmg) {
      if (armaDe(this.classId) !== `arcanist`) {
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
          this.addEffect({ kind: `bolt`, x: e.x, y: e.y, x2: to.x, y2: to.y, life: 0.3, color: 0x8fe0ff });
          this.damageEnemy(to, dmg * 0.5, e.x, e.y);
        }
      }
    }
    killEnemy(e) {
      if (e.asc && seguraQueda(this, e)) return;
      let t = ip[e.archetype],
        run = !this.portalBoss,
        sorte = this.mods.luck;
      e.active = !1;
      this.aliveEnemies--;
      this.runKills++;
      this.push({ type: `enemy-killed`, enemyId: e.archetype, typeId: e.skin ?? TYPE_OF[e.archetype], x: e.x, y: e.y, big: !!e.isBoss });
      this.addEffect({ kind: `burst`, x: e.x, y: e.y, radius: e.radius * 2.2, life: 0.3, color: t.accent });
      e.isBoss && this.bossReward(e);
      this.aspectoAbate(e);
      caiu(this, e);
      if (this.dons.armadura === 9) for (let k of [`abilityCd`, `segCd`, `terCd`, `relicCd`]) this[k] = Math.max(0, this[k] - (this.dons.armaduraAsc ? 0.25 : 0.15));
      if (this.dons.arma === 4 && this.elapsed > (this.donT.caco ?? 0)) {
        this.donT.caco = this.elapsed + 0.2;
        this.roda(e, 5, 380, this.hitPower * 0.8, `cristal`, 11, 0.6);
      }
      if (e.elite === `explosivo`) this.addHazard(null, { shape: `circle`, x: e.x, y: e.y, r: 95, t: 0.8, bruto: e.damage * 1.2, color: 0xff7a3a });
      if (e.totem || e.clone || e.fixo) return;
      if (this.aventura) this.premio(e);
      else if (run) {
        this.reward(e.x, e.y, `xp`, t.xp * 3 * (e.elite ? 6 : 1));
        let ouro = this.boons.ouro > 0 ? 2 : 1;
        if (e.elite || this.rng.next() < sp.coinChance * t.coinMultiplier * sorte * ouro) this.reward(e.x + 10, e.y + 10, `coin`, lp(nivelHorda(this.wave)) * 3 * ouro * (e.elite ? 3 : 1));
        this.rng.next() < (e.elite ? DROP.elite : DROP.monstro) * sorte && this.grantDrop(this.dropTier(sorte), e.x, e.y);
        this.soltaBonus(e);
      }
      this.ceifaAlmas && !this.aventura && this.corpses.length < 200 && this.corpses.push({ x: e.x, y: e.y, arch: e.archetype });
    }
    // ===== Almas equipadas =====
    aspectoAbate(e) {
      let s = this.almas;
      if (s.colheita > 0) ((this.colheita = Math.min(25, this.colheita + 1)), (this.colheitaT = 6));
      if (s.mare > 0 && this.runKills % 15 === 0) this.healPlayer((this.maxHp * 0.8 * s.mare) / 100);
      if (s.combustao > 0 && !e.isBoss && (this.cadeia ?? 0) < 3 && this.rng.next() < Math.min(0.7, 0.07 * s.combustao)) {
        this.cadeia = (this.cadeia ?? 0) + 1; // no máximo três explosões em sequência
        this.addEffect({ kind: `poder`, fr: `brasa`, x: e.x, y: e.y, radius: 80, life: 0.45, color: 0xffffff });
        for (let m of this.near(e.x, e.y, 80)) this.damageEnemy(m, this.hitPower * (0.6 + 0.12 * s.combustao), e.x, e.y);
        this.cadeia--;
      }
    }
    // Tiros aliados em roda, a partir de `o`.
    roda(o, n, vel, dano, spr, raio = 10, vida = 0.7, giro = this.rng.next() * 6.28) {
      for (let i = 0; i < n; i++) this.tiroAliado(o, giro + (i / n) * Math.PI * 2, vel, dano, raio, vida, spr, { fura: new Set() });
    }
    // Dom da arma de chefe, depois de cada ataque.
    donArma(d, n) {
      let p = this.player,
        k = this.hitPower * (this.dons.armaAsc ? DOM_ASC : 1),
        g = Math.atan2(p.facingY, p.facingX),
        perto = () => this.near(p.x, p.y, 460).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));
      if (d === 1) n % 5 || this.roda(p, 10, 440, k * 0.8, `flecha`);
      else if (d === 2) n % 4 || this.tiroAliado(p, g, 380, k * 1.7, 30, 1.1, `onda`, { fura: new Set(), lento: 1.6 });
      else if (d === 3) {
        if (this.ecoando || this.rng.next() >= 0.25) return;
        ((this.ecoando = !0), this.fireWeapon(0.8), (this.ecoando = !1));
      } else if (d === 5) n % 5 || this.cadeiaDeRaios(6, k * 1.2, 0xa7b4ff);
      else if (d === 6) {
        if (n % 6) return;
        for (let m of perto().slice(0, 5)) (this.stun(m, 0.9), this.addHazard(null, { shape: `circle`, friendly: !0, raiz: !0, x: m.x, y: m.y, r: 44, t: 0.15, dmg: k * 1.3, color: 0x8fce5a }));
      } else if (d === 7) {
        let m = this.elapsed > (this.donT.brasa ?? 0) && this.nearestEnemy(p.x, p.y, 420);
        m && ((this.donT.brasa = this.elapsed + 1.5), this.addZona({ tipo: `fogo`, amigo: !0, x: m.x, y: m.y, r: 66, t: 2.6, dano: k * 0.32 }));
      } else if (d === 8) {
        if (n % 5) return;
        for (let i = 1; i <= 6; i++) this.addHazard(null, { shape: `circle`, friendly: !0, osso: !0, x: p.x + Math.cos(g) * i * 56, y: p.y + Math.sin(g) * i * 56, r: 42, t: 0.09 * i, dmg: k * 1.3, color: 0xe8e2d0 });
      } else if (d === 9) {
        let q = n % 9 === 0 && this.grupo(440, 120);
        q && this.addZona({ tipo: `fenda`, amigo: !0, x: q.x, y: q.y, r: 90, t: 1.8, dano: k * 0.2, fimDano: k * 2.4 });
      } else if (d === 10) {
        if (n % 5) return;
        let l = perto();
        for (let i = 0; i < 5 && l.length; i++) {
          let m = l[Math.floor(this.rng.next() * l.length)];
          this.addHazard(null, { shape: `circle`, friendly: !0, meteoro: !0, estrela: !0, x: m.x + (this.rng.next() - 0.5) * 40, y: m.y + (this.rng.next() - 0.5) * 40, r: 60, t: 0.4 + i * 0.1, dmg: k * 1.2, color: 0xe6b8ff });
        }
      }
    }
    // Dom da armadura de chefe quando você é ferido.
    donFerido() {
      let d = this.dons.armadura,
        f = this.dons.armaduraAsc ? DOM_ASC : 1,
        p = this.player;
      if (d === 2 && this.elapsed > (this.donT.gelo ?? 0)) {
        this.donT.gelo = this.elapsed + 6;
        this.addEffect({ kind: `poder`, fr: `frio`, x: p.x, y: p.y, radius: 170, life: 0.5, color: 0xffffff });
        for (let m of this.near(p.x, p.y, 170)) this.stun(m, 1.6 * f);
      } else if (d === 4) this.roda(p, 8, 400, this.hitPower * 0.9 * f, `cristal`);
      else if (d === 5 && this.elapsed > (this.donT.raio ?? 0)) ((this.donT.raio = this.elapsed + 3), this.cadeiaDeRaios(5, this.hitPower * 1.6 * f, 0xa7b4ff));
    }
    tickDons(e) {
      let d = this.dons.armadura,
        t = this.donT,
        p = this.player;
      if (d === 1) (t.placa = this.escudos > 0 ? (this.dons.armaduraAsc ? 12 : 20) : (t.placa ?? 6) - e) <= 0 && this.escudos++;
      else if (d === 7 && (t.pele = (t.pele ?? 0) - e) <= 0) {
        t.pele = 0.5;
        for (let m of this.near(p.x, p.y, 96)) ((m.burn = 1.5), (m.burnDps = Math.max(m.burnDps, this.hitPower * (this.dons.armaduraAsc ? 0.56 : 0.35))));
      }
    }
    aposAtaque() {
      let s = this.almas,
        n = this.player.attackId || 0,
        w = this.weapon;
      if (w.onda && n % w.onda === 0) this.tiroAliado(this.player, Math.atan2(this.player.facingY, this.player.facingX), 400, this.hitPower, 28 * this.mods.area, 0.95, `onda`, { fura: new Set() });
      if (this.hc.cacadoras) {
        let g = Math.atan2(this.player.facingY, this.player.facingX);
        for (let l of [-0.7, 0.7]) this.tiroAliado(this.player, g + l, 430, this.hitPower * this.potHab(`cacadoras`) * 0.6, 11, 1.8, `flecha`, { homing: 7, alvo: null });
      }
      this.dons.arma && this.donArma(this.dons.arma, n);
      if (s.eco > 0 && !this.ecoando && this.rng.next() < Math.min(0.6, 0.04 * s.eco)) {
        this.ecoando = !0;
        this.fireWeapon(0.6);
        this.ecoando = !1;
      }
      if (s.tempestade > 0 && n % 7 === 0) this.cadeiaDeRaios(4, this.hitPower * 0.45 * s.tempestade, 0xa7b4ff);
    }
    soltaCacos(e, dano) {
      if (this.elapsed < (this.cacoEm ?? 0)) return;
      this.cacoEm = this.elapsed + 0.25;
      let g = this.rng.next() * 6.28;
      for (let i = 0; i < 3; i++) {
        let a = g + (i / 3) * Math.PI * 2,
          c = this.spawnProjectile(e.x, e.y, Math.cos(a) * 330, Math.sin(a) * 330, dano * 0.12 * this.almas.estilhaco, 9, 0.8, !1);
        c && ((c.fura = new Set([e])), (c.spr = `gelo`), (c.ghost = !0));
      }
    }
    // ===== Bônus momentâneos =====
    soltaBonus(e) {
      if (this.bonusChao.length >= 2 || this.elapsed - this.bonusEm < 9) return;
      if (this.rng.next() >= (e.elite ? 0.45 : DROP.bonus) * this.mods.luck) return;
      this.bonusEm = this.elapsed;
      let ferido = this.player.hp < this.maxHp * 0.5,
        k = this.sorteia(BONUS.map((b) => [b.id, b.id === `cura` ? (ferido ? 4 : 0.5) : b.id === `barreira` ? 0.7 : 1]));
      this.bonusChao.push({ k, x: e.x, y: e.y, t: 16 });
    }
    tickBonus(e) {
      let p = this.player;
      for (let k in this.boons) this.boons[k] = Math.max(0, this.boons[k] - e);
      this.colheitaT > 0 && (this.colheitaT -= e) <= 0 && (this.colheita = 0);
      for (let b of this.bonusChao) {
        b.t -= e;
        let d = Math.hypot(p.x - b.x, p.y - b.y);
        if (d < 26) (this.pegaBonus(b), (b.t = 0));
        else if (d < 95) ((b.x += ((p.x - b.x) / d) * 260 * e), (b.y += ((p.y - b.y) / d) * 260 * e));
      }
      this.bonusChao = this.bonusChao.filter((b) => b.t > 0);
    }
    pegaBonus(b) {
      let d = BONUS.find((x) => x.id === b.k),
        p = this.player;
      this.push({ type: `bonus`, id: b.k });
      this.addEffect({ kind: `burst`, x: p.x, y: p.y, radius: 60, life: 0.35, color: d.cor });
      if (d.seg) this.boons[b.k] = d.seg;
      else if (b.k === `cura`) this.healPlayer(this.maxHp * 0.25);
      else {
        this.push({ type: `shake`, power: 0.012 });
        this.clearHostileShots();
        for (let i = 0; i < 9; i++) {
          let g = (i / 8) * Math.PI * 2,
            r = i ? 210 : 0;
          this.addEffect({ kind: `poder`, fr: `estouro`, x: p.x + Math.cos(g) * r, y: p.y + Math.sin(g) * r, radius: 130, life: 0.6, color: 0xffffff });
        }
        for (let m of this.near(p.x, p.y, 460)) this.damageEnemy(m, this.hitPower * 5, p.x, p.y);
      }
    }
    // ===== Áreas que ficam no chão =====
    addZona(z) {
      this.zonas.length < 60 && this.zonas.push({ tique: 0, vx: 0, vy: 0, cor: 0xffffff, ...z, tMax: z.t });
    }
    tickZonas(e) {
      let p = this.player;
      this.noSantuario = this.naBandeira = !1;
      if (!this.zonas.length) return;
      for (let z of this.zonas) {
        ((z.t -= e), (z.tique -= e));
        let bate = z.tique <= 0;
        if (!z.amigo) {
          bate && (z.tique = 0.5) && Math.hypot(p.x - z.x, p.y - z.y) <= z.r && this.damagePlayer(z.dano, p.x, p.y);
          continue;
        }
        z.vx || z.vy ? ((z.x += z.vx * e), (z.y += z.vy * e), this.fit(z)) : 0;
        if (z.tipo === `santuario`) {
          let dentro = Math.hypot(p.x - z.x, p.y - z.y) <= z.r;
          dentro && ((this.noSantuario = !0), this.healPlayer(this.maxHp * z.cura * e));
        } else if (z.tipo === `bandeira`) {
          Math.hypot(p.x - z.x, p.y - z.y) <= z.r && (this.naBandeira = !0);
        } else if (z.tipo === `tornado`) {
          // vaga atrás do grupo mais próximo, com curva larga
          let alvo = this.nearestEnemy(z.x, z.y, 420),
            g = alvo ? Math.atan2(alvo.y - z.y, alvo.x - z.x) : z.g;
          z.g += Math.max(-2.2 * e, Math.min(2.2 * e, sm(g - z.g)));
          ((z.x += Math.cos(z.g) * 120 * e), (z.y += Math.sin(z.g) * 120 * e));
          this.fit(z);
        }
        if (z.tipo === `tornado` || z.tipo === `fenda`)
          for (let m of this.near(z.x, z.y, z.r * (z.tipo === `fenda` ? 2 : 1.4)))
            m.isBoss || m.totem || m.fixo || ((m.x += (z.x - m.x) * Math.min(1, 2.4 * e)), (m.y += (z.y - m.y) * Math.min(1, 2.4 * e)));
        if (!bate) continue;
        z.tique = z.tipo === `tornado` ? 0.35 : 0.5;
        z.dano > 0 &&
          this.near(z.x, z.y, z.r).forEach((m) => {
            z.tipo === `veneno` && (m.chill = Math.max(m.chill, 0.7));
            this.damageEnemy(m, z.dano, z.x, z.y);
          });
        if (z.tipo === `fenda` && z.t <= 0.5 && !z.fim) {
          ((z.fim = !0), (z.t = 0));
          this.addEffect({ kind: `poder`, fr: `estouro`, x: z.x, y: z.y, radius: z.r * 1.4, life: 0.5, color: 0xffffff });
          for (let m of this.near(z.x, z.y, z.r * 1.4)) this.damageEnemy(m, z.fimDano, z.x, z.y);
        }
      }
      this.zonas = this.zonas.filter((z) => z.t > 0);
    }
    // ===== Raios giratórios =====
    tickFeixes(e) {
      let p = this.player,
        dt = e * (this.buffs.timeStop > 0 || this.boons.gelo > 0 ? 0.2 : 1);
      if (this.arenaAlvo && this.arenaR > this.arenaAlvo) this.arenaR = Math.max(this.arenaAlvo, this.arenaR - 45 * e);
      for (let f of this.feixes) {
        if (f.aviso > 0) {
          f.aviso -= dt;
          continue;
        }
        ((f.t -= dt), (f.ang += f.giro * dt));
        let dx = p.x - f.src.x,
          dy = p.y - f.src.y,
          l = dx * Math.cos(f.ang) + dy * Math.sin(f.ang);
        l > 0 && l < f.len && Math.abs(-dx * Math.sin(f.ang) + dy * Math.cos(f.ang)) <= f.w + op.radius * 0.5 && this.damagePlayer(f.src.damage * f.dmg, f.src.x, f.src.y);
      }
      this.feixes = this.feixes.filter((f) => f.t > 0 && f.src.active);
    }
    // ===== Poderes =====
    persegue(c, e) {
      let alvo = this.player;
      if (!c.hostile) {
        (!c.alvo || !c.alvo.active) && (c.alvo = this.nearestEnemy(c.x, c.y, 520));
        alvo = c.alvo;
      }
      if (!alvo) return;
      let v = Math.hypot(c.vx, c.vy),
        g = Math.atan2(c.vy, c.vx);
      g += Math.max(-c.homing * e, Math.min(c.homing * e, sm(Math.atan2(alvo.y - c.y, alvo.x - c.x) - g)));
      ((c.vx = Math.cos(g) * v), (c.vy = Math.sin(g) * v));
    }
    cadeiaDeRaios(saltos, dano, cor = 0x8fe0ff, de = this.player) {
      let vistos = new Set();
      for (let i = 0; i < saltos; i++) {
        let para = null,
          bd = i === 0 ? 430 : 230;
        for (let m of this.enemies) {
          if (!m.active || vistos.has(m)) continue;
          let d = Math.hypot(m.x - de.x, m.y - de.y);
          d < bd && ((bd = d), (para = m));
        }
        if (!para) break;
        vistos.add(para);
        this.addEffect({ kind: `bolt`, x: de.x, y: de.y, x2: para.x, y2: para.y, life: 0.4, color: cor });
        de = { x: para.x, y: para.y };
        this.damageEnemy(para, dano, de.x, de.y);
      }
      return vistos.size;
    }
    // Ponto com mais inimigos em volta.
    grupo(alcance, r) {
      let p = this.player,
        vivos = this.near(p.x, p.y, alcance).slice(0, 60),
        melhor = null,
        bn = 0;
      for (let c of vivos) {
        let n = vivos.reduce((t, m) => t + (Math.hypot(m.x - c.x, m.y - c.y) <= r ? (m.isBoss ? 5 : 1) : 0), 0);
        n > bn && ((bn = n), (melhor = { x: c.x, y: c.y }));
      }
      return melhor;
    }
    estouraGuarda() {
      // Voto de Proteção: cada selo que quebra cura
      this.hc.voto && (this.healPlayer(this.maxHp * 0.06), --this.hc.voto.n <= 0 && (this.hc.voto = null));
      let p = this.player,
        n = this.poderes.guarda ?? 1,
        r = 130 * this.mods.area;
      this.addEffect({ kind: `poder`, fr: `espectro`, x: p.x, y: p.y, radius: r, life: 0.5, color: 0xffffff });
      for (let m of this.near(p.x, p.y, r)) {
        m.isBoss || ((m.kbX += (m.x - p.x) * 4), (m.kbY += (m.y - p.y) * 4));
        this.damageEnemy(m, this.hitPower * this.mods.powerMult * potPoder(n), p.x, p.y);
      }
    }
    get laminas() {
      let n = formaDe(this.poderes.laminas ?? 0);
      if (!n) return null;
      return { q: n === PODER_MAX ? 7 : 2 + Math.floor(n / 2), r: (92 + 4 * n) * this.mods.area, ang: this.elapsed * (2.6 + 0.12 * n) };
    }
    get fadas() {
      let n = formaDe(this.poderes.fada ?? 0);
      return n && (n === PODER_MAX ? 4 : 1 + Math.floor(n / 3));
    }
    fadaPos(i) {
      let g = this.elapsed * 1.8 + (i / this.fadas) * Math.PI * 2;
      return { x: this.player.x + Math.cos(g) * 44, y: this.player.y - 26 + Math.sin(g) * 22 };
    }
    get auraR() {
      return this.poderes.chamas ? (74 + 9 * formaDe(this.poderes.chamas)) * this.mods.area : 0;
    }
    tickPoderes(e) {
      let p = this.player,
        dano = this.hitPower * this.mods.powerMult,
        area = this.mods.area,
        passo = e * (this.boons.clareza > 0 ? 3 : 1);
      for (let l of this.lascas) l.t -= e;
      this.lascas.length && (this.lascas = this.lascas.filter((l) => l.t > 0));
      if (this.almas.vazio > 0 && (this.pulsoT = (this.pulsoT ?? 6) - e) <= 0) {
        this.pulsoT = 6;
        this.addEffect({ kind: `poder`, fr: `arcano`, x: p.x, y: p.y, radius: 190, life: 0.45, color: 0xffffff });
        for (let m of this.near(p.x, p.y, 190)) {
          m.isBoss || m.totem || m.fixo || ((m.kbX -= (m.x - p.x) * 3), (m.kbY -= (m.y - p.y) * 3));
          this.damageEnemy(m, (dano * 20 * this.almas.vazio) / 100, p.x, p.y);
        }
      }
      let lam = this.laminas;
      if (lam) {
        let k = dano * 0.42 * potPoder(this.poderes.laminas);
        for (let m of this.enemies) {
          if (!m.active || m.lamT > this.elapsed || Math.abs(Math.hypot(m.x - p.x, m.y - p.y) - lam.r) > m.radius + 20) continue;
          for (let i = 0; i < lam.q; i++) {
            let g = lam.ang + (i / lam.q) * Math.PI * 2;
            if (Math.hypot(p.x + Math.cos(g) * lam.r - m.x, p.y + Math.sin(g) * lam.r - m.y) > m.radius + 18) continue;
            m.lamT = this.elapsed + 0.4;
            this.damageEnemy(m, k, p.x, p.y);
            break;
          }
        }
      }
      for (let id in this.poderes) {
        let n = formaDe(this.poderes[id]),
          def = PODERES[PODER_IDX[id]],
          pot = potPoder(this.poderes[id]),
          max = n === PODER_MAX,
          s = (this.pw[id] ??= { t: 0.6 });
        if (id === `laminas`) continue;
        s.t -= id === `chamas` ? e : passo;
        if (s.t > 0) continue;
        s.t = id === `chamas` ? 0.5 : def.cd * this.mods.poderCd;
        switch (id) {
          case `chamas`:
            for (let m of this.near(p.x, p.y, this.auraR)) {
              max && ((m.burn = 2), (m.burnDps = Math.max(m.burnDps, dano * 0.3)));
              this.damageEnemy(m, dano * 0.17 * pot, p.x, p.y);
            }
            break;
          case `gelo`: {
            let r = (135 + 14 * n) * area;
            this.addEffect({ kind: `poder`, fr: `frio`, x: p.x, y: p.y, radius: r, life: 0.5, color: 0xffffff });
            for (let i = 0; i < 12; i++) this.lascas.push({ fr: `gelo`, x: p.x, y: p.y, ang: (i / 12) * Math.PI * 2, v: r / 0.4, t: 0.4, tMax: 0.4 });
            for (let m of this.near(p.x, p.y, r)) (this.stun(m, 0.7 + 0.15 * n), this.damageEnemy(m, dano * 0.9 * pot, p.x, p.y));
            break;
          }
          case `raio`:
            this.cadeiaDeRaios(2 + n + (max ? 4 : 0), dano * 0.75 * pot) || (s.t = 0.4);
            break;
          case `meteoro`: {
            let vivos = this.near(p.x, p.y, 480);
            if (!vivos.length) {
              s.t = 0.5;
              break;
            }
            for (let i = 0, q = 1 + Math.ceil(n / 2) + (max ? 3 : 0); i < q; i++) {
              let m = this.boss && i % 2 === 0 ? this.boss : vivos[Math.floor(this.rng.next() * vivos.length)];
              this.addHazard(null, { shape: `circle`, friendly: !0, meteoro: !0, fogo: n >= 4, x: m.x + (this.rng.next() - 0.5) * 40, y: m.y + (this.rng.next() - 0.5) * 40, r: (56 + 4 * n) * area, t: 0.6 + i * 0.14, dmg: dano * 1.15 * pot, color: 0xff9a3d });
            }
            break;
          }
          case `lanca`: {
            let m = this.nearestEnemy(p.x, p.y, 460);
            if (!m) {
              s.t = 0.3;
              break;
            }
            let g = Math.atan2(m.y - p.y, m.x - p.x),
              q = max ? 8 : 1 + Math.floor(n / 2);
            for (let i = 0; i < q; i++) {
              let a = max ? g + (i / q) * Math.PI * 2 : g + (i - (q - 1) / 2) * 0.24,
                c = this.spawnProjectile(p.x, p.y, Math.cos(a) * 520, Math.sin(a) * 520, dano * 0.7 * pot * (max ? 0.7 : 1), 15 * area, 1.1, !1);
              c && ((c.fura = new Set()), (c.spr = `cristal`), (c.ghost = !0));
            }
            break;
          }
          case `veneno`: {
            let q = this.grupo(420, 90);
            if (!q) {
              s.t = 0.5;
              break;
            }
            for (let i = 0; i < (max ? 3 : 1); i++) this.addZona({ tipo: `veneno`, amigo: !0, x: q.x + i * 70 * (i % 2 ? 1 : -1), y: q.y + i * 30, r: (72 + 7 * n) * area, t: 4.2, dano: dano * 0.22 * pot });
            break;
          }
          case `dardo`: {
            if (!this.nearestEnemy(p.x, p.y, 480)) {
              s.t = 0.3;
              break;
            }
            for (let i = 0, q = 2 + Math.ceil(n / 2) + (max ? 3 : 0); i < q; i++) {
              let a = Math.atan2(p.facingY, p.facingX) + Math.PI + (i - (q - 1) / 2) * 0.45,
                c = this.spawnProjectile(p.x, p.y, Math.cos(a) * 300, Math.sin(a) * 300, dano * 0.42 * pot, 9, 2.6, !1);
              c && ((c.homing = 6), (c.spr = `dardo`), (c.ghost = !0), (c.alvo = null));
            }
            break;
          }
          case `tornado`:
            for (let i = 0; i < (max ? 2 : 1); i++) this.addZona({ tipo: `tornado`, amigo: !0, x: p.x, y: p.y, g: Math.atan2(p.facingY, p.facingX) + i * Math.PI, r: (58 + 4 * n) * area, t: 3.6 + 0.35 * n, dano: dano * 0.3 * pot });
            break;
          case `santuario`:
            this.addZona({ tipo: `santuario`, amigo: !0, x: p.x, y: p.y, r: (105 + 6 * n) * area, t: 4.5 + 0.4 * n, cura: 0.008 + 0.0028 * n, dano: max ? dano * 0.5 : 0 });
            break;
          case `fenda`: {
            let q = this.grupo(440, 120);
            if (!q) {
              s.t = 0.5;
              break;
            }
            this.addZona({ tipo: `fenda`, amigo: !0, x: q.x, y: q.y, r: (84 + 7 * n) * area, t: 2.6, dano: dano * 0.12 * pot, fimDano: dano * 1.9 * pot });
            break;
          }
          case `bumerangue`: {
            let m = this.nearestEnemy(p.x, p.y, 420);
            if (!m) {
              s.t = 0.3;
              break;
            }
            let g = Math.atan2(m.y - p.y, m.x - p.x),
              q = max ? 6 : 1 + Math.floor(n / 2);
            for (let i = 0; i < q; i++) this.tiroAliado(p, max ? g + (i / q) * Math.PI * 2 : g + (i - (q - 1) / 2) * 0.5, 430, dano * 0.62 * pot * (max ? 0.75 : 1), 19 * area, 3, `lua`, { fura: new Set(), volta: 2.35 });
            break;
          }
          case `raizes`: {
            let vivos = this.near(p.x, p.y, 420);
            if (!vivos.length) {
              s.t = 0.4;
              break;
            }
            for (let i = 0, q = 2 + n + (max ? 4 : 0); i < q && vivos.length; i++) {
              let [m] = vivos.splice(Math.floor(this.rng.next() * vivos.length), 1);
              this.addHazard(null, { shape: `circle`, friendly: !0, raiz: !0, prende: 0.6 + 0.12 * n, x: m.x, y: m.y, r: (42 + 3 * n) * area, t: 0.25 + i * 0.05, dmg: dano * 0.8 * pot, color: 0x8fce5a });
            }
            break;
          }
          case `fada`: {
            let m = this.nearestEnemy(p.x, p.y, 460);
            this.healPlayer(this.maxHp * 0.0012 * n);
            if (!m) break;
            for (let i = 0, q = this.fadas; i < q; i++) {
              let o = this.fadaPos(i);
              this.tiroAliado(o, Math.atan2(m.y - o.y, m.x - o.x), 420, dano * 0.34 * pot, 8, 1.4, `luz`, { homing: 3, alvo: m });
            }
            break;
          }
          case `chicote`: {
            let r = (150 + 14 * n) * area,
              w = 30 * area,
              lados = max ? [0, Math.PI, Math.PI / 2, -Math.PI / 2] : [0, Math.PI];
            for (let g of lados) {
              let ux = Math.cos(g),
                uy = Math.sin(g);
              this.addEffect({ kind: `corrente`, x: p.x, y: p.y, angle: g, radius: r, life: 0.2, color: 0xfff0b8 });
              for (let m of this.near(p.x, p.y, r)) {
                let dx = m.x - p.x,
                  dy = m.y - p.y;
                dx * ux + dy * uy > 0 && Math.abs(dy * ux - dx * uy) <= w + m.radius && this.damageEnemy(m, dano * 0.62 * pot, p.x, p.y);
              }
            }
            break;
          }
          case `aguabenta`: {
            let q = this.grupo(380, 90);
            if (!q) {
              s.t = 0.5;
              break;
            }
            for (let i = 0, k = 1 + Math.floor(n / 2) + (max ? 2 : 0); i < k; i++) {
              let g = this.rng.next() * 6.28,
                d = i ? 60 + this.rng.next() * 60 : 0;
              this.addZona({ tipo: `bento`, amigo: !0, x: q.x + Math.cos(g) * d, y: q.y + Math.sin(g) * d, r: (50 + 4 * n) * area, t: 3, dano: dano * 0.3 * pot });
            }
            break;
          }
          case `morcegos`: {
            if (!this.nearestEnemy(p.x, p.y, 480)) {
              s.t = 0.4;
              break;
            }
            for (let i = 0, q = 2 + Math.ceil(n / 2) + (max ? 4 : 0); i < q; i++) this.tiroAliado(p, this.rng.next() * 6.28, 260, dano * 0.46 * pot, 11, 3, `morcego`, { homing: 5, alvo: null, cura: 0.0025 });
            break;
          }
          case `martelo`: {
            let vivos = this.near(p.x, p.y, 480).sort((a, b) => (b.isBoss ? 1 : 0) - (a.isBoss ? 1 : 0) || b.hp - a.hp);
            if (!vivos.length) {
              s.t = 0.4;
              break;
            }
            vivos.slice(0, max ? 4 : 1 + Math.floor(n / 4)).forEach((m, i) => this.addHazard(null, { shape: `circle`, friendly: !0, x: m.x, y: m.y, r: (58 + 4 * n) * area, t: 0.3 + i * 0.1, dmg: dano * 2.4 * pot, color: 0xffe58a }));
            break;
          }
          case `sismo`: {
            let r = (165 + 14 * n) * area;
            this.addEffect({ kind: `quake`, x: p.x, y: p.y, radius: r, r0: 0, shape: `circle`, life: 0.5, color: 0xd9a86a });
            for (let m of this.near(p.x, p.y, r)) {
              m.isBoss || m.totem || m.fixo || ((m.kbX += (m.x - p.x) * 3), (m.kbY += (m.y - p.y) * 3));
              this.damageEnemy(m, dano * (max ? 1.5 : 0.9) * pot, p.x, p.y);
            }
            break;
          }
          case `roda`:
            if (!this.nearestEnemy(p.x, p.y, 480)) {
              s.t = 0.4;
              break;
            }
            this.roda(p, 6 + n + (max ? 8 : 0), 430, dano * 0.55 * pot, `flecha`, 11 * area, 1.2);
            break;
          case `abismo`: {
            let vivos = this.near(p.x, p.y, (210 + 14 * n) * area).slice(0, max ? 40 : 24);
            if (!vivos.length) {
              s.t = 0.5;
              break;
            }
            for (let m of vivos) {
              this.addEffect({ kind: `burst`, x: m.x, y: m.y, radius: m.radius * 2, life: 0.3, color: 0x8a5cff });
              this.damageEnemy(m, m.isBoss ? dano * 1.6 * pot : m.maxHp * (0.1 + 0.025 * n) + dano * 0.2 * pot, p.x, p.y);
            }
            break;
          }
          case `solar`: {
            let q = this.grupo(460, 90);
            if (!q) {
              s.t = 0.4;
              break;
            }
            let g = Math.atan2(q.y - p.y, q.x - p.x),
              r = (430 + 20 * n) * area,
              w = 28 * area;
            for (let a of max ? [g, g + Math.PI / 2, g + Math.PI, g - Math.PI / 2] : [g]) {
              let ux = Math.cos(a),
                uy = Math.sin(a);
              this.addEffect({ kind: `corrente`, x: p.x, y: p.y, angle: a, radius: r, life: 0.25, color: 0xffe58a });
              for (let m of this.near(p.x, p.y, r)) {
                let dx = m.x - p.x,
                  dy = m.y - p.y;
                dx * ux + dy * uy > 0 && Math.abs(dy * ux - dx * uy) <= w + m.radius && this.damageEnemy(m, dano * 1.6 * pot, p.x, p.y);
              }
            }
            break;
          }
          case `minas`:
            for (let i = 0, q = max ? 4 : 1 + Math.floor(n / 3); i < q; i++) {
              let g = this.rng.next() * 6.28,
                d = i ? 70 + this.rng.next() * 70 : 0;
              this.addHazard(null, { shape: `circle`, friendly: !0, x: p.x + Math.cos(g) * d, y: p.y + Math.sin(g) * d, r: (66 + 4 * n) * area, t: 1 + i * 0.1, dmg: dano * 1.6 * pot, color: 0xb48cff });
            }
            break;
          case `guarda`:
            this.escudos < (max ? 2 : 1) ? this.escudos++ : (s.t = 1);
            s.t *= 1 - 0.06 * n;
        }
      }
    }
    bossReward(b) {
      this.addEffect({ kind: `quake`, x: b.x, y: b.y, radius: 220, r0: 0, shape: `circle`, life: 0.7, color: this.bossGlow(b) });
      this.push({ type: `shake`, power: 0.014 });
      this.clearHostileShots();
      if (this.portalBoss) return ((this.won = !0), (this.wonT = 1.8));
      let k = nivelHorda(this.wave) / HORDE.every;
      this.dropBossSoul(b);
      this.grantDrop(this.dropTier(1.6), b.x + 50, b.y);
      this.rng.next() < 0.3 * this.mods.luck && this.grantDrop(this.dropTier(1.6), b.x - 50, b.y);
      this.reward(b.x, b.y - 10, `xp`, Math.round(45 * k));
      this.reward(b.x, b.y + 14, `coin`, Math.round(10 * k ** 1.3) * 10);
      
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
      this.aventura || (e = Math.round(e * this.mods.xpMult));
      for (this.totalXp += e, this.runXp += e; this.runXp >= this.xpNivel(this.runLevel); ) ((this.runXp -= this.xpNivel(this.runLevel)), this.runLevel++, this.pendingLevelUps++);
      this.push({ type: `run-xp`, current: this.runXp, needed: this.xpNivel(this.runLevel), level: this.runLevel });
      if (this.pendingLevelUps > 0 && !this.aventura) this.cresceVida();
      this.pendingLevelUps > 0 && this.levelChoice === null && this.openLevelChoice();
    }
    // Refaz a conta dos atributos e entrega já a vida que o nível deu.
    cresceVida() {
      let antes = this.maxHp;
      this.recalc();
      this.player.hp > 0 && (this.player.hp += Math.max(0, this.maxHp - antes));
    }
    nivelDe(id) {
      return id in PODER_IDX ? (this.poderes[id] ?? 0) : this.temporaryUpgrades.reduce((n, x) => n + (x === id ? 1 : 0), 0);
    }
    // Poder que ainda não é seu pode aparecer na escolha? As aventuras só oferecem os já achados nos baús.
    ofereceNovo(x) {
      return !naoAchado(x, this.achados);
    }
    // Três opções: sempre um poder e uma passiva quando existem; o que você já tem aparece mais.
    openLevelChoice() {
      this.pendingLevelUps--;
      let donos = Object.keys(this.poderes).length,
        tipos = new Set(this.temporaryUpgrades).size,
        vale = (id, max, cheio) => {
          let n = this.nivelDe(id);
          return n < max && (n > 0 || !cheio);
        },
        poder = PODERES.filter((x) => (this.poderes[x.id] || this.ofereceNovo(x)) && vale(x.id, PODER_MAX, donos >= PODER_SLOTS)).map((x) => x.id),
        passiva = tm.filter((u) => (this.nivelDe(u.id) || !naoAchado(u, this.achados)) && (!u.classes || u.classes.includes(raizDe(this.classId))) && vale(u.id, u.max, tipos >= PASSIVA_SLOTS)).map((u) => u.id),
        out = [];
      // acabando o que é novo, o que já está no máximo continua subindo
      if (poder.length + passiva.length < 3) {
        poder.push(...PODERES.filter((x) => this.poderes[x.id] >= PODER_MAX).map((x) => x.id));
        passiva.push(...tm.filter((u) => u.semTeto && this.nivelDe(u.id) >= u.max && (!u.classes || u.classes.includes(raizDe(this.classId)))).map((u) => u.id));
      }
      let pega = (l) => {
          l = l.filter((x) => !out.includes(x));
          let novos = l.filter((x) => !this.recentOffers.includes(x));
          (novos.length ? (l = novos) : 0, l.length && out.push(this.sorteia(l.map((x) => [x, this.nivelDe(x) ? 1.7 : 1]))));
        };
      (pega(poder), pega(passiva), pega(this.rng.next() < 0.5 ? poder : passiva));
      while (out.length < 3 && [...poder, ...passiva].some((x) => !out.includes(x))) pega([...poder, ...passiva]);
      // tudo no máximo: em vez de menu, uma Ascensão, que soma dano e vida até o fim da expedição
      if (!out.length) {
        this.levelChoice = null;
        this.ups.asc += this.pendingLevelUps + 1;
        this.pendingLevelUps = 0;
        this.cresceVida();
        this.push({ type: `notice`, text: `Ascensão ${this.ups.asc}\n+${Math.round(100 * POR_ASCENSAO)}% de dano e de vida` });
        this.healPlayer(this.maxHp * 0.2);
        this.reward(this.player.x, this.player.y, `coin`, this.valePular());
        return;
      }
      this.recentOffers = [...this.recentOffers, ...out].slice(-5);
      this.levelChoice = out;
      this.push({ type: `level-choice`, options: out });
    }
    // A que o jogo pega sozinho quando o tempo de escolha acaba: fechar forma final, subir poder e somar dano vêm antes.
    melhorEscolha() {
      let nota = (id) => {
        let n = this.nivelDe(id);
        if (id in PODER_IDX) return n === PODER_MAX - 1 ? 100 : n >= PODER_MAX ? 66 : n ? 70 + n : Object.keys(this.poderes).length < 4 ? 80 : 55;
        let a = tm.find((x) => x.id === id).add;
        return (a.dmg || a.boss || a.power ? 63 : a.hp || a.guard ? 61 : a.haste || a.crit || a.shots ? 59 : 40) + Math.min(n, 5);
      };
      return this.levelChoice?.reduce((a, b) => (nota(b) > nota(a) ? b : a)) ?? null;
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
        this.push({ type: `soul`, name: soulNome(o.soul) });
        this.addEffect({ kind: `burst`, x: o.x, y: o.y, radius: 40, life: 0.3, color: soulColorOf(o.soul) });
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
    // Q do Ceifador: cada alma do chão explode, fere quem está em volta e é absorvida como força.
    // As almas de quem morre nessa explosão ficam no chão para a próxima.
    explodeAlmas(forca = this.hitPower) {
      let almas = this.corpses,
        dano = forca * 1.2,
        feridos = new Map(),
        p = this.player;
      if (!almas.length) return;
      this.corpses = [];
      this.ghostForce += almas.length;
      almas.forEach((c, i) => {
        for (let m of this.near(c.x, c.y, 95)) feridos.set(m, (feridos.get(m) ?? 0) + 1);
        // o desenho para em 40 explosões, para a tela não embolar
        i < 40 && this.addEffect({ kind: `burst`, x: c.x, y: c.y, radius: 95, life: 0.5, color: 0x5fe8dc });
      });
      // várias almas juntas ferem mais, até o triplo
      for (let [m, n] of feridos) this.damageEnemy(m, dano * Math.min(3, 1 + 0.5 * (n - 1)), p.x, p.y);
      this.push({ type: `shake`, power: 0.006 });
      this.addEffect({ kind: `burst`, x: p.x, y: p.y, radius: 90, life: 0.4, color: 0xbfe9ff });
    }
    setSouls(list) {
      let k = this.player.hp / this.maxHp;
      this.almas = soulSoma(list.slice(0, 5));
      this.recalc();
      this.player.hp = Math.max(1, Math.min(this.maxHp, this.maxHp * k));
      this.push({ type: `health`, current: this.player.hp, max: this.maxHp });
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
      // em ordem de x, cada um só olha os vizinhos: quem está longe demais encerra a busca
      let A = this.enemies.filter((m) => m.active).sort((a, b) => a.x - b.x),
        maior = A.reduce((r, m) => Math.max(r, m.radius), 0);
      for (let i = 0; i < A.length; i++)
        for (let j = i + 1; j < A.length; j++) {
          let a = A[i],
            b = A[j],
            dx = b.x - a.x;
          if (dx >= (a.radius + maior) * 0.85 + 12) break; // 12: folga para quem já foi empurrado nesta volta
          let R = (a.radius + b.radius) * 0.85,
            dy = b.y - a.y;
          if (dx >= R || dx <= -R || dy >= R || dy <= -R) continue;
          let d = Math.sqrt(dx * dx + dy * dy);
          if (d >= R) continue;
          let ux = d > 0.001 ? dx / d : Math.cos(i * 2.1),
            uy = d > 0.001 ? dy / d : Math.sin(i * 2.1),
            // o chefe abre caminho: só o monstro sai da frente
            wa = a.isBoss ? 0 : b.isBoss ? 1 : 0.5,
            push = (R - d) * 0.5;
          ((a.x -= ux * push * wa), (a.y -= uy * push * wa), (b.x += ux * push * (1 - wa)), (b.y += uy * push * (1 - wa)));
        }
      // quem foi empurrado para cima do muro volta ao último lugar livre
      if (!this.aventura) for (let m of A) this.fit(m);
    }
    // ===== Cavaleiro Real: tudo a cavalo =====
    // Velocidade do galope, que entra na conta do movimento nos três mundos.
    get passada() {
      return !this.montado ? 1 : this.cargaT > 0 ? 2.3 : 1 + 0.2 * this.galope;
    }
    // O embalo cresce com o cavalo andando e some em meio segundo parado. Cheio, o cavalo atropela quem encostar.
    tickGalope(e, t) {
      if (!this.montado) return;
      let p = this.player,
        anda = Math.hypot(p.vx, p.vy) > 60,
        carga = this.cargaT > 0;
      this.galope = Math.max(0, Math.min(1, this.galope + (anda ? e / 1.4 : -e / 0.5)));
      if (carga) {
        ((this.cargaT = Math.max(0, this.cargaT - e)), (this.galope = 1), (p.invuln = Math.max(p.invuln, 0.15)));
        (this.rastroT = (this.rastroT ?? 0) - e) <= 0 && ((this.rastroT = 0.09), this.addEffect({ kind: `burst`, x: p.x, y: p.y, radius: 34, life: 0.3, color: 0xcfe0ff }));
        if (this.cargaT <= 0) (p.invuln = Math.max(p.invuln, 0.35)), this.addEffect({ kind: `quake`, x: p.x, y: p.y, radius: 80, r0: 0, shape: `circle`, life: 0.3, color: 0xcfe0ff });
      }
      if (this.galope < 1) return;
      let a = HABS_BASE.paladin_charge,
        v = Math.hypot(p.vx, p.vy) || 1;
      for (let m of this.near(p.x, p.y, carga ? 58 : 34)) {
        if ((this.pisados.get(m) ?? 0) > this.elapsed) continue;
        this.pisados.set(m, this.elapsed + (carga ? 0.5 : 0.8));
        if (!m.isBoss && !m.totem && !m.fixo) {
          // sai de lado, para abrir caminho (no Castelo, visto de lado, só para a frente)
          let f0 = carga ? 420 : 200;
          if (this.corpo) m.kbX += (Math.sign(p.vx) || 1) * f0;
          else {
          let lado = Math.sign((m.x - p.x) * -p.vy + (m.y - p.y) * p.vx) || 1,
            f = f0;
          ((m.kbX += ((-p.vy / v) * lado + (p.vx / v) * 0.6) * f), (m.kbY += ((p.vx / v) * lado + (p.vy / v) * 0.6) * f));
          }
        }
        carga && this.stun(m, a.stunSeconds);
        this.damageEnemy(m, this.hitPower * (carga ? (this.cargaK ?? a.damageMultiplier) : 0.55), p.x, p.y);
      }
      this.pisados.size > 400 && this.pisados.clear();
    }
    comecaCarga(seg, k) {
      ((this.cargaT = seg), (this.cargaK = k), (this.galope = 1), this.pisados.clear(), (this.player.invuln = Math.max(this.player.invuln, 0.3)));
    }
    // Habilidade do encaixe X.
    usaSegunda() {
      this.aventura || this.usaEncaixe(1);
    }
    useAbility() {
      this.usaEncaixe(0);
    }
    usaEncaixe(i) {
      let h = this.encaixes[i],
        cd = [`abilityCd`, `segCd`, `terCd`][i];
      if (!h || this[cd] > 0) return;
      let k = this.hitPower * this.potHab(h.id),
        r = h.base ? this.usaBase(h.base, k) : h.usa(this, k);
      if (r === !1) return;
      this[cd] = h.cd * recarga(this.nivelHab(h.id)) * this.mods.abilityCdMult * (typeof r == `number` ? r : 1);
      this.player.attackId = (this.player.attackId || 0) + 1;
      this.push({ type: `hab`, id: h.id });
    }
    // Golpe de habilidade: pode sair crítico.
    acerta(m, dano) {
      let p = this.player,
        c = this.rollCrit();
      this.damageEnemy(m, dano * (c ? this.mods.critMult : 1), p.x, p.y, { crit: c });
    }
    // Para onde o herói anda; parado, para onde olha.
    rumo() {
      let p = this.player,
        d = Math.hypot(p.vx || 0, p.vy || 0);
      return d > 20 ? [p.vx / d, p.vy / d] : [p.facingX, p.facingY];
    }
    // Centro do maior grupo ao alcance (chefe conta como seis).
    grupo(alc, raio) {
      let p = this.player,
        l = this.near(p.x, p.y, alc),
        q = { x: p.x, y: p.y },
        bn = 0;
      for (let c of l.slice(0, 80)) {
        let n = l.reduce((t, m) => t + (Math.hypot(m.x - c.x, m.y - c.y) <= raio ? (m.isBoss ? 6 : 1) : 0), 0);
        n > bn && ((bn = n), (q = { x: c.x, y: c.y }));
      }
      return q;
    }
    maisForte(alc) {
      let p = this.player;
      return this.near(p.x, p.y, alc).reduce((b, m) => (!b || (m.isBoss && !b.isBoss) || (m.isBoss === b.isBoss && m.hp > b.hp) ? m : b), null);
    }
    // Roda de tiros que recebe propriedades próprias (caça, cura…).
    roda2(n, vel, dano, spr, extra) {
      for (let i = 0; i < n; i++) this.tiroAliado(this.player, (i / n) * Math.PI * 2, vel, dano, 12, 2.4, spr, extra);
    }
    empina(raio, dmg, atordoa, guarda, cura) {
      let p = this.player;
      (this.healPlayer(this.maxHp * cura), (this.buffs.guard = Math.max(this.buffs.guard, guarda)), this.push({ type: `shake`, power: 0.008 }));
      this.addEffect({ kind: `quake`, x: p.x, y: p.y, radius: raio, r0: 0, shape: `circle`, life: 0.4, color: 0xcfe0ff });
      for (let m of this.near(p.x, p.y, raio)) (this.stun(m, atordoa), this.damageEnemy(m, dmg, p.x, p.y));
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
        (c.homing = 0),
        (c.fura = null),
        (c.spr = null),
        (c.color = null),
        (c.crit = !1),
        (c.gcolor = color));
    }
    // Só chefe de horda deixa alma. Nível 1 no começo, 2 da horda 140 em diante e 3 da 450, com 15% de chance de vir um acima. Daí para cima, só fundindo.
    dropBossSoul(e) {
      let w = this.wave,
        nivel = 1 + (w >= 140 ? 1 : 0) + (w >= 450 ? 1 : 0) + (this.rng.next() < 0.15 * this.mods.luck ? 1 : 0);
      this.soulDrops.push({ x: e.x, y: e.y, soul: { ...novaAlma(nivel, e.design, ++this.soulSeq), minionSkin: e.minionSkin || null, wave: this.wave } });
    }
    // Projétil de um aliado: atravessa quando `fura`, persegue quando `homing`.
    tiroAliado(o, ang, vel, dano, r, vida, spr, extra = {}) {
      let c = this.spawnProjectile(o.x, o.y, Math.cos(ang) * vel, Math.sin(ang) * vel, dano, r, vida, !1);
      c && Object.assign(c, { ghost: !0, spr }, extra);
      return c;
    }
    // Golpe próprio de cada tipo de chefe-aliado. `k` é o dano cheio de um golpe da alma.
    golpeAlma(s, alvo, k) {
      let a = soulAspecto(s.soul),
        ang = Math.atan2(alvo.y - s.y, alvo.x - s.x),
        cor = soulTipo(s.soul).cor;
      switch (a) {
        case 1:
          this.addEffect({ kind: `quake`, shape: `circle`, x: s.x, y: s.y, r0: 0, radius: 105, life: 0.4, color: cor });
          for (let m of this.near(s.x, s.y, 105)) (this.stun(m, 0.5), this.damageEnemy(m, k * 0.75, s.x, s.y));
          break;
        case 2:
          this.tiroAliado(s, ang, 330, k * 0.8, 24, 1, `onda`, { fura: new Set(), lento: 1.6 });
          break;
        case 3: {
          this.addEffect({ kind: `poder`, fr: `espectro`, x: s.x, y: s.y, radius: 30, life: 0.3, color: cor });
          ((s.x = alvo.x + Math.cos(ang) * (alvo.radius + 34)), (s.y = alvo.y + Math.sin(ang) * (alvo.radius + 34)), this.fit(s));
          for (let i = 0; i < 2; i++) alvo.active && this.damageEnemy(alvo, k * 0.6, s.x, s.y);
          this.addEffect({ kind: `sweep`, x: s.x, y: s.y, angle: ang + Math.PI, halfArc: 1, radius: 70, life: 0.22, color: cor });
          break;
        }
        case 4:
          for (let i = -2; i <= 2; i++) this.tiroAliado(s, ang + i * 0.2, 430, k * 0.42, 11, 0.8, `cristal`, { fura: new Set() });
          break;
        case 5:
          this.cadeiaDeRaios(4, k * 0.55, cor, s);
          break;
        case 6: {
          let l = this.near(s.x, s.y, 105);
          this.addEffect({ kind: `sweep`, x: s.x, y: s.y, angle: ang, halfArc: 0, radius: 105, life: 0.28, color: cor });
          for (let m of l) this.damageEnemy(m, k * 0.75, s.x, s.y);
          this.healPlayer(this.maxHp * 0.0015 * Math.min(8, l.length));
          break;
        }
        case 7:
          this.addZona({ tipo: `fogo`, amigo: !0, x: alvo.x, y: alvo.y, r: 72, t: 3, dano: k * 0.22 });
          break;
        case 8:
          for (let i = 1; i <= 5; i++)
            this.addHazard(null, { shape: `circle`, friendly: !0, osso: !0, x: s.x + Math.cos(ang) * i * 58, y: s.y + Math.sin(ang) * i * 58, r: 40, t: 0.12 * i, dmg: k * 0.7, color: cor });
          break;
        case 9:
          this.addEffect({ kind: `poder`, fr: `fenda`, x: alvo.x, y: alvo.y, radius: 110, life: 0.4, color: cor });
          for (let m of this.near(alvo.x, alvo.y, 140)) {
            m.isBoss || m.totem || m.fixo || ((m.kbX -= (m.x - alvo.x) * 4), (m.kbY -= (m.y - alvo.y) * 4));
            this.damageEnemy(m, k * 0.7, alvo.x, alvo.y);
          }
      }
    }
    // Golpe próprio de cada monstro invocado.
    golpeServo(m, alvo, k) {
      let ang = Math.atan2(alvo.y - m.y, alvo.x - m.x),
        area = (r, dano) => {
          for (let o of this.near(m.x, m.y, r)) this.damageEnemy(o, dano, m.x, m.y);
        };
      switch (m.skin) {
        case `slime`:
          this.addZona({ tipo: `veneno`, amigo: !0, x: alvo.x, y: alvo.y, r: 40, t: 2, dano: k * 0.5 });
          break;
        case `mimic`:
          this.damageEnemy(alvo, k * 3, m.x, m.y);
          break;
        case `rat`:
          this.damageEnemy(alvo, k * 0.55, m.x, m.y);
          break;
        case `bat`:
          (this.damageEnemy(alvo, k, m.x, m.y), this.healPlayer(this.maxHp * 0.0005));
          break;
        case `goblin`:
          this.addHazard(null, { shape: `circle`, friendly: !0, meteoro: !0, bomba: !0, x: alvo.x, y: alvo.y, r: 58, t: 0.5, dmg: k * 1.3, color: 0xff8a3a });
          break;
        case `mushroom`:
          this.addZona({ tipo: `veneno`, amigo: !0, x: m.x, y: m.y, r: 60, t: 1.6, dano: k * 0.45 });
          break;
        case `flyingeye`:
          this.tiroAliado(m, ang, 260, k * 1.1, 8, 1.8, `dardo`, { homing: 5, alvo: null });
          break;
        case `skeleton`:
          this.addEffect({ kind: `sweep`, x: m.x, y: m.y, angle: ang, halfArc: 0, radius: 62, life: 0.2, color: 0xe8e2d0 });
          area(62, k * 0.9);
          break;
        default:
          this.tiroAliado(m, ang, 460, k, 9, 0.9, `flecha`, { fura: new Set() });
      }
    }
    // Anda até ficar a `alc` do alvo. Devolve true quando dá para golpear.
    aproxima(o, alvo, alc, vel, e) {
      let d = Math.hypot(alvo.x - o.x, alvo.y - o.y) || 1;
      if (d <= alc) return !0;
      let k = Math.min(1, (vel * e) / d);
      ((o.x += (alvo.x - o.x) * k), (o.y += (alvo.y - o.y) * k));
      return !1;
    }
    tickSouls(e) {
      let p = this.player,
        dmg = this.hitPower;
      this.soulAllies.forEach((s, i) => {
        if (!s.ready) ((s.x = p.x + 60 * (i - 2)), (s.y = p.y + 40), (s.ready = !0));
        ((s.cd = Math.max(0, s.cd - e)), (s.atkT = Math.max(0, s.atkT - e)), (s.minionT -= e));
        let g = soulTipo(s.soul),
          tgt = this.nearestEnemy(s.x, s.y, 600);
        if (tgt) {
          if (this.aproxima(s, tgt, tgt.radius + g.alc, 165, e) && s.cd <= 0) {
            ((s.cd = g.cd), (s.atkT = 0.4));
            this.golpeAlma(s, tgt, dmg * soulPower(s.soul));
          }
        } else this.aproxima(s, p, 170, 165, e);
        this.fit(s);
        if (s.minionT <= 0 && this.soulMinions.reduce((n, m) => n + (m.owner === s ? 1 : 0), 0) < soulQtdServos(s.soul)) {
          s.minionT = HORDE.minionRespawnSeconds * (1 - 0.1 * (soulLevel(s.soul) - 1));
          this.soulMinions.push({ x: s.x, y: s.y, skin: soulServo(s.soul), owner: s, life: 14, cd: 0, atkT: 0, tt: 0, tgt: null });
        }
      });
      for (let m of this.soulMinions) {
        ((m.life -= e), (m.tt -= e), (m.cd = Math.max(0, m.cd - e)), (m.atkT = Math.max(0, m.atkT - e)));
        if (m.tt <= 0 || !m.tgt || !m.tgt.active) ((m.tt = 0.3), (m.tgt = this.nearestEnemy(m.x, m.y, 600)));
        let t = m.tgt,
          g = SERVO_GOLPES[m.skin];
        if (t) {
          if (this.aproxima(m, t, t.radius + g.alc, 130, e) && m.cd <= 0) {
            ((m.cd = g.cd), (m.atkT = 0.35));
            this.golpeServo(m, t, dmg * (0.1 + 0.025 * soulLevel(m.owner.soul)));
          }
        } else this.aproxima(m, m.owner, 70, 110, e);
      }
      this.soulMinions = this.soulMinions.filter((m) => m.life > 0 && this.soulAllies.includes(m.owner));
    }
    tickAllies(e) {
      let share = ghostShare(this.allies.length) * this.base.ghost,
        legiao = this.hc.legiao ? 2 : 1;
      this.allies.some((g) => g.fim < this.elapsed) && (this.allies = this.allies.filter((g) => !(g.fim < this.elapsed)));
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
        ((g.atkT = Math.max(0, (g.atkT || 0) - e)), (g.cd = Math.max(0, g.cd - e * legiao)));
        let best = g.tgt,
          p = this.player;
        if (best) {
          let d = Math.hypot(best.x - g.x, best.y - g.y),
            spec = ip[g.arch] || {},
            ranged = spec.kind === `ranged`,
            reach = ranged ? Math.min(260, spec.preferredRange || 230) : best.radius + Math.max(22, (spec.contactRange || 0) + 4);
          if (d > reach) {
            let k = (110 * legiao * e) / d;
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
            let k = (110 * legiao * e) / d;
            ((g.x += (p.x - g.x) * k), (g.y += (p.y - g.y) * k));
          }
        }
      }
    }
    // As habilidades de `HABS_BASE`. `forca` = dano de um golpe comum, já com o nível da habilidade.
    usaBase(a, forca) {
      let p = this.player;
      if (a === HABS_BASE.empinar) return this.empina(a.raio * this.mods.area, forca * a.damageMultiplier, a.stunSeconds, a.guardSeconds, 0.06);
      let dmg = forca * a.damageMultiplier,
        q = this.potHab(a.id),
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
        this.explodeAlmas(forca);
        this.whirls.push({ o: p, left: a.durationSeconds, tick: 0, k: a.damageMultiplier * q, r: 115 });
        // só os 5 fantasmas mais próximos giram, com metade do dano
        [...this.allies]
          .sort((g, h) => Math.hypot(g.x - p.x, g.y - p.y) - Math.hypot(h.x - p.x, h.y - p.y))
          .slice(0, 5)
          .forEach((o) => this.whirls.push({ o, left: a.durationSeconds, tick: 0.2, k: a.damageMultiplier * 0.25 * q, r: 80 }));
      } else if (a.effect === `consagrar`) {
        this.addZona({ tipo: `santuario`, amigo: !0, x: p.x, y: p.y, r: 135 * this.mods.area, t: a.durationSeconds, cura: 0.022, dano: dmg * 0.8 });
        this.addEffect({ kind: `burst`, x: p.x, y: p.y, radius: 135, life: 0.4, color: this.weapon.color });
      } else if (a.effect === `raizes`) {
        this.healPlayer(this.maxHp * 0.12);
        this.addEffect({ kind: `burst`, x: p.x, y: p.y, radius: 90, life: 0.4, color: this.weapon.color });
        for (let m of this.near(p.x, p.y, 260)) (this.stun(m, 2.2), this.addHazard(null, { shape: `circle`, friendly: !0, raiz: !0, x: m.x, y: m.y, r: 30 + m.radius, t: 0.12, dmg, color: 0x8fce5a }));
      } else if (a.effect === `carga`) {
        this.comecaCarga(a.durationSeconds, a.damageMultiplier * q);
      } else if (a.effect === `adagas`) {
        p.invuln = Math.max(p.invuln, a.durationSeconds);
        this.adagas = { n: 3, t: 0, dmg };
      } else {
        // Explosão Arcana: procura o grupo mais denso ao alcance
        let best = this.grupo(420, 150);
        for (let m of this.near(p.x, p.y, a.freezeRadius)) this.stun(m, a.freezeSeconds);
        for (let m of this.near(best.x, best.y, 150)) hit(m);
        this.addEffect({ kind: `burst`, x: best.x, y: best.y, radius: 110, life: 0.4, color: this.weapon.color });
        this.addEffect({ kind: `sweep`, x: p.x, y: p.y, angle: 0, radius: a.freezeRadius, life: 0.35, color: 0xbfe9ff });
      }
    }
    tickAbility(e) {
      this.abilityCd = Math.max(0, this.abilityCd - e);
      this.segCd = Math.max(0, this.segCd - e);
      this.terCd = Math.max(0, this.terCd - e);
      tickHabs(this, e);
      let ad = this.adagas;
      if (ad && (ad.t -= e) <= 0) {
        ad.t = 0.2;
        this.roda(this.player, 12, 470, ad.dmg, `flecha`, 12, 0.75, ad.n * 0.13);
        --ad.n <= 0 && (this.adagas = null);
      }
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
      if (e.sim) {
        // volta da cidade: a mesma simulação, com o equipamento e as almas de agora
        this.sim = e.sim;
        ((this.sim.paused = !1), (this.sim.player.invuln = 2));
        this.sim.setBase(e);
        this.sim.setSouls(e.souls || []);
      }
      return (
        (this.sim ??= (e.cria ?? ((c) => new dm(c)))({
          classId: e.classId,
          salvo: e.salvo,
          maxHp: e.maxHp,
          seed: t,
          startWave: e.startWave,
          bonuses: e.bonuses,
          souls: e.souls,
          relicId: e.relicId,
          dons: e.dons,
          achados: e.achados,
          habs: e.habs,
          niveis: e.niveis,
          boss: e.boss,
          ciclo: e.ciclo,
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
        case `salvar`:
          this.bus.emit(`run:checkpoint`, { wave: e.wave, snapshot: this.result(), retrato: this.sim.retrato() });
          break;
        case `soul`:
          this.bus.emit(`ui:notification`, { message: e.name, kind: `success` });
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
  ih = 60,
  CHAO = -6e5, // entre o chão e os avisos de golpe: chamas e nuvens nunca escondem um aviso
  ah = {
    fontFamily: `Cinzel, Georgia, serif`,
    fontSize: `14px`,
    color: `#e8e4f5`,
    stroke: `#000000`,
    strokeThickness: 3,
  },
  sh = Object.fromEntries(tr.map((c) => [c, nr[c].name]));
// Tom vermelho progressivo: quanto maior a wave, mais o monstro puxa para o vermelho.
function heatTint(w) {
  let f = Math.min(0.6, Math.max(0, (w - 1) * 0.02)),
    g = Math.round(255 - (255 - 59) * f);
  return (255 << 16) | (g << 8) | g;
}
function mixHex(a, b, k) {
  let c = (s) => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k);
  return (c(16) << 16) | (c(8) << 8) | c(0);
}
// Inclinação do chão na tela: 0,8 visto de cima; o Castelo, visto de lado, usa 1.
let ESC_FUNDO = 0.08;
function perspectiva(lado) {
  ((th = lado ? 1 : 0.8), (ESC_FUNDO = lado ? 0 : 0.08));
}
function ch(e, t) {
  return { sx: e, sy: t * th, s: 1 + (t / ap.halfHeight) * ESC_FUNDO };
}
function lh(e, t) {
  return new l.default.Math.Vector2(e, t);
}
function uh(e) {
  return `#${e.toString(16).padStart(6, `0`)}`;
}
// ---- Arenas: um tema por chefe (1 a 10) mais o campo inicial (0). Imagens de tools/gerar_arenas.py ----
// Mapa: # muro, ~ margem, + caminho, : remendo, . chão. Muro, margem e enfeites barram a passagem.
const ARENA_MAPA = [
  `                  ####                  `,
  `              ###~~~~~~###              `,
  `           ###~~~::++:.~~~###           `,
  `         ##~~~:::::++::::.~~~##         `,
  `       #~~~~..:::::++::::...~~##        `,
  `     ##~~....::::::++::::.....~~#       `,
  `     #~~+.:::::::::++:::::.....~##      `,
  `    #~~.:+:::::::::++:::::::::+.~#      `,
  `    #~...:+::::::::++::::::::+..~~#     `,
  `   #~~....:++::::::++::::::++:...~~#    `,
  `   #~~....::++:..::++:::::++::....~~#   `,
  `   #~.....::::+...:++::::+::::.....~~#  `,
  `   #~.....:::::+..:++:::+:::::......~~# `,
  `  #~~......:::..++:++:++..::::.......~# `,
  `  #~~............++++++.......::::...~~#`,
  `  #~...::........++++++.......:::::...~#`,
  `  #~..:::........++++++.......:::::...~#`,
  ` #~~...::........++++++.......:::::::.~#`,
  ` #~~...:::......++:++.++...::.....:::~~#`,
  `  #~...:::.....+..:++:..+..:::.....::~# `,
  `  #~...:::....+...:++:...+.:::.....:~~# `,
  `  #~...:::::++....:++:....++:.....:~~#  `,
  `  #~~..::::++:....:++:.....++.....:~#   `,
  `   #~.::::+:::.....++......::+....~~#   `,
  `   #~~:::+::::.....++......::.+..~~#    `,
  `    #~~:+::::......++..::::::..~~~#     `,
  `     #~~::.........++.:::::::~~~##      `,
  `      #~~~~........++.:::::~~~##        `,
  `        ###~~~~~~..++.:::~~~##          `,
  `            ####~~~~~~~~~###            `,
  `                 ########               `,
  `                                        `,
];
const ARENA_CEL = 64,
  ARENA_COLS = 40,
  ARENA_LINS = 32,
  ARENA_NOMES = [`Campos Sombrios`, `Ruínas de Ferro`, `Praia Afogada`, `Salão dos Ecos`, `Geleira Partida`, `Ninho da Tempestade`, `Bosque das Estações`, `Fornalha Eterna`, `Deserto de Sal`, `Cripta Dourada`, `Fim das Estrelas`],
  // ordem dos cenários nas hordas: troca a cada 7, depois do chefe de horda
  HORDA_TEMAS = [0, 6, 2, 8, 7, 4, 5, 1, 3, 9, 10];
const temaDaHorda = (w) => HORDA_TEMAS[Math.floor((Math.max(1, w) - 1) / HORDE.every) % HORDA_TEMAS.length];
const sorteio = (x, y, k) => {
  let h = Math.imul(x * 374761393 + y * 668265263 + k * 2147483647, 1274126177);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
};
const arenaCel = (x, y) => ARENA_MAPA[y]?.[x] ?? ` `;
const arenaCentro = (x, y) => ({ x: (x + 0.5 - ARENA_COLS / 2) * ARENA_CEL, sy: (y + 0.5 - ARENA_LINS / 2) * ARENA_CEL });
// Enfeites ficam encostados na margem, um a cada 6 células, sempre nos mesmos lugares.
const ARENA_ENFEITES = (() => {
  let borda = [];
  for (let y = 0; y < ARENA_LINS; y++)
    for (let x = 0; x < ARENA_COLS; x++)
      if (`.:`.includes(arenaCel(x, y)) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => arenaCel(x + a, y + b) === `~`)) borda.push([x, y]);
  return borda.sort((a, b) => Math.atan2(a[1] - 16, a[0] - 20) - Math.atan2(b[1] - 16, b[0] - 20)).filter((_, i) => i % 6 === 2);
})();
// Onde dá para pisar, em meias células. `chefe` = arena de portão, sem a santa.
function arenaMask(chefe) {
  let w = ARENA_COLS * 2,
    h = ARENA_LINS * 2,
    a = new Uint8Array(w * h);
  for (let i = 0; i < a.length; i++) a[i] = `.:+`.includes(arenaCel((i % w) >> 1, Math.floor(i / w) >> 1)) ? 255 : 0;
  for (let [x, y] of ARENA_ENFEITES) for (let k = 0; k < 4; k++) a[(y * 2 + (k >> 1)) * w + x * 2 + (k & 1)] = 0;
  if (!chefe) for (let k of [-1, 0]) a[(h / 2 - 2) * w + w / 2 + k] = 0;
  return { a, w, h, cel: ARENA_CEL / 2, cx: 0, cy: 0, ox: (ARENA_COLS * ARENA_CEL) / 2, oy: (ARENA_LINS * ARENA_CEL) / 2, sy: 0.8 };
}
// Monta o chão do tema numa textura de 32 pixels por célula (exibida em escala 2).
// temas com chão de mato, areia ou terra (os de pedra terminam reto)
const BEIRA = new Set([0, 2, 4, 6, 7, 8]);
// O que está desenhado em cada célula: chão, remendo ou caminho.
function arenaTipo(x, y, tema, chefe) {
  let t = arenaCel(x, y);
  if (!chefe || !`.:+`.includes(t)) return t;
  // luta de portal: praça no centro e um anel de pedra marcando o limite da arena
  let q = arenaCentro(x, y),
    d = Math.hypot(q.x, q.sy / 0.8);
  if (d < 130 || Math.abs(d - PORTAL_ARENA_R - 60) < 46) return `+`;
  return d < PORTAL_ARENA_R ? (sorteio(x >> 1, y >> 1, tema) < 0.2 ? `:` : `.`) : t === `+` ? `.` : t;
}
// Som do passo em cada tema: [chão, remendo]. O caminho (`+`) é sempre de pedra. Segue TEMAS do tools/gerar_arenas.py.
const PISO_TEMA = [[`grama`, `terra`], [`pedra`, `terra`], [`areia`, `terra`], [`pedra`, `pedra`], [`neve`, `neve`], [`pedra`, `terra`], [`grama`, `terra`], [`terra`, `terra`], [`areia`, `areia`], [`pedra`, `terra`], [`pedra`, `terra`]];
function pisoDaArena(x, y, tema, chefe) {
  let t = arenaTipo(Math.floor((x + (ARENA_COLS * ARENA_CEL) / 2) / ARENA_CEL), Math.floor((y * 0.8 + (ARENA_LINS * ARENA_CEL) / 2) / ARENA_CEL), tema, chefe);
  return t === `+` ? `pedra` : (PISO_TEMA[tema]?.[t === `:` ? 1 : 0] ?? `pedra`);
}
function arenaTextura(scene, tema, chefe) {
  let key = `chao-${tema}${chefe ? `-chefe` : ``}`;
  if (scene.textures.exists(key)) return key;
  let tex = scene.textures.createCanvas(key, ARENA_COLS * 32, ARENA_LINS * 32),
    c = tex.getContext(),
    src = scene.textures.get(`arenas`).getSourceImage(),
    // [primeira coluna, quantas variações]
    cols = { ".": [0, 6], ":": [6, 3], "+": [9, 3], "~": [12, 2], "#": [14, 2] };
  c.imageSmoothingEnabled = !1;
  let tipo = (x, y) => arenaTipo(x, y, tema, chefe);
  for (let y = 0; y < ARENA_LINS; y++)
    for (let x = 0; x < ARENA_COLS; x++) {
      let t = tipo(x, y);
      if (t === ` `) continue;
      let [c0, n] = cols[t],
        v = Math.floor(sorteio(x, y, tema + 7) * n);
      if (t === `.` && BEIRA.has(tema)) {
        // mato, areia e terra acabam em beira irregular: cada quarto do ladrilho olha os vizinhos do seu lado
        let outro = (a, b) => `:+`.includes(tipo(a, b)),
          quartos = [0, 1, 2, 3].map((q) => {
            let dx = (q & 1) * 2 - 1,
              dy = (q >> 1) * 2 - 1,
              h = outro(x + dx, y),
              w = outro(x, y + dy);
            return h && w ? 0 : w ? 1 : h ? 2 : outro(x + dx, y + dy) ? 3 : -1;
          });
        if (quartos.some((k) => k >= 0)) {
          c.drawImage(src, (6 + (v % 3)) * 32, tema * 32, 32, 32, x * 32, y * 32, 32, 32);
          quartos.forEach((k, q) => {
            let u = (q & 1) * 16,
              w = (q >> 1) * 16;
            c.drawImage(src, (k < 0 ? v : 16 + k) * 32 + u, tema * 32 + w, 16, 16, x * 32 + u, y * 32 + w, 16, 16);
          });
        } else c.drawImage(src, (c0 + v) * 32, tema * 32, 32, 32, x * 32, y * 32, 32, 32);
      } else c.drawImage(src, (c0 + v) * 32, tema * 32, 32, 32, x * 32, y * 32, 32, 32);
      // relevo: sombra do muro e beira da margem
      let cima = arenaCel(x, y - 1);
      if (t !== `#` && cima === `#`) {
        c.fillStyle = `rgba(8,5,14,.5)`;
        c.fillRect(x * 32, y * 32, 32, 5);
        c.fillStyle = `rgba(8,5,14,.25)`;
        c.fillRect(x * 32, y * 32 + 5, 32, 5);
      }
      if (t === `~`) {
        c.fillStyle = `rgba(8,5,14,.6)`;
        `.:+`.includes(cima) && c.fillRect(x * 32, y * 32, 32, 3);
        `.:+`.includes(arenaCel(x, y + 1)) && c.fillRect(x * 32, y * 32 + 31, 32, 1);
        `.:+`.includes(arenaCel(x - 1, y)) && c.fillRect(x * 32, y * 32, 1, 32);
        `.:+`.includes(arenaCel(x + 1, y)) && c.fillRect(x * 32 + 31, y * 32, 1, 32);
      }
    }
  tex.refresh();
  tex.setFilter(l.default.Textures.FilterMode.NEAREST);
  return key;
}
// ---- Formas prontas. Montar elipse e barra vetorial a cada quadro custava quase todo o desenho: cada forma é
// pintada uma vez num atlas e depois só carimbada, em um lote junto com as outras. ----
const FORMAS = 512;
// Números dos comandos do Graphics no Phaser 3.90, que não os expõe.
const CMD = { ARC: 0, BEGIN_PATH: 1, CLOSE_PATH: 2, FILL_RECT: 3, LINE_TO: 4, MOVE_TO: 5, LINE_STYLE: 6, FILL_STYLE: 7, FILL_PATH: 8, STROKE_PATH: 9, FILL_TRIANGLE: 10, STROKE_TRIANGLE: 11 };
// Retângulo ocupado pelos comandos de um Graphics [x0, y0, x1, y1], ou null se houver comando que ela não sabe medir.
function caixaGfx(c) {
  const C = CMD;
  let x0 = 1 / 0,
    y0 = 1 / 0,
    x1 = -1 / 0,
    y1 = -1 / 0,
    esp = 0,
    p = (x, y) => (x < x0 && (x0 = x), x > x1 && (x1 = x), y < y0 && (y0 = y), y > y1 && (y1 = y));
  for (let i = 0; i < c.length; i++)
    switch (c[i]) {
      case C.BEGIN_PATH: case C.CLOSE_PATH: case C.FILL_PATH: case C.STROKE_PATH: break;
      case C.LINE_STYLE: ((esp = Math.max(esp, c[i + 1])), (i += 3)); break;
      case C.FILL_STYLE: i += 2; break;
      case C.LINE_TO: case C.MOVE_TO: (p(c[i + 1], c[i + 2]), (i += 2)); break;
      case C.FILL_RECT: (p(c[i + 1], c[i + 2]), p(c[i + 1] + c[i + 3], c[i + 2] + c[i + 4]), (i += 4)); break;
      case C.ARC: (p(c[i + 1] - c[i + 3], c[i + 2] - c[i + 3]), p(c[i + 1] + c[i + 3], c[i + 2] + c[i + 3]), (i += 7)); break;
      case C.FILL_TRIANGLE: case C.STROKE_TRIANGLE: (p(c[i + 1], c[i + 2]), p(c[i + 3], c[i + 4]), p(c[i + 5], c[i + 6]), (i += 6)); break;
      default: return null;
    }
  return x0 > x1 ? null : [x0 - esp, y0 - esp, x1 + esp, y1 + esp];
}
let FORMAS_ATLAS = null; // um só para a expedição e as aventuras
function atlasFormas(scene) {
  if (FORMAS_ATLAS && scene.textures.exists(`formas`)) return FORMAS_ATLAS;
  let tex = scene.textures.createCanvas(`formas`, FORMAS, FORMAS);
  tex.setFilter(l.default.Textures.FilterMode.NEAREST);
  return (FORMAS_ATLAS = { tex, c: tex.getContext(), x: 1, y: 1, alt: 0, q: new Set() });
}
// Quadro de uma elipse de `w`×`h` pixels da camada ampliada; `esp` > 0 faz só o aro. Devolve null se o atlas encheu.
function forma(a, w, h, esp) {
  let k = `${w},${h},${esp}`;
  if (a.q.has(k)) return k;
  if (a.x + w + 1 > FORMAS) ((a.x = 1), (a.y += a.alt + 1), (a.alt = 0));
  if (w + 2 > FORMAS || a.y + h + 1 > FORMAS) return null;
  let rx = w / 2,
    ry = h / 2,
    meia = (y, rx, ry) => (Math.abs(y) < ry ? rx * Math.sqrt(1 - (y / ry) ** 2) : 0);
  a.c.fillStyle = `#fff`;
  for (let j = 0; j < h; j++) {
    let y = j + 0.5 - ry,
      fora = Math.round(meia(y, rx, ry)),
      dentro = esp ? Math.round(meia(y, rx - esp, ry - esp)) : 0,
      x0 = Math.round(a.x + rx - fora),
      y0 = a.y + j;
    if (!dentro) a.c.fillRect(x0, y0, fora * 2, 1);
    else (a.c.fillRect(x0, y0, fora - dentro, 1), a.c.fillRect(Math.round(a.x + rx + dentro), y0, fora - dentro, 1));
  }
  (a.tex.add(k, 0, a.x, a.y, w, h), a.q.add(k), (a.sujo = !0));
  ((a.x += w + 1), (a.alt = Math.max(a.alt, h)));
  return k;
}
// ---- HUD da expedição (HTML). `update` roda a cada quadro, então só mexe na página quando um valor muda. ----
function poeTxt(el, v) {
  el.__t !== v && ((el.__t = v), (el.textContent = v));
}
function poeEst(el, k, v) {
  let c = (el.__e ??= {});
  c[k] !== v && ((c[k] = v), el.style.setProperty(k, v));
}
function poeCls(el, k, v) {
  let c = (el.__c ??= {});
  c[k] !== v && ((c[k] = v), el.classList.toggle(k, v));
}
// Direcional e botões de toque, usados na cidade, no labirinto e na expedição.
class Controles {
  x = 0;
  y = 0;
  seguro = {};
  // botoes: [{ id, cls, ico, nome, aperta, segura }]
  constructor(host, botoes) {
    this.manche = Z(`i`, { class: `manche` });
    this.base = Z(`div`, { class: `joy` }, this.manche);
    this.area = Z(`div`, { class: `joy-area` }, this.base);
    let id = null,
      o = null,
      move = (ev) => {
        let dx = ev.clientX - o.x,
          dy = ev.clientY - o.y,
          d = Math.hypot(dx, dy),
          k = d > 46 ? 46 / d : 1;
        ((dx *= k), (dy *= k));
        this.manche.style.transform = `translate(${dx}px,${dy}px)`;
        let f = d < 8 ? 0 : Math.min(1, (d - 8) / 30) / (Math.min(d, 46) || 1);
        ((this.x = dx * f), (this.y = dy * f));
      },
      solta = (ev) => {
        if (ev.pointerId !== id) return;
        ((id = null), (this.x = this.y = 0), (this.manche.style.transform = ``), this.base.removeAttribute(`style`), this.base.classList.remove(`viva`));
      };
    this.area.addEventListener(`pointerdown`, (ev) => {
      if (id !== null) return;
      ((id = ev.pointerId), this.area.setPointerCapture(id));
      // a base nasce debaixo do dedo
      let r = this.area.getBoundingClientRect();
      o = { x: ev.clientX, y: ev.clientY };
      ((this.base.style.left = `${o.x - r.left}px`), (this.base.style.top = `${o.y - r.top}px`), (this.base.style.bottom = `auto`), this.base.classList.add(`viva`));
      move(ev);
    });
    this.area.addEventListener(`pointermove`, (ev) => ev.pointerId === id && move(ev));
    for (let t of [`pointerup`, `pointercancel`, `lostpointercapture`]) this.area.addEventListener(t, solta);
    this.botoes = {};
    this.grupo = Z(`div`, { class: `tqs` });
    this.el = Z(`div`, { class: `controles` }, this.area, this.grupo);
    for (let b of botoes) {
      let n = (b.el = Z(`div`, { class: `tq ${b.cls ?? ``}`, role: `button`, "aria-label": b.nome }, (b.icoEl = b.ico ?? Z(`i`)), (b.sombra = Z(`i`, { class: `tq-sombra` })), (b.seg = Z(`b`, { class: `seg` })), (b.qtd = Z(`b`, { class: `qtd` })), Z(`small`, {}, b.nome.split(` `)[0])));
      n.addEventListener(`pointerdown`, (ev) => {
        (ev.preventDefault(), n.setPointerCapture(ev.pointerId), n.classList.add(`apertado`));
        b.segura ? (this.seguro[b.id] = !0) : b.aperta();
      });
      for (let t of [`pointerup`, `pointercancel`, `lostpointercapture`]) n.addEventListener(t, () => (n.classList.remove(`apertado`), (this.seguro[b.id] = !1)));
      this.botoes[b.id] = b;
      this.grupo.append(n);
    }
    host.append(this.el);
  }
}
// Botão das configurações nos menus de pausa. Enquanto o painel está aberto, o jogo segue parado.
function botaoConfig(c) {
  return ia(`Configurações`, () => {
    let s = c.sim;
    ((c.invOpen = !0), (s.paused = !0));
    abreConfig({
      cena: c,
      onClose: () => ((c.invOpen = !1), c.keys.pause.reset(), (c.semPausa = c.time.now + 250), c.clearOverlay()),
    });
  }, `ghost`);
}
// Velocidade da expedição: 1×, 2× ou 3×, guardada no aparelho. Os portões e as aventuras seguem em 1×.
const VELOCIDADES = [1, 2, 3],
  CHAVE_VEL = `survivors:vel`,
  TEMPO_ESCOLHA = 5000;
function lerVelocidade() {
  try {
    let v = +localStorage.getItem(CHAVE_VEL);
    return VELOCIDADES.includes(v) ? v : 1;
  } catch {
    return 1;
  }
}
let VELOCIDADE = 1;
class RunHud {
  constructor(c) {
    ((this.c = c), (this.chefe = !!c.sceneData.boss), (this.lag = 1), (this.bossLag = null), (this.selos = new Map()));
    let s = c.sim,
      i = (cls) => Z(`i`, { class: cls }),
      d = (cls, ...n) => Z(`div`, { class: cls }, ...n),
      cls = s.classId,
      [h1, h2, h3] = s.encaixes,
      rel = s.relicDef ? icone(`bossrelic`, +s.relicId.slice(6) - 1) : null,
      icoF = () => icoEl(`bossrelic`, +s.relicId.slice(6) - 1, 32),
      fila = (k) => () => (k === `dash` ? (c.dashQueued = !0) : (c.touchQueue[k] = !0));
    this.el = d(
      `run-hud`,
      (this.ferida = i(`ferida`)),
      d(
        `canto-esq`,
        d(`vida`, d(`cano sangue`, (this.vLag = i(`lag`)), (this.vCheia = i(`cheia`))), d(`cano xp`, (this.xp = i(`cheia`))), i(`arte`), (this.vTxt = Z(`span`, { class: `num` }))),
        d(
          `linha`,
          (this.nivel = Z(`strong`)),
          Z(`span`, { class: `st` }, icoEl(`glyph`, GLYPH.damage, 16), (this.dano = Z(`b`))),
          Z(`span`, { class: `st crit` }, icoEl(`glyph`, GLYPH.crit, 16), (this.crit = Z(`b`))),
        ),
        (this.almas = d(`selos`)),
        (this.poderes = d(`selos poderes`)),
      ),
      d(
        `topo`,
        (this.horda = Z(`strong`, { class: `horda` })),
        (this.tempo = Z(`span`, { class: `tempo` })),
        (this.bBox = d(
          `chefe`,
          (this.bNome = Z(`strong`)),
          d(`chefe-barra`, d(`cano`, (this.bLag = i(`lag`)), (this.bCheia = i(`cheia`)), (this.bMarcas = Z(`span`))), i(`arte`), i(`caveira`)),
          (this.bGolpe = Z(`span`, { class: `golpe` })),
        )),
        (this.bonus = d(`selos bonus`)),
      ),
      (this.faixa = d(`faixa`)),
      d(
        `canto-dir`,
        d(
          `botoes`,
          ...(this.chefe || s.aventura ? [] : [this.botaoVel()]),
          ...[
            [`mochila`, `Inventário (H)`, () => c.abreMochila()],
            ...(this.chefe ? [] : [[`cidade`, `Voltar à cidade: a expedição fica pausada aqui`, () => c.irCidade()]]),
            [`pausa`, `Pausa (Esc)`, () => !s.levelChoice && !s.ended && (s.paused = !s.paused)],
          ].map(([q, t, fn]) => ligaDica(Z(`button`, { class: `so-icone so-${q}`, type: `button`, "aria-label": t, onclick: (ev) => (ev.currentTarget.blur(), hideItemTip(), fn()) }, acaoEl(q, 26)), (el) => el.replaceChildren(t))),
        ),
        this.chefe ? `` : Z(`span`, { class: `ouro` }, (this.ouro = Z(`b`)), icoEl(`misc`, 4, 24)),
        Z(`span`, { class: `ouro abates` }, (this.abates = Z(`b`)), icoEl(`misc`, 5, 24)),
      ),
      (this.espirito = Z(`span`, { class: `espirito` })),
    );
    // habilidades: no computador, encaixes no rodapé; no toque, botões redondos à direita
    if (TOQUE) {
      this.controles = new Controles(this.el, this.botoesToque([
        { id: `dash`, cls: `tq-esquiva`, nome: `Esquiva`, ico: acaoEl(`esquiva`), aperta: fila(`dash`) },
        ...(h1 ? [{ id: `ability`, cls: `tq-q`, nome: h1.nome, ico: icoEl(...h1.ico, 32), aperta: fila(`ability`) }] : []),
        ...(h2 ? [{ id: `habX`, cls: `tq-q tq-x`, nome: h2.nome, ico: icoEl(...h2.ico, 32), aperta: fila(`habX`) }] : []),
        ...(rel === null ? [] : [{ id: `relic`, cls: `tq-f`, nome: `Relíquia`, ico: icoF(), aperta: fila(`relic`) }]),
        ...(h3 ? [{ id: `habC`, cls: `tq-q tq-c`, nome: h3.nome, ico: icoEl(...h3.ico, 32), aperta: fila(`habC`) }] : []),
        ...(s.ceifaAlmas ? [{ id: `consume`, cls: `tq-r`, nome: `Absorver`, ico: acaoEl(`absorver`), segura: !0 }] : []),
        { id: `pick`, cls: `tq-e`, nome: `Pegar`, ico: acaoEl(`pegar`), aperta: fila(`pick`) },
      ], fila));
    } else {
      this.habs = this.listaHabs([
        ...(h1 ? [{ id: `ability`, cls: `habilidade`, tecla: `Q`, ico: icoEl(...h1.ico, 32), dica: `${h1.nome}\n${h1.txt}` }] : []),
        ...(h2 ? [{ id: `habX`, cls: `habilidade`, tecla: `X`, ico: icoEl(...h2.ico, 32), dica: `${h2.nome}\n${h2.txt}` }] : []),
        ...(h3 ? [{ id: `habC`, cls: `habilidade`, tecla: `C`, ico: icoEl(...h3.ico, 32), dica: `${h3.nome}\n${h3.txt}` }] : []),
        ...(rel === null ? [] : [{ id: `relic`, tecla: `F`, ico: icoF(), dica: `${ta(s.relicId)}\n${ea[s.relicId]?.description ?? ``}` }]),
        { id: `dash`, tecla: `␣`, ico: acaoEl(`esquiva`), dica: `Esquiva: atravessa golpes sem se ferir` },
      ], fila);
      this.porId = Object.fromEntries(this.habs.map((h) => [h.id, h]));
      this.el.append(
        d(
          `habs`,
          ...this.habs.map((h) => {
            let dica = () => (typeof h.dica === `function` ? h.dica() : h.dica);
            h.el = Z(`button`, { class: `hab ${h.cls ?? ``}`, type: `button`, "aria-label": dica(), onclick: (ev) => (ev.currentTarget.blur(), fila(h.id)()) }, (h.icoEl = h.ico), (h.sombra = i(`sombra`)), (h.seg = Z(`b`, { class: `seg` })), (h.qtd = Z(`b`, { class: `qtd` })), Z(`kbd`, {}, h.tecla));
            return ligaDica(h.el, (t) => t.replaceChildren(dica()));
          }),
        ),
      );
    }
    // na mesma camada dos menus, para a mochila abrir por cima do HUD
    (document.getElementById(C.parentId) ?? document.body).append(this.el);
    this.relicId = s.relicId;
  }
  botaoVel() {
    VELOCIDADE = lerVelocidade();
    let dica = `Velocidade da expedição (V)`,
      b = (this.bVel = Z(`button`, { class: `so-icone so-vel`, type: `button`, "aria-label": dica, onclick: (ev) => (ev.currentTarget.blur(), hideItemTip(), this.trocaVelocidade()) }, `${VELOCIDADE}×`));
    return ligaDica(b, (el) => el.replaceChildren(dica));
  }
  trocaVelocidade() {
    if (!this.bVel) return;
    VELOCIDADE = VELOCIDADES[(VELOCIDADES.indexOf(VELOCIDADE) + 1) % VELOCIDADES.length];
    this.bVel.textContent = `${VELOCIDADE}×`;
    try {
      localStorage.setItem(CHAVE_VEL, String(VELOCIDADE));
    } catch {}
  }
  // Selo pequeno (poder, bônus ou alma): criado uma vez e só mostrado ou escondido depois.
  selo(pai, id, faz, dica) {
    let q = this.selos.get(id);
    if (!q) {
      q = { el: Z(`span`, { class: `selo` }), dica };
      q.el.append(...faz(q));
      ligaDica(q.el, (t) => (typeof q.dica === `function` ? q.dica(t) : t.replaceChildren(q.dica)), !0);
      this.selos.set(id, q);
      pai.append(q.el);
    }
    ((q.dica = dica), (q.vez = this.vez));
    poeCls(q.el, `some`, !1);
    return q;
  }
  update() {
    let e = this.c.sim,
      pct = (v) => `${Math.round(Math.max(0, Math.min(1, v)) * 1000) / 10}%`,
      vida = Math.max(0, Math.min(1, e.player.hp / e.maxHp)),
      falta = this.faltas(e),
      boss = e.boss;
    this.vez = (this.vez ?? 0) + 1;
    // vida, XP e números
    this.lag = Math.max(vida, this.lag - 0.006);
    this.c.ferida = Math.max(0, this.c.ferida - 0.03);
    poeEst(this.vCheia, `width`, pct(vida));
    poeEst(this.vLag, `width`, pct(this.lag));
    poeCls(this.vCheia, `critica`, vida < 0.3);
    poeTxt(this.vTxt, `${Math.ceil(e.player.hp)} / ${e.maxHp}`);
    poeEst(this.xp, `width`, this.chefe ? `0%` : pct(e.runXp / e.xpNivel(e.runLevel)));
    poeTxt(this.nivel, this.chefe ? sh[e.classId] : `${sh[e.classId]} · ${e.runLevel}`);
    poeTxt(this.dano, `${Math.round(e.hitPower)}`);
    poeTxt(this.crit, `${Math.round((e.mods.critChance || 0) * 100)}%`);
    poeEst(this.ferida, `opacity`, String(Math.round(Math.max(vida < 0.3 ? 0.45 + 0.15 * Math.sin(this.c.time.now / 180) : 0, this.c.ferida * 0.8) * 50) / 50));
    // horda, moedas e abates
    this.pintaTopo(e, boss, pct);
    this.ouro && poeTxt(this.ouro, numero(e.runCoins));
    poeTxt(this.abates, numero(e.runKills));
    this.barraChefe(boss, pct);
    // recargas
    let botoes = this.controles?.botoes ?? this.porId;
    for (let k in falta) {
      let b = botoes[k],
        q = falta[k];
      if (!b) continue;
      let f = Math.max(0, Math.min(1, q.f || 0));
      poeEst(b.sombra, `--falta`, `${Math.round(f * 90) * 4}deg`);
      (poeCls(b.el, `pronta`, f <= 0 && !q.sem), poeCls(b.el, `sem`, !!q.sem), poeCls(b.el, `presa`, !!q.preso));
      // os segundos só aparecem em recargas longas, para o número não piscar
      poeTxt(b.seg, q.s > 0.95 ? String(Math.ceil(q.s)) : ``);
      poeTxt(b.qtd, q.qtd === undefined || q.qtd === null ? `` : String(q.qtd));
    }
    if (this.controles) {
      let b = this.controles.botoes;
      poeCls(b.pick.el, `some`, !this.c.perto);
      let txt = this.c.perto?.txt ?? `Pegar`,
        ico = txt.startsWith(`Falar`) ? `falar` : `pegar`;
      poeTxt(b.pick.el.lastChild, txt);
      ico !== (this.icoPick ?? `pegar`) && (b.pick.icoEl.replaceWith((b.pick.icoEl = acaoEl(ico))), (this.icoPick = ico));
      b.consume && poeCls(b.consume.el, `some`, !e.allies.length);
    }
    poeTxt(this.espirito, e.ceifaAlmas && (e.allies.length || e.ghostForce) ? `${e.allies.length} fantasmas${e.ghostForce ? ` · +${Math.round(ghostBonus(e.ghostForce))} de força` : ``}${e.allies.length && !TOQUE ? ` · segure R para absorver` : ``}` : ``);
    // selos
    for (let id in e.poderes) {
      let nv = e.poderes[id],
        d = PODERES[PODER_IDX[id]],
        q = this.selo(this.poderes, `p-${id}`, (q) => [icoEl(`poder`, PODER_IDX[id], 32), (q.pinos = Z(`em`))], `${nv >= PODER_MAX ? d.final : d.name} · ${nv === PODER_MAX ? `forma final` : `nível ${nv}`}\n${d.desc}`);
      (poeEst(q.pinos, `--n`, String(formaDe(nv))), poeCls(q.el, `final`, nv >= PODER_MAX));
    }
    for (let b of BONUS) {
      if (!(e.boons[b.id] > 0)) continue;
      let q = this.selo(this.bonus, `b-${b.id}`, (q) => [folhaEl(BONUS_IMG, BONUS.indexOf(b), 8), (q.t = Z(`b`))], `${b.name}: ${b.text}`);
      poeTxt(q.t, String(Math.ceil(e.boons[b.id])));
    }
    e.soulAllies.forEach((a, i) => {
      if (!a.soul) return;
      let q = this.selo(this.almas, `a-${i}-${soulFrame(a.soul)}`, (q) => [soulIconEl(a.soul), (q.t = Z(`b`))], (t) => fillSoulTip(t, a.soul));
      poeTxt(q.t, soulAspecto(a.soul) === 6 && e.colheita ? String(e.colheita) : ``);
    });
    for (let q of this.selos.values()) q.vez !== this.vez && poeCls(q.el, `some`, !0);
  }
  // Por botão: fração da recarga que falta (`f`), segundos (`s`), quantidade (`qtd`) e se não dá para usar (`sem`).
  faltas(e) {
    let rd = e.relicDef,
      dash = e.player.dashCooldown,
      hab = (h, falta) => (h ? { f: falta / (h.cd * recarga(e.nivelHab(h.id)) * e.mods.abilityCdMult), s: falta } : { f: 0 }),
      [h1, h2, h3] = e.encaixes;
    return {
      ability: hab(h1, e.abilityCd),
      habX: hab(h2, e.segCd),
      habC: hab(h3, e.terCd),
      relic: rd ? (rd.cooldown ? { f: e.relicCd / (rd.cooldown * e.mods.abilityCdMult), s: e.relicCd } : { f: e.rebirthUsed ? 1 : 0 }) : { f: 0 },
      dash: { f: dash / (op.dashCooldown * e.mods.dashCooldownMult), s: 0 },
    };
  }
  pintaTopo(e, boss) {
    let resta = up(e.wave).durationSeconds - e.waveElapsed;
    poeTxt(this.horda, this.chefe ? `` : `Horda ${e.wave}`);
    poeTxt(this.tempo, this.chefe ? `` : boss ? (resta <= 0 ? `Derrote o chefe` : ``) : `${Math.max(0, resta).toFixed(0)} s`);
  }
  // As aventuras acrescentam ataque, ferramenta, frasco e mapa.
  botoesToque(l) {
    return l;
  }
  listaHabs(l) {
    return l;
  }
  // Barra do chefe: nome, vida com marcas de fase e o golpe que está vindo.
  barraChefe(b, pct) {
    poeCls(this.bBox, `some`, !b);
    poeCls(this.el, `com-chefe`, !!b);
    if (!b) return void (this.bossLag = null);
    let k = Math.max(0, b.hp / b.maxHp),
      a = b.ai,
      rotulos = oi.get(b.skin.startsWith(`chefe`) ? b.design : 0)?.labels ?? GOLPE_HORDA;
    this.bossLag = Math.max(k, (this.bossLag ?? 1) - 0.004);
    poeEst(this.bCheia, `width`, pct(k));
    poeEst(this.bLag, `width`, pct(this.bossLag));
    poeCls(this.bBox, `furia`, !!a.enraged);
    poeCls(this.bBox, `protegido`, b.asc?.monte > 0 || this.c.sim.rito?.escuro || this.c.sim.enemies.some((m) => m.active && m.totem));
    let marcas = a.marcas.join();
    this.marcas !== marcas && ((this.marcas = marcas), this.bMarcas.replaceChildren(...a.marcas.map((m) => Z(`i`, { style: `left:${m * 100}%` }))));
    poeTxt(this.bNome, b.bossName);
    poeTxt(this.bGolpe, this.c.sim.rito?.escuro ? `Acenda as três brasas` : a.state === `tele` ? (b.nomeGolpe ?? GOLPE_NOME[a.move] ?? rotulos[BOSS_MOVES[a.move].label]) : b.asc?.monte > 0 ? `Quebre os ossos: ${Math.ceil(b.asc.monte)} s` : a.state === `rec` ? `Vulnerável!` : ``);
    poeCls(this.bGolpe, `aberto`, a.state === `rec`);
  }
  // Faixa de aviso no terço de cima da tela.
  aviso(texto, cor, ms, tam) {
    let [a, ...b] = texto.split(`\n`);
    this.faixa.replaceChildren(Z(`strong`, {}, a), ...b.map((x) => Z(`span`, {}, x)));
    this.faixa.style.cssText = `color:${cor};--tam:${tam}px`;
    this.faixa.classList.remove(`viva`);
    void this.faixa.offsetWidth;
    this.faixa.classList.add(`viva`);
    clearTimeout(this.tAviso);
    this.tAviso = setTimeout(() => this.faixa.classList.remove(`viva`), ms);
  }
  // ---- Menus por cima da luta
  menu(cls, ...n) {
    (this.fechaMenu(), hideItemTip());
    this.el.append((this.janela = Z(`div`, { class: `menu-run ${cls}` }, ...n)));
  }
  fechaMenu() {
    (this.janela?.remove(), (this.janela = null));
  }
  menuNivel(opcoes) {
    let c = this.c,
      s = c.sim,
      livre = (fn) => () => c.time.now >= c.menuLivre && fn();
    // um instante de folga para o clique da luta não escolher sem querer
    c.menuLivre = c.time.now + 300;
    let auto = s.melhorEscolha();
    this.menu(
      `menu-nivel`,
      Z(`h2`, {}, `Nível ${s.runLevel - s.pendingLevelUps}`),
      Z(
        `div`,
        { class: `cartas` },
        ...opcoes.map((id, i) => {
          let ip = PODER_IDX[id],
            poder = ip !== void 0,
            d = poder ? PODERES[ip] : tm.find((x) => x.id === id),
            n = s.nivelDe(id),
            fim = poder && n === PODER_MAX - 1,
            alem = poder && n >= PODER_MAX;
          return Z(
            `button`,
            { class: `carta ${fim || alem ? `carta-final` : poder ? `carta-poder` : ``} ${id === auto ? `carta-auto` : ``}`, type: `button`, onclick: livre(() => c.director.chooseUpgrade(id)) },
            poder ? icoEl(`poder`, ip, 48) : icoEl(`glyph`, GLYPH[d.glyph], 48),
            Z(
              `span`,
              {},
              Z(`strong`, {}, fim || alem ? d.final : d.name),
              Z(`small`, {}, fim ? `Forma final` : n ? `Nível ${n} → ${n + 1}` : poder ? `Novo poder` : `Nova passiva`),
              Z(`em`, {}, alem ? `Mais dano, sem limite` : poder && n ? (fim ? `O poder ganha a forma final` : d.up) : (d.description ?? d.desc)),
            ),
            TOQUE ? `` : Z(`kbd`, {}, String(i + 1)),
          );
        }),
      ),
      Z(`div`, { class: `contagem` }, Z(`span`, {}, `A marcada é escolhida em `, (this.cSeg = Z(`b`, {}, String(TEMPO_ESCOLHA / 1000))), ` s`), Z(`i`, {}, (this.cBarra = Z(`i`)))),
      Z(
        `div`,
        { class: `row row-centro` },
        s.trocas > 0 && ia(`Trocar (${s.trocas})`, livre(() => s.trocaOpcoes()), `ghost`),
        ia(`Pular (+${numero(s.valePular())} moedas)`, livre(() => s.pulaEscolha()), `ghost`),
      ),
    );
  }
  contagem(resta) {
    if (!this.cSeg) return;
    poeTxt(this.cSeg, String(Math.max(0, Math.ceil(resta / 1000))));
    poeEst(this.cBarra, `width`, `${Math.max(0, Math.round((100 * resta) / TEMPO_ESCOLHA))}%`);
  }
  menuPausa() {
    let c = this.c,
      s = c.sim,
      item = (t, fn, k = `ghost`) => ia(t, fn, k);
    this.menu(
      `menu-pausa`,
      Z(
        `div`,
        { class: `caixa` },
        xis(() => (s.paused = !1)),
        Z(`h2`, {}, `Pausa`),
        item(`Continuar`, () => ((s.paused = !1), telaCheia()), `primary`),
        item(`Inventário`, () => ((s.paused = !1), c.abreMochila())),
        botaoConfig(c),
        !this.chefe && item(`Salvar e ir para a cidade`, () => c.irCidade()),
        podeInstalar() && ia(TOQUE ? `Instalar no celular` : `Instalar o jogo`, (e) => ((e?.currentTarget ?? e?.target)?.remove(), pedeInstalacao()), `ghost`),
        item(this.chefe ? `Desistir da luta` : `Encerrar expedição`, async () => {
          let ok = await ocMini(document.body, this.chefe ? `Desistir desta luta? O chefe volta com a vida cheia.` : `Encerrar a expedição na horda ${s.wave}? XP, moedas e itens ficam com você, mas a próxima começa do início.`, this.chefe ? `Desistir` : `Encerrar`);
          ok && !c.finished && ((s.paused = !1), s.end(`returned`), c.finish());
        }, `danger`),
        !this.chefe && Z(`p`, {}, `A expedição fica guardada neste ponto.`),
        Z(`p`, {}, TOQUE ? `Arraste o direcional para andar. O herói ataca sozinho.` : `WASD move · Espaço esquiva · ${[`Q`, `Q`, `Q e X`, `Q, X e C`][s.encaixes.length]} habilidades · F relíquia · V velocidade · E pega${s.ceifaAlmas ? ` · R absorve fantasmas` : ``} · H inventário`),
      ),
    );
  }
  menuMorte() {
    let n = this.c.sim,
      b = this.c.sceneData.boss;
    this.menu(
      `menu-morte`,
      Z(
        `div`,
        { class: `caixa` },
        Z(`i`, { class: `caveira` }),
        Z(`h2`, {}, `Você caiu`),
        ...(b
          ? [Z(`p`, {}, `${b.name} venceu desta vez.`), Z(`p`, {}, `Observe os avisos no chão e ataque quando ele cansar.`)]
          : [Z(`p`, {}, `Horda ${n.wave} · Nível ${n.runLevel} · ${numero(n.runKills)} abates`), Z(`p`, {}, `${numero(n.totalXp)} XP · ${numero(n.runCoins)} moedas`)]),
        ia(`Voltar à cidade`, () => this.c.finish(), `primary`),
      ),
    );
  }
  destroy() {
    (clearTimeout(this.tAviso), hideItemTip(), this.el.remove());
  }
}
var dh = class extends l.default.Scene {
    sceneData;
    director;
    sim;
    worldLayer;
    gfx;
    hud;
    textPool = [];
    textViews = new Map();
    keys;
    dashQueued = !1;
    touchQueue = {};
    camX = 0;
    camY = 0;
    overlayKey = null;
    finished = !1;
    playerSprite = null;
    constructor(key = `expedition`) {
      super({ key });
    }
    // Ganchos das aventuras: o que desenhar além da luta e qual HUD usar.
    desenhaExtra() {}
    criaHud() {
      return new RunHud(this);
    }
    init(e) {
      ((this.sceneData = e),
        (this.finished = !1),
        (this.overlayKey = null),
        (this.dashQueued = !1),
        (this.textViews = new Map()),
        (this.textPool = []),
        (this.ferida = 0),
        (this.menuLivre = 0),
        (this.invOpen = !1),
        (this.ouvido = criaOuvido()),
        (this.passos = criaPassos()));
    }
    create() {
      ((this.director = new eh(this.sceneData.bus)),
        (this.corpseOff = this.sceneData.bus.on(`combat:enemy-killed`, (d) => this.spawnCorpse(d))),
        (this.onLevelKey = (ev) => {
          let i = [`1`, `2`, `3`, `4`, `5`].indexOf(ev.key),
            opts = this.sim?.levelChoice;
          if (i < 0 || !opts || this.time.now < this.menuLivre) return;
          i === 3 ? this.sim.trocaOpcoes() : i === 4 ? this.sim.pulaEscolha() : opts[i] && this.director.chooseUpgrade(opts[i]);
        }),
        this.input.keyboard?.on(`keydown`, this.onLevelKey),
        this.events.once(`shutdown`, () => this.input.keyboard?.off(`keydown`, this.onLevelKey)),
        this.events.once(`shutdown`, () => this.corpseOff?.()),
        this.events.once(`shutdown`, () => (ACTIVE_SIM = null)),
        (this.sim = this.director.start({
          classId: this.sceneData.classId,
          maxHp: this.sceneData.maxHp,
          seed: this.sceneData.seed,
          sim: this.sceneData.sim,
          salvo: this.sceneData.salvo,
          startWave: this.sceneData.startWave,
          bonuses: this.sceneData.bonuses,
          souls: this.sceneData.souls,
          relicId: this.sceneData.relicId,
          dons: this.sceneData.dons,
          achados: this.sceneData.achados,
          habs: this.sceneData.habs,
          niveis: this.sceneData.niveis,
          boss: this.sceneData.boss,
          cria: this.sceneData.cria,
          ciclo: this.sceneData.ciclo,
        })),
        (this.worldLayer = this.add.container(0, 0)),
        corDeFundo(this, 0x0d0f1a));
      if (this.sceneData.boss?.rito === `sombra`) this.sim.corpoDaSombra = sombraDoHeroi(this, heroiDe(this.sceneData.classId));
      let e = this.add.graphics();
      (this.worldLayer.add(e),
        e.setDepth(-1e6),
        this.drawGround(),
        // sombras, avisos e golpes são desenhados com metade da resolução e ampliados: ficam no pixel dos sprites
        (this.gfx = this.make.graphics({}, !1).setScale(1 / PIXEL)),
        (this.gfxTela = null),
        this.events.once(`shutdown`, () => this.gfx.destroy()));
      // círculo pequeno não precisa de dezenas de lados na camada de metade da resolução
      let vetor = this.gfx;
      for (let n of [`fillEllipse`, `strokeEllipse`]) {
        let f = vetor[n];
        vetor[n] = (x, y, w, h, lados = 32) => f.call(vetor, x, y, w, h, Math.min(lados, Math.max(12, Math.ceil((w + h) / 10))));
      }
      ((this.playerSprite = poeHeroi(this, this.sceneData.classId).setVisible(!1)),
        this.worldLayer.add(this.playerSprite));
      this.enemyImgs = [];
      this.shotImgs = [];
      this.piraImgs = [];
      this.poderImgs = [];
      this.npx = 0;
      this.bonusImgs = [];
      this.fxImgs = [];
      this.nfx = 0;
      this.formas = atlasFormas(this);
      this.formaImgs = [];
      this.nforma = 0;
      // um quadrado cheio, para as barras de vida
      this.cheio = `cheio`;
      if (!this.formas.q.has(this.cheio)) {
        let a = this.formas;
        ((a.c.fillStyle = `#fff`), a.c.fillRect(a.x, a.y, 4, 4), a.tex.add(this.cheio, 0, a.x, a.y, 4, 4), a.q.add(this.cheio), (a.sujo = !0));
        ((a.x += 5), (a.alt = Math.max(a.alt, 4)));
      }
      this.allyImgs = [];
      this.allyGlowImgs = [];
      this.soulGroundImgs = [];
      this.soulAllyImgs = [];
      this.soulMinionImgs = [];
      this.corpseImgs = [];
      this.lootImgs = [];
      for (let i = 0; i < sp.maxEnemies; i++) {
        let im = this.add.sprite(0, 0, monTex(`orc`), 0).setVisible(!1).setOrigin(0.5, 0.5);
        (this.worldLayer.add(im), this.enemyImgs.push(im));
      }
      for (let i = 0; i < 200; i++) {
        let im = this.add
          .sprite(0, 0, monTex(`orc`), 0)
          .setVisible(!1)
          .setOrigin(0.5, 0.8)
          .setTint(0x9fd8ff)
          .setAlpha(0.5);
        (this.worldLayer.add(im), this.allyImgs.push(im));
      }
      let cap = this.add.rectangle(0, -51, 20, 18, 0xa81c28).setStrokeStyle(2, 0x07050b);
      this.pickKeyTxt = this.add.text(0, -51, TOQUE ? `!` : `E`, { ...ah, fontSize: `13px`, fontStyle: `bold`, color: `#ffe9d0`, strokeThickness: 0 }).setOrigin(0.5);
      this.pickLabel = this.add.text(16, -51, ``, { ...ah, fontSize: `13px`, color: `#f2e6ff` }).setOrigin(0, 0.5);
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
      this.dashGfx = this.add.graphics().setDepth(1e5);
      this.worldLayer.add(this.dashGfx);
      this.hud = this.criaHud();
      // sair da aba ou bloquear o celular pausa a luta
      // e guarda o ponto exato: no celular, o sistema pode fechar o jogo sem avisar
      let some = () => {
        if (!document.hidden || this.finished || this.sim.ended) return;
        this.sim.levelChoice || (this.sim.paused = !0);
        this.salvaJa();
      };
      document.addEventListener(`visibilitychange`, some);
      this.events.once(`shutdown`, () => (document.removeEventListener(`visibilitychange`, some), this.hud.destroy()));
      let n = ch(this.sim.player.x, this.sim.player.y);
      ((this.camX = n.sx), (this.camY = n.sy), this.applyZoom());
      let r = this.input.keyboard;
      (r &&
        ((this.keys = r.addKeys({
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
          habX: `X`,
          habC: `C`,
          pick: `E`,
          relic: `F`,
          vel: `V`,
        })),
        this.keys.vel.on(`down`, () => this.hud.trocaVelocidade?.()),
        this.filaTeclas({ dash: `dash`, dashShift: `dash`, ability: `ability`, habX: `habX`, habC: `habC`, relic: `relic`, pick: `pick` })),
        this.input.on(`pointerdown`, this.onPointerDown, this),
        this.scale.on(`resize`, this.onResize, this),
        this.events.once(l.default.Scenes.Events.SHUTDOWN, this.cleanup, this));
    }
    // O toque na tecla entra na mesma fila dos botões da tela, na hora em que acontece. Perguntar só uma vez por quadro
    // (`JustDown`) perdia o toque rápido quando o jogo estava lento.
    filaTeclas(mapa, teclas = this.keys) {
      for (let [k, acao] of Object.entries(mapa)) teclas[k].on(`down`, () => (acao === `dash` ? (this.dashQueued = !0) : (this.touchQueue[acao] = !0)));
    }
    update(e, t) {
      if (this.finished) return;
      let n = this.sim;
      this.keys &&
        tocou(this.keys.pause) &&
        this.time.now > (this.semPausa ?? 0) && // o Esc que fecha a mochila não pausa junto
        !n.ended &&
        !this.invOpen &&
        n.levelChoice === null &&
        (n.paused = !n.paused);
      this.keys &&
        tocou(this.keys.inv) &&
        !this.invOpen &&
        !n.paused &&
        !n.ended &&
        n.levelChoice === null &&
        (this.abreMochila());
      let r = this.readInput();
      // acelerado: o mesmo quadro roda a simulação mais vezes; os toques de botão valem só na primeira
      for (let k = 0, vezes = this.hud.bVel ? VELOCIDADE : 1; k < vezes; k++) {
        for (let ev of this.director.update(t / 1e3, k ? { ...r, dash: !1, ability: !1, habX: !1, habC: !1, relic: !1, pick: !1 } : r)) this.onSimEvent(ev);
        if (this.finished || n.ended || n.paused || n.levelChoice) break;
      }
      // sair pelo portal da aventura desliga a cena aqui no meio: a câmera já não existe
      if (this.finished) return;
      this.ouvido.olha(n);
      this.ouvePassos(n);
      (n.ended && n.endReason !== `death`
          ? this.finish()
          : (this.syncOverlay(), this.contaEscolha(t), this.updateCamera(), this.drawWorld(), this.desenhaEsquiva(), this.trocouReliquia(), this.hud.update()));
    }
    // Sem escolha em 5 segundos, o jogo pega a carta marcada e segue. Fora da tela ou na mochila o relógio para.
    contaEscolha(ms) {
      let n = this.sim;
      if (!n.levelChoice || this.invOpen || document.hidden) return;
      this.hud.contagem((this.restaEscolha -= Math.min(ms, 100)));
      this.restaEscolha <= 0 && this.director.chooseUpgrade(n.melhorEscolha());
    }
    // relíquia trocada na mochila: refaz o HUD para o botão dela aparecer, sumir ou mudar de ícone
    trocouReliquia() {
      this.hud.relicId !== this.sim.relicId && (this.hud.destroy(), (this.hud = this.criaHud()));
    }
    abreMochila() {
      let n = this.sim;
      if (this.invOpen || n.ended || n.levelChoice) return;
      ((this.invOpen = !0), (n.paused = !0));
      this.sceneData.bus.emit(`ui:inventory-request`, { onClose: () => ((this.invOpen = !1), (n.paused = !1), this.keys.pause.reset(), (this.semPausa = this.time.now + 250)) });
    }
    // "Salvar agora" das configurações. Na luta de um portão não há o que guardar além do perfil.
    salvaJa() {
      let n = this.sim;
      if (this.sceneData.boss) return !1;
      this.sceneData.bus.emit(`run:checkpoint`, { wave: n.wave, snapshot: this.director.result(), retrato: n.retrato() });
      return !0;
    }
    // Volta à cidade com a expedição parada no ponto exato.
    irCidade() {
      let n = this.sim;
      if (this.finished || n.ended || this.invOpen || this.sceneData.boss) return;
      ((this.finished = !0), (n.paused = !0));
      this.sceneData.onPausa(n);
    }
    treme(ms, k) {
      SEM_TREMOR || this.cameras.main.shake(ms, k);
    }
    onSimEvent(ev) {
      this.ouvido.evento(ev);
      let cor = { 1: `#f2c46b`, 2: `#ff9a3d`, 3: `#ff5c5c` };
      switch (ev.type) {
        case `shake`:
          this.treme(180, ev.power);
          break;
        case `boss-spawn`:
          (ev.asc ? this.banner(`${ev.asc.nome}\n${ev.asc.txt}`, `#ffe9a0`, 5200, 26) : this.banner(ev.name, `#ff9a9a`, 2600), this.treme(500, 0.006));
          break;
        case `rito`:
          this.banner(`${ev.nome}\n${ev.txt}`, `#ffe9a0`, 4200, 24);
          break;
        case `boss-phase`:
          this.banner(`Fase ${ev.phase}`, cor[Math.min(3, ev.phase)], 1400);
          break;
        case `ferido`:
          this.ferida = Math.min(1, this.ferida + 0.35 + ev.k * 2);
          ev.k > 0.12 && this.treme(120, 0.004);
          break;
        case `bonus`: {
          let b = BONUS.find((x) => x.id === ev.id);
          this.banner(`${b.name}\n${b.text}`, uh(mixHex(b.cor, 0xffffff, 0.35)), 1300, 20);
          break;
        }
        case `boss-enrage`:
          this.banner(`O chefe está furioso!`, `#ff5c5c`, 1800);
          break;
        case `boss-down`:
          this.banner(`Vitória!\n${ev.name}`, `#7fd18a`, 2200);
          break;
        case `notice`:
          this.banner(ev.text, `#f6d27a`, 2000);
          break;
        case `wave-start`:
          if (this.sceneData.boss) break;
          let tema = temaDaHorda(ev.wave),
            novo = tema !== this.tema || ev.volta;
          this.trocaArena(tema);
          // a cada 10 hordas o degrau de dificuldade é anunciado
          let sobe = ev.wave > 1 && (ev.wave - 1) % 10 === 0;
          this.banner(sobe ? `Horda ${ev.wave}\nPerigo ${perigoDa(ev.wave)}: monstros mais fortes` : novo ? `Horda ${ev.wave}\n${ARENA_NOMES[tema]}` : `Horda ${ev.wave}`, sobe ? `#ff9a7a` : `#f0dfb8`, sobe ? 2600 : novo ? 2000 : 900, sobe || novo ? 28 : 22);
      }
    }
    banner(text, color, ms, tam = 28) {
      this.hud.aviso(text, color, ms, tam);
    }
    readInput() {
      let e = this.keys,
        t = 0,
        n = 0;
      e &&
        ((t = (e.right.isDown || e.arrowRight.isDown ? 1 : 0) - (e.left.isDown || e.arrowLeft.isDown ? 1 : 0)),
        (n = (e.down.isDown || e.arrowDown.isDown ? 1 : 0) - (e.up.isDown || e.arrowUp.isDown ? 1 : 0)));
      let c = this.hud.controles;
      c && ((t += c.x), (n += c.y));
      let r = this.dashQueued,
        q = this.touchQueue;
      this.touchQueue = {};
      return (
        (this.dashQueued = !1),
        {
          moveX: Math.max(-1, Math.min(1, t)),
          moveY: Math.max(-1, Math.min(1, n)),
          dash: r,
          ability: !!q.ability,
          relic: !!q.relic,
          consume: !!q.consume || !!c?.seguro.consume || (!!e && !!e.consume && (e.consume.isDown || tocou(e.consume))),
          habX: !!q.habX && !this.sim?.aventura, // nas aventuras o X é a terceira habilidade e o C, o frasco
          habC: !!q.habC && !this.sim?.aventura,
          pick: !!q.pick,
        }
      );
    }
    // Clique do mouse na arena é esquiva. No toque, quem manda são os botões da tela.
    onPointerDown = () => {
      this.finished || TOQUE || (this.dashQueued = !0);
    };
    syncOverlay() {
      let e = this.sim,
        t = null;
      (e.ended
        ? (t = e.endReason === `death` ? `death` : null)
        : e.levelChoice
          ? (t = `level:${e.runLevel}:${e.pendingLevelUps}:${e.trocas}:${e.levelChoice.join(`|`)}`)
          : e.paused && !this.invOpen && (t = `pause`),
        t !== this.overlayKey &&
          ((this.restaEscolha = TEMPO_ESCOLHA),
          this.clearOverlay(),
          (this.overlayKey = t),
          t !== null &&
            (t === `death`
              ? this.hud.menuMorte()
              : t === `pause`
                ? this.hud.menuPausa()
                : e.levelChoice && this.hud.menuNivel(e.levelChoice))));
    }
    clearOverlay() {
      (this.hud.fechaMenu(), (this.overlayKey = null));
    }
    makeSprite(key, isImage = !1) {
      let o = isImage ? this.add.image(0, 0, key) : this.add.sprite(0, 0, key, 0);
      this.worldLayer.add(o);
      return o;
    }
    // Chão que o herói pisa agora (nada = no ar). As aventuras têm o próprio.
    piso(p) {
      let boss = this.sceneData.boss;
      return pisoDaArena(p.x, p.y, boss ? boss.portal : temaDaHorda(this.sim.wave), !!boss);
    }
    ouvePassos(s) {
      let p = s.player;
      s.paused || s.ended || this.passos.anda(p.x, p.y, this.piso(p), { montado: s.montado, galope: s.galope > 0.5 || !!s.hc?.rastro, calado: p.dashTimer > 0 });
    }
    drawGround() {
      ARENA_MASK = arenaMask(!!this.sceneData.boss);
      this.sceneData.boss || this.worldLayer.add(this.add.image(SANTA.x, SANTA.y * th + 18, `santaPreta`).setOrigin(0.5, 1).setScale(PIXEL).setDepth(SANTA.y * th + 16));
      this.chao = null;
      this.enfeites = [];
      // chão de partidas anteriores não fica ocupando memória
      for (let k of this.textures.getTextureKeys()) k.startsWith(`chao-`) && this.textures.remove(k);
      this.trocaArena(this.sceneData.boss ? this.sceneData.boss.portal : temaDaHorda(this.sim.wave));
    }
    // Põe o cenário do tema; se já havia outro, o novo aparece por cima aos poucos.
    trocaArena(tema) {
      if (this.tema === tema && this.chao) return;
      let velho = this.chao,
        saem = this.enfeites,
        chefe = !!this.sceneData.boss;
      this.tema = tema;
      this.chao = this.add
        .image(0, 0, arenaTextura(this, tema, chefe))
        .setScale(PIXEL)
        .setDepth(velho ? velho.depth + 1 : -1e6);
      this.worldLayer.add(this.chao);
      let poe = (x, sy, i) => {
        let im = this.add.sprite(x, sy, `adornos`, tema * 3 + (i % 3)).setOrigin(0.5, 50 / 52).setScale(PIXEL).setDepth(sy);
        this.worldLayer.add(im);
        return im;
      };
      this.enfeites = ARENA_ENFEITES.map(([x, y], i) => {
        let q = arenaCentro(x, y);
        return poe(q.x, q.sy + 24, i);
      });
      if (chefe)
        for (let i = 0; i < 10; i++) {
          let a = ((i + 0.5) / 10) * Math.PI * 2,
            r = PORTAL_ARENA_R + 75;
          this.enfeites.push(poe(Math.cos(a) * r, Math.sin(a) * r * th + 20, i));
        }
      if (!velho) return;
      let sai = velho.texture.key;
      this.chao.setAlpha(0);
      for (let im of this.enfeites) im.setAlpha(0);
      this.tweens.add({ targets: [this.chao, ...this.enfeites], alpha: 1, duration: 900 });
      this.tweens.add({ targets: saem, alpha: 0, duration: 700 });
      this.time.delayedCall(950, () => {
        velho.destroy();
        for (let im of saem) im.destroy();
        this.textures.remove(sai);
      });
    }
    updateCamera() {
      let e = ch(this.sim.player.x, this.sim.player.y);
      ((this.camX += (e.sx - this.camX) * 0.15),
        (this.camY += (e.sy - this.camY) * 0.15),
        this.cameras.main.centerOn(this.camX, this.camY));
    }
    applyZoom() {
      // no celular a câmera chega mais perto, senão os monstros ficam minúsculos
      let W = this.scale.width,
        H = this.scale.height,
        campo = this.sceneData.boss ? 1150 : 900, // o chefe é grande: precisa de mais espaço
        e = TOQUE ? Math.max(W, H) / campo : Math.min(W / nh, H / rh);
      this.cameras.main.setZoom(e);
    }
    // Anel da esquiva no chão enquanto ela recarrega.
    desenhaEsquiva() {
      let e = this.sim,
        q = ch(e.player.x, e.player.y),
        d = this.dashGfx.setDepth(q.sy - 1).clear(),
        k = e.player.dashCooldown / (op.dashCooldown * e.mods.dashCooldownMult);
      k > 0 && d.lineStyle(3, 0xffb27a, 0.55).beginPath().arc(q.sx, q.sy, 24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - Math.min(1, k)), !1).strokePath();
    }
    onResize = () => {
      this.applyZoom();
    };
    // Passa o desenho do quadro para a camada ampliada, alinhada à câmera.
    pintaGfx() {
      // sem nada vetorial no quadro, a camada some: não é limpa, repintada nem misturada na tela
      if (!this.gfx.commandBuffer.length) return void this.gfxTela?.setVisible(!1);
      this.gfxTela?.setVisible(!0);
      let z = this.cameras.main.zoom,
        w = Math.ceil(this.scale.width / z / PIXEL) + 24,
        h = Math.ceil(this.scale.height / z / PIXEL) + 24,
        x = Math.floor(this.camX / PIXEL - w / 2),
        y = Math.floor(this.camY / PIXEL - h / 2),
        r = this.gfxTela;
      if (!r || r.width !== w || r.height !== h) {
        // a janela mudou de tamanho: recria (o resize da RenderTexture não aumenta a área desenhada)
        r && r.destroy();
        r = this.gfxTela = this.add.renderTexture(0, 0, w, h).setOrigin(0, 0).setScale(PIXEL).setDepth(-5e5);
        r.texture.setFilter(l.default.Textures.FilterMode.NEAREST);
        this.worldLayer.add(r);
      }
      r.setPosition(x * PIXEL, y * PIXEL);
      r.clear();
      r.draw(this.gfx, -x, -y);
      // só o retângulo desenhado é misturado na tela
      let b = caixaGfx(this.gfx.commandBuffer);
      b ? r.setCrop(Math.floor(b[0] / PIXEL) - x - 1, Math.floor(b[1] / PIXEL) - y - 1, Math.ceil((b[2] - b[0]) / PIXEL) + 3, Math.ceil((b[3] - b[1]) / PIXEL) + 3) : r.setCrop();
    }
    // Carimbo do quadro atual, na mesma camada e ordem em que a forma era desenhada.
    carimbo(k, x, y, cor, alpha) {
      let im = this.formaImgs[this.nforma] || (this.formaImgs[this.nforma] = this.makeSprite(`formas`, !0));
      im.setVisible(!0).setFrame(k).setPosition(x, y).setRotation(0).setTint(cor).setAlpha(alpha).setDepth(-499999 + this.nforma++ * 0.001);
      return im;
    }
    // Elipse cheia (`esp` = 0) ou aro, nas medidas do mundo.
    disco(x, y, w, h, cor, alpha, esp = 0) {
      let fw = Math.max(2, Math.round(w / PIXEL)),
        fh = Math.max(2, Math.round(h / PIXEL)),
        k = forma(this.formas, fw, fh, Math.round(esp / PIXEL));
      if (k) return void this.carimbo(k, x, y, cor, alpha).setOrigin(0.5).setDisplaySize(fw * PIXEL, fh * PIXEL);
      esp ? this.gfx.lineStyle(esp, cor, alpha).strokeEllipse(x, y, w, h) : this.gfx.fillStyle(cor, alpha).fillEllipse(x, y, w, h);
    }
    // Linha quebrada na altura `prof`, à frente do que estiver atrás dela (o `gfx` fica sempre no chão).
    risca(pts, esp, cor, alpha, prof) {
      for (let i = 1; i < pts.length; i++) {
        let a = pts[i - 1],
          b = pts[i],
          d = Math.hypot(b.x - a.x, b.y - a.y);
        this.carimbo(this.cheio, (a.x + b.x) / 2, (a.y + b.y) / 2, cor, alpha)
          .setOrigin(0.5)
          .setDisplaySize(d + esp * 0.6, esp)
          .setRotation(Math.atan2(b.y - a.y, b.x - a.x))
          .setDepth(prof);
      }
    }
    barra(x, y, w, h, cor, alpha) {
      this.carimbo(this.cheio, x, y, cor, alpha).setOrigin(0).setDisplaySize(w, h);
    }
    // Pira de um rito: a estátua do braseiro, na cor dela quando acesa.
    pira(i, q, viva, cor) {
      let im = ((this.piraImgs ??= [])[i] ??= this.makeSprite(`braseiro`));
      im.setVisible(!0).setFrame(viva ? Math.floor(this.time.now / 130 + i) & 3 : 0).setOrigin(0.5, 46 / 48).setPosition(q.sx, q.sy + 6).setScale(PIXEL).setTint(viva ? cor : 0x575268).setDepth(q.sy);
    }
    // Sprite de efeito do quadro atual (reaproveitado).
    fx(quadro, x, y, depth, esc = PIXEL, cor = 0xffffff, alpha = 1) {
      if (this.nfx >= 140) return;
      let im = this.fxImgs[this.nfx] || (this.fxImgs[this.nfx] = this.makeSprite(`efeitos`));
      this.nfx++;
      im.setVisible(!0).setFrame(quadro).setPosition(x, y).setScale(esc).setTint(cor).setAlpha(alpha).setDepth(depth);
    }
    // Sprite de poder do quadro atual: `nome` é uma série de PODER_FR e `i` o quadro dentro dela.
    // Cavaleiro de luz da Carga da Ordem: a folha do próprio Cavaleiro Real, tingida.
    cavaleiro(e, i) {
      let t = ch(e.x, e.y),
        im = this.poderImgs[this.npx] || (this.poderImgs[this.npx] = this.makeSprite(`poderes`)),
        tex = `hero-${heroiDe(`royal`)}`,
        a = Math.min(1, e.life * 3);
      this.npx++;
      this.sombra(t, 58, 0);
      im.texture.key !== tex && im.setTexture(tex);
      im.setVisible(!0).setFrame(2 + ((Math.floor(this.time.now / 60) + i) % 8)).setFlipX(e.vx < 0).setPosition(t.sx, t.sy).setScale(t.s * HERO.scale).setAlpha(0.8 * a).setTint(0xffe9a8).setDepth(t.sy);
    }
    px(nome, i, x, y, depth, esc = PIXEL, alpha = 1, cor = 0xffffff) {
      if (this.npx >= 360) return;
      let im = this.poderImgs[this.npx] || (this.poderImgs[this.npx] = this.makeSprite(`poderes`)),
        ap = PODER_ALIAS[nome],
        [b, n] = PODER_FR[ap?.[0] ?? nome] ?? [0, 11];
      ap && (cor = ap[1]);
      this.npx++;
      if (nome === `morcego`) (im.setTexture(folhaTex(MON_ANIMS.bat.anims.walk.file)), (esc *= 0.6));
      else im.texture.key !== `poderes` && im.setTexture(`poderes`);
      im.setFlipX(!1);
      im.setVisible(!0).setFrame(b + (((i % n) + n) % n)).setPosition(x, y).setScale(esc).setAlpha(alpha).setTint(cor).setDepth(depth);
    }
    // Quadro da direção (0 = norte, sentido horário) para as séries de 8.
    dir8(vx, vy) {
      return Math.round((Math.atan2(vy * th, vx) + Math.PI / 2) / (Math.PI / 4)) & 7;
    }
    // Espalha sprites pela área de um círculo no chão, sempre nos mesmos pontos.
    espalha(nome, z, k, alpha, cor, alto = 6) {
      let q = ch(z.x, z.y),
        f = Math.floor(this.time.now / 140);
      for (let i = 0; i < k; i++) {
        let a = i * 2.4 + z.x,
          r = z.r * 0.86 * Math.sqrt((i + 0.4) / k),
          y = q.sy + Math.sin(a) * r * th;
        this.px(nome, f + i, q.sx + Math.cos(a) * r, y - alto, CHAO, PIXEL, alpha, cor);
      }
    }
    // Marcas das habilidades de classe que duram.
    drawHabs(e, p, now, f) {
      let h = e.hc,
        pulsa = 0.55 + 0.25 * Math.sin(now / 110),
        aro = (r, cor, a = pulsa) => (this.disco(p.sx, p.sy, r * 2, r * 2 * th, cor, 0.1), this.disco(p.sx, p.sy, r * 2, r * 2 * th, cor, a, 3)),
        gira = (nome, n, r, alto, v, esc = PIXEL, cor) => {
          for (let i = 0; i < n; i++) {
            let a = now / v + (i / n) * Math.PI * 2,
              y = p.sy + Math.sin(a) * r * th;
            this.px(nome, nome === `lamina` ? this.dir8(Math.cos(a), Math.sin(a)) : f + i, p.sx + Math.cos(a) * r, y - alto, y, esc, 0.9, cor);
          }
        };
      if (h.muralha) (aro(44, 0xf2c46d), gira(`espectro`, 8, 40, 24, 900, PIXEL, 0xffd98a));
      if (h.ceifa) (aro(280 * e.mods.area, 0x5fe8dc, 0.4), gira(`lamina`, 2, 60, 26, 260, PIXEL, 0x5fe8dc));
      if (h.morte) (aro(46, 0xb36cff), gira(`fenda`, 6, 36, 20, 500));
      if (h.casca) (aro(150 * e.mods.area, 0x8fce5a, 0.35), gira(`raiz`, 7, 34, 10, 2400));
      if (h.legiao) aro(58, 0x5fe8dc, 0.6);
      if (h.nevasca) (aro(230 * e.mods.area, 0x9fdcff, 0.4), gira(`cristal`, 8, 52, 30, 520, PIXEL * 0.6, 0xbfe9ff));
      if (h.tempestade) {
        aro(48, 0xa7d8ff);
        // três raios curtos em volta do herói, que mudam de forma o tempo todo
        for (let i = 0; i < 3; i++) {
          let a = now / 210 + i * 2.09,
            r = 26 + 10 * Math.sin(now / 47 + i);
          this.risca([{ x: p.sx + Math.cos(a) * 12, y: p.sy - 62 }, { x: p.sx + Math.cos(a) * r, y: p.sy - 38 + 6 * Math.sin(now / 31 + i) }, { x: p.sx + Math.cos(a) * r * 0.7, y: p.sy - 18 }, { x: p.sx + Math.cos(a) * (r + 12), y: p.sy + Math.sin(a) * 14 }], 3, 0xd8f0ff, 0.9, p.sy + 2);
        }
      }
      if (h.selva) (aro(52, 0x8fce5a), gira(`raiz`, 6, 44, 10, 700));
      if (h.aguia) (aro(44, 0xffd35a), gira(`estrela`, 3, 34, 52, 420, PIXEL * 0.6, 0xffe08a));
      if (h.cacadoras) aro(40, 0xa8e070, 0.6);
      if (h.aparar) (aro(48, 0xdfe8ff), this.disco(p.sx, p.sy - GOLPE_ALT, 62, 62, 0xdfe8ff, pulsa, 3));
      if (h.danca) aro(165 * e.mods.area, 0xff9aa8, 0.35);
      if (h.chuva) {
        let q = ch(h.chuva.x, h.chuva.y),
          w = 380 * e.mods.area;
        (this.disco(q.sx, q.sy, w, w * th, 0xd8f0b0, 0.1), this.disco(q.sx, q.sy, w, w * th, 0xd8f0b0, 0.5, 3));
      }
      if (h.irmas)
        for (let i = 0; i < 4; i++) {
          let o = pontaIrma(e, i),
            q = ch(o.x, o.y),
            a = h.irmas.a + i * 1.5708 + 1.5708;
          this.disco(q.sx, q.sy, 26, 10, 0x0a0612, 0.35);
          this.px(`lamina`, this.dir8(Math.cos(a), Math.sin(a)), q.sx, q.sy - GOLPE_ALT, q.sy, PIXEL, 1, 0xffd0d8);
        }
      if (h.cortes)
        for (let m of h.cortes.l) {
          if (!m.active) continue;
          // os riscos aparecem antes do dano
          let q = ch(m.x, m.y),
            w = m.radius + 26,
            a = (m.idx ?? m.x) * 1.7 + (h.cortes.t < 0.3 ? 1.3 : 0);
          this.risca([{ x: q.sx - Math.cos(a) * w, y: q.sy - m.radius - Math.sin(a) * w }, { x: q.sx + Math.cos(a) * w, y: q.sy - m.radius + Math.sin(a) * w }], 4, 0xffe0e0, 0.95, q.sy + 3);
        }
      let du = h.duelo?.m;
      if (du?.active) {
        let q = ch(du.x, du.y),
          w = du.radius * 2 + 34 + 5 * Math.sin(now / 120);
        (this.disco(q.sx, q.sy, w, w * th, 0xffd35a, 0.16), this.disco(q.sx, q.sy, w, w * th, 0xffd35a, 0.95, 4));
      }
      if (h.praga)
        for (let m of h.praga.l) {
          if (!m.active) continue;
          let q = ch(m.x, m.y);
          this.disco(q.sx, q.sy, m.radius * 2 + 22, (m.radius * 2 + 22) * th, 0x8fdc4a, 0.55, 3);
          this.px(`veneno`, f + (m.idx ?? 0), q.sx, q.sy - m.radius * 2 - 16, q.sy + 2, PIXEL * 0.6, 0.85);
        }
      let m = h.presa?.m;
      if (m?.active) {
        let q = ch(m.x, m.y),
          w = m.radius * 2 + 34 + 6 * Math.sin(now / 90);
        (this.disco(q.sx, q.sy, w, w * th, 0xff3b3b, 0.18), this.disco(q.sx, q.sy, w, w * th, 0xff4a4a, 0.95, 4));
        this.disco(q.sx, q.sy, 420, 420 * th, 0xff4a4a, 0.25, 2);
      }
      for (let a of e.armas) {
        let q = ch(a.x, a.y);
        this.disco(q.sx, q.sy, 44, 44 * th, 0x0a0612, 0.55);
        this.disco(q.sx, q.sy, 44, 44 * th, 0xd8dce6, a.arma > 0 ? 0.3 : 0.8, 3);
        for (let i = 0; i < 8; i++) {
          let g = (i / 8) * Math.PI * 2;
          this.px(`cristal`, this.dir8(-Math.cos(g), -Math.sin(g)), q.sx + Math.cos(g) * 19, q.sy + Math.sin(g) * 19 * th - 3, CHAO + 1, PIXEL * 0.45, 0.95, 0xd8dce6);
        }
      }
    }
    drawPoderes(g) {
      let e = this.sim,
        p = ch(e.player.x, e.player.y),
        now = this.time.now,
        f = Math.floor(now / 110);
      for (let z of e.zonas) {
        let q = ch(z.x, z.y),
          al = Math.min(1, z.t / 0.5, (z.tMax - z.t) / 0.25 + 0.2),
          d = z.r * 2,
          k = Math.max(5, Math.round((z.r * z.r) / 620));
        if (z.tipo === `profano`) {
          g.fillStyle(mixHex(z.cor, 0x200010, 0.45), 0.45 * al).fillEllipse(q.sx, q.sy, d, d * th, 40);
          g.lineStyle(3, z.cor, 0.7 * al).strokeEllipse(q.sx, q.sy, d, d * th, 40);
          this.espalha(`acido`, z, Math.min(9, k), 0.55 * al, mixHex(z.cor, 0xffffff, 0.3), 4);
        } else if (z.tipo === `fogo` || z.tipo === `bento`) this.espalha(z.tipo === `bento` ? `bento` : `brasa`, z, Math.min(9, k), 0.9 * al);
        else if (z.tipo === `veneno`) {
          g.fillStyle(0x3f7a2a, 0.3 * al).fillEllipse(q.sx, q.sy, d, d * th, 40);
          this.espalha(`veneno`, z, Math.min(16, k), 0.7 * al);
        } else if (z.tipo === `santuario`) {
          g.fillStyle(0xf6dc8a, (0.16 + 0.05 * Math.sin(now / 260)) * al).fillEllipse(q.sx, q.sy, d, d * th, 48);
          g.lineStyle(3, 0xffe9a8, 0.8 * al).strokeEllipse(q.sx, q.sy, d, d * th, 48);
          for (let i = 0; i < 8; i++) {
            let a = (i / 8) * Math.PI * 2 + now / 2600;
            this.px(`santo`, 0, q.sx + Math.cos(a) * z.r, q.sy + Math.sin(a) * z.r * th - 8, q.sy + Math.sin(a) * z.r * th, PIXEL * 0.5, 0.9 * al);
          }
        } else if (z.tipo === `bandeira`) {
          this.disco(q.sx, q.sy, d, d * th, 0xb02a34, 0.1 * al);
          this.disco(q.sx, q.sy, d, d * th, 0xffb45a, (0.5 + 0.15 * Math.sin(now / 240)) * al, 3);
          this.disco(q.sx, q.sy, 34, 12, 0x0a0612, 0.45 * al);
          // mastro, ponteira e o pano em cinco tiras que ondulam
          this.risca([{ x: q.sx, y: q.sy }, { x: q.sx, y: q.sy - 112 }], 8, 0x1c1210, al, q.sy + 0.1);
          this.risca([{ x: q.sx, y: q.sy }, { x: q.sx, y: q.sy - 112 }], 4, 0xa9793f, al, q.sy + 0.2);
          this.risca([{ x: q.sx, y: q.sy - 112 }, { x: q.sx, y: q.sy - 122 }], 8, 0xffd76a, al, q.sy + 0.3);
          for (let i = 0; i < 6; i++) {
            let onda = (j) => Math.round(Math.sin(now / 170 - j * 0.9) * j * 0.8) * PIXEL,
              x0 = q.sx + 4 + i * 10,
              alto = i === 5 ? 34 : 50;
            this.risca([{ x: x0 + 5, y: q.sy - 106 + onda(i) }, { x: x0 + 5, y: q.sy - 106 + alto + onda(i) }], 10, [0xb02a34, 0x97222c][i & 1], al, q.sy + 0.4);
            this.risca([{ x: x0 + 5, y: q.sy - 88 + onda(i) }, { x: x0 + 5, y: q.sy - 80 + onda(i) }], 10, 0xffd76a, al, q.sy + 0.5);
          }
        } else if (z.tipo === `tornado`) {
          g.fillStyle(0x0a0612, 0.3 * al).fillEllipse(q.sx, q.sy, d * 0.8, d * 0.8 * th, 32);
          for (let i = 0; i < 9; i++) {
            let a = now / 130 + i * 0.75,
              r = z.r * (0.2 + 0.09 * i);
            this.px(`tornado`, f + i, q.sx + Math.cos(a) * r, q.sy - 8 - i * 11 + Math.sin(a) * r * 0.35, q.sy + 1, PIXEL, 0.8 * al);
          }
        } else if (z.tipo === `fenda`) {
          for (let i = 3; i > 0; i--) g.fillStyle(0x1a0830, 0.28 * al).fillEllipse(q.sx, q.sy, (d * i) / 3, ((d * i) / 3) * th, 40);
          for (let i = 0; i < 10; i++) {
            let c = (now / 700 + i / 10) % 1,
              a = i * 0.63 * 2 - now / 420,
              r = z.r * 1.6 * (1 - c);
            this.px(`fenda`, f + i, q.sx + Math.cos(a) * r, q.sy + Math.sin(a) * r * th - 10, q.sy, PIXEL, c * al);
          }
          this.px(`fenda`, f, q.sx, q.sy - 14, q.sy + 1, PIXEL, al);
        }
      }
      let R = e.auraR;
      if (R) {
        let k = Math.round((R * Math.PI * 2) / 62);
        this.disco(p.sx, p.sy, R * 2, R * 2 * th, 0xff7a2a, 0.09 + 0.03 * Math.sin(now / 200));
        for (let i = 0; i < k; i++) {
          let a = (i / k) * Math.PI * 2 + now / 1500,
            y = p.sy + Math.sin(a) * R * th;
          this.px(`brasa`, f + i, p.sx + Math.cos(a) * R, y - 8, CHAO, PIXEL, 0.8);
        }
      }
      let lam = e.laminas;
      if (lam)
        for (let i = 0; i < lam.q; i++) {
          let a = lam.ang + (i / lam.q) * Math.PI * 2,
            y = p.sy + Math.sin(a) * lam.r * th;
          this.disco(p.sx + Math.cos(a) * lam.r, y, 26, 10, 0x0a0612, 0.3);
          this.px(`lamina`, Math.floor(now / 45) + i, p.sx + Math.cos(a) * lam.r, y - GOLPE_ALT, y, PIXEL);
        }
      for (let l of e.lascas) {
        let d = l.v * (l.tMax - l.t),
          q = ch(l.x + Math.cos(l.ang) * d, l.y + Math.sin(l.ang) * d);
        this.px(l.fr, this.dir8(Math.cos(l.ang), Math.sin(l.ang)), q.sx, q.sy - GOLPE_ALT, q.sy, PIXEL, Math.min(1, l.t * 5));
      }
      for (let i = 0; i < (e.fadas ?? 0); i++) {
        let o = e.fadaPos(i),
          q = ch(o.x, o.y);
        this.disco(q.sx, q.sy - 34, 30, 30, 0xbff0ff, 0.25);
        this.px(`fada`, f + i, q.sx, q.sy - 34 + Math.sin(now / 160 + i * 2) * 5, q.sy + 1, PIXEL * 0.75);
      }
      if (e.escudos > 0)
        for (let i = 0; i < 3 * e.escudos; i++) {
          let a = -now / 500 + (i / (3 * e.escudos)) * Math.PI * 2,
            y = p.sy + Math.sin(a) * 34 * th;
          this.px(`espectro`, f + i, p.sx + Math.cos(a) * 34, y - 24, y, PIXEL, 0.85);
        }
      this.drawHabs(e, p, now, f);
      e.boons.barreira > 0 && (this.disco(p.sx, p.sy, 76, 34, 0x5a9bff, 0.18), this.disco(p.sx, p.sy, 76, 34, 0x8fc4ff, 0.5 + 0.3 * Math.sin(now / 90), 4));
      // raios giratórios dos chefes
      for (let b of e.feixes) {
        let o = ch(b.src.x, b.src.y),
          ux = Math.cos(b.ang),
          uy = Math.sin(b.ang),
          faixa = (w) => [[0, 1], [b.len, 1], [b.len, -1], [0, -1]].map(([l, s]) => lh(o.sx + ux * l - uy * w * s, o.sy + (uy * l + ux * w * s) * th));
        if (b.aviso > 0) {
          g.fillStyle(0xff3b3b, 0.22 + 0.12 * Math.sin(now / 50)).fillPoints(faixa(b.w), !0);
          continue;
        }
        g.fillStyle(b.cor, 0.4).fillPoints(faixa(b.w * 1.5), !0);
        g.fillStyle(b.cor, 0.85).fillPoints(faixa(b.w), !0);
        g.fillStyle(0xffffff, 0.85).fillPoints(faixa(b.w * 0.4), !0);
      }
      // frascos de bônus
      e.bonusChao.forEach((b, i) => {
        let q = ch(b.x, b.y),
          im = this.bonusImgs[i] || (this.bonusImgs[i] = this.makeSprite(`bonus`)),
          k = BONUS.findIndex((x) => x.id === b.k);
        this.disco(q.sx, q.sy, 54, 24, BONUS[k].cor, 0.2 + 0.1 * Math.sin(now / 200));
        this.disco(q.sx, q.sy, 24, 10, 0x0a0612, 0.35);
        im.setVisible(b.t > 4 || Math.floor(now / 130) % 2 === 0).setFrame(k).setPosition(q.sx, q.sy - 20 + Math.sin(now / 240) * 3).setScale(PIXEL * 0.75).setDepth(q.sy);
      });
      for (let i = e.bonusChao.length; i < this.bonusImgs.length; i++) this.bonusImgs[i].setVisible(!1);
    }
    drawWorld() {
      let e = this.sim,
        t = this.gfx;
      t.clear();
      this.nfx = this.npx = this.nforma = 0;
      this.desenhaExtra(t);
      this.drawHazards(t);
      this.drawPoderes(t);
      let asc = e.portalBoss?.asc && e.boss;
      asc && drawAsc(this, t, asc, { ch, lh, th });
      e.rito && drawRito(this, t, { ch, lh, th });
      for (let i = 0; i < e.corpses.length; i++) {
        let c = e.corpses[i],
          q = ch(c.x, c.y),
          im = this.corpseImgs[i] || (this.corpseImgs[i] = this.makeSprite(`monSoul`, !0));
        let gy = q.sy - 16 * q.s + Math.sin(this.time.now / 220 + c.x) * 2,
          gp = 0.5 + 0.5 * Math.sin(this.time.now / 260 + c.x);
        this.disco(q.sx, q.sy, 26 * q.s, 10 * q.s, 0x2a2a3a, 0.9);
        this.disco(q.sx, gy, 44 * q.s, 44 * q.s, 0x3fffd9, 0.1 + 0.08 * gp);
        this.disco(q.sx, gy, 30 * q.s, 30 * q.s, 0x3fffd9, 0.18 + 0.12 * gp);
        im.setVisible(!0).setPosition(q.sx, gy).setScale(q.s * 2.1).setDepth(q.sy);
      }
      for (let i = e.corpses.length; i < this.corpseImgs.length; i++) this.corpseImgs[i].visible && this.corpseImgs[i].setVisible(!1);
      let tm = this.time.now,
        heroi = ch(e.player.x, e.player.y);
      // itens no chão: um baú na cor da raridade
      e.loot.forEach((l, i) => {
        let q = ch(l.x, l.y),
          im = this.lootImgs[i] || (this.lootImgs[i] = this.makeSprite(`saque`)),
          n = Math.min(5, Math.max(0, RARITY_ORDER.indexOf(ea[l.id]?.rarity))),
          brilho = Math.floor(tm / 120 + Math.abs(l.x)) % 14;
        this.disco(q.sx, q.sy - 2, 74, 32, lootHex(l.id), 0.14 + 0.08 * Math.sin(tm / 260 + l.y));
        this.disco(q.sx, q.sy, 44, 15, 0x0a0612, 0.4);
        im.setVisible(!0).setFrame(n * 4 + (brilho < 4 ? brilho : 0)).setOrigin(0.5, 0.9).setPosition(q.sx, q.sy + 4).setScale(PIXEL * 0.75).setDepth(q.sy);
      });
      for (let i = e.loot.length; i < this.lootImgs.length; i++) this.lootImgs[i].setVisible(!1);
      e.soulDrops.forEach((s, i) => {
        let q = ch(s.x, s.y),
          im = this.soulGroundImgs[i] || (this.soulGroundImgs[i] = this.makeSprite(`almas`));
        this.disco(q.sx, q.sy, 70, 30, soulColorOf(s.soul), 0.18 + 0.1 * Math.sin(tm / 260));
        im.setVisible(!0).setFrame(soulFrame(s.soul)).setPosition(q.sx, q.sy - 28 + Math.sin(tm / 220 + s.x) * 3).setScale(PIXEL * 0.75).setDepth(q.sy);
      });
      for (let i = e.soulDrops.length; i < this.soulGroundImgs.length; i++) this.soulGroundImgs[i].setVisible(!1);
      let np = e.nearestPickup();
      this.pickPrompt.setVisible(!!np);
      this.perto = np;
      if (np) {
        let q = ch(np.o.x, np.o.y),
          id = np.kind === `loot` ? np.o.id : null,
          key = id && pickIconKey(this, id),
          nome = np.txt ?? (id ? ta(id) : np.kind === `soul` ? soulNome(np.o.soul) : `Chamar fantasma`);
        this.pickPrompt.setPosition(q.sx - 30, q.sy - 26 - (np.alto ?? 0));
        this.pickLabel.setText(nome).setColor(id ? RARITY_COLOR[ea[id]?.rarity || `common`] : np.kind === `soul` ? uh(soulColorOf(np.o.soul)) : `#bfe9ff`);
        this.pickIcon.setVisible(!!key);
        key && this.pickIcon.setTexture(key).setPosition(0, -80).setScale(1.25);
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
          tid = m.skin ?? TYPE_OF[m.archetype],
          ma = MON_ANIMS[tid],
          dxs = im.lastSx === void 0 ? 0 : q.sx - im.lastSx,
          moved = im.lastSx !== void 0 && Math.abs(dxs) + Math.abs(q.sy - im.lastSy) > 0.4,
          a = m.ai,
          esc = monEsc(tid, m.isBoss || m.clone) * (m.clone ? 0.5 : 1) * (m.escala ?? 1), // clone de chefe tem metade do tamanho
          k = q.s * esc,
          now = this.time.now,
          st;
        if (m.isBoss) {
          // a pose segue o estado da luta, então dá para ler o golpe pelo corpo do chefe
          let mv = (a.move && BOSS_MOVES[a.move]) || { anim: b_anim(m) };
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
          st = m.pose ?? (now < (im.hurtUntil || 0) ? `hurt` : m.windup > 0 || m.cooldown > ip[m.archetype].attackCooldown - 0.3 ? `attack` : moved ? `walk` : `idle`);
        }
        st === `cast` && !ma.anims.cast && (st = `idle`);
        let key = `mon-${tid}-${st}`;
        if (im.curKey !== key) {
          im.curKey = key;
          im.play(key, !0);
        }
        m.isBoss || m.face ? im.setFlipX(m.face < 0) : Math.abs(dxs) > 0.4 && im.setFlipX(dxs < 0);
        im.lastSx = q.sx;
        im.lastSy = q.sy;
        let sx = k,
          sy = k,
          ox = 0;
        m.isBoss || this.sombra(q, ma.larg * esc, ma.voa);
        if (m.elite) {
          let l = ELITES.find((x) => x.id === m.elite);
          this.disco(q.sx, q.sy, m.radius * 4.2, m.radius * 1.9, l.cor, 0.16);
          this.disco(q.sx, q.sy, m.radius * 4.2 + 2, m.radius * 1.9 + 2, l.cor, 0.75 + 0.2 * Math.sin(now / 150), 4);
        }
        if (m.isBoss) {
          // sombra, aura da fase, tremor antes do golpe e corpo pesado quando cansa
          let L = ma.larg * esc;
          m.voa || this.disco(q.sx, q.sy, L * q.s, L * 0.32 * q.s, 0x0a0612, 0.42);
          e.enemies.some((o) => o.active && o.totem) && t.lineStyle(6, 0x8fd0ff, 0.6 + 0.3 * Math.sin(now / 120)).strokeEllipse(q.sx, q.sy, L * 1.1, L * 0.42, 48).fillStyle(0x5a9bff, 0.2).fillEllipse(q.sx, q.sy, L * 1.1, L * 0.42, 48);
          a.phase > 0 && t.lineStyle(3, e_glow(m), 0.35 + 0.25 * Math.sin(now / 160)).strokeEllipse(q.sx, q.sy, (L * 1.05 + 14 * a.phase) * q.s, (L * 0.36 + 6 * a.phase) * q.s);
          if (a.state === `tele`) ox = Math.sin(now / 24) * 1.6 * (1 - a.t / a.tMax);
          if (a.state === `rec`) ((sy = k * (0.96 + 0.02 * Math.sin(now / 200))), (sx = k * 1.02));
        }
        im.setVisible(!0)
          .setOrigin(0.5, ma.footY)
          .setPosition(q.sx + ox, q.sy + (m.isBoss ? 6 * q.s : 0))
          .setScale(sx, sy)
          .setTint(m.frozen > 0 || m.chill > 0 ? 0x9fdcff : m.flash > 0 ? 0xff9a9a : m.burn > 0 ? 0xffb070 : m.isBoss ? (a.enraged ? 0xffb0a0 : (m.tinta ?? 0xffffff)) : m.totem ? 0xffffff : m.fixo ? m.tinta : m.clone ? 0xb79aff : m.horde ? (m.tinta ?? (m.rito ? 0xffffff : 0xff7a7a)) : m.elite ? mixHex(ELITES.find((x) => x.id === m.elite).cor, 0xffffff, 0.35) : (m.tinta ?? heatTint(e.wave)))
          .setAlpha(m.alfa ?? (m.clone ? 0.6 : 1))
          .setDepth(q.sy);
        if (m.burn > 0 || m.frozen > 0 || e.boons.gelo > 0) {
          let alto = (ma.voa + ma.alt * 0.45) * k,
            f = Math.floor(now / 90 + m.x) % 3;
          m.frozen > 0 || e.boons.gelo > 0 ? this.fx(7 + (Math.floor(now / 160) & 1), q.sx, q.sy - alto, q.sy + 0.1) : this.fx(4 + Math.abs(f), q.sx + Math.sin(now / 110 + m.y) * 5, q.sy - alto, q.sy + 0.1);
        }
        if (m.isBoss) return;
        if (m.windup > 0) {
          let k = 1 - m.windup / m.windupMax,
            sp = ip[m.archetype];
          if (sp.kind === `melee`) {
            let rr = (sp.contactRange + m.radius + op.radius + 6) * q.s;
            (this.disco(q.sx, q.sy, rr * 2, rr * 2 * th, 0xff3b3b, 0.1 + 0.2 * k),
              this.disco(q.sx, q.sy, rr * 2, rr * 2 * th, 0xff5555, 0.6 + 0.4 * k, 2));
          } else {
            // atirador: a carga brilha antes do disparo
            this.disco(q.sx, q.sy - TIRO_ALT * q.s, (8 + 20 * k) * q.s, (8 + 20 * k) * q.s, sp.accent, 0.25 + 0.35 * k);
            t.lineStyle(1.5, sp.accent, 0.2 + 0.35 * k).lineBetween(q.sx, q.sy - TIRO_ALT * q.s, q.sx + (heroi.sx - q.sx) * 0.4, q.sy + (heroi.sy - q.sy) * 0.4 - TIRO_ALT * q.s);
          }
        }
        if (m.hp < m.maxHp) {
          let w = m.elite ? 54 : Math.max(18, m.radius * q.s * 2.2),
            top = q.sy - (ma.alt + ma.voa) * k - 9;
          (this.barra(q.sx - w / 2, top, w, 4, 0, 0.6),
            this.barra(q.sx - w / 2, top, w * Math.max(0, m.hp / m.maxHp), 4, 7077770, 1));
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
          .setOrigin(0.5, ma.footY)
          .setPosition(q.sx, q.sy)
          .setScale(q.s * monEsc(tid))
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
        gl.setVisible(!0).setPosition(q.sx, q.sy - 22 * q.s).setScale(q.s * 0.45).setTint(0x7fdcff).setAlpha(0.2).setDepth(q.sy - 1.5);
      }
      for (let i = e.allies.length; i < this.allyGlowImgs.length; i++) this.allyGlowImgs[i] && this.allyGlowImgs[i].setVisible(!1);
      for (let i = e.allies.length; i < this.allyImgs.length; i++)
        this.allyImgs[i].visible && this.allyImgs[i].setVisible(!1);
      e.soulAllies.forEach((s, i) => {
        let sk = soulTipo(s.soul).id,
          mk = MON_ANIMS[sk],
          im = this.soulAllyImgs[i] || (this.soulAllyImgs[i] = this.makeSprite(monTex(sk))),
          q = ch(s.x, s.y),
          k = q.s * monEsc(sk, !0) * (e.aventura ? 0.5 : 0.78), // menor que o chefe inimigo, para cinco aliados não taparem o herói; nas aventuras a tela é mais apertada
          dx = q.sx - (im.lastSx ?? q.sx);
        im.lastSx = q.sx;
        Math.abs(dx) > 0.4 && im.setFlipX(dx < 0);
        this.disco(q.sx, q.sy, 90 * q.s, 30 * q.s, soulColorOf(s.soul), 0.25);
        im.setVisible(!0)
          .play(`mon-${sk}-${s.atkT > 0 ? `attack` : `walk`}`, !0)
          .setOrigin(0.5, mk.footY)
          .setPosition(q.sx, q.sy)
          .setScale(k)
          .setAlpha(e.aventura ? 0.7 : 0.85)
          .setDepth(q.sy);
      });
      for (let i = e.soulAllies.length; i < this.soulAllyImgs.length; i++)
        this.soulAllyImgs[i].visible && this.soulAllyImgs[i].setVisible(!1);
      e.soulMinions.forEach((m, i) => {
        let im = this.soulMinionImgs[i] || (this.soulMinionImgs[i] = this.makeSprite(monTex(m.skin)));
        let q = ch(m.x, m.y),
          ma = MON_ANIMS[m.skin];
        im.setVisible(!0)
          .play(`mon-${m.skin}-${m.atkT > 0 ? `attack` : `walk`}`, !0)
          .setOrigin(0.5, ma.footY)
          .setPosition(q.sx, q.sy)
          .setScale(q.s * monEsc(m.skin) * (e.aventura ? 0.75 : 1))
          .setTint(0xdfe8ff)
          .setAlpha(e.aventura ? 0.5 : 0.6)
          .setDepth(q.sy - 1);
      });
      for (let i = e.soulMinions.length; i < this.soulMinionImgs.length; i++)
        this.soulMinionImgs[i].visible && this.soulMinionImgs[i].setVisible(!1);
      let ns = 0;
      for (let t of e.projectiles) t.active && this.drawProjectile(t, ns++);
      for (; ns < this.shotImgs.length; ns++) this.shotImgs[ns]?.visible && this.shotImgs[ns].setVisible(!1);
      this.drawPlayer();
      // os golpes entram antes de a camada vetorial ser pintada, senão não aparecem
      for (let t of e.effects) t.kind !== `damage` && this.drawEffect(t);
      for (let i = this.npx; i < this.poderImgs.length; i++) this.poderImgs[i].visible && this.poderImgs[i].setVisible(!1);
      for (let i = this.nfx; i < this.fxImgs.length; i++) this.fxImgs[i].visible && this.fxImgs[i].setVisible(!1);
      for (let i = this.nforma; i < this.formaImgs.length; i++) this.formaImgs[i].visible && this.formaImgs[i].setVisible(!1);
      // o atlas só sobe para a placa de vídeo quando ganha uma forma nova
      this.formas.sujo && ((this.formas.sujo = !1), this.formas.tex.refresh());
      this.pintaGfx();
      ordenaProfundidade(this.worldLayer.list);

      this.syncDamageTexts(e.effects);
    }
    // Sombra única para herói e monstros; quem voa projeta uma menor e mais fraca.
    sombra(q, larg, voa) {
      let w = Math.min(larg, 60) * (voa ? 0.7 : 0.95) * q.s;
      this.disco(q.sx, q.sy, w, w * 0.36, 0x0a0612, voa ? 0.28 : 0.42);
    }
    drawPlayer() {
      let e = this.sim.player,
        t = ch(e.x, e.y),
        n = e.invuln > 0 && e.dashTimer <= 0 && Math.floor(this.time.now / 70) % 2 == 0 ? 0.7 : 1,
        r = this.playerSprite;
      this.sombra(t, this.sim.classId === `royal` ? 58 : 22, 0);
      r &&
        (heroUpdate(
          r,
          t.sx - (r.heroX ?? t.sx),
          t.sy - (r.heroY ?? t.sy),
          r.heroX !== t.sx || r.heroY !== t.sy,
          e.attackId,
          this.time.now,
          { x: e.facingX, y: e.facingY },
        ),
        (r.heroX = t.sx),
        (r.heroY = t.sy),
        r
          .setVisible(!0)
          .setDepth(t.sy)
          // no salto do Titã, o corpo sobe e a sombra fica
          .setPosition(t.sx, t.sy - (this.sim.hc.salto ? 120 * Math.sin(Math.PI * Math.min(1, 1 - this.sim.hc.salto.t / 0.55)) : 0))
          .setScale(t.s * HERO.scale)
          .setAlpha(this.sim.buffs.cloak > 0 ? 0.35 : this.sim.hc.morte ? 0.7 : n)
          .setTint(this.sim.hc.morte ? 0xb98cff : this.sim.hc.casca ? 0x9fd08a : 0xffffff));
      this.sim.buffs.guard > 0 && this.disco(t.sx, t.sy, 60, 24, 0xf2c46d, 0.7, 3);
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
        if (h.meteoro) {
          // a rocha desce em diagonal até o círculo
          let y = h.t * 620;
          this.px(h.bomba ? `bomba` : h.estrela ? `estrela` : `pedra`, Math.floor(this.time.now / 90), q.sx + h.t * 160, q.sy - y - 10, q.sy + 2);
          for (let i = 0; i < (h.bomba ? 0 : 3); i++) this.px(h.estrela ? `dardo` : `brasa`, Math.floor(this.time.now / 80) + i, q.sx + h.t * 160 + 8 + i * 9, q.sy - y - 30 - i * 26, q.sy + 1, PIXEL, 0.9 - i * 0.25);
        }
        if (h.flecha) {
          // flecha que cai quase reta: só a sombra marca o chão
          (this.px(`flecha`, 4, q.sx + h.t * 40, q.sy - h.t * 900 - 12, q.sy + 2), this.disco(q.sx, q.sy, 26, 10, 0x0a0612, 0.4 * k));
          continue;
        }
        if (h.shape === `safe`) {
          g.fillStyle(0xff2a3a, 0.1 + 0.26 * k).fillEllipse(q.sx, q.sy, h.r * 2, h.r * 2 * th, 72);
          for (let s of h.seguros) {
            let z = ch(s.x, s.y);
            g.fillStyle(0x0f2a1c, 0.55).fillEllipse(z.sx, z.sy, s.r * 2, s.r * 2 * th, 48);
            g.fillStyle(0x7fe0a0, 0.3 + 0.12 * Math.sin(this.time.now / 90)).fillEllipse(z.sx, z.sy, s.r * 2, s.r * 2 * th, 48);
            g.lineStyle(4, 0xc8ffd8, 0.95).strokeEllipse(z.sx, z.sy, s.r * 2, s.r * 2 * th, 48);
          }
        } else if (h.shape === `line`) {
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
    drawProjectile(e, i) {
      let t = ch(e.x, e.y),
        n = t.sy - TIRO_ALT * t.s;
      if (e.spr === `cavaleiro`) return (this.cavaleiro(e, i), void this.shotImgs[i]?.setVisible(!1));
      if (e.spr) {
        this.disco(t.sx, t.sy, 24, 9, 0x0a0612, 0.3);
        this.px(e.spr, e.orbita || (PODER_FR[PODER_ALIAS[e.spr]?.[0] ?? e.spr]?.[1] ?? 1) < 8 ? Math.floor(this.time.now / 70) + i : this.dir8(e.vx, e.vy), t.sx, n, t.sy);
        this.shotImgs[i]?.setVisible(!1);
        return;
      }
      let
        im = this.shotImgs[i] || (this.shotImgs[i] = this.makeSprite(`tiros`)),
        giro = Math.floor(this.time.now / 70),
        cor = e.hostile ? (e.color ?? 0xff6b3d) : e.ghost ? (e.gcolor ?? 0x7fdcff) : this.weapon().color;
      this.disco(t.sx, t.sy, e.radius * 2 * t.s, e.radius * 0.8 * t.s, 0x0a0612, 0.3);
      this.disco(t.sx, n, (e.radius + 6) * 2 * t.s, (e.radius + 6) * 2 * t.s, cor, 0.28);
      // orbe com borda escura = inimigo; estrela girando = seu
      im.setVisible(!0)
        .setFrame(e.hostile ? 8 + Math.max(0, Math.min(7, Math.round(e.radius) - 4)) : (giro & 3) + (e.radius < 6 ? 4 : 0))
        .setPosition(t.sx, n)
        .setScale(PIXEL * t.s)
        .setTint(mixHex(cor, 0xffffff, e.hostile ? 0.15 : 0.35))
        .setDepth(t.sy);
    }
    drawEffect(e) {
      let t = this.gfx,
        n = Math.max(0, e.life / e.maxLife),
        r = ch(e.x, e.y);
      if (e.kind === `arc`)
        (t.fillStyle(e.color, 0.35 * n),
          t.slice(r.sx, r.sy - GOLPE_ALT * r.s, e.radius, e.angle - e.halfArc, e.angle + e.halfArc, !1),
          t.fillPath(),
          t.lineStyle(4, 0xffffff, 0.8 * n),
          t.beginPath(),
          t.arc(r.sx, r.sy - GOLPE_ALT * r.s, e.radius, e.angle - e.halfArc, e.angle + e.halfArc, !1),
          t.strokePath());
      else if (e.kind === `sweep`)
        (t.fillStyle(e.color, 0.14 * n),
          t.fillCircle(r.sx, r.sy - GOLPE_ALT * r.s, e.radius),
          t.lineStyle(10 * n, e.color, 0.6 * n),
          t.strokeCircle(r.sx, r.sy - GOLPE_ALT * r.s, e.radius),
          t.lineStyle(6, 0xffffff, 0.8 * n),
          t.beginPath(),
          t.arc(r.sx, r.sy - GOLPE_ALT * r.s, e.radius, e.angle, e.angle + 0.9, !1),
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
      } else if (e.kind === `lanca`) {
        // estocada: um risco fino que vai até a ponta e abre um clarão
        let ux = Math.cos(e.angle),
          uy = Math.sin(e.angle) * th,
          L = e.radius * Math.min(1, (1 - n) * 4 + 0.3),
          y = r.sy - GOLPE_ALT - 8,
          q = (l, w) => lh(r.sx + ux * l - uy * w, y + uy * l + ux * w);
        t.fillStyle(e.color, 0.55 * n).fillPoints([q(L * 0.25, 0), q(L * 0.8, 9), q(L, 0), q(L * 0.8, -9)], !0);
        t.fillStyle(0xffffff, 0.9 * n).fillPoints([q(L * 0.45, 0), q(L * 0.86, 4), q(L, 0), q(L * 0.86, -4)], !0);
      } else if (e.kind === `corrente`) {
        // chicote ou corrente: linha ondulada que estica e recolhe, com a ponta brilhando
        let ux = Math.cos(e.angle),
          uy = Math.sin(e.angle) * th,
          L = e.radius * Math.min(1, (1 - n) * 3.5 + 0.35),
          y = r.sy - GOLPE_ALT - 4,
          pts = Array.from({ length: 13 }, (_, i) => {
            let l = (L * i) / 12,
              o = Math.sin(i * 1.1 + n * 9) * 7 * n * (1 - i / 14);
            return lh(r.sx + ux * l - uy * o, y + uy * l + ux * o);
          });
        t.lineStyle(9, e.color, 0.35 * n + 0.1).strokePoints(pts);
        t.lineStyle(4, 0xffffff, 0.5 + 0.5 * n).strokePoints(pts);
        this.fx(0, pts[12].x, pts[12].y, r.sy + 2, PIXEL * 0.7, e.color, 0.9);
      } else if (e.kind === `fenda`) {
        let ux = Math.cos(e.angle),
          uy = Math.sin(e.angle),
          w = e.w * (0.5 + 0.6 * n),
          pts = [[0, 1], [e.len, 1], [e.len, -1], [0, -1]].map(([l, s]) => {
            let q = ch(e.x + ux * l - uy * w * s, e.y + uy * l + ux * w * s);
            return lh(q.sx, q.sy);
          });
        t.fillStyle(e.color, 0.7 * n).fillPoints(pts, !0).lineStyle(4, 0xffffff, 0.8 * n).strokePoints(pts, !0);
      } else if (e.kind === `poder`) {
        // onda de sprites que abre até o alcance
        let p = 1 - n,
          y = r.sy - GOLPE_ALT * 0.6,
          k = Math.min(14, Math.max(5, Math.round(e.radius / 12))),
          d = e.radius * (0.3 + 0.65 * p),
          q = Math.floor(p * (PODER_FR[PODER_ALIAS[e.fr]?.[0] ?? e.fr]?.[1] ?? 1) * 0.99),
          al = Math.min(1, n * 2.5);
        this.px(e.fr, q, r.sx, y, r.sy + 1, PIXEL, al);
        for (let i = 0; i < k; i++) {
          let a = (i / k) * Math.PI * 2 + e.x;
          this.px(e.fr, q, r.sx + Math.cos(a) * d, y + Math.sin(a) * d * th, r.sy + 1 + Math.sin(a) * d * th, PIXEL, al);
        }
        t.lineStyle(3, 0xffffff, 0.45 * n).strokeEllipse(r.sx, r.sy, d * 2, d * 2 * th, 40);
      } else if (e.kind === `sobe`) {
        // esporão: sobe rápido e some
        let p = 1 - n;
        this.px(e.fr, p < 0.15 ? 0 : p < 0.3 ? 1 : 2, r.sx, r.sy - 26, r.sy + 1, PIXEL, Math.min(1, n * 4));
      } else if (e.kind === `bolt`) {
        let q = ch(e.x2, e.y2),
          pts = Array.from({ length: 6 }, (_, i) => lh(r.sx + ((q.sx - r.sx) * i) / 5 + (i % 5 ? (Math.random() - 0.5) * 22 : 0), r.sy - TIRO_ALT + ((q.sy - r.sy) * i) / 5 + (i % 5 ? (Math.random() - 0.5) * 22 : 0)));
        // por cima de herói e monstros: na camada do chão ele sumia no meio da horda
        let al = Math.min(1, n * 2.2),
          prof = Math.max(r.sy, q.sy) + 40;
        this.risca(pts, 12, e.color, 0.45 * al, prof);
        this.risca(pts, 4, 0xffffff, al, prof + 1);
        n > 0.35 && this.fx(n > 0.7 ? 0 : 1, q.sx, q.sy - TIRO_ALT, prof + 2, PIXEL * 0.75, e.color, al);
      } else if (e.kind === `burst`) {
        // explosão: nuvens que se espalham do centro até o alcance
        let p = 1 - n,
          fr = p < 0.2 ? 0 : p < 0.45 ? 1 : p < 0.75 ? 2 : 3,
          y = r.sy - GOLPE_ALT * r.s,
          al = Math.min(1, n * 3) * 0.85,
          k = e.radius < 36 ? 0 : Math.min(9, Math.round(e.radius / 13)),
          d = e.radius * (0.35 + 0.5 * p);
        this.fx(fr, r.sx, y, r.sy + 1, PIXEL, e.color, al);
        for (let i = 0; i < k; i++) {
          let a = (i / k) * Math.PI * 2 + e.x;
          this.fx((fr + i) % 3 === 2 ? fr : Math.max(0, fr - 1), r.sx + Math.cos(a) * d, y + Math.sin(a) * d * th, r.sy + 1 + Math.sin(a) * d * th, PIXEL, e.color, al);
        }
        k && t.lineStyle(4, e.color, 0.5 * n).strokeEllipse(r.sx, y, e.radius * 2 * (0.5 + 0.5 * p), e.radius * 2 * th * (0.5 + 0.5 * p), 40);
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
          // cor e texto juntos: redesenha a letra uma vez só, e nenhuma se for igual à anterior
          let cor = uh(n.color),
            mudou = e.style.color !== cor;
          e.style.color = cor;
          e.text === n.text ? mudou && e.updateText() : e.setText(n.text);
          (e.setVisible(!0), this.textViews.set(n, e));
        }
        let r = 1 - n.life / n.maxLife,
          i = ch(n.x, n.y);
        e.setPosition(i.sx, i.sy - 54 - r * 26).setAlpha(1 - r * 0.9);
      }
      for (let [e, n] of this.textViews) t.has(e) || (n.setVisible(!1), this.textViews.delete(e));
    }
    spawnCorpse(d) {
      let ma = MON_ANIMS[d.typeId];
      if (!ma || !ma.anims.death) return;
      let q = ch(d.x, d.y),
        key = `mon-${d.typeId}-death`,
        k = q.s * monEsc(d.typeId, d.big),
        c = this.add
          .sprite(q.sx, q.sy, monTex(d.typeId), 0)
          .setOrigin(0.5, ma.footY)
          .setScale(k)
          .setDepth(q.sy - 2);
      this.worldLayer.add(c);
      c.play(key);
      ma.voa && this.tweens.add({ targets: c, y: q.sy + ma.voa * k, duration: 260, ease: `Quad.easeIn` });
      c.once(`animationcomplete`, () => c.destroy());
    }
    finish() {
      if (this.finished) return;
      this.finished = !0;
      let e = this.director.result();
      e && this.sceneData.onEnd(e);
    }
    cleanup() {
      (this.input.off(`pointerdown`, this.onPointerDown, this),
        this.scale.off(`resize`, this.onResize, this),
        this.director.dispose(),
        this.textViews.clear(),
        (this.textPool = []));
    }
  };
// Pixels do canvas por pixel da página. Telas densas ficam nítidas, com teto para não pesar no celular.
const TETOS = TOQUE ? [1.3e6, 0.9e6, 0.6e6, 0.4e6] : [3.2e6, 2.1e6, 1.4e6];
let NITIDEZ = 1,
  nivelImagem = 0;
// Preferências do aparelho (fora do save): imagem em menos pixels e contador de ms na tela.
const PREF = (k) => {
  try {
    return localStorage.getItem(k) === `1`;
  } catch {
    return !1;
  }
};
let DESEMPENHO = PREF(`survivors:desempenho`),
  MOSTRA_MS = PREF(`survivors:ms`),
  SEM_TREMOR = PREF(`survivors:sem-tremor`),
  CANHOTO = PREF(`survivors:canhoto`),
  TAM_BOTAO = PREF(`survivors:botao-p`) ? 0 : PREF(`survivors:botao-g`) ? 2 : 1;
function guardaPref(k, v) {
  try {
    localStorage.setItem(k, v ? `1` : `0`);
  } catch {}
}
// `ms` é o tempo que o jogo leva para calcular e desenhar um quadro; o FPS é quantos a tela mostrou.
function contadorMs(g) {
  let el = document.createElement(`div`),
    ini = 0,
    soma = 0,
    n = 0,
    desde = performance.now();
  el.className = `contador-ms`;
  document.body.append(el);
  g.events.on(`prestep`, () => (ini = performance.now()));
  g.events.on(`postrender`, () => {
    let t = performance.now();
    ((soma += t - ini), n++);
    el.hidden = !MOSTRA_MS;
    if (t - desde < 500) return;
    MOSTRA_MS && (el.textContent = `${Math.round((n * 1000) / (t - desde))} FPS · ${(soma / n).toFixed(1)} ms`);
    ((desde = t), (soma = n = 0));
  });
}
function medeNitidez() {
  if (DESEMPENHO) return void (NITIDEZ = TOQUE ? 1 : 0.75);
  NITIDEZ = Math.max(1, Math.min(devicePixelRatio || 1, 2, Math.sqrt(TETOS[nivelImagem] / (innerWidth * innerHeight))));
}
// Só mexe na imagem se o aparelho não der conta. Primeiro segura em 60 quadros quem tem tela de 120;
// depois baixa a resolução aos poucos, e desfaz se baixar não tiver ajudado.
function vigiaRitmo(g) {
  let ult = 0,
    v = [],
    lentas = 0,
    antes = 0,
    fim = !1;
  g.events.on(`step`, () => {
    let t = performance.now(),
      d = t - ult;
    ult = t;
    if (fim || DESEMPENHO || document.hidden || d > 250) return void (v.length = 0); // troca de cena ou aba parada não conta
    if (v.push(d) < 90) return;
    let media = v.reduce((a, b) => a + b, 0) / v.length,
      tela = v.sort((a, b) => a - b)[9];
    v.length = 0;
    if (antes) {
      // confere se o último corte de resolução valeu a pena
      let valeu = media < antes * 0.93;
      antes = 0;
      if (!valeu) return ((fim = !0), nivelImagem--, ajustaTela(g));
    }
    if (TOQUE && tela < 9.5 && media > 10.5 && !g.loop.hasFpsLimit) return void ((g.loop.hasFpsLimit = !0), (g.loop._limitRate = 13.5));
    if (media < 20) return void (lentas = 0);
    if (++lentas < 2) return;
    lentas = 0;
    let era = NITIDEZ;
    if (nivelImagem >= TETOS.length - 1) return void (fim = !0);
    (nivelImagem++, medeNitidez());
    if (NITIDEZ === era) return void ((fim = !0), nivelImagem--);
    antes = media;
    ajustaTela(g);
  });
}
medeNitidez();
function ajustaTela(g) {
  (medeNitidez(), g.scale.setZoom(1 / NITIDEZ), g.scale.resize(Math.round(innerWidth * NITIDEZ), Math.round(innerHeight * NITIDEZ)));
}
// Peças do jogo que as aventuras usam (aventura.js, vale.js e castelo.js).
const G = {
  PISO_TEMA,
  trevasTextura,
  tocou,
  Phaser: l.default, dm, dh, RunHud, Z, ia, icoEl, icone, folhaEl, BONUS_IMG, itemEl: icEl, ligaDica, GLYPH, PODERES, PODER_IDX, PODER_MAX, tm, ea, ta, ch, maskOk, livrePerto, anda, op, sp, ip, TYPE_OF, MON_ANIMS, PIXEL, TIRO_ALT, TOQUE, ELITES,
  poeTxt, poeEst, poeCls, perspectiva, corDeFundo, mixHex, uh, nr, CHAO, botaoConfig, acaoEl, xis, GOLPE_ALVO, CLASS_WEAPON_FAM, CLASS_ICO, HERO, heroUpdate, BOSS_KIT, BOSS_MOVES, disco: null, celebra, grauDe, raizDe, ea, 
  GENTE,
  NPCS: { kobold: NPCS.banker, knight: NPCS.trainer, viking: NPCS.merchant, tecela: NPCS.tecela, ...NPCS_VALE },
  setMask: (m) => (ARENA_MASK = m),
};
const base = criaAventura(G),
  vale = criaVale(G, base),
  castelo = criaCastelo(G, base);
function i_(e) {
  return {
    type: l.default.AUTO,
    parent: C.parentId,
    backgroundColor: C.backgroundColor,
    scale: { mode: l.default.Scale.NONE, width: Math.round(innerWidth * NITIDEZ), height: Math.round(innerHeight * NITIDEZ), zoom: 1 / NITIDEZ },
    // sem MSAA nem efeitos do Phaser: o jogo não usa, e eles pesam na placa de vídeo do celular
    render: { antialias: !0, antialiasGL: !1, pixelArt: !1, roundPixels: !1, powerPreference: `high-performance` },
    disablePreFX: !0,
    disablePostFX: !0,
    input: { keyboard: !0, mouse: !0, touch: { capture: !0 } },
    scene: [uf, np, dh, vale.ValeCena, castelo.CasteloCena],
    callbacks: {
      preBoot: (t) => {
        t.registry.set(cf, e);
      },
    },
  };
}
let JOGO = null; // o jogo aberto: save, perfil e menus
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
    JOGO = this;
    ((this.save = new _(e)),
      (this.store = new d(semDobro(this.save.load()))),
      (this.session = new sf({ store: this.store, bus: this.bus, grava: (p) => !this.save.trava && this.save.save(p).ok })),
      this.store.getProfile().gender && this.save.save(this.store.getProfile()), // a identidade do personagem não pode mudar a cada abertura
      juntaHistorias());
  }
  start() {
    if (this.game) return;
    (this.modules.register(this.world),
      this.modules.initAll({ bus: this.bus, store: this.store, save: this.save }),
      (this.unsubscribePersist = this.store.subscribe(() => this.marcaParaSalvar())),
      this.vigiaOutraAba());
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
    let inicia = () => (this.store.getProfile().gender ? this.bootGame(t) : this.showIntro(t));
    Promise.race([Promise.all([`400 16px Cinzel`, `700 16px Cinzel`, `400 16px Pirata`].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 2500))]).then(inicia, inicia);
  }
  // Uma ação pode mudar o perfil várias vezes seguidas (XP, moedas, horda): grava só no fim dela, e tudo junto.
  // Assim o save nunca fica com metade de uma recompensa.
  marcaParaSalvar() {
    if (this.vaiSalvar) return;
    this.vaiSalvar = !0;
    queueMicrotask(() => {
      this.vaiSalvar = !1;
      let t = this.save.save(this.store.getProfile()),
        agora = Date.now();
      if (t.ok || agora - (this.avisouSave ?? 0) < 6e4) return;
      this.avisouSave = agora;
      this.bus.emit(`ui:notification`, { message: t.message, kind: `warning` });
    });
  }
  // Duas abas no mesmo jogo salvo apagariam o progresso uma da outra: a que ficou para trás para de gravar e avisa.
  vigiaOutraAba() {
    window.addEventListener(`storage`, (ev) => {
      if (this.save.trava || (ev.key !== null && ev.key !== this.save.key)) return;
      this.save.trava = !0;
      let c = this.game?.scene.getScenes(!0).find((c) => c.sim);
      c && ((c.invOpen = !0), (c.sim.paused = !0));
      let p = aa(document.body, `Jogo aberto em outra aba`, { closable: !1 });
      p.root.classList.add(`na-entrada`);
      p.body.append(Z(`p`, {}, `Este mesmo jogo salvo está em uso em outra aba ou janela. Para não perder progresso, só uma grava por vez.`), Z(`div`, { class: `row row-centro` }, ia(`Continuar por aqui`, () => location.reload())));
    });
  }
  bootGame(t) {
    ((this.game = new l.default.Game(i_(t))), LOCAL && (window.__game = this.game), seguraLaco(this.game), vigiaRitmo(this.game), contadorMs(this.game), this.exposeDebugHook());
    let espera = 0;
    window.addEventListener(`resize`, () => (clearTimeout(espera), (espera = setTimeout(() => this.game && ajustaTela(this.game), 60))));
  }
  showIntro(t) {
    this.ui.showIntro((e) => {
      (this.store.update((t) => ({ ...t, gender: e.gender })), this.bootGame(t));
    });
  }
  exposeDebugHook() {
    LOCAL && new URLSearchParams(window.location.search).get(`debug`) === `1` &&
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
          sim: e.sim,
          salvo: e.salvo,
          souls: e.souls,
          relicId: e.relicId,
          dons: e.dons,
          achados: e.achados,
          habs: e.habs,
          niveis: e.niveis,
          boss: e.boss,
          onEnd: e.onEnd,
          onPausa: e.onPausa,
        };
        this.switchTo(`expedition`, t);
      },
      toAventura: (id, e) => {
        let m = id === `vale` ? (c) => new vale.ValeSim(c, vale.VALE) : (c) => new castelo.CasteloSim(c, castelo.CASTELO);
        this.switchTo(id, { ...e, cria: (c) => m({ ...c, progresso: e.progresso, limiar: e.limiar }) });
      },
    };
  }
})().start();

// Um erro no meio do quadro mataria o laço do Phaser e o jogo ficaria congelado com os menus vivos.
// Aqui ele aparece no console e o quadro seguinte acontece normalmente.
function seguraLaco(game) {
  let passo = game.step.bind(game),
    visto = ``;
  game.step = (t, d) => {
    try {
      passo(t, d);
    } catch (e) {
      let m = String(e?.stack ?? e);
      m !== visto && ((visto = m), setTimeout(() => {
        throw e;
      }));
    }
  };
}
/* ---------- Tela cheia e instalação no celular ---------- */
// Visto só ao abrir: depois, a tela cheia do navegador também responde `fullscreen`.
const ABRIU_INSTALADO = navigator.standalone === !0 || [`fullscreen`, `standalone`].some((m) => window.matchMedia(`(display-mode: ${m})`).matches),
  INSTALADO = () => ABRIU_INSTALADO;
// Só funciona dentro de um toque. O iPhone não deixa o site pedir tela cheia: lá, só com o jogo instalado.
function telaCheia() {
  if (!TOQUE || INSTALADO() || document.fullscreenElement) return;
  document.documentElement
    .requestFullscreen?.({ navigationUI: `hide` })
    .then(() => window.screen.orientation?.lock?.(`landscape`))
    .catch(() => {});
}
// O Chrome só entrega o pedido de instalação depois de uns 30 s de uso; por isso ele também aparece na pausa.
async function pedeInstalacao() {
  let pedido = window.pedidoInstalar;
  window.pedidoInstalar = null;
  pedido?.prompt();
  await pedido?.userChoice;
}
const podeInstalar = () => !!window.pedidoInstalar && !INSTALADO();
// Versão publicada no site. Sem internet, ou aberto do disco, devolve nulo.
async function versaoDoSite() {
  if (!window.VERSAO_JOGO || !location.protocol.startsWith(`http`)) return null;
  try {
    let r = await fetch(`sw.js`, { cache: `no-store` }),
      v = r.ok && /VERSAO = "([^"]+)"/.exec(await r.text())?.[1];
    return v || null;
  } catch {
    return null;
  }
}
// Baixa o jogo novo, põe no lugar da cópia guardada e recarrega. O progresso fica no localStorage e não é tocado.
async function atualizaJogo(versao) {
  let url = new URL(`jogar.html`, location.href).href,
    // o `?v=` faz o sw.js deixar o pedido ir ao site e fura o cache dele
    r = await fetch(`${url}?v=${versao}`, { cache: `no-store`, signal: AbortSignal.timeout?.(9e4) });
  if (!r.ok) throw Error(`site respondeu ${r.status}`);
  let novo = await r.blob();
  if (!(await novo.text()).includes(`VERSAO_JOGO = "${versao}"`)) throw Error(`o site ainda não entregou a versão nova`);
  let resposta = () => new Response(novo, { headers: { "content-type": `text/html; charset=utf-8` } });
  if (window.caches) for (let k of await caches.keys()) k.startsWith(`survivors-hell-`) && (await (await caches.open(k)).put(url, resposta()));
  // sem service worker quem guarda a cópia é o cache comum do navegador
  navigator.serviceWorker?.controller || (await fetch(url, { cache: `reload` }));
  location.reload();
}
// Linha discreta na tela de entrada: abre a instalação ou, enquanto o navegador não deixa, ensina o caminho.
// Créditos na tela de entrada: as licenças do Wesnoth e do LPC pedem o nome dos autores à vista de quem joga.
// A lista completa, peça por peça, está em CREDITOS.md.
const CREDITOS = [
  [`Heróis e moradores do Vale`, `Francisco Muñoz (fmunoz), Richard Kettering (Jetrel), Emilien Rotival (LordBob), Hogne Håskjold (frame), J. W. Bjerk (Eleazar), James Woo (Pickslide), Kathrin Polikeit (Kitty), Lari Nieminen (zookeeper), Neoriceisgood, Pekka Aikio (pekka), Phil Barber (thespaceinvader), Timo Honkasalo (Sgt. Groovy) e a equipe de arte do projeto`, `Battle for Wesnoth, licença GNU GPL v2 ou posterior, recoloridos para este jogo`, `https://github.com/wesnoth/wesnoth`],
  [`Pisos, muros, árvores e móveis`, `Eliza Wyatt (DeathsDarling), Lanea Zimmerman (Sharm), Hyptosis, Demetrius, bluecarrot16, YuriNikolai`, `Liberated Pixel Cup, licença OGA-BY 3.0, recoloridos para este jogo`, `https://github.com/ElizaWy/LPC`],
  [`Casas e poço do Vale`, `Voxmill`, `uso livre em jogos; proibido redistribuir as artes soltas`, `https://voxmill.itch.io/free-village-tileset-sampler`],
  [`Castelo: cenário, chefes, inimigos e moradores`, `Luis Zuno (Ansimuz)`, `domínio público (CC0)`, `https://ansimuz.itch.io/gothicvania-patreon-collection`],
  [`Itens, estátuas e portões`, `Dungeon Crawl Stone Soup`, `domínio público (CC0)`, `https://github.com/crawl/tiles`],
  [`Goblin, cogumelo, esqueleto e olho voador`, `LuizMelo`, `domínio público (CC0)`, `https://luizmelo.itch.io/monsters-creatures-fantasy`],
  [`Ícones dos botões`, `Lorc, Delapouite e outros autores do Game-icons.net`, `CC BY 3.0`, `https://game-icons.net`],
  [`Letras`, `The Cinzel Project Authors, Rodrigo Fuenzalida, Nicolas Massi`, `SIL Open Font License 1.1`, `https://openfontlicense.org`],
];
function linhaCreditos() {
  const painel = Z(
    `div`,
    { class: `creditos-painel`, hidden: `` },
    Z(`h2`, {}, `Créditos das artes`),
    ...CREDITOS.map(([oque, quem, licenca, link]) => Z(`p`, {}, Z(`b`, {}, oque), quem, Z(`small`, {}, licenca), Z(`a`, { href: link, target: `_blank`, rel: `noopener` }, `Ver a origem`))),
    Z(`button`, { class: `btn`, type: `button`, onclick: () => (painel.hidden = !0) }, `Voltar`),
  );
  return Z(`div`, { class: `creditos` }, Z(`button`, { type: `button`, onclick: () => ((painel.hidden = !1), painel.scrollTo(0, 0)) }, `Créditos`), painel);
}
function linhaInstalar() {
  let el = Z(`div`, { class: `instalar` }),
    ua = navigator.userAgent,
    iphone = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === `MacIntel` && navigator.maxTouchPoints > 1),
    // navegador de dentro de outro aplicativo (Instagram, WhatsApp...) não instala nada
    embutido = /; wv\)|FBAN|FBAV|Instagram/.test(ua),
    pinta = () => {
      if (INSTALADO() || !location.protocol.startsWith(`http`)) return;
      if (podeInstalar())
        el.replaceChildren(
          Z(
            `button`,
            {
              type: `button`,
              onclick: async (e) => {
                e.stopPropagation();
                await pedeInstalacao();
                el.replaceChildren();
              },
            },
            TOQUE ? `Instalar no celular` : `Instalar o jogo`,
          ),
        );
      else if (embutido) el.textContent = `Para instalar: abra este endereço no ${iphone ? `Safari` : `Chrome`}`;
      else if (iphone) el.textContent = `Para instalar: Compartilhar → Adicionar à Tela de Início`;
      else if (TOQUE) el.textContent = `Para instalar: menu ⋮ do Chrome → Adicionar à tela inicial → Instalar`;
    };
  (pinta(), window.addEventListener(`instalavel`, pinta));
  return el;
}

/* ---------- Configurações e jogos salvos ---------- */
function aplicaPrefs() {
  let c = document.documentElement.classList;
  (c.toggle(`canhoto`, CANHOTO), c.toggle(`botao-p`, TAM_BOTAO === 0), c.toggle(`botao-g`, TAM_BOTAO === 2));
}
// Painel por cima de tudo: na tela de entrada fica no corpo da página; no jogo, é um menu comum, que segura o herói.
function painelLivre(titulo, onClose) {
  let entrada = document.querySelector(`#title-screen:not(.out)`),
    q = { wide: !0, onClose },
    p = entrada ? aa(document.body, titulo, q) : JOGO.ui.open(titulo, q);
  entrada && p.root.classList.add(`na-entrada`);
  return p;
}
// Guarda o perfil e o ponto da partida em andamento, se houver uma.
function salvaAgora(cena) {
  cena?.salvaJa?.();
  return JOGO.save.save(JOGO.store.getProfile());
}
// Troca o slot em uso e reabre o jogo já nele. Daqui em diante, a partida antiga não escreve mais nada.
function vaiParaSlot(n) {
  JOGO.save.trava = !0;
  try {
    (localStorage.setItem(`survivors:slot`, String(n)), sessionStorage.setItem(`survivors:direto`, `1`));
  } catch {}
  location.reload();
}
const gravaSlot = (n, perfil) => new _(g(), chaveSlot(n)).save(perfil),
  quando = (ms) => (ms ? new Date(ms).toLocaleString(`pt-BR`, { day: `2-digit`, month: `2-digit`, hour: `2-digit`, minute: `2-digit` }) : ``),
  resumoSlot = (q) => [`${nr[q.classId]?.name ?? ``} · nível ${q.profileLevel}`, q.bestWave ? `horda ${q.bestWave}` : ``, quando(q.salvoEm)].filter(Boolean).join(` · `),
  nomeSlot = (n, q) => q?.nome || `Jogo ${n}`;
// Os dez jogos salvos: jogar, começar um novo, copiar o progresso de agora para outro slot e excluir.
function abreJogos({ cena, onClose } = {}) {
  let p = painelLivre(`Jogos salvos`, onClose),
    aviso = Z(`p`, { class: `cfg-aviso`, role: `status` }, `O jogo salva sozinho no slot em uso. O banco da conta é o mesmo em todos.`),
    lista = Z(`div`, { class: `slots` }),
    diz = (t) => (aviso.textContent = t),
    pergunta = (t, ok) => ocMini(document.body, t, ok),
    pinta = () => {
      let atual = slotAtual(),
        eu = leSlot(atual);
      lista.replaceChildren(
        ...Array.from({ length: SLOTS }, (_, i) => {
          let n = i + 1,
            q = leSlot(n),
            uso = n === atual,
            ruim = slotEstragado(n),
            resgate = g()?.getItem(chaveResgate(chaveSlot(n))),
            joga = () => {
              if (uso) return void p.close();
              (salvaAgora(cena), vaiParaSlot(n));
            },
            copia = async () => {
              if (q && !(await pergunta(`Trocar "${nomeSlot(n, q)}" (${resumoSlot(q)}) pelo progresso de agora? O que está nesse slot se perde.`, `Substituir`))) return;
              salvaAgora(cena);
              if (ruim && !(await pergunta(`O slot ${n} tem um jogo que não abriu. Trocar pelo progresso de agora?`, `Substituir`))) return;
              let ok = gravaSlot(n, semBancoDaConta(JOGO.store.getProfile()));
              (pinta(), diz(ok.ok ? `Progresso copiado para o slot ${n}. A cópia não guarda itens no banco da conta. Você continua no slot ${atual}.` : ok.message));
            },
            apaga = async () => {
              if (!(await pergunta(`Excluir "${nomeSlot(n, q)}" (${resumoSlot(q)})? Não dá para desfazer.`, `Excluir`))) return;
              uso && (JOGO.save.trava = !0);
              for (let k of [chaveSlot(n), chaveCopia(chaveSlot(n)), chaveResgate(chaveSlot(n))]) g()?.removeItem(k);
              if (uso) return location.reload();
              (pinta(), diz(`Slot ${n} excluído.`));
            };
          return Z(
            `div`,
            { class: `slot-jogo${uso ? ` em-uso` : ``}${q ? `` : ` vago`}` },
            Z(`b`, { class: `num` }, String(n)),
            q ? heroEl(q.classId, q.gender[0], 0.75) : ``,
            Z(`span`, { class: `quem` }, Z(`strong`, {}, q ? nomeSlot(n, q) : ruim ? `Não abriu` : `Vazio`), q ? Z(`small`, {}, resumoSlot(q)) : ruim ? Z(`small`, {}, `Tente abrir: o jogo volta para a última cópia boa.`) : ``),
            Z(
              `span`,
              { class: `acoes` },
              uso && eu ? ia(`Salvar agora`, () => {
                let ok = salvaAgora(cena);
                (pinta(), diz(ok.ok ? `Progresso salvo no slot ${n}.` : ok.message));
              }, `ghost`) : ``,
              !uso && eu ? ia(`Salvar aqui`, copia, `ghost`) : ``,
              resgate ? ia(`Baixar resgate`, () => (baixaTexto(resgate, `survivors-hell-resgate-${n}.json`), diz(`Baixamos o arquivo do jogo que não abriu.`)), `ghost`) : ``,
              q ? ia(`Excluir`, apaga, `ghost btn-danger`) : ``,
              ia(uso ? (q ? `Em uso` : `Novo jogo`) : q ? `Jogar` : ruim ? `Tentar abrir` : `Novo jogo`, joga, uso && q ? `ghost` : `primary`, uso && !!q),
            ),
          );
        }),
      );
    };
  (pinta(), p.body.append(aviso, lista));
}
function baixaTexto(texto, nome) {
  let url = URL.createObjectURL(new Blob([texto], { type: `application/json` })),
    a = Z(`a`, { href: url, download: nome });
  (document.body.append(a), a.click(), a.remove(), setTimeout(() => URL.revokeObjectURL(url), 5000));
}
// Cópia do progresso em arquivo, para levar a outro aparelho.
const baixaCopia = () => baixaTexto(textoSelado({ ...JOGO.store.getProfile(), salvoEm: Date.now(), de: carimbo() }), `survivors-hell-slot-${slotAtual()}.json`);
function restauraCopia(diz) {
  let i = Z(`input`, { type: `file`, accept: `.json,application/json` });
  i.addEventListener(`change`, async () => {
    let texto = (await i.files[0]?.text()) ?? ``,
      q = lePerfil(texto, tr);
    if (!q.ok || !q.value.gender) return diz(q.code === `old-version` ? `Esta cópia é de antes do recomeço do jogo e não abre mais.` : `Este arquivo não é uma cópia do Survivors Hell.`);
    if (!seloCerto(texto)) return diz(`Este arquivo foi alterado depois de baixado e não abre.`);
    let { de } = JSON.parse(texto);
    let n = slotAtual(),
      tem = leSlot(n);
    if (tem && !(await ocMini(document.body, `Trocar "${nomeSlot(n, tem)}" (${resumoSlot(tem)}) pela cópia (${resumoSlot(q.value)})? O progresso de agora se perde.`, `Restaurar`))) return;
    let outros = Array.from({ length: SLOTS }, (_, i) => (i + 1 === n ? null : leSlot(i + 1))).filter(Boolean),
      porque = q.value.semConta ? null : (copiaSuspeita(q.value, outros) ?? (deCasa(de) ? null : `fora`));
    if (porque && !(await ocMini(document.body, `${porque === `repetida` ? `Este personagem já está em outro slot` : porque === `fora` ? `Esta cópia veio de outro aparelho` : `Esta cópia é de antes da última vez que você usou o banco da conta`}. Para não duplicar itens, ela vai poder retirar do banco da conta, mas não guardar nele. Restaurar assim?`, `Restaurar`))) return;
    porque || q.value.semConta || deCasa(de, !0);
    gravaSlot(n, porque ? semBancoDaConta(q.value) : q.value);
    vaiParaSlot(n);
  });
  i.click();
}
function abreConfig({ cena, onClose } = {}) {
  let p = painelLivre(`Configurações`, () => onClose?.()),
    entrada = p.root.classList.contains(`na-entrada`),
    n = slotAtual(),
    eu = JOGO.store.getProfile(),
    tem = !!eu.gender,
    aviso = Z(`p`, { class: `cfg-aviso`, role: `status` }, `O progresso fica guardado neste aparelho. Baixe uma cópia para levar a outro.`),
    diz = (t) => (aviso.textContent = t),
    // escolha: rótulo e opções; a marcada fica em ouro
    escolha = (nome, opcoes, qual, muda) => {
      let el = Z(`span`, { class: `cfg-ops`, role: `group`, "aria-label": nome }),
        pinta = (q) => el.replaceChildren(...opcoes.map((t, i) => Z(`button`, { type: `button`, class: i === q ? `on` : ``, "aria-pressed": String(i === q), onclick: () => (muda(i), pinta(i)) }, t)));
      pinta(qual);
      return Z(`div`, { class: `cfg-linha` }, Z(`span`, {}, nome), el);
    },
    sn = (nome, valor, muda) => escolha(nome, [`Não`, `Sim`], valor ? 1 : 0, (i) => muda(!!i)),
    nome = Z(`input`, { type: `text`, maxlength: `18`, value: eu.nome || ``, placeholder: `Jogo ${n}`, "aria-label": `Nome deste jogo`, autocomplete: `off` });
  nome.addEventListener(`change`, () => (JOGO.store.update((t) => ({ ...t, nome: nome.value.trim() })), diz(`Nome guardado.`)));
  // as teclas do nome não podem mexer no jogo
  for (let t of [`keydown`, `keyup`]) nome.addEventListener(t, (ev) => ev.key !== `Escape` && ev.stopPropagation());
  p.body.append(
    Z(`h3`, {}, `Conta`),
    tem
      ? Z(`div`, { class: `cfg-conta` }, heroEl(eu.classId, eu.gender[0], 1), Z(`span`, {}, nome, Z(`small`, {}, `Slot ${n} · ${nr[eu.classId].name} · nível ${eu.profileLevel}`)))
      : Z(`p`, {}, `O slot ${n} ainda está vazio.`),
    Z(
      `div`,
      { class: `cfg-botoes` },
      ia(`Jogos salvos`, () => {
        let volta = onClose;
        ((onClose = null), p.close(), abreJogos({ cena, onClose: volta }));
      }, `primary`),
      tem ? ia(`Salvar agora`, () => {
        let ok = salvaAgora(cena);
        diz(ok.ok ? `Progresso salvo no slot ${n}.` : ok.message);
      }, `ghost`) : ``,
      tem ? ia(`Baixar cópia`, () => (baixaCopia(), diz(`Cópia baixada.`)), `ghost`) : ``,
      ia(`Restaurar cópia`, () => restauraCopia(diz), `ghost`),
    ),
    aviso,
    Z(`h3`, {}, `Som`),
    escolha(`Volume dos sons`, [`Mudo`, `Baixo`, `Médio`, `Alto`], volumeSom(), (i) => (poeVolume(i), setTimeout(toca, 80, `moeda`))),
    Z(`h3`, {}, `Imagem`),
    sn(`Economia de bateria`, DESEMPENHO, (q) => ((DESEMPENHO = q), guardaPref(`survivors:desempenho`, q), JOGO.game && ajustaTela(JOGO.game))),
    sn(`Mostrar FPS`, MOSTRA_MS, (q) => ((MOSTRA_MS = q), guardaPref(`survivors:ms`, q))),
    sn(`Tremor da tela`, !SEM_TREMOR, (q) => ((SEM_TREMOR = !q), guardaPref(`survivors:sem-tremor`, !q))),
    ...(TOQUE
      ? [
          Z(`h3`, {}, `Botões`),
          escolha(`Tamanho`, [`Pequeno`, `Médio`, `Grande`], TAM_BOTAO, (i) => ((TAM_BOTAO = i), guardaPref(`survivors:botao-p`, i === 0), guardaPref(`survivors:botao-g`, i === 2), aplicaPrefs())),
          escolha(`Ações do lado`, [`Direito`, `Esquerdo`], CANHOTO ? 1 : 0, (i) => ((CANHOTO = !!i), guardaPref(`survivors:canhoto`, CANHOTO), aplicaPrefs())),
        ]
      : []),
    window.VERSAO_JOGO ? Z(`p`, { class: `cfg-versao` }, `Versão ${window.VERSAO_JOGO}`) : ``,
  );
}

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
  setMeta(`og:image`, `assets/ui/logo.png`, `property`);
  setMeta(`og:title`, `Survivors Hell`, `property`);
  setMeta(`description`, `Sobreviva ao inferno: classes, habilidades e chefes.`);


  if (TOQUE) document.documentElement.classList.add(`toque`);
  // altura que se vê de verdade: no celular, `vh` conta também o pedaço atrás da barra do navegador
  let medeTela = () => {
    let v = window.visualViewport;
    document.documentElement.style.setProperty(`--alt`, `${Math.round(v ? v.height * v.scale : innerHeight)}px`);
  };
  medeTela();
  window.addEventListener(`resize`, medeTela);
  window.visualViewport?.addEventListener(`resize`, medeTela);
  // a arte com o nome do jogo aparece inteira; atrás, a mesma arte desfocada enche a tela
  let slot = slotAtual(),
    salvo = leSlot(slot),
    direto = !1;
  try {
    // o jogador acabou de escolher um jogo salvo: entra nele sem parar aqui
    ((direto = sessionStorage.getItem(`survivors:direto`) === `1`), sessionStorage.removeItem(`survivors:direto`));
  } catch {}
  (aplicaPrefs(), preparaSom());
  const screen = Z(
    `div`,
    { id: `title-screen` },
    Z(`div`, { class: `fundo`, style: `background-image:url(assets/ui/logo.png)` }),
    Z(`div`, { class: `brasas` }, ...Array.from({ length: 22 }, (_, i) => Z(`i`, { style: `left:${(i * 37 + 11) % 100}%;animation-delay:${-((i * 1.7) % 9)}s;animation-duration:${6 + (i % 5)}s;--dx:${((i * 53) % 90) - 45}px` }))),
    Z(`h1`, { class: `arte`, style: `background-image:url(assets/ui/logo.png)` }, Z(`span`, {}, `Survivors Hell`)),
    Z(
      `div`,
      { class: `entrada` },
      Z(`button`, { class: `btn btn-primary start`, type: `button` }, salvo ? `Continuar` : `Jogar`),
      Z(`small`, {}, salvo ? `${nomeSlot(slot, salvo)} · ${nr[salvo.classId]?.name ?? ``} · nível ${salvo.profileLevel}${salvo.bestWave ? ` · horda ${salvo.bestWave}` : ``}` : TOQUE ? `Deite o celular para ver mais da arena` : `ou aperte Enter`),
      Z(`div`, { class: `atalhos` }, Z(`button`, { type: `button`, onclick: () => abreJogos() }, `Jogos salvos`), Z(`button`, { type: `button`, onclick: () => abreConfig() }, `Configurações`)),
      RECOMECOU ? Z(`p`, { class: `aviso-save`, role: `alert` }, `O jogo recomeçou do zero: os jogos salvos, o banco da conta e as classes liberadas foram apagados. Todos começam de novo, juntos.`) : ``,
      JOGO.save.lastWarning ? Z(`p`, { class: `aviso-save`, role: `alert` }, JOGO.save.lastWarning) : ``,
      Z(`div`, { class: `versao` }),
      linhaInstalar(),
      linhaCreditos(),
    ),
  );
  document.body.appendChild(screen);
  // Com versão nova no site, o botão vira "Atualizar". Se a troca falhar, ele volta a abrir o jogo que está aqui.
  let nova = null,
    trocando = !1;
  const botao = screen.querySelector(`.start`),
    aviso = screen.querySelector(`.entrada > small`),
    emDia = screen.querySelector(`.versao`),
    textos = [botao.textContent, aviso.textContent],
    escreve = (b, t) => ((botao.textContent = b), (aviso.textContent = t));
  const confere = async () => {
    let v = await versaoDoSite();
    if (!v || trocando || screen.classList.contains(`out`)) return;
    emDia.textContent = v === window.VERSAO_JOGO ? `✓ Você está na versão mais nova` : ``;
    if (v === window.VERSAO_JOGO) return;
    nova = v;
    escreve(`Atualizar`, `Saiu uma versão nova. Seu progresso continua.`);
  };
  const troca = async () => {
    trocando = !0;
    botao.disabled = !0;
    escreve(`Atualizando…`, `Baixando a versão nova`);
    try {
      await atualizaJogo(nova);
    } catch {
      nova = null;
      trocando = botao.disabled = !1;
      escreve(textos[0], `Não deu para atualizar agora. Jogue assim e tente mais tarde.`);
    }
  };
  confere();
  const aoVoltar = () => document.hidden || nova || confere();
  document.addEventListener(`visibilitychange`, aoVoltar);
  const start = () => {
    if (trocando || screen.classList.contains(`out`)) return;
    if (nova) return void troca();
    screen.classList.add(`out`);
    NA_ENTRADA = !1;
    window.dispatchEvent(new Event(`entrou`));
    telaCheia();
    navigator.storage?.persist?.().catch(() => {}); // pede para o navegador não apagar o progresso
    setTimeout(() => screen.remove(), 500);
    window.removeEventListener(`keydown`, onKey);
    document.removeEventListener(`visibilitychange`, aoVoltar);
  };
  const onKey = (e) => {
    if ((e.key === `Enter` || e.key === ` `) && !e.target.closest?.(`.instalar,.creditos,.atalhos,.na-entrada`) && !document.querySelector(`.na-entrada`)) start();
  };
  screen.querySelector(`.start`).addEventListener(`click`, start);
  window.addEventListener(`keydown`, onKey);
  if (direto) {
    start();
    // a tela cheia só pode ser pedida dentro de um toque
    TOQUE && window.addEventListener(`pointerup`, telaCheia, { once: !0 });
  }
})();
