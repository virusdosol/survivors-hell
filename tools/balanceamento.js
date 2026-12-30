// Simulador de balanceamento: roda a simulação da horda e dos portais sem navegador, com um robô de reação humana.
// Uso: node tools/balanceamento.js                 → ondas e portais das 3 classes em 3 perfis (leva cerca de 1 min)
// As bordas da arena (muros, margem e estátuas) valem na simulação; SEM_BORDA=1 volta ao círculo aberto.
// SO_HORDA=1 mede só as hordas; N e SEG mudam o número de partidas e o limite de segundos por tarefa.
// As classes sobem com o nível (Noviço até o 24, 1ª no 25, 2ª no 50, 3ª no 75); RAMO=1 segue o segundo caminho e CLASSES=royal,druid mede classes avulsas.
// CHEFE=1 troca as peças da loja pelo conjunto do chefe anterior ao portal medido.
// PERFIS=0:0,10:2 mede só as hordas desses perfis (nível:equipamento).
// SO_RITO=1 mede as duas lutas próprias da missão da 3ª classe (Vigília e Limiar), nos níveis 50, 62 e 75. O robô acerta a ordem das piras.
// O robô não absorve fantasmas; use EAT=1 para ele segurar R com o Ceifador.
const fs=require('fs'),vm=require('vm'),path=require('path');
let s=fs.readFileSync(path.join(__dirname,'../src/game/game.js'),'utf8');
// a arte do Castelo é um módulo à parte: a simulação só precisa dos nomes. Classes, habilidades e save entram inteiros.
const poeModulos=(t)=>t.replace(/^import (\{[^}]*\}) from "\.\/(habilidades|classes|perfil|ascensao|limiar)\.js";$/mg,(_,n,m)=>`const ${n}=(()=>{${poeModulos(fs.readFileSync(path.join(__dirname,`../src/game/${m}.js`),'utf8')).replace(/^export /mg,'')}\nreturn ${n}})();`);
s=poeModulos(s);
s=s.slice(0,s.indexOf('var dh = class extends')).replace(/^\s*import \{([^}]*)\} from .*$/mg,(_,n)=>n.split(',').map(x=>`var ${x.trim()}={};`).join('')).replace(/^\s*import .*$/mg,'')+';globalThis.X={dm,ef,nr,ea,rr,somaPassivas,distribui,caminhoDe,raizDe,armaDe,grauDe,filhasDe,NIVEL_GRAU,habsEquipadas,niveisHab,HABS,up,ii,HORDE,cp,BOSS_MOVES,itemPrice,tm,PODERES,novaAlma,defRito,shopGen,sellValue,icUrl:0,iconCell,maskOk,modsDoEquipamento,donsDoEquipamento,get mask(){return ARENA_MASK}};process.env.SEM_BORDA||(ARENA_MASK=arenaMask(process.argv[3]==="portal"));';
// remove o carregador de módulos do topo
s=s.replace(/\(function \(\) \{\n  let e = document\.createElement\(`link`\)[\s\S]*?\n\}\)\(\);\n/,'');
const stub=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':k==='prototype'?{}:stub,apply:()=>stub,construct:()=>({})});
const w={location:{search:''},navigator:{userAgent:'',maxTouchPoints:0},matchMedia:()=>({matches:false}),devicePixelRatio:1,console,Math,process,setTimeout:()=>0,Image:function(){},document:stub,localStorage:undefined,innerWidth:1280,innerHeight:720};w.window=w;w.Phaser={Scene:class{},GameObjects:{Container:class{},Graphics:class{}},Math:stub,Textures:stub,Input:stub,Scale:stub,AUTO:0};w.globalThis=w;w.addEventListener=()=>{};
w.fetch=()=>{};
vm.createContext(w);vm.runInContext(s,w);
const X=w.X;
const MAIN={vanguard:['strength','vitality'],reaper:['strength','agility'],arcanist:['intellect','vitality'],archer:['agility','vitality'],fencer:['strength','vitality']};
const GEAR={vanguard:['elmo','armadura','relicario','ring'],reaper:['capacete','peitoral','amuleto','bracelet'],arcanist:['coroa','couraca','orbe','amulet'],archer:['capacete','peitoral','amuleto','bracelet']};
// Classe que o jogador teria no nível L: Noviço até o 24, e a linhagem sobe no 25, no 50 e no 75. RAMO=1 segue o segundo caminho.
const RAMO=+(process.env.RAMO||0);
const classeNo=(cls,L)=>{if(X.grauDe(cls)!==1)return cls;if(L<X.NIVEL_GRAU[1])return'novice';if(L>=X.NIVEL_GRAU[2])cls=X.filhasDe(cls)[RAMO];if(L>=X.NIVEL_GRAU[3])cls=X.filhasDe(cls)[0];return cls};
// perfil: nivel do perfil L, nivel de equipamento g (1..10) ou 0
function build(cls,L,g,o={}){
  const raiz=X.armaDe(cls),duplo=['reaper','archer','fencer'].includes(X.raizDe(cls));cls=classeNo(cls,L);
  let c=X.nr[cls],a={...c.baseAttributes};
  if(duplo){a.strength+=Math.ceil(L*.35);a.agility+=Math.floor(L*.3);a.vitality+=Math.floor(L*.35)}else{a[MAIN[raiz][0]]+=Math.ceil(L*.6);a[MAIN[raiz][1]]+=Math.floor(L*.4);}
  let eq={};const find=(re)=>Object.keys(X.ea).find(k=>re.test(k));
  const arma=raiz; // cada linhagem usa um tipo de arma
  if(g>0){const G=GEAR[raiz];
   eq.weapon=find(new RegExp(`^shop_weapon_${arma}_${g}$`));eq.helmet=find(new RegExp(`^shop_helmet_${G[0]}_${g}$`));eq.armor=find(new RegExp(`^shop_armor_${G[1]}_${g}$`));eq.relic=find(new RegExp(`^shop_relic_${G[2]}_${g}$`));
   for(let i=1;i<=3;i++)eq['acc'+i]=find(new RegExp(`^shop_acc_\\w+_${Math.max(1,Math.ceil(g*.6))}$`));}
  if(o.relic)eq.relic=o.relic;
  // conjunto do chefe `o.chefe`: as peças que ele solta nas duas lutas
  if(o.chefe)Object.assign(eq,{weapon:`boss-${o.chefe}-weapon-${arma}`,helmet:`boss-${o.chefe}-helmet`,armor:`boss-${o.chefe}-armor`,relic:`relic-${o.chefe}`});
  if(o.asc)Object.assign(eq,{weapon:`asc-${o.asc}-weapon-${arma}`,helmet:`asc-${o.asc}-helmet`,armor:`asc-${o.asc}-armor`});
  const perfil={classId:cls,profileLevel:Math.max(1,L),habil:{}};perfil.habil=X.distribui(perfil);
  const m=X.somaPassivas(perfil,{...X.rr});for(const[k,v]of Object.entries(c.passive.modifiers))m[k]+=v;
  const corpo=Object.fromEntries(Object.entries(eq).filter(([,v])=>v).map(([k,v])=>[k,{itemId:v}]));
  for(const[k,v]of Object.entries(X.modsDoEquipamento(corpo)))m[k]+=v;
  const habs=X.habsEquipadas(perfil),niveis=X.niveisHab(perfil);
  return {classId:cls,habs,niveis,dons:X.donsDoEquipamento(corpo),...X.ef({classId:cls,effectiveAttributes:a,equipment:corpo,modifiers:m}),relicId:eq.relic&&/^relic-/.test(eq.relic)?eq.relic:null,eq};
}
const rng=(e)=>{let t=e>>>0;return()=>{t=(t+0x6d2b79f5)>>>0;let e=t;return((e=Math.imul(e^(e>>>15),e|1)),(((e^=e+Math.imul(e^(e>>>7),e|61))^(e>>>14))>>>0)/4294967296)}};
// jogador mediano: reage com atraso, mantém distância da arma, sai das áreas marcadas
function play(cfg,{maxT=600,maxWave=99,skill=+(process.env.SK||.6),trace}={}){
  const sim=new X.dm(cfg),dt=1/30,R=rng(cfg.seed||1);let t=0,ev={},dir={x:1,y:0},think=0,inp={moveX:0,moveY:0},log=[],menus=0,itens=0,bossT=null,golpes=[];
  sim.onPickup=()=>{itens++};const want={hunter:120,executioner:120,royal:85}[cfg.classId]??({vanguard:58,reaper:58,arcanist:220,archer:220,fencer:80}[X.raizDe(cfg.classId)]);
  // INICIO=500 começa nessa horda, com os níveis e as melhorias de quem chegou até ela
  if(cfg.startWave>1){let xp=0;for(let w=1;w<cfg.startWave;w++)xp+=220+240*(1-Math.exp(-w/60))+.35*w;sim.addXp(xp);while(sim.levelChoice){const L=sim.levelChoice,q=L.filter(id=>sim.nivelDe(id)>0);sim.chooseUpgrade((q.length?q:L)[0])}sim.player.hp=sim.maxHp}
  const fim=Date.now()+1e3*(process.env.SEG||12);while(!sim.ended&&t<maxT&&((t*30|0)%64||Date.now()<fim)){t+=dt;
    if(sim.levelChoice){const L=sim.levelChoice,q=L.filter(id=>sim.nivelDe(id)>0);menus++;sim.chooseUpgrade((q.length&&R()<.6?q:L)[Math.floor(R()*(q.length&&R()<.6?q.length:L.length))]??L[0]);if(sim.wave>=maxWave)break;continue;}
    const p=sim.player;think-=dt;inp={moveX:inp.moveX,moveY:inp.moveY,consume:inp.consume};
    if(think<=0){think=(.12+.1*R())*(skill<1?2.2:1);let vx=0,vy=0;
      const boss=sim.boss;let near=null,nd=1e9;for(const m of sim.enemies)if(m.active){const d=Math.hypot(m.x-p.x,m.y-p.y);if(d<nd){nd=d;near=m}
        if(d<want*.8){vx-=(m.x-p.x)/d*(1-d/want);vy-=(m.y-p.y)/d*(1-d/want)}}
      const tg=boss||near;if(tg){const d=Math.hypot(tg.x-p.x,tg.y-p.y)||1,w=boss===tg?want+tg.radius*.6:want;const k=d>w?1:-.5;vx+=(tg.x-p.x)/d*k+-(tg.y-p.y)/d*.5;vy+=(tg.y-p.y)/d*k+(tg.x-p.x)/d*.5;}
      const c=Math.hypot(p.x,p.y);if(c>(sim.arenaR||1120)*.8){vx-=p.x/c*1.5;vy-=p.y/c*1.5}
      if(X.mask)for(let k=0;k<12;k++){const a=k*Math.PI/6,u=Math.cos(a),v=Math.sin(a);if(!X.maskOk(X.mask,p.x+u*95,p.y+v*95)){vx-=u*.7;vy-=v*.7}}
      for(const q of sim.projectiles)if(q.active&&q.hostile){const dx=p.x-q.x,dy=p.y-q.y,d=Math.hypot(dx,dy);if(d<90&&R()<skill*.8){const v=Math.hypot(q.vx,q.vy);const s=Math.sign(dx*-q.vy+dy*q.vx)||1;vx+=-q.vy/v*s*1.6;vy+=q.vx/v*s*1.6;}}
      for(const z of sim.zonas)if(!z.amigo){const dx=p.x-z.x,dy=p.y-z.y,d=Math.hypot(dx,dy)||1;if(d<z.r+20){vx+=dx/d*3;vy+=dy/d*3}}
      for(const f of sim.feixes){const a=Math.atan2(p.y-f.src.y,p.x-f.src.x);let q=a-f.ang;q=Math.atan2(Math.sin(q),Math.cos(q));if(Math.abs(q)<.8){const s=Math.sign(f.giro);vx+=-Math.sin(a)*s*3;vy+=Math.cos(a)*s*3;if(Math.abs(q)<.2&&R()<.6*skill)inp.dash=true}}
      for(const b of sim.bonusChao){const d=Math.hypot(b.x-p.x,b.y-p.y);if(d<260){vx+=(b.x-p.x)/d*.8;vy+=(b.y-p.y)/d*.8}}
      const totem=sim.enemies.find(m=>m.active&&(m.totem||m.fixo));if(totem){const d=Math.hypot(totem.x-p.x,totem.y-p.y)||1;if(d>want){vx+=(totem.x-p.x)/d*1.6;vy+=(totem.y-p.y)/d*1.6}}
      const rt=sim.rito;if(rt){
        const alvo=rt.fase==='acende'?rt.piras[rt.seq[rt.feito]]:rt.fase==='chefe'?rt.piras.filter(q=>!q.acesa).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0]:null;
        if(alvo){const d=Math.hypot(alvo.x-p.x,alvo.y-p.y)||1;if(alvo.presa){vx+=p.x>alvo.x?4:-4}else if(d>40){vx+=(alvo.x-p.x)/d*3;vy+=(alvo.y-p.y)/d*3}else{vx*=.15;vy*=.15}}
        // não passa por dentro das outras piras durante a ordem
        if(rt.fase==='acende')for(const q of rt.piras)if(q!==alvo){const d=Math.hypot(q.x-p.x,q.y-p.y)||1;if(d<85){vx-=(q.x-p.x)/d*5;vy-=(q.y-p.y)/d*5}}
      }
      const z=boss?.asc;if(z){
        if(z.olho){const o=z.olho,d=Math.hypot(o.x-p.x,o.y-p.y)||1;if(d>o.r-45){vx+=(o.x-p.x)/d*6;vy+=(o.y-p.y)/d*6}}
        for(const q of z.pocos){const dx=p.x-q.x,dy=p.y-q.y,d=Math.hypot(dx,dy)||1;if(d<170){vx+=dx/d*3.5;vy+=dy/d*3.5}}
        for(const a of z.aneis){const d=Math.hypot(p.x-a.x,p.y-a.y)-a.r;if(!a.bateu&&d>0&&d<34&&R()<skill)inp.dash=true}
        if(z.n===1&&boss.ai.state!=='rec'){const a=z.ang+Math.PI,qx=boss.x+Math.cos(a)*want,qy=boss.y+Math.sin(a)*want,d=Math.hypot(qx-p.x,qy-p.y)||1;const g=Math.atan2(p.y-boss.y,p.x-boss.x),f=Math.atan2(Math.sin(a-g),Math.cos(a-g));if(Math.abs(f)>1.2){vx+=-Math.sin(g)*Math.sign(f)*2.4;vy+=Math.cos(g)*Math.sign(f)*2.4}}
      }
      for(const h of sim.hazards)if(!h.friendly&&h.t<h.tMax*.75){
        if(h.shape==='safe'){let b=null,bd=1e9;for(const s of h.seguros){const d=Math.hypot(s.x-p.x,s.y-p.y);if(d<bd){bd=d;b=s}}if(bd>b.r-25){vx+=(b.x-p.x)/bd*8;vy+=(b.y-p.y)/bd*8;if(bd-b.r>h.t*170&&R()<skill)inp.dash=true}continue;}
        if(h.shape==='line'){const ux=Math.cos(h.ang),uy=Math.sin(h.ang),dx=p.x-h.x,dy=p.y-h.y,l=dx*ux+dy*uy,s=dx*-uy+dy*ux;if(l>-20&&l<h.len+30&&Math.abs(s)<h.w+24){vx+=-uy*Math.sign(s||1)*4;vy+=ux*Math.sign(s||1)*4;if(h.t<.25&&R()<.7*skill)inp.dash=true}}
        else if(sim.hazardHits(h,p.x,p.y,18)){const dx=p.x-h.x,dy=p.y-h.y,d=Math.hypot(dx,dy)||1,s=h.shape==='ring'&&d<(h.r+h.r0)/2?-1:1;vx+=dx/d*s*4;vy+=dy/d*s*4;const need=(h.shape==='ring'&&s<0?d-h.r0:h.r-d)+18;if(need>h.t*185&&R()<.85*skill)inp.dash=true}}
      const v=Math.hypot(vx,vy)||1;inp.moveX=vx/v;inp.moveY=vy/v;
      inp.ability=nd<(want>100?300:110)&&R()<.5;inp.habX=nd<(want>100?300:150)&&R()<.5;inp.habC=nd<(want>100?300:150)&&R()<.5;inp.relic=nd<260&&R()<.3;inp.pick=X.raizDe(cfg.classId)==='reaper'||R()<.3;inp.consume=!!process.env.EAT&&(inp.consume?sim.allies.length>5:sim.allies.length>25);
      }
    if(bossT===null&&sim.boss){bossT=t;golpes.push(Math.round(100*sim.boss.damage*sim.mods.incomingDamageMult/sim.maxHp))} if(bossT!==null&&!sim.boss){log.push(+(t-bossT).toFixed(1));bossT=null}
    const hp=p.hp;const evs=sim.step(dt,inp);inp.dash=inp.ability=inp.habX=inp.habC=inp.relic=inp.pick=false;
  }
  return{t,wave:sim.wave,lvl:sim.runLevel,kills:sim.runKills,coins:sim.runCoins,xp:sim.totalXp,reason:sim.endReason||'limite',boss:log,hp:sim.player.hp/sim.maxHp,ghosts:sim.allies.length,menus,itens,force:sim.ghostForce,golpes,sim};
}

