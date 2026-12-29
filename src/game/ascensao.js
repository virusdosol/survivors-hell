// Terceira luta dos chefes do labirinto. Abre quando os dez portões já se fecharam: cada chefe volta ascendido, com uma mecânica só dele.
// `tickAsc` anda a mecânica, `defesaAsc` e `seguraQueda` entram no dano e na morte do chefe, `drawAsc` desenha o que não é área comum.
// Os avisos no chão usam `addHazard`, os mesmos dos outros golpes: o que se vê é o que fere.

export const ASCENSAO = [
  { nome: `Escudo de Bigorna`, txt: `O escudo segura quase todo golpe de frente. Dê a volta ou espere o chefe cansar.` },
  { nome: `Maré Cheia`, txt: `Metade da arena se enche de água, depois a outra metade.` },
  { nome: `Teus Próprios Passos`, txt: `O eco refaz o seu caminho e explode onde você pisou. Não volte por onde veio.` },
  { nome: `Facetas do Titã`, txt: `Cristais nascem na arena e disparam em você. Quebre-os.` },
  { nome: `Olho da Tempestade`, txt: `Raios caem em toda a arena, menos no olho da tempestade. Ande com ele.` },
  { nome: `Quatro Estações`, txt: `A arena muda de estação, e cada uma fere de um jeito.` },
  { nome: `Fornalha`, txt: `O chão se divide em fatias que queimam alternadas.` },
  { nome: `Ossos que se Juntam`, txt: `Ao cair, o Colosso vira quatro montes de ossos. Quebre todos ou ele se levanta.` },
  { nome: `Poços de Ouro`, txt: `Poços negros giram pela arena e puxam você para dentro.` },
  { nome: `Batimento`, txt: `Cada batida do coração solta um anel com uma única passagem.` },
];
export const ESTACOES = [
  { nome: `Primavera`, cor: 0x8fce5a, txt: `raízes prendem o chão e o chefe se cura` },
  { nome: `Verão`, cor: 0xffa23a, txt: `o chão pega fogo` },
  { nome: `Outono`, cor: 0xd98a3a, txt: `folhas cortantes cruzam a arena` },
  { nome: `Inverno`, cor: 0x9fdcff, txt: `o gelo faz você escorregar` },
];
// Vida, dano e marcas de fase da terceira luta. Feitas para quem já tem o conjunto do décimo portão; do 2º em diante, contam com as peças ascendidas do anterior.
export const ASC_HP = [26e5, 33e5, 34e5, 32e5, 47e5, 53e5, 57e5, 58e5, 66e5, 68e5];
export const ASC_DANO = [2050, 2200, 2350, 2500, 2700, 2900, 3100, 3350, 3600, 3900];
export const ASC_MARCAS = [0.8, 0.6, 0.4, 0.2];
export const ASC_ALVO = (n) => (n === 10 ? 0.36 : 0.42);

const volta = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const TAU = Math.PI * 2;

export function iniciaAsc(s, b, n) {
  b.asc = { n, t: 4, fila: [], aneis: [], pocos: [], passos: [], ang: Math.PI, olho: null, estacao: -1, estT: 3, quedas: 0, monte: 0, gx: 0, gy: 0, tiq: 0 };
  b.ai.marcas = ASC_MARCAS;
  return ASCENSAO[n - 1];
}

// Guarda golpes para daqui a pouco: { t, f }.
const depois = (z, t, f) => z.fila.push({ t, f });

