// Prova, sem navegador, que cada mundo só usa as próprias habilidades, que todas funcionam e que a missão do Vale guia até o fim.
// Uso: node tools/testar_habilidades.js
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'../src/game');
const junta=(f)=>fs.readFileSync(path.join(R,f),'utf8').replace(/^import \{([^}]*)\} from "\.\/([\w-]+\.js)";\n/mg,(_,n,g)=>{let c=junta(g);return `const {${n}}=(()=>{${c.replace(/^export /mg,'')}\nreturn {${n}}})();\n`});
let s=fs.readFileSync(path.join(__dirname,'balanceamento.js'),'utf8').split('// almas que um jogador')[0];
s=s.replace("let s=fs.readFileSync(path.join(__dirname,'../src/game/game.js'),'utf8');","let s=junta('game.js');")
 .replace("s=s.slice(0,s.indexOf('var dh = class extends'))","s=s.slice(0,s.indexOf('function i_(e)'))")
 .replace("cls=classeNo(cls,L);",'').replace("ii,HORDE","ii,tr,ativasDe,novaAlma,ARVORE,PASSIVAS,CLASSES,PROVAS,pontosGastos,pontosLivres,travaHab,nivelHab,potencia,recarga,maxHab,vale,castelo,HORDE").replace("innerHeight:720","innerHeight:720,HTMLElement:class{},requestAnimationFrame:()=>0");
