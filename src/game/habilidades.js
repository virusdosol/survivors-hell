// Habilidades ativas de classe da expedição e dos portões. Quem aprende o quê, e com que requisito, está em classes.js.
// As que já vinham com as primeiras classes estão em `HABS_BASE`, no game.js; aqui ficam as outras: texto e efeito.
// `usa(s, k)` recebe a simulação (`dm`) e o dano de um golpe comum, já com a força do nível da habilidade. Se devolver `false`,
// a recarga não é gasta; se devolver um número, a recarga é multiplicada por ele.

export const HABS_NOVAS = [
  // --- noviço
    {
      id: `arremesso`, nome: `Arremesso`, cd: 5, ico: [`extra`, 6], txt: `Três machadinhas giram para a frente, atravessam quem estiver no caminho e voltam para você.`,
      usa(s, k) {
        let p = s.player,
          a = s.mira(360) ?? Math.atan2(p.facingY, p.facingX);
        for (let i = -1; i < 2; i++) s.tiroAliado(p, a + i * 0.24, 430, k * 1.3, 18, 1.8, `lamina`, { fura: new Set(), volta: 1.35 });
      },
    },
    {
      id: `clarao`, nome: `Clarão`, cd: 10, ico: [`extra`, 7], txt: `Uma luz estoura ao seu redor, fere e atordoa por 1,2 s quem estiver perto.`,
      usa(s, k) {
        let p = s.player,
          r = 175 * s.mods.area;
        s.addEffect({ kind: `quake`, x: p.x, y: p.y, radius: r, r0: 0, shape: `circle`, life: 0.45, color: 0xffe08a });
        s.push({ type: `shake`, power: 0.005 });
        for (let m of s.near(p.x, p.y, r)) (s.stun(m, 1.2), s.acerta(m, k * 2.4));
      },
    },
    {
      id: `folego`, nome: `Fôlego`, cd: 15, ico: [`extra`, 10], txt: `Você respira fundo: recupera 18% da vida e recebe 32% menos dano por 3 s.`,
      usa(s) {
        s.healPlayer(s.maxHp * 0.18);
        s.buffs.guard = Math.max(s.buffs.guard, 3);
        s.addEffect({ kind: `burst`, x: s.player.x, y: s.player.y, radius: 60, life: 0.4, color: 0x8fd8ff });
      },
    },
  // --- ensinadas pelos mestres do Vale das Runas: só abrem na árvore depois do pedido de cada um, e também são poderes no Vale
    {
      id: `aurora`, nome: `Corte da Aurora`, cd: 12, ico: [`extra`, 0], txt: `Três lâminas de luz varrem tudo à frente, uma depois da outra, cada vez mais largas.`,
      usa(s, k) {
        let p = s.player,
          a = s.mira(520) ?? Math.atan2(p.facingY, p.facingX);
        for (let i = 0; i < 3; i++) for (let j = -i; j <= i; j++) s.tiroAliado({ x: p.x - Math.cos(a) * i * 46 - Math.sin(a) * j * 40, y: p.y - Math.sin(a) * i * 46 + Math.cos(a) * j * 40 }, a + j * 0.05, 560, k * 1.5, 26, 1.1, `martelo`, { fura: new Set() });
        s.push({ type: `shake`, power: 0.005 });
      },
    },
    {
      id: `safra`, nome: `Colheita Final`, cd: 13, ico: [`extra`, 1], txt: `Foices brotam sob até doze inimigos por perto. Cada um que elas acertam devolve 1,5% da sua vida.`,
      usa(s, k) {
        let p = s.player,
          l = s.near(p.x, p.y, 420).slice(0, 12);
        if (!l.length) return !1;
        for (let m of l) {
          s.addEffect({ kind: `burst`, x: m.x, y: m.y, radius: 46 + m.radius, life: 0.35, color: 0x5fe8dc });
          (s.acerta(m, k * 3), s.stun(m, 0.6), s.healPlayer(s.maxHp * 0.015));
        }
        s.push({ type: `shake`, power: 0.004 });
      },
    },
    {
      id: `prisma`, nome: `Prisma`, cd: 11, ico: [`extra`, 2], txt: `Um raio de luz salta entre até oito inimigos e fica 20% mais forte a cada salto.`,
      usa(s, k) {
        let de = s.player,
          ja = new Set(),
          dano = k * 2.2;
        for (let i = 0; i < 8; i++) {
          let m = s.near(de.x, de.y, i ? 300 : 460).filter((q) => !ja.has(q)).sort((a, b) => Math.hypot(a.x - de.x, a.y - de.y) - Math.hypot(b.x - de.x, b.y - de.y))[0];
          if (!m) {
            if (!i) return !1;
            break;
          }
          s.addEffect({ kind: `corrente`, x: de.x, y: de.y, angle: Math.atan2(m.y - de.y, m.x - de.x), radius: Math.hypot(m.x - de.x, m.y - de.y), life: 0.35, color: [0xff8a8a, 0xffd76a, 0x8fe08a, 0x8fd8ff, 0xc79aff][i % 5] });
          (ja.add(m), (de = { x: m.x, y: m.y }), s.acerta(m, dano), (dano *= 1.2));
        }
      },
    },
  // --- vanguard
    { id: `muralha`, nome: `Muralha de Escudos`, cd: 11, ico: [`habil`, 0], txt: `Por 2,5 s você apara tudo. Ao baixar o escudo, devolve numa onda a força de cada golpe aparado.`, usa: (s) => void (s.hc.muralha = { t: 2.5, n: 0 }) },
    {
      id: `grilhoes`, nome: `Grilhões`, cd: 10, ico: [`classe`, 0], txt: `Correntes agarram quem está longe e arrastam todos até a sua espada, presos e atordoados.`,
      usa(s, k) {
        let p = s.player,
          l = s.near(p.x, p.y, 340 * s.mods.area);
        if (!l.length) return !1;
        l.forEach((m, i) => {
          let dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy) || 1;
          i < 16 && s.addEffect({ kind: `corrente`, x: p.x, y: p.y, angle: Math.atan2(dy, dx), radius: d, life: 0.3, color: 0xd8dce6 });
          if (!m.isBoss && !m.totem && !m.fixo && d > 62) ((m.x = p.x + (dx / d) * 62), (m.y = p.y + (dy / d) * 62), (m.kbX = m.kbY = 0), s.fit(m));
          (s.stun(m, 1.3), s.acerta(m, k * 1.6));
        });
        s.buffs.guard = Math.max(s.buffs.guard, 2.5);
      },
    },
    {
      id: `tita`, nome: `Queda do Titã`, cd: 15, ico: [`classe`, 1], txt: `Salta sobre o maior grupo e racha o chão: fendas correm em seis direções a partir de onde você cai.`,
      usa(s) {
        let p = s.player,
          q = s.grupo(430, 190);
        s.hc.salto = { t: 0.55, x0: p.x, y0: p.y, x1: q.x, y1: q.y };
        p.invuln = Math.max(p.invuln, 0.95);
      },
    },
  // --- reaper
    { id: `ceifa`, nome: `Hora Marcada`, cd: 13, ico: [`habil`, 5], txt: `Por 6 s, quem estiver perto e com menos de 30% da vida é ceifado na hora.`, usa: (s, k) => ((s.hc.ceifa = { t: 6, tique: 0 }), void s.near(s.player.x, s.player.y, 240).forEach((m) => s.acerta(m, k * 1.2))) },
    {
      id: `chamado`, nome: `Chamado dos Mortos`, cd: 9, ico: [`classe`, 2], txt: `As almas do chão voam atrás dos vivos e trazem vida. Seus fantasmas aparecem todos juntos em volta do inimigo mais forte e atacam.`,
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
    { id: `morte`, nome: `Forma da Morte`, cd: 24, ico: [`classe`, 3], txt: `Por 6 s você é a própria morte: nenhum golpe tira o seu último ponto de vida, e cada abate devolve 3% dela.`, usa: (s) => ((s.hc.morte = { t: 5.5 + 0.5 * s.nivelHab(`morte`) }), void s.addEffect({ kind: `burst`, x: s.player.x, y: s.player.y, radius: 130, life: 0.5, color: 0xb36cff })) },
  // --- arcanist
    {
      id: `passo`, nome: `Passo Arcano`, cd: 7, ico: [`classe`, 4], txt: `Some e reaparece adiante, na direção em que anda. No lugar fica uma imagem sua, que estoura em gelo e congela.`,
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
      id: `orbe`, nome: `Orbe do Vazio`, cd: 12, ico: [`classe`, 5], txt: `Uma esfera viaja devagar, engole quem encontra, carrega todos junto e explode no fim.`,
      usa(s, k) {
        let p = s.player,
          a = s.mira(520) ?? Math.atan2(p.facingY, p.facingX);
        s.addZona({ tipo: `fenda`, amigo: !0, x: p.x + Math.cos(a) * 50, y: p.y + Math.sin(a) * 50, vx: Math.cos(a) * 110, vy: Math.sin(a) * 110, r: 92 * s.mods.area, t: 3.4, dano: k * 0.45, fimDano: k * 4.5 });
      },
    },
    { id: `cometas`, nome: `Céu em Chamas`, cd: 18, ico: [`classe`, 6], txt: `Doze cometas caem em sequência onde houver inimigos. Cada cratera continua queimando.`, usa: (s) => void (s.hc.cometas = { t: 0, n: 12 }) },
  // --- paladin
    { id: `rastro`, nome: `Rastro Consagrado`, cd: 13, ico: [`habil`, 10], txt: `Por 6 s o cavalo dispara a pleno galope e cada pegada vira chama sagrada. Cerque a horda e ela queima.`, usa: (s) => ((s.hc.rastro = { t: 6, d: 0 }), void (s.galope = 1)) },
    {
      id: `cavalaria`, nome: `Carga da Ordem`, cd: 17, ico: [`habil`, 8], txt: `Cinco cavaleiros de luz surgem atrás de você e atravessam a arena lado a lado, atropelando e atordoando.`,
      usa(s, k) {
        let p = s.player,
          a = s.mira(560) ?? Math.atan2(p.facingY, p.facingX),
          ux = Math.cos(a), uy = Math.sin(a);
        for (let i = -2; i <= 2; i++) s.tiroAliado({ x: p.x - ux * 70 - uy * i * 78, y: p.y - uy * 70 + ux * i * 78 }, a, 430, k * 3.4, 46, 1.9, `cavaleiro`, { fura: new Set(), prende: 1.2 });
        s.push({ type: `shake`, power: 0.006 });
      },
    },
  // --- templar
    {
      id: `martelos`, nome: `Martelos da Fé`, cd: 9, ico: [`habil`, 2], txt: `Três martelos de luz abrem uma espiral ao seu redor e voltam para a sua mão, acertando na ida e na volta.`,
      usa(s, k) {
        for (let i = 0; i < 3; i++) s.tiroAliado(s.player, 0, 300, k * 1.5, 26, 3.6, `martelo`, { fura: new Set(), orbita: { g: (i / 3) * Math.PI * 2, t: 0, T: 3.6 } });
      },
    },
    {
      id: `voto`, nome: `Voto de Proteção`, cd: 16, ico: [`habil`, 9], txt: `Três selos de luz giram em você. Cada um anula um golpe inteiro, explode em quem bateu e cura 6% da vida.`,
      usa: (s) => ((s.escudos = Math.max(s.escudos, 3)), void (s.hc.voto = { n: 3 })),
    },
    {
      id: `juizo`, nome: `Juízo Final`, cd: 17, ico: [`habil`, 11], txt: `Até 14 inimigos são julgados. Uma estrela cai sobre cada um: quanto mais ferido ele estiver, mais forte o golpe.`,
      usa(s, k) {
        let p = s.player,
          l = s.near(p.x, p.y, 540).sort((a, b) => b.hp - a.hp).slice(0, 14);
        if (!l.length) return !1;
        l.forEach((m, i) => s.addHazard(null, { shape: `circle`, friendly: !0, meteoro: !0, estrela: !0, segueAlvo: m, x: m.x, y: m.y, r: 46 + m.radius, t: 0.6 + i * 0.07, dmg: k * (2.4 + 3 * (1 - m.hp / m.maxHp)), color: 0xffe08a }));
      },
    },
  // --- druid
    { id: `vagens`, nome: `Vagens Vivas`, cd: 8, ico: [`habil`, 14], txt: `Dez sementes saem caçando. Cada uma que acerta suga a seiva do inimigo e cura 0,8% da sua vida.`, usa: (s, k) => s.roda2(10, 330, k * 1.5, `fada`, { homing: 7, cura: 0.008 }) },
    {
      id: `esporos`, nome: `Jardim de Esporos`, cd: 13, ico: [`habil`, 15], txt: `Planta quatro canteiros de esporos. Quem morre dentro deles vira adubo: um canteiro novo brota no lugar.`,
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
    { id: `casca`, nome: `Casca Ancestral`, cd: 22, ico: [`classe`, 7], txt: `Por 5 s a sua pele vira árvore antiga: cada golpe que levaria cura você, e raízes brotam sob quem encosta.`, usa: (s) => void (s.hc.casca = { t: 4.6 + 0.4 * s.nivelHab(`casca`), tique: 0 }) },
  // --- hunter
    {
      id: `armadilhas`, nome: `Dentes de Ferro`, cd: 9, ico: [`habil`, 13], txt: `Arma quatro armadilhas ao seu redor. Quem pisa fica preso por 2,5 s e leva o estouro junto com os vizinhos.`,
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
      id: `sombra`, nome: `Salto das Sombras`, cd: 12, ico: [`habil`, 17], txt: `Aparece nas costas de até sete inimigos, um atrás do outro, sempre com golpe crítico, e volta para onde estava.`,
      usa(s) {
        let p = s.player,
          l = s.near(p.x, p.y, 460).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 7);
        if (!l.length) return !1;
        s.hc.sombra = { t: 0, i: 0, l: Array.from({ length: Math.max(4, l.length) }, (_, i) => l[i % l.length]), x: p.x, y: p.y };
        p.invuln = Math.max(p.invuln, 1.3);
      },
    },
    {
      id: `presa`, nome: `Presa Marcada`, cd: 16, ico: [`habil`, 18], txt: `Marca o inimigo mais forte por 9 s. Metade do que ele sofre atinge quem está perto; se cair, a marca pula para o próximo.`,
      usa(s) {
        let m = s.maisForte(640);
        if (!m) return !1;
        s.hc.presa = { t: 9, m };
      },
    },
  // --- das classes novas
  { id: `lancas`, nome: `Lanças de Luz`, cd: 8, ico: [`arvore`, 35], txt: `Cinco lanças de luz se abrem em leque e atravessam a fila inteira.`, usa(s, k) {
      let p = s.player,
        a = s.mira(520) ?? Math.atan2(p.facingY, p.facingX);
      for (let i = -2; i <= 2; i++) s.tiroAliado(p, a + i * 0.15, 540, k * 2.1, 17, 0.95, `lancaluz`, { fura: new Set() });
    } },
  { id: `bencao`, nome: `Bênção`, cd: 14, ico: [`arvore`, 36], txt: `Cura 14% da vida, dá um selo que anula o próximo golpe e atordoa quem estiver em volta.`, usa(s, k) {
      let p = s.player;
      s.healPlayer(s.maxHp * 0.14 * (1 + 0.06 * (s.nivelHab(`bencao`) - 1)));
      s.escudos = Math.max(s.escudos, 1);
      s.addEffect({ kind: `quake`, shape: `circle`, x: p.x, y: p.y, r0: 0, radius: 180, life: 0.45, color: 0xffe9a8 });
      for (let m of s.near(p.x, p.y, 180 * s.mods.area)) (s.stun(m, 0.9), s.acerta(m, k * 1.8));
    } },
  { id: `estandarte`, nome: `Estandarte de Guerra`, cd: 20, ico: [`arvore`, 42], txt: `Finca o estandarte por 10 s. Perto dele você bate 30% mais forte e 25% mais rápido, e a terra queima quem entra.`, usa(s, k) {
      let p = s.player;
      s.zonas = s.zonas.filter((z) => z.tipo !== `bandeira`);
      s.addZona({ tipo: `bandeira`, amigo: !0, x: p.x, y: p.y, r: 200 * s.mods.area, t: 10, dano: k * 0.3 });
      s.addEffect({ kind: `quake`, shape: `circle`, x: p.x, y: p.y, r0: 0, radius: 200, life: 0.45, color: 0xff7a5a });
      for (let m of s.near(p.x, p.y, 200 * s.mods.area)) (s.stun(m, 0.8), s.acerta(m, k * 1.6));
    } },
  { id: `sentenca`, nome: `Sentença`, cd: 11, ico: [`arvore`, 43], txt: `Um golpe só no inimigo mais forte, mais pesado quanto mais ferido ele estiver. Se ele cair, mais da metade da recarga volta.`, usa(s, k) {
      let p = s.player,
        m = s.maisForte(460);
      if (!m) return !1;
      let dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy) || 1;
      s.addEffect({ kind: `corrente`, x: p.x, y: p.y, angle: Math.atan2(dy, dx), radius: d, life: 0.25, color: 0xff4a4a });
      s.addEffect({ kind: `sweep`, x: m.x, y: m.y, angle: s.elapsed * 9, halfArc: 0, radius: 70, life: 0.35, color: 0xff4a4a });
      p.invuln = Math.max(p.invuln, 0.4);
      let golpe = k * (5 + 6 * (1 - m.hp / m.maxHp));
      for (let o of s.near(m.x, m.y, 70)) o !== m && s.acerta(o, golpe * 0.4);
      s.acerta(m, golpe);
      s.push({ type: `shake`, power: 0.006 });
      return m.active ? 1 : 0.4;
    } },
  { id: `ossos`, nome: `Lança de Ossos`, cd: 7, ico: [`arvore`, 37], txt: `Ossos rasgam o chão em linha reta. Com três almas por perto, saem três lanças. As almas continuam lá.`, usa(s, k) {
      let p = s.player,
        a = s.mira(480) ?? Math.atan2(p.facingY, p.facingX),
        perto = s.corpses.filter((c) => Math.hypot(c.x - p.x, c.y - p.y) < 420).length;
      for (let l of perto >= 3 ? [-0.34, 0, 0.34] : [0])
        for (let i = 1; i <= 8; i++) s.addHazard(null, { shape: `circle`, friendly: !0, osso: !0, x: p.x + Math.cos(a + l) * i * 54, y: p.y + Math.sin(a + l) * i * 54, r: 42, t: 0.05 * i, dmg: k * 1.5, color: 0xe8e2d0 });
    } },
  { id: `legiao`, nome: `Erguer a Legião`, cd: 15, ico: [`arvore`, 38], txt: `As seis almas mais próximas se levantam como fantasmas. Por 6 s, todos eles correm e atacam no dobro do ritmo. Sem almas, três espectros vêm por 10 s.`, usa(s) {
      let p = s.player,
        d = (c) => Math.hypot(c.x - p.x, c.y - p.y),
        l = [...s.corpses].sort((a, b) => d(a) - d(b)).slice(0, Math.min(5 + s.nivelHab(`legiao`), 200 - s.allies.length));
      s.corpses = s.corpses.filter((c) => !l.includes(c));
      for (let c of l) s.allies.push({ x: c.x, y: c.y, arch: c.arch, cd: 0 });
      if (!l.length) for (let i = 0; i < 3; i++) s.allies.push({ x: p.x + Math.cos(i * 2.1) * 40, y: p.y + Math.sin(i * 2.1) * 40, arch: `skeleton`, cd: 0, fim: s.elapsed + 10 });
      s.hc.legiao = { t: 6 };
      s.addEffect({ kind: `burst`, x: p.x, y: p.y, radius: 150, life: 0.5, color: 0x5fe8dc });
    } },
  { id: `praga`, nome: `Praga`, cd: 15, ico: [`arvore`, 44], txt: `Oito inimigos adoecem por 8 s. Quando um deles cai, a doença salta para os dois mais próximos.`, usa(s, k) {
      let p = s.player,
        l = s.near(p.x, p.y, 480).sort((a, b) => b.hp - a.hp).slice(0, 8);
      if (!l.length) return !1;
      s.hc.praga = { t: 8, tique: 0, d: k * 0.42, l: new Set(l) };
      s.addEffect({ kind: `burst`, x: p.x, y: p.y, radius: 120, life: 0.45, color: 0x8fdc4a });
    } },
  { id: `murofogo`, nome: `Círculo de Fogo`, cd: 10, ico: [`arvore`, 39], txt: `Um anel de chamas nasce em volta de você e se abre pela arena, queimando por onde passa.`, usa(s, k) {
      let p = s.player;
      for (let i = 0; i < 10; i++) {
        let a = (i / 10) * Math.PI * 2;
        s.addZona({ tipo: `fogo`, amigo: !0, x: p.x + Math.cos(a) * 62, y: p.y + Math.sin(a) * 62, vx: Math.cos(a) * 62, vy: Math.sin(a) * 62, r: 50 * s.mods.area, t: 3.2, dano: k * 0.75 });
      }
      for (let m of s.near(p.x, p.y, 110)) s.acerta(m, k * 1.4);
    } },
  { id: `nevasca`, nome: `Nevasca`, cd: 13, ico: [`arvore`, 40], txt: `Por 5 s estacas de gelo caem sobre quem estiver perto. Todos em volta ficam lentos.`, usa: (s) => void (s.hc.nevasca = { t: 5, tique: 0 }) },
  { id: `tempestade`, nome: `Tempestade Viva`, cd: 14, ico: [`arvore`, 41], txt: `Por 5 s raios saem de você e saltam de inimigo em inimigo.`, usa: (s) => void (s.hc.tempestade = { t: 5, tique: 0 }) },
  { id: `selva`, nome: `Fúria da Selva`, cd: 14, ico: [`arvore`, 45], txt: `Por 5 s espinheiros correm pelo chão até os inimigos, ferem e prendem.`, usa: (s) => void (s.hc.selva = { t: 5, tique: 0 }) },
  { id: `colapso`, nome: `Colapso`, cd: 18, ico: [`arvore`, 46], txt: `Uma estrela morta nasce no meio do maior grupo, puxa todos e explode.`, usa(s, k) {
      let q = s.grupo(480, 190);
      s.addZona({ tipo: `fenda`, amigo: !0, x: q.x, y: q.y, r: 145 * s.mods.area, t: 2.4, dano: k * 0.6, fimDano: k * 6.5 });
    } },
  // --- linhagem do arco
  { id: `rajada`, nome: `Rajada`, cd: 6, ico: [`linhagem`, 0], txt: `Sete flechas de uma vez, abertas em leque, atravessam quem estiver no caminho.`, usa(s, k) {
      let p = s.player,
        a = s.mira(560) ?? Math.atan2(p.facingY, p.facingX);
      for (let i = -3; i <= 3; i++) s.tiroAliado(p, a + i * 0.12, 560, k * 1.45, 12, 0.85, `flecha`, { fura: new Set() });
    } },
  { id: `recuo`, nome: `Salto de Recuo`, cd: 8, ico: [`linhagem`, 1], txt: `Salta para longe do inimigo mais próximo sem se ferir e dispara cinco flechas que deixam lento.`, usa(s, k) {
      let p = s.player,
        a = s.mira(420) ?? Math.atan2(p.facingY, p.facingX);
      for (let i = -2; i <= 2; i++) s.tiroAliado(p, a + i * 0.16, 540, k * 1.5, 13, 0.8, `flecha`, { fura: new Set(), lento: 2 });
      s.hc.recuo = { t: 0.24, ux: -Math.cos(a), uy: -Math.sin(a) };
      p.invuln = Math.max(p.invuln, 0.7);
      s.addEffect({ kind: `burst`, x: p.x, y: p.y, radius: 44, life: 0.3, color: 0xd8f0b0 });
    } },
  { id: `perfurante`, nome: `Flecha Perfurante`, cd: 7, ico: [`linhagem`, 2], txt: `Três flechas pesadas voam lado a lado, furam a fila inteira e prendem por um instante.`, usa(s, k) {
      let p = s.player,
        a = s.mira(620) ?? Math.atan2(p.facingY, p.facingX);
      for (let i = -1; i < 2; i++) s.tiroAliado({ x: p.x - Math.sin(a) * i * 20, y: p.y + Math.cos(a) * i * 20 }, a, 760, k * 2.5, 19, 1.1, `flecha`, { fura: new Set(), prende: 0.7 });
      s.addEffect({ kind: `lanca`, x: p.x, y: p.y, angle: a, radius: 240, life: 0.25, color: 0xffe0a0 });
      s.push({ type: `shake`, power: 0.004 });
    } },
  { id: `chuvaflechas`, nome: `Chuva de Flechas`, cd: 13, ico: [`linhagem`, 3], txt: `Por 4 s o céu despeja flechas sobre o maior grupo de inimigos.`, usa(s) {
      let q = s.grupo(520, 170);
      s.hc.chuva = { t: 4, tique: 0, x: q.x, y: q.y };
    } },
  { id: `cacadoras`, nome: `Flechas Caçadoras`, cd: 15, ico: [`linhagem`, 4], txt: `Por 7 s cada ataque solta mais duas flechas, que fazem a curva atrás do alvo.`, usa: (s) => void (s.hc.cacadoras = { t: 7 }) },
  { id: `aguia`, nome: `Olho de Águia`, cd: 18, ico: [`linhagem`, 5], txt: `Por 6 s todo ataque é crítico, atravessa os inimigos e leva duas flechas a mais.`, usa: (s) => ((s.hc.aguia = { t: 5.5 + 0.5 * s.nivelHab(`aguia`) }), void s.addEffect({ kind: `burst`, x: s.player.x, y: s.player.y, radius: 90, life: 0.4, color: 0xffd35a })) },
  { id: `solar`, nome: `Flecha do Sol`, cd: 16, ico: [`linhagem`, 6], txt: `Uma flecha de fogo cruza a arena inteira, queima todos na linha e deixa o caminho em chamas.`, usa(s, k) {
      let p = s.player,
        a = s.mira(700) ?? Math.atan2(p.facingY, p.facingX),
        ux = Math.cos(a), uy = Math.sin(a);
      s.addHazard(null, { shape: `line`, friendly: !0, x: p.x, y: p.y, ang: a, len: 820, w: 44 * s.mods.area, t: 0.35, dmg: k * 7.5, color: 0xffa03a });
      for (let i = 1; i < 8; i++) s.addZona({ tipo: `fogo`, amigo: !0, x: p.x + ux * i * 100, y: p.y + uy * i * 100, r: 58 * s.mods.area, t: 3.2, dano: k * 0.6 });
      s.push({ type: `shake`, power: 0.008 });
    } },
  // --- linhagem do florete
  { id: `estocada`, nome: `Estocada`, cd: 5, ico: [`linhagem`, 14], txt: `Atravessa os inimigos em linha reta, sem se ferir. Se alguém cair, metade da recarga volta.`, usa(s, k) {
      let p = s.player,
        [ux, uy] = s.rumo(),
        a = s.mira(260) ?? Math.atan2(uy, ux),
        L = 230,
        caiu = !1;
      ((ux = Math.cos(a)), (uy = Math.sin(a)));
      s.addEffect({ kind: `lanca`, x: p.x, y: p.y, angle: a, radius: L + 40, life: 0.28, color: 0xdfe8ff });
      for (let m of s.near(p.x + ux * L * 0.5, p.y + uy * L * 0.5, L * 0.5 + 60)) {
        let dx = m.x - p.x, dy = m.y - p.y, l = dx * ux + dy * uy;
        if (l < -m.radius || l > L + 50 + m.radius || Math.abs(dy * ux - dx * uy) > 40 * s.mods.area + m.radius) continue;
        (s.stun(m, 0.6), s.acerta(m, k * 3.2), (caiu ||= !m.active));
      }
      ((p.x += ux * L), (p.y += uy * L), s.fit(p), (p.facingX = ux), (p.facingY = uy));
      p.invuln = Math.max(p.invuln, 0.5);
      return caiu ? 0.5 : 1;
    } },
  { id: `aparar`, nome: `Aparar`, cd: 9, ico: [`linhagem`, 15], txt: `Por 1,8 s nenhum golpe entra: cada um é aparado, e a resposta sai na hora contra o inimigo mais próximo.`, usa: (s) => void (s.hc.aparar = { t: 1.8 }) },
  { id: `danca`, nome: `Dança das Lâminas`, cd: 12, ico: [`linhagem`, 16], txt: `Por 3 s você corta sem parar todos em volta, enquanto anda, e recebe 32% menos dano.`, usa: (s) => ((s.buffs.guard = Math.max(s.buffs.guard, 3)), void (s.hc.danca = { t: 3, tique: 0 })) },
  { id: `capa`, nome: `Giro da Capa`, cd: 10, ico: [`linhagem`, 18], txt: `A capa gira: apaga os tiros por perto, joga os inimigos para trás e os deixa atordoados por 1,3 s.`, usa(s, k) {
      let p = s.player,
        r = 180 * s.mods.area;
      for (let q of s.projectiles) q.active && q.hostile && Math.hypot(q.x - p.x, q.y - p.y) < r + 50 && (q.active = !1);
      for (let m of s.near(p.x, p.y, r)) {
        let d = Math.hypot(m.x - p.x, m.y - p.y) || 1;
        m.isBoss || m.fixo || ((m.kbX += ((m.x - p.x) / d) * 420), (m.kbY += ((m.y - p.y) / d) * 420));
        (s.stun(m, 1.3), s.acerta(m, k * 2.4));
      }
      s.addEffect({ kind: `quake`, shape: `circle`, x: p.x, y: p.y, r0: 0, radius: r, life: 0.4, color: 0xc83a4a });
    } },
  { id: `desafio`, nome: `Desafio`, cd: 16, ico: [`linhagem`, 17], txt: `Chama o inimigo mais forte para o duelo por 9 s: ele sofre 35% mais dano. Se cair, você recupera 12% da vida e o duelo passa ao próximo.`, usa(s) {
      let m = s.maisForte(640);
      if (!m) return !1;
      s.hc.duelo = { t: 9, m };
      s.addEffect({ kind: `burst`, x: m.x, y: m.y, radius: 60, life: 0.4, color: 0xffd35a });
    } },
  { id: `milcortes`, nome: `Mil Cortes`, cd: 17, ico: [`linhagem`, 19], txt: `Até 18 inimigos param no lugar. Um instante depois, todos os cortes chegam de uma vez.`, usa(s) {
      let p = s.player,
        l = s.near(p.x, p.y, 460).sort((a, b) => b.hp - a.hp).slice(0, 18);
      if (!l.length) return !1;
      for (let m of l) s.stun(m, 1.1);
      s.hc.cortes = { t: 0.6, l };
      p.invuln = Math.max(p.invuln, 0.9);
    } },
  { id: `irmas`, nome: `Lâminas Irmãs`, cd: 18, ico: [`linhagem`, 20], txt: `Quatro espadas giram à sua volta por 9 s, cortam quem encosta e derrubam os tiros que alcançam.`, usa: (s) => void (s.hc.irmas = { t: 9, tique: 0, a: 0 }) },
];

