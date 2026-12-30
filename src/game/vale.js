// Vale das Runas: aventura vista de cima, tela por tela, no estilo dos Zeldas antigos.
// Mapa em vale-mapa.js; moradores, missões e poderes em vale-historia.js; o que é comum às duas aventuras está em aventura.js.
import { montaMapa, abertura, vizinha, cobertura, MONSTRO } from "./vale-mapa.js";
import { RUNAS, RUNA_PECA, VOZES, NPCS, HISTORIA, CONTA, MISSOES, CARTAS, PROSA, PODERES_VALE, DOMS, passoAtual, caminho, entradaDe } from "./vale-historia.js";
import { HABS_NOVAS } from "./habilidades.js";
import { mestreDe } from "./classes.js";
import { AV_FR } from "./aventura.js";

const L = 64, // largura do ladrilho no mundo
  A = 80, // altura do ladrilho no mundo (64 na tela, pela inclinação do chão)
  CEL = 16; // célula da máscara de passagem
// Medidas da tela atual: cada uma tem o seu tamanho (`mede` é chamada ao entrar).
let COLS = 18,
  LINS = 11,
  MX = (COLS * L) / 2,
  MY = (LINS * A) / 2;
const mede = (t) => ((COLS = t.cols), (LINS = t.lins), (MX = (COLS * L) / 2), (MY = (LINS * A) / 2));
const cx = (c) => (c + 0.5) * L - MX,
  cy = (l) => (l + 0.5) * A - MY;
// Casas do Vale (quadros de vila-arte.js): boca da chaminé, medida do meio da base, e largura da sombra.
const FUMO = [[-16, 83], [16, 83], [11, 54]],
  CASA_L = [246, 246, 140, 92];
const FERRAMENTAS = [`bomba`, `chama`, `gelo`, `olho`];
// O que abre cada passagem fechada, e a tela que marca o fim da história inteira.
const CHAVE_DE = { X: `tem:bomba`, R: `tem:bomba`, "^": `tem:chama`, M: `tem:manopla` },
  ACABOU = `premio:avesso`;
// Objetos por letra do mapa. solido = barra o herói; tiro = barra projétil; corta = some com um golpe.
const OBJ = {
  '"': { k: `mato`, corta: 1 },
  o: { k: `arbusto`, solido: 1, corta: 1 },
  p: { k: `vaso`, solido: 1, corta: 1 },
  T: { k: `arvore`, solido: 1, tiro: 1 },
  R: { k: `pedra`, solido: 1, tiro: 1 },
  X: { k: `racha`, solido: 1, tiro: 1 },
  "^": { k: `espinho`, solido: 1 },
  B: { k: `bloco`, solido: 1, tiro: 1 },
  _: { k: `placa` },
  t: { k: `tocha`, solido: 1 },
  w: { k: `tocha`, solido: 1, acesa: 1, fixa: 1 },
  V: { k: `alavanca`, solido: 1 },
  x: { k: `lamina` },
  u: { k: `lapide`, solido: 1, tiro: 1 },
  h: { k: `coluna`, solido: 1, tiro: 1 },
  H: { k: `casa`, solido: 1, tiro: 1 },
  M: { k: `fardo`, solido: 1, tiro: 1 },
  "[": { k: `cor`, cor: 1 },
  "]": { k: `cor`, cor: 0 },
};
const CHEFES = {
  raiz: { id: `raiz`, n: 11, nome: `Micélia, a Mãe-Raiz`, skin: `mushroom`, tinta: 0xb8f08a, hp: 950, dano: 13, vel: 1.7, servo: `mushroom`, servoTipo: `mushroom`, runa: 0, da: `poder:raizes`, moedas: 220 },
  mare: { id: `mare`, n: 12, nome: `Gosmarém, o Rei da Maré`, skin: `slime`, tinta: 0x7ac8ff, hp: 1500, dano: 14, vel: 1.7, servo: `slime`, servoTipo: `slime`, runa: 1, da: `passiva:coracao`, moedas: 380 },
  brasa: { id: `brasa`, n: 13, nome: `Ignar, o Senhor da Forja`, skin: `demon`, tinta: 0xffb070, hp: 1500, dano: 11.5, vel: 1.75, duro: 1, servo: `blood`, servoTipo: `swarmer`, runa: 2, da: `drop:5`, moedas: 560 },
  sant: { id: `sant`, n: 14, nome: `O Guardião Oco`, skin: `chefe4`, tinta: 0xc79aff, hp: 1300, dano: 9.4, vel: 1.9, duro: 1, servo: `skeleton`, servoTipo: `skeleton`, da: `drop:5`, moedas: 1500 },
  // segunda metade: além dos golpes de sempre, cada um tem uma regra própria (`tickChefe`)
  duna: { id: `duna`, n: 34, nome: `Devorador das Dunas`, skin: `mimic`, tinta: 0xffd08a, hp: 1900, dano: 12, vel: 1.7, servo: `rat`, servoTipo: `rat`, da: `drop:5`, moedas: 700, fala: `A coisa se desfaz em areia. No fundo da boca dela há espadas de cem guerreiros, e nenhuma enferrujou.` },
  ceifeiro: { id: `ceifeiro`, n: 35, nome: `Ceifeiro do Trigo Negro`, skin: `chefe6`, tinta: 0xc8b8ff, hp: 1900, dano: 12, vel: 1.6, servo: `skeleton`, servoTipo: `skeleton`, da: `drop:5`, moedas: 700, fala: `A foice cai em pé. O trigo se deita, e pela primeira vez em anos o campo faz silêncio.` },
  gelo: { id: `gelo`, n: 31, nome: `Hiema, a Rainha sem Verão`, skin: `chefe2`, tinta: 0xc8f0ff, hp: 1950, dano: 12, vel: 1.6, servo: `soldier`, servoTipo: `soldier`, runa: 3, da: `drop:5`, moedas: 800 },
  areia: { id: `areia`, n: 32, nome: `Ossur, o Colosso da Areia`, skin: `chefe8`, tinta: 0xffd49a, hp: 2100, dano: 12, vel: 1.5, servo: `swarmer`, servoTipo: `swarmer`, runa: 4, da: `drop:5`, moedas: 900 },
  lua: { id: `lua`, n: 33, nome: `Strix, o Rei das Penas`, skin: `chefe5`, tinta: 0xc0b0ff, hp: 2000, dano: 11.5, vel: 1.7, servo: `bat`, servoTipo: `bat`, runa: 5, da: `drop:5`, moedas: 1000 },
  avesso: { id: `avesso`, n: 36, nome: `O Sem-Rosto`, skin: `chefe3`, tinta: 0xf0a8ff, hp: 1500, dano: 9.4, vel: 1.8, duro: 1, servo: `flyingeye`, servoTipo: `flyingeye`, da: `drop:5`, moedas: 3000 },
  // missão da 3ª classe: guarda a Brasa das Runas
  cervo: { id: `cervo`, n: 37, nome: `Cervo Oco`, skin: `chefe6`, tinta: 0xa8f0b0, hp: 1100, dano: 9.4, vel: 1.9, duro: 1, servo: `mushroom`, servoTipo: `mushroom`, da: `drop:5`, moedas: 1200, fala: [`Os chifres caem como galhos secos. Por dentro ele era só casca, e no fundo da casca havia uma luz.`] },
};

// Cor de cada pedra que canta, na ordem de `canto0` a `canto5`.
const COR_CANTO = [0xffb06a, 0x8fe07a, 0x8fc8ff, 0xff7a8a, 0xffe08a, 0xc79aff];

