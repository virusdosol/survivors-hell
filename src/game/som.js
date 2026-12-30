// Sons do jogo, feitos na hora com osciladores e ruído (WebAudio): nenhum arquivo, nenhuma licença.
// `toca(nome)` toca uma receita de SONS; `criaOuvido()` compara a simulação com a do quadro anterior e toca o que mudou,
// de modo que a simulação não sabe que existe som. Sem WebAudio (ou no Node) tudo aqui vira nada.
const CHAVE = `survivors:som`,
  VOLUMES = [0, 0.3, 0.6, 1],
  MAX_VOZES = 28;
let ctx = null,
  saida = null,
  ruido = null,
  nivel = 2,
  vozes = 0;
const ultimo = {};
try {
  let v = localStorage.getItem(CHAVE);
  v !== null && VOLUMES[+v] !== undefined && (nivel = +v);
} catch {}

// Cada som é uma lista de camadas. o = onda (`ruido` = chiado), f = de/até em Hz, t = duração, v = volume, em = atraso,
// q = largura do filtro do chiado, sobe = ataque. `cada` = intervalo mínimo entre dois iguais; `varia` = desafinação ao acaso.
export const SONS = {
  // interface
  clique: { cada: 0.04, c: [{ o: `triangle`, f: [520, 380], t: 0.05, v: 0.16 }] },
  abre: { cada: 0.1, c: [{ o: `ruido`, f: [500, 1500], t: 0.14, v: 0.09, q: 0.8 }, { o: `triangle`, f: [220, 330], t: 0.12, v: 0.1 }] },
  fecha: { cada: 0.1, c: [{ o: `ruido`, f: [1300, 400], t: 0.12, v: 0.08, q: 0.8 }, { o: `triangle`, f: [300, 190], t: 0.1, v: 0.09 }] },
  erro: { cada: 0.2, c: [{ o: `square`, f: [150, 120], t: 0.09, v: 0.09 }, { o: `square`, f: [120, 95], t: 0.13, v: 0.09, em: 0.1 }] },
  certo: { cada: 0.15, c: [{ o: `triangle`, f: [523, 523], t: 0.09, v: 0.13 }, { o: `triangle`, f: [784, 784], t: 0.16, v: 0.13, em: 0.07 }] },
  // as seis pedras que cantam no Vale
  nota0: { cada: 0.05, c: [{ o: `sine`, f: [294, 294], t: 0.5, v: 0.16 }, { o: `triangle`, f: [588, 588], t: 0.28, v: 0.05 }] },
  nota1: { cada: 0.05, c: [{ o: `sine`, f: [330, 330], t: 0.5, v: 0.16 }, { o: `triangle`, f: [660, 660], t: 0.28, v: 0.05 }] },
  nota2: { cada: 0.05, c: [{ o: `sine`, f: [392, 392], t: 0.5, v: 0.16 }, { o: `triangle`, f: [784, 784], t: 0.28, v: 0.05 }] },
  nota3: { cada: 0.05, c: [{ o: `sine`, f: [440, 440], t: 0.5, v: 0.16 }, { o: `triangle`, f: [880, 880], t: 0.28, v: 0.05 }] },
  nota4: { cada: 0.05, c: [{ o: `sine`, f: [523, 523], t: 0.5, v: 0.16 }, { o: `triangle`, f: [1046, 1046], t: 0.28, v: 0.05 }] },
  nota5: { cada: 0.05, c: [{ o: `sine`, f: [587, 587], t: 0.5, v: 0.16 }, { o: `triangle`, f: [1174, 1174], t: 0.28, v: 0.05 }] },
  equipa: { cada: 0.12, c: [{ o: `ruido`, f: [3200, 1800], t: 0.07, v: 0.16, q: 3 }, { o: `triangle`, f: [310, 240], t: 0.12, v: 0.14 }] },
  moeda: { cada: 0.06, varia: 0.04, c: [{ o: `square`, f: [988, 988], t: 0.04, v: 0.045 }, { o: `square`, f: [1319, 1319], t: 0.11, v: 0.045, em: 0.04 }] },
  // coleta e crescimento
  item: { cada: 0.12, c: [{ o: `triangle`, f: [440, 440], t: 0.08, v: 0.16 }, { o: `triangle`, f: [660, 660], t: 0.08, v: 0.16, em: 0.07 }, { o: `triangle`, f: [880, 880], t: 0.2, v: 0.16, em: 0.14 }] },
  alma: { cada: 0.12, c: [{ o: `sine`, f: [330, 660], t: 0.4, v: 0.16, sobe: 0.08 }, { o: `sine`, f: [495, 990], t: 0.4, v: 0.09, em: 0.06, sobe: 0.08 }] },
  bonus: { cada: 0.12, c: [{ o: `triangle`, f: [392, 784], t: 0.16, v: 0.18 }, { o: `sine`, f: [784, 1175], t: 0.22, v: 0.1, em: 0.08 }] },
  nivel: { cada: 0.3, c: [392, 494, 587, 784].map((f, i) => ({ o: `triangle`, f: [f, f], t: 0.12 + i * 0.08, v: 0.17, em: i * 0.075 })) },
  festa: { cada: 2, c: [[392, 0], [523, 0.13], [659, 0.26], [784, 0.39], [659, 0.56], [784, 0.69], [1047, 0.69]].flatMap(([f, em], i) => [{ o: `sawtooth`, f: [f, f], t: i > 4 ? 1.1 : 0.2, v: 0.075, em, sobe: 0.015 }, { o: `triangle`, f: [f / 2, f / 2], t: i > 4 ? 1.1 : 0.2, v: 0.09, em, sobe: 0.015 }]) },
  descobre: { cada: 0.4, c: [294, 370, 440, 587, 740].map((f, i) => ({ o: `triangle`, f: [f, f], t: 0.18 + i * 0.09, v: 0.15, em: i * 0.1 })) },
  // herói
  lamina: { cada: 0.09, varia: 0.12, c: [{ o: `ruido`, f: [2600, 700], t: 0.12, v: 0.075, q: 1.4 }] },
  foice: { cada: 0.09, varia: 0.1, c: [{ o: `ruido`, f: [1500, 420], t: 0.18, v: 0.085, q: 1.6 }] },
  disparo: { cada: 0.09, varia: 0.1, c: [{ o: `triangle`, f: [760, 260], t: 0.12, v: 0.075 }, { o: `ruido`, f: [3000, 1500], t: 0.06, v: 0.03, q: 1 }] },
  acerto: { cada: 0.07, varia: 0.18, c: [{ o: `ruido`, f: [900, 240], t: 0.07, v: 0.1, q: 0.9 }] },
// o "vuush": o ar sobe de repente, passa pelo ouvido e some atrás do herói
  esquiva: { cada: 0.1, varia: 0.07, c: [{ o: `ruido`, f: [380, 2900], t: 0.17, v: 0.3, q: 0.9, sobe: 0.1 }, { o: `ruido`, f: [2900, 420], t: 0.3, v: 0.26, q: 0.8, em: 0.11, sobe: 0.03 }, { o: `sine`, f: [130, 60], t: 0.2, v: 0.12, sobe: 0.04 }] },
  // passos, um por tipo de chão. Baixos de propósito: são ouvidos o tempo todo
  "passo-grama": { cada: 0.14, varia: 0.12, c: [{ o: `ruido`, tipo: `lowpass`, f: [850, 420], t: 0.11, v: 0.07, q: 0.5, sobe: 0.03 }, { o: `sine`, f: [110, 75], t: 0.07, v: 0.04, sobe: 0.012 }] },
  "passo-pedra": { cada: 0.14, varia: 0.07, c: [{ o: `ruido`, tipo: `lowpass`, f: [700, 380], t: 0.06, v: 0.06, q: 0.5, sobe: 0.012 }, { o: `sine`, f: [150, 95], t: 0.07, v: 0.065, sobe: 0.01 }] },
  "passo-terra": { cada: 0.14, varia: 0.1, c: [{ o: `ruido`, tipo: `lowpass`, f: [430, 200], t: 0.09, v: 0.08, q: 0.5, sobe: 0.018 }, { o: `sine`, f: [105, 65], t: 0.07, v: 0.055, sobe: 0.012 }] },
  "passo-areia": { cada: 0.14, varia: 0.12, c: [{ o: `ruido`, tipo: `lowpass`, f: [650, 1000], t: 0.13, v: 0.055, q: 0.5, sobe: 0.045 }] },
  "passo-neve": { cada: 0.14, varia: 0.1, c: [{ o: `ruido`, tipo: `lowpass`, f: [700, 1100], t: 0.09, v: 0.07, q: 0.7, sobe: 0.025 }, { o: `ruido`, tipo: `lowpass`, f: [950, 550], t: 0.07, v: 0.045, q: 0.7, em: 0.055, sobe: 0.015 }] },
  "passo-agua": { cada: 0.14, varia: 0.14, c: [{ o: `ruido`, f: [450, 1000], t: 0.15, v: 0.075, q: 0.7, sobe: 0.04 }, { o: `sine`, f: [280, 480], t: 0.07, v: 0.025, em: 0.03, sobe: 0.02 }] },
  "passo-tapete": { cada: 0.14, varia: 0.1, c: [{ o: `ruido`, tipo: `lowpass`, f: [260, 140], t: 0.08, v: 0.13, q: 0.5, sobe: 0.018 }] },
  // cascos: cada receita é uma batida dupla ("tocotó"), seca na pedra e surda na terra
  "casco-duro": { cada: 0.14, varia: 0.06, c: [{ o: `sine`, f: [430, 260], t: 0.06, v: 0.075, sobe: 0.01 }, { o: `ruido`, tipo: `lowpass`, f: [1000, 500], t: 0.04, v: 0.06, q: 0.6, sobe: 0.008 }, { o: `sine`, f: [350, 210], t: 0.06, v: 0.065, em: 0.1, sobe: 0.01 }, { o: `ruido`, tipo: `lowpass`, f: [850, 420], t: 0.04, v: 0.05, q: 0.6, em: 0.1, sobe: 0.008 }] },
  "casco-macio": { cada: 0.12, varia: 0.09, c: [{ o: `sine`, f: [170, 75], t: 0.08, v: 0.156 }, { o: `ruido`, f: [700, 260], t: 0.05, v: 0.096, q: 0.8 }, { o: `sine`, f: [140, 65], t: 0.08, v: 0.132, em: 0.1 }, { o: `ruido`, f: [560, 220], t: 0.05, v: 0.078, q: 0.8, em: 0.1 }] },
  "casco-galope": { cada: 0.2, varia: 0.06, c: [0, 0.075, 0.15].flatMap((em, i) => [{ o: `sine`, f: [340 - i * 50, 180], t: 0.06, v: 0.055, em, sobe: 0.01 }, { o: `sine`, f: [165, 70], t: 0.08, v: 0.12, em }, { o: `ruido`, tipo: `lowpass`, f: [800, 400], t: 0.04, v: 0.04, q: 0.6, em, sobe: 0.008 }]) },
  mergulho: { cada: 0.25, varia: 0.12, c: [{ o: `ruido`, f: [2400, 380], t: 0.34, v: 0.16, q: 0.7, sobe: 0.02 }, { o: `sine`, f: [420, 130], t: 0.22, v: 0.1, em: 0.03 }] },
  habilidade: { cada: 0.12, c: [{ o: `sawtooth`, f: [150, 420], t: 0.2, v: 0.09 }, { o: `ruido`, f: [500, 2600], t: 0.28, v: 0.12, q: 0.8, sobe: 0.02 }, { o: `sine`, f: [90, 50], t: 0.25, v: 0.24 }] },
  reliquia: { cada: 0.2, c: [{ o: `sine`, f: [220, 880], t: 0.5, v: 0.16, sobe: 0.03 }, { o: `triangle`, f: [330, 1320], t: 0.42, v: 0.08, em: 0.05 }, { o: `ruido`, f: [800, 4200], t: 0.4, v: 0.06, q: 1.2 }] },
  cura: { cada: 0.2, c: [{ o: `sine`, f: [392, 523], t: 0.18, v: 0.18, sobe: 0.02 }, { o: `sine`, f: [523, 784], t: 0.26, v: 0.15, em: 0.12, sobe: 0.02 }] },
  ferido: { cada: 0.12, varia: 0.05, c: [{ o: `sawtooth`, f: [210, 80], t: 0.16, v: 0.16 }, { o: `ruido`, f: [700, 200], t: 0.12, v: 0.2, q: 0.7 }] },
  // luta
  abate: { cada: 0.055, varia: 0.25, c: [{ o: `ruido`, f: [650, 130], t: 0.11, v: 0.11, q: 0.8 }, { o: `triangle`, f: [190, 70], t: 0.09, v: 0.1 }] },
  horda: { cada: 0.5, c: [{ o: `sawtooth`, f: [147, 147], t: 0.5, v: 0.07, sobe: 0.05 }, { o: `sawtooth`, f: [220, 220], t: 0.55, v: 0.06, em: 0.16, sobe: 0.05 }] },
  chefe: { cada: 0.8, c: [{ o: `sawtooth`, f: [73, 55], t: 1.1, v: 0.2, sobe: 0.06 }, { o: `sawtooth`, f: [77, 58], t: 1.1, v: 0.14, sobe: 0.06 }, { o: `ruido`, f: [220, 90], t: 1, v: 0.24, q: 0.7, sobe: 0.05 }] },
  fase: { cada: 0.6, c: [{ o: `sawtooth`, f: [110, 65], t: 0.7, v: 0.18, sobe: 0.03 }, { o: `ruido`, f: [1400, 160], t: 0.6, v: 0.18, q: 0.7 }] },
  vitoria: { cada: 1, c: [294, 370, 440, 587, 587].map((f, i) => ({ o: `sawtooth`, f: [f, f], t: i > 2 ? 0.7 : 0.16, v: 0.08, em: [0, 0.14, 0.28, 0.42, 0.42][i], sobe: 0.015 })) },
  morte: { cada: 1, c: [{ o: `sawtooth`, f: [196, 185], t: 0.4, v: 0.13 }, { o: `sawtooth`, f: [156, 147], t: 0.45, v: 0.13, em: 0.32 }, { o: `sawtooth`, f: [117, 73], t: 1.1, v: 0.15, em: 0.68 }] },
};

