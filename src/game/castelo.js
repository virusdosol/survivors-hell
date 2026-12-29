// Castelo Carmesim: aventura de lado, com gravidade, no estilo dos Castlevanias antigos.
// Salas e física em castelo-mapa.js; o que é comum às duas aventuras está em aventura.js.
import { SALAS, TILE, CW, CH, FIS, montaGrade, movelEm, empurra, celula, passoHeroi, passagem } from "./castelo-mapa.js";

const VOA = new Set([`bat`, `flyingeye`]);
const DONS = {
  asas: { nome: `Botas do Vento`, txt: `Um segundo pulo, no meio do ar. As alas de cima do átrio ficaram ao alcance.`, ico: [`av`, `reliquia1`] },
  nevoa: { nome: `Manto de Névoa`, txt: `Deslizar agora atravessa grades de névoa, as que brilham em azul.`, ico: [`av`, `reliquia2`] },
};
// Armas secundárias: gastam cargas, que caem dos braseiros.
const ARMAS = {
  faca: { nome: `Adaga`, custo: 1, txt: `Voa reto e rápido.`, ico: [`icones`, 0] },
  machado: { nome: `Machado`, custo: 2, txt: `Sobe em arco e corta tudo no caminho.`, ico: [`poder`, 0] },
  bento: { nome: `Água benta`, custo: 3, txt: `Quebra no chão e deixa uma poça que queima.`, ico: [`frasco`, 0] },
  cruz: { nome: `Cruz`, custo: 4, txt: `Vai e volta, acertando duas vezes.`, ico: [`glyph`, 9] },
};
const NARM = Object.keys(ARMAS);
const CHEFES = {
  armadura: { id: `armadura`, n: 15, nome: `Armadura Viva`, skin: `chefe1`, tinta: 0xe08a7a, hp: 900, dano: 13, vel: 1.3, golpes: { investida: 3, salto: 3, colunas: [2, 1], leque: [2, 1] }, da: `drop:4`, moedas: 220, fala: `O elmo está vazio. A maça, não.` },
  relogio: { id: `relogio`, n: 16, nome: `Ceifador das Horas`, skin: `ceifador`, raio: 42, hp: 1500, dano: 14, vel: 1.2, golpes: { foices: 3, some: 3, pilares: 2, colunas: [2, 1], chuva: [2, 1] }, da: `passiva:ampulheta`, moedas: 380, fala: `"Chegou atrasado. Todos chegam."` },
  morcego: { id: `morcego`, n: 17, nome: `Morcego Ancião`, skin: `anciao`, voa: 1, hp: 1050, dano: 9.5, vel: 1.6, duro: 1, golpes: { mergulho: 4, leque: 2, invoca: [1, 1], nova: [2, 1], chuva: [2, 1] }, da: `poder:morcegos`, moedas: 520, fala: `O teto da cripta respira.` },
  conde: { id: `conde`, n: 18, nome: `Conde Carmesim`, skin: `conde`, raio: 42, hp: 800, dano: 9.2, vel: 1.35, duro: 1, golpes: { some: 4, foices: 2, colunas: 2, pilares: 2, leque: [2, 1], invoca: [1, 1] }, fala: [`"Mais um herói. O último ainda está na sua sola."`, `"Venha. Eu já escolhi onde pendurar o seu retrato."`] },
  fera: { id: `fera`, n: 19, nome: `Fera Carmesim`, skin: `ferarubra`, raio: 42, hp: 1100, dano: 9.6, vel: 1.8, duro: 1, golpes: { salto: 4, investida: 3, nova: 2, chuva: [2, 1], pilares: [2, 1] }, da: `drop:5`, moedas: 1600 },
};
const MOV = {
  investida: { rot: `Investida`, tele: 0.6, act: 0.75, rec: 0.9 },
  salto: { rot: `Salto esmagador`, tele: 0.45, act: 1.4, rec: 0.8 },
  colunas: { rot: `Colunas de sangue`, tele: 0.35, act: 1.1, rec: 0.6 },
  leque: { rot: `Leque de brasas`, tele: 0.5, act: 0.35, rec: 0.7 },
  chuva: { rot: `Chuva carmesim`, tele: 0.5, act: 1.7, rec: 0.7 },
  foices: { rot: `Foices errantes`, tele: 0.5, act: 0.5, rec: 0.8 },
  some: { rot: `Some e dispara`, tele: 0.4, act: 1.15, rec: 0.75 },
  pilares: { rot: `Marcas no chão`, tele: 0.3, act: 1.5, rec: 0.7 },
  mergulho: { rot: `Mergulho`, tele: 0.55, act: 0.95, rec: 0.75 },
  invoca: { rot: `Chama a revoada`, tele: 0.6, act: 0.3, rec: 0.8 },
  nova: { rot: `Explosão`, tele: 0.65, act: 0.3, rec: 0.8 },
};
// Habilidades do castelo: três por classe, só de recarga. A segunda vem no nível 3 e a terceira no 6. Efeito em `habilidade()`.
const HABS = {
  vanguard: [
    { id: `ariete`, nome: `Carga de Aríete`, txt: `Avança com o escudo, atropela e atordoa quem estiver no caminho.`, ico: [`habil`, 0], cd: 6 },
    { id: `muralha`, nome: `Muralha de Ferro`, txt: `Por 4 s recebe menos dano e o escudo pulsa, empurrando quem chega perto.`, ico: [`habil`, 1], cd: 14 },
    { id: `quebrachao`, nome: `Quebra-Chão`, txt: `Bate no chão e solta uma onda para cada lado. No ar, desce de uma vez.`, ico: [`habil`, 2], cd: 8 },
  ],
  reaper: [
    { id: `roda`, nome: `Roda da Foice`, txt: `Gira a foice por 2 s enquanto você anda e pula.`, ico: [`scythe`, 19], cd: 7 },
    { id: `gemeas`, nome: `Foices Gêmeas`, txt: `Uma foice vai para cada lado, atravessa tudo e volta.`, ico: [`scythe`, 11], cd: 6 },
    { id: `colheita`, nome: `Colheita`, txt: `Arranca vida de todos em volta e devolve a você, até cinco inimigos.`, ico: [`glyph`, 15], cd: 13 },
  ],
  arcanist: [
    { id: `orbe`, nome: `Orbe Arcano`, txt: `Um orbe lento que atravessa paredes e fere várias vezes.`, ico: [`habil`, 3], cd: 6 },
    { id: `anel`, nome: `Anel de Gelo`, txt: `Congela por 2 s todos em volta.`, ico: [`habil`, 4], cd: 11 },
    { id: `raios`, nome: `Colunas de Raio`, txt: `Cinco raios caem do teto sobre os inimigos mais próximos.`, ico: [`habil`, 5], cd: 9 },
  ],
  // o cavalo só vem com a 3ª classe
  royal: [
    { id: `galopada`, nome: `Galopada`, txt: `O cavalo dispara por 1,3 s sem se ferir, atropela e joga longe quem estiver na frente. Dá para pular durante a corrida.`, ico: [`habil`, 6], cd: 8 },
    { id: `empinar`, nome: `Empinar`, txt: `As patas batem no chão: fere e atordoa em volta e protege você por 3 s.`, ico: [`habil`, 7], cd: 10 },
    { id: `lancas`, nome: `Lança do Rei`, txt: `Três lanças de luz atravessam a sala na direção em que você olha.`, ico: [`habil`, 8], cd: 9 },
  ],
  templar: [
    { id: `cruzes`, nome: `Cruz Sagrada`, txt: `Quatro cruzes saem do seu corpo, vão e voltam.`, ico: [`habil`, 9], cd: 7 },
    { id: `bencao`, nome: `Bênção`, txt: `Cura um quarto da vida e reduz o dano recebido por 4 s.`, ico: [`habil`, 10], cd: 18 },
    { id: `juizo`, nome: `Juízo`, txt: `A luz cai do alto sobre os cinco inimigos mais próximos.`, ico: [`habil`, 11], cd: 9 },
  ],
  druid: [
    { id: `espinhos`, nome: `Muralha de Espinhos`, txt: `Raízes correm pelo chão à frente, ferem e prendem.`, ico: [`habil`, 13], cd: 7 },
    { id: `enxame`, nome: `Enxame`, txt: `Seis sementes vivas caçam os inimigos.`, ico: [`habil`, 14], cd: 8 },
    { id: `seiva`, nome: `Seiva Viva`, txt: `Cura aos poucos por 5 s e prende quem estiver colado em você.`, ico: [`habil`, 15], cd: 17 },
  ],
  hunter: [
    { id: `leque`, nome: `Leque de Adagas`, txt: `Sete adagas de uma vez, abertas em leque.`, ico: [`habil`, 16], cd: 5 },
    { id: `salto`, nome: `Salto Noturno`, txt: `Salta alto sem se ferir e faz chover facas embaixo.`, ico: [`habil`, 17], cd: 9 },
    { id: `marca`, nome: `Marca da Presa`, txt: `Marca um inimigo por 8 s: ele recebe 40% a mais. Se cair marcado, a recarga volta.`, ico: [`habil`, 18], cd: 12 },
  ],
};
// As outras classes usam golpes das que já existem: a chave é a classe e a lista, os golpes na ordem.
{
  let todos = Object.fromEntries(Object.values(HABS).flat().map((h) => [h.id, h]));
  for (let [c, l] of Object.entries({
    paladin: [`lancas`, `ariete`, `bencao`], marshal: [`juizo`, `muralha`, `bencao`], executioner: [`leque`, `marca`, `roda`], necromancer: [`gemeas`, `colheita`, `orbe`],
    deathlord: [`roda`, `colheita`, `gemeas`], archdruid: [`enxame`, `espinhos`, `seiva`], elementalist: [`raios`, `anel`, `orbe`], archmage: [`raios`, `orbe`, `anel`],
  }))
    HABS[c] = l.map((id) => ({ ...todos[id] }));
}
for (let l of Object.values(HABS)) (l[1].nv = 3), (l[2].nv = 6);
// Selos: achados que valem para qualquer classe, sem botão.
const SELOS = {
  chicote: { nome: `Chicote Sagrado`, txt: `A cada 4 ataques, um chicote estala dos dois lados.`, ico: [`poder`, 15] },
  aguabenta: { nome: `Água Benta`, txt: `Deslizar e beber um frasco deixam fogo azul no chão.`, ico: [`poder`, 16] },
  morcegos: { nome: `Enxame de Morcegos`, txt: `Quem cai pode soltar um morcego que caça outro inimigo e cura você.`, ico: [`poder`, 17] },
  pacto: { nome: `Pacto de Sangue`, txt: `+15% de dano, e cada habilidade usada cura 3% da vida.`, ico: [`glyph`, 8] },
  ampulheta: { nome: `Relógio de Areia`, txt: `As habilidades recarregam 20% mais rápido.`, ico: [`bossrelic`, 0] },
};
// Corpo que cada tipo de inimigo veste aqui dentro. A luta é a do tipo; muda só o desenho.
const CORPO = { soldier: `ogro`, goblin: `lobisomem`, rat: `cao`, slime: `sapo`, shooter: `encapuzado`, flyingeye: `olhorubro` };
const corpoDe = (tipo, s) => (tipo === `flyingeye` && (s.area === 3 || s.area === 6) ? `espectro` : tipo === `bat` && s.id === `ameia` ? `corvo` : CORPO[tipo]);
// Cenário: cada ala tem um fundo, e algumas salas têm o seu. `ALA` troca a cor dos ladrilhos (linhas de ladrilhos.png; 5 = caverna).
const FUNDO = { 1: `nobre`, 2: `nobre`, 3: `vitral`, 4: `nobre`, 5: `gruta`, 6: `nobre` },
  FUNDO_SALA = { portao: `tarde`, relicario: `vitral`, ameia: `nuvens`, poco: `gruta`, rio: `sangue`, tesouro: `ouro`, mirante: `noite`, ponte: `noite`, antecamara: `vitral`, trono: `vitral` },
  ALA = { poco: 5, mirante: 4, portao: 2 };
