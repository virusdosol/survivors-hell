// Castelo Carmesim: o poder próprio de cada monstro e os golpes dos chefes novos. Regras puras, sem Phaser.
// `s` é a simulação (CasteloSim), `m` o monstro e `b` o chefe. Os poderes andam em `CasteloSim.tickPoder`.

const lado = (s, m) => (s.player.x < m.x ? -1 : 1);
const perto = (s, m, r, h = 46) => Math.abs(s.player.x - m.x) < r && Math.abs(s.player.y - m.y) < h;
const tiro = (s, m, ang, v, extra = {}, dano = 0.8) => {
  let q = s.spawnProjectile(m.x + Math.cos(ang) * 14, m.y, Math.cos(ang) * v, Math.sin(ang) * v, m.damage * dano, extra.radius ?? 8, extra.life ?? 3, !0, extra.color ?? null);
  return q && Object.assign(q, extra);
};
const nuvem = (s, x, y, color, radius = 40) => s.addEffect({ kind: `burst`, x, y: y - 20, radius, life: 0.35, color });

// base = tipo da expedição de onde vêm vida, dano e velocidade · alc = distância em que o poder começa
// prep = aviso, em segundos · acao = quanto dura · cd = recarga
export const BICHOS_CASTELO = {
  sentinela: {
    nome: `Sentinela Vampira`, base: `skeleton`, skin: `conde`, tinta: 0x9aa6d0, cd: 3.6, prep: 0.45, acao: 0.34, alc: [50, 240], alto: 60,
    poder: `Estocada: avança com a espada. Parada, apara o que vem de frente.`,
    avisa: (s, m) => s.addHazard(m, { shape: `line`, x: m.x, y: m.y - 12, ang: m.face > 0 ? 0 : Math.PI, len: 200, w: 20, t: m.prep, dmg: 0 }),
    faz: (s, m) => (m.vx = m.face * 600),
    segue: (s, m) => perto(s, m, 34) && s.damagePlayer(m.damage * 1.2, m.x, m.y, m),
  },
  ogro: {
    nome: `Ogro`, base: `soldier`, skin: `ogro`, cd: 4.4, prep: 0.75, acao: 0.4, alc: [30, 260], alto: 100, pose: `attack`,
    poder: `Pisão: a clava bate e uma onda corre pelo chão para os dois lados. Pule.`,
    avisa: (s, m) => s.addHazard(m, { shape: `circle`, x: m.x, y: m.y, r: 58, t: m.prep, dmg: 0.9 }),
    faz(s, m) {
      (s.push({ type: `shake`, power: 0.005 }), s.addEffect({ kind: `quake`, x: m.x, y: m.y, radius: 70, r0: 0, shape: `circle`, life: 0.3, color: 0xffb070 }));
      for (let g of [0, Math.PI]) tiro(s, m, g, 230, { life: 1.15, radius: 11, color: 0xffb070 });
    },
  },
  lobisomem: {
    nome: `Lobisomem`, base: `goblin`, skin: `lobisomem`, cd: 3, prep: 0.38, acao: 0.9, alc: [70, 270], alto: 70, pose: `attack`,
    poder: `Bote: salta por cima de tudo. Ferido, uiva e ganha pressa.`,
    faz: (s, m) => ((m.vy = -520), (m.chao = !1), (m.vx = Math.max(-360, Math.min(360, (s.player.x - m.x) * 1.5)))),
    segue(s, m) {
      perto(s, m, 36, 54) && s.damagePlayer(m.damage * 1.25, m.x, m.y, m);
      m.chao && m.agindo < 0.6 && (m.agindo = 0);
    },
    sempre(s, m) {
      if (m.furia || m.hp > m.maxHp * 0.45) return;
      ((m.furia = !0), (m.speed *= 1.4), (m.pod = 0.4), (m.tinta = 0xff8a7a), nuvem(s, m.x, m.y, 0xff5a4a, 60));
      s.addEffect({ kind: `damage`, x: m.x, y: m.y - 70, life: 0.9, color: 0xff8a7a, text: `Uivo` });
    },
  },
  cao: {
    nome: `Cão do Inferno`, base: `rat`, skin: `cao`, hp: 1.6, cd: 3.4, prep: 0.42, acao: 0.75, alc: [60, 300], alto: 40, pose: `attack`, poseAcao: `walk`,
    poder: `Rastro: dispara e deixa o chão em chamas.`,
    faz: (s, m) => ((m.vx = m.face * 430), (m.rastro = 0)),
    segue(s, m, e) {
      ((m.rastro -= e) <= 0 && m.chao && ((m.rastro = 0.1), s.addZona({ tipo: `fogo`, amigo: !1, x: m.x, y: m.y, r: 24, t: 1.9, dano: m.damage * 0.55, cor: 0xff7a3a })));
      perto(s, m, 32, 36) && s.damagePlayer(m.damage * 1.1, m.x, m.y, m);
      m.bateu && (m.agindo = 0);
    },
  },
  sapo: {
    nome: `Sapo do Charco`, base: `slime`, skin: `sapo`, cd: 3.2, prep: 0.6, acao: 0.25, alc: [60, 205], alto: 52, pose: `attack`,
    poder: `Língua: agarra de longe e puxa para perto. Pule ou deslize.`,
    avisa: (s, m) => s.addHazard(m, { shape: `line`, x: m.x, y: m.y - 14, ang: m.face > 0 ? 0 : Math.PI, len: 205, w: 16, t: m.prep, dmg: 0 }),
    faz(s, m) {
      let p = s.player,
        d = (p.x - m.x) * m.face,
        pegou = d > 0 && d < 215 && Math.abs(p.y - m.y) < 34;
      s.addEffect({ kind: `bolt`, x: m.x + m.face * 18, y: m.y - 20, x2: pegou ? p.x : m.x + m.face * 200, y2: m.y - 20, life: 0.22, color: 0xff8ab0 });
      pegou && s.damagePlayer(m.damage, m.x, m.y, m) && (p.kbX = -m.face * 760);
    },
  },
  girino: {
    nome: `Sapo das Cisternas`, base: `slime`, skin: `sapo`, tinta: 0x6ac8d8, esc: 0.72, voa: 1, agua: 1, vel: 1.7, cd: 3.6, prep: 0.5, acao: 0.2, alc: [40, 330], alto: 36, pose: `attack`,
    poder: `Bolha: solta bolhas que perseguem devagar. Um golpe as estoura.`,
    faz(s, m) {
      let g = Math.atan2(s.player.y - m.y, s.player.x - m.x);
      for (let i of [-1, 1]) tiro(s, m, g + i * 0.5, 105, { homing: 1.1, life: 3.6, radius: 13, bolha: !0, color: 0x8fe8ff });
    },
  },
  encapuzado: {
    nome: `Encapuzado`, base: `shooter`, skin: `encapuzado`, cd: 4.6, prep: 0.5, acao: 0.35, alc: [0, 340], alto: 58, pose: `attack`,
    poder: `Selo: marca o chão embaixo de você. Se chegar perto, some e aparece longe.`,
    avisa(s, m) {
      let p = s.player;
      m.fugiu = Math.abs(p.x - m.x) < 95;
      s.addHazard(m, { shape: `circle`, x: p.x, y: p.y, r: 50, t: 1, dmg: 1.2, color: 0xc08aff });
    },
    faz(s, m) {
      if (!m.fugiu) return;
      let l = -lado(s, m);
      for (let d of [250, 190, -230, 140]) {
        let x = m.x + l * d;
        if (x < 60 || x > s.sala.W - 60) continue;
        let y = s.chaoEm(x, m.y - 90);
        if (y === null || Math.abs(y - m.y) > 100 || s.duro(x, y - 20) || s.duro(x, y - 50)) continue;
        (nuvem(s, m.x, m.y, 0xc08aff), (m.x = m.okX = x), (m.y = m.okY = y - 0.01), nuvem(s, x, y, 0xc08aff));
        break;
      }
    },
  },
  olho: {
    nome: `Olho Rubro`, base: `flyingeye`, skin: `olhorubro`, voa: 1, cd: 3.8, prep: 0.85, acao: 0.3, alc: [60, 380], alto: 46,
    poder: `Raio: a mira trava antes do disparo. Saia da linha.`,
    avisa(s, m) {
      m.mira = Math.atan2(s.player.y - 10 - m.y, s.player.x - m.x);
      s.addHazard(m, { shape: `line`, x: m.x, y: m.y - 14, ang: m.mira, len: 430, w: 9, t: m.prep, dmg: 0, color: 0xff5a5a });
    },
    faz: (s, m) => (s.addHazard(m, { shape: `line`, x: m.x, y: m.y - 14, ang: m.mira, len: 430, w: 17, t: 0.05, dmg: 1.3, color: 0xff3a4a }), s.addEffect({ kind: `fenda`, x: m.x, y: m.y - 14, angle: m.mira, len: 430, w: 12, life: 0.25, color: 0xff5a5a })),
  },
  espectro: {
    nome: `Espectro`, base: `flyingeye`, skin: `espectro`, voa: 1, atravessa: 1, cd: 4.4, prep: 0.7, acao: 0.35, alc: [0, 420], alto: 60,
    poder: `Sombra: atravessa paredes, some e reaparece nas suas costas.`,
    avisa: (s, m) => nuvem(s, m.x, m.y, 0x9fb8ff),
    durante: (s, m) => (m.alfa = 0.12),
    faz(s, m) {
      let p = s.player;
      ((m.x = m.okX = p.x - (s.corpo.olha || 1) * 44), (m.y = m.okY = p.y - 6), (m.face = lado(s, m)));
      (nuvem(s, m.x, m.y, 0x9fb8ff), s.addHazard(m, { shape: `circle`, x: m.x, y: m.y, r: 52, t: 0.32, dmg: 1.1, color: 0x9fb8ff }));
    },
    sempre: (s, m) => (m.alfa = m.prep > 0 ? 0.12 : Math.hypot(s.player.x - m.x, s.player.y - m.y) > 210 ? 0.4 : 0.92),
  },
  corvo: {
    nome: `Corvo`, base: `bat`, skin: `corvo`, voa: 1, cd: 3, prep: 0.35, acao: 0.85, alc: [40, 280], alto: 36,
    poder: `Rasante: mergulha em arco e larga penas que caem.`,
    faz(s, m) {
      let p = s.player;
      ((m.vx = (p.x - m.x) * 1.9), (m.vy2 = (p.y - 16 - m.y) * 3.6), (m.penas = 0));
    },
    segue(s, m, e) {
      ((m.vy2 -= 560 * e), (m.y += m.vy2 * e));
      m.agindo < 0.7 - m.penas * 0.22 && m.penas < 3 && (m.penas++, tiro(s, m, Math.PI / 2, 60, { peso: 420, life: 2, radius: 6, color: 0xb0a8c8 }, 0.6));
      perto(s, m, 28, 30) && s.damagePlayer(m.damage, m.x, m.y, m);
    },
  },
  filhote: {
    nome: `Filhote do Ancião`, base: `bat`, skin: `anciao`, voa: 1, esc: 0.55, hp: 2.2, vel: 0.8, cd: 4.2, prep: 0.7, acao: 0.3, alc: [0, 170], alto: 60, pose: `cast`,
    poder: `Grito: o som empurra e fere em volta dele.`,
    avisa: (s, m) => s.addHazard(m, { shape: `circle`, x: m.x, y: m.y, r: 118, t: m.prep, dmg: 0.9, color: 0xf2c43a }),
    faz(s, m) {
      let p = s.player;
      s.addEffect({ kind: `quake`, x: m.x, y: m.y, radius: 125, r0: 0, shape: `circle`, life: 0.35, color: 0xf2e08a });
      Math.hypot(p.x - m.x, p.y - m.y) < 130 && (p.kbX = -lado(s, m) * -620);
    },
  },
  gargula: {
    nome: `Gárgula`, base: `soldier`, skin: `ferarubra`, tinta: 0x8f94a8, esc: 0.62, hp: 1.1, cd: 3.6, prep: 0.6, acao: 0.9, alc: [30, 250], alto: 70, estatua: 1, pose: `cast`,
    poder: `Pedra: imóvel, nada a fere. Acorda de perto e cospe fogo.`,
    faz: (s, m) => (m.cuspe = 0),
    segue(s, m) {
      if (m.cuspe >= 6 || m.agindo > 0.9 - m.cuspe * 0.13) return;
      tiro(s, m, (m.face > 0 ? 0 : Math.PI) - m.face * (0.24 - m.cuspe * 0.09), 260, { life: 0.95, radius: 9, color: 0xff8a3a }, 0.6);
      m.cuspe++;
    },
  },
  algoz: {
    nome: `Algoz`, base: `soldier`, skin: `ceifador`, tinta: 0xb09ad8, cd: 3.8, prep: 0.5, acao: 0.35, alc: [60, 330], alto: 80, pose: `attack`,
    poder: `Foice: vai, para no ar e volta. Cuidado com as costas.`,
    faz: (s, m) => tiro(s, m, m.face > 0 ? 0 : Math.PI, 380, { life: 2.1, radius: 15, freia: -m.face * 380, passa: !0, color: 0xc08aff }, 1.1),
  },
  avarento: {
    nome: `Ogro Avarento`, base: `mimic`, skin: `ogro`, tinta: 0xffd45a, cd: 2.8, prep: 0.45, acao: 0.3, alc: [60, 320], alto: 100, pose: `attack`,
    poder: `Moedas: joga as dele em você. Cai e devolve o dobro.`,
    faz(s, m) {
      for (let i = 0; i < 4; i++) tiro(s, m, (m.face > 0 ? -0.6 : -Math.PI + 0.6) + i * 0.16 * m.face, 330 + i * 26, { peso: 700, life: 2, radius: 8, color: 0xffd45a }, 0.7);
    },
    cai(s, m) {
      for (let i = 0; i < 7; i++) s.solta(`moeda`, m.x, m.y - 20, s.valorMoeda());
    },
  },
};

