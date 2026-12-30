// Mede as lutas de chefe do Vale das Runas e do Castelo Carmesim sem navegador, com um robô que anda, esquiva e pula.
// Uso: node tools/balanceamento_aventuras.js   (N=6 lutas por linha; SK=0.6 habilidade do robô; SO=castelo ou SO=conde filtra; TODAS=1 usa as seis 2ªs classes; ALMAS=3 equipa cinco almas desse nível; NV=12 fixa o nível da aventura; MISSAO=1 com SO=cervo ou SO=viuva usa quem chega à missão da 3ª classe)
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'../src/game');
const junta=(f)=>fs.readFileSync(path.join(R,f),'utf8').replace(/^import \{([^}]*)\} from "\.\/([\w-]+\.js)";\n/mg,(_,n,g)=>{let c=junta(g);return `const {${n}}=(()=>{${c.replace(/^export /mg,'')}\nreturn {${n}}})();\n`});
let s=fs.readFileSync(path.join(__dirname,'balanceamento.js'),'utf8').split('// almas que um jogador')[0];
// usa o carregador do balanceamento.js, com os módulos embutidos e o objeto G no fim
s=s.replace("let s=fs.readFileSync(path.join(__dirname,'../src/game/game.js'),'utf8');","let s=junta('game.js');")
 .replace("s=s.slice(0,s.indexOf('var dh = class extends'))","s=s.slice(0,s.indexOf('function i_(e)'))")
 .replace("ii,HORDE","ii,novaAlma,vale,castelo,HORDE").replace("innerHeight:720","innerHeight:720,HTMLElement:class{},requestAnimationFrame:()=>0");