// almas que um jogador costuma ter quando chega a cada portal
const ALMAS=n=>n<5?[8,1,6].map(a=>X.novaAlma(2,a,a)):n<10?[8,1,6,5,8].map((a,i)=>X.novaAlma(3,a,i)):[8,1,6,5,8].map((a,i)=>X.novaAlma(4,a,i));
const {fork}=require('child_process'),md=a=>[...a].sort((x,y)=>x-y)[a.length>>1],CL=(process.env.CLASSES||'vanguard,reaper,arcanist').split(',');
if(process.argv[2]==='--tarefa'){
  const [tipo,c,L,g,n]=[process.argv[3],process.argv[4],...process.argv.slice(5).map(Number)],b=build(c,L,g,{asc:tipo==='asc'&&n>1?n-1:0,chefe:tipo==='asc'?10:process.env.CHEFE&&(n>1?n-1:tipo==='horda'&&g>=10?10:0)}),r=[],T0=Date.now();
  if(tipo==='horda'){for(let i=0;i<+(process.env.N||5)&&Date.now()-T0<1e3*(process.env.SEG||12);i++)r.push(play({...b,seed:i*77+3,startWave:+(process.env.INICIO||1),souls:g>=10?ALMAS(10):[]},{maxT:+(process.env.MAXT||3000),maxWave:+(process.env.MAXH||60)}));
    console.log(`horda     nível ${L} equip ${g} ${b.classId.padEnd(13)} chega à ${md(r.map(x=>x.wave))} [${r.map(x=>x.wave+(x.reason==='limite'?'+':''))}] ouro ${md(r.map(x=>x.coins))} menus ${md(r.map(x=>x.menus))} itens ${md(r.map(x=>x.itens))} abates ${md(r.map(x=>x.kills))} xp ${md(r.map(x=>x.xp))} ${md(r.map(x=>x.t|0))}s chefes ${r[0].boss.join('/')}s · golpe do chefe tira ${r[0].golpes.join('/')}% da vida`);}
  else if(tipo.startsWith('rito-')){for(let i=0;i<(+process.env.NP||12);i++)r.push(play({...b,seed:i*91+5,boss:X.defRito(tipo.slice(5)),souls:ALMAS(4)},{maxT:600}));const w=r.filter(x=>x.reason==='boss-victory');
    console.log(`${tipo.slice(5).padEnd(8)} nível ${L} equip ${g} ${b.classId.padEnd(13)} vence ${w.length}/${r.length} em ${w.length?md(w.map(x=>x.t|0)):'-'}s; chefe ${w.length?md(w.map(x=>x.boss[0]|0)):'-'}s, tira ${r.find(x=>x.golpes.length)?.golpes[0]}% da vida; derrotas em ${r.filter(x=>x.reason!=='boss-victory').map(x=>`${x.reason==='limite'?'tempo ':''}${x.sim.rito.fase}${x.sim.rito.n}:${x.t|0}s${x.sim.boss?` ${Math.round(100*x.sim.boss.hp/x.sim.boss.maxHp)}%`:''}`).join(' ')}`);}
  else{for(let i=0;i<(+process.env.NP||12);i++)r.push(play({...b,seed:i*91+5,boss:tipo==='asc'?{...X.ii[n-1],asc:!0}:X.ii[n-1],souls:ALMAS(n)},{maxT:500}));const w=r.filter(x=>x.reason==='boss-victory');
    console.log(`${tipo==='asc'?'terceira':'portal'} ${String(n).padStart(2)} nível ${L} equip ${g} ${b.classId.padEnd(13)} vence ${w.length}/${r.length} em ${w.length?md(w.map(x=>x.t|0)):'-'}s; golpe tira ${r[0].golpes[0]}% da vida; nas derrotas o chefe fica com ${r.filter(x=>x.reason!=='boss-victory').map(x=>x.sim.portalBoss?Math.round(100*(x.sim.boss?.hp??0)/(x.sim.boss?.maxHp??1))+'%':'').join(' ')}`);}
}else{
  const fila=[];if(!process.env.SO_PORTAL)for(const[L,g]of process.env.PERFIS?process.env.PERFIS.split(',').map(x=>x.split(':').map(Number)):[[0,0],[20,3],[38,5],[78,8],[105,10]])for(const c of CL)fila.push(['horda',c,L,g]);
  if(!process.env.SO_HORDA)for(const[n,L,g]of[[1,38,5],[5,78,8],[10,105,10],...(process.env.CHEFE?[[2,48,6],[3,57,7],[7,88,9]]:[])])for(const c of CL)fila.push(['portal',c,L,g,n]);
  // SO_ASC=1,5,10 mede só a terceira luta desses portões, com as peças que o jogador teria
  if(process.env.SO_ASC){fila.length=0;for(const n of process.env.SO_ASC.split(',').map(Number))for(const c of CL)fila.push(['asc',c,108+3*n,10,n])}
  if(process.env.SO_RITO){fila.length=0;for(const t of ['vigilia','sombra'])for(const[L,g]of[[50,6],[62,7],[75,8]])for(const c of CL)fila.push(['rito-'+t,c,L,g,1])}
  const prox=()=>{const t=fila.shift();t&&fork(__filename,['--tarefa',...t.map(String)]).on('exit',prox)};for(let i=0;i<4;i++)prox();
}
