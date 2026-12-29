// Habilidades de classe da expedição e dos portões: quatro por classe, liberadas em três níveis e usadas em dois encaixes (Q e X).
// A primeira de cada classe (e o Empinar do Paladino) está em `nr`, no game.js. Aqui ficam as outras 20: texto e efeito.
// `usa(s, k)` recebe a simulação (`dm`) e o dano de um golpe comum; se devolver `false`, a recarga não é gasta.

// Nível de personagem em que cada classe chega aos níveis I, II e III.
export const NIVEL_CLASSE = [1, 5, 12];
export const nivelClasse = (nivel) => NIVEL_CLASSE.filter((n) => nivel >= n).length;

// O que cada nível de personagem acrescenta à classe, sozinho: [atributo, % por ponto, pontos]. São as contas da antiga árvore de habilidades,
// para ninguém ficar mais fraco sem ela. Um ponto por nível, na ordem da lista.
export const CRESCE = {
  vanguard: [[`damagePct`, 6, 5], [`critChancePct`, 6, 2], [`attackSpeedPct`, 5, 4], [`damagePct`, 10, 3], [`dashCooldownReductionPct`, 8, 3], [`rangePct`, 8, 3], [`cooldownReductionPct`, 6, 4], [`cooldownReductionPct`, 5, 2], [`maxHpPct`, 3, 5], [`defensePct`, 4, 4], [`lifestealPct`, 1, 3], [`maxHpPct`, 4, 3]],
  reaper: [[`damagePct`, 9, 5], [`attackSpeedPct`, 8, 4], [`effectChancePct`, 5, 3], [`critChancePct`, 5, 2], [`cooldownReductionPct`, 7, 3], [`rangePct`, 10, 3], [`dashCooldownReductionPct`, 8, 3], [`cooldownReductionPct`, 5, 2], [`lifestealPct`, 3, 3], [`defensePct`, 6, 3], [`maxHpPct`, 6, 4], [`lifestealPct`, 4, 2]],
  arcanist: [[`damagePct`, 6, 5], [`effectChancePct`, 6, 4], [`critChancePct`, 5, 2], [`damagePct`, 8, 3], [`rangePct`, 8, 3], [`cooldownReductionPct`, 7, 4], [`attackSpeedPct`, 5, 4], [`cooldownReductionPct`, 5, 2], [`defensePct`, 3, 4], [`maxHpPct`, 4, 4], [`lifestealPct`, 3, 3]],
  paladin: [[`damagePct`, 6, 5], [`attackSpeedPct`, 5, 4], [`critChancePct`, 5, 3], [`damagePct`, 9, 3], [`rangePct`, 8, 3], [`cooldownReductionPct`, 6, 4], [`dashCooldownReductionPct`, 8, 3], [`maxHpPct`, 4, 5], [`defensePct`, 5, 4], [`lifestealPct`, 1, 3]],
  templar: [[`damagePct`, 6, 5], [`attackSpeedPct`, 5, 4], [`critChancePct`, 5, 3], [`damagePct`, 9, 3], [`rangePct`, 8, 3], [`cooldownReductionPct`, 6, 4], [`dashCooldownReductionPct`, 8, 3], [`maxHpPct`, 4, 5], [`defensePct`, 5, 4], [`lifestealPct`, 1, 3]],
  druid: [[`damagePct`, 6, 5], [`attackSpeedPct`, 5, 4], [`effectChancePct`, 6, 4], [`critChancePct`, 6, 2], [`rangePct`, 8, 3], [`cooldownReductionPct`, 7, 4], [`dashCooldownReductionPct`, 8, 3], [`maxHpPct`, 4, 5], [`defensePct`, 4, 4], [`lifestealPct`, 2, 3]],
  hunter: [[`damagePct`, 7, 5], [`critChancePct`, 5, 3], [`attackSpeedPct`, 6, 4], [`damagePct`, 9, 3], [`rangePct`, 8, 3], [`dashCooldownReductionPct`, 9, 3], [`cooldownReductionPct`, 6, 4], [`defensePct`, 5, 4], [`maxHpPct`, 5, 4], [`lifestealPct`, 2, 3]],
};
// Bônus acumulados de `pontos` níveis, somados em `m`.
export function cresce(cls, pontos, m) {
  for (let [k, v, max] of CRESCE[cls]) {
    let n = Math.min(max, Math.max(0, pontos));
    ((m[k] += v * n), (pontos -= n));
  }
  return m;
}