function liga() {
  if (ctx || !nivel) return ctx;
  let AC = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (!AC) return null;
  try {
    ctx = new AC({ latencyHint: `interactive` });
  } catch {
    return null;
  }
  // o compressor segura a soma de muitos sons numa horda cheia, para nunca estourar
  let comp = ctx.createDynamicsCompressor();
  ((comp.threshold.value = -16), (comp.ratio.value = 6), (comp.release.value = 0.16));
  saida = ctx.createGain();
  saida.gain.value = VOLUMES[nivel];
  saida.connect(comp).connect(ctx.destination);
  ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  let d = ruido.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return ctx;
}
// O navegador só deixa sair som depois de um toque ou tecla; o iPhone também suspende quando o jogo sai da tela.
function acorda() {
  document.hidden || (liga()?.state === `suspended` && ctx.resume().catch(() => {}));
}
export function preparaSom() {
  for (let t of [`pointerdown`, `pointerup`, `touchend`, `click`, `keydown`]) window.addEventListener(t, acorda, { capture: !0, passive: !0 });
  document.addEventListener(`visibilitychange`, () => (document.hidden ? ctx?.suspend().catch(() => {}) : acorda()));
  // todo botão e todo item dos menus responde ao clique do mesmo jeito
  document.addEventListener(
    `click`,
    (ev) => {
      let b = ev.target.closest?.(`button,[role=button],.slot:not(.slot-empty)`);
      b && !b.disabled && !b.closest(`.controles`) && toca(`clique`);
    },
    !0,
  );
}
export const volumeSom = () => nivel;
export function poeVolume(i) {
  nivel = i;
  try {
    localStorage.setItem(CHAVE, String(i));
  } catch {}
  (acorda(), saida && (saida.gain.value = VOLUMES[i]));
}
export function toca(nome) {
  let s = SONS[nome];
  if (!s || !nivel || !ctx || ctx.state !== `running`) return !1;
  let agora = ctx.currentTime;
  if (agora - (ultimo[nome] ?? -9) < s.cada || vozes + s.c.length > MAX_VOZES) return !1;
  ultimo[nome] = agora;
  let tom = 1 + (Math.random() * 2 - 1) * (s.varia ?? 0);
  for (let c of s.c) {
    let ini = agora + (c.em ?? 0),
      fim = ini + c.t,
      g = ctx.createGain(),
      fonte;
    if (c.o === `ruido`) {
      fonte = ctx.createBufferSource();
      ((fonte.buffer = ruido), (fonte.loop = !0));
      let f = ctx.createBiquadFilter();
      ((f.type = c.tipo ?? `bandpass`), (f.Q.value = c.q ?? 1));
      (f.frequency.setValueAtTime(c.f[0] * tom, ini), f.frequency.exponentialRampToValueAtTime(c.f[1] * tom, fim));
      fonte.connect(f).connect(g);
    } else {
      fonte = ctx.createOscillator();
      fonte.type = c.o;
      (fonte.frequency.setValueAtTime(c.f[0] * tom, ini), fonte.frequency.exponentialRampToValueAtTime(c.f[1] * tom, fim));
      fonte.connect(g);
    }
    (g.gain.setValueAtTime(0.0001, ini), g.gain.exponentialRampToValueAtTime(c.v, ini + (c.sobe ?? 0.004)), g.gain.exponentialRampToValueAtTime(0.0001, fim));
    g.connect(saida);
    vozes++;
    fonte.onended = () => (vozes--, g.disconnect());
    (fonte.start(ini, c.o === `ruido` ? Math.random() * 0.5 : 0), fonte.stop(fim + 0.02));
  }
  return !0;
}