// Um passo das habilidades que duram. `e` = segundos do passo.
export function tickHabs(s, e) {
  let h = s.hc,
    p = s.player,
    kd = s.hitPower,
    forca = (id) => kd * s.potHab(id);
  if (h.muralha && (h.muralha.t -= e) <= 0) {
    let n = Math.min(12, h.muralha.n),
      r = (170 + 6 * n) * s.mods.area;
    h.muralha = null;
    s.addEffect({ kind: `quake`, shape: `circle`, x: p.x, y: p.y, r0: 0, radius: r, life: 0.45, color: 0xf2c46d });
    s.push({ type: `shake`, power: 0.008 });
    for (let m of s.near(p.x, p.y, r)) (s.stun(m, 1), s.acerta(m, forca(`muralha`) * (2 + 0.6 * n)));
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
      for (let m of s.near(p.x, p.y, 190 * s.mods.area)) (s.stun(m, 1.4), s.acerta(m, forca(`tita`) * 3.6));
      for (let i = 0; i < 6; i++) s.addHazard(null, { shape: `line`, friendly: !0, x: p.x, y: p.y, ang: (i / 6) * Math.PI * 2, len: 330, w: 24, t: 0.3, dmg: forca(`tita`) * 1.8, color: 0xff9a3d });
    }
  }
  if (h.ceifa) {
    h.ceifa.t -= e;
    if ((h.ceifa.tique -= e) <= 0) {
      h.ceifa.tique = 0.15;
      for (let m of s.near(p.x, p.y, 280 * s.mods.area)) {
        if (m.isBoss || m.totem || m.fixo || m.hp > m.maxHp * 0.3) continue;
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
    s.addHazard(null, { shape: `circle`, friendly: !0, meteoro: !0, fogo: !0, x: m?.x ?? p.x + Math.cos(a) * d, y: m?.y ?? p.y + Math.sin(a) * d, r: 84 * s.mods.area, t: 0.6, dmg: forca(`cometas`) * 2.1, color: 0xff7a2a });
    --c.n <= 0 && (h.cometas = null);
  }
  let r = h.rastro;
  if (r) {
    ((r.t -= e), (s.galope = 1));
    r.d += Math.hypot(p.vx || 0, p.vy || 0) * e;
    if (r.d > 46) ((r.d = 0), s.addZona({ tipo: `fogo`, amigo: !0, x: p.x, y: p.y, r: 48 * s.mods.area, t: 3, dano: forca(`rastro`) * 0.55 }));
    r.t <= 0 && (h.rastro = null);
  }
  let q = h.casca;
  if (q) {
    q.t -= e;
    if ((q.tique -= e) <= 0) {
      q.tique = 0.8;
      for (let m of s.near(p.x, p.y, 150 * s.mods.area)) (s.stun(m, 0.7), s.addHazard(null, { shape: `circle`, friendly: !0, raiz: !0, x: m.x, y: m.y, r: 20 + m.radius, t: 0.1, dmg: forca(`casca`) * 1.1, color: 0x8fce5a }));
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
      s.damageEnemy(m, forca(`sombra`) * 1.5 * s.mods.critMult, p.x, p.y, { crit: !0 });
    }
  }
  if (h.legiao && (h.legiao.t -= e) <= 0) h.legiao = null;
  let n = h.nevasca;
  if (n) {
    n.t -= e;
    if ((n.tique -= e) <= 0) {
      n.tique = 0.28;
      let l = s.near(p.x, p.y, 380 * s.mods.area),
        a = s.rng.next() * 6.28,
        d = 60 + s.rng.next() * 240,
        m = l.length ? l[Math.floor(s.rng.next() * l.length)] : { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d };
      for (let o of l) o.chill = Math.max(o.chill, 0.8);
      s.addEffect({ kind: `poder`, fr: `frio`, x: m.x, y: m.y, radius: 78, life: 0.45, color: 0xffffff });
      for (let o of s.near(m.x, m.y, 78)) s.acerta(o, forca(`nevasca`) * 1.25);
    }
    n.t <= 0 && (h.nevasca = null);
  }
  let v = h.tempestade;
  if (v) {
    v.t -= e;
    if ((v.tique -= e) <= 0) ((v.tique = 0.42), s.cadeiaDeRaios(5, forca(`tempestade`) * 1.35, 0xa7d8ff));
    v.t <= 0 && (h.tempestade = null);
  }
  let g = h.selva;
  if (g) {
    g.t -= e;
    if ((g.tique -= e) <= 0) {
      g.tique = 0.5;
      let l = s.near(p.x, p.y, 440);
      for (let i = 0; i < 2 && l.length; i++) {
        let m = l.splice(Math.floor(s.rng.next() * l.length), 1)[0],
          d = Math.hypot(m.x - p.x, m.y - p.y) || 1,
          q = Math.max(1, Math.min(8, Math.ceil((d - 30) / 56)));
        for (let j = 1; j <= q; j++) s.addHazard(null, { shape: `circle`, friendly: !0, raiz: !0, prende: 0.6, x: p.x + ((m.x - p.x) * j) / q, y: p.y + ((m.y - p.y) * j) / q, r: 38, t: 0.05 * j, dmg: forca(`selva`) * 1.7, color: 0x8fce5a });
      }
    }
    g.t <= 0 && (h.selva = null);
  }
  let b = h.praga;
  if (b) {
    b.t -= e;
    if ((b.tique -= e) <= 0) {
      b.tique = 0.5;
      for (let m of [...b.l]) m.active ? (s.damageEnemy(m, b.d, m.x, m.y), s.addEffect({ kind: `burst`, x: m.x, y: m.y, radius: 20, life: 0.25, color: 0x8fdc4a })) : b.l.delete(m);
    }
    (b.t <= 0 || !b.l.size) && (h.praga = null);
  }
  let z = h.presa;
  if (z) {
    z.t -= e;
    if (!z.m.active) ((z.m = s.maisForte(640)), z.m && s.addEffect({ kind: `burst`, x: z.m.x, y: z.m.y, radius: 50, life: 0.35, color: 0xff4a4a }));
    (z.t <= 0 || !z.m) && (h.presa = null);
  }
  tickLinhagens(s, e, h, p, forca);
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
// O que dura nas linhagens do arco e do florete.
const IRMAS_R = 88;
export const pontaIrma = (s, i) => ({ x: s.player.x + Math.cos(s.hc.irmas.a + i * 1.5708) * IRMAS_R * s.mods.area, y: s.player.y + Math.sin(s.hc.irmas.a + i * 1.5708) * IRMAS_R * s.mods.area });
function tickLinhagens(s, e, h, p, forca) {
  for (let k of [`cacadoras`, `aguia`, `aparar`]) h[k] && (h[k].t -= e) <= 0 && (h[k] = null);
  let r = h.recuo;
  if (r) {
    ((p.x += r.ux * 900 * e), (p.y += r.uy * 900 * e), s.fit(p));
    (r.t -= e) <= 0 && (h.recuo = null);
  }
  let c = h.chuva;
  if (c) {
    c.t -= e;
    if ((c.tique -= e) <= 0) {
      c.tique = 0.09;
      let R = 190 * s.mods.area,
        l = s.near(c.x, c.y, R),
        m = l.length && s.rng.next() < 0.6 ? l[Math.floor(s.rng.next() * l.length)] : null,
        a = s.rng.next() * 6.28,
        d = R * Math.sqrt(s.rng.next());
      s.addHazard(null, { shape: `circle`, friendly: !0, flecha: !0, x: m?.x ?? c.x + Math.cos(a) * d, y: m?.y ?? c.y + Math.sin(a) * d, r: 42, t: 0.28, dmg: forca(`chuvaflechas`) * 1.05, color: 0xd8f0b0 });
    }
    c.t <= 0 && (h.chuva = null);
  }
  let d = h.danca;
  if (d) {
    d.t -= e;
    if ((d.tique -= e) <= 0) {
      d.tique = 0.12;
      let l = s.near(p.x, p.y, 165 * s.mods.area);
      for (let i = 0; i < 3 && l.length; i++) {
        let m = l.splice(Math.floor(s.rng.next() * l.length), 1)[0];
        s.addEffect({ kind: `lanca`, x: p.x, y: p.y, angle: Math.atan2(m.y - p.y, m.x - p.x), radius: Math.hypot(m.x - p.x, m.y - p.y) + 20, life: 0.14, color: 0xffd0d0 });
        s.acerta(m, forca(`danca`) * 1.05);
      }
    }
    d.t <= 0 && (h.danca = null);
  }
  let q = h.cortes;
  if (q && (q.t -= e) <= 0) {
    h.cortes = null;
    s.push({ type: `shake`, power: 0.01 });
    for (let m of q.l) {
      if (!m.active) continue;
      s.addEffect({ kind: `burst`, x: m.x, y: m.y, radius: 34 + m.radius, life: 0.3, color: 0xffb0b0 });
      s.acerta(m, forca(`milcortes`) * 5.2);
    }
  }
  let i = h.irmas;
  if (i) {
    ((i.t -= e), (i.a += 4.4 * e));
    if ((i.tique -= e) <= 0) {
      i.tique = 0.16;
      for (let j = 0; j < 4; j++) {
        let o = pontaIrma(s, j);
        for (let m of s.near(o.x, o.y, 32)) s.acerta(m, forca(`irmas`) * 0.8);
        for (let t of s.projectiles) t.active && t.hostile && Math.hypot(t.x - o.x, t.y - o.y) < 34 && (t.active = !1);
      }
    }
    i.t <= 0 && (h.irmas = null);
  }
  let u = h.duelo;
  if (u) {
    u.t -= e;
    if (!u.m.active) {
      s.healPlayer(s.maxHp * 0.12);
      u.m = s.maisForte(640);
      u.m && s.addEffect({ kind: `burst`, x: u.m.x, y: u.m.y, radius: 60, life: 0.4, color: 0xffd35a });
    }
    (u.t <= 0 || !u.m) && (h.duelo = null);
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
  if (s.hc.aparar) {
    p.invuln = 0.2;
    let m = s.nearestEnemy(p.x, p.y, 340);
    s.addEffect({ kind: `damage`, x: p.x, y: p.y - 24, life: 0.5, color: 0xdfe8ff, text: `Aparou` });
    if (m) (s.addEffect({ kind: `lanca`, x: p.x, y: p.y, angle: Math.atan2(m.y - p.y, m.x - p.x), radius: Math.hypot(m.x - p.x, m.y - p.y) + 24, life: 0.22, color: 0xdfe8ff }), s.stun(m, 0.8), s.acerta(m, s.hitPower * s.potHab(`aparar`) * 3.4));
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
  let b = s.hc.praga;
  if (b?.l.delete(m) && b.l.size < 24) for (let o of s.near(m.x, m.y, 260).filter((o) => !b.l.has(o)).sort((x, y) => Math.hypot(x.x - m.x, x.y - m.y) - Math.hypot(y.x - m.x, y.y - m.y)).slice(0, 2)) b.l.add(o);
  let z = s.zonas.find((q) => q.esporo && q.t > 0 && Math.hypot(q.x - m.x, q.y - m.y) <= q.r + m.radius);
  z && s.zonas.reduce((n, q) => n + (q.esporo ? 1 : 0), 0) < 12 && s.addZona({ tipo: `veneno`, esporo: 1, amigo: !0, x: m.x, y: m.y, r: z.r * 0.9, t: 4, dano: z.dano });
}