export const HABS_NOVAS = {
  vanguard: [
    { id: `muralha`, nv: 1, nome: `Muralha de Escudos`, cd: 11, ico: [`habil`, 0], txt: `Por 2,5 s você apara tudo. Ao baixar o escudo, devolve numa onda a força de cada golpe aparado.`, usa: (s) => void (s.hc.muralha = { t: 2.5, n: 0 }) },
    {
      id: `grilhoes`, nv: 2, nome: `Grilhões`, cd: 10, ico: [`classe`, 0], txt: `Correntes agarram quem está longe e arrastam todos até a sua espada, presos e atordoados.`,
      usa(s, k) {
        let p = s.player,
          l = s.near(p.x, p.y, 340 * s.mods.area);
        if (!l.length) return !1;
        l.forEach((m, i) => {
          let dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy) || 1;
          i < 16 && s.addEffect({ kind: `corrente`, x: p.x, y: p.y, angle: Math.atan2(dy, dx), radius: d, life: 0.3, color: 0xd8dce6 });
          if (!m.isBoss && !m.totem && d > 62) ((m.x = p.x + (dx / d) * 62), (m.y = p.y + (dy / d) * 62), (m.kbX = m.kbY = 0), s.fit(m));
          (s.stun(m, 1.3), s.acerta(m, k * 1.6));
        });
        s.buffs.guard = Math.max(s.buffs.guard, 2.5);
      },
    },
    {
      id: `tita`, nv: 3, nome: `Queda do Titã`, cd: 15, ico: [`classe`, 1], txt: `Salta sobre o maior grupo e racha o chão: fendas correm em seis direções a partir de onde você cai.`,
      usa(s) {
        let p = s.player,
          q = s.grupo(430, 190);
        s.hc.salto = { t: 0.55, x0: p.x, y0: p.y, x1: q.x, y1: q.y };
        p.invuln = Math.max(p.invuln, 0.95);
      },
    },
  ],
  reaper: [
    { id: `ceifa`, nv: 1, nome: `Hora Marcada`, cd: 13, ico: [`habil`, 5], txt: `Por 6 s, quem estiver perto e com menos de 30% da vida é ceifado na hora, e a alma fica no chão para você usar.`, usa: (s, k) => ((s.hc.ceifa = { t: 6, tique: 0 }), void s.near(s.player.x, s.player.y, 240).forEach((m) => s.acerta(m, k * 1.2))) },
    {
      id: `chamado`, nv: 2, nome: `Chamado dos Mortos`, cd: 9, ico: [`classe`, 2], txt: `As almas do chão voam atrás dos vivos e trazem vida. Seus fantasmas aparecem todos juntos em volta do inimigo mais forte e atacam.`,
      usa(s, k) {
        let p = s.player,
          almas = s.corpses.splice(0, 24),
          alvo = s.maisForte(720);
        if (!almas.length && !(alvo && s.allies.length)) return (s.addEffect({ kind: `damage`, x: p.x, y: p.y - 40, life: 1, color: 0xbfe9ff, text: `Nenhuma alma por perto` }), !1);
        almas.forEach((c, i) => s.tiroAliado(c, i * 2.4, 300, k * 1.1, 13, 2.6, `espectro`, { homing: 7, cura: 0.008 }));
        if (alvo) {
          let n = s.allies.length;
          s.allies.forEach((g, i) => {
            let a = (i / n) * Math.PI * 2, r = alvo.radius + 26 + (i % 3) * 16;
            ((g.x = alvo.x + Math.cos(a) * r), (g.y = alvo.y + Math.sin(a) * r), (g.tgt = alvo), (g.atkT = 0.4));
          });
          if (n) (s.addEffect({ kind: `burst`, x: alvo.x, y: alvo.y, radius: 110, life: 0.45, color: 0x5fe8dc }), s.near(alvo.x, alvo.y, 110).forEach((m) => s.acerta(m, k * Math.min(6, 1 + 0.25 * n) * (m === alvo ? 1 : 0.4))));
        }
      },
    },
    { id: `morte`, nv: 3, nome: `Forma da Morte`, cd: 24, ico: [`classe`, 3], txt: `Por 6 s você é a própria morte: nenhum golpe tira o seu último ponto de vida, e cada abate devolve 3% dela.`, usa: (s) => ((s.hc.morte = { t: 6 }), void s.addEffect({ kind: `burst`, x: s.player.x, y: s.player.y, radius: 130, life: 0.5, color: 0xb36cff })) },
  ],
  arcanist: [
    {
      id: `passo`, nv: 1, nome: `Passo Arcano`, cd: 7, ico: [`classe`, 4], txt: `Some e reaparece adiante, na direção em que anda. No lugar fica uma imagem sua, que estoura em gelo e congela.`,
      usa(s, k) {
        let p = s.player,
          [ux, uy] = s.rumo();
        s.addHazard(null, { shape: `circle`, friendly: !0, prende: 1.8, x: p.x, y: p.y, r: 150 * s.mods.area, t: 0.7, dmg: k * 2.6, color: 0x8fe0ff });
        s.addEffect({ kind: `burst`, x: p.x, y: p.y, radius: 50, life: 0.3, color: 0xb98cff });
        ((p.x += ux * 250), (p.y += uy * 250), s.fit(p));
        p.invuln = Math.max(p.invuln, 0.6);
        s.addEffect({ kind: `burst`, x: p.x, y: p.y, radius: 60, life: 0.35, color: 0xb98cff });
      },
    },
    {
      id: `orbe`, nv: 2, nome: `Orbe do Vazio`, cd: 12, ico: [`classe`, 5], txt: `Uma esfera viaja devagar, engole quem encontra, carrega todos junto e explode no fim.`,
      usa(s, k) {
        let p = s.player,
          a = s.mira(520) ?? Math.atan2(p.facingY, p.facingX);
        s.addZona({ tipo: `fenda`, amigo: !0, x: p.x + Math.cos(a) * 50, y: p.y + Math.sin(a) * 50, vx: Math.cos(a) * 110, vy: Math.sin(a) * 110, r: 92 * s.mods.area, t: 3.4, dano: k * 0.45, fimDano: k * 4.5 });
      },
    },
    { id: `cometas`, nv: 3, nome: `Céu em Chamas`, cd: 18, ico: [`classe`, 6], txt: `Doze cometas caem em sequência onde houver inimigos. Cada cratera continua queimando.`, usa: (s) => void (s.hc.cometas = { t: 0, n: 12 }) },
  ],
  paladin: [
    { id: `rastro`, nv: 2, nome: `Rastro Consagrado`, cd: 13, ico: [`habil`, 10], txt: `Por 6 s o cavalo dispara a pleno galope e cada pegada vira chama sagrada. Cerque a horda e ela queima.`, usa: (s) => ((s.hc.rastro = { t: 6, d: 0 }), void (s.galope = 1)) },
    {
      id: `cavalaria`, nv: 3, nome: `Carga da Ordem`, cd: 17, ico: [`habil`, 8], txt: `Cinco cavaleiros de luz surgem atrás de você e atravessam a arena lado a lado, atropelando e atordoando.`,
      usa(s, k) {
        let p = s.player,
          a = s.mira(560) ?? Math.atan2(p.facingY, p.facingX),
          ux = Math.cos(a), uy = Math.sin(a);
        for (let i = -2; i <= 2; i++) s.tiroAliado({ x: p.x - ux * 70 - uy * i * 78, y: p.y - uy * 70 + ux * i * 78 }, a, 430, k * 3.4, 46, 1.9, `cavaleiro`, { fura: new Set(), prende: 1.2 });
        s.push({ type: `shake`, power: 0.006 });
      },
    },
  ],
  templar: [
    {
      id: `martelos`, nv: 1, nome: `Martelos da Fé`, cd: 9, ico: [`habil`, 2], txt: `Três martelos de luz abrem uma espiral ao seu redor e voltam para a sua mão, acertando na ida e na volta.`,
      usa(s, k) {
        for (let i = 0; i < 3; i++) s.tiroAliado(s.player, 0, 300, k * 1.5, 26, 3.6, `martelo`, { fura: new Set(), orbita: { g: (i / 3) * Math.PI * 2, t: 0, T: 3.6 } });
      },
    },
    {
      id: `voto`, nv: 2, nome: `Voto de Proteção`, cd: 16, ico: [`habil`, 9], txt: `Três selos de luz giram em você. Cada um anula um golpe inteiro, explode em quem bateu e cura 6% da vida.`,
      usa: (s) => ((s.escudos = Math.max(s.escudos, 3)), void (s.hc.voto = { n: 3 })),
    },
    {
      id: `juizo`, nv: 3, nome: `Juízo Final`, cd: 17, ico: [`habil`, 11], txt: `Até 14 inimigos são julgados. Uma estrela cai sobre cada um: quanto mais ferido ele estiver, mais forte o golpe.`,
      usa(s, k) {
        let p = s.player,
          l = s.near(p.x, p.y, 540).sort((a, b) => b.hp - a.hp).slice(0, 14);
        if (!l.length) return !1;
        l.forEach((m, i) => s.addHazard(null, { shape: `circle`, friendly: !0, meteoro: !0, estrela: !0, segueAlvo: m, x: m.x, y: m.y, r: 46 + m.radius, t: 0.6 + i * 0.07, dmg: k * (2.4 + 3 * (1 - m.hp / m.maxHp)), color: 0xffe08a }));
      },
    },
  ],
  druid: [
    { id: `vagens`, nv: 1, nome: `Vagens Vivas`, cd: 8, ico: [`habil`, 14], txt: `Dez sementes saem caçando. Cada uma que acerta suga a seiva do inimigo e cura 0,8% da sua vida.`, usa: (s, k) => s.roda2(10, 330, k * 1.5, `fada`, { homing: 7, cura: 0.008 }) },
    {
      id: `esporos`, nv: 2, nome: `Jardim de Esporos`, cd: 13, ico: [`habil`, 15], txt: `Planta quatro canteiros de esporos. Quem morre dentro deles vira adubo: um canteiro novo brota no lugar.`,
      usa(s, k) {
        let p = s.player,
          l = s.near(p.x, p.y, 430);
        for (let i = 0; i < 4; i++) {
          let a = i * 1.571 + 0.78,
            m = l.length > i * 3 ? l[Math.floor(s.rng.next() * l.length)] : null;
          s.addZona({ tipo: `veneno`, esporo: 1, amigo: !0, x: m?.x ?? p.x + Math.cos(a) * 110, y: m?.y ?? p.y + Math.sin(a) * 110, r: 74 * s.mods.area, t: 5.5, dano: k * 0.5 });
        }
      },
    },
    { id: `casca`, nv: 3, nome: `Casca Ancestral`, cd: 22, ico: [`classe`, 7], txt: `Por 5 s a sua pele vira árvore antiga: cada golpe que levaria cura você, e raízes brotam sob quem encosta.`, usa: (s) => void (s.hc.casca = { t: 5, tique: 0 }) },
  ],
  hunter: [
    {
      id: `armadilhas`, nv: 1, nome: `Dentes de Ferro`, cd: 9, ico: [`habil`, 13], txt: `Arma quatro armadilhas ao seu redor. Quem pisa fica preso por 2,5 s e leva o estouro junto com os vizinhos.`,
      usa(s, k) {
        let p = s.player;
        for (let i = 0; i < 4; i++) {
          let a = i * 1.571 + 0.78, q = s.fit({ x: p.x + Math.cos(a) * 95, y: p.y + Math.sin(a) * 95 });
          s.armas.push({ x: q.x, y: q.y, t: 14, arma: 0.35, dano: k * 3 });
        }
        s.armas.length > 12 && s.armas.splice(0, s.armas.length - 12);
      },
    },
    {
      id: `sombra`, nv: 2, nome: `Salto das Sombras`, cd: 12, ico: [`habil`, 17], txt: `Aparece nas costas de até sete inimigos, um atrás do outro, sempre com golpe crítico, e volta para onde estava.`,
      usa(s) {
        let p = s.player,
          l = s.near(p.x, p.y, 460).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 7);
        if (!l.length) return !1;
        s.hc.sombra = { t: 0, i: 0, l: Array.from({ length: Math.max(4, l.length) }, (_, i) => l[i % l.length]), x: p.x, y: p.y };
        p.invuln = Math.max(p.invuln, 1.3);
      },
    },
    {
      id: `presa`, nv: 3, nome: `Presa Marcada`, cd: 16, ico: [`habil`, 18], txt: `Marca o inimigo mais forte por 9 s. Metade do que ele sofre atinge quem está perto; se cair, a marca pula para o próximo.`,
      usa(s) {
        let m = s.maisForte(640);
        if (!m) return !1;
        s.hc.presa = { t: 9, m };
      },
    },
  ],
};