const MEC = {
  // o escudo acompanha você devagar: quem gira em volta alcança as costas
  1(s, b, z, e) {
    let p = s.player,
      falta = volta(Math.atan2(p.y - b.y, p.x - b.x) - z.ang),
      passo = (0.95 + 0.1 * b.ai.phase) * e;
    z.ang += Math.max(-passo, Math.min(passo, falta));
    // ficar sempre na frente custa caro: o escudo bate
    if ((z.t -= e) > 0) return;
    z.t = 7 - 0.7 * b.ai.phase;
    s.addHazard(b, { shape: `cone`, x: b.x, y: b.y, r: 260, ang: z.ang, half: 0.9, t: 1.1, dmg: 1 });
  },
  2(s, b, z, e) {
    if ((z.t -= e) > 0) return;
    z.t = 12 - b.ai.phase;
    let g = s.rng.next() * TAU,
      R = s.arenaR,
      metade = (a) => s.addHazard(b, { shape: `line`, mare: 1, x: Math.cos(a) * R * 0.52 - Math.sin(a) * R * -1.05, y: Math.sin(a) * R * 0.52 + Math.cos(a) * R * -1.05, ang: a + Math.PI / 2, len: R * 2.1, w: R * 0.5, t: 2, dmg: 1.1 });
    s.push({ type: `notice`, text: `A maré sobe!` });
    for (let i = 0; i < 2 + (b.ai.phase > 1 ? 1 : 0); i++) depois(z, i * 2.1, () => metade(g + i * Math.PI));
  },
  3(s, b, z, e) {
    let p = s.player;
    z.passos.push({ x: p.x, y: p.y, t: s.elapsed });
    while (z.passos.length && z.passos[0].t < s.elapsed - 1.5) z.passos.shift();
    z.t -= e;
    // ondas de eco: seis segundos andando atrás de você, quatro de folga
    if (z.t <= 0) ((z.t = 10), (z.eco = 6 + 0.5 * b.ai.phase), s.push({ type: `notice`, text: `O eco segue os seus passos` }));
    if (!(z.eco > 0)) return;
    z.eco -= e;
    if ((z.tiq -= e) > 0) return;
    z.tiq = 0.42 - 0.04 * b.ai.phase;
    let q = z.passos[0];
    q && s.addHazard(b, { shape: `circle`, x: q.x, y: q.y, r: 54, t: 0.6, dmg: 0.8 });
  },
  4(s, b, z, e) {
    let vivos = s.enemies.filter((m) => m.active && m.fixo === `cristal`);
    if ((z.t -= e) <= 0 && !vivos.length) {
      z.t = 20 - b.ai.phase;
      s.push({ type: `notice`, text: `Quebre os cristais!` });
      let g = s.rng.next() * TAU,
        n = 3;
      for (let i = 0; i < n; i++) {
        let m = poeFixo(s, b, `cristal`, Math.cos(g + (i / n) * TAU) * 330, Math.sin(g + (i / n) * TAU) * 330, 0.008);
        m && ((m.tinta = 0xbfe9ff), (m.tiro = 1.6 + i * 0.7));
      }
    }
    for (let m of vivos) {
      if ((m.tiro -= e) > 0) continue;
      m.tiro = 3.4;
      let p = s.player;
      s.addHazard(b, { shape: `line`, x: m.x, y: m.y, ang: Math.atan2(p.y - m.y, p.x - m.x), len: 900, w: 22, t: 1, dmg: 0.9 });
    }
  },
  5(s, b, z, e) {
    let o = z.olho;
    if (!o) {
      if ((z.t -= e) > 0) return;
      let g = s.rng.next() * TAU;
      z.olho = { x: Math.cos(g) * 170, y: Math.sin(g) * 170, r: 165 - 9 * b.ai.phase, g, giro: s.rng.next() < 0.5 ? -1 : 1, aviso: 2.4, t: 7 + b.ai.phase };
      s.push({ type: `notice`, text: `Entre no olho da tempestade!` });
      return;
    }
    if (o.aviso > 0) return void (o.aviso -= e);
    o.t -= e;
    // o olho passeia em volta do centro, sempre mais devagar que você
    o.g += o.giro * e * 0.34;
    ((o.x = Math.cos(o.g) * 170 * Math.cos(o.g * 0.7)), (o.y = Math.sin(o.g) * 210));
    let p = s.player;
    if ((z.tiq -= e) <= 0) {
      z.tiq = 0.5;
      for (let i = 0; i < 3; i++) {
        let a = s.rng.next() * TAU,
          r = o.r + 30 + s.rng.next() * 380,
          x = o.x + Math.cos(a) * r,
          y = o.y + Math.sin(a) * r;
        Math.hypot(x, y) < s.arenaR && s.addEffect({ kind: `bolt`, x, y: y - 260, x2: x, y2: y, life: 0.22, color: 0xa7b4ff });
      }
      if (Math.hypot(p.x - o.x, p.y - o.y) > o.r + 8) {
        s.addEffect({ kind: `bolt`, x: p.x, y: p.y - 260, x2: p.x, y2: p.y, life: 0.25, color: 0xffffff });
        s.damagePlayer(b.damage * 0.42, p.x, p.y);
      }
    }
    o.t <= 0 && ((z.olho = null), (z.t = 9 - b.ai.phase));
  },
  6(s, b, z, e) {
    let p = s.player;
    if ((z.estT -= e) <= 0) {
      ((z.estT = 9), (z.estacao = (z.estacao + 1) % 4), (z.t = 1.2), (z.gx = z.gy = 0));
      let q = ESTACOES[z.estacao];
      s.push({ type: `notice`, text: `${q.nome}: ${q.txt}` });
    }
    if (z.estacao < 0) return;
    z.t -= e;
    let perto = (r, o) => {
      let g = s.rng.next() * TAU,
        d = s.rng.next() * r,
        q = s.fit({ x: p.x + Math.cos(g) * d, y: p.y + Math.sin(g) * d });
      s.addHazard(b, { shape: `circle`, x: q.x, y: q.y, ...o });
    };
    if (z.estacao === 0) {
      b.hp = Math.min(b.maxHp, b.hp + b.maxHp * 0.0022 * e);
      if (z.t <= 0) for (let i = ((z.t = 1.9), 0); i < 4 + b.ai.phase; i++) perto(i ? 210 : 0, { r: 50, t: 0.9 + i * 0.08, dmg: 0.8 });
    } else if (z.estacao === 1) {
      if (z.t <= 0) for (let i = ((z.t = 2.6), 0); i < 3; i++) perto(i ? 240 : 0, { r: 64, t: 1, dmg: 0.8, poca: 4 });
    } else if (z.estacao === 2) {
      if (z.t > 0) return;
      z.t = 2.1;
      let g = s.rng.next() * TAU,
        ux = Math.cos(g),
        uy = Math.sin(g),
        vao = 1 + Math.floor(s.rng.next() * 8);
      for (let i = 0; i < 13; i++) {
        if (i >= vao && i < vao + 3) continue;
        let o = (i - 6) * 78;
        s.spawnProjectile(-ux * 500 - uy * o, -uy * 500 + ux * o, ux * 215, uy * 215, b.damage * 0.7, 9, 5, !0, 0xd98a3a);
      }
    } else {
      // gelo: o corpo continua indo para onde ia
      let k = Math.min(1, e * 1.6);
      ((z.gx += ((p.vx || 0) * 0.55 - z.gx) * k), (z.gy += ((p.vy || 0) * 0.55 - z.gy) * k));
      ((p.x += z.gx * e), (p.y += z.gy * e));
      s.fit(p);
      if (z.t <= 0) ((z.t = 2.4), s.addHazard(b, { shape: `ring`, x: b.x, y: b.y, r: 330, r0: 150, t: 1.3, dmg: 0.9 }));
    }
  },
  7(s, b, z, e) {
    if ((z.t -= e) > 0) return;
    z.t = 11 - b.ai.phase;
    let g = s.rng.next() * TAU,
      fatias = (k) => {
        for (let i = 0; i < 4; i++) s.addHazard(b, { shape: `cone`, x: 0, y: 0, r: s.arenaR + 20, ang: g + (i * 2 + k) * (Math.PI / 4), half: Math.PI / 8 - 0.02, t: 1.5, dmg: 1 });
      };
    s.push({ type: `notice`, text: `O chão vai queimar!` });
    for (let i = 0; i < 2 + (b.ai.phase > 0 ? 1 : 0) + (b.ai.phase > 2 ? 1 : 0); i++) depois(z, i * 1.55, () => fatias(i % 2));
  },
  8(s, b, z, e) {
    if (!(z.monte > 0)) return;
    z.monte -= e;
    let n = s.enemies.filter((m) => m.active && m.fixo === `osso`).length;
    ((b.ai.state = `rec`), (b.ai.t = b.ai.tMax = 1));
    if (!n) {
      ((z.monte = 0), (z.quedas = 9), (b.alfa = null));
      s.killEnemy(b);
    } else if (z.monte <= 0) {
      // sobrou monte de pé: ele volta, com mais vida quanto mais ossos restarem
      for (let m of s.enemies) m.active && m.fixo === `osso` && s.apagaFixo(m);
      ((b.alfa = null), (b.hp = b.maxHp * (0.08 + 0.04 * n)));
      s.push({ type: `notice`, text: `O Colosso se levantou!` });
      s.addEffect({ kind: `burst`, x: b.x, y: b.y, radius: 160, life: 0.5, color: 0xe8e2d0 });
      s.addHazard(b, { shape: `circle`, x: b.x, y: b.y, r: 190, t: 0.7, dmg: 1.2 });
      s.bossState(b, `roar`, 1);
    }
  },
  9(s, b, z, e) {
    let p = s.player,
      n = 2 + (b.ai.phase > 1 ? 1 : 0);
    while (z.pocos.length < n) z.pocos.push({ g: (z.pocos.length * TAU) / 3, x: 0, y: 0, r: 215 });
    z.tiq -= e;
    let fere = z.tiq <= 0 && (z.tiq = 0.5);
    for (let [i, q] of z.pocos.entries()) {
      q.g += e * (0.3 + 0.04 * b.ai.phase) * (i === 2 ? -1 : 1);
      let R = i === 2 ? 150 : 320;
      ((q.x = Math.cos(q.g) * R), (q.y = Math.sin(q.g) * R));
      let dx = q.x - p.x,
        dy = q.y - p.y,
        d = Math.hypot(dx, dy) || 1;
      if (d > q.r || p.dashTimer > 0 || s.elapsed < 4) continue;
      let f = Math.min(d, 118 * (1 - (d / q.r) * 0.6) * e);
      ((p.x += (dx / d) * f), (p.y += (dy / d) * f));
      fere && d < 46 && s.damagePlayer(b.damage * 0.8, p.x, p.y);
    }
  },
  10(s, b, z, e) {
    let p = s.player;
    if ((z.t -= e) <= 0) {
      z.t = 4.6 - 0.5 * b.ai.phase;
      z.aneis.push({ x: b.x, y: b.y, r: 40, ang: s.rng.next() * TAU, half: 0.62, bateu: !1 });
      s.push({ type: `shake`, power: 0.004 });
    }
    for (let a of z.aneis) {
      a.r += 205 * e;
      let dx = p.x - a.x,
        dy = p.y - a.y;
      if (a.bateu || Math.abs(Math.hypot(dx, dy) - a.r) > 15 || Math.abs(volta(Math.atan2(dy, dx) - a.ang)) < a.half) continue;
      p.invuln > 0 || p.dashTimer > 0 || ((a.bateu = !0), s.damagePlayer(b.damage * 0.9, a.x, a.y));
    }
    z.aneis = z.aneis.filter((a) => a.r < s.arenaR * 2);
    // o último chefe junta o que os outros ensinaram
    if (b.ai.phase < 2) return;
    z.par ??= { ...z, t: 5, fila: z.fila, passos: [], tiq: 0 };
    MEC[b.ai.phase > 3 ? 7 : 3](s, b, z.par, e);
  },
};