export function criaVale(G, base) {
  const { AvSim, AvCena } = base,
    { ch, maskOk, livrePerto, setMask, op, TOQUE, ELITES, PIXEL, mixHex } = G;
  const TELAS = montaMapa();

  class ValeSim extends AvSim {
    // ===== Entrada =====
    comeca() {
      this.mortos ??= {};
      if (this.tela) return void this.entra(this.tela.id, { x: this.player.x, y: this.player.y });
      this.voltaAoPonto();
      !this.flag(`intro`) && (this.marca(`intro`), this.diz(`Vale das Runas`, [`Um vale que a cidade esqueceu. Seis runas o mantêm de pé, e algo sem rosto quer todas.`, TOQUE ? `O botão grande ataca. Corte o mato, quebre vasos e converse com quem encontrar.` : `Clique ou J ataca na direção em que você olha. E conversa e abre. C bebe um frasco. K usa a ferramenta. M mostra o mapa.`]));
    }
    get area() {
      return this.tela?.area ?? 1;
    }
    get lugar() {
      return this.tela?.mapa ?? `vale`;
    }
    get nomeSala() {
      return this.tela?.nome ?? this.def.nome;
    }
    get nomeLugar() {
      return { vale: [`Vale das Runas`, `Vale das Runas`, `Vale das Runas`, `Costa do Vale`, `Picos de Neve`, `Deserto`, `Bosque da Noite`][this.tela?.clima ?? 0], gruta: `Gruta`, raiz: `Templo da Raiz`, mare: `Templo da Maré`, brasa: `Forja da Brasa`, sant: `Santuário`, gelo: `Templo do Inverno`, areia: `Tumba das Areias`, lua: `Templo da Lua`, avesso: `O Avesso`, virado: `Bosque Virado` }[this.lugar];
    }
    voltaAoPonto() {
      this.mortos = {};
      let p = this.s.ponto ?? { id: `vale:2,3`, x: 0, y: 120 };
      this.descansa();
      this.entra(p.id, p, { corte: !0 });
    }
    // Troca de tela. `de` é o lado por onde se entrou; sem ele, usa o ponto dado.
    entra(id, ponto, { de = null, corte = !1 } = {}) {
      let t = TELAS[id],
        p = this.player,
        s = this.s;
      this.limpaCampo();
      ((this.tela = t), (this.tempoSala = 0), (this.lutando = !1), (this.bombasArmadas = []), (this.fogos = []));
      (mede(t), (this.raioMundo = Math.hypot(MX, MY)));
      ((this.gelados = new Map()), (this.pocos = []), (this.patina = null), (this.areia = 0), (this.firme = null), (this.canto = []), (this.toca = null), (this.vento = null), (this.escuro = 0), (this.virado = 0), (this.selo = null));
      s.visto[id] = 1;
      this.montaCoisas();
      this.refazMascara();
      if (de) {
        let d = { n: [0, -1], s: [0, 1], o: [-1, 0], l: [1, 0] }[de];
        ((p.x = d[0] ? d[0] * (MX - 30) : Math.max(-MX + 40, Math.min(MX - 40, p.x))), (p.y = d[1] ? d[1] * (MY - 34) : Math.max(-MY + 40, Math.min(MY - 40, p.y))));
      } else ((p.x = ponto.x), (p.y = ponto.y));
      this.povoa(de);
      this.confere(!0);
      // só agora: `povoa` fecha as passagens quando há luta, e o herói não pode nascer dentro de uma delas
      this.poeSolto(p);
      ((p.kbX = p.kbY = 0), (p.dashTimer = 0), (p.invuln = Math.max(p.invuln, 0.7)));
      for (let g of [...this.allies, ...this.soulAllies, ...this.soulMinions]) ((g.x = p.x), (g.y = p.y), (g.okX = void 0));
      ((this.para = de ? 0.32 : 0.12), this.push({ type: `av-sala`, de, corte }));
      this.guarda();
    }
    // Põe o herói no ponto livre mais próximo de onde ele está, dentro da sala e num pedaço de chão de onde se sai:
    // um que leve a uma passagem aberta ou que tenha pelo menos um quarto do chão da sala.
    poeSolto(p) {
      let N = 8,
        I = MX / N,
        J = MY / N,
        W = 2 * I + 1,
        n = W * (2 * J + 1),
        area = new Int32Array(n).fill(-1),
        ok = new Uint8Array(n),
        total = 0,
        bons = [];
      for (let k = 0; k < n; k++) this.livre(((k % W) - I) * N, (Math.floor(k / W) - J) * N) && ((ok[k] = 1), total++);
      for (let k = 0; k < n; k++) {
        if (!ok[k] || area[k] >= 0) continue;
        let fila = [k],
          sai = !1,
          a = bons.length;
        area[k] = a;
        for (let i = 0; i < fila.length; i++) {
          let c = fila[i] % W,
            l = Math.floor(fila[i] / W);
          if (!c || !l || c === W - 1 || l === 2 * J) sai = !0;
          for (let [dc, dl] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            let v = (l + dl) * W + c + dc;
            c + dc >= 0 && c + dc < W && l + dl >= 0 && l + dl <= 2 * J && ok[v] && area[v] < 0 && ((area[v] = a), fila.push(v));
          }
        }
        bons.push(sai || fila.length >= total / 4);
      }
      let q = null,
        perto = 1 / 0;
      for (let k = 0; k < n; k++) {
        if (!ok[k] || !bons[area[k]]) continue;
        let x = ((k % W) - I) * N,
          y = (Math.floor(k / W) - J) * N,
          d = Math.hypot(x - p.x, y - p.y);
        d < perto && ((perto = d), (q = { x, y }));
      }
      // já está bem: não mexe
      if (!q || (perto < N && Math.abs(p.x) < MX && Math.abs(p.y) < MY && this.livre(p.x, p.y))) q = p;
      ((p.x = p.okX = q.x), (p.y = p.okY = q.y));
    }
    telas = TELAS;
    livre = (x, y) => maskOk(this.mascara, x, y);
    montaCoisas() {
      let t = this.tela,
        f = this.s.flags,
        out = [];
      t.g.forEach((lin, l) =>
        lin.forEach((k, c) => {
          let x = cx(c),
            y = cy(l),
            id = `${t.id}@${c},${l}`,
            m = OBJ[k];
          if (m) {
            if (f[`fim:${id}`]) return;
            let o = { ...m, id, c, l, x, y };
            if (k === `V`) o.lig = !!f[`lig:${id}`];
            if (k === `B` && f[`abre:${t.id}`]) return; // pedra já no lugar: fica sobre a placa
            if (k === `_` && f[`abre:${t.id}`]) ((o.apertada = !0), out.push({ ...OBJ.B, id: `${id}b`, c, l, x, y, preso: !0 }));
            if (k === `t` && f[`abre:${t.id}`]) ((o.acesa = 1), (o.fixa = 1));
            out.push(o);
          } else if (/\d/.test(k)) this.montaItem(t.itens[k], { id, c, l, x, y }, out);
        }),
      );
      // portas das passagens
      for (let [lado, s] of Object.entries(t.saidas))
        if (s.tipo && !f[s.flag]) for (let [c, l] of abertura(lado, t.mapa === `vale`, t)) out.push({ k: { X: `racha`, R: `pedra`, "^": `espinho`, M: `fardo` }[s.tipo] ?? `porta`, tipo: s.tipo, flag: s.flag, porta: 1, lado, solido: 1, tiro: s.tipo !== `^`, id: `${s.flag}@${c},${l}`, c, l, x: cx(c), y: cy(l) });
      this.coisas = out;
      ((this.grade = {}), out.forEach((o) => (this.grade[`${o.c},${o.l}`] = o)));
      this.cobreParede = cobertura(t, (c, l) => t.g[l][c] === `#`);
    }
    montaItem(d, b, out) {
      let f = this.s.flags,
        o = { ...b, ...d };
      if (d.bau) {
        let q = `bau:${b.id}`;
        Object.assign(o, { k: `bau`, tem: d.bau, flag: q, aberto: !!f[q], solido: 1 });
        d.surge && !f[`abre:${this.tela.id}`] && !o.aberto && ((o.some = !0), (o.solido = 0));
      } else if (d.npc) {
        let n = NPCS[d.npc];
        if (n.quando && !n.quando(this)) return;
        Object.assign(o, { k: `npc`, solido: 1, ...n, alto: 44 });
      } else if (d.achado) {
        if (f[`q:${d.achado}`]) return;
        Object.assign(o, { k: `achado` });
      }
      else if (d.letreiro) Object.assign(o, { k: `letreiro`, solido: 1, txt: d.letreiro });
      else if (d.fonte) Object.assign(o, { k: `fonte`, solido: 1, tiro: 1 });
      else if (d.canto !== undefined) Object.assign(o, { k: `canto`, solido: 1, n: d.canto });
      else if (d.regente) Object.assign(o, { k: `regente`, solido: 1 });
      else if (d.voz !== undefined) Object.assign(o, { k: `voz`, solido: 1, n: d.voz, lig: !!f[`voz:${d.voz}`] });
      else if (d.coro) Object.assign(o, f.coro ? { k: `templo` } : { k: `coro` });
      else if (d.cristal) Object.assign(o, { k: `cristal`, solido: 1, lado: d.cristal });
      else if (d.prisma !== undefined) Object.assign(o, { k: `prisma`, solido: 1, vira: d.prisma });
      else if (d.orbe) Object.assign(o, { k: `orbe`, solido: 1 });
      else if (d.marco) Object.assign(o, { k: `marco`, lig: !!f[`marco:${this.tela.id}`] });
      else if (d.templo) Object.assign(o, { k: `templo` });
      else if (d.saida) Object.assign(o, { k: `saida` });
      else if (d.alavanca) Object.assign(o, { k: `alavanca`, solido: 1, geral: d.alavanca, lig: !!f[`geral:${d.alavanca}`] });
      else if (d.lapide) Object.assign(o, { k: `lapide`, solido: 1, tiro: 1, move: 1, movida: !!f[`fim:${b.id}`] });
      else if (d.forte) return; // nasce com os monstros
      if (d.desce) {
        let aberta = !!f[`fim:${b.id}`];
        out.push({ ...b, k: `escada`, desce: d.desce, some: !aberta });
        if (d.sob && !aberta) out.push({ ...OBJ[d.sob], ...b, id: b.id });
        if (d.lapide) out.push({ ...o, x: aberta ? o.x + L : o.x, c: aberta ? o.c + 1 : o.c });
        return;
      }
      out.push(o);
    }
    // ===== Paredes =====
    chaoEm(c, l) {
      let t = this.tela;
      if (l < 0 || c < 0 || l >= LINS || c >= COLS) {
        // só dá para sair pelas passagens abertas
        let lado = l < 0 ? `n` : l >= LINS ? `s` : c < 0 ? `o` : `l`,
          s = t.saidas[lado],
          cc = Math.max(0, Math.min(COLS - 1, c)),
          ll = Math.max(0, Math.min(LINS - 1, l));
        return s && t.g[ll][cc] === `.` ? `.` : `#`;
      }
      return t.g[l][c];
    }
    bloqueia(c, l, voando) {
      let k = this.chaoEm(c, l);
      if (k === `#`) return !0;
      if (!voando) {
        if (this.liquido(k) && !this.gelados?.has(`${c},${l}`)) return !0;
      }
      let o = this.grade[`${c},${l}`];
      if (!o || o.some) {
        // uma cela pode guardar escada e pedra: a última empilhada manda
        return !1;
      }
      if (o.k === `cor`) return o.cor ? this.flag(`geral:cor`) : !this.flag(`geral:cor`);
      return voando ? !!o.tiro : !!o.solido;
    }
    // Chão que não segura ninguém agora: água, buraco e as pontes que ainda não estão lá.
    liquido(k) {
      let f = this.s.flags;
      return k === `~` || (k === `O` && !this.voa) || (k === `=` && !f[`geral:mare`]) || (k === `%` && !!f[`geral:mare`]) || (k === `{` && !f[`geral:lua`]) || (k === `}` && !!f[`geral:lua`]) || (k === `:` && !f[`tem:olho`] && !this.voa);
    }
    // A máscara segue o mesmo contorno arredondado que `montaSala` desenha; os objetos continuam quadrados.
    refazMascara() {
      let t = this.tela,
        w = (COLS + 2) * 4,
        h = (LINS + 2) * 5,
        a = new Uint8Array(w * h),
        cobre = cobertura(t, (c, l) => t.g[l][c] === `#` || (this.liquido(t.g[l][c]) && !this.gelados.has(`${c},${l}`)));
      for (let l = -1; l <= LINS; l++)
        for (let c = -1; c <= COLS; c++) {
          let o = this.grade[`${c},${l}`],
            fora = c < 0 || l < 0 || c >= COLS || l >= LINS;
          if (fora ? this.bloqueia(c, l) : o && !o.some && (o.k === `cor` ? this.bloqueia(c, l) : o.solido)) continue;
          for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) cobre(c + (i + 0.5) / 4, l + (j + 0.5) / 5) < 0.5 && (a[((l + 1) * 5 + j) * w + (c + 1) * 4 + i] = 255);
        }
      // com o chefe na sala, as passagens se fecham
      if (this.lutando) for (let lado in t.saidas) for (let [c, l] of abertura(lado, t.mapa === `vale`, t)) for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) a[((l + 1) * 5 + j) * w + (c + 1) * 4 + i] = 0;
      this.mascara = { a, w, h, cel: CEL, cx: 0, cy: 0, ox: MX + L, oy: MY + A, sy: 1 };
      setMask(this.mascara);
    }
    bateParede(n) {
      let c = Math.floor((n.x + MX) / L),
        l = Math.floor((n.y + MY) / A);
      if (!n.hostile) {
        let o = this.grade[`${c},${l}`];
        if (o && !o.some && (o.corta || o.k === `alavanca`)) {
          this.golpeia(o);
          if (!n.fura && !n.passa && o.solido) return !0;
        }
      }
      if (n.passa) return !1;
      let o = this.grade[`${c},${l}`];
      return this.cobreParede((n.x + MX) / L, (n.y + MY) / A) >= 0.5 || (!!o && !o.some && this.bloqueia(c, l, !0));
    }
    assenta(i) {
      if (this.livre(i.x, i.y)) ((i.okX = i.x), (i.okY = i.y));
      else if (i.okX !== void 0) ((i.x = i.okX), (i.y = i.okY), (i.vx = i.vy = 0));
    }
    // ===== Monstros =====
    povoa(de) {
      let t = this.tela,
        morto = this.mortos[t.id],
        feito = t.abre === `limpa` && this.flag(`abre:${t.id}`);
      if (t.chefe) return void (this.flag(`chefe-caiu:${t.chefe}`) ? this.flag(`premio:${t.chefe}`) || this.poePremio(CHEFES[t.chefe]) : this.chamaChefe(CHEFES[t.chefe]));
      if (feito || (morto !== undefined && (t.mapa !== `vale` || this.s.tempo - morto < 75))) return;
      t.g.forEach((lin, l) =>
        lin.forEach((k, c) => {
          let tipo = MONSTRO[k],
            it = t.itens[k];
          if (it?.forte) {
            let m = this.poe(it.forte, cx(c), cy(l), { hp: 7, dano: 1.35, vel: 1.15 });
            m && ((m.forte = !0), (m.elite = `blindado`), (m.nomeForte = it.nome));
          } else if (tipo) {
            let m = this.poe(tipo, cx(c), cy(l));
            m && ((m.dorme = !t.tranca), (m.rumo = this.rng.next() * 6.28));
          }
        }),
      );
      t.tranca && this.aliveEnemies && ((this.lutando = !0), this.refazMascara());
    }
    chamaChefe(d) {
      let b = this.poeChefe(d, 0, -140);
      b.minionTipo = d.servoTipo;
      ((this.lutando = !0), this.refazMascara());
    }
    chefeCaiu(b) {
      let d = CHEFES[b.idChefe];
      (this.marca(`chefe-caiu:${d.id}`), (this.lutando = !1), this.refazMascara());
      for (let m of this.enemies) m.active && !m.isBoss && m.horde && (m.active = !1, this.aliveEnemies--);
      this.reward(b.x, b.y, `coin`, Math.round(d.moedas * (1 + 0.5 * (this.s.ciclo - 1))));
      this.reward(b.x, b.y - 20, `xp`, Math.round(120 * this.area));
      for (let i = 0; i < 4; i++) this.solta(`vida`, b.x, b.y);
      (this.poePremio(d), this.guarda());
    }
    // O prêmio espera na sala até ser pego, mesmo que o jogador saia ou feche o jogo.
    poePremio(d) {
      this.coisas.push({ k: `premio`, x: 0, y: -40, c: -9, l: -9, tem: d.da, d });
    }
    moveEnemy(m, dx, dy, r) {
      if (m.dorme) {
        // só acorda quem vê o herói por perto ou leva um golpe
        let p = this.player;
        if (m.hp < m.maxHp || Math.hypot(m.x - p.x, m.y - p.y) < 300) m.dorme = !1;
        else {
          m.rumo += (this.rng.next() - 0.5) * 0.25;
          ((dx = Math.cos(m.rumo)), (dy = Math.sin(m.rumo)), (r *= 0.35));
          this.livre(m.x + dx * 22, m.y + dy * 22) || (m.rumo += 1.7);
        }
      }
      super.moveEnemy(m, dx, dy, r);
    }
    // ===== Quadro =====
    updatePlayer(e, t) {
      let p = this.player,
        ax = p.x,
        ay = p.y,
        antes = p.dashTimer;
      this.voa = this.flag(`tem:botas`) && p.dashTimer > 0;
      t = this.pisaChao(e, t);
      super.updatePlayer(e, t);
      this.saiChao(e, ax, ay);
      if (this.flag(`tem:botas`)) {
        if (p.dashTimer > 0 && antes <= 0) ((p.dashTimer *= 1.4), (this.beira = { x: ax, y: ay }), (this.voa = !0), this.refazMascara());
        if (antes > 0 && p.dashTimer <= 0) {
          ((this.voa = !1), this.refazMascara());
          if (!this.livre(p.x, p.y)) {
            // caiu no buraco: volta à beirada
            let q = livrePerto(this.livre, p.x, p.y),
              perto = Math.hypot(q.x - p.x, q.y - p.y) < 34;
            perto || (q = this.beira);
            ((p.x = p.okX = q.x), (p.y = p.okY = q.y));
            perto || ((p.hp = Math.max(1, p.hp - this.maxHp * 0.06)), this.push({ type: `ferido`, k: 0.06 }), (p.invuln = 0.8));
          }
        }
      }
      let anda = Math.hypot(t.moveX, t.moveY) > 0.3,
        parou = Math.hypot(p.x - ax, p.y - ay) < 1.2;
      anda && parou ? this.empurra(e, t) : (this.forca = 0);
      this.saiu();
    }
    chaoDe(o) {
      return this.chaoEm(Math.floor((o.x + MX) / L), Math.floor((o.y + MY) / A));
    }
    // O chão que o herói pisa muda o que ele consegue fazer: gelo escorrega, areia prende, vento empurra.
    pisaChao(e, t) {
      let p = this.player,
        k = this.chaoDe(p),
        forte = Math.hypot(t.moveX, t.moveY) > 0.3;
      if (this.virado > 0) t = { ...t, moveX: -t.moveX, moveY: -t.moveY };
      if (k === `i` && p.dashTimer <= 0) {
        // no gelo só dá para escolher a direção parado
        if (!this.patina && forte) this.patina = Math.abs(t.moveX) >= Math.abs(t.moveY) ? { x: Math.sign(t.moveX), y: 0 } : { x: 0, y: Math.sign(t.moveY) };
        return { ...t, moveX: this.patina?.x ?? 0, moveY: this.patina?.y ?? 0 };
      }
      this.patina = null;
      let poco = this.pocos.some((q) => q.espera <= 0 && Math.hypot(q.x - p.x, (q.y - p.y) * 0.85) < q.r);
      if ((k === `a` || poco) && p.dashTimer <= 0) {
        this.areia += e * (forte ? 0.15 : 0.55);
        if (this.areia >= 1) this.engole();
        return { ...t, moveX: t.moveX * 0.55, moveY: t.moveY * 0.55 };
      }
      this.areia = Math.max(0, this.areia - e * 2);
      k !== `a` && this.livre(p.x, p.y) && (this.firme = { x: p.x, y: p.y });
      return t;
    }
    saiChao(e, ax, ay) {
      let p = this.player,
        v = this.vento;
      if (this.patina) {
        let q = this.patina;
        // encostou: para. Andando: a trilha puxa para o meio da fileira
        if (Math.hypot(p.x - ax, p.y - ay) < 0.6) this.patina = null;
        else {
          let nx = q.x ? p.x : p.x + (cx(Math.floor((p.x + MX) / L)) - p.x) * Math.min(1, 9 * e),
            ny = q.y ? p.y : p.y + (cy(Math.floor((p.y + MY) / A)) - p.y) * Math.min(1, 9 * e);
          this.livre(nx, ny) && ((p.x = nx), (p.y = ny));
        }
      }
      if (v && (v.t -= e) > 0) ((p.x += v.x * 105 * e), (p.y += v.y * 105 * e), this.fit(p));
      else this.vento = null;
    }
    // A areia fechou: volta ao último chão firme, com menos vida.
    engole() {
      let p = this.player,
        q = this.firme ?? { x: 0, y: MY - 130 };
      ((this.areia = 0), (p.x = p.okX = q.x), (p.y = p.okY = q.y));
      this.poeSolto(p);
      ((p.hp = Math.max(1, p.hp - this.maxHp * 0.09)), (p.invuln = 1));
      (this.push({ type: `ferido`, k: 0.09 }), this.push({ type: `notice`, text: `A areia engoliu você` }));
    }
    saiu() {
      let p = this.player,
        lado = p.x > MX - 6 ? `l` : p.x < -MX + 6 ? `o` : p.y > MY - 8 ? `s` : p.y < -MY + 8 ? `n` : null,
        s = lado && this.tela.saidas[lado];
      if (!s) return;
      if (s.para === `sobe`) {
        let v = this.s.volta?.[this.lugar] ?? { id: `vale:2,3`, x: 0, y: 0 };
        return this.entra(v.id, v, { corte: !0 });
      }
      this.entra(s.para, null, { de: { n: `s`, s: `n`, l: `o`, o: `l` }[lado] });
    }
    // Empurrar pedra: insistir contra ela um instante.
    empurra(e, t) {
      let p = this.player,
        dx = Math.abs(t.moveX) > Math.abs(t.moveY) ? Math.sign(t.moveX) : 0,
        dy = dx ? 0 : Math.sign(t.moveY),
        c = Math.floor((p.x + dx * 34 + MX) / L),
        l = Math.floor((p.y + dy * 40 + MY) / A),
        o = this.grade[`${c},${l}`];
      if (o?.k === `fardo` && !o.some) {
        if ((this.forca = (this.forca ?? 0) + e) < 0.3) return;
        this.forca = 0;
        if (this.flag(`tem:manopla`)) {
          (this.push({ type: `shake`, power: 0.006 }), this.addEffect({ kind: `burst`, x: o.x, y: o.y, radius: 70, life: 0.35, color: 0xe0c89a }));
          for (let m of this.near(o.x, o.y, 110)) this.damageEnemy(m, this.hitPower * 3, o.x, o.y);
          return void this.tira(o, o.porta || this.coisas.some((q) => q.k === `escada` && q.c === o.c && q.l === o.l));
        }
        return void (this.elapsed > (this.pesou ?? 0) && ((this.pesou = this.elapsed + 4), this.push({ type: `notice`, text: `Pesado demais para mãos nuas` })));
      }
      if (!o || o.some || o.preso || o.desliza || !(o.k === `bloco` || (o.move && !o.movida))) return void (this.forca = 0);
      if ((this.forca = (this.forca ?? 0) + e) < 0.28) return;
      let nc = c + dx,
        nl = l + dy,
        v = this.grade[`${nc},${nl}`];
      this.forca = 0;
      let cabe = (c, l, v) => c > 0 && l > 0 && c < COLS - 1 && l < LINS - 1 && /[.,"_ia\d]/.test(this.chaoEm(c, l)) && !(v && !v.some && v.k !== `placa` && v.k !== `mato`);
      if (!cabe(nc, nl, v)) return;
      // no gelo a pedra só para quando bate ou quando o gelo acaba
      while (this.chaoEm(nc, nl) === `i` && cabe(nc + dx, nl + dy, this.grade[`${nc + dx},${nl + dy}`])) ((nc += dx), (nl += dy), (v = this.grade[`${nc},${nl}`]));
      let longe = Math.abs(nc - c) + Math.abs(nl - l);
      if (this.grade[`${c},${l}`] === o) {
        let baixo = this.coisas.find((q) => q !== o && q.c === c && q.l === l);
        baixo ? (this.grade[`${c},${l}`] = baixo) : delete this.grade[`${c},${l}`];
        baixo?.k === `escada` && (baixo.some = !1);
      }
      ((o.c = nc), (o.l = nl), (o.desliza = o.dura = 0.22 + 0.07 * (longe - 1)), (o.dx = o.x), (o.dy = o.y), (this.grade[`${nc},${nl}`] = o));
      o.move && ((o.movida = !0), this.marca(`fim:${o.id}`), this.push({ type: `notice`, text: `Uma escada desce no escuro` }));
      v?.k === `mato` && (v.some = !0);
      this.refazMascara();
    }
    tickSala(e) {
      let p = this.player,
        t = this.tela;
      this.tickPoderesVale(e);
      this.tickVale(e);
      for (let o of this.coisas) {
        if (o.desliza > 0) {
          let k = 1 - Math.max(0, (o.desliza -= e)) / (o.dura ?? 0.22);
          ((o.x = o.dx + (cx(o.c) - o.dx) * k), (o.y = o.dy + (cy(o.l) - o.dy) * k));
          o.desliza <= 0 && ((o.desliza = 0), (o.x = cx(o.c)), (o.y = cy(o.l)), this.confere());
        }
        if (o.k === `placa` && !o.apertada) {
          let em = this.coisas.some((q) => q.k === `bloco` && q.c === o.c && q.l === o.l && !q.desliza);
          em !== !!o.funda && ((o.funda = em), this.confere());
        }
        if (o.k === `tocha` && o.acesa && !o.fixa && (o.queima -= e) <= 0) o.acesa = 0;
        if (o.k === `lamina`) this.tickLamina(o, e);
        if (o.k === `escada` && !o.some && Math.hypot(o.x - p.x, (o.y - p.y) * 0.8) < 22 && this.tempoSala > 0.6) return this.desce(o);
        if (o.k === `templo` && Math.hypot(o.x - p.x, (o.y - p.y) * 0.8) < 34 && this.tempoSala > 0.5) {
          if (o.runas && [0, 1, 2].some((i) => !this.flag(`runa:${i}`))) {
            if (this.tempoSala > (this.avisou ?? 0)) ((this.avisou = this.tempoSala + 4), this.push({ type: `notice`, text: `Faltam runas para abrir o Santuário` }));
          } else if (o.limiar && !this.arcoAceso) {
            if (this.tempoSala > (this.avisou ?? 0)) ((this.avisou = this.tempoSala + 6), this.push({ type: `notice`, text: `Um arco de pedra, frio\nNão leva a lugar nenhum` }));
          } else return this.desce({ ...o, desce: o.templo, y: o.y + 90 });
        }
        if (o.k === `marco` && !o.lig && Math.hypot(o.x - p.x, o.y - p.y) < 60) {
          ((o.lig = !0), this.marca(`marco:${t.id}`));
          this.push({ type: `notice`, text: `Marco aceso: ${o.marco}` });
          this.addEffect({ kind: `burst`, x: o.x, y: o.y, radius: 60, life: 0.4, color: 0x6fe0f0 });
          this.fixaPonto(o);
        }
        if (o.k === `premio` && Math.hypot(o.x - p.x, o.y - p.y) < 40) ((o.some = !0), this.pegaPremio(o));
      }
      this.coisas = this.coisas.filter((o) => !(o.k === `premio` && o.some));
      for (let b of this.bombasArmadas) (b.t -= e) <= 0 && this.explode(b);
      this.bombasArmadas = this.bombasArmadas.filter((b) => b.t > 0);
      this.fogoCd = Math.max(0, (this.fogoCd ?? 0) - e);
      for (let f of this.fogos) (f.t -= e), (f.x += f.vx * e), (f.y += f.vy * e), this.queima(f.x, f.y, 40);
      this.fogos = this.fogos.filter((f) => f.t > 0);
      if (!this.aliveEnemies && !this.limpou && this.tempoSala > 0.4) {
        this.limpou = !0;
        this.mortos[t.id] = this.s.tempo;
        this.lutando && !t.chefe && ((this.lutando = !1), this.refazMascara());
        this.confere();
      }
      this.aliveEnemies && (this.limpou = !1);
    }
    // O arco da Nascente só leva ao Bosque Virado na missão da 3ª classe, e continua aberto depois dela.
    get arcoAceso() {
      return !!this.limiar?.aberto || this.flag(`premio:cervo`);
    }
    desce(o) {
      let mapa = o.desce.split(`:`)[0],
        fundo = (TELAS[o.desce].lins * A) / 2;
      (this.s.volta ??= {})[mapa] = { id: this.tela.id, x: o.x, y: Math.min(MY - 60, o.y + (o.templo ? 0 : 70)) };
      this.entra(o.desce, { x: 0, y: fundo - 120 }, { corte: !0 });
      mapa !== `gruta` && this.fixaPonto({ x: 0, y: fundo - 130 });
    }
    // ===== Mecânicas da segunda metade =====
    tickVale(e) {
      let p = this.player;
      this.olhoT = Math.max(0, (this.olhoT ?? 0) - e);
      this.virado = Math.max(0, this.virado - e);
      // gelo na água derrete; quem estiver em cima volta para a margem
      if (this.gelados.size) {
        let foi = !1;
        for (let [k, t] of this.gelados) t - e <= 0 ? (this.gelados.delete(k), (foi = !0)) : this.gelados.set(k, t - e);
        if (foi) {
          this.refazMascara();
          if (!this.livre(p.x, p.y)) {
            let q = livrePerto(this.livre, p.x, p.y);
            Math.hypot(q.x - p.x, q.y - p.y) > 60 && this.margem && (q = this.margem);
            ((p.x = p.okX = q.x), (p.y = p.okY = q.y), (p.hp = Math.max(1, p.hp - this.maxHp * 0.06)), (p.invuln = 0.8));
            this.push({ type: `av-agua` });
          }
        }
      }
      for (let q of this.pocos) q.espera > 0 ? (q.espera -= e) : (q.t -= e);
      this.pocos = this.pocos.filter((q) => q.t > 0);
      for (let o of this.coisas) o.brilho > 0 && (o.brilho = Math.max(0, o.brilho - e));
      // a pedra-regente repete a melodia, uma nota por vez
      let m = this.toca;
      if (m && (m.t -= e) <= 0) {
        let n = this.tela.ordem[m.i++];
        n === undefined ? (this.toca = null) : (this.soa(n), (m.t = 0.62));
      }
      this.lutando && this.tickChefe(e);
      // o Cervo já tinha caído quando a missão chegou: a brasa ainda está lá
      this.tela.chefe === `cervo` && this.flag(`premio:cervo`) && this.tempoSala > 0.8 && !this.fala && this.daBrasa(`Clareira do Cervo`);
    }
    soa(n) {
      let o = this.coisas.find((q) => q.k === `canto` && q.n === n);
      o && ((o.brilho = 0.5), this.addEffect({ kind: `burst`, x: o.x, y: o.y, radius: 58, life: 0.4, color: COR_CANTO[n] }));
      this.push({ type: `av-nota${n}` });
    }
    // O herói tocou numa pedra que canta: confere com a melodia da tela.
    canta(o) {
      let ordem = this.tela.inverte ? this.tela.ordem && [...this.tela.ordem].reverse() : this.tela.ordem;
      if (this.elapsed < (o.trava ?? 0)) return;
      o.trava = this.elapsed + 0.4;
      if (this.selo) return this.tocaSelo(o);
      (this.soa(o.n), (this.toca = null));
      if (!ordem || this.flag(`abre:${this.tela.id}`)) return;
      this.canto.push(o.n);
      if (this.canto[this.canto.length - 1] !== ordem[this.canto.length - 1]) {
        ((this.canto = []), this.push({ type: `av-negou`, text: `Nota errada. Ouça de novo a pedra do meio` }));
      } else if (this.canto.length === ordem.length) this.confere();
    }
    // Caminho da luz: sai do cristal, vira em cada espelho e para no que for sólido.
    raio() {
      let c = this.coisas.find((o) => o.k === `cristal`);
      if (!c) return null;
      let [dx, dy] = { n: [0, -1], s: [0, 1], o: [-1, 0], l: [1, 0] }[c.lado],
        pts = [{ x: c.x, y: c.y }],
        x = c.c,
        y = c.l,
        certo = !1;
      for (let i = 0; i < 90; i++) {
        ((x += dx), (y += dy));
        let o = this.grade[`${x},${y}`];
        if (this.chaoEm(x, y) === `#`) {
          pts.push({ x: cx(x) - dx * 28, y: cy(y) - dy * 34 });
          break;
        }
        if (o && !o.some && (o.k === `prisma` || (o.solido && o.k !== `cristal`))) {
          pts.push({ x: o.x, y: o.y });
          if (o.k !== `prisma`) {
            certo = o.k === `orbe`;
            break;
          }
          [dx, dy] = o.vira ? [dy, dx] : [-dy, -dx];
        }
      }
      return { pts, certo };
    }
    // Congela a água na direção do olhar, até `n` quadrados.
    congela(n) {
      let p = this.player,
        dx = Math.abs(p.facingX) >= Math.abs(p.facingY) ? Math.sign(p.facingX) : 0,
        dy = dx ? 0 : Math.sign(p.facingY) || 1,
        c = Math.floor((p.x + MX) / L),
        l = Math.floor((p.y + MY) / A),
        q = 0,
        lava = this.tela.clima === 2 || this.lugar === `brasa`;
      if (this.livre(p.x, p.y) && !this.gelados.has(`${c},${l}`)) this.margem = { x: p.x, y: p.y };
      for (let i = 1; i <= n + 1 && q < n; i++) {
        let k = `${c + dx * i},${l + dy * i}`,
          g = this.chaoEm(c + dx * i, l + dy * i);
        if (g === `#`) break;
        if (!(g === `~` || (g === `=` && this.liquido(g)) || (g === `%` && this.liquido(g)))) continue;
        if (lava) return void this.push({ type: `notice`, text: `O gelo some antes de tocar a lava` });
        (this.gelados.set(k, 9), q++);
        this.addEffect({ kind: `burst`, x: cx(c + dx * i), y: cy(l + dy * i), radius: 40, life: 0.3, color: 0xbfefff });
      }
      // o quadrado em que já se está também dura mais
      this.gelados.has(`${c},${l}`) && this.gelados.set(`${c},${l}`, 9);
      if (!q) return;
      this.s.congelou = (this.s.congelou ?? 0) + q;
      this.flag(`aceita:geladeira`) && !this.flag(`feita:geladeira`) && this.s.congelou >= 30 && this.s.congelou - q < 30 && this.push({ type: `notice`, text: `30 quadrados congelados\nVolte ao Pescador` });
      this.refazMascara();
    }
    // O que cada chefe da segunda metade tem de seu.
    tickChefe(e) {
      let b = this.enemies.find((m) => m.active && m.isBoss),
        p = this.player;
      if (!b) return void ((this.vento = null), (this.escuro = 0), (this.selo = null));
      let g = (b.regra ??= { t: 7, n: 0 }),
        diz = (text) => this.push({ type: `notice`, text }),
        poe = (x, y) => {
          let q = this.fit({ x, y, okX: p.x, okY: p.y });
          return this.livre(x, y) ? { x, y } : { x: q.x, y: q.y };
        };
      if (b.idChefe !== `avesso`) g.t -= e;
      switch (b.idChefe) {
        case `gelo`:
          // vendaval: empurra para um lado e traz lascas de gelo com ele
          if (g.t <= 0) {
            let a = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(this.rng.next() * 4)];
            ((this.vento = { x: a[0], y: a[1], t: 4 }), (g.t = 12), (g.lasca = 0), diz(`Vendaval! Ande contra o vento`));
          }
          if (this.vento && (g.lasca = (g.lasca ?? 0) - e) <= 0) {
            let v = this.vento,
              u = (this.rng.next() - 0.5) * 2,
              q = { x: v.x ? -v.x * (MX - 90) : u * (MX - 120), y: v.y ? -v.y * (MY - 110) : u * (MY - 140) };
            ((g.lasca = 0.42), this.tiroHostil(q.x, q.y, v.x * 260, v.y * 260, b.damage * 0.45, `frio`));
          }
          break;
        case `areia`:
          // o chão cede: poços de areia movediça perto do herói
          if (g.t <= 0) {
            g.t = 10;
            diz(`O chão está cedendo`);
            for (let i = 0; i < 3 + b.ai.phase; i++) {
              let a = this.rng.next() * 6.28,
                r = i ? 130 + this.rng.next() * 190 : 0,
                q = poe(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r);
              this.pocos.push({ ...q, r: 88, espera: 1.1, t: 7 });
            }
          }
          break;
        case `lua`:
          // eclipse: escurece, e ele só aparece de perto
          if (g.t <= 0) ((this.escuro = 6), (g.t = 15), diz(`A lua se apagou. Ouça as asas`));
          this.escuro = Math.max(0, this.escuro - e);
          b.alfa = this.escuro > 0 ? (Math.hypot(b.x - p.x, b.y - p.y) < 210 || b.ai.state === `tele` ? 0.9 : 0.12) : 1;
          break;
        case `duna`:
          // mergulha na areia e sai embaixo de quem ficou parado
          if (g.some > 0) {
            g.some -= e;
            ((b.x += (p.x - b.x) * Math.min(1, 2.2 * e)), (b.y += (p.y - b.y) * Math.min(1, 2.2 * e)), (b.alfa = 0.18), (b.blindado = !0));
            if (g.some <= 0) ((b.alfa = 1), (b.blindado = !1), (g.t = 9), this.addHazard(b, { shape: `circle`, x: b.x, y: b.y, r: 130, t: 0.75, dmg: b.damage * 1.3, color: 0xffc05a }));
          } else if (g.t <= 0 && b.ai.state === `chase`) ((g.some = 2.4), diz(`Ele mergulhou. Não pare!`));
          break;
        case `ceifeiro`:
          // o trigo que ele planta cura: corte antes que ele colha
          if (g.t <= 0) {
            g.t = 13;
            diz(`O trigo negro cresce. Corte!`);
            for (let i = this.coisas.filter((o) => o.trigo && !o.some).length; i < 5; i++) {
              let q = { x: (this.rng.next() - 0.5) * (MX * 1.5), y: (this.rng.next() - 0.5) * (MY * 1.4) },
                c = Math.floor((q.x + MX) / L),
                l = Math.floor((q.y + MY) / A);
              if (this.grade[`${c},${l}`] && !this.grade[`${c},${l}`].some) continue;
              let o = { k: `mato`, corta: 1, trigo: 1, id: `trigo${g.n++}`, c, l, x: cx(c), y: cy(l) };
              (this.coisas.push(o), (this.grade[`${c},${l}`] = o));
              this.addEffect({ kind: `burst`, x: o.x, y: o.y, radius: 44, life: 0.4, color: 0x9a7ad0 });
            }
          }
          {
            let n = this.coisas.filter((o) => o.trigo && !o.some).length;
            n && b.hp < b.maxHp && (b.hp = Math.min(b.maxHp, b.hp + b.maxHp * 0.0014 * n * e));
          }
          break;
        case `cervo`: {
          // a casca apara metade do golpe; só racha se ele investir contra um monólito. E o bosque vira de cabeça para baixo
          let a = b.ai;
          if (a.state === `act`) g.ia = a.move;
          else if (g.ia) {
            let q = g.ia === `charge` && a.state === `rec` && this.coisas.find((o) => o.k === `coluna` && Math.hypot(o.x - b.x, (o.y - b.y) * 0.85) < 125);
            g.ia = null;
            if (q) {
              ((a.t = a.tMax = 4), (a.combo = 0), (g.aberto = !0), diz(`A casca rachou. Agora!`));
              (this.push({ type: `shake`, power: 0.012 }), this.addEffect({ kind: `burst`, x: b.x, y: b.y, radius: 150, life: 0.6, color: 0x8fe05a }));
            }
          }
          a.state !== `rec` && (g.aberto = !1);
          b.casca = g.aberto ? 1.35 : 0.5;
          if (g.t <= 0 && a.phase > 0) ((this.virado = 3.2), (g.t = 15), diz(`O bosque virou!`));
          break;
        }
        case `avesso`: {
          // a cada fase ele se fecha; só as pedras que cantam o abrem de novo. Entre uma e outra, vira o mundo do avesso
          if (b.ai.phase > (g.fase ?? 0) && !this.selo) {
            g.fase = b.ai.phase;
            ((this.selo = { falta: 3 }), (b.blindado = !0), this.sorteiaSelo(), diz(`Ele se fechou. Toque a pedra que brilha!`));
          }
          if (!this.selo && (g.t -= e) <= 0) ((this.virado = 4), (g.t = 14), diz(`Tudo ao avesso!`));
          if (this.selo) {
            let o = this.selo.o;
            ((o.brilho = 0.5), Math.hypot(o.x - p.x, (o.y - p.y) * 0.85) < 62 && this.canta(o));
          }
        }
      }
    }
    tiroHostil(x, y, vx, vy, dano, spr) {
      let c = this.spawnProjectile(x, y, vx, vy, dano, 13, 7, !0);
      c && ((c.spr = spr), (c.fura = null));
      return c;
    }
    sorteiaSelo() {
      let l = this.coisas.filter((o) => o.k === `canto` && o !== this.selo.o);
      this.selo.o = l[Math.floor(this.rng.next() * l.length)];
    }
    tocaSelo(o) {
      if (o !== this.selo.o) return;
      this.soa(o.n);
      if (--this.selo.falta > 0) return this.sorteiaSelo();
      this.selo = null;
      let b = this.enemies.find((m) => m.active && m.isBoss);
      if (!b) return;
      ((b.blindado = !1), (b.ai.state = `rec`), (b.ai.t = b.ai.tMax = 3.5), (b.ai.move = null));
      (this.push({ type: `shake`, power: 0.01 }), this.push({ type: `notice`, text: `O canto o abriu. Agora!` }));
      this.addEffect({ kind: `burst`, x: b.x, y: b.y, radius: 170, life: 0.6, color: 0xffe08a });
    }
    damageEnemy(m, dano, x, y, o) {
      return super.damageEnemy(m, m.blindado ? dano * 0.08 : dano * (m.isBoss ? (m.casca ?? 1) : 1), x, y, o);
    }
    fixaPonto(o) {
      this.s.ponto = { id: this.tela.id, x: o.x, y: o.y + 40 };
      this.guarda();
    }
    // Lâmina: espera o herói cruzar a linha dela, corre até a parede e volta devagar.
    tickLamina(o, e) {
      let p = this.player;
      ((o.bx ??= o.x), (o.by ??= o.y));
      if (!o.est) {
        let mx = Math.abs(p.y - o.y) < 34,
          my = Math.abs(p.x - o.x) < 28;
        if (this.tempoSala > 0.8 && (mx || my) && (o.espera = (o.espera ?? 0) - e) <= 0) ((o.est = `vai`), (o.vx = mx ? Math.sign(p.x - o.x) : 0), (o.vy = mx ? 0 : Math.sign(p.y - o.y)));
      } else {
        let v = o.est === `vai` ? 430 : 120,
          nx = o.x + o.vx * v * e,
          ny = o.y + o.vy * v * e;
        if (o.est === `vai` && (this.bloqueia(Math.floor((nx + o.vx * 24 + MX) / L), Math.floor((ny + o.vy * 28 + MY) / A), !0) || Math.abs(nx) > MX - L || Math.abs(ny) > MY - A)) ((o.est = `volta`), (o.vx = -o.vx), (o.vy = -o.vy));
        else ((o.x = nx), (o.y = ny));
        if (o.est === `volta` && (o.x - o.bx) * o.vx + (o.y - o.by) * o.vy >= 0) ((o.x = o.bx), (o.y = o.by), (o.est = null), (o.espera = 0.6));
      }
      Math.hypot(p.x - o.x, p.y - o.y) < 34 && this.damagePlayer(11 * this.escala.dano, o.x, o.y);
    }
    // ===== Ferramentas =====
    trocaFerramenta() {
      let tem = FERRAMENTAS.filter((f) => this.flag(`tem:${f}`));
      if (tem.length < 2) return;
      this.s.ferramenta = tem[(tem.indexOf(this.s.ferramenta) + 1) % tem.length];
    }
    usaFerramenta() {
      let p = this.player,
        s = this.s;
      if (s.ferramenta === `bomba`) {
        if (s.bombas <= 0 || this.bombasArmadas.length > 2) return;
        s.bombas--;
        let q = { x: p.x + p.facingX * 34, y: p.y + p.facingY * 34 };
        this.livre(q.x, q.y) || (q = { x: p.x, y: p.y });
        this.bombasArmadas.push({ ...q, t: 1.35 });
      } else if (s.ferramenta === `chama` && !(this.fogoCd > 0)) {
        this.fogoCd = 0.9;
        this.fogos.push({ x: p.x + p.facingX * 26, y: p.y + p.facingY * 26, vx: p.facingX * 230, vy: p.facingY * 230, t: 0.5 });
        this.addZona({ tipo: `fogo`, amigo: !0, x: p.x + p.facingX * 80, y: p.y + p.facingY * 80, r: 52, t: 1.6, dano: this.hitPower * 0.5 });
      } else if (s.ferramenta === `gelo` && !(this.fogoCd > 0)) {
        this.fogoCd = 0.7;
        this.congela(4);
        for (let i = -1; i <= 1; i++) {
          this.tiroAliado(p, Math.atan2(p.facingY, p.facingX) + i * 0.22, 430, this.hitPower * 0.5, 12, 0.6, `frio`, { fura: new Set(), lento: 2 });
        }
      } else if (s.ferramenta === `olho` && !(this.fogoCd > 0)) {
        ((this.fogoCd = 1.2), (this.olhoT = 9));
        this.addEffect({ kind: `burst`, x: p.x, y: p.y, radius: 260, life: 0.6, color: 0xc8b0ff });
        for (let m of this.near(p.x, p.y, 260)) m.chill = Math.max(m.chill, 1.5);
      }
    }
    explode(b) {
      this.addEffect({ kind: `poder`, fr: `estouro`, x: b.x, y: b.y, radius: 125, life: 0.5, color: 0xffffff });
      this.push({ type: `shake`, power: 0.008 });
      for (let m of this.near(b.x, b.y, 125)) this.damageEnemy(m, this.hitPower * 5, b.x, b.y);
      Math.hypot(this.player.x - b.x, this.player.y - b.y) < 80 && this.damagePlayer(this.maxHp * 0.12, b.x, b.y);
      for (let o of [...this.coisas]) if (Math.hypot(o.x - b.x, (o.y - b.y) * 0.85) < 108 && !o.some) (o.k === `pedra` || o.k === `racha`) ? this.tira(o, !0) : (o.corta || o.k === `canto`) && this.golpeia(o);
    }
    queima(x, y, r) {
      for (let o of [...this.coisas]) {
        if (o.some || Math.hypot(o.x - x, (o.y - y) * 0.85) > r + 26) continue;
        if (o.k === `espinho`) this.tira(o, !0);
        else if (o.k === `mato` || o.k === `arbusto`) this.golpeia(o);
        else if (o.k === `tocha` && !o.acesa) ((o.acesa = 1), (o.queima = this.lugar === `sant` ? 60 : 16), this.confere());
      }
    }
    // ===== Cortar, quebrar e acionar =====
    fireWeapon(eco = 1) {
      let ok = super.fireWeapon(eco);
      ok && this.corta();
      return ok;
    }
    corta() {
      let p = this.player,
        w = this.weapon,
        r = w.kind === `bolt` ? 62 : Math.min(150, w.range * this.mods.rangeMult),
        g = Math.atan2(p.facingY, p.facingX);
      for (let o of [...this.coisas]) {
        if (o.some || !(o.corta || o.k === `alavanca` || (o.k === `canto` && this.selo))) continue;
        let dx = o.x - p.x,
          dy = (o.y - p.y) * 0.85,
          d = Math.hypot(dx, dy);
        if (d - 26 > r) continue;
        if (w.kind !== `sweep` && d > 40 && Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - g), Math.cos(Math.atan2(dy, dx) - g))) > (w.kind === `lash` ? 0.45 : 1.15)) continue;
        this.golpeia(o);
      }
    }
    golpeia(o) {
      if (o.k === `canto`) return this.selo && this.canta(o);
      if (o.k === `alavanca`) return this.elapsed > (o.trava ?? 0) && this.puxa(o);
      if (!o.corta || o.some) return;
      this.tira(o);
      this.ganhaEnergia(2);
      o.k === `mato` && this.flag(`aceita:mato`) && (this.s.cortes = (this.s.cortes ?? 0) + 1) === 40 && this.push({ type: `notice`, text: `40 moitas cortadas\nVolte ao Jardineiro` });
      let a = this.rng.next() / (this.mods.luck * (this.s.dom.trevo ? 1.6 : 1)),
        vaso = o.k === `vaso`,
        perto = this.aliveEnemies < 14;
      this.addEffect({ kind: `burst`, x: o.x, y: o.y, radius: 26, life: 0.22, color: vaso ? 0xc89a6a : 0x9fcf4a });
      if (a < (vaso ? 0.2 : 0.07)) this.solta(`vida`, o.x, o.y);
      else if (a < (vaso ? 0.62 : 0.24)) this.solta(`moeda`, o.x, o.y, this.valorMoeda());
      else if (a < (vaso ? 0.74 : 0.27) && this.flag(`tem:bomba`)) this.solta(`bomba`, o.x, o.y);
      else if (a < (vaso ? 0.755 : 0.278)) this.grantDrop(this.dropTier(), o.x, o.y);
      else if (perto && this.rng.next() < (vaso ? 0.12 : 0.05)) {
        // nem todo mato está vazio
        let tipo = [`slime`, `rat`, `bat`, this.area > 2 ? `goblin` : `slime`][Math.floor(this.rng.next() * 4)],
          m = this.poe(tipo, o.x, o.y, { hp: 0.8 });
        m && this.addEffect({ kind: `burst`, x: o.x, y: o.y, radius: 44, life: 0.35, color: 0xff7a5a });
      }
    }
    // Some com um objeto. `sempre` = não volta quando se reentra na tela.
    tira(o, sempre) {
      o.some = !0;
      if (sempre) {
        this.addEffect({ kind: `burst`, x: o.x, y: o.y, radius: 50, life: 0.35, color: o.k === `espinho` ? 0xff9a3a : 0xb8b0a0 });
        this.marca(o.porta ? o.flag : `fim:${o.id}`);
        if (o.porta) for (let q of this.coisas) q.flag === o.flag && (q.some = !0);
        let esc = this.coisas.find((q) => q.k === `escada` && q.c === o.c && q.l === o.l);
        esc && ((esc.some = !1), (this.grade[`${o.c},${o.l}`] = esc), this.marca(`fim:${esc.id}`));
        this.guarda();
      }
      this.refazMascara();
    }
    puxa(o) {
      ((o.lig = !o.lig), (o.trava = this.elapsed + 0.6));
      this.addEffect({ kind: `burst`, x: o.x, y: o.y, radius: 34, life: 0.25, color: 0xffe08a });
      if (o.geral) {
        this.marca(`geral:${o.geral}`, o.lig ? 1 : 0);
        this.refazMascara();
        this.push({ type: `notice`, text: o.geral === `mare` ? (o.lig ? `A maré baixou` : `A maré subiu`) : o.geral === `lua` ? (o.lig ? `A lua nasceu` : `A lua se escondeu`) : `As barreiras trocaram de cor` });
        for (let q of this.coisas) q.geral === o.geral && (q.lig = o.lig);
        this.push({ type: `av-sala`, refaz: !0 });
        this.poeSolto(this.player);
      } else (this.marca(`lig:${o.id}`, o.lig ? 1 : 0), this.confere());
      this.guarda();
    }
    // O enigma da tela foi resolvido? Abre as portas e mostra o que estava escondido.
    confere(calado) {
      let t = this.tela,
        k = `abre:${t.id}`;
      if (!t.abre || this.flag(k)) return;
      let de = (tipo) => this.coisas.filter((o) => o.k === tipo),
        ok = { limpa: () => !calado && !this.aliveEnemies && this.tempoSala > 0.4, placas: () => de(`placa`).every((o) => o.funda), tochas: () => de(`tocha`).every((o) => o.acesa), alavancas: () => de(`alavanca`).filter((o) => !o.geral).every((o) => o.lig), canto: () => this.canto.length === t.ordem.length, luz: () => !!this.raio()?.certo }[t.abre]();
      if (!ok) return;
      this.marca(k);
      for (let o of this.coisas) {
        if (o.k === `bau` && o.surge && o.some) ((o.some = !1), (o.solido = 1), this.addEffect({ kind: `burst`, x: o.x, y: o.y, radius: 60, life: 0.45, color: 0xffe08a }));
        if (o.porta && o.flag === k) o.some = !0;
        if (o.k === `tocha`) o.fixa = 1;
        if (o.k === `bloco`) o.preso = !0;
        if (o.k === `prisma`) o.preso = !0;
      }
      this.refazMascara();
      this.poeSolto(this.player);
      this.push({ type: `notice`, text: `Algo se abriu` });
      this.guarda();
    }
    // ===== Tecla E =====
    acao(o) {
      switch (o.k) {
        case `bau`:
          return o.aberto ? null : `Abrir baú`;
        case `npc`:
          return `Falar com ${o.nome}`;
        case `achado`:
          return `Pegar o minério`;
        case `letreiro`:
        case `lapide`:
          return o.txt || o.lapide ? `Ler` : null;
        case `fonte`:
          return `Beber da fonte`;
        case `marco`:
          return `Viajar pelos marcos`;
        case `alavanca`:
          return `Puxar`;
        case `canto`:
          return `Tocar a pedra`;
        case `regente`:
          return `Ouvir a melodia`;
        case `voz`:
          return o.lig ? `Ouvir de novo` : `Ouvir a voz`;
        case `coro`:
          return `Cantar`;
        case `prisma`:
          return o.preso ? null : `Girar o espelho`;
        case `fardo`:
          return this.flag(`tem:manopla`) ? null : `Examinar`;
        case `saida`:
          return `Voltar à cidade`;
        case `porta`:
          return o.tipo === `L` ? ((this.s.chaves[this.lugar] ?? 0) > 0 ? `Usar chave` : `Trancada`) : o.tipo === `G` ? (this.flag(`chefe:${this.lugar}`) ? `Abrir a porta do guardião` : `Falta a chave do guardião`) : null;
      }
      return null;
    }
    usa(o) {
      if (o.k === `bau`) {
        ((o.aberto = !0), this.marca(o.flag));
        this.addEffect({ kind: `burst`, x: o.x, y: o.y, radius: 56, life: 0.4, color: 0xffe08a });
        this.da(o.tem, o.esp ? `Baú antigo` : `Baú`);
        this.guarda();
      } else if (o.k === `npc`) this.conversa(o);
      else if (o.k === `achado`) (this.marca(`q:${o.achado}`), this.tiraCoisa(o), this.diz(`Pedreira`, `Pesa como chumbo e zumbe como abelha. O ferreiro da Terra Queimada vai querer ver.`, { achado: `Ferro estelar`, ico: [`misc`, 3] }), this.guarda());
      else if (o.k === `letreiro` || o.k === `lapide`) this.diz(o.k === `lapide` ? `Lápide` : `Placa`, o.txt ?? o.lapide);
      else if (o.k === `fonte`) (this.descansa(), this.fixaPonto(o), this.push({ type: `notice`, text: `Vida e frascos cheios` }), this.addEffect({ kind: `burst`, x: this.player.x, y: this.player.y, radius: 70, life: 0.5, color: 0x8fe0ff }));
      else if (o.k === `marco`) (this.descansa(), this.fixaPonto(o), this.push({ type: `av-lista`, qual: `marcos` }));
      else if (o.k === `alavanca`) this.elapsed > (o.trava ?? 0) && this.puxa(o);
      else if (o.k === `canto`) this.canta(o);
      else if (o.k === `regente`) (this.flag(`abre:${this.tela.id}`) ? this.push({ type: `notice`, text: `A melodia já abriu o que tinha para abrir` }) : ((this.canto = []), (this.toca = { i: 0, t: 0.1 })));
      else if (o.k === `prisma`) ((o.vira = o.vira ? 0 : 1), this.push({ type: `av-nota${o.vira}` }), this.confere());
      else if (o.k === `fardo`) this.diz(`Fardo pesado`, `Carvalho maciço cintado de ferro, com alças feitas para mãos muito maiores que as suas. Dizem que numa tumba do deserto há uma manopla para isso.`);
      else if (o.k === `voz`) this.ouveVoz(o);
      else if (o.k === `coro`) this.coro(o);
      else if (o.k === `saida`) this.push({ type: `av-lista`, qual: `saida` });
      else if (o.k === `porta`) {
        let abre = o.tipo === `G` ? this.flag(`chefe:${this.lugar}`) : (this.s.chaves[this.lugar] ?? 0) > 0;
        if (!abre) return void this.diz(`Porta`, o.tipo === `G` ? `O ferro vermelho não cede. A chave do guardião está em algum baú deste templo.` : `Trancada. Uma chave pequena resolveria.`);
        o.tipo === `L` && this.s.chaves[this.lugar]--;
        this.tira(o, !0);
      }
    }
    ouveVoz(o) {
      let novo = !o.lig,
        n = () => [0, 1, 2, 3, 4, 5].filter((i) => this.flag(`voz:${i}`)).length;
      (this.push({ type: `av-nota${o.n}` }), (o.brilho = 0.6), (o.lig = !0));
      if (!novo) return;
      this.marca(`voz:${o.n}`);
      this.addEffect({ kind: `burst`, x: o.x, y: o.y, radius: 120, life: 0.6, color: COR_CANTO[o.n] });
      this.diz(VOZES[o.n], n() < 6 ? `A pedra canta uma nota só, e ela fica com você. ${n()} de 6.` : `A sexta nota. As seis querem cantar juntas, e só há um lugar para isso: a ilha além do Estreito.`, { achado: VOZES[o.n], ico: [`av`, `canto${o.n}`] });
      this.guarda();
    }
    // Ilha das Seis Vozes: com as três últimas runas e as seis vozes, a passagem para o Avesso se abre.
    coro(o) {
      let v = [0, 1, 2, 3, 4, 5].filter((i) => !this.flag(`voz:${i}`)),
        q = [3, 4, 5].filter((i) => !this.flag(`runa:${i}`));
      if (v.length || q.length) return void this.diz(`Coro de pedra`, `Seis nichos para vozes, três para runas. ${v.length ? `Faltam vozes: ${v.map((i) => VOZES[i].replace(`Voz `, ``)).join(`, `)}. ` : ``}${q.length ? `Faltam: ${q.map((i) => RUNAS[i]).join(`, `)}.` : ``}`);
      for (let i = 0; i < 6; i++) this.agenda(i * 0.28, () => (this.push({ type: `av-nota${i}` }), this.addEffect({ kind: `burst`, x: o.x, y: o.y, radius: 60 + i * 34, life: 0.6, color: COR_CANTO[i] })));
      this.agenda(1.9, () => {
        (this.marca(`coro`), (o.k = `templo`), (o.solido = 0), this.refazMascara(), this.push({ type: `shake`, power: 0.012 }), this.push({ type: `notice`, text: `O Avesso se abriu` }), this.guarda());
        this.tempoSala = 0;
      });
    }
    daProprio(k, v, acha) {
      if (k === `ferramenta`) {
        this.marca(`tem:${v}`);
        if (v === `botas`) return acha(`Botas do Vento`, `A esquiva vai mais longe e passa por cima de buracos.`, [`cel`, 170]);
        if (v === `manopla`) return acha(`Manopla do Titã`, `Encoste num fardo pesado e insista: ele se parte e atinge quem estiver por perto.`, [`extra`, 9]);
        this.s.ferramenta = v;
        let usa = TOQUE ? `O botão de ferramenta` : `K`,
          troca = `${TOQUE ? `Trocar` : `T`} alterna entre as ferramentas.`;
        if (v === `gelo`) return acha(`Cajado de Geada`, `${usa} congela até quatro quadrados de água à frente, por 9 segundos, e deixa inimigos lentos. ${troca}`, [`extra`, 8]);
        if (v === `olho`) return acha(`Olho da Lua`, `Com ele você pisa nas pontes invisíveis. ${usa} faz todas aparecerem por 9 segundos. ${troca}`, [`av`, `orbe`]);
        if (v === `bomba`) return ((this.s.bombas = 8), acha(`Bolsa de bombas`, `${TOQUE ? `O botão de ferramenta` : `K ou botão direito`} deixa uma bomba. Ela abre paredes rachadas e pedras.`, [`bomba`, 0]));
        acha(`Lanterna de Chama`, `${TOQUE ? `O botão de ferramenta` : `K`} lança fogo: queima espinhos e acende tochas. ${TOQUE ? `Trocar` : `T`} alterna com as bombas.`, [`av`, `lanterna`]);
      } else if (k === `dom`) {
        let d = DOMS[v];
        ((this.s.dom[v] = 1), this.achaDom(v));
        let i = this.s.eq.indexOf(v);
        acha(d.nome, `${d.txt} ${i >= 0 ? (TOQUE ? `Já está nos botões da direita.` : `Use com ${base.TECLAS_HAB[i]}.`) : `Escolha o botão na tela Poderes.`}`, d.ico);
      } else if (k === `pontos`) ((this.s.pontos += +v), acha(`${v} pontos de habilidade`, `Gaste na tela Poderes${TOQUE ? `` : `, tecla P`}.`, [`glyph`, 9]));
      else if (k === `energia`) ((this.s.energiaExtra = (this.s.energiaExtra ?? 0) + +v), this.recalc(), (this.energia = this.energiaMax), acha(`Seiva do vale`, `A energia máxima agora é ${this.energiaMax}.`, [`poder`, 6]));
      else if (k === `quest`) (this.marca(`quest:${v}`), acha(`Lanterna do Zelador`, `Ainda morna. Alguém na praia procurava uma luz.`, [`av`, `lanterna`]));
    }
    pegaPremio(o) {
      let d = o.d;
      this.marca(`premio:${d.id}`);
      if (d.runa !== undefined) {
        this.marca(`runa:${d.runa}`);
        this.diz(d.nome, `A pedra antiga se aquece na sua mão.`, {
          achado: RUNAS[d.runa],
          ico: [`av`, RUNA_PECA[d.runa]],
          fim: () => {
            this.da(d.da, d.nome);
            let novo = { 1: `onda`, 2: `meteoro`, 3: `geada`, 4: `redemoinho`, 5: `eclipse` }[d.runa];
            novo && (this.fala.fim = () => this.da(`dom:${novo}`, d.nome));
          },
        });
      } else if (d.id === `sant`) {
        this.diz(`O Guardião Oco`, [`A armadura cai vazia. Dentro dela só havia uma promessa: guardar o vale até alguém melhor aparecer.`, `Antes de se calar, ela sussurra: "Vieram do outro lado... e levaram o meu rosto."`, `O chão treme. Ao norte, ao sul e a leste, alguma coisa percebeu que a porta ficou sem dono.`], { fim: () => (this.da(d.da, d.nome), (this.fala.fim = () => this.mostraPasso())) });
      } else if (d.fala) {
        this.diz(d.nome, d.fala, { fim: () => (this.da(d.da, d.nome), d.id === `cervo` && (this.fala.fim = () => this.daBrasa(d.nome))) });
      } else {
        this.marca(`fim`);
        this.diz(`O Sem-Rosto`, [`O capuz se abre. Lá dentro há centenas de rostos, e nenhum é dele.`, `Um por um, eles voltam para casa. O último para na sua frente, sorri como quem pede desculpas, e segue para o Santuário.`, `Você guardou o vale. Ele agora guarda você.`], {
          fim: () => {
            this.da(d.da, d.nome);
            this.fala.fim = () => this.push({ type: `av-historia` });
          },
        });
      }
      this.fixaPonto({ x: 0, y: 100 });
    }
    // ===== Gente do vale =====
    // Fala da missão principal que o morador tem para agora; dizer uma também cumpre as anteriores.
    contaDe(npc) {
      let l = (CONTA[npc] ?? []).filter((c) => !c.se || (typeof c.se === `function` ? c.se(this) : this.flag(c.se))),
        c = l[l.length - 1];
      return c && !this.flag(c.marca) && !this.flag(ACABOU) ? { ...c, marcas: l.map((x) => x.marca) } : null;
    }
    pedidoDe(npc) {
      let m = MISSOES.find((q) => q.npc === npc);
      return m && (!m.depois || this.flag(m.depois) || this.flag(`runa:0`)) ? m : null;
    }
    // `!` = tem algo a pedir ou contar; `?` = espera a entrega.
    sinal(o) {
      if (this.contaDe(o.npc)) return `!`;
      let m = this.pedidoDe(o.npc);
      if (o.npc in CARTAS && this.flag(`aceita:cartas`) && !this.flag(`q:carta:${o.npc}`)) return `?`;
      if (!m || this.flag(`feita:${m.id}`) || !this.daLinhagem(m)) return null;
      return m.n(this) >= m.de ? `?` : this.flag(`aceita:${m.id}`) ? null : `!`;
    }
    // Mestre de classe só ensina a própria linhagem.
    daLinhagem(m) {
      return !m.classe || mestreDe(this.classId) === m.classe;
    }
    conversa(o) {
      let diz = (txt, fim) => this.diz(o.nome, txt, { fim, retrato: o.sprite, cor: o.cor }),
        c = this.contaDe(o.npc),
        m = this.pedidoDe(o.npc);
      if (o.npc === `pim` && !this.flag(`q:pim`))
        return diz(PROSA.pim, () => {
          (this.marca(`q:pim`), this.marca(`aceita:kira`), this.tiraCoisa(o), this.push({ type: `notice`, text: `Pim correu para a vila` }), this.guarda());
        });
      if (c) {
        let novo = o.npc === `eremita` && !this.s.dom.centelha;
        c.marcas.forEach((k) => this.marca(k));
        return diz(c.falas, () => (novo ? this.da(`dom:centelha`, o.nome) : this.mostraPasso(), this.guarda()));
      }
      if (o.npc === `eremita`) {
        if (this.flag(ACABOU)) return diz([`O vale respira de novo.`, `Se quiser, posso contar a história outra vez. Ela fica mais dura a cada volta.`], () => this.push({ type: `av-lista`, qual: `ciclo` }));
        return diz(`${this.objetivo()}. A seta dourada mostra o caminho.`);
      }
      if (o.npc === `mercador`) return diz(PROSA.mercador, () => this.push({ type: `av-lista`, qual: `loja` }));
      if (o.npc in CARTAS && this.flag(`aceita:cartas`) && !this.flag(`q:carta:${o.npc}`)) return (this.marca(`q:carta:${o.npc}`), diz(CARTAS[o.npc], () => (this.push({ type: `notice`, text: `Carta entregue` }), this.guarda())));
      if (m && !this.daLinhagem(m) && !this.flag(`feita:${m.id}`)) return diz(`O que eu ensino só serve à linhagem ${{ vanguard: `da Vanguarda e à do Esgrimista`, reaper: `do Ceifador`, arcanist: `do Arcanista e à do Arqueiro` }[m.classe]}.`);
      if (!m) return diz(PROSA[o.npc] ?? this.objetivo());
      if (this.flag(`feita:${m.id}`)) return diz(m.volta);
      if (m.n(this) >= m.de) {
        this.marca(`aceita:${m.id}`);
        return diz(m.fim, () => (this.marca(`feita:${m.id}`), this.da(m.da, o.nome), this.guarda()));
      }
      if (this.flag(`aceita:${m.id}`)) return diz(m.espera);
      this.marca(`aceita:${m.id}`);
      diz(m.pede, () => (this.push({ type: `notice`, text: `Nova missão\n${m.nome}` }), this.guarda()));
    }
    tiraCoisa(o) {
      this.coisas.splice(this.coisas.indexOf(o), 1);
      this.grade[`${o.c},${o.l}`] === o && delete this.grade[`${o.c},${o.l}`];
      (this.refazMascara(), this.push({ type: `av-sala`, refaz: !0 }));
    }
    mostraPasso() {
      this.push({ type: `notice`, text: `Missão\n${this.objetivo()}` });
    }
    get passo() {
      return passoAtual(this);
    }
    objetivo() {
      return this.passo?.txt ?? `O vale está salvo`;
    }
    // Missões do livro: a principal, as aceitas e as prontas.
    missoes() {
      let i = this.passo?.i ?? HISTORIA.length,
        f = (k) => this.flag(k),
        lado = MISSOES.filter((m) => f(`aceita:${m.id}`) || f(`feita:${m.id}`)).map((m) => ({ nome: m.nome, txt: m.txt, premio: m.premio, feita: f(`feita:${m.id}`), n: m.n(this), de: m.de, fim: `Concluída · ${NPCS[m.npc].nome}` }));
      return [{ principal: 1, nome: `A Luz do Vale`, txt: this.objetivo(), n: i, de: HISTORIA.length, feita: f(ACABOU), fim: `Os rostos voltaram para casa e o vale está salvo` }, ...this.livroLimiar(this.lugar === `virado` ? `Ache as duas chaves, atravesse o bosque e vença o Cervo Oco` : `Entre no arco ao lado da Nascente e vença o Cervo Oco`), ...lado.sort((a, b) => a.feita - b.feita)];
    }
    // Passagem que dá para abrir com o que o herói já tem.
    abre(s) {
      return !s.tipo || this.flag(s.flag) || !CHAVE_DE[s.tipo] || this.flag(CHAVE_DE[s.tipo]);
    }
    // Rota da missão principal a partir da tela atual (guardada até algo mudar).
    get rota() {
      let p = this.passo,
        k = `${this.tela.id}|${p?.i}|${Object.keys(this.s.flags).length}`;
      if (this.kRota !== k) ((this.kRota = k), (this.rotaAtual = p ? caminho(TELAS, this.tela.id, p.alvo, (s) => this.abre(s)) : null));
      return this.rotaAtual;
    }
    // Para onde a seta aponta nesta tela: { x, y, ang } no mundo.
    guia() {
      let p = this.passo,
        r = this.rota;
      if (!p || !r || this.lutando) return null;
      if (!r.length) {
        let o = p.npc && this.coisas.find((q) => q.npc === p.npc);
        return o ? { x: o.x, y: o.y, cima: 1 } : null;
      }
      if (r[0].obj !== undefined) {
        let o = this.coisas.find((q) => (q.k === `templo` || q.k === `escada`) && (q.templo ?? q.desce) === r[0].para);
        return o ? { x: o.x, y: o.y, cima: 1 } : null;
      }
      let l = r[0].lado;
      return { x: l === `l` ? MX - 62 : l === `o` ? -MX + 62 : 0, y: l === `s` ? MY - 66 : l === `n` ? -MY + 74 : cy(Math.floor(LINS / 2)), ang: { l: 0, s: 90, o: 180, n: 270 }[l] };
    }
    // Telas marcadas no mapa: a da missão principal e as dos pedidos aceitos.
    marcasMapa() {
      let aqui = this.lugar,
        naTela = (id) => {
          if (!id) return null;
          let m = id.split(`:`)[0];
          return m === aqui ? id : aqui === `vale` ? entradaDe(TELAS, m === `gruta` ? id : m) : null;
        },
        p = this.passo;
      return { alvo: naTela(p?.alvo), prova: this.limiar?.aberto ? naTela(`virado:1,0`) : null, lado: MISSOES.filter((m) => this.flag(`aceita:${m.id}`) && !this.flag(`feita:${m.id}`)).map((m) => naTela(m.alvo(this))).filter(Boolean) };
    }
    // ===== Poderes do vale =====
    get habsUso() {
      return this.s.eq.map((id) => (id && this.habs.find((h) => h.id === id)) || null);
    }
    equipa(id, j) {
      let e = this.s.eq,
        i = e.indexOf(id);
      if (i === j) return void (e[j] = null);
      i >= 0 && (e[i] = e[j]);
      e[j] = id;
      this.guarda();
    }
    achaDom(id) {
      let i = this.s.eq.indexOf(null);
      this.habs.some((h) => h.id === id) && !this.s.eq.includes(id) && i >= 0 && (this.s.eq[i] = id);
    }
    recalc() {
      super.recalc();
      this.s && (this.energiaMax = 100 + (this.s.energiaExtra ?? 0));
    }
    get fadas() {
      return this.s?.dom.fada ? 1 : 0;
    }
    ganhaEnergia(v) {
      this.energia = Math.min(this.energiaMax, this.energia + v);
    }
    tickPoderesVale(e) {
      let p = this.player;
      this.ganhaEnergia(5 * (1 + 0.06 * (this.s.atr.foco ?? 0)) * e);
      if (this.fadas && (this.fadaT = (this.fadaT ?? 1) - e) <= 0) {
        let o = this.fadaPos(0),
          m = this.nearestEnemy(o.x, o.y, 380);
        this.fadaT = 1.3;
        m && !m.dorme && this.tiroAliado(o, Math.atan2(m.y - o.y, m.x - o.x), 420, this.hitPower * 0.6, 9, 1, `luz`, { homing: 5, alvo: m });
        this.healPlayer(this.maxHp * 0.004);
      }
      // o bumerangue traz o que estiver no chão
      for (let q of this.projectiles) if (q.active && q.spr === `lua`) for (let i of this.itens) Math.hypot(i.x - q.x, i.y - q.y) < 46 && ((i.x = q.x), (i.y = q.y), (i.ini = Math.min(i.ini, 0)));
    }
    tryRebirth() {
      if (!this.s.dom.fada || this.fadaUsada) return super.tryRebirth();
      let p = this.player;
      ((this.fadaUsada = !0), (p.hp = Math.round(this.maxHp * 0.4)), (p.invuln = 2));
      this.addEffect({ kind: `burst`, x: p.x, y: p.y, radius: 130, life: 0.6, color: 0xffb8f0 });
      this.push({ type: `health`, current: p.hp, max: this.maxHp });
      this.push({ type: `notice`, text: `A fada segurou você` });
      return !0;
    }
    descansa() {
      (super.descansa(), (this.fadaUsada = !1));
    }
    premio(e) {
      super.premio(e);
      this.ganhaEnergia(e.isBoss ? 100 : 7);
      let c = this.tela?.clima;
      if (c !== undefined && !e.isBoss) {
        let conta = (id, n, de, quem) => this.flag(`aceita:${id}`) && !this.flag(`feita:${id}`) && n === de && this.push({ type: `notice`, text: `${de} derrubados\nVolte ${quem}` });
        (this.s.caca ??= {})[c] = (this.s.caca[c] ?? 0) + 1;
        (c === 4 && conta(`picos`, this.s.caca[4], 20, `ao Alpinista`), c === 5 && conta(`caravana`, this.s.caca[5], 25, `à Caravaneira`));
        c === 6 && this.flag(`geral:lua`) && this.flag(`aceita:lunar`) && ((this.s.cacaLua = (this.s.cacaLua ?? 0) + 1), conta(`lunar`, this.s.cacaLua, 15, `ao Vigia da Lua`));
      }
      e.archetype === `mushroom` && !e.isBoss && this.flag(`aceita:esporos`) && (this.s.esporos = (this.s.esporos ?? 0) + 1) <= 6 && this.push({ type: `notice`, text: `Esporos ${this.s.esporos}/6` });
    }
    habilidade(id, k) {
      let p = this.player,
        g = this.mira(440),
        alvos = (r, n) => this.near(p.x, p.y, r).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, n),
        // sem inimigo por perto, os golpes de área caem à frente
        pontos = (r, n, passo) => {
          let l = alvos(r, n).map((m) => ({ x: m.x, y: m.y }));
          for (let i = l.length; i < n; i++) l.push({ x: p.x + Math.cos(g) * (70 + passo * i), y: p.y + Math.sin(g) * (70 + passo * i) });
          return l;
        };
      ((p.facingX = Math.cos(g)), (p.facingY = Math.sin(g)));
      switch (id) {
        case `centelha`:
          this.tiroAliado(p, g, 640, k * 1.9, 15, 0.85, `dardo`, { fura: new Set() });
          break;
        case `bumerangue`:
          this.tiroAliado(p, g, 470, k * 1.5, 26, 1.5, `lua`, { fura: new Set(), volta: 0.95, passa: !0 });
          break;
        case `raizes`:
          pontos(400, 5, 58).forEach((q, i) => this.addHazard(null, { shape: `circle`, friendly: !0, raiz: !0, prende: 1.6, x: q.x, y: q.y, r: 54, t: 0.15 + i * 0.05, dmg: k * 1.6, color: 0x8fce5a }));
          break;
        case `onda`:
          this.addEffect({ kind: `poder`, fr: `frio`, x: p.x, y: p.y, radius: 205, life: 0.5, color: 0xffffff });
          this.clearHostileShots(p.x, p.y, 230);
          for (let m of this.near(p.x, p.y, 205)) {
            let d = Math.hypot(m.x - p.x, m.y - p.y) || 1;
            m.isBoss || m.totem || ((m.kbX += ((m.x - p.x) / d) * 460), (m.kbY += ((m.y - p.y) / d) * 460));
            ((m.chill = Math.max(m.chill, 2)), this.damageEnemy(m, k * 1.8, p.x, p.y));
          }
          break;
        case `meteoro`:
          pontos(430, 3, 90).forEach((q, i) => {
            let t = 0.5 + i * 0.16;
            this.addHazard(null, { shape: `circle`, friendly: !0, meteoro: 1, fogo: !0, x: q.x, y: q.y, r: 82, t, dmg: k * 2.6, color: 0xff9a4a });
            this.agenda(t, () => (this.queima(q.x, q.y, 70), this.push({ type: `shake`, power: 0.004 })));
          });
          break;
        case `geada`:
          for (let i = -3; i <= 3; i++) {
            this.tiroAliado(p, g + i * 0.16, 520 - 20 * Math.abs(i), k * 0.95, 14, 0.8, `gelo`, { fura: new Set(), lento: 3 });
          }
          this.congela(5);
          break;
        case `redemoinho`:
          this.addZona({ tipo: `tornado`, amigo: !0, x: p.x + Math.cos(g) * 90, y: p.y + Math.sin(g) * 90, r: 78, t: 5, dano: k * 0.55, g });
          break;
        case `eclipse`:
          (this.clearHostileShots(p.x, p.y, 900), (this.sombraT = 0.9), this.healPlayer(this.maxHp * 0.08), (p.invuln = Math.max(p.invuln, 0.9)));
          this.addEffect({ kind: `burst`, x: p.x, y: p.y, radius: 420, life: 0.7, color: 0x9a7aff });
          for (let m of this.near(p.x, p.y, 640)) ((m.chill = Math.max(m.chill, 2)), this.damageEnemy(m, k * 2.6, p.x, p.y));
          break;
        // ensinadas pelos mestres: as mesmas da expedição
        case `aurora`:
        case `safra`:
        case `prisma`:
          return HABS_NOVAS.find((h) => h.id === id).usa(this, k * 0.9);
      }
    }
    resumo() {
      let b = Object.keys(this.s.flags),
        n = (p) => b.filter((k) => k.startsWith(p) && this.s.flags[k]).length,
        total = Object.values(TELAS).reduce((q, t) => q + Object.values(t.itens).filter((i) => i.bau).length, 0);
      return [
        [`Runas`, `${n(`runa:`)}/6`],
        [`Vozes`, `${n(`voz:`)}/6`],
        [`Baús`, `${n(`bau:`)}/${total}`],
        [`Telas`, `${Object.keys(this.s.visto).length}/${Object.keys(TELAS).length}`],
        [`Fragmentos`, String(this.s.frag)],
        [`Quedas`, String(this.s.mortes)],
      ];
    }
    chaveMapa() {
      return `${this.passo?.i}|${this.tela.id}|${Object.keys(this.s.visto).length}|${Object.keys(this.s.flags).length}`;
    }
    recomeca() {
      let s = this.s;
      s.ciclo++;
      let guarda = [`tem:bomba`, `tem:chama`, `tem:botas`, `tem:gelo`, `tem:manopla`, `tem:olho`, `eremita`, `intro`, `quest:lanterna`];
      s.flags = Object.fromEntries(Object.keys(s.flags).filter((k) => s.flags[k] && (guarda.includes(k) || /^(q|aceita|feita):/.test(k))).map((k) => [k, 1]));
      // o que aumenta vida e frascos fica; o resto dos baús volta
      for (let t of Object.values(TELAS)) t.g.forEach((lin, l) => lin.forEach((k, c) => /^(frag|frasco|bolsa|ferramenta)/.test(t.itens[k]?.bau ?? ``) && (s.flags[`bau:${t.id}@${c},${l}`] = 1)));
      ((s.chaves = {}), (s.ponto = null), (s.volta = {}));
      this.voltaAoPonto();
    }
  }

  const COR_MAPA = { gelo: [0x5a90c0], areia: [0xb08a50], lua: [0x4a4a90], avesso: [0x8a2a5a], virado: [0x5a7a4a], vale: [0x7f8a2a, 0x3e7a66, 0x7a5648, 0xc8a868, 0xbcd0e4, 0xc88a4a, 0x4e4488], gruta: [0x6a5a7a], raiz: [0x4e8a4a], mare: [0x3a8a90], brasa: [0xa04a2a], sant: [0x8a7ab0] };
  const VALE = {
    id: `vale`,
    nome: `Vale das Runas`,
    municao: `bomba`,
    ferramentas: (s) => FERRAMENTAS.filter((f) => s.flag(`tem:${f}`)).length,
    inicio: () => ({ bombas: 0, eq: [null, null, null] }),
    // Jogo salvo antes das missões e dos poderes do vale.
    migra: (s) => {
      let f = s.flags;
      f.eremita && (s.dom.centelha = 1);
      f[`runa:1`] && (s.dom.onda = 1);
      f[`runa:2`] && (s.dom.meteoro = 1);
      for (let k of [`cacada`, `viking`]) f[k] && ((f[`aceita:${k}`] = f[`feita:${k}`] = 1), delete f[k]);
      s.eq = [...PODERES_VALE.filter((h) => s.dom[h.dom]).map((h) => h.id), null, null, null].slice(0, 3);
    },
    // os poderes de mestre só aparecem para a linhagem que os aprende
    habs: (s) => PODERES_VALE.filter((h) => !h.classe || !s || mestreDe(s.classId) === h.classe),
    doms: DOMS,
    nomeHabs: `Poderes`,
    semHab: `Encaixe vazio: escolha um poder na tela Poderes`,
    energia: !0,
    icoFerramenta: (k) => ({ chama: [`av`, `lanterna`], gelo: [`extra`, 8], olho: [`av`, `orbe`] })[k] ?? [`bomba`, 0],
    dicaFerramenta: (s) => ({ chama: `Lanterna de Chama: queima espinhos e acende tochas. T troca.`, gelo: `Cajado de Geada: congela a água à frente por 9 s. T troca.`, olho: `Olho da Lua: mostra as pontes invisíveis por 9 s. T troca.`, bomba: `Bomba: abre pedras e paredes rachadas. T troca.` })[s.s.ferramenta] ?? `Ferramenta: ainda não achada`,
    qtdFerramenta: (s) => (s.s.ferramenta === `bomba` ? s.s.bombas : null),
    legenda: [[`#ffb52e`, `Missão principal`], [`#9fd8ff`, `Pedido`], [`#e07aff`, `Prova`], [`#7fe8ff`, `Marco`], [`#ff5a5a`, `Chefe`], [`#ffd86a`, `Baú`]],
    ajuda: `WASD anda · J ou clique ataca · K ou botão direito usa a ferramenta · T troca · C frasco · E conversa e abre · M mapa · Espaço esquiva · Q, R e X poderes · L missões · P escolhe poderes`,
    ajudaToque: `Arraste o direcional para andar. O botão grande ataca; os menores usam frasco e ferramenta. Toque no mapa para ver missões e poderes.`,
    bolsa: (s) => [
      [`bomba`, [`bomba`, 0], `Bombas: abrem pedras e paredes rachadas`, () => (s.flag(`tem:bomba`) ? `${s.s.bombas}/${s.s.bombasMax}` : null)],
      [`chama`, [`av`, `lanterna`], `Lanterna de Chama: queima espinhos e acende tochas`, () => (s.flag(`tem:chama`) ? `` : null)],
      [`gelo`, [`extra`, 8], `Cajado de Geada: congela a água à frente`, () => (s.flag(`tem:gelo`) ? `` : null)],
      [`olho`, [`av`, `orbe`], `Olho da Lua: revela e firma as pontes invisíveis`, () => (s.flag(`tem:olho`) ? `` : null)],
      [`manopla`, [`extra`, 9], `Manopla do Titã: insista contra um fardo pesado para parti-lo`, () => (s.flag(`tem:manopla`) ? `` : null)],
      [`chave`, [`av`, `chave`], `Chaves pequenas deste templo`, () => s.s.chaves[s.lugar] || null],
      [`chavechefe`, [`av`, `chavechefe`], `Chave do guardião deste templo`, () => (s.flag(`chefe:${s.lugar}`) ? `` : null)],
      ...RUNAS.map((n, i) => [`runa${i}`, [`av`, RUNA_PECA[i]], n, () => (s.flag(`runa:${i}`) ? `` : null)]),
      ...VOZES.map((n, i) => [`voz${i}`, [`av`, `canto${i}`], n, () => (s.flag(`voz:${i}`) ? `` : null)]),
    ],
    // `grande` = o mapa inteiro (menu); no HUD aparece só um pedaço em volta da tela atual.
    pintaMapa(cv, sim, px, grande) {
      let mapa = sim.lugar,
        ids = Object.keys(TELAS).filter((k) => k.startsWith(`${mapa}:`) && (mapa !== `gruta` || k === sim.tela.id)),
        pos = (k) => (mapa === `gruta` ? [0, 0] : k.split(`:`)[1].split(`,`).map(Number)),
        faixa = (i, max) => {
          let v = ids.map((k) => pos(k)[i]),
            a = Math.min(...v),
            b = Math.max(...v);
          if (!grande && b - a >= max) ((a = Math.max(a, Math.min(b - max + 1, pos(sim.tela.id)[i] - (max >> 1)))), (b = a + max - 1));
          return [a, b];
        },
        [c0, c1] = faixa(0, 5),
        [l0, l1] = faixa(1, 4),
        cols = c1 - c0 + 1,
        lins = l1 - l0 + 1,
        w = 8 * px,
        h = 5 * px,
        g = cv.getContext(`2d`),
        hex = (n) => `#${n.toString(16).padStart(6, `0`)}`;
      ((cv.width = cols * w + px), (cv.height = lins * h + px));
      let marcas = sim.marcasMapa();
      for (let k of ids) {
        let [c, l] = pos(k),
          t = TELAS[k],
          x = (c - c0) * w + px,
          y = (l - l0) * h + px,
          visto = sim.s.visto[k],
          cor = COR_MAPA[mapa];
        if (c < c0 || c > c1 || l < l0 || l > l1) continue;
        g.fillStyle = visto ? hex(cor[t.clima ?? 0] ?? cor[0]) : `rgba(255,255,255,.07)`;
        g.fillRect(x, y, w - px, h - px);
        let losango = (cor, r) => {
          let mx = x + (w - px) / 2,
            my = y + (h - px) / 2;
          for (let [q, f] of [[r + px * 0.5, `#14101a`], [r, cor]]) ((g.fillStyle = f), g.beginPath(), g.moveTo(mx, my - q), g.lineTo(mx + q, my), g.lineTo(mx, my + q), g.lineTo(mx - q, my), g.fill());
        },
          marca = () => (k === marcas.prova ? losango(`#e07aff`, px * 1.3) : k === marcas.alvo ? losango(`#ffb52e`, px * 1.5) : marcas.lado.includes(k) && losango(`#9fd8ff`, px * 1.1));
        if (!visto) {
          marca();
          continue;
        }
        g.fillStyle = hex(mixHex(cor[t.clima ?? 0] ?? cor[0], 0xffffff, 0.35));
        for (let [d, s] of Object.entries(t.saidas)) {
          if (s.tipo && !sim.s.flags[s.flag]) g.fillStyle = `#e05a4a`;
          else g.fillStyle = hex(mixHex(cor[t.clima ?? 0] ?? cor[0], 0xffffff, 0.35));
          d === `n` ? g.fillRect(x + w / 2 - px * 1.5, y - px, px * 2, px) : d === `o` ? g.fillRect(x - px, y + h / 2 - px * 1.5, px, px * 2) : d === `s` ? g.fillRect(x + w / 2 - px * 1.5, y + h - px, px * 2, px) : g.fillRect(x + w - px, y + h / 2 - px * 1.5, px, px * 2);
        }
        // baú que ficou para trás e chefe vencido
        let falta = t.g.some((lin, j) => lin.some((q, i) => t.itens[q]?.bau && !sim.s.flags[`bau:${k}@${i},${j}`]));
        falta && ((g.fillStyle = `#ffd86a`), g.fillRect(x + px, y + px * 0.8, px, px));
        t.chefe && ((g.fillStyle = sim.s.flags[`chefe-caiu:${t.chefe}`] ? `#8fe08a` : `#ff5a5a`), g.fillRect(x + w - px * 3, y + px * 0.8, px, px));
        Object.values(t.itens).some((i) => i.marco && sim.s.flags[`marco:${k}`]) && ((g.fillStyle = `#7fe8ff`), g.fillRect(x + px, y + h - px * 3, px, px));
        marca();
        k === sim.tela.id && ((g.strokeStyle = `#ffffff`), (g.lineWidth = Math.max(1, px * 0.6)), g.strokeRect(x, y, w - px, h - px));
      }
    },
  };

  // ===== Cena =====
  class ValeCena extends AvCena {
    constructor() {
      super(`vale`);
    }
    init(e) {
      (super.init(e), (this.sinais = []), (this.trevas = null), (this.nsinal = 0), (this.desliza = null), (this.chaoVale = null), (this.gente = []));
    }
    // Cor de cada ponto das folhas de ladrilho, lida uma vez só.
    lePontos(folha) {
      let k = (this.pontos ??= {});
      if (!k[folha]) {
        let img = this.textures.get(folha).getSourceImage(),
          c = document.createElement(`canvas`);
        ((c.width = img.width), (c.height = img.height));
        let g = c.getContext(`2d`, { willReadFrequently: !0 });
        (g.drawImage(img, 0, 0), (k[folha] = { d: new Uint32Array(g.getImageData(0, 0, c.width, c.height).data.buffer), w: c.width }));
      }
      return k[folha];
    }
    // Desenha o chão da tela numa textura só. Parede, água, buraco, areia e trilha têm beirada curva (`cobertura`),
    // a mesma que a máscara de passagem usa; só os objetos seguem a grade.
    montaSala({ de, corte, refaz }) {
      let sim = this.sim,
        t = sim.tela,
        key = `avs-vale-${(this.nSala = (this.nSala ?? 0) + 1)}`,
        W = COLS * 32,
        H = LINS * 32,
        tex = this.textures.createCanvas(key, W, H),
        g = tex.getContext(),
        fora = t.clima !== undefined,
        q = t.clima ?? t.tema,
        T = this.lePontos(`av-terreno`),
        R = this.lePontos(`arenas`),
        dados = g.createImageData(W, H),
        px = new Uint32Array(dados.data.buffer),
        rnd = (c, l, n) => Math.abs(Math.sin((c * 12.9898 + l * 78.233 + t.id.length) * 43758.5453) * n) | 0,
        cel = (c, l) => t.g[Math.max(0, Math.min(LINS - 1, l))][Math.max(0, Math.min(COLS - 1, c))],
        // ponto (x, y) do ladrilho `i` da linha `lin` de uma folha
        pt = (F, i, lin, x, y) => F.d[(lin * 32 + (y & 31)) * F.w + i * 32 + (x & 31)],
        // mistura uma cor (r, g, b) com força `k`
        mix = (p, rr, gg, bb, k) => {
          let r = p & 255, g = (p >> 8) & 255, b = (p >> 16) & 255;
          return (0xff000000 | ((b + (bb - b) * k) << 16) | ((g + (gg - g) * k) << 8) | (r + (rr - r) * k)) >>> 0;
        },
        // chão comum; dentro dos templos o meio da sala tem um piso nobre, redondo
        nobre = (c, l) => !fora && ((c + 0.5 - COLS / 2) / (COLS / 2 - 3.6)) ** 2 + ((l + 0.5 - LINS / 2) / (LINS / 2 - 2.4)) ** 2 < 1,
        chao = (c, l, x, y) => {
          let r = rnd(c, l, 100);
          return fora ? pt(T, r < 70 ? 0 : r < 82 ? 1 : r < 92 ? 2 : 3, q, x, y) : pt(R, r % 6, q, x, y);
        },
        agua = fora ? (q === 2 ? 7 : 2) : q === 9 ? 3 : q,
        // pontes e lajes ficam sobre o que houver em volta: buraco ou água
        fundo = t.g.some((lin) => lin.includes(`O`)) ? `O` : `~`,
        molhado = (k) => k === `~` || ((k === `=` || k === `%`) && sim.liquido(k)) || (`{}`.includes(k) && fundo === `~`),
        vazio = (k) => k === `O` || k === `:` || (`{}`.includes(k) && fundo === `O`),
        // Pinta uma camada: `cor(x, y, c, l, v)`, com `v` = quanto o ponto está dentro (0,5 = beirada). Só calcula a curva onde há beirada.
        camada = (eh, cor, borda = 0.5) => {
          let cobre = cobertura(t, (c, l) => eh(cel(c, l), c, l));
          for (let l = 0; l < LINS; l++)
            for (let c = 0; c < COLS; c++) {
              let n = 0;
              for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) eh(cel(c + i, l + j), c + i, l + j) && n++;
              if (!n) continue;
              for (let y = l * 32; y < l * 32 + 32; y++)
                for (let x = c * 32; x < c * 32 + 32; x++) {
                  let v = n === 9 ? 1 : cobre((x + 0.5) / 32, (y + 0.5) / 32) + 0.05 * Math.sin(x * 0.41 + y * 0.23) * Math.sin(y * 0.37 - x * 0.19);
                  v >= borda && (px[y * W + x] = cor(x, y, c, l, v));
                }
            }
        };
      for (let l = 0; l < LINS; l++) for (let c = 0; c < COLS; c++) for (let y = l * 32; y < l * 32 + 32; y++) for (let x = c * 32; x < c * 32 + 32; x++) px[y * W + x] = chao(c, l, x, y);
      fora || camada((k, c, l) => nobre(c, l), (x, y, c, l, v) => (v < 0.56 ? mix(pt(R, 9, q, x, y), 0, 0, 0, 0.35) : pt(R, 9 + (rnd(c, l, 100) % 3), q, x, y)));
      camada((k) => k === `,`, (x, y, c, l, v) => (v < 0.55 ? mix(pt(T, 4, fora ? q : 0, x, y), 0, 0, 0, 0.3) : pt(T, 4 + (rnd(c, l, 100) & 1), fora ? q : 0, x, y)));
      // gelo liso, com riscos de luz, e areia movediça, em anéis
      camada((k) => k === `i`, (x, y, c, l, v) => {
        let p = mix(pt(R, rnd(c, l, 100) % 6, 4, x, y), 176, 226, 250, 0.5);
        return v < 0.56 ? mix(p, 255, 255, 255, 0.55) : (x + y * 2) % 71 < 3 && (x * 3 + y) % 97 < 46 ? mix(p, 255, 255, 255, 0.5) : p;
      });
      camada((k) => k === `a`, (x, y, c, l, v) => {
        let p = mix(fora ? pt(T, 0, q, x, y) : pt(R, 0, 8, x, y), 96, 62, 30, 0.34);
        return v < 0.56 ? mix(p, 60, 36, 16, 0.35) : Math.floor(v * 9 + Math.sin(x * 0.12) * 0.7 + Math.cos(y * 0.15) * 0.7 + (x + y) / 26) % 3 === 0 ? mix(p, 255, 226, 160, 0.12) : p;
      });
      camada(molhado, (x, y, c, l, v) => {
        let p = pt(R, 12 + (rnd(c, l, 100) & 1), agua, x, 16 + (y & 15));
        return v < 0.54 ? mix(p, 255, 255, 255, fora ? 0.5 : 0.3) : v < 0.62 ? mix(p, 255, 255, 255, 0.14) : p;
      });
      camada(vazio, (x, y, c, l, v) => (v < 0.54 ? mix(pt(R, 0, fora ? 1 : q, x, y), 0, 0, 0, 0.25) : 0xff0e0608));
      // parede: topo escuro e, onde ela dá para o chão de baixo, a face de pedra
      let topo = new Uint8Array(W * H);
      {
        let cobre = cobertura(t, (c, l) => t.g[l][c] === `#`);
        for (let l = 0; l < LINS; l++)
          for (let c = 0; c < COLS; c++) {
            let n = 0;
            for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) cel(c + i, l + j) === `#` && n++;
            if (!n) continue;
            for (let y = l * 32; y < l * 32 + 32; y++) for (let x = c * 32; x < c * 32 + 32; x++) (n === 9 || cobre((x + 0.5) / 32, (y + 0.5) / 32) + 0.045 * Math.sin(x * 0.5 + y * 0.31) >= 0.5) && (topo[y * W + x] = 1);
          }
        const FACE = 27;
        for (let x = 0; x < W; x++) {
          let run = 99;
          for (let y = H - 1; y >= 0; y--) {
            let i = y * W + x;
            if (!topo[i]) {
              run = 0;
              continue;
            }
            run++;
            let lin = 32 - Math.min(32, run),
              lado = (x > 0 && !topo[i - 1]) || (x < W - 1 && !topo[i + 1]),
              cima = y > 0 && !topo[i - W];
            if (run <= FACE) px[i] = fora ? pt(T, 7, q, x, lin) : pt(R, 14, q, x, lin);
            else px[i] = fora ? pt(T, 6, q, x, y) : mix(pt(R, 15, q, x, y), 12, 8, 20, 0.62);
            run > FACE && run < FACE + 4 ? (px[i] = mix(px[i], 255, 245, 225, fora ? 0.28 : 0.2)) : (cima || lado) && run > FACE && (px[i] = mix(px[i], 255, 245, 225, 0.16));
            run === 1 && (px[i] = mix(px[i], 0, 0, 0, 0.5));
          }
        }
        // sombra da parede no chão logo abaixo dela
        for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) if (!topo[y * W + x]) for (let d = 1; d < 9 && d <= y; d++) if (topo[(y - d) * W + x]) {
          px[y * W + x] = mix(px[y * W + x], 0, 0, 0, 0.36 - d * 0.03);
          break;
        }
      }
      g.putImageData(dados, 0, 0);
      // lajes da maré e pontes de lua: a passagem que depende de alavanca fica marcada mesmo quando não dá para pisar
      for (let l = 0; l < LINS; l++)
        for (let c = 0; c < COLS; c++) {
          let k = t.g[l][c];
          if (!`=%{}`.includes(k)) continue;
          let firme = !sim.liquido(k),
            lua = `{}`.includes(k);
          g.fillStyle = lua ? (firme ? (k === `{` ? `rgba(196,214,255,.92)` : `rgba(122,104,190,.95)`) : k === `{` ? `rgba(196,214,255,.13)` : `rgba(150,130,230,.16)`) : firme ? `rgba(190,235,240,.34)` : `rgba(255,255,255,.12)`;
          g.fillRect(c * 32 + 1, l * 32 + 1, 30, 30);
          if (lua && firme) for (let i = 0; i < 4; i++) ((g.fillStyle = `rgba(255,255,255,${i & 1 ? 0.1 : 0.22})`), g.fillRect(c * 32 + 3, l * 32 + 3 + i * 7, 26, 4));
        }
      tex.refresh();
      let velho = this.chaoVale,
        im = this.add.image(0, 0, key).setScale(PIXEL).setDepth(-1e6 + 1);
      (this.worldLayer.add(im), (this.chaoVale = im));
      let tira = () => {
        if (!velho) return;
        let k = velho.texture.key;
        (velho.destroy(), this.textures.remove(k));
      };
      if (de && velho) {
        // a tela nova entra pelo lado e a câmera corre até ela
        let d = { n: [0, -1], s: [0, 1], o: [-1, 0], l: [1, 0] }[de];
        ((this.desliza = { x: (d[0] * (COLS * L + velho.displayWidth)) / 2, y: (d[1] * (LINS * L + velho.displayHeight)) / 2, t: 0.32 }), velho.setPosition(this.desliza.x, this.desliza.y));
        this.time.delayedCall(340, tira);
      } else {
        tira();
        refaz || this.clareia(corte ? 260 : 120);
      }
      this.applyZoom();
      for (let b of this.gente) b.destroy();
      this.gente = [];
      fora && this.enfeita(t);
      for (let o of sim.coisas)
        if (o.k === `npc` && o.sprite !== `pedrarruna`) {
          let q = ch(o.x, o.y),
            n = G.NPCS[o.sprite],
            s = this.add.sprite(q.sx, q.sy + 6, n.tex, n.fr ?? 0).setOrigin(0.5, n.oy).setScale(n.esc * (o.esc ?? 1)).setDepth(q.sy).setTint(o.cor ?? 0xffffff);
          // altura do desenho sem a borda vazia, para o sinal ficar acima da cabeça de cada um
          o.topo = (n.oy * s.frame.realHeight - s.frame.y) * s.scaleY + 6;
          (n.anim && s.play(n.anim, !0), this.worldLayer.add(s), this.gente.push(s));
        }
    }
    // Mata, rochas e pinheiros em cima da borda: tira o ar de caixa. Embaixo da tela só vai coisa baixa, para não tapar o herói.
    enfeita(t) {
      let n = 0,
        z = (c, l, k) => {
          let q = Math.sin(c * 91.7 + l * 47.3 + k * 13.1 + t.id.length * 7.7 + t.id.charCodeAt(5) * 3.1) * 9973.13;
          return q - Math.floor(q);
        },
        muro = (c, l) => l < 0 || c < 0 || l >= LINS || c >= COLS || t.g[l][c] === `#`;
      for (let l = 0; l < LINS; l++)
        for (let c = 0; c < COLS; c++) {
          if (!muro(c, l) || n > 34 || !muro(c, l + 1)) continue;
          // só onde a copa não cobre chão: mais acima e dos lados também é borda
          let alto = muro(c, l - 1) && muro(c, l - 2) && (muro(c - 1, l - 1) || muro(c + 1, l - 1)),
            s = z(c, l, 1);
          if (s > (alto ? 0.5 : 0.34)) continue;
          let v = z(c, l, 2),
            x = cx(c) + (z(c, l, 3) - 0.5) * 30,
            q = ch(x, cy(l) + (z(c, l, 4) - 0.5) * 24),
            [fr, cor] = alto ? this.arvoreDe(t.clima, v) : [AV_FR[t.clima === 5 || v < 0.4 ? (v < 0.2 ? `rochedo` : `pedra`) : `arbusto${[``, `1`, `2`, ``, `4`, `5`, `6`][t.clima]}`], 0xffffff],
            im = this.add.image(q.sx, q.sy + 26, alto ? `av-grandes` : `av-pecas`, fr).setOrigin(0.5, 1).setScale((alto ? 1.05 + 0.3 * z(c, l, 5) : 1.7 + 0.5 * z(c, l, 5)) * (v > 0.5 ? -1 : 1), alto ? 1.05 + 0.3 * z(c, l, 5) : 1.7 + 0.5 * z(c, l, 5)).setTint(cor).setDepth(q.sy + 6);
          (this.worldLayer.add(im), this.gente.push(im), n++);
        }
    }
    // Que árvore cresce em cada clima: quadro de `av-grandes` e cor.
    arvoreDe(clima, v) {
      let l = [[[0], [6], [0], [1]], [[1], [6], [1]], [[2], [5], [4], [5]], [[0], [6]], [[1, 0xd4ecff], [5, 0xdcecff], [1, 0xe8f6ff]], [[5, 0xe8c090], [5, 0xffd8a8]], [[6, 0x9a88e0], [5, 0xa898d8], [1, 0x8a80d0]]][clima],
        [fr, cor = 0xffffff] = l[Math.floor(v * l.length) % l.length];
      return [fr, cor];
    }
    // Chão do passo: grama, terra ou areia lá fora (a trilha é de pedra); nos templos, o piso do tema.
    piso(p) {
      let t = this.sim.tela,
        c = Math.floor((p.x + MX) / L),
        l = Math.floor((p.y + MY) / A),
        k = t?.g[l]?.[c];
      if (!t) return null;
      if (k === `=` || k === `%`) return `agua`;
      if (k === `i`) return `neve`;
      if (k === `a`) return `areia`;
      if (t.clima !== undefined) return k === `,` ? `pedra` : [`grama`, `grama`, `terra`, `areia`, `neve`, `areia`, `grama`][t.clima];
      return l > 2 && l < LINS - 3 && c > 5 && c < COLS - 6 ? `pedra` : (G.PISO_TEMA[t.tema]?.[0] ?? `pedra`);
    }
    updateCamera() {
      let q = ch(this.sim.player.x, this.sim.player.y),
        cam = this.cameras.main,
        w = cam.width / cam.zoom,
        h = cam.height / cam.zoom,
        lx = Math.max(0, (COLS * L - w) / 2),
        ly = Math.max(0, (LINS * L - h) / 2),
        x = Math.max(-lx, Math.min(lx, q.sx)),
        y = Math.max(-ly, Math.min(ly, q.sy)),
        d = this.desliza;
      if (d) {
        d.t -= this.game.loop.delta / 1e3;
        let k = Math.max(0, d.t / 0.32);
        k = k * k * (3 - 2 * k);
        ((x += (d.x - 0) * k), (y += d.y * k));
        d.t <= 0 && (this.desliza = null);
        ((this.camX = x), (this.camY = y));
      } else ((this.camX += (x - this.camX) * 0.2), (this.camY += (y - this.camY) * 0.2));
      cam.centerOn(this.camX, this.camY);
    }
    applyZoom() {
      // a tela inteira cabe no computador; no celular a câmera chega perto e segue o herói
      let W = this.scale.width,
        H = this.scale.height,
        // tela maior que a comum não afasta a câmera: ela segue o herói
        c = Math.min(COLS, 18),
        l = Math.min(LINS, 11),
        cabe = Math.min(W / (c * L), H / (l * L)),
        cobre = Math.max(W / (c * L), H / (l * L));
      this.cameras.main.setZoom(TOQUE ? Math.max(W, H) / 860 : Math.min(cobre, cabe * 1.2));
    }
    desenhaSala(g) {
      let sim = this.sim,
        now = this.time.now,
        clima = sim.tela.clima ?? (sim.lugar === `mare` ? 1 : sim.lugar === `brasa` ? 2 : 0),
        suf = [``, `1`, `2`, ``, `4`, `5`, `6`][clima],
        fora = sim.tela.clima !== undefined;
      this.nsinal = 0;
      for (let [fr, c, l] of sim.tela.casas ?? []) {
        let q = ch(cx(c + 1), cy(l + 1)),
          b = q.sy + 30,
          [px, py] = FUMO[fr] ?? [];
        this.disco(q.sx, b - 4, CASA_L[fr], 20, 0x0a0612, 0.35);
        this.ob(fr, q.sx, b, q.sy + 8, { folha: `av-vila`, esc: 3 });
        px !== void 0 && this.ob(4 + (Math.floor(now / 160 + c) % 6), q.sx + px * 3, b - py * 3, q.sy + 9, { folha: `av-vila`, esc: 3, alpha: 0.8 });
      }
      for (let o of sim.coisas) {
        let q = ch(o.x, o.y),
          x = q.sx,
          y = q.sy,
          b = y + 26; // base do ladrilho
        if (o.some) {
          o.k === `mato` && this.ob(`toco`, x, b - 6, CHAO_OB, { alpha: 0.7, esc: 1.5 });
          continue;
        }
        switch (o.k) {
          case `mato`:
            this.ob(`moita${suf}`, x, b, y + 8, { esc: 2, vira: (o.c + o.l) & 1 });
            break;
          case `arbusto`:
            this.ob(`arbusto${suf}`, x, b, y + 8, { esc: 2 });
            break;
          case `arvore`:
            this.disco(x, b - 6, 60, 22, 0x0a0612, 0.3);
            {
              let [fr, cor] = this.arvoreDe(clima, ((o.c * 7 + o.l * 13) % 10) / 10);
              this.ob(fr, x, b, y + 10, { folha: `av-grandes`, esc: 1.25, vira: (o.c + o.l) & 1, cor });
            }
            break;
          case `fardo`:
            this.disco(x, b - 4, 62, 20, 0x0a0612, 0.4);
            this.ob(`bloco`, x, b + 3, y + 5, { esc: 2.15, cor: 0xb8a88a });
            this.barra(x - 24, y - 16, 48, 5, 0x3a3440, 0.9);
            this.barra(x - 24, y + 6, 48, 5, 0x3a3440, 0.9);
            break;
          case `canto`:
          case `voz`: {
            let forte = (o.brilho ?? 0) * 2,
              cor = COR_CANTO[o.n];
            this.disco(x, y + 12, 84 + 60 * forte + 5 * Math.sin(now / 300 + o.n), 46 + 30 * forte, cor, o.lig || forte ? 0.4 : 0.16);
            this.ob(`canto${o.n}`, x, b + 2, y + 6, { esc: (o.k === `voz` ? 1.7 : 1.4) + 0.12 * forte });
            break;
          }
          case `regente`:
            this.disco(x, y + 12, 90, 44, 0xffffff, 0.12 + (sim.toca ? 0.2 : 0));
            this.ob(`altar`, x, b, y + 6, { esc: 1.7 });
            break;
          case `coro`:
            this.disco(x, y + 10, 200, 120, 0xc79aff, 0.14);
            this.ob(`monolito`, x, b + 6, y + 6, { esc: 2 });
            for (let i = 0; i < 6; i++) {
              let a = (i / 6) * Math.PI * 2 - Math.PI / 2;
              this.ob(`canto${i}`, x + Math.cos(a) * 108, y + Math.sin(a) * 70 + 20, y + Math.sin(a) * 70, { esc: 0.8, alpha: sim.flag(`voz:${i}`) ? 1 : 0.35 });
            }
            break;
          case `cristal`:
            this.disco(x, y + 10, 80 + 6 * Math.sin(now / 200), 44, 0xfff0a8, 0.35);
            this.ob(`cristal`, x, b, y + 6, { esc: 1.8, cor: 0xfff4c8 });
            break;
          case `prisma`:
            this.disco(x, b - 6, 50, 18, 0x0a0612, 0.4);
            this.ob(`mesa`, x, b, y + 5, { esc: 1.3, cor: 0xa8a8b8 });
            this.risca(o.vira ? [{ x: x - 20, y: y - 36 }, { x: x + 20, y: y + 2 }] : [{ x: x - 20, y: y + 2 }, { x: x + 20, y: y - 36 }], 9, 0x3a4a60, 1, y + 6);
            this.risca(o.vira ? [{ x: x - 18, y: y - 34 }, { x: x + 18, y: y }] : [{ x: x - 18, y: y }, { x: x + 18, y: y - 34 }], 4, 0xc8f0ff, 1, y + 6.1);
            break;
          case `orbe`:
            this.disco(x, y + 10, 80, 44, 0xffe08a, sim.flag(`abre:${sim.tela.id}`) ? 0.5 : 0.1);
            this.ob(`orbe`, x, b, y + 6, { esc: 1.8, cor: sim.flag(`abre:${sim.tela.id}`) ? 0xffe8a0 : 0xffffff });
            break;
          case `vaso`:
            this.ob((o.c * 3 + o.l) % 3 === 0 ? `barril` : (o.c + o.l) % 2 ? `jarra` : `anfora`, x, b - 4, y + 6, { esc: 2 });
            break;
          case `pedra`:
            this.ob(`rochedo`, x, b + 2, y + 8, { esc: 2, vira: o.c & 1 });
            break;
          case `racha`:
            this.ob(`rochedo`, x, b + 4, y + 4, { esc: 2, cor: 0xd8c0a0 });
            g.lineStyle(3, 0x14101a, 0.95).beginPath().moveTo(x - 12, y - 22).lineTo(x + 2, y - 8).lineTo(x - 6, y + 4).lineTo(x + 8, y + 20).strokePath();
            this.disco(x + 1, y - 6, 8, 26, 0x120c18, 0.8);
            break;
          case `espinho`:
            this.ob(`espinho`, x, b, y + 8, { esc: 1.6, vira: o.c & 1 });
            break;
          case `bloco`:
            this.disco(x, b - 4, 60, 20, 0x0a0612, 0.35);
            this.ob(`bloco`, x, b + 2, y + 4, { esc: 2 });
            break;
          case `placa`:
            this.ob(o.funda || o.apertada ? `placa1` : `placa0`, x, y + 26, CHAO_OB, { esc: 2 });
            break;
          case `tocha`:
            this.ob(0, x, b, y + 4, { folha: `braseiro`, esc: 1.5, oy: 1 });
            o.acesa ? this.fogo(x, b - 34, y + 5, now + o.c * 90) : 0;
            break;
          case `alavanca`:
            this.disco(x, b - 8, 34, 14, 0x0a0612, 0.4);
            this.ob(o.lig ? `alavanca1` : `alavanca0`, x, b - 2, y + 6, { esc: 1.8 });
            break;
          case `lamina`:
            this.disco(x, y + 14, 44, 16, 0x0a0612, 0.4);
            this.px(`lamina`, Math.floor(now / (o.est === `vai` ? 30 : 90)), x, y, y + 6, 1.7, 1, o.est === `vai` ? 0xffb0a0 : 0xffffff);
            break;
          case `lapide`:
            this.ob(`lapide`, x, b, y + 6, { esc: 2 });
            break;
          case `coluna`:
            fora ? this.ob(`monolito`, x, b + 2, y + 8, { esc: 1.5 }) : this.ob(sim.tela.tema * 3, x, b + 4, y + 8, { folha: `adornos`, esc: 1.5 });
            break;
          case `cor`: {
            let viva = o.cor ? sim.flag(`geral:cor`) : !sim.flag(`geral:cor`);
            viva ? this.ob(`bloco`, x, b + 2, y + 4, { esc: 2, cor: o.cor ? 0x6a9aff : 0xff6a6a }) : this.disco(x, y + 8, 46, 34, o.cor ? 0x6a9aff : 0xff6a6a, 0.35);
            break;
          }
          case `bau`:
            this.disco(x, b - 6, 60, 22, 0x0a0612, 0.4);
            o.esp && !o.aberto && this.disco(x, b - 10, 92 + 8 * Math.sin(now / 260), 40, 0xffd86a, 0.22);
            this.ob((o.esp ? 4 : 1) * 4 + (o.aberto ? 3 : 0), x, b, y + 6, { folha: `saque`, esc: 1.6, cor: o.aberto ? 0x8a8494 : 0xffffff });
            break;
          case `letreiro`:
            this.ob(`letreiro`, x, b, y + 6, { esc: 1.6 });
            break;
          case `fonte`:
            this.ob(7, x, b + 10, y + 8, { folha: `adornos`, esc: 2 });
            break;
          case `marco`:
            this.ob(o.lig ? `marco1` : `marco0`, x, y + 24, CHAO_OB, { esc: 2, escY: 1.4 });
            o.lig && this.disco(x, y + 4, 84 + 8 * Math.sin(now / 300), 48, 0x6fe0f0, 0.18);
            break;
          case `escada`:
            this.disco(x, y + 6, 54, 38, 0x05030a, 1);
            this.disco(x, y + 6, 58, 42, 0xb8a890, 0.8, 4);
            break;
          case `templo`: {
            let aberto = o.limiar ? sim.arcoAceso : !o.runas || [0, 1, 2].every((i) => sim.flag(`runa:${i}`));
            o.limiar && aberto && this.disco(x + 32, y - 20, 130, 150, 0x8fe05a, 0.14 + 0.06 * Math.sin(now / 320));
            this.ob({ virado: 5, raiz: 5, mare: 3, brasa: 6, sant: 8, gelo: 1, areia: 7, lua: 2, avesso: 9 }[o.templo.split(`:`)[0]] ?? 7, x + 32, y + 34, y - 30, { folha: `portais`, esc: 3, cor: aberto ? (o.limiar ? 0xc8ffb0 : 0xffffff) : o.limiar ? 0x4a4658 : 0x8a8498 });
            o.runas && [0, 1, 2].forEach((i) => this.ob(`runa${i}`, x - 8 + i * 40, y - 96, y - 29, { esc: 1.2, alpha: sim.flag(`runa:${i}`) ? 1 : 0.25 }));
            break;
          }
          case `saida`:
            this.ob(0, x + 32, y + 30, y - 20, { folha: `av-arcos`, esc: 1.75 });
            break;
          case `porta`:
            this.ob({ L: `porta1`, G: `porta2`, D: `porta3` }[o.tipo], x, b + 6, y + 8, { esc: 2 });
            break;
          case `npc`:
            this.disco(x, y + 8, 44, 16, 0x0a0612, 0.4);
            o.sprite === `pedrarruna` && this.ob(`pedrarruna`, x, b, y + 6, { esc: 1.25 });
            this.poeSinal(sim.sinal(o), x, y - (o.topo ?? 70) + Math.sin(now / 260) * 3);
            break;
          case `achado`:
            this.disco(x, y + 8, 80 + 10 * Math.sin(now / 240), 44, 0x9fd8ff, 0.25);
            this.ob(G.icone(`misc`, 3), x, y + 18, y + 4, { folha: `icones`, esc: 1.2 });
            break;
          case `premio`: {
            let r = o.d.runa,
              s = Math.sin(now / 240) * 5;
            this.disco(x, y + 10, 110 + s * 3, 60, 0xffe08a, 0.25);
            r === undefined ? this.ob(5 * 4, x, y + 14, y, { folha: `saque`, esc: 2 }) : this.ob(RUNA_PECA[r], x, y + s, y, { esc: 2 });
          }
        }
      }
      this.desenhaVale(g, now);
      if (sim.lutando)
        for (let lado in sim.tela.saidas)
          for (let [c, l] of abertura(lado, sim.tela.mapa === `vale`, sim.tela)) {
            let q = ch(cx(c), cy(l));
            this.ob(`porta3`, q.sx, q.sy + 32, q.sy + 8, { esc: 2 });
          }
      for (let i = this.nsinal; i < this.sinais.length; i++) this.sinais[i].setVisible(!1);
      // seta dourada da missão principal
      let gu = sim.fala ? null : sim.guia();
      if (gu) {
        let q = ch(gu.x, gu.y),
          v = Math.sin(now / 170) * 6,
          a = ((gu.ang ?? 90) * Math.PI) / 180,
          y = q.sy - (gu.cima ? 108 : 0);
        for (let i of [0, 1]) this.ob(G.icone(`glyph`, 2), q.sx + Math.cos(a) * (v - i * 15), y + Math.sin(a) * (v - i * 15), 3e4, { folha: `icones`, esc: 1.15, oy: 0.5, ang: gu.ang ?? 90, cor: 0xffc84a, alpha: i ? 0.45 : 0.95 });
      }
      for (let b of sim.bombasArmadas ?? []) {
        let q = ch(b.x, b.y),
          pisca = b.t < 0.5 && Math.floor(now / 60) % 2;
        this.disco(q.sx, q.sy + 4, 30, 12, 0x0a0612, 0.4);
        this.px(`bomba`, 0, q.sx, q.sy - 10, q.sy, 2 + (pisca ? 0.3 : 0), 1, pisca ? 0xff8a6a : 0xffffff);
      }
      for (let f of sim.fogos ?? []) {
        let q = ch(f.x, f.y);
        this.px(`brasa`, Math.floor(now / 60), q.sx, q.sy - 16, q.sy + 4, 2.4);
      }
    }
    // O que não é objeto: luz, gelo na água, pontes invisíveis, poços, vento, neve e a noite.
    desenhaVale(g, now) {
      let sim = this.sim,
        t = sim.tela,
        p = sim.player,
        P = ch(p.x, p.y);
      for (let [k, r] of sim.gelados) {
        let [c, l] = k.split(`,`).map(Number),
          q = ch(cx(c), cy(l)),
          a = r < 2 ? 0.45 + 0.4 * Math.abs(Math.sin(now / 110)) : 0.9;
        (this.disco(q.sx, q.sy, 74, 70, 0xbfeaff, a), this.disco(q.sx - 8, q.sy - 10, 34, 18, 0xffffff, a * 0.6));
      }
      if (sim.flag(`tem:olho`)) {
        let forte = Math.min(1, sim.olhoT);
        t.g.forEach((lin, l) => lin.forEach((k, c) => {
          if (k !== `:`) return;
          let q = ch(cx(c), cy(l)),
            a = 0.1 + 0.06 * Math.sin(now / 400 + c + l) + forte * 0.6;
          (this.disco(q.sx, q.sy, 58, 56, 0xb8a0ff, a), this.disco(q.sx, q.sy, 58, 56, 0xf0e8ff, a + 0.12, 3));
        }));
      }
      let luz = t.abre === `luz` && sim.raio();
      if (luz) {
        let pts = luz.pts.map((q) => ch(q.x, q.y)).map((q) => ({ x: q.sx, y: q.sy - 16 })),
          cor = luz.certo ? 0xffe08a : 0xfff4c8;
        (this.risca(pts, 14, cor, 0.22 + 0.06 * Math.sin(now / 90), 2e4), this.risca(pts, 4, 0xffffff, 0.85, 2e4 + 1));
      }
      for (let q of sim.pocos) {
        let c = ch(q.x, q.y),
          k = q.espera > 0 ? 1 - q.espera / 1.1 : 1;
        this.disco(c.sx, c.sy, q.r * 2 * k, q.r * 1.6 * k, 0x5a3a1c, q.espera > 0 ? 0.35 : 0.75);
        for (let i = 0; i < 3; i++) this.disco(c.sx, c.sy, q.r * 2 * k * (((now / 1400 + i / 3) % 1) * -1 + 1), q.r * 1.6 * k * (((now / 1400 + i / 3) % 1) * -1 + 1), 0xe8c07a, 0.4, 3);
      }
      // quanto falta para a areia engolir
      if (sim.areia > 0.05) (this.barra(P.sx - 24, P.sy - 92, 48, 7, 0x14101a, 0.85), this.barra(P.sx - 22, P.sy - 90, 44 * sim.areia, 3, 0xe8a84a, 1));
      // selo do Sem-Rosto: aro de luz e linha até a pedra que brilha
      if (sim.selo?.o) {
        let b = sim.enemies.find((m) => m.active && m.isBoss),
          q = ch(sim.selo.o.x, sim.selo.o.y);
        this.disco(q.sx, q.sy + 6, 120 + 20 * Math.sin(now / 120), 74, 0xffffff, 0.35);
        if (b) for (let i = 0, c = ch(b.x, b.y); i < 2; i++) this.disco(c.sx, c.sy, 190 + 24 * i + 8 * Math.sin(now / 160), 130 + 16 * i, 0xe07aff, 0.8, 4);
      }
      // neve, areia ao vento e vaga-lumes: poucos pontos, presos à câmera
      let cam = this.cameras.main,
        w = cam.width / cam.zoom,
        h = cam.height / cam.zoom,
        x0 = this.camX - w / 2,
        y0 = this.camY - h / 2,
        v = sim.vento,
        neve = t.clima === 4 || t.mapa === `gelo`,
        n = v ? 46 : neve ? 34 : t.clima === 5 ? 18 : t.clima === 6 ? 14 : 0;
      for (let i = 0; i < n; i++) {
        let a = i * 137.51,
          s = 0.6 + ((i * 7) % 5) / 6,
          dx = v ? v.x * 760 : neve ? 26 * Math.sin(i) - 22 : t.clima === 5 ? 210 : 12 * Math.sin(now / 900 + i),
          dy = v ? v.y * 760 : neve ? 74 : t.clima === 5 ? 14 : 10 * Math.cos(now / 800 + i),
          x = (((a * 7.3 + (now / 1e3) * dx * s - x0) % w) + w) % w,
          y = (((a * 3.9 + (now / 1e3) * dy * s - y0) % h) + h) % h;
        if (t.clima === 6 && !v) this.disco(x0 + x, y0 + y, 9, 9, 0xd8ff9a, 0.35 + 0.35 * Math.sin(now / 300 + i * 2));
        else this.barra(x0 + x, y0 + y, v ? 22 * Math.abs(v.x) + 4 : t.clima === 5 ? 14 : 4, v ? 22 * Math.abs(v.y) + 3 : t.clima === 5 ? 2 : 4, t.clima === 5 ? 0xffe0a8 : 0xffffff, 0.55);
      }
      // noite: mais funda sem a lua, no templo dela e quando Strix a apaga
      let noite = sim.escuro > 0 ? 1 : t.mapa === `virado` ? 0.34 : t.clima === 6 ? (sim.flag(`geral:lua`) ? 0.42 : 0.8) : t.mapa === `lua` ? 0.5 : 0;
      this.trevas ??= this.add.image(0, 0, G.trevasTextura(this)).setScale(4).setDepth(28e3).setVisible(!1);
      this.trevas.parentContainer || this.worldLayer.add(this.trevas);
      this.trevas.setVisible(noite > 0).setAlpha(noite).setPosition(P.sx, P.sy - 30);
    }
    // `!` ou `?` sobre a cabeça de um morador.
    poeSinal(txt, x, y) {
      if (!txt) return;
      let t = this.sinais[this.nsinal] ?? (this.sinais[this.nsinal] = this.add.text(0, 0, ``, { fontFamily: `Pirata One, Cinzel, serif`, fontSize: `38px`, color: `#ffc84a`, stroke: `#1a0f08`, strokeThickness: 7 }).setOrigin(0.5));
      (t.parentContainer || this.worldLayer.add(t), this.nsinal++);
      t.text !== txt && t.setText(txt).setColor(txt === `?` ? `#8fe0ff` : `#ffc84a`);
      t.setVisible(!0).setPosition(x, y).setDepth(29e3);
    }
    fogo(x, y, d, t) {
      this.fx(4 + (Math.floor(t / 110) % 3), x, y, d, 1.7);
      this.disco(x, y + 34, 130, 90, 0xffa04a, 0.1);
    }
    listaDe(qual) {
      let sim = this.sim,
        s = sim.s;
      if (qual === `saida`) return this.irCidade();
      if (qual === `marcos`) {
        let l = Object.values(TELAS).filter((t) => t.id !== sim.tela.id && sim.flag(`marco:${t.id}`));
        if (!l.length) return void sim.push({ type: `notice`, text: `Descanso feito. Acenda outros marcos para viajar` });
        return this.abreLista(
          `Marcos do Vale`,
          `Vida e frascos cheios. Para onde?`,
          l.map((t) => {
            let [k, i] = Object.entries(t.itens).find(([, q]) => q.marco),
              l0 = t.g.findIndex((r) => r.includes(k)),
              c0 = t.g[l0].indexOf(k);
            return { nome: i.marco, txt: t.nome, ico: [`av`, `marco1`], faz: () => (this.fechaLista(), sim.entra(t.id, { x: (c0 + 0.5) * L - (t.cols * L) / 2, y: (l0 + 0.5) * A - (t.lins * A) / 2 + 50 }, { corte: !0 })) };
          }),
        );
      }
      if (qual === `ciclo`)
        return this.abreLista(`A história recomeça?`, `Os monstros ficam mais fortes e os baús voltam. Nível, poderes, ferramentas e fragmentos ficam com você.`, [{ nome: `Começar o ciclo ${s.ciclo + 1}`, txt: `Monstros com mais vida e dano; moedas de chefe +50% por ciclo`, ico: [`glyph`, 4], faz: () => (this.fechaLista(), sim.recomeca()) }], `Ainda não`);
      if (qual === `loja`) this.loja();
    }
    loja() {
      let sim = this.sim,
        s = sim.s,
        c = (s.compras ??= {}),
        k = 1 + 0.6 * (s.ciclo - 1),
        ouro = (this.guarda(), this.sceneData.ouro?.()) ?? 0,
        itens = [
          { id: `bombas`, nome: `5 bombas`, txt: `Você leva ${s.bombas} de ${s.bombasMax}`, ico: [`bomba`, 0], preco: 60, nao: !sim.flag(`tem:bomba`) || s.bombas >= s.bombasMax, da: () => (s.bombas = Math.min(s.bombasMax, s.bombas + 5)) },
          { id: `frasco`, nome: `Frasco de cura`, txt: `Mais um gole por descanso`, ico: [`frasco`, 0], preco: 450 * 2 ** (c.frasco ?? 0), nao: (c.frasco ?? 0) >= 2, da: () => (s.frascosMax++, (s.frascos = s.frascosMax)) },
          { id: `frag`, nome: `Fragmento vital`, txt: `+6% de vida nesta aventura`, ico: [`av`, `fragmento`], preco: 600 * 2 ** (c.frag ?? 0), nao: (c.frag ?? 0) >= 3, da: () => (s.frag++, sim.recalc(), sim.healPlayer(sim.maxHp * 0.06)) },
          { id: `ponto`, nome: `Pergaminho de treino`, txt: `+1 ponto de habilidade`, ico: [`misc`, 2], preco: 500 * 2 ** (c.ponto ?? 0), nao: (c.ponto ?? 0) >= 4, da: () => s.pontos++ },
          { id: `caixa`, nome: `Caixa surpresa`, txt: `Um equipamento de nível alto para a área`, ico: [`misc`, 4], preco: 300 + 150 * (c.caixa ?? 0), da: () => sim.grantDrop(sim.dropTier(2), sim.player.x, sim.player.y) },
        ];
      this.abreLista(
        `Mercador Kobold`,
        `Você tem ${base.num(ouro)} moedas no banco.`,
        itens.map((i) => {
          let preco = Math.round(i.preco * k);
          return { ...i, preco, nao: i.nao || ouro < preco, faz: () => this.sceneData.onGasta?.(preco) && ((c[i.id] = (c[i.id] ?? 0) + 1), i.da(), sim.guarda(), this.loja()) };
        }),
      );
    }
  }
  const CHAO_OB = -7e5;
  return { ValeSim, ValeCena, VALE, TELAS };
}