const GOLPE = { arc: `lamina`, lash: `lamina`, sweep: `foice`, bolt: `disparo` },
  EVENTO = { "boss-spawn": `chefe`, "boss-phase": `fase`, "boss-enrage": `fase`, "boss-down": `vitoria`, "wave-start": `horda`, "enemy-killed": `abate`, rito: `chefe`, "rito-pira": `certo`, "rito-erro": `erro`, ferido: `ferido`, bonus: `bonus`, soul: `alma`, "av-negou": `erro`, "av-descobre": `descobre`, "av-agua": `mergulho`, "av-certo": `certo`, "av-nota0": `nota0`, "av-nota1": `nota1`, "av-nota2": `nota2`, "av-nota3": `nota3`, "av-nota4": `nota4`, "av-nota5": `nota5` };
export function criaOuvido() {
  let a = null;
  return {
    evento(ev) {
      EVENTO[ev.type] && toca(EVENTO[ev.type]);
    },
    olha(s) {
      if (!nivel) return void (a = null);
      let p = s.player,
        b = { golpe: p.attackId || 0, dash: p.dashTimer, hab: s.abilityCd, seg: s.segCd, ter: s.terCd, rel: s.relicCd, ouro: s.runCoins, nivel: s.runLevel, vida: p.hp, frascos: s.s?.frascos, fala: s.fala, cds: s.cds ? { ...s.cds } : null, fim: s.ended };
      if (a) {
        let usou = b.hab > a.hab + 0.2 || b.seg > a.seg + 0.2 || b.ter > a.ter + 0.2 || (b.cds && Object.keys(b.cds).some((k) => b.cds[k] > (a.cds?.[k] ?? 0) + 0.2));
        usou ? toca(`habilidade`) : b.golpe !== a.golpe && toca(GOLPE[s.weapon?.kind] ?? `lamina`);
        b.rel > a.rel + 0.2 && toca(`reliquia`);
        b.dash > a.dash + 0.01 && toca(`esquiva`);
        b.ouro > a.ouro && toca(`moeda`);
        b.nivel > a.nivel && toca(`nivel`);
        b.frascos < a.frascos && b.vida > a.vida && toca(`cura`);
        b.fala && b.fala !== a.fala && toca(b.fala.achado ? `descobre` : `abre`);
        b.fim && !a.fim && s.endReason === `death` && toca(`morte`);
        s.enemies.some((m) => m.active && m.flash > 0.06) && toca(`acerto`);
      }
      a = b;
    },
  };
}

