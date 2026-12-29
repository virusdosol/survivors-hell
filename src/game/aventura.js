// Base das aventuras (Vale das Runas e Castelo Carmesim): o que os dois mapas têm em comum.
// A luta e o desenho vêm de `dm` e `dh` (game.js); aqui entram exploração, objetos, progresso, habilidades e HUD.
// Melhorias e poderes da expedição não entram aqui: cada mundo tem as próprias habilidades, compradas com pontos de nível.
// Equipamento, almas de chefe e XP da classe são os mesmos em todo lugar.
// `cria(G)` recebe do game.js as peças de que precisa e devolve as classes que vale.js e castelo.js estendem.

// Quadros de assets/aventura/pecas.png — gerado por tools/recortar_aventuras.py
export const AV_FR = { letreiro: 0, jarra: 1, anfora: 2, barril: 3, bloco: 4, pedrarruna: 5, monolito: 6, rochedo: 7, pedra: 8, lanterna: 9, arbusto: 10, moita: 11, alavanca0: 12, alavanca1: 13, placa0: 14, placa1: 15, chave: 16, chavechefe: 17, runa0: 18, runa1: 19, runa2: 20, fragmento: 21, marco0: 22, marco1: 23, quadro: 24, lapide: 25, caixao: 26, porta1: 27, porta2: 28, porta3: 29, toco: 30, espinho: 31, arbusto1: 32, arbusto2: 33, moita1: 34, moita2: 35, reliquia0: 36, reliquia1: 37, reliquia2: 38, cubo: 39, canto0: 40, canto1: 41, canto2: 42, canto3: 43, canto4: 44, canto5: 45, prisma: 46, orbe: 47, cristal: 48, altar: 49, mesa: 50, arbusto4: 51, moita4: 52, arbusto5: 53, moita5: 54, arbusto6: 55, moita6: 56, caco: 57 };

// Força do herói que chega: o mapa acompanha parte dela, para a aventura servir do nível 1 ao fim do jogo.
const EXPO = 0.72,
  DURO = 1.03;
// XP do nível `n` da aventura.
const xpAventura = (n) => Math.round(45 + 26 * n ** 1.45);

// Habilidades vão até o nível 5; atributos, até 10.
export const HAB_MAX = 5,
  ATR_MAX = 10;
const ATRIBUTOS = [
  { id: `forca`, nome: `Força`, txt: `+5% de dano`, ico: [`glyph`, 0] },
  { id: `vigor`, nome: `Vigor`, txt: `+7% de vida máxima`, ico: [`glyph`, 6] },
  { id: `foco`, nome: `Foco`, txt: `+6% de recarga e energia`, ico: [`glyph`, 5] },
];
export const TECLAS_HAB = [`Q`, `R`, `X`];

