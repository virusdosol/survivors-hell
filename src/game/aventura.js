// Base das aventuras (Vale das Runas e Castelo Carmesim): o que os dois mapas têm em comum.
// A luta, os poderes, as almas e o desenho vêm de `dm` e `dh` (game.js); aqui entram exploração, objetos, progresso e HUD.
// `cria(G)` recebe do game.js as peças de que precisa e devolve as classes que vale.js e castelo.js estendem.

// Quadros de assets/aventura/pecas.png — gerado por tools/recortar_aventuras.py
const AV_FR = { jarra: 0, anfora: 1, barril: 2, caixote: 3, bau: 4, pedraviva: 5, pedrarruna: 6, letreiro: 7, arbusto: 8, moita: 9, lapide: 10, bloco: 11, rochedo: 12, pedra: 13, porta: 14, coluna: 15, caixao: 16, alavanca0: 17, alavanca1: 18, placa0: 19, placa1: 20, chave: 21, chavechefe: 22, runa0: 23, runa1: 24, runa2: 25, lanterna: 26, fragmento: 27, marco0: 28, marco1: 29, altar0: 30, altar1: 31, porta1: 32, porta2: 33, porta3: 34, toco: 35, espinho: 36, arbusto1: 37, arbusto2: 38, moita1: 39, moita2: 40, reliquia0: 41, reliquia1: 42, reliquia2: 43, cubo: 44 };

// Força do herói que chega: o mapa acompanha parte dela, para a aventura servir do nível 1 ao fim do jogo.
const EXPO = 0.72;
// XP do nível `n` da aventura.
const xpAventura = (n) => Math.round(45 + 26 * n ** 1.45);