// Passos do herói. `anda` recebe a posição de cada quadro e o chão pisado; o som sai a cada tanto de caminho percorrido,
// e por isso acompanha a velocidade. Montado, troca o passo pelo trote (dois tempos) e, correndo, pelo galope (três).
const PASSADA = { pe: 56, trote: 66, galope: 98 },
  DURO = new Set([`pedra`]);
export function criaPassos() {
  let a = null,
    d = 0,
    noAr = !1;
  return {
    anda(x, y, piso, { montado = !1, galope = !1, calado = !1 } = {}) {
      let ant = a;
      a = { x, y };
      if (!ant || !nivel) return;
      let v = Math.hypot(x - ant.x, y - ant.y);
      // sem chão debaixo dos pés, em plena esquiva ou levado de uma sala a outra: nada soa
      if (!piso || calado || v > 70) return void ((d = 0), (noAr = !piso));
      let caiu = noAr;
      noAr = !1;
      if (v < 0.15 && !caiu) return void (d = Math.max(d, PASSADA.pe * 0.6)); // parado: o primeiro passo sai logo ao andar
      d += v;
      let passada = montado ? (galope ? PASSADA.galope : PASSADA.trote) : PASSADA.pe;
      if (d < passada && !caiu) return;
      d = caiu ? 0 : d % passada;
      toca(montado ? (galope ? `casco-galope` : DURO.has(piso) ? `casco-duro` : `casco-macio`) : `passo-${piso}`);
    },
  };
}