// Um passo das habilidades que duram. `e` = segundos do passo.
export function tickHabs(s, e) {
  let h = s.hc,
    p = s.player,
    k = s.hitPower;
  if (h.muralha && (h.muralha.t -= e) <= 0) {
    let n = Math.min(12, h.muralha.n),
      r = (170 + 6 * n) * s.mods.area;
    h.muralha = null;
    s.addEffect({ kind: `quake`, shape: `circle`, x: p.x, y: p.y, r0: 0, radius: r, life: 0.45, color: 0xf2c46d });
    s.push({ type: `shake`, power: 0.008 });
    for (let m of s.near(p.x, p.y, r)) (s.stun(m, 1), s.acerta(m, k * (2 + 0.6 * n)));
  }
  let j = h.salto;
  if (j) {
    j.t -= e;
    let u = Math.min(1, 1 - j.t / 0.55);
    ((p.x = j.x0 + (j.x1 - j.x0) * u), (p.y = j.y0 + (j.y1 - j.y0) * u), s.fit(p));
    if (j.t <= 0) {
      h.salto = null;
      s.push({ type: `shake`, power: 0.012 });
      s.addEffect({ kind: `quake`, shape: `circle`, x: p.x, y: p.y, r0: 0, radius: 190, life: 0.45, color: 0xffb45a });
      for (let m of s.near(p.x, p.y, 190 * s.mods.area)) (s.stun(m, 1.4), s.acerta(m, k * 3.6));
      for (let i = 0; i < 6; i++) s.addHazard(null, { shape: `line`, friendly: !0, x: p.x, y: p.y, ang: (i / 6) * Math.PI * 2, len: 330, w: 24, t: 0.3, dmg: k * 1.8, color: 0xff9a3d });
    }
  }
  if (h.ceifa) {
    h.ceifa.t -= e;
    if ((h.ceifa.tique -= e) <= 0) {
      h.ceifa.tique = 0.15;
      for (let m of s.near(p.x, p.y, 280 * s.mods.area)) {
        if (m.isBoss || m.totem || m.hp > m.maxHp * 0.3) continue;
        s.addEffect({ kind: `sweep`, x: m.x, y: m.y, angle: s.elapsed * 9, halfArc: 0, radius: 34, life: 0.25, color: 0x5fe8dc });
        s.damageEnemy(m, m.hp + 1, p.x, p.y);
      }
    }
    h.ceifa.t <= 0 && (h.ceifa = null);
  }
  if (h.morte && (h.morte.t -= e) <= 0) ((h.morte = null), (p.invuln = Math.max(p.invuln, 0.8)));
  let c = h.cometas;
  if (c && (c.t -= e) <= 0) {
    let l = s.near(p.x, p.y, 540),
      m = l.length ? l[Math.floor(s.rng.next() * l.length)] : null,
      a = s.rng.next() * 6.28,
      d = 80 + s.rng.next() * 220;
    c.t = 0.2;
    s.addHazard(null, { shape: `circle`, friendly: !0, meteoro: !0, fogo: !0, x: m?.x ?? p.x + Math.cos(a) * d, y: m?.y ?? p.y + Math.sin(a) * d, r: 84 * s.mods.area, t: 0.6, dmg: k * 2.1, color: 0xff7a2a });
    --c.n <= 0 && (h.cometas = null);
  }
  let r = h.rastro;
  if (r) {
    ((r.t -= e), (s.galope = 1));
    r.d += Math.hypot(p.vx || 0, p.vy || 0) * e;
    if (r.d > 46) ((r.d = 0), s.addZona({ tipo: `fogo`, amigo: !0, x: p.x, y: p.y, r: 48 * s.mods.area, t: 3, dano: k * 0.55 }));
    r.t <= 0 && (h.rastro = null);
  }
  let q = h.casca;
  if (q) {
    q.t -= e;
    if ((q.tique -= e) <= 0) {
      q.tique = 0.8;
      for (let m of s.near(p.x, p.y, 150 * s.mods.area)) (s.stun(m, 0.7), s.addHazard(null, { shape: `circle`, friendly: !0, raiz: !0, x: m.x, y: m.y, r: 20 + m.radius, t: 0.1, dmg: k * 1.1, color: 0x8fce5a }));
    }
    q.t <= 0 && (h.casca = null);
  }
  let o = h.sombra;
  if (o && (o.t -= e) <= 0) {
    let m = o.l[o.i++];
    o.t = 0.1;
    if (o.i > o.l.length) ((p.x = o.x), (p.y = o.y), s.fit(p), (p.invuln = Math.max(p.invuln, 0.5)), (h.sombra = null));
    else if (m.active) {
      let dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy) || 1;
      s.addEffect({ kind: `corrente`, x: p.x, y: p.y, angle: Math.atan2(dy, dx), radius: d, life: 0.18, color: 0xb36cff });
      ((p.x = m.x + (dx / d) * (m.radius + 18)), (p.y = m.y + (dy / d) * (m.radius + 18)), s.fit(p));
      ((p.facingX = -dx / d), (p.facingY = -dy / d), (p.attackId = (p.attackId || 0) + 1));
      s.damageEnemy(m, k * 1.5 * s.mods.critMult, p.x, p.y, { crit: !0 });
    }
  }
  let z = h.presa;
  if (z) {
    z.t -= e;
    if (!z.m.active) ((z.m = s.maisForte(640)), z.m && s.addEffect({ kind: `burst`, x: z.m.x, y: z.m.y, radius: 50, life: 0.35, color: 0xff4a4a }));
    (z.t <= 0 || !z.m) && (h.presa = null);
  }
  if (s.armas.length) {
    for (let a of s.armas) {
      ((a.t -= e), (a.arma -= e));
      if (a.arma > 0 || !s.near(a.x, a.y, 24).length) continue;
      a.t = 0;
      s.addEffect({ kind: `quake`, shape: `circle`, x: a.x, y: a.y, r0: 0, radius: 85, life: 0.35, color: 0xd8dce6 });
      for (let m of s.near(a.x, a.y, 85)) (s.stun(m, 2.5), s.acerta(m, a.dano));
    }
    s.armas = s.armas.filter((a) => a.t > 0);
  }
}
// Golpe recebido: devolve `true` se a habilidade segurou o dano.
export function seguraGolpe(s, dano) {
  let p = s.player;
  if (s.hc.muralha) {
    (s.hc.muralha.n++, (p.invuln = 0.12));
    s.addEffect({ kind: `damage`, x: p.x, y: p.y - 24, life: 0.5, color: 0xf2c46d, text: `Aparou` });
    return !0;
  }
  if (s.hc.casca) {
    p.invuln = 0.35;
    s.healPlayer(Math.min(s.maxHp * 0.06, dano * 0.6));
    s.addEffect({ kind: `burst`, x: p.x, y: p.y, radius: 34, life: 0.25, color: 0x8fce5a });
    return !0;
  }
  return !1;
}
// Um inimigo caiu.
export function caiu(s, m) {
  s.hc.morte && s.healPlayer(s.maxHp * 0.03);
  let z = s.zonas.find((q) => q.esporo && q.t > 0 && Math.hypot(q.x - m.x, q.y - m.y) <= q.r + m.radius);
  z && s.zonas.reduce((n, q) => n + (q.esporo ? 1 : 0), 0) < 12 && s.addZona({ tipo: `veneno`, esporo: 1, amigo: !0, x: m.x, y: m.y, r: z.r * 0.9, t: 4, dano: z.dano });
}