const N=+(process.env.N||6),SK=+(process.env.SK||.6);
const corpo=`
const med=a=>[...a].sort((x,y)=>x-y)[a.length>>1];
function luta(qual,chefe,area,b,seed){
  const V=qual==='vale',C=V?X.vale:X.castelo,sim=new (V?C.ValeSim:C.CasteloSim)({...b,seed,souls:process.env.ALMAS?[8,1,6,5,8].map((a,i)=>X.novaAlma(+process.env.ALMAS,a,i)):[],progresso:null},V?C.VALE:C.CASTELO);
  sim.ouve=0;const s=sim.s,RR=rng(seed);
  if(!V)for(const k of ['tem:asas','tem:nevoa','tem:escama'])s.flags[k]=1;
  sim.comeca();while(sim.fala)sim.fechaFala();
  // níveis que se costuma ter ao chegar àquela área
  sim.runLevel=1+(process.env.NV?+process.env.NV:2+area*3);s.pontos=sim.runLevel-1;
  if(V){const l=['centelha','bumerangue',...(area>2?['raizes','fada']:[]),...(area>3?['onda','coracao']:[]),...(area>4?['meteoro','trevo']:[])];for(const k of l)s.dom[k]=1;s.eq=area>4?['centelha','raizes','meteoro']:area>2?['centelha','bumerangue','raizes']:['centelha','bumerangue',null]}
  else for(const k of ['chicote',...(area>3?['aguabenta']:[]),...(area>4?['pacto','ampulheta']:[]),...(area>5?['morcegos']:[])])s.dom[k]=1;
  for(let i=0;s.pontos>0&&i<200;i++){const h=sim.habsUso.filter(h=>h&&sim.temHab(h));RR()<.5&&h.length?sim.melhora('hab',h[Math.floor(RR()*h.length)].id):sim.melhora('atr',['forca','vigor','foco'][Math.floor(RR()*3)])}
  s.frag=Math.floor(area*.7);sim.recalc();sim.player.hp=sim.maxHp;s.frascos=3;
  const t=Object.values(C[V?'TELAS':'SALAS']).find(t=>V?t.chefe===chefe:t.objs.some(o=>o.chefe===chefe));
  sim.entra(t.id,V?{x:0,y:200}:{x:t.W/2,y:14*32});let T=0,inp={},think=0,gp=0;
  for(;T<300&&!sim.ended;T+=1/60){
    while(sim.fala)sim.fechaFala();
    if(sim.flag('chefe-caiu:'+chefe))return{ok:1,gp,T,hp:sim.player.hp/sim.maxHp,fr:s.frascos};
    if(!gp&&sim.boss)gp=100*sim.boss.damage*sim.mods.incomingDamageMult/sim.maxHp;const p=sim.player,B=sim.enemies.find(m=>m.active&&m.totem)??sim.boss;inp={...inp,dash:false,ability:false,hab1:false,hab2:false,pulou:false,frasco:false};
    if((think-=1/60)<=0){think=.13+.12*RR();inp={ataca:true,frasco:p.hp<sim.maxHp*.4,ability:RR()<.3,hab1:RR()<.2,hab2:RR()<.2,moveX:0,moveY:0,pula:true};
      if(B){const dx=B.x-p.x,dy=B.y-p.y,d=Math.hypot(dx,dy)||1,w={arc:58,sweep:60,lash:110,bolt:190}[sim.weapon.kind]+B.radius*.5;let vx=0,vy=0;const k=d>w?1:-.6;vx+=dx/d*k-dy/d*.3;vy+=dy/d*k+dx/d*.3;
        // o que o chefe pede além de apanhar: tocar a pedra que brilha ou cortar o trigo
        const Q=V&&(sim.selo?.o??sim.coisas.filter(o=>o.trigo&&!o.some).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0]);if(Q){const l=Math.hypot(Q.x-p.x,Q.y-p.y)||1,i=sim.virado>0?-1:1;vx=(Q.x-p.x)/l*i*1.5;vy=(Q.y-p.y)/l*i*1.5}
        for(const h of sim.hazards)if(!h.friendly&&h.t<h.tMax*.8&&(h.shape==='line'?1:1)){const m=h.shape==='line';if(sim.hazardHits(h,p.x,p.y,24)&&RR()<SK+.25){const ex=m?p.x-(h.x+Math.cos(h.ang)*0):p.x-h.x,ey=p.y-h.y;if(m){const s0=-ex*Math.sin(h.ang)+ey*Math.cos(h.ang);vx=-Math.sin(h.ang)*(s0<0?-1:1)*3;vy=Math.cos(h.ang)*(s0<0?-1:1)*3;if(!V&&Math.abs(Math.cos(h.ang))>.5)inp.pulou=h.t<.45}else{const l=Math.hypot(ex,ey)||1;vx=ex/l*3||3;vy=ey/l*3}if(h.t<.28&&RR()<SK)inp.dash=true}}
        for(const q of sim.projectiles)if(q.active&&q.hostile){const ex=p.x-q.x,ey=p.y-q.y,l=Math.hypot(ex,ey);if(l<95&&(q.vx*ex+q.vy*ey)>0&&RR()<SK){if(V){vx+=-q.vy/200*2;vy+=q.vx/200*2}else if(Math.abs(q.vx)>Math.abs(q.vy))inp.pulou=true;else vx=ex<0?-3:3}}
        if(!V){if(dy<-90&&Math.abs(dx)<90&&RR()<.5){inp.pulou=true}if(B.ai?.move==='investida'&&B.ai.state==='act'&&Math.abs(dx)<170&&RR()<SK)inp.pulou=true;inp.moveY=dy<-60?-1:0;inp.moveX=Math.abs(vx)>.25?Math.sign(vx):0;if(d<w&&!inp.moveX)sim.corpo.olha=Math.sign(dx);if(B.ai?.move==='olhar'&&B.ai.state==='tele'&&RR()<SK+.25)inp.moveX=-Math.sign(dx)}
        else{const l=Math.hypot(vx,vy)||1;inp.moveX=vx/l;inp.moveY=vy/l}
        const M=Q&&!sim.selo&&Math.hypot(Q.x-p.x,Q.y-p.y)<150?Q:B;inp.miraX=M.x;inp.miraY=M.y;
      }else inp.moveX=T%2<1?.6:-.6}
    sim.step(1/60,inp);}
  return{ok:0,gp,T,b:sim.boss?sim.boss.hp/sim.boss.maxHp:1};}
const {fork}=require('child_process');
if(process.argv[2]==='-t'){const [q,c,a,L,g,cls]=process.argv.slice(3);const o=build(cls,+L,+g,{chefe:+g>=10?6:0}),r=[];for(let i=0;i<N;i++)r.push(luta(q,c,+a,o,i*71+9));const w=r.filter(x=>x.ok);
  console.log(q.padEnd(8)+c.padEnd(9)+' nível '+String(L).padStart(2)+' equip '+String(g).padStart(2)+' '+o.classId.padEnd(13)+' vence '+w.length+'/'+N+' golpe '+Math.round(r[0].gp)+'% em '+(w.length?med(w.map(x=>x.T|0)):'-')+'s; sobra '+w.map(x=>Math.round(x.hp*100)+'%+'+x.fr).join(' ')+(w.length<N?' | chefe com '+r.filter(x=>!x.ok).map(x=>Math.round(x.b*100)+'%@'+Math.round(x.T)+'s').join(' '):''));}
else{const f=[];for(const [q,c,a] of [['vale','raiz',2],['vale','mare',3],['vale','brasa',4],['vale','sant',5],['vale','gelo',6],['vale','ceifeiro',6],['vale','areia',7],['vale','duna',7],['vale','lua',8],['vale','avesso',9],['castelo','armadura',2],['castelo','lobo',3],['castelo','cerbero',3],['castelo','alquimista',4],['castelo','relogio',4],['castelo','sapa',4],['castelo','morcego',5],['castelo','olho',5],['castelo','naiade',5],['castelo','duplo',5],['castelo','conde',6],['vale','cervo',5],['castelo','viuva',4]].filter(x=>!process.env.SO||x[1]===process.env.SO||x[0]===process.env.SO))for(const [L,g,cl] of (process.env.MISSAO?['paladin','templar','hunter','necromancer','druid','elementalist'].map((c,i)=>[i%2?72:52,i%2?10:7,c]):process.env.TODAS?['paladin','templar','hunter','necromancer','druid','elementalist'].map(c=>[20,5,c]):[[1,0,'vanguard'],[8,2,'arcanist'],[20,5,'reaper'],[55,10,'vanguard'],[20,5,'druid']]))f.push([q,c,a,L,g,cl]);
  const p=()=>{const t=f.shift();t&&fork(__filename,['-t',...t.map(String)]).on('exit',p)};for(let i=0;i<4;i++)p();}
`;
new Function('require','process','__filename','__dirname','console','junta','N','SK',s+corpo)(require,process,__filename,__dirname,console,junta,N,SK);