// Moradores: quem é e o que diz. `f` é o que o herói já fez.
const FALAS = {
  moca: { nome: `Lavadeira`, txt: (f) => (f(`fim`) ? `Hoje o sol nasceu do lado certo. Foi você?` : f(`chefe-caiu:armadura`) ? `O barulho de ferro parou. Agora escuto asas, à noite.` : [`Meu lençol sumiu do varal. Está servindo de cortina lá em cima.`, `Quebre os braseiros quando passar: as armas secundárias vivem deles.`]) },
  chapeu: { nome: `Caçador Cansado`, txt: (f) => (f(`fim`) ? `Uma noite inteira de silêncio. Obrigado.` : f(`tem:nevoa`) ? `O Ancião dorme na cripta, a oeste do poço. Ele voa: espere o mergulho e bata quando ele cansar.` : [`Cacei aqui por vinte anos. O Conde some e aparece nas suas costas.`, `Parede com cor diferente? Bata nela.`]) },
  ferreiro: { nome: `Ferreiro Perdido`, txt: (f) => (f(`chefe:castelo`) ? `Essa chave está pingando. A porta dela fica no Mirante da Lua.` : [`Desci atrás do meu cachorro. Voltei correndo dele.`, `Para o oeste ficam os mortos. Leve frascos cheios.`]) },
};
// Cor de cada ala: tijolo, fundo e nome no mapa.
const COR = { 1: 0x9a8f9c, 2: 0x8f86a8, 3: 0xa88a6c, 4: 0x7f93b8, 5: 0x86936c, 6: 0xb0606a };