export function criaAventura(G) {
  const { tocou, dm, dh, RunHud, Phaser, Z, ia, icoEl, ligaDica, GLYPH, GOLPE_ALVO, PODERES, PODER_IDX, tm, ch, ip, TOQUE, poeTxt, poeEst, poeCls, ta, folhaEl, BONUS_IMG, ea, ORBE, ORBE_CHANCE } = G;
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
      this.cds = {}; // recarga de cada habilidade
      this.agendados = []; // golpes que saem um pouco depois
      this.querHab = null;
      this.prova = cfg.prova ?? null; // guardião da Prova de Ascensão: [lugar, …], ou nada se não há prova ou o selo já veio
      let salvo = cfg.progresso ?? {},
        s = (this.s = { ciclo: 1, nivel: 1, xp: 0, pontos: 0, hab: {}, atr: {}, dom: {}, frascosMax: 3, frascos: 3, frag: 0, bombas: 0, bombasMax: 10, flags: {}, chaves: {}, visto: {}, pega: [], ferramenta: null, tempo: 0, mortes: 0, abates: 0, ...def.inicio(), ...salvo });
      // jogo salvo antes das habilidades próprias: os achados ficam e cada nível vira um ponto
      if (cfg.progresso && salvo.v !== 2) {
        for (let id of [...Object.keys(salvo.poderes ?? {}), ...(salvo.passivas ?? [])]) def.doms[id] && (s.dom[id] = 1);
        s.pontos = s.nivel - 1;
        def.migra?.(s);
      }
      s.v = 2;
      for (let k of [`poderes`, `passivas`, `trocas`]) delete s[k];
      ((this.runLevel = s.nivel), (this.runXp = s.xp));
      this.energiaMax = 100;
      this.recalc();
      this.player.hp = this.maxHp;
      this.energia = this.energiaMax;
      this.wave = 1;
    }
    beginWave() {}
    updateWave() {}
    xpNivel(n) {
      return xpAventura(n);
    }
    recalc() {
      super.recalc();
      let s = this.s,
        m = this.mods;
      if (!s) return;
      let n = this.runLevel - 1,
        a = s.atr,
        d = s.dom;
      m.damageMult *= 1 + 0.02 * n + 0.05 * (a.forca ?? 0) + (d.pacto ? 0.15 : 0);
      m.maxHpBonus += Math.round(this.baseMaxHp * (0.02 * n + 0.07 * (a.vigor ?? 0) + 0.06 * s.frag + (d.coracao ? 0.1 : 0)));
      m.habCd = Math.max(0.35, (m.abilityCdMult * (d.ampulheta ? 0.8 : 1)) / (1 + 0.06 * (a.foco ?? 0)));
      m.regen += d.coracao ? 0.004 : 0;
    }
    // ===== Habilidades =====
    // Lista das que cabem no herói: `{ id, nome, txt, ico, cd | custo, nv | dom }`. Cada mundo define a sua.
    get habs() {
      return this.def.habs(this);
    }
    // As três dos botões Q, R e X.
    get habsUso() {
      return this.habs.slice(0, 3);
    }
    temHab(h) {
      return (!h.nv || this.runLevel >= h.nv) && (!h.dom || !!this.s.dom[h.dom]);
    }
    nivelHab(id) {
      return 1 + (this.s.hab[id] ?? 0);
    }
    useAbility() {
      this.pedeHab(0);
    }
    // Apertar um instante antes da hora também vale: o pedido espera até 0,3 s.
    pedeHab(i) {
      this.querHab = { i, t: 0.3, novo: !0 };
    }
    tickHabs(e) {
      for (let k in this.cds) this.cds[k] > 0 && (this.cds[k] = Math.max(0, this.cds[k] - e));
      let q = this.querHab;
      if (q) {
        this.usaHab(q.i, q.novo) || (q.t -= e) <= 0 ? this.querHab === q && (this.querHab = null) : (q.novo = !1);
      }
      if (!this.agendados.length) return;
      for (let a of this.agendados) a.t -= e;
      let ja = this.agendados.filter((a) => a.t <= 0);
      this.agendados = this.agendados.filter((a) => a.t > 0);
      for (let a of ja) a.faz();
    }
    agenda(t, faz) {
      this.agendados.push({ t, faz });
    }
    // Devolve verdadeiro quando o pedido acabou: habilidade usada ou impossível de usar.
    usaHab(i, avisa = !0) {
      let h = this.habsUso[i],
        diz = (text) => (avisa && this.push({ type: `av-negou`, i, text }), !0);
      if (!h) return diz(this.def.semHab ?? `Nenhuma habilidade neste botão`);
      if (!this.temHab(h)) return diz(`${h.nome}: liberada no nível ${h.nv}`);
      if (this.cds[h.id] > 0.3) return diz(null);
      if (this.cds[h.id] > 0) return !1;
      let custo = h.custo ?? 0;
      if (this.energia < custo) return diz(`Falta energia`);
      let n = this.nivelHab(h.id);
      if (this.habilidade(h.id, this.hitPower * (1 + 0.2 * (n - 1)), n) === !1) return diz(`Ninguém ao alcance`);
      this.energia -= custo;
      this.cds[h.id] = (h.cd ?? 0.6) * (h.custo ? 1 : this.mods.habCd * (1 - 0.04 * (n - 1)));
      this.player.attackId = (this.player.attackId || 0) + 1;
      this.s.dom.pacto && this.healPlayer(this.maxHp * 0.03);
      return !0;
    }
    habilidade() {}
    // Gasta um ponto numa habilidade (`hab`) ou num atributo (`atr`).
    melhora(tipo, id) {
      let s = this.s,
        n = s[tipo][id] ?? 0,
        h = tipo === `hab` && this.habs.find((x) => x.id === id);
      if (s.pontos <= 0 || n >= (tipo === `hab` ? HAB_MAX - 1 : ATR_MAX) || (h && !this.temHab(h))) return !1;
      let antes = this.maxHp;
      (s.pontos--, (s[tipo][id] = n + 1), this.recalc());
      this.player.hp += Math.max(0, this.maxHp - antes);
      this.guarda();
      return !0;
    }
    redistribui() {
      let s = this.s,
        k = this.player.hp / this.maxHp;
      s.pontos += [...Object.values(s.hab), ...Object.values(s.atr)].reduce((n, v) => n + v, 0);
      ((s.hab = {}), (s.atr = {}), this.recalc(), (this.player.hp = Math.min(this.maxHp, Math.max(1, this.maxHp * k))));
      this.guarda();
    }
    killEnemy(e) {
      let nome = e.guardiao;
      super.killEnemy(e);
      if (nome) {
        ((e.guardiao = null), (this.prova = null), this.push({ type: `av-selo` }));
        this.diz(nome, `Um dos três selos da sua Prova de Ascensão. A Mestra das Classes vai reconhecê-lo.`, { achado: this.def.selo.nome, ico: this.def.selo.ico });
        this.guarda();
      }
      this.dons.armadura === 9 && Object.keys(this.cds).forEach((k) => (this.cds[k] = Math.max(0, this.cds[k] - (this.dons.armaduraAsc ? 0.25 : 0.15))));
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
    // Quanto o chefe final cresce além da `escala`: conta também o que se ganhou de força e vida dentro da aventura.
    get dureza() {
      let b = this.base,
        dano = Math.max(1, b.damageMult * b.attackSpeedMult),
        vida = Math.max(1, this.baseMaxHp / 130),
        fora = Math.max(0.4, b.incomingDamageMult);
      return { hp: (Math.max(1, this.mods.damageMult) * b.attackSpeedMult) ** DURO / dano ** EXPO, dano: (Math.max(1, this.maxHp / 130) / fora) ** DURO / (vida / fora) ** EXPO };
    }
    poe(tipo, x, y, extra = {}) {
      let e = this.escala,
        m = this.placeEnemy(tipo, x, y, { hpMultiplier: 1.7 * e.hp * (extra.hp ?? 1), damageMultiplier: 1.15 * e.dano * (extra.dano ?? 1), speedMultiplier: extra.vel ?? 1 });
      if (!m) return null;
      ((m.cooldown = 0.9 + this.rng.next() * 0.6), (m.tinta = extra.tinta ?? null), (m.guarda = null));
      extra.skin && (m.skin = extra.skin);
      return m;
    }
    // Guardião da prova: um monstro de elite bem mais duro, que dá o selo ao cair.
    poeGuardiao(nome, tipo, x, y, extra) {
      let m = this.poe(tipo, x, y, { hp: 13, dano: 1.5, vel: 1.15, ...extra });
      if (!m) return null;
      ((m.forte = !0), (m.elite = `blindado`), (m.guardiao = nome));
      this.push({ type: `notice`, text: `${m.guardiao}\nGuardião da prova` });
      return m;
    }
    // Chefe da aventura: mesmo cérebro dos chefes dos portões, com outro corpo.
    poeChefe(d, x, y) {
      // chefe final (`duro`) acompanha de perto a força do herói: sem isso, nível alto o derruba em segundos
      let e = this.escala,
        q = d.duro ? this.dureza : { hp: 1, dano: 1 },
        b = this.placeEnemy(`brute`, x, y, { hpMultiplier: (d.hp * e.hp * q.hp) / ip.brute.hp, damageMultiplier: (d.dano * e.dano * q.dano) / ip.brute.damage, speedMultiplier: d.vel ?? 1.5 });
      this.setupBoss(b, d.n, d.nome, d.skin, d.duro ? GOLPE_ALVO.final : GOLPE_ALVO.aventura);
      ((b.tinta = d.tinta ?? null), (b.minionSkin = d.servo ?? `skeleton`), (b.idChefe = d.id), (b.nomeGolpe = null));
      (d.raio || d.skin.startsWith(`chefe`)) && (b.radius = d.raio ?? 42);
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
        (t.hab1 && this.pedeHab(1), t.hab2 && this.pedeHab(2));
      }
      let ev = super.step(e, t);
      if (vivo && !this.ended) {
        (this.tickHabs(e), this.tickItens(e), this.tickSala(e));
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
      if (s.frascos <= 0) return void this.push({ type: `av-negou`, i: `frasco`, text: `Os frascos acabaram: descanse para encher` });
      if (this.player.hp >= this.maxHp) return void this.push({ type: `av-negou`, i: `frasco`, text: `A vida já está cheia` });
      s.frascos--;
      this.healPlayer(this.maxHp * 0.45);
      this.addEffect({ kind: `burst`, x: this.player.x, y: this.player.y, radius: 46, life: 0.4, color: 0xff6a7a });
      this.bebeu?.();
    }
    descansa() {
      ((this.energia = this.energiaMax), (this.cds = {}), (this.s.frascos = this.s.frascosMax), this.healPlayer(this.maxHp));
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
      ((this.aliveEnemies = 0), (this.hazards = []), (this.zonas = []), (this.feixes = []), (this.lascas = []), (this.itens = []), (this.corpses = []), (this.whirls = []), (this.agendados = []), (this.adagas = null), (this.hordeActive = !1));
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
      else if (k === `poder` || k === `passiva`) {
        // o achado vale de um jeito aqui e abre uma opção nova nos níveis da expedição
        let x = PODERES[PODER_IDX[v]] ?? tm.find((q) => q.id === v),
          d = this.def.doms[v],
          antes = this.maxHp;
        ((s.dom[v] = 1), this.recalc(), (p.hp += Math.max(0, this.maxHp - antes)));
        this.achaDom?.(v);
        this.descobre(v, x.achado);
        acha(d.nome ?? x.name, `${d.txt} Na expedição, ${x.name} passa a aparecer nas escolhas de nível.`, d.ico);
      } else if (k === `item` || k === `drop`) {
        k === `drop` ? this.grantDrop(Math.min(5, +v), p.x, p.y) : this.addLoot(v, p.x, p.y);
        let l = this.loot.pop();
        (this.drops.push(l.id), this.onPickup?.(l.id));
        acha(ta(l.id), l.id === ORBE ? ea[ORBE].txt : `Guardado na mochila. Dá para equipar agora com H.`, [`item`, l.id]);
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
      ((s.nivel = this.runLevel), (s.xp = this.runXp));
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
    // Subir de nível não abre menu: dá um ponto, um pouco de vida e segue o jogo.
    openLevelChoice() {
      let n = this.pendingLevelUps,
        antes = this.maxHp;
      ((this.pendingLevelUps = 0), (this.s.pontos += n), this.recalc());
      this.player.hp += Math.max(0, this.maxHp - antes);
      this.healPlayer(this.maxHp * 0.2);
      this.addEffect({ kind: `burst`, x: this.player.x, y: this.player.y, radius: 80, life: 0.5, color: 0xffd86a });
      let nova = this.habs.find((h) => h.nv && h.nv > this.runLevel - n && h.nv <= this.runLevel);
      this.push({ type: `notice`, text: `Nível ${this.runLevel}\n${nova ? `Nova habilidade: ${nova.nome}` : `+${n} ponto${n > 1 ? `s` : ``} de habilidade`}` });
    }
    bossReward(b) {
      this.addEffect({ kind: `quake`, x: b.x, y: b.y, radius: 220, r0: 0, shape: `circle`, life: 0.7, color: this.bossGlow(b) });
      this.push({ type: `shake`, power: 0.014 });
      this.clearHostileShots();
      this.hazards = this.hazards.filter((h) => h.friendly);
      this.feixes = [];
      this.push({ type: `boss-down`, name: b.bossName });
      let treino = this.treino;
      this.chefeCaiu(b);
      // só quando a luta acabou de verdade: nem revanche no espelho, nem a primeira forma do Conde
      !treino && !this.lutando && this.rng.next() < ORBE_CHANCE.aventura && this.da(`item:${ORBE}`, b.bossName);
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
        ((g.imageSmoothingEnabled = !1), g.drawImage(PECAS_IMG, (i % 10) * 64, Math.floor(i / 10) * 64, 64, 64, 0, 0, 64, 64));
      };
    ((c.width = c.height = 64), (c.className = `ico`), (c.style.width = c.style.height = `${Math.round(size * 1.33)}px`), (c.style.margin = `${-Math.round(size / 6)}px`));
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
        (this.pts = Z(`button`, { class: `av-pontos some`, type: `button`, "aria-label": `Gastar pontos de habilidade`, onclick: () => c.abreMapa(`habs`) }, icoEl(`glyph`, GLYPH.effect, 24), Z(`b`))),
        (this.caixa = d(`av-fala some`)),
      );
      ligaDica(this.pts, (t) => t.replaceChildren(`Pontos de habilidade para gastar (P)`));
      if (s.def.energia) {
        this.eBox = this.vTxt.parentNode;
        (this.eBox.classList.add(`com-energia`), this.eBox.append(d(`cano energia`, (this.en = Z(`i`, { class: `cheia` })))));
      }
      this.kHabs = c.chaveHabs();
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
      let tem = e.def.ferramentas(e),
        b = this.botao(`ferramenta`);
      poeCls(b.el, `some`, !tem);
      this.controles && poeCls(this.controles.botoes.troca.el, `some`, tem < 2);
      if (tem && this.kFerra !== e.s.ferramenta) {
        this.kFerra = e.s.ferramenta;
        let i = qualEl(e.def.icoFerramenta(e.s.ferramenta), 32);
        (b.icoEl.replaceWith(i), (b.icoEl = i));
      }
      poeCls(this.pts, `some`, !e.s.pontos);
      poeTxt(this.pts.lastChild, String(e.s.pontos));
      this.en && poeEst(this.en, `width`, `${Math.round((e.energia / e.energiaMax) * 200) / 2}%`);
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
        ...(f.ico ? [qualEl(f.ico, 48)] : f.retrato ? [this.retrato(f.retrato, f.cor)] : []),
        Z(`div`, {}, Z(`strong`, {}, f.achado ?? f.quem), Z(`p`, {}, f.txt[f.i]), Z(`small`, {}, TOQUE ? `Toque para continuar` : `E ou clique para continuar`)),
      );
    }
    // Rosto de quem fala, recortado do próprio sprite.
    retrato(nome, cor) {
      let cv = document.createElement(`canvas`),
        n = G.NPCS[nome],
        q = this.c.textures.getFrame(n?.tex ?? `av-pecas`, n ? (n.fr ?? 0) : AV_FR.pedrarruna),
        g = cv.getContext(`2d`);
      ((cv.width = cv.height = 64), (cv.className = `retrato`));
      if (!q) return cv;
      // acha o desenho dentro do quadro e enquadra a parte de cima
      let t = document.createElement(`canvas`),
        h = t.getContext(`2d`, { willReadFrequently: !0 });
      ((t.width = q.realWidth), (t.height = q.realHeight));
      h.drawImage(q.source.image, q.cutX, q.cutY, q.cutWidth, q.cutHeight, q.x, q.y, q.cutWidth, q.cutHeight);
      if (cor) ((h.globalCompositeOperation = `multiply`), (h.fillStyle = `#${cor.toString(16).padStart(6, `0`)}`), h.fillRect(0, 0, t.width, t.height), (h.globalCompositeOperation = `destination-in`), h.drawImage(q.source.image, q.cutX, q.cutY, q.cutWidth, q.cutHeight, q.x, q.y, q.cutWidth, q.cutHeight));
      let d = h.getImageData(0, 0, t.width, t.height).data,
        x0 = 1e9,
        x1 = 0,
        y0 = 1e9,
        y1 = 0,
        cheio = (x, y) => d[(y * t.width + x) * 4 + 3] > 40;
      for (let y = 0; y < t.height; y++) for (let x = 0; x < t.width; x++) cheio(x, y) && ((y0 = Math.min(y0, y)), (y1 = Math.max(y1, y)));
      // a largura vem só da metade de cima, onde fica o rosto
      for (let y = y0; y < (y0 + y1) / 2; y++) for (let x = 0; x < t.width; x++) cheio(x, y) && ((x0 = Math.min(x0, x)), (x1 = Math.max(x1, x)));
      let lado = Math.max(16, Math.min(x1 - x0 + 4, (y1 - y0) * 0.8));
      g.imageSmoothingEnabled = !1;
      g.drawImage(t, (x0 + x1) / 2 - lado / 2, y0 - 1, lado, lado, 0, 0, 64, 64);
      return cv;
    }
    pintaMini(e) {
      let k = e.chaveMapa();
      if (this.kMini === k) return;
      this.kMini = k;
      e.def.pintaMapa(this.mini, e, 3);
    }
    // Livro do herói: mapa, missões e habilidades em abas.
    menuMapa(aba = `mapa`) {
      let c = this.c,
        s = c.sim,
        abas = [[`mapa`, `Mapa`, `M`], ...(s.missoes ? [[`missoes`, `Missões`, `L`]] : []), [`habs`, s.def.nomeHabs ?? `Habilidades`, `P`]],
        corpo = { mapa: () => this.abaMapa(), missoes: () => this.abaMissoes(), habs: () => this.abaHabs() }[aba];
      this.menu(
        `menu-mapa`,
        Z(
          `div`,
          { class: `caixa livro` },
          G.xis(() => c.fechaMapa()),
          Z(
            `div`,
            { class: `abas`, role: `tablist` },
            ...abas.map(([id, nome, k]) => Z(`button`, { class: `aba ${id === aba ? `ativa` : ``}`, type: `button`, role: `tab`, "aria-selected": String(id === aba), onclick: () => this.menuMapa(id) }, nome, TOQUE ? `` : Z(`kbd`, {}, k), id === `habs` && s.s.pontos ? Z(`b`, { class: `bolha` }, String(s.s.pontos)) : ``)),
          ),
          Z(`div`, { class: `pagina p-${aba}` }, ...corpo()),
          TOQUE ? `` : ia(`Fechar`, () => c.fechaMapa(), `primary`),
        ),
      );
      c.aba = aba;
    }
    abaMapa() {
      let s = this.c.sim,
        tela = Z(`canvas`, { class: `av-mapa` });
      s.def.pintaMapa(tela, s, TOQUE ? 7 : 10, !0);
      return [
        Z(`h2`, {}, s.nomeLugar ?? s.def.nome),
        tela,
        Z(`p`, { class: `objetivo` }, s.objetivo()),
        s.def.legenda ? Z(`div`, { class: `legenda` }, ...s.def.legenda.map(([cor, t]) => Z(`span`, {}, Z(`i`, { style: `background:${cor}` }), t))) : ``,
        Z(`div`, { class: `av-resumo` }, ...s.resumo().map(([n, v]) => Z(`span`, {}, n, Z(`b`, {}, v)))),
      ];
    }
    abaMissoes() {
      let l = this.c.sim.missoes(),
        linha = (m) =>
          Z(
            `div`,
            { class: `missao ${m.feita ? `feita` : ``} ${m.principal ? `principal` : ``}` },
            m.ico ? qualEl(m.ico, 32) : ``,
            Z(`span`, {}, Z(`strong`, {}, m.nome), Z(`small`, {}, m.feita ? m.fim ?? `Concluída` : m.txt), m.premio && !m.feita ? Z(`em`, {}, `Recompensa: ${m.premio}`) : ``),
            m.feita ? Z(`b`, {}, `✓`) : m.de ? Z(`b`, {}, `${m.n}/${m.de}`) : ``,
          );
      return [Z(`div`, { class: `av-lista` }, ...l.map(linha)), l.length < 2 ? Z(`p`, {}, `Converse com os moradores: quem tem um “!” sobre a cabeça precisa de ajuda.`) : ``];
    }
    abaHabs() {
      let c = this.c,
        s = c.sim,
        t = s.s,
        equipa = !!s.equipa,
        refaz = () => this.menuMapa(`habs`),
        mais = (tipo, id, n, max, pode) => Z(`button`, { class: `mais`, type: `button`, disabled: !pode || t.pontos <= 0 || n >= max, "aria-label": `Gastar 1 ponto`, onclick: () => (s.melhora(tipo, id), refaz()) }, n >= max ? `Máx.` : `+`),
        pinos = (n, max) => Z(`span`, { class: `pinos` }, ...Array.from({ length: max }, (_, i) => Z(`i`, { class: i < n ? `cheio` : `` })));
      return [
        Z(`p`, { class: `saldo` }, t.pontos ? `${t.pontos} ponto${t.pontos > 1 ? `s` : ``} para gastar` : `Cada nível dá 1 ponto`),
        Z(
          `div`,
          { class: `av-lista` },
          ...s.habs.map((h, i) => {
            let tem = s.temHab(h),
              n = s.nivelHab(h.id);
            return Z(
              `div`,
              { class: `habil ${tem ? `` : `trancada`}` },
              qualEl(h.ico, 40),
              Z(`span`, {}, Z(`strong`, {}, h.nome, !equipa && !TOQUE ? Z(`kbd`, {}, TECLAS_HAB[i]) : ``), Z(`small`, {}, tem ? h.txt : h.nv ? `Libera no nível ${h.nv}. ${h.txt}` : h.onde), tem ? Z(`em`, {}, h.custo ? `${h.custo} de energia` : `Recarga ${Math.round(h.cd * s.mods.habCd * (1 - 0.04 * (n - 1)) * 10) / 10} s`.replace(`.`, `,`), pinos(n, HAB_MAX)) : ``),
              tem && equipa ? Z(`span`, { class: `encaixes` }, ...TECLAS_HAB.map((k, j) => Z(`button`, { class: t.eq[j] === h.id ? `ativo` : ``, type: `button`, "aria-label": `Usar no botão ${j + 1}`, onclick: () => (s.equipa(h.id, j), refaz()) }, TOQUE ? String(j + 1) : k))) : ``,
              tem ? mais(`hab`, h.id, n, HAB_MAX, !0) : icoEl(`glyph`, GLYPH.lock, 24),
            );
          }),
          ...Object.entries(s.def.doms).filter(([id, d]) => !d.ativa && t.dom[id]).map(([, d]) => Z(`div`, { class: `habil passiva` }, qualEl(d.ico, 40), Z(`span`, {}, Z(`strong`, {}, d.nome), Z(`small`, {}, d.txt)))),
        ),
        Z(`div`, { class: `atributos` }, ...ATRIBUTOS.map((a) => Z(`div`, { class: `habil` }, qualEl(a.ico, 24), Z(`span`, {}, Z(`strong`, {}, `${a.nome} ${t.atr[a.id] ?? 0}`), Z(`small`, {}, a.txt)), mais(`atr`, a.id, t.atr[a.id] ?? 0, ATR_MAX, !0)))),
        Object.keys({ ...t.hab, ...t.atr }).length ? ia(`Redistribuir pontos`, () => (s.redistribui(), refaz()), `ghost`) : ``,
      ];
    }
    // Lista de escolhas: loja, viagem ou ciclo novo.
    menuLista(titulo, texto, opcoes, fecha = `Sair`) {
      let c = this.c;
      this.menu(
        `menu-lista`,
        Z(
          `div`,
          { class: `caixa` },
          G.xis(() => c.fechaLista()),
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
          G.xis(() => (s.paused = !1)),
          Z(`h2`, {}, `Pausa`),
          item(`Continuar`, () => (s.paused = !1), `primary`),
          Z(`div`, { class: `lado-a-lado` }, item(`Inventário`, () => ((s.paused = !1), c.abreMochila())), item(`Mapa`, () => ((s.paused = !1), c.abreMapa()))),
          Z(`div`, { class: `lado-a-lado` }, item(s.def.nomeHabs ?? `Habilidades`, () => ((s.paused = !1), c.abreMapa(`habs`))), s.missoes ? item(`Missões`, () => ((s.paused = !1), c.abreMapa(`missoes`))) : ``),
          G.botaoConfig(c),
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
    // Botão pelo nome, seja do computador, seja do toque.
    botao(id) {
      return this.controles?.botoes[id] ?? this.habs.find((h) => h.id === id);
    }
    // Botões das habilidades: os três de Q, R e X, com o ícone de cada uma.
    botoesHab() {
      let s = this.c.sim;
      return TECLAS_HAB.map((tecla, i) => {
        let h = s.habsUso[i];
        return { id: `hab${i}`, tecla, cls: `habilidade tq-h${i}`, nome: h?.nome ?? `Vazio`, ico: h ? qualEl(h.ico, 32) : Z(`i`, { class: `ico vazio` }), dica: h ? `${h.nome}\n${h.txt}\n${s.temHab(h) ? (h.custo ? `${h.custo} de energia` : `Recarga de ${Math.round(h.cd * s.mods.habCd)} s`) : `Libera no nível ${h.nv}`}` : `Encaixe vazio: escolha um poder na tela Poderes (P)` };
      });
    }
    listaHabs(l, fila) {
      let s = this.c.sim,
        q = (id) => l.filter((h) => h.id === id);
      return [...this.botoesHab(), ...q(`relic`), { id: `ferramenta`, tecla: `K`, ico: qualEl(s.def.icoFerramenta(s.s.ferramenta), 32), dica: () => s.def.dicaFerramenta(s) }, { id: `frasco`, tecla: `C`, ico: frascoEl(!1), dica: `Frasco de cura: devolve 45% da vida. Enche nos descansos.` }, ...q(`dash`)];
    }
    botoesToque(l, fila) {
      let s = this.c.sim;
      return [
        ...l.filter((b) => b.id === `dash` || b.id === `relic` || b.id === `pick`),
        ...this.botoesHab().map((b) => ({ ...b, aperta: fila(b.id) })),
        ...(this.c.botoesExtra?.() ?? []),
        { id: `ataca`, cls: `tq-ataca`, nome: `Atacar`, ico: icoEl(G.CLASS_WEAPON_FAM[s.classId], G.CLASS_ICO[s.classId] ?? 3, 32), segura: !0 },
        { id: `frasco`, cls: `tq-frasco`, nome: `Frasco`, ico: frascoEl(!1), aperta: fila(`frasco`) },
        { id: `ferramenta`, cls: `tq-ferra`, nome: `Usar`, ico: qualEl(s.def.icoFerramenta(s.s.ferramenta), 32), aperta: fila(`ferramenta`) },
        { id: `troca`, cls: `tq-troca`, nome: `Trocar`, ico: G.acaoEl(`trocar`), aperta: fila(`troca`) },
      ];
    }
    // Recarga, quantidade e impedimento de cada botão.
    faltas(e) {
      let r = super.faltas(e),
        s = e.s;
      delete r.ability;
      e.habsUso.forEach((h, i) => {
        if (!h) return;
        let t = e.cds[h.id] ?? 0,
          total = (h.cd ?? 0.6) * (h.custo ? 1 : e.mods.habCd * (1 - 0.04 * (e.nivelHab(h.id) - 1))),
          tem = e.temHab(h);
        r[`hab${i}`] = { f: t / total, s: t, sem: !tem || e.energia < (h.custo ?? 0), qtd: tem ? (h.custo ?? null) : `Nv ${h.nv}`, preso: !tem };
      });
      r.frasco = { f: 0, qtd: s.frascos, sem: !s.frascos };
      let q = e.def.qtdFerramenta(e);
      r.ferramenta = { f: 0, qtd: q, sem: q === 0 };
      return r;
    }
    negou(i) {
      let el = this.botao(typeof i === `number` ? `hab${i}` : i)?.el;
      if (!el) return;
      (el.classList.remove(`negou`), void el.offsetWidth, el.classList.add(`negou`));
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
      r && ((this.teclas = r.addKeys({ ataca: `J`, ferramenta: `K`, frasco: `C`, troca: `T`, mapa: `M`, missoes: `L`, habs: `P`, hab2: `X`, n1: `ONE`, n2: `TWO`, n3: `THREE`, enter: `ENTER` })), this.filaTeclas({ ferramenta: `ferramenta`, frasco: `frasco`, troca: `troca`, hab2: `hab2`, n1: `hab0`, n2: `hab1`, n3: `hab2` }, this.teclas));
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
    // O que decide os botões de habilidade: mudou, o HUD é refeito.
    chaveHabs() {
      let s = this.sim;
      return s.habsUso.map((h) => (h ? h.id + +s.temHab(h) : `-`)).join();
    }
    trocouReliquia() {
      if (this.mapaAberto || this.lista) return;
      this.hud.kHabs !== this.chaveHabs() ? (this.hud.destroy(), (this.hud = this.criaHud())) : super.trocouReliquia();
    }
    readInput() {
      let r = super.readInput(),
        q = this.filaAv ?? {},
        t = this.teclas,
        p = this.input.activePointer,
        c = this.hud.controles;
      this.filaAv = {};
      let rato = !TOQUE && p.leftButtonDown() && !this.sobreHud(p);
      ((r.ataca = !!t?.ataca.isDown || (!!t && tocou(t.ataca)) || rato || !!c?.seguro.ataca || !!q.ataca), (r.ferramenta = !!q.ferramenta), (r.frasco = !!q.frasco), (r.troca = !!q.troca));
      let tecla = (k) => !!t && tocou(t[k]);
      ((r.ability = r.ability || !!q.hab0), (r.hab1 = !!q.hab1 || (!!this.keys && tocou(this.keys.consume))), (r.hab2 = !!q.hab2), (r.consume = !1));
      if (rato) {
        let w = this.cameras.main.getWorldPoint(p.x, p.y);
        ((r.miraX = w.x), (r.miraY = w.y / this.inclina + (this.inclina < 1 ? 20 : 26)));
      }
      r.avanca = this.avancaFala || !!(t && tocou(t.enter)) || (!!this.sim.fala && (r.pick || r.dash));
      this.sim.fala && this.time.now < (this.hud.falaEm ?? 0) && (r.avanca = !1);
      this.avancaFala = !1;
      for (let [k, aba] of [[`mapa`, `mapa`], [`habs`, `habs`], [`missoes`, `missoes`]]) {
        if (!tecla(k) || (aba === `missoes` && !this.sim.missoes)) continue;
        this.mapaAberto ? (this.aba === aba ? this.fechaMapa() : this.hud.menuMapa(aba)) : this.abreMapa(aba);
      }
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
    abreMapa(aba) {
      if (!this.livreParaMenu()) return;
      ((this.mapaAberto = !0), (this.sim.paused = !0), this.hud.menuMapa(aba));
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
    salvaJa() {
      this.guarda();
      return !0;
    }
    irCidade(forca) {
      let s = this.sim;
      if (this.finished || (s.ended && !forca)) return;
      this.finished = !0;
      this.guarda();
      this.sceneData.onSai?.(s.aventura);
    }
    onSimEvent(ev) {
      ev.type.startsWith(`av-`) && this.ouvido.evento(ev);
      if (ev.type === `av-fala`) return this.hud.pintaFala();
      if (ev.type === `av-guarda`) return this.guarda();
      if (ev.type === `av-negou`) {
        this.hud.negou(ev.i);
        return ev.text && this.time.now > (this.avisouEm ?? 0) + 900 ? ((this.avisouEm = this.time.now), this.banner(ev.text, `#d8c8a8`, 1100, 18)) : void 0;
      }
      if (ev.type === `av-descobre`) return this.sceneData.onDescobre?.(ev.id);
      if (ev.type === `av-selo`) return this.sceneData.onSelo?.();
      if (ev.type === `av-historia`) return this.festa();
      if (ev.type === `av-sala`) return this.montaSala(ev);
      if (ev.type === `av-lista`) return this.listaDe(ev.qual);
      super.onSimEvent(ev);
    }
    // Fim da história: a tela de classe nova cobre tudo, e o jogo espera atrás.
    festa() {
      let f = this.sceneData.onHistoria?.(),
        s = this.sim;
      if (!f) return;
      // `invOpen`: a mesma trava da mochila, para não abrir o menu de pausa atrás
      ((this.invOpen = !0), (s.paused = !0));
      G.celebra(this.hud.el.parentNode, f).then(() => ((this.invOpen = !1), (s.paused = !1), this.keys?.pause.reset(), (this.semPausa = this.time.now + 250)));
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
      // o guardião da prova pisa num círculo de ouro que pulsa
      if (this.sim.prova)
        for (let m of this.sim.enemies) {
          if (!m.active || !m.guardiao) continue;
          let q = ch(m.x, m.y),
            r = 40 + 5 * Math.sin(now / 240);
          (this.disco(q.sx, q.sy, r * 2, r * 0.8, 0xffc24a, 0.22), this.disco(q.sx, q.sy, r * 2, r * 0.8, 0xffd76a, 0.95, 3));
        }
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
  return { AvSim, AvHud, AvCena, AV_FR, TECLAS_HAB, avEl, qualEl, num };
}