// ===== Chefes =====
const LADO = (b) => (b.face > 0 ? 0 : Math.PI);
const CHAO = 14 * 32;
// tele = aviso · act = golpe · rec = brecha. `corre` = o corpo se move durante o golpe.
export const MOV_NOVOS = {
  rastro: {
    rot: `Corrida em chamas`, tele: 0.55, act: 0.85, rec: 0.9, corre: 1, pose: `attack`,
    avisa: (s, b, t) => s.addHazard(b, { shape: `line`, x: b.x, y: b.y - 14, ang: LADO(b), len: 520, w: 26, t, dmg: 0 }),
    golpe: (s, b) => ((b.vx = b.face * 620), (b.fogo = 0)),
    atua(s, b, dt, passou) {
      b.vx = b.face * 620;
      (b.fogo -= dt) <= 0 && ((b.fogo = 0.07), s.addZona({ tipo: `fogo`, amigo: !1, x: b.x, y: CHAO, r: 30, t: 3.2, dano: b.damage * 0.5, cor: 0xff7a3a }));
      return b.bateu && passou > 0.08;
    },
  },
  sopro: {
    rot: `Sopro do inferno`, tele: 0.6, act: 1.2, rec: 0.9, pose: `attack`,
    avisa: (s, b, t) => s.addHazard(b, { shape: `cone`, x: b.x, y: b.y - 10, ang: LADO(b), half: 0.42, r: 300, t, dmg: 0 }),
    atua: (s, b, dt, passou) => void (passou > b.ai.shots * 0.08 && (b.ai.shots++, s.bola(b, b.x + b.face * 40, b.y - 14, LADO(b) - b.face * (0.1 + 0.34 * Math.sin(passou * 7)), 300, { life: 1.15, radius: 10 }))),
  },
  uivo: {
    rot: `Uivo`, tele: 0.7, act: 0.3, rec: 0.8,
    golpe(s, b) {
      for (let i = 0; i < 2; i++) s.spawnMinion(b);
      (s.push({ type: `shake`, power: 0.006 }), (b.ai.pressa = 5));
    },
  },
  garras: {
    rot: `Três garras`, tele: 0.4, act: 1.35, rec: 0.95, corre: 1, pose: `attack`,
    avisa: (s, b, t) => s.addHazard(b, { shape: `line`, x: b.x, y: b.y - 14, ang: LADO(b), len: 190, w: 30, t, dmg: 0 }),
    atua(s, b, dt, passou) {
      let n = b.ai.shots;
      if (n < 3 && passou >= n * 0.45) {
        (b.ai.shots++, (b.face = s.player.x < b.x ? -1 : 1), (b.vx = b.face * 640), (b.corte = 0.2));
        s.addEffect({ kind: `sweep`, x: b.x + b.face * 40, y: b.y - 10, angle: LADO(b), radius: 96, life: 0.2, color: 0xffe0d0 });
      }
      (b.corte = Math.max(0, (b.corte ?? 0) - dt)) || (b.vx *= 0.8);
      b.corte && perto(s, b, 70, 60) && s.damagePlayer(b.damage, b.x, b.y);
    },
  },
  parede: {
    rot: `Salto da parede`, tele: 0.45, act: 2, rec: 0.9, corre: 1, pose: `attack`,
    golpe: (s, b) => ((b.sobe = b.x < s.sala.W / 2 ? 36 : s.sala.W - 36), (b.fase = 0), (b.vy = -720), (b.chao = !1), (b.ai.desce = !0)),
    atua(s, b, dt, passou) {
      if (!b.fase) {
        ((b.vx = (b.sobe - b.x) * 3.4), passou > 0.5 && ((b.vy = -20), b.fase = 1));
        return;
      }
      if (b.fase === 1) {
        ((b.vx = 0), (b.vy = 0));
        if (passou < 0.85) return;
        let p = s.player;
        ((b.fase = 2), (b.face = p.x < b.x ? -1 : 1), (b.vx = (p.x - b.x) * 2.1), (b.vy = 260), s.addHazard(b, { shape: `circle`, x: p.x, y: CHAO, r: 66, t: 0.42, dmg: 1 }));
      }
      return b.chao && passou > 1;
    },
  },
  laser: {
    rot: `Olhar que queima`, tele: 0.7, act: 1.9, rec: 0.9,
    avisa(s, b, t) {
      ((b.giro = s.player.x < b.x ? Math.PI - 0.25 : 0.25), (b.sent = s.player.x < b.x ? -1 : 1));
      s.addHazard(b, { shape: `line`, x: b.x, y: b.y - 20, ang: b.giro, len: 700, w: 12, t, dmg: 0 });
    },
    atua(s, b, dt, passou) {
      let n = b.ai.shots;
      if (passou < n * 0.16) return;
      let g = b.giro + b.sent * n * 0.24;
      (b.ai.shots++, s.addHazard(b, { shape: `line`, x: b.x, y: b.y - 20, ang: g, len: 700, w: 20, t: 0.3, dmg: 1 }));
    },
  },
  // Viúva de Pedra: quem estiver virado para ela quando os olhos abrem vira pedra por um instante
  olhar: {
    rot: `Vire o rosto!`, tele: 1, act: 0.35, rec: 1,
    avisa: (s, b, t) => s.addHazard(b, { shape: `cone`, x: b.x, y: b.y - 40, ang: LADO(b), half: 0.5, r: 620, t, dmg: 0 }),
    golpe(s, b) {
      let p = s.player,
        d = p.x - b.x,
        olha = Math.sign(s.corpo.olha) === -Math.sign(d || 1);
      s.addEffect({ kind: `burst`, x: b.x, y: b.y - 50, radius: 190, life: 0.45, color: 0xf0ecff });
      if (!olha) return s.push({ type: `av-certo` });
      s.damagePlayer(b.damage * 0.7, b.x, b.y) && s.petrifica(1.1);
    },
  },
  // lápides caem em fila e deixam dois vãos, que mudam de lugar a cada fila
  lapides: {
    rot: `Lápides`, tele: 0.5, act: 1.3, rec: 0.8,
    golpe: (s, b) => (b.vao = Math.floor(s.rng.next() * 4)),
    atua(s, b, dt, passou) {
      let n = b.ai.shots;
      if (n > b.ai.phase || passou < n * 0.62) return;
      (b.ai.shots++, (b.vao = (b.vao + 1 + Math.floor(s.rng.next() * 2)) % 4));
      let w = (s.sala.W - 90) / 8;
      for (let i = 0; i < 8; i++) i % 4 === b.vao || s.addHazard(b, { shape: `line`, x: 45 + (i + 0.5) * w, y: 64, ang: Math.PI / 2, len: 390, w: w * 0.42, t: 1.1, dmg: 0.9 });
    },
  },
  lagrimas: {
    rot: `Lágrimas`, tele: 0.45, act: 1.6, rec: 0.7,
    atua: (s, b, dt, passou) => void (passou >= b.ai.shots * 0.2 && (b.ai.shots++, s.bola(b, b.x + (s.rng.next() - 0.5) * 60, b.y, Math.PI / 2 + (s.rng.next() - 0.5) * 1.4, 160, { peso: 380, life: 2.6 }))),
  },
  frascos: {
    rot: `Frascos de ácido`, tele: 0.5, act: 0.9, rec: 0.75,
    atua(s, b, dt, passou) {
      if (b.ai.shots >= 3 + b.ai.phase || passou < b.ai.shots * 0.2) return;
      let p = s.player,
        dx = p.x + (b.ai.shots - 1) * 90 - b.x,
        t = 0.85;
      b.ai.shots++;
      s.bola(b, b.x, b.y - 20, 0, 0, { vx: dx / t, vy: -340, peso: 800, life: 3, acido: !0, color: 0x9af05a });
    },
  },
  receita: {
    rot: `Fogo, gelo e raio`, tele: 0.5, act: 1.5, rec: 0.8,
    atua(s, b, dt, passou) {
      let n = b.ai.shots,
        p = s.player;
      if (n > 2 || passou < n * 0.45) return;
      b.ai.shots++;
      if (n === 0) for (let i = -2; i < 3; i++) s.addHazard(b, { shape: `circle`, x: p.x + i * 105, y: CHAO, r: 40, t: 0.7, dmg: 1, fogo: !0 });
      else if (n === 1) for (let i = 0; i < 6; i++) s.bola(b, b.x, b.y - 20, LADO(b) - b.face * (i * 0.17 - 0.1), 240, { lento: 0 });
      else for (let i = -1; i < 2; i++) s.addHazard(b, { shape: `line`, x: p.x + i * 130, y: 64, ang: Math.PI / 2, len: 390, w: 20, t: 0.6, dmg: 1 });
    },
  },
  lingua: {
    rot: `Língua`, tele: 0.55, act: 0.4, rec: 0.9, pose: `attack`,
    avisa: (s, b, t) => s.addHazard(b, { shape: `line`, x: b.x, y: b.y - 20, ang: LADO(b), len: 340, w: 26, t, dmg: 0 }),
    golpe(s, b) {
      let p = s.player,
        d = (p.x - b.x) * b.face,
        ok = d > 0 && d < 350 && Math.abs(p.y - b.y) < 52;
      s.addEffect({ kind: `bolt`, x: b.x + b.face * 40, y: b.y - 30, x2: ok ? p.x : b.x + b.face * 330, y2: b.y - 26, life: 0.3, color: 0xff8ab0 });
      ok && s.damagePlayer(b.damage * 0.9, b.x, b.y) && (p.kbX = -b.face * 1100);
    },
  },
  enchente: {
    rot: `Enchente`, tele: 0.8, act: 0.6, rec: 0.5,
    golpe: (s, b) => (s.enche(7.5), s.push({ type: `shake`, power: 0.01 })),
  },
  bolhas: {
    rot: `Coluna de bolhas`, tele: 0.4, act: 1.8, rec: 0.7,
    atua(s, b, dt, passou) {
      if (passou < b.ai.shots * 0.14) return;
      let x = 60 + s.rng.next() * (s.sala.W - 120);
      (b.ai.shots++, s.bola(b, x, CHAO - 6, -Math.PI / 2, 120 + 30 * b.ai.phase, { life: 3.4, radius: 13, bolha: !0, color: 0x8fe8ff }));
    },
  },
  correnteza: {
    rot: `Correnteza`, tele: 0.6, act: 2.2, rec: 0.6,
    golpe: (s, b) => ((s.corrente = { v: (s.player.x < s.sala.W / 2 ? 1 : -1) * 120, t: 3 }), s.push({ type: `av-agua` })),
    atua(s, b, dt, passou) {
      if (passou < b.ai.shots * 0.4) return;
      let de = s.corrente?.v > 0 ? 40 : s.sala.W - 40;
      (b.ai.shots++, s.bola(b, de, 170 + s.rng.next() * 250, de < 100 ? 0 : Math.PI, 230, { life: 3.6, radius: 12, passa: !0 }));
    },
  },
  estocadas: {
    rot: `Mesma mão, mesma lâmina`, tele: 0.35, act: 1.3, rec: 0.9, corre: 1, pose: `attack`,
    avisa: (s, b, t) => s.addHazard(b, { shape: `line`, x: b.x, y: b.y - 14, ang: LADO(b), len: 300, w: 18, t, dmg: 0 }),
    atua(s, b, dt, passou) {
      let n = b.ai.shots;
      if (n < 2 + (b.ai.phase > 0) && passou >= n * 0.42) (b.ai.shots++, (b.face = s.player.x < b.x ? -1 : 1), (b.vx = b.face * 780), (b.corte = 0.26));
      (b.corte = Math.max(0, (b.corte ?? 0) - dt)) || (b.vx *= 0.7);
      b.corte && perto(s, b, 46, 50) && s.damagePlayer(b.damage, b.x, b.y);
    },
  },
  espelhado: {
    rot: `Reflexo`, tele: 0.5, act: 0.5, rec: 0.7,
    golpe(s, b) {
      // aparece no ponto simétrico da sala e dispara leques dos dois lados
      let x = Math.max(70, Math.min(s.sala.W - 70, s.sala.W - s.player.x));
      (nuvem(s, b.x, b.y, 0xb48cff, 70), (b.x = x), (b.y = CHAO - 0.01), nuvem(s, x, b.y, 0xb48cff, 70));
      for (let de of [b.x, s.player.x]) for (let i = 0; i < 4 + b.ai.phase; i++) s.bola(b, de, 110, Math.PI / 2 + (i - (3 + b.ai.phase) / 2) * 0.3, 210);
    },
  },
};