export function criaCastelo(G, base) {
  const { AvSim, AvCena } = base,
    { op, sp, ch, PIXEL, TOQUE, mixHex, setMask, perspectiva, GLYPH } = G;

  class CasteloSim extends AvSim {
    salas = SALAS;
    // ===== Entrada =====
    comeca() {
      ((this.mortos ??= {}), (this.raioMundo = 4000), setMask(null));
      if (this.sala) return this.entra(this.sala.id, this.corpo);
      this.voltaAoPonto();
      if (!this.flag(`intro`)) (this.marca(`intro`), this.diz(`Castelo Carmesim`, [`O castelo sobe da terra uma vez por século. Quando o relógio dele parar de bater, a cidade é a próxima sala.`, TOQUE ? `Pular, Deslizar e Atacar ficam à direita. Segure Pular para ir mais alto.` : `Espaço pula, Shift desliza, J ou clique ataca. Segurar W mira para cima; S no ar golpeia para baixo e quica.`]));
    }
    get area() {
      return this.sala?.area ?? 1;
    }
    get lugar() {
      return `castelo`;
    }
    get nomeSala() {
      return this.sala?.nome ?? this.def.nome;
    }
    get nomeLugar() {
      return `Castelo Carmesim`;
    }
    voltaAoPonto() {
      this.mortos = {};
      let p = this.s.ponto ?? { id: `portao`, x: 7.5 * TILE, y: 14 * TILE };
      this.descansa();
      this.entra(p.id, p, { corte: !0 });
    }
    entra(id, ponto, { de = null, corte = !1 } = {}) {
      let t = SALAS[id],
        p = this.player,
        c = this.corpo;
      this.limpaCampo();
      ((this.carga = null), (this.esmaga = 0));
      ((this.sala = t), (this.tempoSala = 0), (this.lutando = !1), (this.s.visto[id] = 1));
      this.montaCoisas();
      this.refazGrade();
      let vy = de === `s` ? 0 : de ? (c?.vy ?? 0) : 0;
      this.corpo = { x: ponto.x, y: ponto.y, vy: Math.min(vy, 200), chao: de === `s`, meia: FIS.meia, alto: FIS.alto, desliza: 0, lado: 0, olha: c?.olha ?? 1, seguro: { x: ponto.x, y: ponto.y } };
      ((p.x = this.corpo.x), (p.y = this.corpo.y), (p.kbX = p.kbY = 0), (p.dashTimer = 0), (p.invuln = Math.max(p.invuln, 0.6)));
      for (let g of [...this.allies, ...this.soulAllies, ...this.soulMinions]) ((g.x = p.x), (g.y = p.y));
      this.povoa(de);
      ((this.para = de ? 0.14 : 0.12), this.push({ type: `av-sala`, de, corte }));
      this.guarda();
    }
    montaCoisas() {
      let f = this.s.flags;
      this.coisas = [];
      for (let d of this.sala.objs) {
        if (d.k === `chefe`) continue;
        let o = { ...d, x: (d.c + 0.5) * TILE, y: (d.l + 1) * TILE, alto: 30 };
        if (d.k === `bau`) ((o.flag = `bau:${d.id}`), (o.aberto = !!f[o.flag]));
        if (d.k === `falsa`) ((o.flag = `fim:${d.id}`), (o.h ??= 4));
        if (d.k === `dom` && f[`tem:${d.dom}`]) continue;
        if (o.flag && d.k !== `bau` && d.k !== `alavanca` && f[this.flagDe(o)]) continue;
        d.k === `alavanca` && (o.lig = !!f[this.flagDe(o)]);
        this.coisas.push(o);
      }
      this.moveis = this.sala.moveis.map((m) => ({ m, ...movelEm(m, 0) }));
    }
    flagDe(o) {
      return o.k === `alavanca` || o.k === `grade` ? `alav:${o.flag}` : o.k === `porta` ? `porta:${o.flag}` : o.flag;
    }
    refazGrade() {
      let vivos = new Set(this.coisas.map((o) => o.id)),
        some = new Set(this.coisas.filter((o) => o.some).map((o) => o.id));
      this.grade = montaGrade(this.sala, (o) => vivos.has(o.id) && !some.has(o.id));
      // durante a luta de chefe as passagens ficam fechadas
      if (this.lutando)
        for (let e of this.sala.saidas) {
          let c = e.lado === `o` ? 0 : this.sala.cols - 1;
          if (e.lado === `o` || e.lado === `l`) for (let l = e.cel * CH + 10; l < e.cel * CH + 14; l++) this.grade[l][c] = 1;
        }
    }
    povoa() {
      let t = this.sala,
        c = t.objs.find((o) => o.k === `chefe`);
      if (c && !this.flag(`chefe-caiu:${c.chefe}`)) return void (this.esperaChefe = c);
      this.esperaChefe = null;
      if (c) return void (this.flag(`premio:${c.chefe}`) || this.poePremio(CHEFES[c.chefe === `conde` ? `fera` : c.chefe], t.W / 2));
      if (this.prova?.[0] === t.id) {
        // no lugar do monstro que anda mais perto do meio da sala: chão que se alcança
        let d = t.mons.filter((d) => !VOA.has(d.tipo)).sort((a, b) => Math.abs((a.c + 0.5) * TILE - t.W / 2) - Math.abs((b.c + 0.5) * TILE - t.W / 2))[0],
          q = this.poeGuardiao(this.prova[1], `soldier`, d ? (d.c + 0.5) * TILE : t.W / 2, d ? (d.l + 1) * TILE - 0.01 : this.chaoEm(t.W / 2, TILE * 2) - 0.01, { skin: this.prova[3] ?? corpoDe(`soldier`, t) });
        q && this.preparaCorpo(q);
      }
      let m = this.mortos[t.id];
      if (m !== undefined && this.s.tempo - m < 60) return;
      for (let d of t.mons) {
        let q = this.poe(d.tipo, (d.c + 0.5) * TILE, (d.l + 1) * TILE - (VOA.has(d.tipo) ? 14 : 0.01), { ...(d.forte ? { hp: 6, dano: 1.35, vel: 1.15 } : {}), skin: corpoDe(d.tipo, t) });
        if (!q) continue;
        this.preparaCorpo(q);
        d.forte && ((q.forte = !0), (q.elite = `blindado`));
      }
    }
    preparaCorpo(m) {
      ((m.voa = VOA.has(m.archetype)), (m.meia = Math.min(14, m.radius)), (m.alto = m.voa ? 24 : 40), (m.vy = 0), (m.okX = m.x), (m.okY = m.y), (m.dorme = !0), (m.rumo = this.rng.next() < 0.5 ? -1 : 1), (m.chao = !1));
    }
    chamaChefe(k, x, y) {
      let d = CHEFES[k],
        b = this.poeChefe({ ...d, servo: `bat` }, x, y);
      ((b.minionTipo = `bat`), (b.d = d), (b.voa = !!d.voa), (b.meia = 24), (b.alto = 74), (b.vx = b.vy = 0), (b.okX = x), (b.okY = y));
      ((this.lutando = !0), this.refazGrade());
      return b;
    }
    chefeCaiu(b) {
      let d = b.d,
        k = 1 + 0.5 * (this.s.ciclo - 1);
      for (let m of this.enemies) m.active && !m.isBoss && m.horde && ((m.active = !1), this.aliveEnemies--);
      if (d.id === `conde`)
        return this.diz(`Conde Carmesim`, [`"Bonito. Agora sem as boas maneiras."`], { fim: () => ((b = this.chamaChefe(`fera`, b.x, b.y)), (this.player.invuln = 1.5), this.solta(`vida`, b.x, b.y), this.solta(`vida`, b.x, b.y)) });
      this.marca(`chefe-caiu:${d.id === `fera` ? `conde` : d.id}`);
      ((this.lutando = !1), this.refazGrade());
      this.reward(b.x, b.y, `coin`, Math.round(d.moedas * k));
      this.reward(b.x, b.y - 20, `xp`, Math.round(130 * this.area));
      for (let i = 0; i < 4; i++) this.solta(`vida`, b.x, b.y - 20);
      (this.poePremio(d, b.x), this.guarda());
    }
    // O prêmio espera na sala até ser pego, mesmo que o jogador saia ou feche o jogo.
    poePremio(d, x) {
      this.coisas.push({ k: `premio`, id: `premio`, x: Math.max(80, Math.min(this.sala.W - 80, x)), y: 14 * TILE, tem: d.da, d, alto: 34 });
    }
    spawnMinion(boss) {
      if (this.enemies.reduce((n, m) => n + (m.active && m.horde ? 1 : 0), 0) >= 3) return;
      let m = this.poe(`bat`, Math.max(60, Math.min(this.sala.W - 60, boss.x + (this.rng.next() - 0.5) * 220)), 150 + this.rng.next() * 80, { hp: 0.6, dano: 0.7 });
      m && (this.preparaCorpo(m), (m.horde = !0), (m.dorme = !1));
    }
    // ===== Herói =====
    fit(o) {
      let s = this.sala;
      if (!s) return o;
      if (o === this.player) {
        // habilidades que jogam o herói para a frente param na parede
        let c = this.corpo,
          d = o.x - c.x;
        (empurra(c, d, 0, this.grade), (o.x = c.x), (o.y = c.y));
        return o;
      }
      ((o.x = Math.max(24, Math.min(s.W - 24, o.x))), (o.y = Math.max(70, Math.min(s.H - 40, o.y))));
      return o;
    }
    updatePlayer(e, t) {
      let p = this.player,
        c = this.corpo,
        n = Math.max(1, Math.ceil(e / 0.017)),
        vel = op.speed * this.mods.speedMult * this.passada * (this.boons.pressa > 0 ? 1.35 : 1),
        x = Math.abs(t.moveX) > 0.3 ? Math.sign(t.moveX) : 0,
        baixo = t.moveY > 0.5;
      ((p.invuln = Math.max(0, p.invuln - e)), (p.dashCooldown = Math.max(0, p.dashCooldown - e)));
      x && c.desliza <= 0 && (c.olha = x);
      if (t.dash && p.dashCooldown <= 0 && c.desliza <= 0) {
        ((c.desliza = FIS.dashT), (c.dirDash = c.olha), (p.dashTimer = FIS.dashT), (p.invuln = Math.max(p.invuln, FIS.dashT + 0.05)));
        p.dashCooldown = op.dashCooldown * 0.6 * this.mods.dashCooldownMult;
        this.addEffect({ kind: `burst`, x: p.x, y: p.y, radius: 24, life: 0.2, color: this.flag(`tem:nevoa`) ? 0x9fc8ff : this.weapon.color });
        this.pingaAgua();
      }
      // a pancada empurra para trás e levanta um pouco
      if (Math.abs(p.kbX) > 60 && !p.levou) ((p.levou = !0), (c.vy = Math.min(c.vy, -190)), (c.quique = !0));
      Math.abs(p.kbX) < 20 && (p.levou = !1);
      for (let i = 0; i < n; i++) {
        let dt = e / n;
        for (let m of this.moveis) {
          let q = movelEm(m.m, this.tempoSala + dt * i),
            em = c.movel === m;
          em && c.chao && (empurra(c, q.x - m.x, 0, this.grade), (c.y = q.y));
          ((m.x = q.x), (m.y = q.y));
        }
        let r = passoHeroi(c, { x, pula: !!t.pula || c.quique, pulou: !!t.pulou && i === 0, desce: baixo, dash: !1 }, dt, this.grade, { asas: this.flag(`tem:asas`), nevoa: this.flag(`tem:nevoa`) }, this.moveis, vel);
        r.pulou === 2 && this.addEffect({ kind: `burst`, x: c.x, y: c.y + 8, radius: 26, life: 0.25, color: 0xcfe8ff });
        p.kbX && empurra(c, p.kbX * dt * 0.7, 0, this.grade);
      }
      p.kbX *= Math.exp(-9 * e);
      p.kbY = 0;
      p.dashTimer = c.desliza > 0 ? c.desliza : 0;
      ((p.x = c.x), (p.y = c.y), (p.facingX = c.olha), (p.facingY = 0));
      if (t.moveY < -0.5) ((p.facingY = -1), (p.facingX = x));
      else if (baixo && !c.chao) ((p.facingX = 0), (p.facingY = 1));
      if (c.chao && !c.movel && this.firme(c)) c.seguro = { x: c.x, y: c.y };
      // sangue fervente no fundo dos fossos
      if (celula(this.grade, c.x, c.y + 2) === 3 || c.y > this.sala.H + 60 || celula(this.grade, c.x, c.y - 2) === 3) this.queima();
      this.mods.regen > 0 && p.hp > 0 && p.hp < this.maxHp && this.healPlayer(this.maxHp * this.mods.regen * e);
      this.leechPool = Math.min(this.maxHp * 0.03, this.leechPool + this.maxHp * 0.03 * e);
      this.saiDaSala();
    }
    firme(c) {
      return [-20, 20].every((d) => [1, 2].includes(celula(this.grade, c.x + d, c.y + 4))) && !this.coisas.some((o) => o.k === `fragil` && Math.abs(o.x + (o.w / 2 - 0.5) * TILE - c.x) < o.w * 18 && Math.abs(o.y - TILE - c.y) < 8);
    }
    queima() {
      let p = this.player,
        c = this.corpo;
      ((c.x = p.x = c.seguro.x), (c.y = p.y = c.seguro.y), (c.vy = 0), (c.desliza = 0));
      this.addEffect({ kind: `burst`, x: p.x, y: p.y, radius: 40, life: 0.35, color: 0xff5a4a });
      let d = Math.round(this.maxHp * 0.1);
      ((p.hp = Math.max(1, p.hp - d)), (p.invuln = 1));
      this.push({ type: `health`, current: p.hp, max: this.maxHp });
      this.push({ type: `ferido`, k: 0.1 });
    }
    saiDaSala() {
      if (this.lutando || this.ended) return;
      let q = passagem(this.sala, this.corpo);
      if (!q) return;
      this.aliveEnemies <= 0 && this.mortos[this.sala.id] === undefined && (this.mortos[this.sala.id] = this.s.tempo);
      this.vai = q;
    }
    // ===== Ataque =====
    fireWeapon(eco = 1) {
      let p = this.player,
        baixo = p.facingY > 0.5;
      this.golpeBaixo = baixo && this.weapon.kind !== `bolt`;
      let ok = super.fireWeapon(eco);
      ok && this.corta();
      ok && this.s.dom.chicote && !this.ecoando && (this.nGolpes = (this.nGolpes ?? 0) + 1) % 4 === 0 && this.estala();
      this.golpeBaixo = !1;
      ok && !this.ecoando && Math.abs(p.facingX) > 0.4 && (this.corpo.olha = Math.sign(p.facingX));
      return ok;
    }
    // ===== Selos =====
    estala() {
      let p = this.player,
        r = 165;
      for (let angle of [0, Math.PI]) this.addEffect({ kind: `corrente`, x: p.x, y: p.y, angle, radius: r, life: 0.2, color: 0xffe0a0 });
      for (let m of this.near(p.x, p.y, r)) Math.abs(m.y - p.y) < 60 && this.damageEnemy(m, this.hitPower * 1.1, p.x, p.y);
    }
    pingaAgua() {
      let p = this.player;
      this.s.dom.aguabenta && this.addZona({ tipo: `bento`, amigo: !0, x: p.x, y: p.y, r: 58, t: 2.5, dano: this.hitPower * 0.35 });
    }
    bebeu() {
      this.pingaAgua();
    }
    // Aliados das almas flutuam até o alvo e, sem ninguém para enfrentar, descem para o chão.
    tickSouls(e) {
      super.tickSouls(e);
      if (!this.sala) return;
      let luta = this.aliveEnemies > 0;
      for (let o of [...this.soulAllies, ...this.soulMinions]) {
        o.y = Math.min(o.y, this.sala.H - 64);
        luta || (o.y += ((this.chaoEm(o.x, o.y - 4) ?? o.y) - o.y) * Math.min(1, 7 * e));
      }
    }
    killEnemy(m) {
      super.killEnemy(m);
      m.marca > this.elapsed && (this.cds.marca = 0);
      this.s.dom.morcegos && this.rng.next() < 0.4 && this.nearestEnemy(m.x, m.y, 420) && this.tiroAliado(m, this.rng.next() * 6.28, 260, this.hitPower * 1.2, 11, 3, `morcego`, { homing: 5, alvo: null, cura: 0.02 });
    }
    // ===== Habilidades de classe =====
    // Primeiro chão ou plataforma de cima para baixo, a partir de `y`.
    chaoEm(x, y) {
      for (let l = Math.floor(y / TILE); l < this.sala.lins; l++) if ([1, 2].includes(celula(this.grade, x, (l + 0.5) * TILE))) return l * TILE;
      return null;
    }
    // `k` já traz o dano do herói e o nível da habilidade.
    habilidade(id, k) {
      let p = this.player,
        c = this.corpo,
        l = c.olha,
        frente = l > 0 ? 0 : Math.PI,
        burst = (radius, color, x = p.x, y = p.y - 20) => this.addEffect({ kind: `burst`, x, y, radius, life: 0.4, color }),
        fere = (r, d, faz) => this.near(p.x, p.y, r).map((m) => (faz?.(m), this.damageEnemy(m, d, p.x, p.y), m)),
        perto = (r) => this.near(p.x, p.y, r).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));
      switch (id) {
        case `ariete`:
          ((c.desliza = 0.3), (c.dirDash = l), (p.invuln = Math.max(p.invuln, 0.45)), (this.carga = { t: 0.34, ja: new Set(), k: k * 2.6 }));
          burst(40, 0xffd08a);
          break;
        case `galopada`:
          this.comecaCarga(1.3, (k * 2.4) / this.hitPower);
          burst(50, 0xcfe0ff);
          break;
        case `empinar`:
          this.empina(130, k * 2.3, 1.4, 3, 0.05);
          break;
        case `lancas`:
          for (let i = 0; i < 3; i++) this.agenda(i * 0.12, () => this.tiroAliado({ x: p.x, y: p.y - 6 - i * 12 }, frente, 620, k * 1.5, 16, 1.1, `cristal`, { fura: new Set(), passa: !0 }));
          break;
        case `muralha`:
          this.buffs.guard = Math.max(this.buffs.guard, 4);
          for (let i = 0; i < 4; i++)
            this.agenda(0.05 + i, () => {
              this.addEffect({ kind: `poder`, fr: `santo`, x: p.x, y: p.y, radius: 115, life: 0.4, color: 0xffffff });
              fere(115, k * 0.9, (m) => m.isBoss || (m.kbX += Math.sign(m.x - p.x) * 320));
            });
          break;
        case `quebrachao`:
          ((this.esmaga = k), c.chao || (c.vy = 900));
          break;
        case `roda`:
          this.whirls.push({ o: p, left: 2.2, tick: 0, k: (0.95 * k) / this.hitPower, r: 112 });
          break;
        case `gemeas`:
          for (let g of [0, Math.PI]) this.tiroAliado(p, g, 480, k * 1.7, 26, 1.5, `lamina`, { fura: new Set(), volta: 0.95, passa: !0 });
          break;
        case `colheita`: {
          let q = perto(240);
          if (!q.length) return !1;
          for (let m of q) (this.addEffect({ kind: `bolt`, x: m.x, y: m.y, x2: p.x, y2: p.y, life: 0.3, color: 0xc08aff }), this.damageEnemy(m, k * 1.7, p.x, p.y));
          this.healPlayer(this.maxHp * 0.045 * Math.min(5, q.length));
          burst(70, 0xc08aff);
          break;
        }
        case `orbe`: {
          let ja = new Set(),
            q = this.tiroAliado(p, frente, 135, k * 0.75, 34, 3.2, `arcano`, { fura: ja, passa: !0 });
          for (let i = 1; i < 11; i++) this.agenda(i * 0.3, () => q?.active && q.fura === ja && ja.clear());
          break;
        }
        case `anel`:
          this.addEffect({ kind: `poder`, fr: `frio`, x: p.x, y: p.y, radius: 175, life: 0.5, color: 0xffffff });
          fere(175, k * 1.5, (m) => this.stun(m, 2));
          break;
        case `raios`:
        case `juizo`: {
          let q = perto(id === `raios` ? 520 : 460).slice(0, 5);
          if (!q.length) return !1;
          q.forEach((m, i) =>
            this.agenda(0.05 + i * 0.1, () => {
              if (!m.active) return;
              let color = id === `raios` ? 0x9fd8ff : 0xffe08a;
              this.addEffect({ kind: `fenda`, x: m.x, y: 64, angle: Math.PI / 2, len: Math.max(40, m.y - 64), w: 14, life: 0.3, color });
              burst(46, color, m.x, m.y - 10);
              for (let o of this.near(m.x, m.y, 34)) this.damageEnemy(o, k * (o === m ? 2.3 : 1), m.x, m.y);
            }),
          );
          break;
        }
        case `cruzes`:
          for (let i = 0; i < 4; i++) this.tiroAliado(p, (i * Math.PI) / 2, 430, k * 1.4, 22, 1.4, `santo`, { fura: new Set(), volta: 0.85, passa: !0 });
          break;
        case `bencao`:
          (this.healPlayer(this.maxHp * 0.25), (this.buffs.guard = Math.max(this.buffs.guard, 4)), burst(90, 0xffe08a));
          break;
        case `espinhos`:
          for (let i = 0; i < 7; i++) {
            let x = p.x + l * (40 + i * 44),
              y = this.chaoEm(x, p.y - 20);
            if (celula(this.grade, x, p.y - 20) === 1) break;
            y !== null && Math.abs(y - p.y) < 130 && this.addHazard(null, { shape: `circle`, friendly: !0, raiz: !0, prende: 1.3, x, y: y - 6, r: 38, t: 0.08 + i * 0.07, dmg: k * 1.5, color: 0x8fce5a });
          }
          break;
        case `enxame`:
          for (let i = 0; i < 6; i++) this.tiroAliado(p, -Math.PI / 2 + (i - 2.5) * 0.4, 300, k * 0.85, 11, 2.6, `fada`, { homing: 7, alvo: null });
          break;
        case `seiva`:
          for (let i = 0; i < 6; i++) this.agenda(i, () => (this.healPlayer(this.maxHp * 0.055), burst(34, 0x8fe08a)));
          fere(110, k * 0.8, (m) => this.stun(m, 1.6));
          break;
        case `leque`:
          for (let i = -3; i < 4; i++) this.tiroAliado(p, frente + i * 0.13, 580, k * 0.95, 9, 0.75, `flecha`);
          break;
        case `salto`:
          ((c.vy = -640), (c.quique = !0), (c.chao = !1), (p.invuln = Math.max(p.invuln, 0.7)));
          for (let j = 0; j < 3; j++) this.agenda(0.18 + j * 0.13, () => { for (let i = -2; i < 3; i++) this.tiroAliado(p, Math.PI / 2 + i * 0.27, 520, k * 0.9, 10, 0.9, `flecha`); });
          break;
        case `marca`: {
          let q = perto(460),
            m = q.find((x) => x.isBoss) ?? q.find((x) => Math.sign(x.x - p.x) === l) ?? q[0];
          if (!m) return !1;
          ((m.marca = this.elapsed + 8), this.damageEnemy(m, k, p.x, p.y), burst(50, 0xff5a5a, m.x, m.y - 20));
        }
      }
    }
    tickClasse(e) {
      let p = this.player,
        c = this.corpo,
        q = this.carga;
      if (q) {
        for (let m of this.near(p.x, p.y, 44)) {
          if (q.ja.has(m)) continue;
          (q.ja.add(m), this.stun(m, 1.3), m.isBoss || (m.kbX += c.olha * 260), this.damageEnemy(m, q.k, p.x - c.olha * 20, p.y));
        }
        (q.t -= e) <= 0 && (this.carga = null);
      }
      if (this.esmaga && c.chao) {
        let k = this.esmaga;
        this.esmaga = 0;
        this.push({ type: `shake`, power: 0.008 });
        this.addEffect({ kind: `quake`, x: p.x, y: p.y, radius: 95, r0: 0, shape: `circle`, life: 0.35, color: 0xffc070 });
        for (let m of this.near(p.x, p.y, 90)) (this.stun(m, 0.8), this.damageEnemy(m, k * 2, p.x, p.y));
        for (let g of [0, Math.PI]) this.tiroAliado(p, g, 430, k * 1.6, 22, 0.8, `onda`, { fura: new Set() });
      }
    }
    quica() {
      let c = this.corpo;
      c.chao || ((c.vy = -440), (c.quique = !0), (c.pulo2 = !1));
    }
    damageEnemy(m, d, x, y, o) {
      this.golpeBaixo && m.y > this.player.y - 10 && this.quica();
      m.dorme = !1;
      m.marca > this.elapsed && (d *= 1.4);
      return super.damageEnemy(m, d, x, y, o);
    }
    corta() {
      let p = this.player,
        w = this.weapon,
        r = w.kind === `bolt` ? 60 : Math.min(150, w.range * this.mods.rangeMult),
        g = Math.atan2(p.facingY, p.facingX);
      for (let o of [...this.coisas]) {
        if (o.some || !this.quebravel(o)) continue;
        let dx = o.x - p.x,
          dy = Math.max(o.y - (o.h ?? 1) * TILE + 16, Math.min(o.y - 16, p.y - 20)) - (p.y - 20),
          d = Math.hypot(dx, dy);
        if (d - 18 > r) continue;
        if (w.kind !== `sweep` && d > 34 && Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - g), Math.cos(Math.atan2(dy, dx) - g))) > (w.kind === `lash` ? 0.55 : 1.15)) continue;
        this.golpeia(o);
      }
    }
    quebravel(o) {
      return o.k === `vela` || o.k === `falsa` || o.k === `alavanca`;
    }
    golpeia(o) {
      if (o.k === `alavanca`) return this.puxa(o);
      this.golpeBaixo && this.quica();
      if (o.k === `falsa`) {
        o.dano = (o.dano ?? 0) + 1;
        this.addEffect({ kind: `burst`, x: o.x, y: o.y - 40, radius: 30, life: 0.25, color: 0xc8b8a0 });
        if (o.dano < 3) return;
        this.marca(o.flag);
        this.coisas.splice(this.coisas.indexOf(o), 1);
        (this.refazGrade(), this.push({ type: `shake`, power: 0.008 }), this.push({ type: `notice`, text: `A parede era falsa` }), this.guarda());
        return;
      }
      o.some = 25;
      this.addEffect({ kind: `burst`, x: o.x, y: o.y - 20, radius: 28, life: 0.25, color: 0xffb060 });
      let a = this.rng.next() / this.mods.luck;
      if (a < 0.14) this.solta(`vida`, o.x, o.y - 16);
      else if (a < 0.62) this.solta(`carga`, o.x, o.y - 16);
      else if (a < 0.985) this.solta(`moeda`, o.x, o.y - 16, this.valorMoeda());
      else this.grantDrop(this.dropTier(), o.x, o.y);
    }
    // Item solto cai até o chão.
    assenta(i, e) {
      i.q = Math.min(420, (i.q ?? -60) + 700 * e);
      let v = celula(this.grade, i.x, i.y + i.q * e);
      v === 1 || v === 2 || v === 3 ? (i.q = 0) : (i.y += i.q * e);
      ((i.vy = 0), celula(this.grade, i.x + i.vx * e, i.y - 6) === 1 && (i.vx = 0));
    }
    bateParede(n) {
      let y = n.y - 22;
      if (!n.hostile)
        for (let o of this.coisas)
          if (!o.some && this.quebravel(o) && o.k !== `alavanca` && Math.abs(n.x - o.x) < 20 + n.radius && y < o.y + 6 && y > o.y - (o.h ?? 1) * TILE - 10) {
            this.golpeia(o);
            return !n.fura;
          }
      if (n.passa) return n.y > this.sala.H + 40;
      let v = celula(this.grade, n.x, n.bento ? n.y : y);
      if (n.bento && (v === 1 || v === 2 || v === 3)) {
        this.addZona({ tipo: `fogo`, amigo: !0, x: n.x, y: Math.floor(n.y / TILE) * TILE, r: 62 * this.mods.area, t: 3, dano: n.damage });
        this.addEffect({ kind: `burst`, x: n.x, y: n.y, radius: 60, life: 0.3, color: 0x8fd0ff });
        return !0;
      }
      return v === 1 && !n.homing;
    }
    trocaFerramenta() {
      let l = NARM.filter((a) => this.flag(`arma:${a}`));
      l.length && (this.s.ferramenta = l[(l.indexOf(this.s.ferramenta) + 1) % l.length]);
    }
    usaFerramenta() {
      let k = this.s.ferramenta,
        a = ARMAS[k],
        p = this.player,
        l = this.corpo.olha;
      if (!a || this.elapsed < (this.podeArma ?? 0)) return;
      if (this.s.cargas < a.custo) return void this.push({ type: `notice`, text: `Faltam cargas: quebre os braseiros` });
      ((this.s.cargas -= a.custo), (this.podeArma = this.elapsed + 0.32), (p.attackId = (p.attackId || 0) + 1));
      let d = this.hitPower,
        lado = l > 0 ? 0 : Math.PI;
      if (k === `faca`) this.tiroAliado(p, lado, 620, d * 1.4, 10, 0.9, `flecha`);
      else if (k === `machado`) this.tiroAliado(p, -Math.PI / 2 + l * 0.42, 620, d * 2.4, 20, 1.6, `lamina`, { fura: new Set(), peso: 1250, passa: !0 });
      else if (k === `bento`) this.tiroAliado({ x: p.x, y: p.y - 20 }, lado - l * 0.5, 330, d * 0.8, 8, 1.6, `frio`, { peso: 900, bento: !0 });
      else this.tiroAliado(p, lado, 470, d * 1.7, 22, 1.5, `santo`, { fura: new Set(), volta: 0.95, passa: !0 });
    }
    // ===== Inimigos =====
    moveEnemy(m, dx, dy, r) {
      let p = this.player;
      if (m.dorme) {
        if (Math.abs(m.x - p.x) < 330 && Math.abs(m.y - p.y) < 150) m.dorme = !1;
        else if (m.voa) return void (m.y += Math.sin(this.elapsed * 2 + m.x) * 0.4);
        else {
          (this.beirada(m, m.rumo) || m.bateu) && (m.rumo *= -1);
          m.x += m.rumo * r * 0.4;
          return;
        }
      }
      if (m.voa) return void ((m.x += dx * r), (m.y += (dy + Math.sin(this.elapsed * 3 + m.maxHp) * 0.7) * r));
      let s = Math.sign(p.x - m.x) * (Math.sign(dx) === Math.sign(p.x - m.x) ? 1 : -1),
        atira = G.ip[m.archetype].kind !== `melee`;
      if (!atira && Math.abs(p.x - m.x) < 10) return;
      if (this.beirada(m, s) && p.y <= m.y + 10) return;
      m.x += s * r * (atira ? Math.abs(dx) : 1);
      m.bateu && m.chao && p.y < m.y + 8 && (m.vy = -470);
    }
    beirada(m, s) {
      return m.chao && ![1, 2].includes(celula(this.grade, m.x + s * (m.meia + 8), m.y + 6));
    }
    // Gravidade e parede para todo mundo, depois que a simulação moveu cada um.
    tickCorpos(e) {
      for (let m of this.enemies) {
        if (!m.active || m.isBoss) continue;
        m.okX === undefined && this.preparaCorpo(m);
        let dx = m.x - m.okX,
          dy = m.voa ? m.y - m.okY : 0;
        ((m.x = m.okX), (m.y = m.okY));
        if (m.voa) empurra(m, Math.max(-30, Math.min(30, dx)), Math.max(-30, Math.min(30, dy)), this.grade, { desce: !0 });
        else {
          m.vy = Math.min(560, m.vy + FIS.g * e);
          let t = empurra(m, Math.max(-30, Math.min(30, dx)), m.vy * e, this.grade);
          ((m.bateu = !!t.lado), (m.chao = t.chao), (t.chao || t.teto) && (m.vy = 0));
          if (celula(this.grade, m.x, m.y + 2) === 3 || m.y > this.sala.H) ((m.semPremio = !0), this.killEnemy(m));
        }
        ((m.okX = m.x), (m.okY = m.y));
      }
      for (let q of this.projectiles) q.active && q.peso && (q.vy += q.peso * e);
    }
    // ===== Chefes =====
    updateBoss(b, e) {
      let a = b.ai,
        p = this.player,
        dt = e * (this.buffs.timeStop > 0 ? 0.25 : b.chill > 0 ? 0.7 : 1) * (a.enraged ? 1.25 : 1);
      ((a.life += e), (a.touch = Math.max(0, a.touch - e)));
      a.life > 150 && !a.enraged && ((a.enraged = !0), this.push({ type: `boss-enrage`, name: b.bossName }));
      let ph = a.marcas.filter((k) => b.hp <= b.maxHp * k).length;
      if (ph > a.phase) {
        a.phase = ph;
        this.hazards = this.hazards.filter((h) => h.src !== b);
        this.estado(b, `roar`, 1.1);
        ((b.vx = 0), (b.nomeGolpe = null));
        this.addEffect({ kind: `burst`, x: b.x, y: b.y, radius: 120, life: 0.5, color: this.bossGlow(b) });
        this.push({ type: `boss-phase`, phase: ph + 1, name: b.bossName });
      }
      a.t -= dt;
      let dx = p.x - b.x,
        perto = Math.abs(dx) < b.radius + 12 && Math.abs(p.y - 20 - (b.y - 34)) < 58;
      if (a.state === `chase`) {
        b.face = dx < 0 ? -1 : 1;
        if (b.voa) {
          // paira na altura do alto da sala, balançando
          let ax = p.x + Math.sin(a.life * 0.9) * 190,
            ay = 190 + Math.sin(a.life * 2.1) * 36;
          ((b.vx += (ax - b.x) * 2.4 * dt - b.vx * 1.6 * dt), (b.vy = (ay - b.y) * 2.2));
        } else b.vx = Math.abs(dx) > 90 ? b.face * b.speed * (1 + 0.15 * a.phase) : 0;
        a.t <= 0 && this.escolhe(b);
      } else if (a.state === `tele`) {
        (b.voa || (b.vx = 0), b.voa && ((b.vx *= 0.9), (b.vy *= 0.9)));
        a.t <= 0 && this.golpe(b);
      } else if (a.state === `act`) this.atua(b, dt);
      else {
        ((b.vx *= 0.8), b.voa && (b.vy = a.state === `rec` ? 60 : 0));
        a.t <= 0 && this.estado(b, `chase`, a.state === `roar` ? 0.3 : Math.max(0.25, 0.9 - 0.2 * a.phase));
      }
      // corpo
      b.voa || (b.vy = Math.min(700, b.vy + FIS.g * dt));
      let r = empurra(b, b.vx * dt, b.vy * dt, this.grade, { desce: b.voa || b.vy < 0 || a.desce });
      ((b.bateu = r.lado), (b.x = Math.max(50, Math.min(this.sala.W - 50, b.x))));
      b.voa && (b.y = Math.max(140, Math.min(14 * TILE - 4, b.y)));
      let caiu = r.chao && !b.chao;
      ((b.chao = r.chao), r.chao && !b.voa && (b.vy = 0));
      caiu && a.move === `salto` && a.state === `act` && this.pousa(b);
      ((b.kbX = b.kbY = 0), (b.okX = b.x), (b.okY = b.y));
      if (perto && a.touch <= 0 && (a.state === `act` || a.state === `chase`)) ((a.touch = 0.9), this.damagePlayer(b.damage * (a.state === `act` ? 1.1 : 0.55), b.x, b.y));
    }
    estado(b, k, t) {
      let a = b.ai;
      ((a.state = k), (a.t = a.tMax = t), (a.shots = 0));
      k === `chase` && ((a.move = null), (b.nomeGolpe = null));
    }
    escolhe(b) {
      let a = b.ai,
        l = Object.entries(b.d.golpes)
          .map(([k, v]) => [k, Array.isArray(v) ? (a.phase >= v[1] ? v[0] : 0) : v])
          .filter(([k, v]) => v && k !== a.last),
        n = this.rng.next() * l.reduce((s, [, v]) => s + v, 0),
        k = l.find(([, v]) => (n -= v) <= 0)?.[0] ?? l[0][0];
      ((a.last = a.move = k), (b.nomeGolpe = MOV[k].rot), (b.poseGolpe = [`investida`, `salto`, `mergulho`].includes(k) ? `attack` : `cast`));
      this.estado(b, `tele`, MOV[k].tele * (1 - 0.1 * a.phase));
      ((a.move = k), this.avisa(b, k));
    }
    avisa(b, k) {
      let p = this.player,
        t = b.ai.t,
        chao = 14 * TILE;
      if (k === `investida`) this.addHazard(b, { shape: `line`, x: b.x, y: b.y - 14, ang: b.face > 0 ? 0 : Math.PI, len: 460, w: 26, t, dmg: 0 });
      else if (k === `mergulho`) {
        b.alvo = Math.atan2(p.y - 30 - b.y, p.x - b.x);
        this.addHazard(b, { shape: `line`, x: b.x, y: b.y - 20, ang: b.alvo, len: 520, w: 24, t, dmg: 0 });
      } else if (k === `salto`) ((b.cai = Math.max(70, Math.min(this.sala.W - 70, p.x + this.player.vx * 0.3))), this.addHazard(b, { shape: `circle`, x: b.cai, y: chao, r: 62, t: t + 0.9, dmg: 0.9 }));
      else if (k === `colunas`) {
        let n = 3 + b.ai.phase,
          ini = this.rng.next() * 60 - 30;
        for (let i = 0; i < n; i++) this.addHazard(b, { shape: `line`, x: p.x + ini + (i - (n - 1) / 2) * 104, y: 64, ang: Math.PI / 2, len: this.sala.H - 128, w: 20, t: t + 0.55 + 0.13 * i, dmg: 1 });
      } else if (k === `nova`) this.addHazard(b, { shape: `circle`, x: b.x, y: b.y, r: 150, t: t + 0.05, dmg: 1.1 });
    }
    bola(b, x, y, ang, v, extra = {}) {
      let c = this.spawnProjectile(x, y, Math.cos(ang) * v, Math.sin(ang) * v, b.damage * 0.8, 9, 3.4, !0, this.bossGlow(b));
      c && Object.assign(c, { peso: 0, passa: !1 }, extra);
      return c;
    }
    golpe(b) {
      let a = b.ai,
        k = a.move,
        p = this.player,
        alvo = Math.atan2(p.y - b.y, p.x - b.x);
      this.estado(b, `act`, MOV[k].act);
      a.move = k;
      k === `investida` || (b.face = p.x < b.x ? -1 : 1);
      if (k === `investida`) b.vx = b.face * 610;
      else if (k === `mergulho`) ((b.vx = Math.cos(b.alvo) * 560), (b.vy = Math.sin(b.alvo) * 560));
      else if (k === `salto`) ((b.vy = -690), (b.vx = (b.cai - b.x) / 0.92), (b.chao = !1), (a.desce = !0));
      else if (k === `leque`) {
        let n = 5 + 2 * a.phase;
        for (let i = 0; i < n; i++) this.bola(b, b.x, b.y - 10, alvo + (i - (n - 1) / 2) * 0.24, 235);
      } else if (k === `foices`) for (let i = 0; i < 2 + a.phase; i++) this.bola(b, b.x, b.y - 30 - i * 26, alvo + (i - 1) * 0.7, 170, { homing: 1.3, life: 4.2, radius: 12 });
      else if (k === `invoca`) for (let i = 0; i < 2; i++) this.spawnMinion(b);
      else if (k === `nova`) for (let i = 0, n = 10 + 3 * a.phase; i < n; i++) this.bola(b, b.x, b.y - 16, (i / n) * 6.283, 200);
      else if (k === `some`) {
        // reaparece do outro lado do herói
        let lado = this.rng.next() < 0.7 ? -Math.sign(p.x - b.x || 1) * -1 : Math.sign(p.x - b.x || 1) * -1,
          x = Math.max(70, Math.min(this.sala.W - 70, p.x + lado * 230));
        this.addEffect({ kind: `burst`, x: b.x, y: b.y - 30, radius: 70, life: 0.4, color: this.bossGlow(b) });
        ((b.x = x), (b.y = 14 * TILE - 0.01), (b.vx = 0), (b.face = p.x < x ? -1 : 1));
        this.addEffect({ kind: `burst`, x: b.x, y: b.y - 30, radius: 70, life: 0.4, color: this.bossGlow(b) });
      }
    }
    atua(b, dt) {
      let a = b.ai,
        k = a.move,
        p = this.player,
        passou = a.tMax - a.t,
        fim = a.t <= 0;
      if (k === `investida`) (b.bateu && passou > 0.08 && ((fim = !0), this.push({ type: `shake`, power: 0.007 })), (b.vx = b.face * 610));
      else if (k === `mergulho`) (b.y >= 14 * TILE - 8 && (b.vy = 0), b.bateu && (fim = !0));
      else if (k === `salto`) fim = fim || (b.chao && passou > 0.2);
      else if (k === `chuva` && passou >= a.shots * 0.13) (a.shots++, this.bola(b, Math.max(50, Math.min(this.sala.W - 50, p.x + (this.rng.next() - 0.5) * 460)), 96, Math.PI / 2, 250 + 40 * a.phase));
      else if (k === `pilares` && a.shots < 3 + a.phase && passou >= a.shots * 0.36) (a.shots++, this.addHazard(b, { shape: `circle`, x: p.x + p.vx * 0.25, y: p.y, r: 54, t: 0.75, dmg: 1 }));
      else if (k === `some` && a.shots < 2 + a.phase && passou >= 0.3 + a.shots * 0.36) {
        let alto = a.shots % 2 ? 52 : 0;
        (a.shots++, this.bola(b, b.x + b.face * 26, b.y - alto, b.face > 0 ? 0 : Math.PI, 290), this.bola(b, b.x + b.face * 26, b.y - alto - 22, b.face > 0 ? 0 : Math.PI, 290));
      }
      [`investida`, `mergulho`, `salto`].includes(k) || b.voa || (b.vx *= 0.7);
      fim && ((a.desce = !1), this.estado(b, `rec`, MOV[k].rec * (1 - 0.12 * a.phase)), b.voa || (b.vx *= 0.3));
    }
    pousa(b) {
      this.push({ type: `shake`, power: 0.009 });
      this.addEffect({ kind: `quake`, x: b.x, y: b.y, radius: 80, r0: 0, shape: `circle`, life: 0.35, color: this.bossGlow(b) });
      for (let l of [-1, 1]) this.bola(b, b.x + l * 30, b.y, l > 0 ? 0 : Math.PI, 270, { radius: 12, life: 1.7 });
    }
    // ===== Quadro da sala =====
    tickSala(e) {
      let p = this.player,
        c = this.corpo;
      this.tickCorpos(e);
      this.tickClasse(e);
      for (let o of [...this.coisas]) {
        if (o.k === `vela` && o.some && (o.some -= e) <= 0) o.some = 0;
        else if (o.k === `fragil`) {
          let em = c.chao && Math.abs(c.y - (o.y - TILE)) < 6 && p.x > o.x - 24 && p.x < o.x + (o.w - 0.5) * TILE + 8;
          em && !o.treme && !o.some && (o.treme = 0.55);
          if (o.treme && (o.treme -= e) <= 0) ((o.treme = 0), (o.some = 2.6), this.refazGrade());
          else if (o.some && (o.some -= e) <= 0) ((o.some = 0), this.refazGrade());
        } else if (o.k === `pendulo`) {
          let g = Math.PI / 2 + 0.95 * Math.sin(this.tempoSala * 1.7 + o.fase),
            r = o.alt * TILE;
          ((o.px = o.x + Math.cos(g) * r), (o.py = o.l * TILE + Math.sin(g) * r));
          Math.hypot(o.px - p.x, o.py - (p.y - 22)) < 32 && this.damagePlayer(16 * this.escala.dano, o.px, o.py);
        }
      }
      if (this.esperaChefe && this.tempoSala > 0.5 && p.x > 90 && p.x < this.sala.W - 90) {
        let k = this.esperaChefe,
          d = CHEFES[k.chefe];
        this.esperaChefe = null;
        let entra = () => this.chamaChefe(k.chefe, Math.abs((k.c + 0.5) * TILE - p.x) < 180 ? this.sala.W - p.x : (k.c + 0.5) * TILE, (k.l + 1) * TILE - 0.01);
        this.flag(`viu:${k.chefe}`) ? entra() : (this.marca(`viu:${k.chefe}`), this.diz(d.nome, d.fala, { fim: entra }));
      }
      if (this.vai) {
        let q = this.vai;
        ((this.vai = null), this.entra(q.para, q, { de: q.de }));
      }
    }
    // ===== Tecla E =====
    acao(o) {
      if (Math.abs(o.y - this.player.y) > 50) return null;
      switch (o.k) {
        case `bau`: return o.aberto ? null : `Abrir`;
        case `santa`: return `Rezar`;
        case `letreiro`: return `Ler`;
        case `npc`: return `Conversar`;
        case `alavanca`: return o.lig ? null : `Puxar`;
        case `dom`: return `Pegar`;
        case `premio`: return `Pegar`;
        case `saida`: return `Voltar à cidade`;
        case `porta`: return this.flag(`chefe:castelo`) ? `Destrancar` : `Trancada`;
        case `grade`: return `Examinar`;
        case `trono`: return this.flag(`fim`) ? `Sentar` : null;
        default: return null;
      }
    }
    usa(o) {
      let s = this.s;
      switch (o.k) {
        case `bau`:
          ((o.aberto = !0), this.marca(o.flag), this.da(o.tem, o.raro ? `Baú lacrado` : `Baú`), this.guarda());
          break;
        case `santa`:
          ((s.ponto = { id: this.sala.id, x: o.x, y: o.y }), this.marca(`santa:${this.sala.id}`), this.descansa(), (this.mortos = {}), (s.cargas = Math.max(s.cargas, 10)));
          (this.addEffect({ kind: `burst`, x: o.x, y: o.y - 20, radius: 90, life: 0.5, color: 0xbfe9ff }), this.guarda(), this.push({ type: `av-lista`, qual: `santas` }));
          break;
        case `letreiro`:
          this.diz(`Inscrição`, o.txt);
          break;
        case `npc`:
          if (FALAS[o.npc]) return this.diz(FALAS[o.npc].nome, FALAS[o.npc].txt((k) => this.flag(k)));
          this.flag(`bibliotecario`) ? this.push({ type: `av-lista`, qual: `loja` }) : (this.marca(`bibliotecario`), this.diz(`Bibliotecário`, [`Silêncio, por favor. Os livros mordem.`, `Vendo o que os leitores anteriores deixaram. Eles não vão voltar para buscar.`], { fim: () => this.push({ type: `av-lista`, qual: `loja` }) }));
          break;
        case `alavanca`:
          this.puxa(o);
          break;
        case `dom`: {
          let d = DONS[o.dom];
          (this.marca(`tem:${o.dom}`), this.coisas.splice(this.coisas.indexOf(o), 1), this.diz(`Relíquia do castelo`, d.txt, { achado: d.nome, ico: d.ico }), this.guarda());
          break;
        }
        case `premio`:
          (this.coisas.splice(this.coisas.indexOf(o), 1), this.marca(`premio:${o.d.id === `fera` ? `conde` : o.d.id}`), this.da(o.tem, o.d.nome), this.depoisDoChefe(o.d), this.guarda());
          break;
        case `saida`:
          this.push({ type: `av-lista`, qual: `saida` });
          break;
        case `porta`:
          if (!this.flag(`chefe:castelo`)) return this.diz(`Porta de sangue`, o.pede);
          (this.marca(this.flagDe(o)), this.coisas.splice(this.coisas.indexOf(o), 1), this.refazGrade(), this.push({ type: `shake`, power: 0.006 }), this.guarda());
          break;
        case `grade`:
          this.diz(`Grade de ferro`, o.pede);
          break;
        case `trono`:
          this.push({ type: `av-lista`, qual: `ciclo` });
      }
    }
    puxa(o) {
      if (o.lig) return;
      ((o.lig = !0), this.marca(this.flagDe(o)));
      this.coisas = this.coisas.filter((q) => q.k !== `grade` || q.flag !== o.flag);
      (this.refazGrade(), this.push({ type: `notice`, text: `Uma grade subiu em algum lugar` }), this.push({ type: `shake`, power: 0.005 }), this.guarda());
    }
    depoisDoChefe(d) {
      let f = this.fala,
        fim = f?.fim;
      if (d.id === `morcego`) f && (f.fim = () => (fim?.(), this.marca(`chefe:castelo`), this.diz(`Morcego Ancião`, `Dentro da garganta dele, uma chave ainda quente.`, { achado: `Chave de Sangue`, ico: [`av`, `chavechefe`] }), this.guarda()));
      if (d.id === `fera`)
        f &&
          (f.fim = () => {
            (fim?.(), this.marca(`fim`));
            this.diz(`O relógio parou`, [`O castelo ainda está de pé, mas não respira mais.`, `O trono guarda uma segunda noite, mais escura, para quem quiser sentar.`], { fim: () => this.push({ type: `av-historia` }) });
            this.guarda();
          });
    }
    daProprio(k, v, acha) {
      if (k === `arma`) {
        let a = ARMAS[v];
        (this.marca(`arma:${v}`), (this.s.ferramenta = v), (this.s.cargas = Math.min(this.s.cargasMax, this.s.cargas + 10)));
        acha(a.nome, `${a.txt} Gasta ${a.custo} ${a.custo > 1 ? `cargas` : `carga`}. ${TOQUE ? `Botão Usar.` : `Tecla K ou botão direito; T troca.`}`, a.ico[0] === `icones` ? [`av`, `reliquia0`] : a.ico);
      }
    }
    da(tem, quem) {
      super.da(tem === `bolsa:1` ? `cargas:20` : tem, quem);
    }
    objetivo() {
      let f = (k) => this.flag(k);
      if (f(`fim`)) return this.s.ciclo > 1 || !f(`viu:conde`) ? `Explore o que ficou para trás` : `O castelo é seu. O trono oferece outra noite`;
      if (!f(`chefe-caiu:armadura`)) return f(`alav:galeria`) ? `Vença a Armadura Viva, na Sala de Armas` : `Atravesse a galeria e levante a grade`;
      if (!f(`tem:asas`)) return `Entre no Relicário do Vento`;
      if (!f(`chefe-caiu:relogio`)) return f(`visto:torre`) || this.s.visto.torre ? `Suba a Torre do Relógio` : `Use o segundo pulo para subir do átrio até a biblioteca`;
      if (!f(`tem:nevoa`)) return `Alcance o Carrilhão Mudo`;
      if (!f(`chefe:castelo`)) return `Atravesse as grades azuis no fundo do poço e ache a cripta`;
      return f(`porta:trono`) ? `Suba até o trono e pare o Conde` : `Abra a porta de sangue no Mirante da Lua`;
    }
    // Sala para onde a missão aponta; o mapa a marca em dourado.
    alvoMapa() {
      let f = (k) => this.flag(k);
      if (f(`fim`)) return null;
      if (!f(`chefe-caiu:armadura`)) return f(`alav:galeria`) ? `armas` : `galeria`;
      if (!f(`tem:asas`)) return `relicario`;
      if (!f(`chefe-caiu:relogio`)) return this.s.visto.torre ? `mostrador` : this.s.visto.biblioteca ? `torre` : `biblioteca`;
      if (!f(`tem:nevoa`)) return `carrilhao`;
      if (!f(`chefe:castelo`)) return `cripta`;
      return f(`porta:trono`) ? `trono` : `mirante`;
    }
    resumo() {
      let f = Object.keys(this.s.flags),
        baus = Object.values(SALAS).reduce((n, s) => n + s.objs.filter((o) => o.k === `bau`).length, 0),
        v = Object.keys(this.s.visto).length;
      return [
        [`Castelo`, `${Math.round((v / Object.keys(SALAS).length) * 100)}%`],
        [`Baús`, `${f.filter((k) => k.startsWith(`bau:`)).length}/${baus}`],
        [`Chefes`, `${f.filter((k) => k.startsWith(`chefe-caiu:`)).length}/4`],
        [`Fragmentos`, String(this.s.frag)],
        [`Quedas`, String(this.s.mortes)],
      ];
    }
    chaveMapa() {
      return `${this.sala.id}|${Object.keys(this.s.visto).length}|${Object.keys(this.s.flags).length}|${Math.floor(this.player.x / (CW * TILE))},${Math.floor((this.player.y - 1) / (CH * TILE))}`;
    }
    recomeca() {
      let s = this.s,
        fica = Object.keys(s.flags).filter((k) => /^(tem:|arma:|intro|bibliotecario|santa:|viu:)/.test(k));
      s.ciclo++;
      s.flags = Object.fromEntries(fica.map((k) => [k, 1]));
      for (let t of Object.values(SALAS)) for (let o of t.objs) o.k === `bau` && /^(frag|frasco|cargas|bolsa|arma)/.test(o.tem) && (s.flags[`bau:${o.id}`] = 1);
      s.ponto = null;
      this.voltaAoPonto();
    }
  }

  const hex = (n) => `#${n.toString(16).padStart(6, `0`)}`;
  const CASTELO = {
    id: `castelo`,
    nome: `Castelo Carmesim`,
    municao: `carga`,
    ferramentas: (s) => NARM.filter((a) => s.flag(`arma:${a}`)).length,
    inicio: () => ({ cargas: 10, cargasMax: 30 }),
    habs: (s) => HABS[s.classId],
    doms: SELOS,
    icoFerramenta: (k) => (!k ? [`glyph`, 14] : ARMAS[k].ico[0] === `icones` ? [`av`, `reliquia0`] : ARMAS[k].ico),
    dicaFerramenta: (s) => (s.s.ferramenta ? `${ARMAS[s.s.ferramenta].nome}: ${ARMAS[s.s.ferramenta].txt} Gasta ${ARMAS[s.s.ferramenta].custo} de ${s.s.cargas} cargas. T troca de arma.` : `Arma secundária: ainda não achada`),
    qtdFerramenta: (s) => (s.s.ferramenta ? Math.floor(s.s.cargas / ARMAS[s.s.ferramenta].custo) : null),
    selo: { nome: `Selo de Sangue`, ico: [`glyph`, 8] },
    legenda: [[`#ffb52e`, `Objetivo`], [`#7fe8ff`, `Santa`], [`#e07aff`, `Prova`], [`#ff5a5a`, `Chefe`], [`#ffd86a`, `Baú`]],
    ajuda: `A e D andam · Espaço pula · S + Espaço desce · Shift desliza · J ou clique ataca (W mira para cima, S no ar golpeia para baixo) · Q, R e X habilidades · K arma secundária · T troca · C frasco · M mapa · P habilidades`,
    ajudaToque: `Arraste o direcional para andar e mirar. Pular segurado vai mais alto; para baixo e Pular desce da plataforma.`,
    bolsa: (s) => [
      [`cargas`, [`cel`, 98], `Cargas das armas secundárias: caem dos braseiros`, () => (NARM.some((a) => s.flag(`arma:${a}`)) ? `${s.s.cargas}/${s.s.cargasMax}` : null)],
      ...NARM.map((a) => [a, ARMAS[a].ico[0] === `icones` ? [`av`, `reliquia0`] : ARMAS[a].ico, `${ARMAS[a].nome}: ${ARMAS[a].txt} Custa ${ARMAS[a].custo}.`, () => (s.flag(`arma:${a}`) ? `` : null)]),
      [`asas`, DONS.asas.ico, `Botas do Vento: segundo pulo`, () => (s.flag(`tem:asas`) ? `` : null)],
      [`nevoa`, DONS.nevoa.ico, `Manto de Névoa: o deslize atravessa grades azuis`, () => (s.flag(`tem:nevoa`) ? `` : null)],
      [`chavechefe`, [`av`, `chavechefe`], `Chave de Sangue`, () => (s.flag(`chefe:castelo`) ? `` : null)],
    ],
    // Mapa de células, como nos castelos antigos.
    pintaMapa(cv, sim, px) {
      let w = 5 * px,
        h = 3 * px,
        g = cv.getContext(`2d`),
        l = Object.values(SALAS);
      ((cv.width = 8 * w + px), (cv.height = 6 * h + px));
      for (let s of l) {
        if (!sim.s.visto[s.id]) continue;
        let x = s.x * w + px,
          y = s.y * h + px,
          c = COR[s.area];
        ((g.fillStyle = hex(mixHex(c, 0x201830, 0.35))), g.fillRect(x, y, s.w * w - px, s.h * h - px));
        g.fillStyle = hex(mixHex(c, 0xffffff, 0.4));
        for (let e of s.saidas) {
          if (e.trava && sim.coisas.some((o) => o.porta && o.id.startsWith(`${s.id}@`)) && s === sim.sala) continue;
          let ey = y + e.cel * h + h / 2 - px,
            ex = x + e.cel * w + w / 2 - px;
          e.lado === `o` ? g.fillRect(x - px, ey, px, px) : e.lado === `l` ? g.fillRect(x + s.w * w - px, ey, px, px) : e.lado === `n` ? g.fillRect(ex, y - px, px, px) : g.fillRect(ex, y + s.h * h - px, px, px);
        }
        s.objs.some((o) => o.k === `santa`) && ((g.fillStyle = `#7fe8ff`), g.fillRect(x, y + s.h * h - 2 * px, px, px));
        s.objs.some((o) => o.k === `bau` && !sim.s.flags[`bau:${o.id}`]) && ((g.fillStyle = `#ffd86a`), g.fillRect(x + s.w * w - 2 * px, y, px, px));
        let b = s.objs.find((o) => o.k === `chefe`);
        b && ((g.fillStyle = sim.s.flags[`chefe-caiu:${b.chefe}`] ? `#8fe08a` : `#ff5a5a`), g.fillRect(x, y, px, px));
      }
      let q = SALAS[sim.prova?.[0]];
      if (q) ((g.fillStyle = `#e07aff`), g.fillRect(q.x * w + px + (q.w * w - px) / 2 - px, q.y * h + px + (q.h * h - px) / 2 - px, px * 2, px * 2));
      let alvo = SALAS[sim.alvoMapa()];
      if (alvo) {
        let x = alvo.x * w + px,
          y = alvo.y * h + px;
        sim.s.visto[alvo.id] || ((g.fillStyle = `rgba(255,181,46,.22)`), g.fillRect(x, y, alvo.w * w - px, alvo.h * h - px));
        ((g.strokeStyle = `#ffb52e`), (g.lineWidth = Math.max(1, px * 0.45)), g.strokeRect(x, y, alvo.w * w - px, alvo.h * h - px));
      }
      let s = sim.sala,
        cx = s.x + Math.max(0, Math.min(s.w - 1, Math.floor(sim.player.x / (CW * TILE)))),
        cy = s.y + Math.max(0, Math.min(s.h - 1, Math.floor((sim.player.y - 1) / (CH * TILE))));
      ((g.strokeStyle = `#ffffff`), (g.lineWidth = Math.max(1, px * 0.5)), g.strokeRect(cx * w + px, cy * h + px, w - px, h - px));
    },
  };

  // ===== Cena =====
  class CasteloCena extends AvCena {
    constructor() {
      super(`castelo`);
    }
    init(e) {
      (super.init(e), perspectiva(!0), (this.fundo = null), (this.gente = []), (this.pulaAntes = !1));
    }
    create() {
      super.create();
      this.events.once(`shutdown`, () => perspectiva(!1));
    }
    get inclina() {
      return 1;
    }
    criaHud() {
      let h = super.criaHud();
      if (h.habs) {
        let q = h.habs.find((x) => x.id === `dash`);
        q && (q.el.querySelector(`kbd`)?.replaceChildren(`⇧`), q.el.setAttribute(`aria-label`, `Deslizar (Shift)`));
      }
      let b = h.controles?.botoes;
      b?.dash?.el.querySelector(`small`)?.replaceChildren(`Deslizar`);
      return h;
    }
    botoesExtra() {
      return [{ id: `pula`, cls: `tq-pula`, nome: `Pular`, ico: G.acaoEl(`pular`), segura: !0 }];
    }
    // aqui o espaço pula; quem desliza é o Shift
    filaTeclas(mapa, teclas) {
      super.filaTeclas(mapa.dash ? { ...mapa, dash: `pulou` } : mapa, teclas);
    }
    readInput() {
      let k = this.keys,
        esp = !!this.touchQueue.pulou,
        seg = !!this.hud.controles?.seguro.pula,
        r = super.readInput();
      r.pulou = esp || (seg && !this.pulaAntes);
      ((this.pulaAntes = seg), (r.pula = !!k?.dash.isDown || seg));
      this.sim.fala && r.pulou && this.time.now > (this.hud.falaEm ?? 0) && ((r.avanca = !0), (r.pulou = !1));
      return r;
    }
    sombra() {}
    // Tijolos, fundo e sangue da sala numa textura só.
    montaSala({ de, corte }) {
      let sim = this.sim,
        s = sim.sala,
        key = `avs-cast-${(this.nSala = (this.nSala ?? 0) + 1)}`,
        W = s.cols * 16,
        H = s.lins * 16,
        tex = this.textures.createCanvas(key, W, H),
        g = tex.getContext(),
        img = (k) => this.textures.get(k).getSourceImage(),
        lad = img(`av-gotico`),
        are = img(`arenas`),
        ala = this.alaDe(s) * 32,
        v = (c, l) => (l < 0 || l >= s.lins || c < 0 || c >= s.cols ? 1 : s.g[l][c]),
        // quantos blocos sólidos há até o ar naquela direção (0 a 2)
        ate = (c, l, dc, dl) => (v(c + dc, l + dl) !== 1 ? 0 : v(c + 2 * dc, l + 2 * dl) !== 1 ? 1 : 2),
        poe = (b, x, y, c, l) => g.drawImage(lad, b * 32 + x * 16, ala + y * 16, 16, 16, c * 16, l * 16, 16, 16);
      this.pintaFundo(g, s, W, H, img);
      for (let l = 0; l < s.lins; l++)
        for (let c = 0; c < s.cols; c++) {
          let k = s.g[l][c],
            x = c * 16,
            y = l * 16;
          if (k === 1) {
            let n = ate(c, l, 0, -1),
              b = ate(c, l, 0, 1),
              o = ate(c, l, -1, 0),
              e = ate(c, l, 1, 0);
            if (n < 2) poe(0, c & 1, n, c, l);
            else if (b < 2) poe(1, c & 1, 1 - b, c, l);
            else if (o < 2) poe(2, o, l & 1, c, l);
            else if (e < 2) poe(3, 1 - e, l & 1, c, l);
            else poe(4, c & 1, l & 1, c, l);
            // o teto faz sombra na parede do fundo
            v(c, l + 1) === 1 || ((g.fillStyle = `rgba(0,0,0,.4)`), g.fillRect(x, y + 16, 16, 4), (g.fillStyle = `rgba(0,0,0,.2)`), g.fillRect(x, y + 20, 16, 4));
          } else if (k === 2) {
            let a = v(c - 1, l) !== 2 && v(c - 1, l) !== 1,
              z = v(c + 1, l) !== 2 && v(c + 1, l) !== 1;
            a ? poe(5, 0, 1, c, l) : z ? poe(5, 1, 1, c, l) : poe(5, c & 1, 0, c, l);
          } else if (k === 3) {
            // o fundo dos fossos é o ladrilho de lava da Fornalha
            g.drawImage(are, 12 * 32 + (c % 2) * 16, 7 * 32 + 8, 16, 16, x, y, 16, 16);
            ((g.fillStyle = `rgba(150,10,30,.35)`), g.fillRect(x, y, 16, 16));
          }
        }
      tex.refresh();
      let velho = this.fundo,
        im = this.add.image(0, 0, key).setOrigin(0).setScale(PIXEL).setDepth(-1e6 + 1);
      (this.worldLayer.add(im), (this.fundo = im));
      if (velho) {
        let k = velho.texture.key;
        (velho.destroy(), this.textures.remove(k));
      }
      this.clareia(de && !corte ? 170 : 320);
      let q = this.alvoCam();
      ((this.camX = q.x), (this.camY = q.y));
      for (let b of this.gente) b.destroy();
      this.gente = sim.coisas
        .filter((o) => o.k === `npc`)
        .map((o) => {
          let id = o.npc === `bibliotecario` ? `velho` : o.npc,
            n = G.GENTE[id],
            b = this.add.sprite(o.x, o.y, `av-g-${id}`, 0).setOrigin(0.5, n.pe / n.fh).setScale(PIXEL).setFlipX(!!o.vira).setDepth(o.y);
          (b.play(`gente-${id}`, !0), this.worldLayer.add(b));
          return b;
        });
    }
    // Fundo da sala, só com as camadas de tools/gerar_gotico.py. As peças vêm sobre preto e entram por `lighten`.
    pintaFundo(g, s, W, H, img) {
      let tema = FUNDO_SALA[s.id] ?? FUNDO[s.area],
        tom = COR[s.area],
        sorte = ((s.x * 7 + s.y * 13) % 5) / 5,
        faz = (modo, cor, alfa = 1) => ((g.globalCompositeOperation = modo), (g.globalAlpha = alfa), (g.fillStyle = cor), g.fillRect(0, 0, W, H), (g.globalCompositeOperation = `source-over`), (g.globalAlpha = 1)),
        lado = (k, y, x0 = 0, sy = 0) => {
          let m = img(k);
          for (let x = x0; x < W; x += m.width) g.drawImage(m, 0, sy, m.width, m.height - sy, x, y, m.width, m.height - sy);
        };
      faz(`source-over`, `#050407`);
      if (tema === `nobre`) {
        let m = img(`av-f-nobre`),
          // colunatas de 80 ou 160 de largura: escadaria, janela, gárgula e parede quebrada
          alto = [[192, 80], [288, 80], [16, 160], [192, 80], [384, 80], [288, 80]];
        for (let j = 0; j < s.h; j++) {
          let y = j * 256;
          for (let x = -24 - Math.floor(sorte * 5) * 16, i = Math.floor(sorte * 5) + j; x < W; i++) {
            let [sx, w] = alto[i % alto.length];
            (g.drawImage(m, sx, 0, w, 160, x, y + 20, w, 160), (x += w));
          }
          for (let x = 0, i = Math.floor(sorte * 7) + j; x < W; i++) {
            let [sx, w] = i % 7 === 3 ? [304, 48] : i % 7 === 6 ? [368, 48] : i % 3 === 0 ? [272, 16] : [240, 16];
            (g.drawImage(m, sx, 208, w, 64, x, y + 164, w, 64), (x += w));
            if (w === 16 && sx === 240) (g.drawImage(m, sx, 208, w, 64, x, y + 164, w, 64), (x += w));
          }
        }
        (faz(`color-dodge`, `#6a6a6a`), faz(`color`, hex(tom), 0.5), faz(`lighten`, hex(mixHex(tom, 0x0a0812, 0.82))));
      } else if (tema === `vitral`) {
        let m = img(`av-f-vitral`),
          x0 = s.id === `trono` ? W - 480 - 90 : -Math.floor(sorte * 4) * 40 - 60;
        while (x0 > 0) x0 -= 480;
        for (let j = 0; j < s.h; j++)
          for (let x = x0; x < W; x += 480) {
            g.drawImage(m, 0, 20, 480, 236, x, j * 256, 480, 236);
            // cor do vidro
            ((g.globalCompositeOperation = `multiply`), (g.fillStyle = s.area === 6 ? `#c8202e` : s.area === 2 ? `#5aa0c8` : `#c88a3a`), g.fillRect(x + 303, j * 256 + 49, 55, 144));
            ((g.fillStyle = `rgba(20,8,30,.35)`), g.fillRect(x + 303, j * 256 + 112, 55, 81), (g.globalCompositeOperation = `source-over`));
          }
        (faz(`color`, hex(tom), 0.35), faz(`lighten`, hex(mixHex(tom, 0x0a0812, 0.84))));
      } else if (tema === `gruta` || tema === `ouro`) {
        (lado(`av-f-cristais`, 0), lado(`av-f-gruta`, 0, -Math.floor(sorte * 5) * 90));
        faz(`color-dodge`, `#3c3c3c`);
        faz(`multiply`, `#d8c0c8`);
        if (tema === `ouro`) (lado(`av-f-ouro2`, 224 - 60, -120), lado(`av-f-ouro`, 224 - 62, 20), faz(`multiply`, `#c0a8a0`));
      } else if (tema === `sangue`) (lado(`av-f-sangue`, 0), faz(`multiply`, `#b0a0b0`));
      else if (tema === `nuvens`) ((g.fillStyle = `#4f523e`), g.fillRect(0, 0, W, H), lado(`av-f-nuvens`, 24), lado(`av-f-vila`, 48, -90), faz(`multiply`, `#a8a0b8`));
      else {
        (lado(`av-f-ceu`, -30), lado(`av-f-cidade`, -40, tema === `noite` ? -150 : -20));
        faz(`multiply`, tema === `noite` ? `#5a64a8` : `#b8a0a8`);
        if (tema === `tarde`) {
          let o = img(`av-g-objetos`);
          for (let [sx, w, h, x] of [[190, 35, 108, 168], [190, 35, 108, 380], [0, 93, 75, 280], [93, 73, 68, 205]]) g.drawImage(o, sx, 108 - h, w, h, x, 224 - h, w, h);
        }
      }
    }
    alvoCam() {
      let p = this.sim.player,
        s = this.sim.sala,
        cam = this.cameras.main,
        w = cam.width / cam.zoom / 2,
        h = cam.height / cam.zoom / 2;
      return { x: Math.max(w, Math.min(s.W - w, p.x + this.sim.corpo.olha * 40)), y: h * 2 > s.H ? s.H / 2 + (h * 2 - s.H) * 0.08 : Math.max(h, Math.min(s.H - h, p.y - 40)) };
    }
    // Só há passo com os pés no chão.
    piso() {
      let { sala, corpo } = this.sim;
      return !sala || !corpo?.chao || corpo.desliza > 0 ? null : `pedra`;
    }
    updateCamera() {
      let q = this.alvoCam();
      ((this.camX += (q.x - this.camX) * 0.09), (this.camY += (q.y - this.camY) * 0.14));
      this.cameras.main.centerOn(this.camX, this.camY);
    }
    applyZoom() {
      let W = this.scale.width,
        H = this.scale.height;
      // celular em pé: a altura toda da sala no alto da tela, com os controles embaixo
      this.cameras.main.setZoom(H > W ? W / 440 : Math.max(W / (CW * TILE), H / (CH * TILE)) * (TOQUE ? 1.12 : 1));
    }
    drawPlayer() {
      let e = this.sim.player,
        c = this.sim.corpo,
        r = this.playerSprite,
        andou = Math.abs(e.x - (r.heroX ?? e.x)) > 0.3;
      r.setFlipX(c.olha < 0);
      G.heroUpdate(r, 0, 0, andou || !c.chao, e.attackId, this.time.now);
      r.heroX = e.x;
      let n = c.desliza > 0 && this.sim.flag(`tem:nevoa`) ? 0.4 : e.invuln > 0 && c.desliza <= 0 && Math.floor(this.time.now / 70) % 2 === 0 ? 0.7 : 1;
      r.setVisible(!0).setDepth(2e4).setPosition(e.x, e.y).setScale(G.HERO.scale).setAlpha(this.sim.buffs.cloak > 0 ? 0.35 : n);
      this.sim.buffs.guard > 0 && this.disco(e.x, e.y - 24, 60, 64, 0xf2c46d, 0.7, 3);
    }
    // Linha da ala em ladrilhos.png, contada de zero.
    alaDe(s) {
      return (ALA[s.id] ?? s.area) - 1;
    }
    // Pedaço `i` de um beiral de `n` blocos: pontas próprias e meio alternado.
    beiral(i, n, x, y, depth, cor) {
      let k = this.alaDe(this.sim.sala) * 24 + 10;
      this.ob(i === 0 ? k + 12 : i === n - 1 ? k + 13 : k + (i & 1), x, y, depth, { folha: `av-gotico`, oy: 0, cor });
    }
    desenhaSala(g) {
      let sim = this.sim,
        now = this.time.now,
        s = sim.sala,
        F = -5e5;
      for (let m of sim.moveis) {
        for (let i = 0; i < m.m.w; i++) this.beiral(i, m.m.w, m.x + (i + 0.5) * TILE, m.y, F);
      }
      // brilho do sangue e das grades de névoa
      for (let l = 0; l < s.lins; l++)
        for (let c = 0; c < s.cols; c++) {
          let k = s.g[l][c];
          if (k === 3 && c % 2 === 0) this.disco((c + 1) * TILE, l * TILE + 8, 90, 34, 0xff3a3a, 0.1 + 0.05 * Math.sin(now / 400 + c));
          else if (k === 4) {
            let x = (c + 0.5) * TILE,
              y = l * TILE;
            for (let i = -1; i < 2; i++) g.fillStyle(0x8fc4ff, 0.55 + 0.3 * Math.sin(now / 260 + i + l)).fillRect(x + i * 10 - 2, y, 4, TILE);
          }
        }
      for (let o of sim.coisas) {
        let { x, y } = o;
        switch (o.k) {
          case `vela`:
            if (o.some) break;
            this.ob(Math.floor(now / 130 + o.c) & 3, x, y + 2, F, { folha: `braseiro`, esc: 1.1 });
            this.disco(x, y - 34, 120, 110, 0xff9a4a, 0.08 + 0.02 * Math.sin(now / 90 + o.c));
            this.disco(x, y - 34, 60, 54, 0xffc070, 0.1);
            break;
          case `bau`:
            o.raro && !o.aberto && this.disco(x, y - 14, 90, 60, 0xffd86a, 0.12 + 0.06 * Math.sin(now / 240));
            this.ob((o.raro ? 4 : 1) * 4 + (o.aberto ? 3 : 0), x, y + 3, F, { folha: `saque`, esc: 1.25, cor: o.aberto ? 0x8a8494 : 0xffffff });
            break;
          case `santa`:
            this.disco(x, y - 34, 110, 110, 0x8fe0ff, 0.09 + 0.05 * Math.sin(now / 420));
            this.ob(void 0, x, y, F, { folha: `statueImg`, esc: 1.1 });
            break;
          case `letreiro`:
            this.ob(`quadro`, x, y - 26, F, { esc: 1.5 });
            break;
          case `caixao`:
            this.ob(`caixao`, x, y + 2, F, { esc: 1.3, cor: 0xb8b0b8 });
            break;
          case `alavanca`:
            this.ob(o.lig ? `alavanca1` : `alavanca0`, x, y + 2, F, { esc: 1.2 });
            break;
          case `saida`:
            this.disco(x, y - 40, 120, 120, 0xff3a4a, 0.12);
            this.ob(1, x, y + 2, F, { folha: `av-arcos`, esc: 1.7 });
            break;
          case `trono`:
            this.ob(3, x, y + 2, F, { folha: `adornos`, esc: 2.4, cor: 0xffb0b0 });
            break;
          case `dom`: {
            let v = Math.sin(now / 300) * 5;
            (this.disco(x, y - 40 + v, 90, 90, 0x9fd8ff, 0.2), this.ob(DONS[o.dom].ico[1], x, y - 20 + v, F, { esc: 1 }), this.ob(`cubo`, x, y + 2, F - 1, { esc: 1.25 }));
            break;
          }
          case `premio`: {
            let v = Math.sin(now / 260) * 5;
            (this.disco(x, y - 24 + v, 100, 100, 0xffd86a, 0.22), this.ob(5 * 4, x, y - 4 + v, F, { folha: `saque`, esc: 1.5 }));
            break;
          }
          case `falsa`:
            for (let i = 0; i < o.h; i++) this.ob(this.alaDe(s) * 24 + 4 + (o.c & 1) + ((o.l - i) & 1) * 12, x, o.y - i * TILE, F, { folha: `av-gotico`, cor: o.dano ? 0xffc0b0 : 0xe2dade });
            break;
          case `porta`:
            for (let i = 0; i < 2; i++) this.ob(16 + i, x, o.y - i * 64, F, { folha: `cast-tijolos`, esc: 1, escY: 2 });
            break;
          case `grade`:
            for (let i = -1; i < 2; i++) g.fillStyle(0x8a8492, 1).fillRect(x + i * 11 - 2, y - o.h * TILE, 5, o.h * TILE).fillStyle(0x2a2630, 1).fillRect(x + i * 11 + 1, y - o.h * TILE, 2, o.h * TILE);
            for (let j = 0; j < 3; j++) g.fillStyle(0x6a6472, 1).fillRect(x - 15, y - 26 - j * 42, 32, 5);
            break;
          case `fragil`: {
            if (o.some) break;
            let t = o.treme ? Math.sin(now / 18) * 2 : 0;
            for (let i = 0; i < o.w; i++) this.beiral(i, o.w, o.c * TILE + (i + 0.5) * TILE + t, o.y - TILE, F, 0xb08a78);
            break;
          }
          case `pendulo`:
            if (o.px === undefined) break;
            g.lineStyle(4, 0x6a6472, 1).lineBetween(x, o.l * TILE, o.px, o.py);
            this.ob(0, o.px, o.py, F + 1, { folha: `poderes`, esc: 2.6, oy: 0.5, ang: now / 3, cor: 0xffc0c0 });
            break;
        }
      }
      if (sim.lutando)
        for (let e of s.saidas) {
          if (e.lado !== `o` && e.lado !== `l`) continue;
          let x = e.lado === `o` ? 16 : s.W - 16;
          for (let i = -1; i < 2; i++) g.fillStyle(0xff4a5a, 0.75).fillRect(x + i * 11 - 2, (e.cel * CH + 10) * TILE, 5, 4 * TILE);
        }
      for (let m of sim.enemies) m.active && m.marca > sim.elapsed && this.ob(G.icone(`glyph`, GLYPH.crit), m.x, m.y - m.alto - 26 + Math.sin(now / 150) * 3, 3e4, { folha: `icones`, esc: 0.9, cor: 0xff7a6a });
      // o golpe enfraquecido mostra onde o chefe voador está
      if (sim.boss?.voa) this.disco(sim.boss.x, 14 * TILE, 70, 14, 0x000000, 0.35);
    }
    listaDe(qual) {
      let sim = this.sim,
        s = sim.s;
      if (qual === `saida`) return this.irCidade();
      if (qual === `santas`) {
        let l = Object.values(SALAS).filter((t) => t.id !== sim.sala.id && sim.flag(`santa:${t.id}`));
        if (!l.length) return void sim.push({ type: `notice`, text: `Vida, frascos e cargas de volta. Jogo salvo` });
        return this.abreLista(
          `Santas do Castelo`,
          `Descanso feito. Uma santa pode levar você a outra.`,
          l.map((t) => {
            let o = t.objs.find((q) => q.k === `santa`);
            return { nome: t.nome, txt: `Área ${t.area}`, ico: [`av`, `marco1`], faz: () => (this.fechaLista(), sim.entra(t.id, { x: (o.c + 0.5) * TILE, y: (o.l + 1) * TILE }, { corte: !0 })) };
          }),
        );
      }
      if (qual === `ciclo`)
        return this.abreLista(`Sentar no trono?`, `Uma nova noite começa: os monstros ficam mais fortes e os chefes voltam. Nível, habilidades, armas, relíquias e fragmentos ficam com você.`, [{ nome: `Começar a noite ${s.ciclo + 1}`, txt: `Os baús de itens e moedas voltam`, ico: [`av`, `altar1`], faz: () => (this.fechaLista(), sim.recomeca()) }]);
      if (qual === `loja`) this.loja();
    }
    loja() {
      let sim = this.sim,
        s = sim.s,
        c = (s.compras ??= {}),
        k = 1 + 0.6 * (s.ciclo - 1),
        ouro = (this.guarda(), this.sceneData.ouro?.()) ?? 0,
        itens = [
          { id: `cargas`, nome: `Relicário cheio`, txt: `Enche as cargas: ${s.cargas} de ${s.cargasMax}`, ico: [`cel`, 98], preco: 50, nao: s.cargas >= s.cargasMax, da: () => (s.cargas = s.cargasMax) },
          { id: `frasco`, nome: `Frasco de cura`, txt: `Mais um gole por descanso`, ico: [`frasco`, 0], preco: 450 * 2 ** (c.frasco ?? 0), nao: (c.frasco ?? 0) >= 2, da: () => (s.frascosMax++, (s.frascos = s.frascosMax)) },
          { id: `frag`, nome: `Fragmento vital`, txt: `+6% de vida nesta aventura`, ico: [`av`, `fragmento`], preco: 600 * 2 ** (c.frag ?? 0), nao: (c.frag ?? 0) >= 3, da: () => (s.frag++, sim.recalc(), sim.healPlayer(sim.maxHp * 0.06)) },
          { id: `ponto`, nome: `Página de treino`, txt: `+1 ponto de habilidade`, ico: [`book`, 3], preco: 500 * 2 ** (c.ponto ?? 0), nao: (c.ponto ?? 0) >= 4, da: () => s.pontos++ },
          { id: `caixa`, nome: `Livro oco`, txt: `Um equipamento de nível alto para a área`, ico: [`misc`, 4], preco: 300 + 150 * (c.caixa ?? 0), da: () => sim.grantDrop(sim.dropTier(2), sim.player.x, sim.player.y) },
        ];
      this.abreLista(
        `Bibliotecário`,
        `Você tem ${base.num(ouro)} moedas no banco.`,
        itens.map((i) => {
          let preco = Math.round(i.preco * k);
          return { ...i, preco, nao: i.nao || ouro < preco, faz: () => this.sceneData.onGasta?.(preco) && ((c[i.id] = (c[i.id] ?? 0) + 1), i.da(), sim.guarda(), this.loja()) };
        }),
      );
    }
  }
  return { CasteloSim, CasteloCena, CASTELO, SALAS };
}
