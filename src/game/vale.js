// Vale das Runas: aventura vista de cima, tela por tela, no estilo dos Zeldas antigos.
// Mapa em vale-mapa.js; moradores, missões e poderes em vale-historia.js; o que é comum às duas aventuras está em aventura.js.
import { montaMapa, abertura, vizinha, MONSTRO, COLS, LINS } from "./vale-mapa.js";
import { RUNAS, NPCS, HISTORIA, CONTA, MISSOES, PROSA, PODERES_VALE, DOMS, passoAtual, caminho, entradaDe } from "./vale-historia.js";

const L = 64, // largura do ladrilho no mundo
  A = 80, // altura do ladrilho no mundo (64 na tela, pela inclinação do chão)
  MX = (COLS * L) / 2,
  MY = (LINS * A) / 2,
  CEL = 16; // célula da máscara de passagem
const cx = (c) => (c + 0.5) * L - MX,
  cy = (l) => (l + 0.5) * A - MY;
// Casas do Vale (quadros de vila-arte.js): boca da chaminé, medida do meio da base, e largura da sombra.
const FUMO = [[-16, 83], [16, 83], [11, 54]],
  CASA_L = [246, 246, 140, 92];
const FERRAMENTAS = [`bomba`, `chama`];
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
  "[": { k: `cor`, cor: 1 },
  "]": { k: `cor`, cor: 0 },
};
const CHEFES = {
  raiz: { id: `raiz`, n: 11, nome: `Micélia, a Mãe-Raiz`, skin: `mushroom`, tinta: 0xb8f08a, hp: 950, dano: 13, vel: 1.7, servo: `mushroom`, servoTipo: `mushroom`, runa: 0, da: `poder:raizes`, moedas: 220 },
  mare: { id: `mare`, n: 12, nome: `Gosmarém, o Rei da Maré`, skin: `slime`, tinta: 0x7ac8ff, hp: 1500, dano: 14, vel: 1.7, servo: `slime`, servoTipo: `slime`, runa: 1, da: `passiva:coracao`, moedas: 380 },
  brasa: { id: `brasa`, n: 13, nome: `Ignar, o Senhor da Forja`, skin: `demon`, tinta: 0xffb070, hp: 1500, dano: 11.5, vel: 1.75, duro: 1, servo: `blood`, servoTipo: `swarmer`, runa: 2, da: `drop:5`, moedas: 560 },
  sant: { id: `sant`, n: 14, nome: `O Guardião Oco`, skin: `chefe4`, tinta: 0xc79aff, hp: 1300, dano: 9.4, vel: 1.9, duro: 1, servo: `skeleton`, servoTipo: `skeleton`, da: `drop:5`, moedas: 1500 },
};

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
      !this.flag(`intro`) && (this.marca(`intro`), this.diz(`Vale das Runas`, [`Um vale que a cidade esqueceu. Três templos dormem aqui, e algo sem rosto guarda o quarto.`, TOQUE ? `O botão grande ataca. Corte o mato, quebre vasos e converse com quem encontrar.` : `Clique ou J ataca na direção em que você olha. E conversa e abre. C bebe um frasco. K usa a ferramenta. M mostra o mapa.`]));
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
      return { vale: `Vale das Runas`, gruta: `Gruta`, raiz: `Templo da Raiz`, mare: `Templo da Maré`, brasa: `Forja da Brasa`, sant: `Santuário` }[this.lugar];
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
        if (s.tipo && !f[s.flag]) for (let [c, l] of abertura(lado, t.mapa === `vale`)) out.push({ k: { X: `racha`, R: `pedra`, "^": `espinho` }[s.tipo] ?? `porta`, tipo: s.tipo, flag: s.flag, porta: 1, lado, solido: 1, tiro: s.tipo !== `^`, id: `${s.flag}@${c},${l}`, c, l, x: cx(c), y: cy(l) });
      this.coisas = out;
      ((this.grade = {}), out.forEach((o) => (this.grade[`${o.c},${o.l}`] = o)));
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
        if (k === `~`) return !0;
        if (k === `O` && !this.voa) return !0;
        if (k === `=` && !this.flag(`geral:mare`)) return !0;
        if (k === `%` && this.flag(`geral:mare`)) return !0;
      }
      let o = this.grade[`${c},${l}`];
      if (!o || o.some) {
        // uma cela pode guardar escada e pedra: a última empilhada manda
        return !1;
      }
      if (o.k === `cor`) return o.cor ? this.flag(`geral:cor`) : !this.flag(`geral:cor`);
      return voando ? !!o.tiro : !!o.solido;
    }
    refazMascara() {
      let w = (COLS + 2) * 4,
        h = (LINS + 2) * 5,
        a = new Uint8Array(w * h);
      for (let l = -1; l <= LINS; l++)
        for (let c = -1; c <= COLS; c++) {
          if (this.bloqueia(c, l)) continue;
          for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) a[((l + 1) * 5 + j) * w + (c + 1) * 4 + i] = 255;
        }
      // com o chefe na sala, as passagens se fecham
      if (this.lutando) for (let lado in this.tela.saidas) for (let [c, l] of abertura(lado, this.tela.mapa === `vale`)) for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) a[((l + 1) * 5 + j) * w + (c + 1) * 4 + i] = 0;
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
      return n.passa ? !1 : this.bloqueia(c, l, !0);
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
      if (this.prova?.[0] === t.id) {
        let o = { x: 0, y: 0 };
        this.poeSolto(o);
        this.poeGuardiao(this.prova[2], this.prova[1], o.x, o.y);
      }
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
      super.updatePlayer(e, t);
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
      if (!o || o.some || o.preso || o.desliza || !(o.k === `bloco` || (o.move && !o.movida))) return void (this.forca = 0);
      if ((this.forca = (this.forca ?? 0) + e) < 0.28) return;
      let nc = c + dx,
        nl = l + dy,
        v = this.grade[`${nc},${nl}`];
      this.forca = 0;
      if (nc < 1 || nl < 1 || nc >= COLS - 1 || nl >= LINS - 1 || !/[.,"_\d]/.test(this.chaoEm(nc, nl)) || (v && !v.some && v.k !== `placa` && v.k !== `mato`)) return;
      if (this.grade[`${c},${l}`] === o) {
        let baixo = this.coisas.find((q) => q !== o && q.c === c && q.l === l);
        baixo ? (this.grade[`${c},${l}`] = baixo) : delete this.grade[`${c},${l}`];
        baixo?.k === `escada` && (baixo.some = !1);
      }
      ((o.c = nc), (o.l = nl), (o.desliza = 0.22), (o.dx = o.x), (o.dy = o.y), (this.grade[`${nc},${nl}`] = o));
      o.move && ((o.movida = !0), this.marca(`fim:${o.id}`), this.push({ type: `notice`, text: `Uma escada desce no escuro` }));
      v?.k === `mato` && (v.some = !0);
      this.refazMascara();
    }
    tickSala(e) {
      let p = this.player,
        t = this.tela;
      this.tickPoderesVale(e);
      for (let o of this.coisas) {
        if (o.desliza > 0) {
          let k = 1 - Math.max(0, (o.desliza -= e)) / 0.22;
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
          if (o.runas && RUNAS.some((_, i) => !this.flag(`runa:${i}`))) {
            if (this.tempoSala > (this.avisou ?? 0)) ((this.avisou = this.tempoSala + 4), this.push({ type: `notice`, text: `Faltam runas para abrir o Santuário` }));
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
    desce(o) {
      let mapa = o.desce.split(`:`)[0];
      (this.s.volta ??= {})[mapa] = { id: this.tela.id, x: o.x, y: Math.min(MY - 60, o.y + (o.templo ? 0 : 70)) };
      this.entra(o.desce, { x: 0, y: MY - 120 }, { corte: !0 });
      mapa !== `gruta` && this.fixaPonto({ x: 0, y: MY - 130 });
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
      }
    }
    explode(b) {
      this.addEffect({ kind: `poder`, fr: `estouro`, x: b.x, y: b.y, radius: 125, life: 0.5, color: 0xffffff });
      this.push({ type: `shake`, power: 0.008 });
      for (let m of this.near(b.x, b.y, 125)) this.damageEnemy(m, this.hitPower * 5, b.x, b.y);
      Math.hypot(this.player.x - b.x, this.player.y - b.y) < 80 && this.damagePlayer(this.maxHp * 0.12, b.x, b.y);
      for (let o of [...this.coisas]) if (Math.hypot(o.x - b.x, (o.y - b.y) * 0.85) < 108 && !o.some) (o.k === `pedra` || o.k === `racha`) ? this.tira(o, !0) : o.corta && this.golpeia(o);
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
        if (o.some || !(o.corta || o.k === `alavanca`)) continue;
        let dx = o.x - p.x,
          dy = (o.y - p.y) * 0.85,
          d = Math.hypot(dx, dy);
        if (d - 26 > r) continue;
        if (w.kind !== `sweep` && d > 40 && Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - g), Math.cos(Math.atan2(dy, dx) - g))) > (w.kind === `lash` ? 0.45 : 1.15)) continue;
        this.golpeia(o);
      }
    }
    golpeia(o) {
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
        this.push({ type: `notice`, text: o.geral === `mare` ? (o.lig ? `A maré baixou` : `A maré subiu`) : `As barreiras trocaram de cor` });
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
        ok = { limpa: () => !calado && !this.aliveEnemies && this.tempoSala > 0.4, placas: () => de(`placa`).every((o) => o.funda), tochas: () => de(`tocha`).every((o) => o.acesa), alavancas: () => de(`alavanca`).filter((o) => !o.geral).every((o) => o.lig) }[t.abre]();
      if (!ok) return;
      this.marca(k);
      for (let o of this.coisas) {
        if (o.k === `bau` && o.surge && o.some) ((o.some = !1), (o.solido = 1), this.addEffect({ kind: `burst`, x: o.x, y: o.y, radius: 60, life: 0.45, color: 0xffe08a }));
        if (o.porta && o.flag === k) o.some = !0;
        if (o.k === `tocha`) o.fixa = 1;
        if (o.k === `bloco`) o.preso = !0;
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
      else if (o.k === `saida`) this.push({ type: `av-lista`, qual: `saida` });
      else if (o.k === `porta`) {
        let abre = o.tipo === `G` ? this.flag(`chefe:${this.lugar}`) : (this.s.chaves[this.lugar] ?? 0) > 0;
        if (!abre) return void this.diz(`Porta`, o.tipo === `G` ? `O ferro vermelho não cede. A chave do guardião está em algum baú deste templo.` : `Trancada. Uma chave pequena resolveria.`);
        o.tipo === `L` && this.s.chaves[this.lugar]--;
        this.tira(o, !0);
      }
    }
    daProprio(k, v, acha) {
      if (k === `ferramenta`) {
        this.marca(`tem:${v}`);
        if (v === `botas`) return acha(`Botas do Vento`, `A esquiva vai mais longe e passa por cima de buracos.`, [`cel`, 170]);
        this.s.ferramenta = v;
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
      let d = o.d,
        fim = d.id === `sant`;
      this.marca(`premio:${d.id}`);
      if (d.runa !== undefined) {
        this.marca(`runa:${d.runa}`);
        this.diz(d.nome, `A pedra antiga se aquece na sua mão.`, {
          achado: RUNAS[d.runa],
          ico: [`av`, `runa${d.runa}`],
          fim: () => {
            this.da(d.da, d.nome);
            let novo = { 1: `onda`, 2: `meteoro` }[d.runa];
            novo && (this.fala.fim = () => this.da(`dom:${novo}`, d.nome));
          },
        });
      } else {
        this.marca(`fim`);
        this.diz(`O Guardião Oco`, [`A armadura cai vazia. Dentro dela só havia uma promessa: guardar o vale até alguém melhor aparecer.`, `Você guardou o vale. Ele agora guarda você.`], {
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
      let l = (CONTA[npc] ?? []).filter((c) => !c.se || this.flag(c.se)),
        c = l[l.length - 1];
      return c && !this.flag(c.marca) && !this.flag(`fim`) ? { ...c, marcas: l.map((x) => x.marca) } : null;
    }
    pedidoDe(npc) {
      let m = MISSOES.find((q) => q.npc === npc);
      return m && (!m.depois || this.flag(m.depois) || this.flag(`runa:0`)) ? m : null;
    }
    // `!` = tem algo a pedir ou contar; `?` = espera a entrega.
    sinal(o) {
      if (this.contaDe(o.npc)) return `!`;
      let m = this.pedidoDe(o.npc);
      if (!m || this.flag(`feita:${m.id}`)) return null;
      return m.n(this) >= m.de ? `?` : this.flag(`aceita:${m.id}`) ? null : `!`;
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
        if (this.flag(`fim`)) return diz([`O vale respira de novo.`, `Se quiser, posso contar a história outra vez. Ela fica mais dura a cada volta.`], () => this.push({ type: `av-lista`, qual: `ciclo` }));
        return diz(`${this.objetivo()}. A seta dourada mostra o caminho.`);
      }
      if (o.npc === `mercador`) return diz(PROSA.mercador, () => this.push({ type: `av-lista`, qual: `loja` }));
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
      return [{ principal: 1, nome: `A Luz do Vale`, txt: this.objetivo(), n: i, de: HISTORIA.length, feita: f(`fim`), fim: `O Guardião descansa e o vale está salvo` }, ...lado.sort((a, b) => a.feita - b.feita)];
    }
    // Passagem que dá para abrir com o que o herói já tem.
    abre(s) {
      return !s.tipo || this.flag(s.flag) || { X: `tem:bomba`, R: `tem:bomba`, "^": `tem:chama` }[s.tipo] === undefined || this.flag({ X: `tem:bomba`, R: `tem:bomba`, "^": `tem:chama` }[s.tipo]);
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
      return { x: l === `l` ? MX - 62 : l === `o` ? -MX + 62 : 0, y: l === `s` ? MY - 66 : l === `n` ? -MY + 74 : cy(5), ang: { l: 0, s: 90, o: 180, n: 270 }[l] };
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
      return { alvo: naTela(p?.alvo), prova: naTela(this.prova?.[0]), lado: MISSOES.filter((m) => this.flag(`aceita:${m.id}`) && !this.flag(`feita:${m.id}`)).map((m) => naTela(m.alvo(this))).filter(Boolean) };
    }
    // ===== Poderes do vale =====
    get habsUso() {
      return this.s.eq.map((id) => (id && PODERES_VALE.find((h) => h.id === id)) || null);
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
      PODERES_VALE.some((h) => h.id === id) && !this.s.eq.includes(id) && i >= 0 && (this.s.eq[i] = id);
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
      }
    }
    resumo() {
      let b = Object.keys(this.s.flags),
        n = (p) => b.filter((k) => k.startsWith(p) && this.s.flags[k]).length,
        total = Object.values(TELAS).reduce((q, t) => q + Object.values(t.itens).filter((i) => i.bau).length, 0);
      return [
        [`Runas`, `${n(`runa:`)}/3`],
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
      let guarda = [`tem:bomba`, `tem:chama`, `tem:botas`, `eremita`, `intro`, `quest:lanterna`];
      s.flags = Object.fromEntries(Object.keys(s.flags).filter((k) => s.flags[k] && (guarda.includes(k) || /^(q|aceita|feita):/.test(k))).map((k) => [k, 1]));
      // o que aumenta vida e frascos fica; o resto dos baús volta
      for (let t of Object.values(TELAS)) t.g.forEach((lin, l) => lin.forEach((k, c) => /^(frag|frasco|bolsa|ferramenta)/.test(t.itens[k]?.bau ?? ``) && (s.flags[`bau:${t.id}@${c},${l}`] = 1)));
      ((s.chaves = {}), (s.ponto = null), (s.volta = {}));
      this.voltaAoPonto();
    }
  }

  const COR_MAPA = { vale: [0x7f8a2a, 0x3e7a66, 0x7a5648, 0xc8a868], gruta: [0x6a5a7a], raiz: [0x4e8a4a], mare: [0x3a8a90], brasa: [0xa04a2a], sant: [0x8a7ab0] };
  const VALE = {
    id: `vale`,
    nome: `Vale das Runas`,
    selo: { nome: `Selo das Runas`, ico: [`glyph`, 9] },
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
    habs: () => PODERES_VALE,
    doms: DOMS,
    nomeHabs: `Poderes`,
    semHab: `Encaixe vazio: escolha um poder na tela Poderes`,
    energia: !0,
    icoFerramenta: (k) => (k === `chama` ? [`av`, `lanterna`] : [`bomba`, 0]),
    dicaFerramenta: (s) => (s.s.ferramenta === `chama` ? `Lanterna de Chama: queima espinhos e acende tochas. T troca.` : s.s.ferramenta ? `Bomba: abre pedras e paredes rachadas. T troca.` : `Ferramenta: ainda não achada`),
    qtdFerramenta: (s) => (s.s.ferramenta === `bomba` ? s.s.bombas : null),
    legenda: [[`#ffb52e`, `Missão principal`], [`#9fd8ff`, `Pedido`], [`#e07aff`, `Prova`], [`#7fe8ff`, `Marco`], [`#ff5a5a`, `Chefe`], [`#ffd86a`, `Baú`]],
    ajuda: `WASD anda · J ou clique ataca · K ou botão direito usa a ferramenta · T troca · C frasco · E conversa e abre · M mapa · Espaço esquiva · Q, R e X poderes · L missões · P escolhe poderes`,
    ajudaToque: `Arraste o direcional para andar. O botão grande ataca; os menores usam frasco e ferramenta. Toque no mapa para ver missões e poderes.`,
    bolsa: (s) => [
      [`bomba`, [`bomba`, 0], `Bombas: abrem pedras e paredes rachadas`, () => (s.flag(`tem:bomba`) ? `${s.s.bombas}/${s.s.bombasMax}` : null)],
      [`chama`, [`av`, `lanterna`], `Lanterna de Chama: queima espinhos e acende tochas`, () => (s.flag(`tem:chama`) ? `` : null)],
      [`chave`, [`av`, `chave`], `Chaves pequenas deste templo`, () => s.s.chaves[s.lugar] || null],
      [`chavechefe`, [`av`, `chavechefe`], `Chave do guardião deste templo`, () => (s.flag(`chefe:${s.lugar}`) ? `` : null)],
      ...RUNAS.map((n, i) => [`runa${i}`, [`av`, `runa${i}`], n, () => (s.flag(`runa:${i}`) ? `` : null)]),
    ],
    pintaMapa(cv, sim, px) {
      let mapa = sim.lugar,
        ids = Object.keys(TELAS).filter((k) => k.startsWith(`${mapa}:`) && (mapa !== `gruta` || k === sim.tela.id)),
        pos = (k) => (mapa === `gruta` ? [0, 0] : k.split(`:`)[1].split(`,`).map(Number)),
        cols = Math.max(...ids.map((k) => pos(k)[0])) + 1,
        lins = Math.max(...ids.map((k) => pos(k)[1])) + 1,
        w = 8 * px,
        h = 5 * px,
        g = cv.getContext(`2d`),
        hex = (n) => `#${n.toString(16).padStart(6, `0`)}`;
      ((cv.width = cols * w + px), (cv.height = lins * h + px));
      let marcas = sim.marcasMapa();
      for (let k of ids) {
        let [c, l] = pos(k),
          t = TELAS[k],
          x = c * w + px,
          y = l * h + px,
          visto = sim.s.visto[k],
          cor = COR_MAPA[mapa];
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
      (super.init(e), (this.sinais = []), (this.nsinal = 0), (this.desliza = null), (this.chaoVale = null), (this.gente = []));
    }
    // Desenha o chão da tela numa textura só.
    montaSala({ de, corte, refaz }) {
      let sim = this.sim,
        t = sim.tela,
        key = `avs-vale-${(this.nSala = (this.nSala ?? 0) + 1)}`,
        W = COLS * 32,
        H = LINS * 32,
        tex = this.textures.createCanvas(key, W, H),
        g = tex.getContext(),
        fora = t.clima !== undefined,
        terreno = this.textures.get(`av-terreno`).getSourceImage(),
        arenas = this.textures.get(`arenas`).getSourceImage(),
        rnd = (c, l, n) => Math.abs(Math.sin((c * 12.9898 + l * 78.233 + t.id.length) * 43758.5453) * n) | 0,
        poe = (img, i, lin, c, l) => g.drawImage(img, i * 32, lin * 32, 32, 32, c * 32, l * 32, 32, 32),
        parede = (c, l) => l >= LINS || c < 0 || c >= COLS || (l >= 0 && t.g[l][c] === `#`) || l < 0;
      for (let l = 0; l < LINS; l++)
        for (let c = 0; c < COLS; c++) {
          let k = t.g[l][c],
            r = rnd(c, l, 100);
          if (fora) {
            let q = t.clima;
            if (k === `#`) {
              poe(terreno, 6, q, c, l);
              if (!parede(c, l + 1)) poe(terreno, 7, q, c, l);
              else {
                parede(c - 1, l) || (g.save(), g.translate((c + 0.22) * 32, 0), g.scale(-1, 1), g.drawImage(terreno, 9 * 32, q * 32, 7, 32, 0, l * 32, 7, 32), g.restore());
                parede(c + 1, l) || g.drawImage(terreno, 9 * 32, q * 32, 7, 32, c * 32 + 25, l * 32, 7, 32);
              }
              continue;
            }
            poe(terreno, r < 70 ? 0 : r < 82 ? 1 : r < 92 ? 2 : 3, q, c, l);
            k === `,` && poe(terreno, 4 + (r & 1), q, c, l);
          } else {
            let q = t.tema;
            if (k === `#`) {
              poe(arenas, parede(c, l + 1) ? 15 : 14, q, c, l);
              if (parede(c, l + 1)) ((g.fillStyle = `rgba(6,4,12,.55)`), g.fillRect(c * 32, l * 32, 32, 32));
              continue;
            }
            poe(arenas, l > 2 && l < LINS - 3 && c > 5 && c < COLS - 6 ? 9 + (r % 3) : r % 6, q, c, l);
          }
          if (k === `~` || k === `=` || k === `%`) {
            let seco = (k === `=` && sim.flag(`geral:mare`)) || (k === `%` && !sim.flag(`geral:mare`));
            if (k === `~` || !seco) poe(arenas, 12 + (r & 1), fora ? (t.clima === 2 ? 7 : 2) : t.tema === 9 ? 3 : t.tema, c, l);
            else ((g.fillStyle = `rgba(190,235,240,.28)`), g.fillRect(c * 32 + 1, l * 32 + 1, 30, 30));
            if (k !== `~` && !seco) ((g.fillStyle = `rgba(255,255,255,.12)`), g.fillRect(c * 32 + 3, l * 32 + 3, 26, 26));
            // margem escura onde a água encosta no chão
            let acima = l > 0 && !`~=%`.includes(t.g[l - 1][c]);
            acima && ((g.fillStyle = `rgba(0,0,0,.35)`), g.fillRect(c * 32, l * 32, 32, 5));
          }
          if (k === `O`) {
            ((g.fillStyle = `#08060e`), g.fillRect(c * 32, l * 32, 32, 32));
            t.g[l - 1]?.[c] !== `O` && ((g.fillStyle = `rgba(150,130,120,.5)`), g.fillRect(c * 32, l * 32, 32, 5));
          }
          // sombra da parede de cima
          l > 0 && t.g[l - 1][c] === `#` && ((g.fillStyle = `rgba(0,0,0,.28)`), g.fillRect(c * 32, l * 32, 32, 7));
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
        ((this.desliza = { x: d[0] * COLS * L, y: d[1] * LINS * L, t: 0.32 }), velho.setPosition(this.desliza.x, this.desliza.y));
        this.time.delayedCall(340, tira);
      } else {
        tira();
        refaz || this.clareia(corte ? 260 : 120);
      }
      for (let b of this.gente) b.destroy();
      this.gente = [];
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
    // Chão do passo: grama, terra ou areia lá fora (a trilha é de pedra); nos templos, o piso do tema.
    piso(p) {
      let t = this.sim.tela,
        c = Math.floor((p.x + MX) / L),
        l = Math.floor((p.y + MY) / A),
        k = t?.g[l]?.[c];
      if (!t) return null;
      if (k === `=` || k === `%`) return `agua`;
      if (t.clima !== undefined) return k === `,` ? `pedra` : [`grama`, `grama`, `terra`, `areia`][t.clima];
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
        cabe = Math.min(W / (COLS * L), H / (LINS * L)),
        cobre = Math.max(W / (COLS * L), H / (LINS * L));
      this.cameras.main.setZoom(TOQUE ? Math.max(W, H) / 860 : Math.min(cobre, cabe * 1.2));
    }
    desenhaSala(g) {
      let sim = this.sim,
        now = this.time.now,
        clima = sim.tela.clima ?? (sim.lugar === `mare` ? 1 : sim.lugar === `brasa` ? 2 : 0),
        suf = clima === 1 ? `1` : clima === 2 ? `2` : ``,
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
            this.ob(clima === 3 ? 0 : clima, x, b, y + 10, { folha: `av-grandes`, esc: 1.25, vira: (o.c + o.l) & 1 });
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
            let aberto = !o.runas || [0, 1, 2].every((i) => sim.flag(`runa:${i}`));
            this.ob({ raiz: 5, mare: 3, brasa: 6, sant: 8 }[o.templo.split(`:`)[0]] ?? 7, x + 32, y + 34, y - 30, { folha: `portais`, esc: 3, cor: aberto ? 0xffffff : 0x8a8498 });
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
            r === undefined ? this.ob(5 * 4, x, y + 14, y, { folha: `saque`, esc: 2 }) : this.ob(`runa${r}`, x, y + s, y, { esc: 2 });
          }
        }
      }
      if (sim.lutando)
        for (let lado in sim.tela.saidas)
          for (let [c, l] of abertura(lado, sim.tela.mapa === `vale`)) {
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
            return { nome: i.marco, txt: t.nome, ico: [`av`, `marco1`], faz: () => (this.fechaLista(), sim.entra(t.id, { x: cx(c0), y: cy(l0) + 50 }, { corte: !0 })) };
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