function poeFixo(s, b, tipo, x, y, vida) {
  let q = s.fit({ x, y }),
    m = s.placeEnemy(`brute`, q.x, q.y, { hpMultiplier: 1, damageMultiplier: 0, speedMultiplier: 0 });
  if (!m) return null;
  m.hp = m.maxHp = b.maxHp * vida;
  return Object.assign(m, { horde: !0, fixo: tipo, skin: `totem`, radius: 24, fx: q.x, fy: q.y });
}

export function tickAsc(s, b, e) {
  let z = b.asc;
  for (let q of z.fila) q.t -= e;
  let prontos = z.fila.filter((q) => q.t <= 0);
  if (prontos.length) ((z.fila = z.fila.filter((q) => q.t > 0)), z.par && (z.par.fila = z.fila), prontos.forEach((q) => q.f()));
  // cristal e monte de ossos não saem do lugar, nem puxados
  for (let m of s.enemies) m.active && m.fixo && ((m.x = m.fx), (m.y = m.fy));
  MEC[z.n](s, b, z, e);
}
// Quanto do golpe passa: o escudo do primeiro chefe segura o que vem de frente, menos quando ele está cansado.
export function defesaAsc(s, b) {
  let z = b.asc;
  if (z.monte > 0) return 0;
  if (z.n !== 1 || b.ai.state === `rec`) return 1;
  let p = s.player;
  return Math.abs(volta(Math.atan2(p.y - b.y, p.x - b.x) - z.ang)) < 1.05 ? 0.25 : 1;
}
// Verdadeiro se o chefe não cai de vez: o oitavo desmonta até três vezes.
export function seguraQueda(s, b) {
  let z = b.asc;
  if (z.n !== 8 || z.quedas >= 3) return !1;
  if (z.monte > 0) return ((b.hp = 1), !0);
  (z.quedas++, (z.monte = 9), (b.hp = 1), (b.alfa = 0.25), (b.burn = 0));
  s.hazards = s.hazards.filter((h) => h.src !== b);
  s.push({ type: `notice`, text: `Quebre os quatro montes de ossos!` });
  let g = s.rng.next() * TAU;
  for (let i = 0; i < 4; i++) {
    let m = poeFixo(s, b, `osso`, Math.cos(g + (i / 4) * TAU) * 250, Math.sin(g + (i / 4) * TAU) * 250, 0.011);
    m && (m.tinta = 0xf0e4c8);
  }
  return !0;
}