const historia=new Function(fs.readFileSync(path.join(R,'vale-historia.js'),'utf8').replace(/^export /mg,'')+';return{HISTORIA,MISSOES,NPCS,CONTA,MARCOS,caminho}')();
const corpo=`
let erros=0;const conf=(ok,m)=>{ok||(erros++,console.log('ERRO: '+m))};
const {HISTORIA,MISSOES,NPCS,CONTA,MARCOS}=H;
const novo=(qual,cls,extra={})=>{const V=qual==='vale',C=X[qual],sim=new (V?C.ValeSim:C.CasteloSim)({...build(cls,20,5,{}),seed:7,souls:[],progresso:null,...extra},V?C.VALE:C.CASTELO);sim.comeca();while(sim.fala)sim.fechaFala();return sim};
const roda=(sim,t,inp={})=>{for(let T=0;T<t;T+=1/60){sim.step(1/60,{moveX:0,moveY:0,...inp});inp={};while(sim.fala)sim.fechaFala()}};
const entradas=['ability','hab1','hab2'];
// ----- Castelo: três habilidades por classe
for(const cls of X.tr){
  const ids=X.castelo.CASTELO.habs({classId:cls});conf(ids.length===3,cls+' sem três habilidades');
  ids.forEach((h,i)=>{
    const sim=novo('castelo',cls);sim.entra('salao',{x:300,y:14*32});sim.limpaCampo();roda(sim,.3);
    const dano=()=>sim.enemies.reduce((n,m)=>n+(m.active?m.maxHp-m.hp:0),0);
    const poe=()=>{sim.limpaCampo();for(const dx of [70,-80,120]){const m=sim.poe('brute',sim.player.x+dx,sim.player.y-.01,{hp:500,vel:.01,dano:0});sim.preparaCorpo(m);m.dorme=false}};
    poe();sim.step(1/60,{moveX:0,moveY:0,[entradas[i]]:true});
    if(h.nv){conf(!(sim.cds[h.id]>0),cls+' '+h.id+' saiu antes do nível '+h.nv);sim.runLevel=h.nv;sim.recalc();sim.querHab=null;poe();sim.step(1/60,{moveX:0,moveY:0,[entradas[i]]:true})}
    conf(sim.cds[h.id]>0,cls+' '+h.id+' não entrou em recarga');
    const hp0=sim.player.hp=sim.maxHp*.5;sim.player.hp=hp0;const t0=sim.cds[h.id];roda(sim,1.6);
    const cura=sim.player.hp-hp0;
    conf(dano()>0||cura>sim.maxHp*.05||sim.buffs.guard>0,cls+' '+h.id+' não fez nada');
    const antes=sim.cds[h.id];sim.step(1/60,{moveX:0,moveY:0,[entradas[i]]:true});conf(sim.cds[h.id]<=antes,cls+' '+h.id+' saiu durante a recarga');
    roda(sim,t0+.2);conf(!(sim.cds[h.id]>0),cls+' '+h.id+' não recarregou');
    // pedido feito um instante antes da hora também vale
    sim.cds[h.id]=.2;poe();sim.step(1/60,{moveX:0,moveY:0,[entradas[i]]:true});roda(sim,.35);conf(sim.cds[h.id]>1,cls+' '+h.id+' perdeu o toque adiantado');
    conf(!Object.keys(sim.poderes).length&&!sim.temporaryUpgrades.length&&!sim.soulAllies.length&&!sim.corpses.length,cls+': algo da expedição entrou no castelo');
  });
}
// ----- Vale: cinco poderes com energia, em qualquer encaixe
for(const h of X.vale.VALE.habs()){
  const sim=novo('vale',h.classe??'reaper');sim.entra('vale:2,2',{x:0,y:60});roda(sim,.8);sim.limpaCampo();sim.s.dom[h.id]=1;sim.s.eq=[null,h.id,null];
  const alvos=[70,-90,130].map((dx)=>{const m=sim.poe('brute',sim.player.x+dx,sim.player.y,{hp:500,vel:.01,dano:0});m.dorme=false;return m});
  sim.player.facingX=1;sim.player.facingY=0;const e0=sim.energia;sim.step(1/60,{moveX:0,moveY:0,hab1:true});
  conf(e0-sim.energia>h.custo-1,h.id+' não gastou energia');roda(sim,1.6);conf(alvos.some(m=>m.hp<m.maxHp),h.id+' não feriu ninguém');
  sim.energia=0;sim.s.atr={};const cd=sim.cds[h.id];roda(sim,.7);sim.energia=1;sim.step(1/60,{moveX:0,moveY:0,hab1:true});conf(sim.energia<h.custo,h.id+' saiu sem energia');
}
// ----- Pontos e redistribuição
{const sim=novo('castelo','vanguard');sim.addXp(2000);conf(sim.levelChoice===null,'subir de nível abriu o menu da expedição');const n=sim.s.pontos;conf(n===sim.runLevel-1&&n>3,'pontos por nível errados');
 sim.melhora('atr','forca');sim.melhora('hab','ariete');conf(sim.s.pontos===n-2,'gasto de pontos errado');sim.redistribui();conf(sim.s.pontos===n,'redistribuir perdeu pontos');}
// ----- Jogo salvo da versão anterior
{const sim=novo('vale','vanguard',{progresso:{v:1,nivel:9,xp:5,passivas:['coracao','forca'],poderes:{bumerangue:2,laminas:4},trocas:3,flags:{intro:1,eremita:1,'tem:bomba':1,'runa:0':1,'runa:1':1,cacada:1},visto:{'raiz:1,2':1}}});
 conf(sim.s.pontos===8&&sim.s.dom.bumerangue&&sim.s.dom.coracao&&sim.s.dom.onda&&!sim.s.dom.laminas,'jogo salvo antigo não virou poderes do vale');conf(sim.flag('feita:cacada'),'pedido antigo se perdeu');conf(sim.passo.txt.startsWith('Conte à Dama'),'missão no passo errado: '+sim.passo.i);}
// ----- Missão principal: em cada passo há rota da Nascente até o alvo, só por passagens que já dá para abrir
{const sim=novo('vale','vanguard'),T=X.vale.TELAS;
 const npcs=new Set(Object.values(T).flatMap(t=>Object.values(t.itens).map(o=>o.npc).filter(Boolean)));
 for(const k in NPCS)conf(npcs.has(k),'morador sem lugar no mapa: '+k);
 HISTORIA.forEach((p,i)=>{
  conf(sim.passo?.i===i,'passo '+i+' fora de ordem: '+sim.passo?.i);conf(!!T[p.alvo],'alvo inexistente '+p.alvo);
  const r=H.caminho(T,'vale:2,3',p.alvo,(s)=>sim.abre(s));conf(!!r,'sem rota até '+p.alvo);
  sim.entra('vale:2,3',{x:0,y:120});conf(p.alvo==='vale:2,3'||!!sim.guia(),'sem seta no passo '+i);
  let id='vale:2,3';for(const x of r??[]){conf(x.de===id,'rota quebrada');id=x.para;if(x.lado){const g=T[x.de].saidas[x.lado],q={X:'tem:bomba',R:'tem:bomba','^':'tem:chama',M:'tem:manopla'}[g.tipo];conf(!q||sim.flag(g.flag)||sim.flag(q),'passo '+i+' passa por '+x.de+' '+x.lado+' sem a ferramenta')}}
  if(p.npc){sim.entra(p.alvo,{x:0,y:120});const o=sim.coisas.find(q=>q.npc===p.npc);conf(sim.sinal(o)==='!','sem ! em '+p.npc+' no passo '+i);sim.conversa(o);while(sim.fala)sim.fechaFala()}
  else for(const x of ['tem:bomba','chefe:raiz','runa:0','tem:chama','chefe:mare','runa:1','tem:botas','chefe:brasa','runa:2','abre:sant:0,1','premio:sant','tem:gelo','chefe:gelo','runa:3','tem:manopla','chefe:areia','runa:4','geral:lua','tem:olho','chefe:lua','runa:5',...[0,1,2,3,4,5].map(i=>'voz:'+i),'coro','chefe:avesso','premio:avesso'])if(!p.ok(sim)){sim.s.visto[p.alvo]=1;if(!p.ok(sim)){const ja=sim.flag(x);sim.marca(x);p.ok(sim)||ja||delete sim.s.flags[x]}}
  conf(p.ok(sim),'passo '+i+' não se cumpre');
 });conf(sim.passo===null,'a missão não terminou');conf(sim.s.dom.centelha===1&&sim.s.eq[0]==='centelha','o Eremita não deu a Centelha');}
// ----- Pedidos: aceitar, cumprir e receber
for(const m of MISSOES){
 const sim=novo('vale',m.classe??'vanguard'),T=X.vale.TELAS,t=Object.values(T).find(t=>Object.values(t.itens).some(o=>o.npc===m.npc));m.depois&&(sim.marca('eremita'),sim.marca(m.depois));
 const fala=()=>{sim.entra(t.id,{x:0,y:120});const o=sim.coisas.find(q=>q.npc===m.npc);const k=sim.sinal(o);sim.conversa(o);while(sim.fala)sim.fechaFala();return k};
 conf(fala()==='!',m.id+': sem !');conf(sim.flag('aceita:'+m.id),m.id+' não foi aceito');conf(sim.missoes().length===2,m.id+' fora do livro');fala();conf(!sim.flag('feita:'+m.id),m.id+' entregue sem cumprir');conf(!!T[m.alvo(sim)],m.id+' aponta para tela inexistente');
 if(m.id==='cacada')sim.s.abates=40;if(m.id==='esporos')for(let i=0;i<6;i++)sim.killEnemy(sim.poe('mushroom',0,0));
 if(m.id==='mato')for(let i=0;i<40;i++)sim.golpeia({k:'mato',corta:1,x:0,y:0});if(m.id==='viking')sim.da('quest:lanterna');if(m.id==='marcos')MARCOS.forEach(x=>sim.marca('marco:'+x));
 if(m.id==='kira'){sim.entra('vale:3,2',{x:0,y:0});sim.conversa(sim.coisas.find(o=>o.npc==='pim'));while(sim.fala)sim.fechaFala();conf(!sim.coisas.some(o=>o.npc==='pim'),'Pim não saiu do brejo')}
 if(m.id==='minerio'){sim.entra('vale:4,1',{x:0,y:0});sim.usa(sim.coisas.find(o=>o.k==='achado'));}
 if(m.id==='mestrelaminas')sim.marca('premio:duna');if(m.id==='mestrealmas')sim.marca('premio:ceifeiro');if(m.id==='mestrearcano')['abre:gruta:5','abre:vale:2,-2'].forEach(x=>sim.marca(x));if(m.id==='vidro')sim.marca('abre:gruta:4');
 if(m.id==='picos')sim.s.caca={4:20};if(m.id==='caravana')sim.s.caca={5:25};if(m.id==='lunar')sim.s.cacaLua=15;if(m.id==='geladeira')sim.s.congelou=30;
 if(m.id==='cartas')for(const n of ['lenhador','pescador']){const q=Object.values(T).find(t=>Object.values(t.itens).some(o=>o.npc===n));sim.entra(q.id,{x:0,y:120});sim.conversa(sim.coisas.find(o=>o.npc===n));while(sim.fala)sim.fechaFala()}
 while(sim.fala)sim.fechaFala();
 const antes=JSON.stringify([sim.s.frascosMax,sim.s.frag,sim.s.pontos,sim.energiaMax,sim.drops.length,sim.s.dom,sim.s.bombasMax]);conf(fala()==='?',m.id+': sem ? na entrega');conf(sim.flag('feita:'+m.id),m.id+' não foi entregue');
 conf(JSON.stringify([sim.s.frascosMax,sim.s.frag,sim.s.pontos,sim.energiaMax,sim.drops.length,sim.s.dom,sim.s.bombasMax])!==antes,m.id+' não deu a recompensa');
}
// ----- Expedição: o Q do Ceifador explode as almas do chão, e só o E chama fantasmas
{const o=build('reaper',20,5,{}),sim=new X.dm({...o,seed:3,startWave:5,souls:[]});sim.limpa?.();for(const m of sim.enemies)m.active=false;
 const p=sim.player;sim.corpses=[{x:p.x+300,y:p.y,arch:'skeleton'},{x:p.x+330,y:p.y,arch:'skeleton'},{x:p.x+20,y:p.y,arch:'skeleton'}];
 const m=sim.placeEnemy('brute',p.x+315,p.y,{hpMultiplier:900,damageMultiplier:0,speedMultiplier:.01}),h=m.hp;sim.abilityCd=0;sim.useAbility();
 conf(m.hp<h,'a explosão não feriu o monstro');conf(!sim.corpses.length,'sobraram almas no chão');conf(sim.allies.length===0,'o Q ainda cria fantasmas');conf(sim.ghostForce===3,'as almas não viraram dano: '+sim.ghostForce);
 sim.corpses=[{x:p.x+5,y:p.y,arch:'skeleton'}];sim.loot=[];sim.soulDrops=[];sim.pickup();conf(sim.allies.length===1&&sim.ghostForce===3,'o E não chamou o fantasma');}
// ----- Árvore: 22 classes, pontos que fecham, requisitos possíveis e nenhum ícone repetido
{const ico=new Map();
for(const cls of X.tr){
 for(const h of X.ARVORE[cls].habs){const d=X.PASSIVAS[h.id]??X.HABS[h.id];conf(!!d,cls+': '+h.id+' sem texto');const k=d.ico.join(),q=ico.get(k);conf(!q||q===h.id,'ícone repetido: '+h.id+' e '+q);ico.set(k,h.id);
  if(h.req)conf(X.caminhoDe(cls).some(c=>X.ARVORE[c].habs.some(o=>o.id===h.req)),h.id+' pede '+h.req+', que não está no caminho')}
 for(const h of X.ARVORE[cls].herda??[])conf(X.caminhoDe(cls).some(c=>X.ARVORE[c].habs.some(o=>o.id===h))&&X.maxHab(cls,h)===10,cls+' não herda '+h);
 for(const L of [1,9,24,25,49,50,75,120]){const p={classId:cls,profileLevel:L,habil:{}};p.habil=X.distribui(p);conf(X.pontosLivres(p)===0||L>=60||(L>=49&&X.grauDe(cls)<2),cls+' nível '+L+': sobraram '+X.pontosLivres(p)+' pontos');conf(X.pontosLivres(p)>=0,cls+' gastou mais do que tem');
  const eq=X.habsEquipadas(p).filter(Boolean);conf(new Set(eq).size===eq.length&&eq.every(id=>X.nivelHab(p,id)>0),cls+': encaixe inválido '+eq);conf(L<10||eq.length>=2,cls+' nível '+L+' com '+eq.length+' habilidade(s)')}
}
conf(X.tr.length===22&&X.CLASSES.filter(c=>X.grauDe(c)===3).length===8,'faltam classes');
conf(Object.keys(X.PROVAS).sort().join()===X.CLASSES.filter(c=>X.grauDe(c)===3).sort().join(),'3ª classe sem missão');
// a parte de cada aventura na missão: fechada antes, aberta durante, com chefe que dá a brasa uma vez só, e aberta depois
for(const [qual,entrada,chefe,sala] of [['vale','vale:2,3','cervo','virado:1,0'],['castelo','salao','viuva','viuva']]){const V=qual==='vale',lugar=s=>V?s.tela.id:s.sala.id;
 const usaPorta=sim=>{sim.entra(entrada,V?{x:0,y:120}:{x:300,y:14*32},V?{corte:true}:undefined);sim.limpaCampo();sim.aliveEnemies=0;const o=sim.coisas.find(o=>o.limiar);conf(!!o,qual+': sem porta da missão');roda(sim,.7);if(V){sim.player.x=o.x;sim.player.y=o.y}else sim.usa(o);roda(sim,.2);return lugar(sim)};
 conf(usaPorta(novo(qual,'marshal'))===entrada,qual+': a porta abriu sem a missão');
 const l={aberto:true,verso:'um verso'},sim=novo(qual,'marshal',{limiar:l});let selos=0;const tira=()=>{for(const e of sim.drain?.()?.events??[])e.type==='av-selo'&&selos++};
 const push=sim.push;sim.push=function(e){e.type==='av-selo'&&selos++;return push.call(this,e)};
 conf(usaPorta(sim)!==entrada,qual+': a porta não abriu na missão');conf(sim.missoes().some(m=>/Limiar/.test(m.nome)&&!m.feita),qual+': a missão não está no livro');
 sim.entra(sala,V?{x:0,y:200}:{x:450,y:14*32},V?{corte:true}:undefined);roda(sim,1.2);conf(sim.boss?.idChefe===chefe,qual+': cadê o chefe? '+sim.boss?.idChefe);sim.player.invuln=99;sim.mods.incomingDamageMult=0;
 for(let i=0;i<12;i++)roda(sim,1);conf(Number.isFinite(sim.boss.x+sim.boss.y+sim.boss.hp),qual+': conta quebrada no chefe');
 sim.damageEnemy(sim.boss,1e9,0,0);sim.damageEnemy(sim.boss??{},1e9,0,0);roda(sim,.5);const o=sim.coisas.find(o=>o.k==='premio');conf(!!o,qual+': sem prêmio');if(o){if(V){sim.player.x=o.x;sim.player.y=o.y;roda(sim,.4)}else{sim.usa(o);roda(sim,.4)}}
 conf(selos===1&&!l.aberto,qual+': a brasa veio '+selos+' vezes');conf(sim.missoes().some(m=>/Limiar/.test(m.nome)&&m.feita),qual+': o livro não marcou a brasa');roda(sim,2);conf(selos===1,qual+': a brasa veio de novo');conf(usaPorta(sim)!==entrada,qual+': a porta fechou depois');
 // quem já tinha vencido o chefe numa volta anterior recebe a brasa ao entrar
 const l2={aberto:true,verso:'x'},s2=novo(qual,'marshal',{limiar:l2});s2.marca('chefe-caiu:'+chefe);s2.marca('premio:'+chefe);s2.entra(sala,V?{x:0,y:200}:{x:450,y:14*32},V?{corte:true}:undefined);roda(s2,1.5);conf(!l2.aberto,qual+': chefe já vencido trancou a missão')}
}
// ----- Expedição: cada habilidade ativa, nos três encaixes
for(const cls of X.tr){
 const l=X.ARVORE[cls].habs.filter(h=>!X.PASSIVAS[h.id]).map(h=>X.HABS[h.id]);
 l.forEach((h,i)=>{for(const enc of [0,1,2]){
  const CDS=['abilityCd','segCd','terCd'],cd=CDS[enc],tecla=['ability','habX','habC'][enc],habs=[null,null,null];habs[enc]=h.id;
  const sim=new X.dm({...build(cls,20,5),habs,niveis:{[h.id]:1},seed:3+i,startWave:3,souls:[]}),p=sim.player;sim.weaponCd=1e9;sim.fireWeapon=()=>{};
  const f=(t,inp={})=>{for(let T=0;T<t;T+=1/60){sim.levelChoice=null;sim.pendingLevelUps=0;sim.step(1/60,{moveX:0,moveY:0,...inp});inp={moveX:inp.anda?1:0,anda:inp.anda}}};
  for(const m of sim.enemies)m.active=false;
  const alvos=[60,-75,95,130].map((dx,j)=>sim.placeEnemy('brute',p.x+dx,p.y+j*12-18,{hpMultiplier:60,damageMultiplier:0,speedMultiplier:.01}));
  if(['almas','chamado','reaper_spectral_whirl','legiao','ossos'].includes(h.id))sim.corpses=[{x:p.x+60,y:p.y,arch:'skeleton'},{x:p.x-60,y:p.y,arch:'skeleton'}];
  if(h.id==='ceifa')alvos[0].hp=alvos[0].maxHp*.2;
  p.hp=sim.maxHp*.5;const hp0=p.hp,g0=sim.allies.length;
  f(1/60,{[tecla]:true,moveX:1});conf(sim[cd]>0,cls+' '+h.id+' não entrou em recarga');conf(CDS.every(c=>c===cd||!(sim[c]>0)),h.id+' gastou outra recarga');
  if(h.id==='muralha'||h.id==='casca'){p.invuln=0;const v=p.hp;sim.damagePlayer(30);conf(p.hp>=v,h.id+' deixou passar o golpe')}
  if(h.id==='morte'){p.invuln=0;sim.damagePlayer(1e6);conf(p.hp>=1&&!sim.ended,'a Forma da Morte morreu');p.hp=hp0}
  if(h.id==='voto'){conf(sim.escudos===3,'sem três selos');p.invuln=0;const v=p.hp;sim.damagePlayer(30);conf(p.hp>v&&sim.escudos===2,'o selo não curou')}
  if(h.id==='bencao')conf(p.hp>hp0&&sim.escudos>0,'a Bênção não curou nem protegeu');
  if(h.id==='estandarte'){f(.1);conf(sim.naBandeira,'o Estandarte não fortalece')}
  if(h.id==='legiao')conf(sim.allies.length>g0,'a Legião não se ergueu');
  if(h.id==='presa'){const a=sim.hc.presa.m,v=alvos.map(m=>m.hp);sim.damageEnemy(a,1000,p.x,p.y);conf(alvos.some((m,j)=>m!==a&&m.hp<v[j]),'a marca não espalhou');sim.damageEnemy(a,1e9,p.x,p.y);f(.1);conf(sim.hc.presa&&sim.hc.presa.m!==a,'a marca não pulou')}
  if(h.id==='aparar'){p.invuln=0;const v=p.hp;sim.damagePlayer(30);conf(p.hp>=v&&alvos.some(m=>m.hp<m.maxHp),'Aparar deixou passar o golpe, ou não respondeu')}
  if(h.id==='cacadoras')for(let k=0;k<3;k++)sim.aposAtaque();
  if(h.id==='aguia'){delete sim.fireWeapon;const c0=sim.projectiles.filter(q=>q.active).length;sim.fireWeapon();const q=sim.projectiles.filter(q=>q.active);conf(q.length>=c0+3&&q.every(o=>o.crit&&o.fura&&o.spr==='flecha'),'o Olho de Águia não mudou as flechas')}
  if(h.id==='desafio'){const a=sim.hc.duelo.m,b=alvos.find(m=>m!==a),x=a.hp,y=b.hp;sim.damageEnemy(a,1000,p.x,p.y);sim.damageEnemy(b,1000,p.x,p.y);conf(x-a.hp>(y-b.hp)*1.3,'o desafiado não sofre mais');const v=p.hp;sim.damageEnemy(a,1e9,p.x,p.y);f(.1);conf(p.hp>v&&sim.hc.duelo?.m!==a&&sim.hc.duelo,'vencer o duelo não curou, ou ele não seguiu')}
  if(h.id==='esporos'){const n=sim.zonas.length,z=sim.zonas[0];const m=sim.placeEnemy('brute',z.x,z.y,{hpMultiplier:1,damageMultiplier:0,speedMultiplier:.01});sim.damageEnemy(m,1e9,p.x,p.y);conf(sim.zonas.length===n+1,'o canteiro não se espalhou')}
  if(h.id==='praga'){const m=[...sim.hc.praga.l][0];conf(!!m,'a Praga não pegou ninguém')}
  const t0=sim[cd];if(h.id==='armadilhas'){alvos[0].x=sim.armas[0].x;alvos[0].y=sim.armas[0].y}
  f(1,{});f(2.4,{moveX:1,anda:1});
  if(h.id==='ceifa')conf(sim.runKills>0&&(sim.corpses.length>0||!sim.ceifaAlmas),'a Hora Marcada não ceifou, ou a alma sumiu');
  conf(['morte','bencao','folego'].includes(h.id)||alvos.some(m=>!m.active||m.hp<m.maxHp),cls+' '+h.id+' não feriu ninguém');
  f(Math.max(0,t0)+.5);conf(!(sim[cd]>0),h.id+' não recarregou');conf(!Object.keys(sim.hc).some(k=>sim.hc[k]&&!['voto','presa'].includes(k)),h.id+' não terminou: '+Object.keys(sim.hc).filter(k=>sim.hc[k]));
  conf(Number.isFinite(p.x+p.y+p.hp),h.id+' estragou a posição');
 }});
 // recargas guardadas na pausa e nível que pesa na força
 const o={...build(cls,20,5),seed:1,startWave:2,souls:[]},a=new X.dm(o);a.segCd=7;a.terCd=5;const b=new X.dm({...o,salvo:a.retrato()});conf(b.segCd===7&&b.terCd===5,cls+': recarga do X ou do C não foi guardada');
}
conf(X.potencia(5)>X.potencia(1)&&X.recarga(5)<X.recarga(1),'subir a habilidade não muda nada');
// ----- Almas de chefe nos três mundos, também quando equipadas lá dentro
for(const qual of ['vale','castelo']){
 const A=[1,2,3,4,5,6,7,8,9].map(a=>X.novaAlma(3,a,a));
 for(const a of A){const sim=novo(qual,'vanguard'),q=qual==='vale';sim.entra(q?'vale:2,2':'salao',q?{x:0,y:60}:{x:300,y:14*32});roda(sim,.8);sim.limpaCampo();const v=sim.maxHp;
  conf(!sim.soulAllies.length,'alma sem ninguém equipar');sim.setSouls([a]);conf(sim.soulAllies.length===1,qual+': a alma equipada lá dentro não apareceu');
  const m=sim.poe('brute',sim.player.x+110,sim.player.y-.01,{hp:900,vel:.01,dano:0});sim.preparaCorpo?.(m);m.dorme=false;sim.fireWeapon=()=>{};roda(sim,8);
  conf(m.hp<m.maxHp,qual+': a alma '+a.aspecto+' não feriu ninguém');conf(Number.isFinite(sim.soulAllies[0].x+sim.soulAllies[0].y),qual+': alma perdida');
  sim.setSouls([]);roda(sim,.1);conf(!sim.soulAllies.length&&!sim.soulMinions.length&&sim.maxHp===v,qual+': tirar a alma não desfez o efeito')}
 const sim=novo(qual,'vanguard',{souls:[A[7]]});conf(sim.soulAllies.length===1&&sim.maxHp>novo(qual,'vanguard').maxHp,qual+': a alma já equipada não entrou');
}
console.log(erros?erros+' erro(s)':'OK: habilidades do Castelo e do Vale, missões, jogo salvo antigo, almas nos três mundos, a árvore das 22 classes e todas as habilidades ativas da expedição funcionam.');process.exitCode=erros?1:0;
`;
new Function('require','process','__filename','__dirname','console','junta','H',s+corpo)(require,process,__filename,__dirname,console,junta,historia);
