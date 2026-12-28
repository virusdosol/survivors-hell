// Prova, sem navegador, que cada mundo só usa as próprias habilidades, que todas funcionam e que a missão do Vale guia até o fim.
// Uso: node tools/testar_habilidades.js
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'../src/game');
const junta=(f)=>fs.readFileSync(path.join(R,f),'utf8').replace(/^import \{([^}]*)\} from "\.\/([\w-]+\.js)";\n/mg,(_,n,g)=>{let c=junta(g);return `const {${n}}=(()=>{${c.replace(/^export /mg,'')}\nreturn {${n}}})();\n`});
let s=fs.readFileSync(path.join(__dirname,'balanceamento.js'),'utf8').split('// almas que um jogador')[0];
s=s.replace("let s=fs.readFileSync(path.join(__dirname,'../src/game/game.js'),'utf8');","let s=junta('game.js');")
 .replace("s=s.slice(0,s.indexOf('var dh = class extends'))","s=s.slice(0,s.indexOf('function i_(e)'))")
 .replace("ii,HORDE","ii,vale,castelo,HORDE").replace("innerHeight:720","innerHeight:720,HTMLElement:class{},requestAnimationFrame:()=>0");
const historia=new Function(fs.readFileSync(path.join(R,'vale-historia.js'),'utf8').replace(/^export /mg,'')+';return{HISTORIA,MISSOES,NPCS,CONTA,MARCOS,caminho}')();
const corpo=`
let erros=0;const conf=(ok,m)=>{ok||(erros++,console.log('ERRO: '+m))};
const {HISTORIA,MISSOES,NPCS,CONTA,MARCOS}=H;
const novo=(qual,cls,extra={})=>{const V=qual==='vale',C=X[qual],sim=new (V?C.ValeSim:C.CasteloSim)({...build(cls,20,5,{}),seed:7,souls:[],progresso:null,...extra},V?C.VALE:C.CASTELO);sim.comeca();while(sim.fala)sim.fechaFala();return sim};
const roda=(sim,t,inp={})=>{for(let T=0;T<t;T+=1/60){sim.step(1/60,{moveX:0,moveY:0,...inp});inp={};while(sim.fala)sim.fechaFala()}};
const entradas=['ability','hab1','hab2'];
// ----- Castelo: três habilidades por classe
for(const cls of ['vanguard','reaper','arcanist','paladin','templar','druid','hunter']){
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
  const sim=novo('vale','reaper');sim.entra('vale:2,2',{x:0,y:60});roda(sim,.8);sim.limpaCampo();sim.s.dom[h.id]=1;sim.s.eq=[null,h.id,null];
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
 conf(sim.s.pontos===8&&sim.s.dom.bumerangue&&sim.s.dom.coracao&&sim.s.dom.onda&&!sim.s.dom.laminas,'jogo salvo antigo não virou poderes do vale');conf(sim.flag('feita:cacada'),'pedido antigo se perdeu');conf(sim.passo.i===11,'missão no passo errado: '+sim.passo.i);}
// ----- Missão principal: em cada passo há rota da Nascente até o alvo, só por passagens que já dá para abrir
{const sim=novo('vale','vanguard'),T=X.vale.TELAS;
 const npcs=new Set(Object.values(T).flatMap(t=>Object.values(t.itens).map(o=>o.npc).filter(Boolean)));
 for(const k in NPCS)conf(npcs.has(k),'morador sem lugar no mapa: '+k);
 HISTORIA.forEach((p,i)=>{
  conf(sim.passo?.i===i,'passo '+i+' fora de ordem: '+sim.passo?.i);conf(!!T[p.alvo],'alvo inexistente '+p.alvo);
  const r=H.caminho(T,'vale:2,3',p.alvo,(s)=>sim.abre(s));conf(!!r,'sem rota até '+p.alvo);
  sim.entra('vale:2,3',{x:0,y:120});conf(p.alvo==='vale:2,3'||!!sim.guia(),'sem seta no passo '+i);
  let id='vale:2,3';for(const x of r??[]){conf(x.de===id,'rota quebrada');id=x.para;if(x.lado){const g=T[x.de].saidas[x.lado],q={X:'tem:bomba',R:'tem:bomba','^':'tem:chama'}[g.tipo];conf(!q||sim.flag(g.flag)||sim.flag(q),'passo '+i+' passa por '+x.de+' '+x.lado+' sem a ferramenta')}}
  if(p.npc){sim.entra(p.alvo,{x:0,y:120});const o=sim.coisas.find(q=>q.npc===p.npc);conf(sim.sinal(o)==='!','sem ! em '+p.npc+' no passo '+i);sim.conversa(o);while(sim.fala)sim.fechaFala()}
  else for(const x of ['tem:bomba','chefe:raiz','runa:0','tem:chama','chefe:mare','runa:1','tem:botas','chefe:brasa','runa:2','abre:sant:0,1','fim'])if(!p.ok(sim)){sim.s.visto[p.alvo]=1;if(!p.ok(sim)){const ja=sim.flag(x);sim.marca(x);p.ok(sim)||ja||delete sim.s.flags[x]}}
  conf(p.ok(sim),'passo '+i+' não se cumpre');
 });conf(sim.passo===null,'a missão não terminou');conf(sim.s.dom.centelha===1&&sim.s.eq[0]==='centelha','o Eremita não deu a Centelha');}
// ----- Pedidos: aceitar, cumprir e receber
for(const m of MISSOES){
 const sim=novo('vale','vanguard'),T=X.vale.TELAS,t=Object.values(T).find(t=>Object.values(t.itens).some(o=>o.npc===m.npc));m.depois&&(sim.marca('eremita'),sim.marca(m.depois));
 const fala=()=>{sim.entra(t.id,{x:0,y:120});const o=sim.coisas.find(q=>q.npc===m.npc);const k=sim.sinal(o);sim.conversa(o);while(sim.fala)sim.fechaFala();return k};
 conf(fala()==='!',m.id+': sem !');conf(sim.flag('aceita:'+m.id),m.id+' não foi aceito');conf(sim.missoes().length===2,m.id+' fora do livro');fala();conf(!sim.flag('feita:'+m.id),m.id+' entregue sem cumprir');conf(!!T[m.alvo(sim)],m.id+' aponta para tela inexistente');
 if(m.id==='cacada')sim.s.abates=40;if(m.id==='esporos')for(let i=0;i<6;i++)sim.killEnemy(sim.poe('mushroom',0,0));
 if(m.id==='mato')for(let i=0;i<40;i++)sim.golpeia({k:'mato',corta:1,x:0,y:0});if(m.id==='viking')sim.da('quest:lanterna');if(m.id==='marcos')MARCOS.forEach(x=>sim.marca('marco:'+x));
 if(m.id==='kira'){sim.entra('vale:3,2',{x:0,y:0});sim.conversa(sim.coisas.find(o=>o.npc==='pim'));while(sim.fala)sim.fechaFala();conf(!sim.coisas.some(o=>o.npc==='pim'),'Pim não saiu do brejo')}
 if(m.id==='minerio'){sim.entra('vale:4,1',{x:0,y:0});sim.usa(sim.coisas.find(o=>o.k==='achado'));}
 while(sim.fala)sim.fechaFala();
 const antes=JSON.stringify([sim.s.frascosMax,sim.s.frag,sim.s.pontos,sim.energiaMax,sim.drops.length]);conf(fala()==='?',m.id+': sem ? na entrega');conf(sim.flag('feita:'+m.id),m.id+' não foi entregue');
 conf(JSON.stringify([sim.s.frascosMax,sim.s.frag,sim.s.pontos,sim.energiaMax,sim.drops.length])!==antes,m.id+' não deu a recompensa');
}
// ----- Expedição: o Q do Ceifador explode as almas do chão, e só o E chama fantasmas
{const o=build('reaper',20,5,{}),sim=new X.dm({...o,seed:3,startWave:5,souls:[]});sim.limpa?.();for(const m of sim.enemies)m.active=false;
 const p=sim.player;sim.corpses=[{x:p.x+300,y:p.y,arch:'skeleton'},{x:p.x+330,y:p.y,arch:'skeleton'},{x:p.x+20,y:p.y,arch:'skeleton'}];
 const m=sim.placeEnemy('brute',p.x+315,p.y,{hpMultiplier:900,damageMultiplier:0,speedMultiplier:.01}),h=m.hp;sim.abilityCd=0;sim.useAbility();
 conf(m.hp<h,'a explosão não feriu o monstro');conf(!sim.corpses.length,'sobraram almas no chão');conf(sim.allies.length===0,'o Q ainda cria fantasmas');conf(sim.ghostForce===3,'as almas não viraram dano: '+sim.ghostForce);
 sim.corpses=[{x:p.x+5,y:p.y,arch:'skeleton'}];sim.loot=[];sim.soulDrops=[];sim.pickup();conf(sim.allies.length===1&&sim.ghostForce===3,'o E não chamou o fantasma');}
console.log(erros?erros+' erro(s)':'OK: habilidades do Castelo e do Vale, missões, jogo salvo antigo e o Q do Ceifador funcionam.');process.exitCode=erros?1:0;
`;
new Function('require','process','__filename','__dirname','console','junta','H',s+corpo)(require,process,__filename,__dirname,console,junta,historia);