export function criaAventura(G) {
  const { dm, dh, RunHud, Phaser, Z, ia, icoEl, ligaDica, GLYPH, PODERES, PODER_IDX, PODER_MAX, tm, ea, ch, ip, op, TYPE_OF, TOQUE, poeTxt, poeEst, poeCls, mixHex, uh, ta, CHAO, folhaEl, BONUS_IMG } = G;
  const num = (v) => Math.round(v).toLocaleString(`pt-BR`);

  // ===== Simulação =====
  class AvSim extends dm {
    constructor(cfg, def) {
      super({ ...cfg, boss: undefined, salvo: undefined });
      ((this.def = def), (this.aventura = def.id));
      this.itens = []; // corações, moedas e bombas soltos no chão
      this.coisas = []; // objetos da sala
      this.fala = null; // conversa ou achado na tela: a luta para até fechar
      this.para = 0; // pausa curta das trocas de sala
      this.quer = 0;
      this.tempoSala = 0;
      let s = (this.s = { v: 1, ciclo: 1, nivel: 1, xp: 0, passivas: [], poderes: {}, trocas: 2, frascosMax: 3, frascos: 3, frag: 0, bombas: 0, bombasMax: 10, flags: {}, chaves: {}, visto: {}, pega: [], ferramenta: null, tempo: 0, mortes: 0, abates: 0, ...def.inicio(), ...(cfg.progresso ?? {}) });
      ((this.runLevel = s.nivel), (this.runXp = s.xp), (this.poderes = { ...s.poderes }), (this.temporaryUpgrades = [...s.passivas]), (this.trocas = s.trocas));
      for (let id of this.temporaryUpgrades) for (let [k, v] of Object.entries(tm.find((x) => x.id === id)?.add ?? {})) this.ups[k] += v;
      this.recalc();
      this.player.hp = this.maxHp;
      this.wave = 1;
    }
    beginWave() {}
    updateWave() {}
    xpNivel(n) {
      return xpAventura(n);
    }
    // Só poderes já achados nos baús e nos chefes entram nas escolhas de nível.
    ofereceNovo() {
      return !1;
    }
    recalc() {
      super.recalc();
      this.s && (this.mods.maxHpBonus += Math.round(this.baseMaxHp * 0.06 * this.s.frag));
    }
    // Quanto a sala fica mais forte: área do mapa, ciclo e parte da força do herói.
    get escala() {
      let b = this.base,
        dano = Math.max(1, b.damageMult * b.attackSpeedMult),
        vida = Math.max(1, this.baseMaxHp / 130) / Math.max(0.4, b.incomingDamageMult),
        c = 1 + 0.8 * (this.s.ciclo - 1),
        a = this.area ?? 1;
      return { hp: (1 + 0.55 * (a - 1)) * dano ** EXPO * c, dano: (1 + 0.22 * (a - 1)) * vida ** EXPO * c ** 0.6, a };
    }
    poe(tipo, x, y, extra = {}) {
      let e = this.escala,
        m = this.placeEnemy(tipo, x, y, { hpMultiplier: 1.7 * e.hp * (extra.hp ?? 1), damageMultiplier: 1.15 * e.dano * (extra.dano ?? 1), speedMultiplier: extra.vel ?? 1 });
      if (!m) return null;
      ((m.cooldown = 0.9 + this.rng.next() * 0.6), (m.tinta = extra.tinta ?? null), (m.guarda = null));
      extra.skin && (m.skin = extra.skin);
      return m;
    }
    // Chefe da aventura: mesmo cérebro dos chefes dos portões, com outro corpo.
    poeChefe(d, x, y) {
      let e = this.escala,
        b = this.placeEnemy(`brute`, x, y, { hpMultiplier: (d.hp * e.hp) / ip.brute.hp, damageMultiplier: (d.dano * e.dano) / ip.brute.damage, speedMultiplier: d.vel ?? 1.5 });
      this.setupBoss(b, d.n, d.nome, d.skin);
      ((b.tinta = d.tinta ?? null), (b.minionSkin = d.servo ?? `skeleton`), (b.idChefe = d.id), (b.nomeGolpe = null));
      d.skin.startsWith(`chefe`) && (b.radius = 42);
      this.push({ type: `boss-spawn`, wave: this.wave, name: d.nome });
      return b;
    }
    spawnMinion(boss) {
      if (this.enemies.reduce((n, m) => n + (m.active && m.horde ? 1 : 0), 0) >= 3) return;
      let g = this.rng.next() * 6.28,
        q = this.fit({ x: boss.x + Math.cos(g) * 95, y: boss.y + Math.sin(g) * 95 }),
        m = this.poe(boss.minionTipo ?? `skeleton`, q.x, q.y, { hp: 0.7, dano: 0.7 });
      m && (m.horde = !0);
    }
    // ===== Ritmo =====
    step(e, t) {
      if (this.fala) {
        t.avanca && this.fechaFala();
        return this.drain();
      }
      if (this.para > 0 && !this.paused && !this.ended) {
        this.para -= e;
        return this.drain();
      }
      ((this.entrada = t), t.ataca ? (this.quer = 0.18) : (this.quer = Math.max(0, this.quer - e)));
      let vivo = !(this.ended || this.paused || this.levelChoice !== null);
      if (vivo) {
        ((this.s.tempo += e), (this.tempoSala += e));
        t.frasco && this.bebe();
        t.troca && this.trocaFerramenta();
        t.ferramenta && this.usaFerramenta();
      }
      let ev = super.step(e, t);
      if (vivo && !this.ended) {
        (this.tickItens(e), this.tickSala(e));
        // cura, falas e níveis que nasceram agora saem no mesmo quadro
        ev = [...ev, ...this.drain()];
      }
      return ev;
    }
    tickSala() {}
    trocaFerramenta() {}
    usaFerramenta() {}
    // ===== Ataque na mão: segue o olhar, com uma ajuda leve para acertar quem está quase na frente =====
    updateAttack(e) {
      let p = this.player;
      this.quer > 0 && p.attackCooldown - e <= 0 ? super.updateAttack(e) : (p.attackCooldown = Math.max(0, p.attackCooldown - e));
    }
    mira(r) {
      let p = this.player,
        t = this.entrada ?? {},
        mouse = t.miraX !== undefined && t.ataca,
        g = mouse ? Math.atan2(t.miraY - p.y, t.miraX - p.x) : Math.atan2(p.facingY, p.facingX),
        folga = mouse ? 0.35 : TOQUE ? 1.5 : 0.85,
        alvo = null,
        melhor = 1e9;
      for (let m of this.enemies) {
        if (!m.active) continue;
        let d = Math.hypot(m.x - p.x, m.y - p.y) - m.radius,
          a = Math.atan2(m.y - p.y, m.x - p.x),
          dif = Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g)));
        if (d > r || (dif > folga && d > 14)) continue;
        d + dif * 90 < melhor && ((melhor = d + dif * 90), (alvo = a));
      }
      return alvo ?? g;
    }
    // ===== Vida e queda =====
    bebe() {
      let s = this.s;
      if (s.frascos <= 0 || this.player.hp >= this.maxHp) return;
      s.frascos--;
      this.healPlayer(this.maxHp * 0.45);
      this.addEffect({ kind: `burst`, x: this.player.x, y: this.player.y, radius: 46, life: 0.4, color: 0xff6a7a });
    }
    descansa() {
      ((this.s.frascos = this.s.frascosMax), this.healPlayer(this.maxHp));
    }
    revive() {
      ((this.ended = !1), (this.endReason = null), (this.rebirthUsed = !1));
      this.donT = {};
      this.s.mortes++;
      this.limpaCampo();
      Object.assign(this.player, { hp: this.maxHp, invuln: 2, dashTimer: 0, kbX: 0, kbY: 0 });
      this.s.frascos = Math.max(this.s.frascos, this.s.frascosMax);
      this.push({ type: `health`, current: this.player.hp, max: this.maxHp });
      this.voltaAoPonto();
    }
    limpaCampo() {
      for (let m of this.enemies) m.active = !1;
      for (let q of this.projectiles) q.active = !1;
      ((this.aliveEnemies = 0), (this.hazards = []), (this.zonas = []), (this.feixes = []), (this.lascas = []), (this.itens = []), (this.corpses = []), (this.whirls = []), (this.hordeActive = !1));
    }
    // ===== Prêmios =====
    premio(e) {
      if (e.isBoss || e.horde || e.semPremio) return;
      let t = ip[e.archetype],
        a = this.area ?? 1;
      this.s.abates++;
      this.reward(e.x, e.y, `xp`, Math.round(t.xp * (7 + 3 * a) * (e.forte ? 5 : 1)));
      let r = this.rng.next() / this.mods.luck;
      if (r < 0.16) this.solta(`vida`, e.x, e.y);
      else if (r < 0.5) this.solta(`moeda`, e.x, e.y, this.valorMoeda());
      else if (r < 0.58) this.solta(this.def.municao, e.x, e.y);
      e.forte && this.grantDrop(this.dropTier(1.5), e.x, e.y);
    }
    valorMoeda() {
      return Math.round((6 + 5 * (this.area ?? 1)) * (0.7 + this.rng.next() * 0.6));
    }
    // Raridade do que cai cresce com a área, como nas hordas.
    dropTier(sorte = 1) {
      let w = this.wave;
      this.wave = 6 + 7 * (this.area ?? 1);
      let t = super.dropTier(sorte);
      this.wave = w;
      return t;
    }
    solta(k, x, y, v = 1) {
      if (this.itens.length > 40) return;
      let g = this.rng.next() * 6.28;
      this.itens.push({ k, x, y, v, vx: Math.cos(g) * 70, vy: Math.sin(g) * 50, t: 14, ini: 0.35 });
    }
    tickItens(e) {
      let p = this.player;
      for (let i of this.itens) {
        ((i.t -= e), (i.ini -= e));
        ((i.vx *= Math.exp(-5 * e)), (i.vy *= Math.exp(-5 * e)), (i.x += i.vx * e), (i.y += i.vy * e));
        this.assenta(i, e);
        let d = Math.hypot(p.x - i.x, p.y - i.y);
        if (i.ini > 0) continue;
        if (d < 26) (this.pega(i), (i.t = 0));
        else if (d < 105) ((i.x += ((p.x - i.x) / d) * 330 * e), (i.y += ((p.y - i.y) / d) * 330 * e));
      }
      this.itens = this.itens.filter((i) => i.t > 0);
    }
    assenta() {}
    pega(i) {
      if (i.k === `vida`) this.healPlayer(this.maxHp * 0.09);
      else if (i.k === `moeda`) this.reward(i.x, i.y, `coin`, i.v);
      else if (i.k === `bomba`) this.s.bombas = Math.min(this.s.bombasMax, this.s.bombas + 1 + i.v);
      else if (i.k === `carga`) this.s.cargas = Math.min(this.s.cargasMax, this.s.cargas + 4 + i.v);
    }
    // ===== Conversas e achados =====
    diz(quem, txt, extra = {}) {
      this.fala = { quem, txt: Array.isArray(txt) ? [...txt] : [txt], i: 0, ...extra };
      this.push({ type: `av-fala` });
    }
    fechaFala() {
      let f = this.fala;
      if (++f.i < f.txt.length) return void this.push({ type: `av-fala` });
      this.fala = null;
      ((this.player.invuln = Math.max(this.player.invuln, 0.6)), (this.quer = 0));
      this.push({ type: `av-fala` });
      f.fim?.();
    }
    // Entrega o que está escrito em `tem`: `moedas:80`, `poder:fada`, `chave`, `frag`…
    da(tem, quem = `Baú`) {
      let [k, v] = tem.split(`:`),
        s = this.s,
        a = this.area ?? 1,
        p = this.player,
        acha = (nome, txt, ico) => this.diz(quem, `${txt}`, { achado: nome, ico });
      if (k === `moedas`) ((v = Math.round(+v * (1 + 0.35 * (a - 1)))), this.reward(p.x, p.y, `coin`, v), acha(`${v} moedas`, `Vão para o seu banco junto com o resto.`, [`misc`, 4]));
      else if (k === `xp`) (this.addXp(+v), acha(`Memória antiga`, `+${v} de experiência.`, [`glyph`, GLYPH.effect]));
      else if (k === `chave`) ((s.chaves[this.lugar] = (s.chaves[this.lugar] ?? 0) + 1), acha(`Chave pequena`, `Abre uma porta trancada deste lugar.`, [`av`, `chave`]));
      else if (k === `chavechefe`) ((s.flags[`chefe:${this.lugar}`] = 1), acha(`Chave do guardião`, `Abre a porta vermelha deste lugar.`, [`av`, `chavechefe`]));
      else if (k === `frag`) {
        let antes = this.maxHp;
        (s.frag++, this.recalc(), (p.hp += this.maxHp - antes));
        acha(`Fragmento vital`, `A vida máxima subiu 6% nesta aventura.`, [`av`, `fragmento`]);
      } else if (k === `frasco`) (s.frascosMax++, (s.frascos = s.frascosMax), acha(`Frasco de cura`, `Você leva ${s.frascosMax} frascos. Tecla C bebe um.`, [`frasco`, 0]));
      else if (k === `bombas`) ((s.bombas = Math.min(s.bombasMax, s.bombas + +v)), acha(`${v} bombas`, `Racham paredes e pedras.`, [`bomba`, 0]));
      else if (k === `bolsa`) ((s.bombasMax += 10), (s.bombas = s.bombasMax), acha(`Bolsa maior`, `Agora cabem ${s.bombasMax} bombas.`, [`bomba`, 0]));
      else if (k === `cargas`) ((s.cargasMax += +v), (s.cargas = s.cargasMax), acha(`Relicário maior`, `Agora cabem ${s.cargasMax} cargas para as armas secundárias.`, [`cel`, 98]));
      else if (k === `poder`) {
        let d = PODERES[PODER_IDX[v]],
          novo = !this.poderes[v];
        this.poderes[v] = Math.min(PODER_MAX, (this.poderes[v] ?? 0) + (novo ? 1 : 2));
        this.descobre(v, d.achado);
        acha(d.name, `${d.desc} ${d.achado ? `Também passa a aparecer nas escolhas da expedição.` : `Já está ativo nesta aventura.`}`, [`poder`, PODER_IDX[v]]);
      } else if (k === `passiva`) {
        let d = tm.find((x) => x.id === v),
          antes = this.maxHp;
        (this.temporaryUpgrades.push(v), Object.entries(d.add).forEach(([q, n]) => (this.ups[q] += n)), this.recalc());
        p.hp += Math.max(0, this.maxHp - antes);
        this.descobre(v, d.achado);
        acha(d.name, `${d.description}. Também passa a aparecer nas escolhas da expedição.`, [`glyph`, GLYPH[d.glyph]]);
      } else if (k === `item` || k === `drop`) {
        k === `drop` ? this.grantDrop(Math.min(5, +v), p.x, p.y) : this.addLoot(v, p.x, p.y);
        let l = this.loot.pop();
        (this.drops.push(l.id), this.onPickup?.(l.id));
        acha(ta(l.id), `Guardado na mochila. Dá para equipar agora com H.`, [`item`, l.id]);
      } else this.daProprio(k, v, acha);
    }
    daProprio() {}
    descobre(id, achado) {
      achado && !this.achados.includes(id) && ((this.achados = [...this.achados, id]), this.push({ type: `av-descobre`, id }));
    }
    // ===== Objetos perto do herói (tecla E) =====
    acao() {
      return null; // texto do que dá para fazer com o objeto; cada mapa define
    }
    usa() {}
    nearestPickup() {
      let p = this.player,
        melhor = null,
        bd = 74;
      for (let o of this.coisas) {
        if (o.some) continue;
        let d = Math.hypot(o.x - p.x, (o.y - p.y) * 0.9);
        if (d >= bd) continue;
        let txt = this.acao(o);
        txt && ((bd = d), (melhor = { kind: `av`, o, txt, alto: o.alto ?? 24 }));
      }
      return melhor ?? super.nearestPickup();
    }
    pickup() {
      let t = this.nearestPickup();
      t?.kind === `av` ? this.usa(t.o) : super.pickup();
    }
    // ===== Progresso =====
    progresso() {
      let s = this.s;
      ((s.nivel = this.runLevel), (s.xp = this.runXp), (s.passivas = [...this.temporaryUpgrades]), (s.poderes = { ...this.poderes }), (s.trocas = this.trocas));
      return JSON.parse(JSON.stringify(s));
    }
    guarda() {
      this.push({ type: `av-guarda` });
    }
    flag(k) {
      return !!this.s.flags[k];
    }
    marca(k, v = 1) {
      this.s.flags[k] = v;
    }
    openLevelChoice() {
      // subir de nível também devolve um pouco de vida
      this.healPlayer(this.maxHp * 0.2);
      super.openLevelChoice();
      this.runLevel % 5 === 0 && this.trocas++;
    }
    bossReward(b) {
      this.addEffect({ kind: `quake`, x: b.x, y: b.y, radius: 220, r0: 0, shape: `circle`, life: 0.7, color: this.bossGlow(b) });
      this.push({ type: `shake`, power: 0.014 });
      this.clearHostileShots();
      this.hazards = this.hazards.filter((h) => h.friendly);
      this.feixes = [];
      this.push({ type: `boss-down`, name: b.bossName });
      this.chefeCaiu(b);
    }
    chefeCaiu() {}
  }

  // ===== HUD =====
  // Peça de pecas.png como imagem do HUD.
  const PECAS_SRC = `assets/aventura/pecas.png`,
    PECAS_IMG = Object.assign(new Image(), { src: PECAS_SRC });
  const avEl = (nome, size = 32) => {
    let c = document.createElement(`canvas`),
      i = AV_FR[nome],
      pinta = () => {
        let g = c.getContext(`2d`);
        ((g.imageSmoothingEnabled = !1), g.drawImage(PECAS_IMG, (i % 10) * 48, Math.floor(i / 10) * 48, 48, 48, 0, 0, 48, 48));
      };
    ((c.width = c.height = 48), (c.className = `ico`), (c.style.width = c.style.height = `${size}px`));
    PECAS_IMG.complete ? pinta() : PECAS_IMG.addEventListener(`load`, pinta);
    return c;
  };
  const frascoEl = (vazio, size = 32) => {
    let i = folhaEl(BONUS_IMG, vazio ? 7 : 0, 8);
    i.style.width = i.style.height = `${size}px`;
    return i;
  };
  const qualEl = ([k, v], size) => (k === `av` ? avEl(v, size) : k === `frasco` ? frascoEl(!1, size) : k === `bomba` ? icoEl(`misc`, 1, size) : k === `item` ? G.itemEl(v) : icoEl(k, v, size));

  class AvHud extends RunHud {
    constructor(c) {
      super(c);
      let s = c.sim,
        d = (cls, ...n) => Z(`div`, { class: cls }, ...n);
      this.el.classList.add(`av-hud`);
      this.el.append(
        (this.bolsa = d(`av-bolsa`)),
        (this.mini = Z(`canvas`, { class: `av-mini`, role: `button`, "aria-label": `Abrir mapa`, onclick: () => c.abreMapa() })),
        (this.caixa = d(`av-fala some`)),
      );
      // durante uma fala, tocar em qualquer lugar avança (os controles somem)
      this.el.addEventListener(
        `pointerdown`,
        (ev) => {
          if (!c.sim.fala || ev.target.closest(`.canto-dir`)) return;
          (ev.preventDefault(), ev.stopPropagation(), c.time.now > (this.falaEm ?? 0) && (c.avancaFala = !0));
        },
        !0,
      );
      this.selosAv = {};
      s.def.bolsa(s).forEach(([id, ico, dica]) => {
        let q = (this.selosAv[id] = { el: Z(`span`, { class: `av-item` }), n: Z(`b`) });
        q.el.append(qualEl(ico, 26), q.n);
        (ligaDica(q.el, (t) => t.replaceChildren(dica)), this.bolsa.append(q.el));
      });
      this.pintaFala();
    }
    pintaTopo(e, boss) {
      poeTxt(this.horda, e.nomeSala ?? e.def.nome);
      poeTxt(this.tempo, boss ? `` : e.objetivo());
      for (let [id, , , valor] of e.def.bolsa(e)) {
        let v = valor(),
          q = this.selosAv[id];
        (poeCls(q.el, `some`, v === null), v !== null && poeTxt(q.n, String(v)), poeCls(q.el, `ativa`, e.s.ferramenta === id));
      }
      let b = this.controles?.botoes,
        tem = e.def.ferramentas(e);
      if (b) (poeCls(b.ferramenta.el, `some`, !tem), poeCls(b.troca.el, `some`, tem < 2));
      this.pintaMini(e);
    }
    // Conversa, placa ou achado.
    pintaFala() {
      let f = this.c.sim.fala;
      (poeCls(this.caixa, `some`, !f), poeCls(this.el, `falando`, !!f));
      if (!f) return;
      this.falaEm = this.c.time.now + 220;
      poeCls(this.caixa, `achado`, !!f.achado);
      this.caixa.replaceChildren(
        ...(f.ico ? [qualEl(f.ico, 48)] : []),
        Z(`div`, {}, Z(`strong`, {}, f.achado ?? f.quem), Z(`p`, {}, f.txt[f.i]), Z(`small`, {}, TOQUE ? `Toque para continuar` : `E ou clique para continuar`)),
      );
    }
    pintaMini(e) {
      let k = e.chaveMapa();
      if (this.kMini === k) return;
      this.kMini = k;
      e.def.pintaMapa(this.mini, e, 3);
    }
    menuMapa() {
      let c = this.c,
        s = c.sim,
        tela = Z(`canvas`, { class: `av-mapa` }),
        q = s.resumo();
      s.def.pintaMapa(tela, s, TOQUE ? 7 : 10);
      this.menu(
        `menu-mapa`,
        Z(
          `div`,
          { class: `caixa` },
          Z(`h2`, {}, s.nomeLugar ?? s.def.nome),
          tela,
          Z(`p`, {}, s.objetivo()),
          Z(`div`, { class: `av-resumo` }, ...q.map(([n, v]) => Z(`span`, {}, n, Z(`b`, {}, v)))),
          ia(`Fechar o mapa`, () => c.fechaMapa(), `primary`),
        ),
      );
    }
    // Lista de escolhas: loja, viagem ou ciclo novo.
    menuLista(titulo, texto, opcoes, fecha = `Sair`) {
      let c = this.c;
      this.menu(
        `menu-lista`,
        Z(
          `div`,
          { class: `caixa` },
          Z(`h2`, {}, titulo),
          texto && Z(`p`, {}, texto),
          Z(
            `div`,
            { class: `av-lista` },
            ...opcoes.map((o) => Z(`button`, { class: `av-opcao`, type: `button`, disabled: !!o.nao, onclick: () => o.faz() }, o.ico ? qualEl(o.ico, 32) : ``, Z(`span`, {}, Z(`strong`, {}, o.nome), o.txt ? Z(`small`, {}, o.txt) : ``), o.preco ? Z(`b`, {}, `${num(o.preco)} moedas`) : ``)),
          ),
          ia(fecha, () => c.fechaLista(), `ghost`),
        ),
      );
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
          Z(`h2`, {}, `Pausa`),
          item(`Continuar`, () => (s.paused = !1), `primary`),
          Z(`div`, { class: `lado-a-lado` }, item(`Inventário`, () => ((s.paused = !1), c.abreMochila())), item(`Mapa`, () => ((s.paused = !1), c.abreMapa()))),
          G.botoesPref(c),
          item(`Voltar ao último ponto de descanso`, () => ((s.paused = !1), s.voltaAoPonto(), c.clearOverlay())),
          item(`Salvar e ir para a cidade`, () => c.irCidade()),
          Z(`p`, {}, `O progresso fica guardado; ao voltar, você começa no último ponto de descanso.`),
          Z(`p`, {}, TOQUE ? s.def.ajudaToque : s.def.ajuda),
        ),
      );
    }
    menuMorte() {
      let c = this.c,
        s = c.sim;
      this.menu(
        `menu-morte`,
        Z(
          `div`,
          { class: `caixa` },
          Z(`i`, { class: `caveira` }),
          Z(`h2`, {}, `Você caiu`),
          Z(`p`, {}, `${s.nomeSala ?? s.def.nome} · Nível ${s.runLevel}`),
          Z(`p`, {}, `Nada se perde: portas, baús e chefes vencidos continuam como estavam.`),
          ia(`Continuar do descanso`, () => (s.revive(), c.clearOverlay()), `primary`),
          ia(`Voltar à cidade`, () => c.irCidade(!0), `ghost`),
        ),
      );
    }
    listaHabs(l, fila) {
      let s = this.c.sim;
      return [{ id: `ataca`, tecla: `J`, ico: icoEl(G.CLASS_WEAPON_FAM[s.classId], G.CLASS_ICO[s.classId] ?? 3, 32), dica: `Atacar (J ou clique)` }, ...l, { id: `frasco`, tecla: `C`, ico: frascoEl(!1), dica: `Frasco de cura: devolve 45% da vida. Enche nas fontes e nos descansos.` }].map((h) => ({ ...h, fila }));
    }
    botoesToque(l, fila) {
      let s = this.c.sim;
      return [
        ...l,
        ...(this.c.botoesExtra?.() ?? []),
        { id: `ataca`, cls: `tq-ataca`, nome: `Atacar`, ico: icoEl(G.CLASS_WEAPON_FAM[s.classId], G.CLASS_ICO[s.classId] ?? 3, 32), segura: !0 },
        { id: `frasco`, cls: `tq-frasco`, nome: `Frasco`, ico: frascoEl(!1), aperta: fila(`frasco`) },
        { id: `ferramenta`, cls: `tq-ferra`, nome: `Usar`, ico: icoEl(`misc`, 1, 32), aperta: fila(`ferramenta`) },
        { id: `troca`, cls: `tq-troca`, nome: `Trocar`, ico: icoEl(`hud`, 4, 32), aperta: fila(`troca`) },
      ];
    }
  }

  // ===== Cena =====
  class AvCena extends dh {
    constructor(key) {
      super(key);
    }
    create() {
      ((this.obImgs = []), (this.nob = 0), (this.mapaAberto = !1), (this.lista = null), (this.avancaFala = !1));
      super.create();
      let r = this.input.keyboard;
      r && (this.teclas = r.addKeys({ ataca: `J`, ferramenta: `K`, frasco: `C`, troca: `T`, mapa: `M`, enter: `ENTER` }));
      this.input.mouse?.disableContextMenu();
      this.clique = (p) => {
        if (TOQUE || this.finished) return;
        this.sim.fala ? (this.avancaFala = !0) : p.rightButtonDown() && (this.touchQueue.ferramenta = !0);
      };
      this.input.on(`pointerdown`, this.clique);
      this.events.once(`shutdown`, () => (this.input.off(`pointerdown`, this.clique), this.somaFim?.()));
      this.sim.comeca();
      for (let ev of this.sim.drain()) this.onSimEvent(ev);
      this.pintaFalaJa();
    }
    pintaFalaJa() {
      this.hud.pintaFala();
    }
    onPointerDown = () => {}; // o clique ataca; a esquiva fica no espaço
    criaHud() {
      return new AvHud(this);
    }
    drawGround() {
      // o chão é refeito a cada sala, em `montaSala`
      for (let k of this.textures.getTextureKeys()) (k.startsWith(`chao-`) || k.startsWith(`avs-`)) && this.textures.remove(k);
      this.enfeites = [];
    }
    trocaArena() {}
    readInput() {
      let r = super.readInput(),
        q = this.filaAv ?? {},
        t = this.teclas,
        p = this.input.activePointer,
        JD = Phaser.Input.Keyboard.JustDown,
        c = this.hud.controles;
      this.filaAv = {};
      let rato = !TOQUE && p.leftButtonDown() && !this.sobreHud(p);
      ((r.ataca = !!t?.ataca.isDown || rato || !!c?.seguro.ataca || !!q.ataca), (r.ferramenta = !!q.ferramenta || !!(t && JD(t.ferramenta))), (r.frasco = !!q.frasco || !!(t && JD(t.frasco))), (r.troca = !!q.troca || !!(t && JD(t.troca))));
      if (rato) {
        let w = this.cameras.main.getWorldPoint(p.x, p.y);
        ((r.miraX = w.x), (r.miraY = w.y / this.inclina + (this.inclina < 1 ? 20 : 26)));
      }
      r.avanca = this.avancaFala || !!(t && JD(t.enter)) || (!!this.sim.fala && (r.pick || r.dash));
      this.sim.fala && this.time.now < (this.hud.falaEm ?? 0) && (r.avanca = !1);
      ((this.avancaFala = !1), t && JD(t.mapa) && (this.mapaAberto ? this.fechaMapa() : this.abreMapa()));
      return r;
    }
    get inclina() {
      return 0.8;
    }
    sobreHud(p) {
      let a = p.event?.target;
      return p.downTime && a && a.tagName && a.tagName !== `CANVAS`;
    }
    update(e, t) {
      // fila dos botões: `touchQueue` é esvaziada por quem lê primeiro
      ((this.filaAv = { ...this.touchQueue }), super.update(e, t));
    }
    syncOverlay() {
      if (this.mapaAberto || this.lista) return;
      super.syncOverlay();
    }
    livreParaMenu() {
      let s = this.sim;
      return !(s.ended || s.levelChoice || s.fala || this.invOpen || s.paused || this.lista);
    }
    abreMapa() {
      if (!this.livreParaMenu()) return;
      ((this.mapaAberto = !0), (this.sim.paused = !0), this.hud.menuMapa());
    }
    fechaMapa() {
      ((this.mapaAberto = !1), (this.sim.paused = !1), this.hud.fechaMenu(), (this.overlayKey = null));
    }
    abreLista(...a) {
      ((this.lista = a), (this.sim.paused = !0), this.hud.menuLista(...a));
    }
    fechaLista() {
      ((this.lista = null), (this.sim.paused = !1), this.hud.fechaMenu(), (this.overlayKey = null));
    }
    guarda() {
      let s = this.sim;
      this.sceneData.onGuarda?.(s.progresso(), { totalXp: s.totalXp, runCoins: s.runCoins, runKills: s.runKills });
    }
    // Clareia ao trocar de sala. Terminado, desliga: senão o Phaser segue pintando um véu transparente na tela toda.
    clareia(ms) {
      let cam = this.cameras.main;
      cam.fadeIn(ms, 0, 0, 0, (_, k) => k === 1 && this.time.delayedCall(0, () => cam.fadeEffect.isRunning || cam.fadeEffect.reset()));
    }
    irCidade(forca) {
      let s = this.sim;
      if (this.finished || (s.ended && !forca)) return;
      this.finished = !0;
      this.guarda();
      this.sceneData.onSai?.(s.aventura);
    }
    onSimEvent(ev) {
      if (ev.type === `av-fala`) return this.hud.pintaFala();
      if (ev.type === `av-guarda`) return this.guarda();
      if (ev.type === `av-descobre`) return this.sceneData.onDescobre?.(ev.id);
      if (ev.type === `av-classe`) return this.sceneData.onClasse?.(ev.id);
      if (ev.type === `av-sala`) return this.montaSala(ev);
      if (ev.type === `av-lista`) return this.listaDe(ev.qual);
      super.onSimEvent(ev);
    }
    listaDe() {}
    // Sprite de objeto do quadro atual (reaproveitado): peça de pecas.png pelo nome ou quadro de outra folha.
    ob(nome, x, y, depth, o = {}) {
      let im = this.obImgs[this.nob] || (this.obImgs[this.nob] = this.makeSprite(`av-pecas`)),
        folha = o.folha ?? `av-pecas`,
        fr = o.folha ? nome : AV_FR[nome];
      this.nob++;
      im.texture.key !== folha && im.setTexture(folha);
      im.setVisible(!0).setFrame(fr).setOrigin(0.5, o.oy ?? 1).setPosition(x, y).setScale((o.esc ?? 2) * (o.vira ? -1 : 1), o.escY ?? o.esc ?? 2).setTint(o.cor ?? 0xffffff).setAlpha(o.alpha ?? 1).setDepth(depth).setAngle(o.ang ?? 0);
      return im;
    }
    desenhaExtra(g) {
      this.nob = 0;
      this.desenhaSala(g);
      let now = this.time.now;
      for (let i of this.sim.itens) {
        if (i.t < 3 && Math.floor(now / 120) % 2) continue;
        let q = ch(i.x, i.y),
          y = q.sy - 10 + Math.sin(now / 200 + i.x) * 3;
        this.disco(q.sx, q.sy, 20, 8, 0x0a0612, 0.35);
        let [folha, fr, esc] = i.k === `vida` ? [`icones`, G.icone(`glyph`, GLYPH.hp), 0.75] : i.k === `moeda` ? [`icones`, G.icone(`misc`, 4), 0.62] : i.k === `bomba` ? [`icones`, G.icone(`misc`, 1), 0.8] : [`icones`, 98, 0.75];
        this.ob(fr, q.sx, y + 12, q.sy, { folha, esc });
      }
      for (let i = this.nob; i < this.obImgs.length; i++) this.obImgs[i].visible && this.obImgs[i].setVisible(!1);
    }
    desenhaSala() {}
    montaSala() {}
  }
  return { AvSim, AvHud, AvCena, AV_FR, avEl, num };
}