// Desenho por cima do chão: `d` é a cena, `ch`/`lh`/`th` são as contas de mundo para tela.
export function drawAsc(d, g, b, { ch, lh, th }) {
  let z = b.asc,
    now = d.time.now,
    q = ch(b.x, b.y),
    pulsa = 0.5 + 0.5 * Math.sin(now / 180),
    arco = (x, y, r, a0, a1, n = 26) => {
      let c = ch(x, y);
      return Array.from({ length: n + 1 }, (_, i) => {
        let a = a0 + ((a1 - a0) * i) / n;
        return lh(c.sx + Math.cos(a) * r, c.sy + Math.sin(a) * r * th);
      });
    };
  // toda terceira luta: coroa de ouro nos pés do chefe
  g.lineStyle(4, 0xffe9a0, 0.45 + 0.3 * pulsa).strokeEllipse(q.sx, q.sy, 176, 176 * th, 48);
  if (z.n === 1) {
    let aberto = b.ai.state === `rec`;
    g.lineStyle(aberto ? 4 : 13, aberto ? 0x8a6a4a : 0xd08c4a, aberto ? 0.35 : 0.9).strokePoints(arco(b.x, b.y, 118, z.ang - 1.05, z.ang + 1.05), !1);
    aberto || g.lineStyle(4, 0xffe0b0, 0.9).strokePoints(arco(b.x, b.y, 126, z.ang - 1.05, z.ang + 1.05), !1);
  }
  if (z.eco > 0 || z.par?.passos.length) {
    let p = (z.par ?? z).passos[0];
    if (p) {
      let c = ch(p.x, p.y);
      d.disco(c.sx, c.sy, 40, 16, 0x0a0612, 0.4);
      d.px(`espectro`, Math.floor(now / 110), c.sx, c.sy - 26, c.sy, 3, 0.8);
    }
  }
  if (z.olho) {
    let o = z.olho,
      c = ch(o.x, o.y),
      a = o.aviso > 0 ? 0.14 + 0.1 * pulsa : 0.34,
      dentro = arco(o.x, o.y, o.r, 0, TAU, 40),
      fora = arco(o.x, o.y, d.sim.arenaR * 1.7, 0, TAU, 40);
    // tudo o que fica fora do olho escurece
    g.fillStyle(0x1a1a55, a);
    for (let i = 0; i < 40; i++) g.fillPoints([dentro[i], fora[i], fora[i + 1], dentro[i + 1]], !0);
    g.fillStyle(0xcfe0ff, 0.1 + 0.06 * pulsa).fillEllipse(c.sx, c.sy, o.r * 2, o.r * 2 * th, 64);
    g.lineStyle(5, 0xe8f0ff, 0.95).strokeEllipse(c.sx, c.sy, o.r * 2, o.r * 2 * th, 64);
  }
  if (z.n === 6 && z.estacao >= 0) {
    let c = ch(0, 0),
      R = (d.sim.arenaR + 6) * 2,
      cor = ESTACOES[z.estacao].cor;
    g.fillStyle(cor, z.estacao === 3 ? 0.14 : 0.08).fillEllipse(c.sx, c.sy, R, R * th, 72);
    g.lineStyle(10, cor, 0.55).strokePoints(arco(0, 0, R / 2, -Math.PI / 2, -Math.PI / 2 + (TAU * Math.max(0, z.estT)) / 9, 60), !1);
  }
  for (let p of z.pocos) {
    let c = ch(p.x, p.y);
    for (let i = 0; i < 3; i++) {
      let k = 1 - ((now / 1400 + i / 3) % 1);
      g.lineStyle(3, 0xf2c46b, 0.5 * (1 - k)).strokeEllipse(c.sx, c.sy, p.r * 2 * k, p.r * 2 * k * th, 48);
    }
    g.fillStyle(0x0a0612, 0.92).fillEllipse(c.sx, c.sy, 92, 92 * th, 36);
    g.lineStyle(5, 0xf2c46b, 0.9).strokeEllipse(c.sx, c.sy, 92, 92 * th, 36);
  }
  for (let a of z.aneis) {
    let al = a.bateu ? 0.25 : 0.95,
      pts = arco(a.x, a.y, a.r, a.ang + a.half, a.ang + TAU - a.half, 60);
    g.lineStyle(18, 0xff3b6b, al * 0.35).strokePoints(pts, !1);
    g.lineStyle(6, 0xffc0d0, al).strokePoints(pts, !1);
  }
}
