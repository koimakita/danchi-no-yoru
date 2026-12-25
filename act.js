// ==== アクション面（2〜8面）の土台 ====
// 世界の単位は画面の1ピクセル（1280×720）。yは足もと。床はふつう600
const FL=600,press={};
const AK={' ':'j',ArrowUp:'j',w:'j',W:'j',z:'z',Z:'z',j:'z',J:'z',x:'x',X:'x',k:'x',K:'x',c:'c',C:'c',l:'c',L:'c',Shift:'c',ArrowDown:'dn',s:'dn',S:'dn'};
addEventListener('keydown',e=>{const k=AK[e.key];if(!k||!ui.hidden||!G.act)return;e.preventDefault();if(!e.repeat){press[k]=G.t;if(k==='z')tapped=true}keys[k]=true});
addEventListener('keyup',e=>{const k=AK[e.key];if(k)keys[k]=false});
addEventListener('blur',()=>{keys.j=keys.z=keys.x=keys.c=keys.dn=false});
for(const [id,k] of [['bJ','j'],['bZ','z'],['bX','x'],['bC','c']]){const b=$(id);
  b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[k]=true;press[k]=G.t;if(k==='z')tapped=true});
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>keys[k]=false)}
// ゲームパッド
const padWas={};
function pad(){const g=(navigator.getGamepads?[...navigator.getGamepads()]:[]).find(Boolean);if(!g)return;
  const ax=g.axes[0]||0,b=i=>g.buttons[i]&&g.buttons[i].pressed,m={l:ax<-.4||b(14),r:ax>.4||b(15),dn:(g.axes[1]||0)>.6||b(13),j:b(0),z:b(2),x:b(3)||b(5)||b(7),c:b(1),a:b(0)};
  for(const k in m)if(!!m[k]!==!!padWas[k]){keys[k]=!!m[k];if(m[k]){press[k]=G.t;if(k==='j'||k==='z')tapped=true}padWas[k]=!!m[k]}}

// ==== 記録 ====
// むずかしさ：0 やさしい、1 ふつう、2 むずかしい、3 狂気。DIF(やさしい, ふつう, むずかしい, 狂気) で値を選ぶ
const DIF=(e,n,h,k=h)=>[e,n,h,k][Save.d.diff]??n;
const Save={d:{clear:0,up:{},diary:[],left:[],easy:false},
  load(){try{Object.assign(Save.d,JSON.parse(localStorage.getItem('danchi8')||'{}'))}catch(e){}if(Save.d.diff==null)Save.d.diff=Save.d.easy?0:1;Save.d.easy=Save.d.diff===0},
  put(){try{localStorage.setItem('danchi8',JSON.stringify(Save.d))}catch(e){}}};
Save.load();
const UPS={hp:['灯をともす','体力が1ふえる'],bat:['太い電池','電池の容量が3割ふえる'],pow:['重いパイプ','殴る力が2割5分ふえる'],lens:['磨いたレンズ','影が早く実体になる'],step:['軽い足','かわしたあと、すぐ動ける'],heal:['娘のおにぎり','電話に出るたびに、次の一撃を一度だけ防ぐ']};

const BRK={};
const Act=(()=>{
  const GR=2200,PH=165,DH=205;let A;
  const sgn=v=>v<0?-1:1,rnd=(a,b)=>a+Math.random()*(b-a),up=k=>Save.d.up[k]||0;
  const hit=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
  const box=e=>({x:e.x-e.w/2,y:e.y-e.h,w:e.w,h:e.h});
  const take=(k,win=.14)=>{if(press[k]>G.t-win){press[k]=-9;return true}return false};
  const maxHp=()=>DIF(9,6,4,2)+up('hp'),maxBat=()=>100*(1+.3*up('bat'));

  // ---- 面を組み立てる道具 ----
  function build(n){
    const D=STAGES[n];
    A={n,D,t:0,slow:0,stop:0,solids:[],haz:[],en:[],items:[],phones:[],deco:[],tips:[],tr:[],shots:[],zones:[],fx:[],stains:[],jets:[],cover:[],lights:[],cam:0,camY:0,len:8000,top:0,fall:860,arena:null,boss:null,clear:false,amb:.5,tint:[1,1,1],bgk:.35,wind:0,flip:0,cp:0,rings:[],
      p:{x:120,y:FL,vx:0,vy:0,dir:1,on:true,hp:maxHp(),bat:maxBat(),st:'free',t:0,inv:0,cd:0,coy:0,combo:0,ph:0,guard:0}};
    const L={A,
      g:(a,b,y=FL)=>A.solids.push({k:'g',x:a,y,w:b-a,h:1600}),
      p:(x,y,w=220,o={})=>{const s={k:'p',x,y,w,h:22,one:true,x0:x,y0:y,...o};A.solids.push(s);return s},
      b:(x,w=90,h=80,y=FL)=>A.solids.push({k:'b',x,y:y-h,w,h}),
      h:(x,w=120,y=FL)=>A.haz.push({x,y,w,h:42}),
      e:(type,x,y=FL,o={})=>{A.en.push(mk(type,x,y,o))},
      phone:(x,y,...say)=>A.phones.push({x,y,say}),
      item:(k,x,y)=>A.items.push({k,x,y}),
      deco:(n,x,h,y=FL)=>A.deco.push({n,x,y,h}),
      stain:(x,r)=>A.stains.push({x,y:FL,r,t:-9,q:(x*7%10)/10,keep:true}),
      cover:(x,h=430)=>{A.cover.push({x,y:FL,h})},
      tip:(x,w,s,m)=>A.tips.push({x,w,s,m}),
      at:(x,fn)=>A.tr.push({x,fn}),
      mid:(a,b,boss)=>{if(!(G.mids||[]).includes(A.n))A.mid={a,b,boss,mid:true}},   // 中ボス。倒したあとは、やり直しても出ない
      arena:(a,b,boss)=>{A.arena={a,b,boss}}};
    D.build(L);const E=LEFT[n];A.min=0;if(E){A.min=-E.w;for(const s of A.solids)if(s.k==='g'&&s.x===0){s.x-=E.w;s.w+=E.w}A.L=E.init(A)}A.items=A.items.filter(i=>i.k!=='diary'||!Save.d.diary.includes(n));
    const T=typeof SET!=='undefined'&&SET[n];if(T&&!(G.sets||[]).includes(n)){const X=A.len+3000;A.sp={T,X,S:{},on:false};T.init(A,X,L,A.sp.S)}
    A.fgs=[];for(let k=0,x=500;x<A.len;k++){x+=1500+((k*577)%900);A.fgs.push({x,i:(k*3)%4})}return A}

  // ---- 敵 ----
  const KIND={
    walker:{h:205,w:70,hp:30,ghost:true,sp:75,poses:['wa1','wa2','wa3','wa4','wa5']},
    hand:{h:105,w:110,hp:16,sp:150},
    mask:{h:120,w:95,hp:18,ghost:true,fly:true},
    rain:{h:225,w:75,hp:42,sp:70},
    doll:{h:205,w:70,hp:34,sp:165},
    ceil:{h:290,w:80,hp:36,sp:135,fly:true},   // 天井の女
    pud:{h:200,w:90,hp:40,sp:95}};            // 水たまりの顔
  function mk(type,x,y,o){const K=KIND[type];return {type,K,x,y,x0:x,y0:y,h:K.h,w:K.w,hp:K.hp,mhp:K.hp,ghost:!!K.ghost,solid:0,lit:0,dir:-1,st:'idle',t:0,ph:Math.random()*9,vx:0,vy:0,kx:0,on:false,...o}}
  const foot=(x,y)=>A.solids.some(s=>!s.off&&x>s.x&&x<s.x+s.w&&Math.abs(s.y-y)<8);
  function walk(e,v,dt){const nx=e.x+v*dt;if(e.air||foot(nx+sgn(v)*30,e.y)&&!A.solids.some(s=>!s.one&&!s.off&&nx+sgn(v)*35>s.x&&nx+sgn(v)*35<s.x+s.w&&s.y<e.y-20&&s.y+s.h>e.y-40))e.x=nx;else return false;return true}
  const AI={
    walker(e,dt,p,d,ad){const slow=e.litNow?.45:1;
      if(e.st==='idle'){e.pose=Math.floor(e.ph*2.4)%2?'wa1':'wa2';if(ad<620){e.dir=sgn(d);walk(e,e.dir*e.K.sp*slow*(e.fast||1),dt);e.ph+=dt*slow}
        if(ad<150&&Math.abs(p.y-e.y)<120&&e.cd<=0){e.st='up';e.t=0}}
      else if(e.st==='up'){e.pose='wa3';if(e.t>.55){e.st='go';e.t=0;Snd.swing(.6)}}
      else{e.pose='wa4';if(e.t<.22){walk(e,e.dir*430,dt);strike(e,{x:e.x+(e.dir>0?0:-125),y:e.y-170,w:125,h:130})}if(e.t>.6){e.st='idle';e.cd=1.1}}},
    hand(e,dt,p,d,ad){
      if(e.st==='idle'){e.pose=Math.floor(e.ph*5)%2?'ha1':'ha2';if(ad<560){e.dir=sgn(d);walk(e,e.dir*e.K.sp*(e.litNow?.4:1),dt);e.ph+=dt}if(ad<230&&e.cd<=0){e.st='up';e.t=0}}
      else if(e.st==='up'){e.pose='ha3';if(e.t>.42){e.st='go';e.t=0;e.vy=-620;e.vx=e.dir*430;e.air=true}}
      else{e.pose='ha4';e.x+=e.vx*dt;strike(e,{x:e.x-50,y:e.y-85,w:100,h:80});if(!e.air||e.t>1.4){e.st='idle';e.cd=.9}}},
    mask(e,dt,p,d,ad){
      if(e.solid>0&&!e.boss){e.pose='ma1';   // 実体になると、手の届く高さまで落ちてくる
        const g=A.solids.filter(s=>!s.off&&e.x>s.x&&e.x<s.x+s.w&&s.y>e.y-10).reduce((m,s)=>Math.min(m,s.y),e.y0+190);e.y=Math.min(e.y+420*dt,Math.max(e.y0,g-45));return}
      e.ph+=dt;e.dir=sgn(d);const ty=e.y0+Math.sin(e.ph*1.6)*28;e.y+=(ty-e.y)*Math.min(1,dt*3);
      if(ad<640){const want=p.x-e.dir*300;e.x+=clamp(want-e.x,-95*dt,95*dt)}
      if(e.st==='idle'){e.pose='ma1';if(ad<620&&Math.abs(p.y-e.y)<(A.vert?300:520)&&e.cd<=0){e.st='up';e.t=0;Snd.scream({vol:.1,len:.8,pitch:520})}}
      else{e.pose=e.t<.55?'ma2':'ma3';if(e.t>.8&&!e.f){e.f=1;const a=Math.atan2(p.y-95-(e.y-60),p.x-e.x);shot({x:e.x,y:e.y-60,vx:Math.cos(a)*330,vy:Math.sin(a)*330,k:'orb',r:24})}if(e.t>1.2){e.st='idle';e.cd=rnd(1.5,2.4);e.f=0}}},
    rain(e,dt,p,d,ad){
      if(e.st==='idle'){e.pose=Math.floor(e.ph*2)%2?'ra1':'ra2';e.guard=true;if(ad<600){if(!(e.turn>0)&&sgn(d)!==e.dir){e.turn=.75}if(e.turn>0&&(e.turn-=dt)<=0)e.dir=sgn(d);if(ad>120)walk(e,e.dir*e.K.sp,dt);e.ph+=dt}
        if(ad<190&&sgn(d)===e.dir&&e.cd<=0){e.st='up';e.t=0;e.guard=false}}
      else if(e.st==='up'){e.pose='ra3';if(e.t>.6){e.st='go';e.t=0;Snd.swing(.5)}}
      else{e.pose='ra4';if(e.t<.2){walk(e,e.dir*300,dt);strike(e,{x:e.x+(e.dir>0?0:-190),y:e.y-150,w:190,h:90})}if(e.t>1){e.st='idle';e.cd=1.3}}},
    doll(e,dt,p,d,ad){   // 照らしている間は動けない。暗がりでは速い
      if(e.litNow){e.pose='do4';e.st='idle';e.cd=Math.max(e.cd,.5);e.arm=false;return}
      if(e.st==='idle'){e.arm=false;e.pose=Math.floor(e.ph*6)%2?'do1':'do2';if(ad<620){e.dir=sgn(d);walk(e,e.dir*e.K.sp,dt);e.ph+=dt}if(ad<170&&e.cd<=0){e.st='up';e.t=0}}
      else if(e.st==='up'){e.pose='do1';if(e.t>.38){e.st='go';e.t=0}}
      else{e.pose='do3';e.arm=true;e.spin=e.t*14;walk(e,e.dir*260,dt);strike(e,{x:e.x-95,y:e.y-165,w:190,h:90});if(e.t>1.1){e.st='idle';e.cd=1.2;e.arm=false}}}};

  // 天井からぶら下がる。真下に来ると髪が落ちてくる。照らしつづけると床に落ち、しばらく動けない
  AI.ceil=(e,dt,p,d,ad)=>{e.lt=e.litNow?(e.lt||0)+dt:Math.max(0,(e.lt||0)-dt);
    if(!e.fell){e.arm=true;e.ph+=dt;e.sway=e.st==='up'?16:5;
      if(e.lt>.55){e.fell=true;e.arm=false;e.K={...e.K,fly:false};e.air=true;e.t=0;e.h=115;e.vh=290;e.w=130;e.sway=0;e.gt=2.2;e.st='idle';Snd.scream({vol:.22,len:.7,pitch:480});return}
      if(e.st==='idle'){e.pose='ce1';e.dir=sgn(d);if(ad<520)e.x=clamp(e.x+sgn(d)*Math.min(ad,45*dt),e.x0-150,e.x0+150);if(ad<85&&p.y>e.y&&e.cd<=0){e.st='up';e.t=0;Snd.heart()}}
      else if(e.st==='up'){e.pose='ce2';if(e.t>.6){e.st='go';e.t=0;Snd.swing(.8)}}
      else{e.pose='ce2';if(e.t<.3)strike(e,{x:e.x-42,y:e.y-60,w:84,h:FL-e.y+60});if(e.t>.75){e.st='idle';e.cd=1.4}}
      return}
    if(e.air){e.pose='ce3';return}
    if(!e.thud){e.thud=1;Snd.slam();G.shake=Math.max(G.shake,6);stain(e.x,e.y,70)}
    if((e.gt-=dt)>0){e.pose='ce3';return}
    if(e.st==='idle'){e.pose=Math.floor(e.ph*4)%2?'ce3':'ce4';if(ad<620){e.dir=sgn(d);walk(e,e.dir*e.K.sp*(e.litNow?.4:1),dt);e.ph+=dt}if(ad<170&&e.cd<=0){e.st='up';e.t=0}}
    else if(e.st==='up'){e.pose='ce3';if(e.t>.5){e.st='go';e.t=0;Snd.swing(.6)}}
    else{e.pose='ce4';if(e.t<.28){walk(e,e.dir*460,dt);strike(e,{x:e.x+(e.dir>0?0:-110),y:e.y-95,w:110,h:90})}if(e.t>.8){e.st='idle';e.cd=1.2}}};
  // 床をすべって来て、足もとから飛び出す。平たい間は殴れない。照らすと、たまらず出てくる
  AI.pud=(e,dt,p,d,ad)=>{e.nk=true;e.lt=e.litNow?(e.lt||0)+dt:Math.max(0,(e.lt||0)-dt);
    const flat=e.st==='idle'||e.st==='up';e.arm=flat;e.hb=flat?()=>({x:e.x-50,y:e.y-28,w:100,h:28}):null;
    if(flat&&e.lt>.5){e.st='out';e.t=0;e.lt=0;Snd.splash();stain(e.x,e.y,60)}
    else if(e.st==='idle'){e.pose='pu1';e.dir=sgn(d);if(ad<640&&ad>8)walk(e,e.dir*e.K.sp*(e.litNow?.3:1),dt);if(ad<60&&Math.abs(p.y-e.y)<40&&e.cd<=0){e.st='up';e.t=0;Snd.splash()}}
    else if(e.st==='up'){e.pose='pu2';if(e.t>.55){e.st='go';e.t=0;Snd.splash();Snd.swing(.7);for(let i=0;i<8;i++)fx('ink',e.x+rnd(-30,30),e.y-20,{vx:rnd(-160,160),vy:rnd(-520,-200),life:.8,r:rnd(3,6)})}}
    else if(e.st==='go'){e.pose=e.t<.5?'pu3':'pu4';if(e.t<.28)strike(e,{x:e.x-50,y:e.y-185,w:100,h:180});if(e.t>2){e.st='idle';e.cd=.9}}
    else{e.pose=e.t<.35?'pu3':'pu4';if(e.t>2.4){e.st='idle';e.cd=.9}}};
  // 床に残る血
  function stain(x,y,r){const s=A.solids.find(s=>!s.off&&!s.mv&&!s.path&&!s.crumble&&x>s.x+8&&x<s.x+s.w-8&&Math.abs(s.y-y)<30);if(!s)return;const m=Math.min(r,x-s.x,s.x+s.w-x);A.stains.push({x,y:s.y,r:m,t:A.t,q:Math.random()});if(A.stains.length>70)A.stains.splice(A.stains.findIndex(q=>!q.keep),1)}

  function strike(src,b,o={}){if(hit(b,pbox()))hurt(src,o)}
  const pbox=()=>{const p=A.p,h=p.st==='dodge'?80:PH;return{x:p.x-24,y:p.y-h,w:48,h}};
  function hurt(src,o={}){const p=A.p;if(G.lock||A.clear||p.hp<=0)return false;
    if(p.st==='dodge'&&p.t<.34&&!o.sure){if(p.t<.2&&!p.perf){p.perf=true;A.slow=1.1;p.bat=Math.min(maxBat(),p.bat+35);Snd.perfect();fx('ring',p.x,p.y-80,{life:.5})}return false}
    if(p.inv>0)return false;
    if(G.god){p.inv=.8;G.godHits=(G.godHits||0)+1;return true}
    if(p.guard>0){p.guard--;p.inv=1;Snd.perfect();fx('ring',p.x,p.y-80,{life:.5});return true}
    p.hp-=o.d||1;p.inv=DIF(1.25,1.25,.95,.75);p.st='hurt';p.t=0;p.vx=(src&&src.x>p.x?-1:1)*(A.vert?90:o.push||300);p.vy=A.vert?-120:-260;A.stop=.07;G.shake=10;G.fear=1;Snd.hurt();for(let i=0;i<6;i++)fx('ink',p.x+rnd(-10,10),p.y-rnd(80,130),{vx:rnd(-200,200),vy:rnd(-280,-40),life:.9,r:rnd(2,5)});for(let i=0;i<8;i++)fx('dust',p.x,p.y-90,{vx:rnd(-200,200),vy:rnd(-240,40),life:.5});
    if(p.hp<=0)die();return true}
  function die(){const n=A.n,cp=A.cp;G.fails=(G.fails||0)+1;play(async()=>{G.lock=true;Snd.music(null);Snd.scream({vol:.45,len:1.2,pitch:420});A.p.st='down';await wait(.9);await fade(0,.7);A.quiet=true;hud(false);await caption('灯が消えた',1.3);play(()=>runStage(n,cp,true))})}

  // 影に光・打撃を当てる
  function light(e,dt){e.litNow=true;e.lit+=dt*(1+.45*up('lens'));if(e.onLight)e.onLight(dt);if(e.ghost&&e.lit>.38){if(e.solid<=0){Snd.solid();fx('ring',e.x,e.y-e.h/2,{life:.4})}e.solid=4}}
  function dmg(e,d,o={}){if(e.dead)return false;const p=A.p;
    if(e.ghost&&e.solid<=0&&!o.any){if(!A.told){A.told=true;murmur('手ごたえがない。……照らして、ちゃんと見ないと触れないのか。',3)}Snd.swing(.2);return false}
    if(e.type==='rain'&&e.guard&&!o.any&&(p.x-e.x)*e.dir>0){Snd.clang();fx('spark',e.x+e.dir*50,e.y-120);p.vx=-e.dir*-260;return false}
    if(e.arm&&!o.any){Snd.clang();fx('spark',e.x,e.y-120);return false}
    d*=(e.mul??1)*(e.boss?1:DIF(1,1,.8,.65));e.hp-=d;if(e.minHp&&e.hp<e.minHp)e.hp=e.minHp;e.flash=.14;A.stop=Math.max(A.stop,e.boss?(o.big?.07:.045):(o.big?.08:.055));G.shake=Math.max(G.shake,o.big?7:3);(e.mul<.5?Snd.clang:Snd.hit)(o.big);
    const hx=clamp(p.x+p.dir*95,e.x-e.w*.45,e.x+e.w*.45),hy=o.y??(p.on?p.y-110:p.y-90);fx('hit',hx,hy,{life:o.big?.3:.22,big:o.big,a:rnd(-.5,.5)});A.flashL={x:hx,y:hy,t:.12};
    for(let i=0;i<(o.big?6:3);i++)fx('ink',hx+rnd(-10,10),hy+rnd(-10,10),{vx:rnd(40,320)*p.dir,vy:rnd(-300,-40),life:rnd(.3,.6),r:rnd(3,6)});
    if(!e.boss&&!e.nk){e.kx=p.dir*(o.big?420:220);if(e.st==='up'||e.type!=='rain'){e.st='idle';e.cd=Math.max(e.cd,.45)}}
    if(e.hp<=0)kill(e);return true}
  function kill(e){e.dead=true;e.t=0;Snd.vanish();if(!e.K.fly)stain(e.x,e.y,rnd(60,95));A.kills=(A.kills||0)+1;for(let i=0;i<16;i++)fx('ink',e.x+rnd(-30,30),e.y-rnd(0,e.h),{vx:rnd(-120,120),vy:rnd(-220,-20),life:rnd(.5,1.1)});
    if(!e.boss&&!e.nod){const r=Math.random();if(r<.14)A.items.push({k:'hp',x:e.x,y:e.y-10,fall:true});else if(r<.4)A.items.push({k:'bat',x:e.x,y:e.y-10,fall:true})}
    if(e.onKill)e.onKill()}

  const shot=o=>{A.shots.push({r:18,life:6,g:0,rot:0,...o});return o};
  const zone=o=>{A.zones.push({t:0,tell:.8,life:.3,...o});return o};       // 予告してから当たる範囲
  const shock=(x,dir,v=430)=>shot({x,y:FLOOR()-18,vx:dir*v,vy:0,k:'shock',r:26,life:3,solid:true});
  const ring=(x,y,v=330)=>A.rings.push({x,y,r:30,v});
  const FLOOR=()=>A.floorY??FL;
  const fx=(k,x,y,o={})=>{if(A.fx.length<160)A.fx.push({k,x,y,vx:0,vy:0,t:0,life:.35,...o})};
  const text=(s,x,y)=>A.fx.push({k:'text',s,x,y,vx:0,vy:-40,t:0,life:.9});

  // ---- 毎フレーム ----
  function update(dt){
    pad();const p=A.p;if(A.D.calm)press.z=press.c=press.x=-9,keys.x=false;G.shake*=Math.exp(-dt*5);G.fear=Math.max(A.fear||0,G.fear-dt*1.6);
    if(A.flashL)A.flashL.t-=dt;if(A.stop>0){A.stop-=dt;return}
    if(A.slow>0)A.slow-=dt;const ed=G.lock?0:A.slow>0?dt*.3:dt;A.t+=ed;
    platforms(ed);player(dt);
    if(!G.lock)world(ed,dt);
    for(const f of A.fx){f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.k==='dust')f.vy+=700*dt;else if(f.k==='ink'){f.vx*=1-2*dt;f.vy+=900*dt;if(f.vy>0&&f.y>330){const s=A.solids.find(s=>!s.off&&f.x>s.x&&f.x<s.x+s.w&&f.y>=s.y&&f.y-f.vy*dt<=s.y+2);if(s){f.t=9;stain(f.x,s.y,rnd(5,15))}}}}A.fx=A.fx.filter(f=>f.t<f.life);
    if(A.min<0&&!A.boss){const l=p.x<(A.left?170:10)&&p.y>FL-400;if(l!==!!A.left){A.left=l;Snd.music(l?null:A.n);if(!l){Snd.loop('static',0,.1);for(const [k,v] of A.D.loops||[])Snd.loop(k,v)}}if(l&&!G.lock)LEFT[A.n].tick(A,A.L,ed)}
    if(A.sp)setTick(ed);if(A.n===7&&!G.lock&&typeof STORM!=='undefined')STORM.tick(A,ed);
    if(A.D.tick&&!G.lock&&!A.sp?.on)A.D.tick(A,ed);
    camera(dt);hudTick()}
  // 見せ場：入る→進める→抜ける
  function setTick(dt){const q=A.sp,p=A.p,T=q.T;
    if(!q.on&&!q.done&&!q.busy&&p.x>T.at&&p.on&&!G.lock&&!A.boss){q.busy=true;spawn(async()=>{G.lock=true;Snd.music(null);await fade(0,.6);q.on=true;q.bg=1;p.x=q.X+120;p.y=FL;p.vx=p.vy=0;p.st='free';A.lock=[q.X,q.X+T.w];A.shots=[];A.safe=[p.x,p.y];camera(0,true);T.start?.(A,q.S);await fade(1,.6);G.lock=false;q.busy=false})}
    if(q.on&&!q.busy&&!G.lock)T.tick(A,q.S,dt,q.X);
    if(q.on&&q.S.done&&!q.busy){q.busy=true;spawn(async()=>{G.lock=true;await fade(0,.6);T.end?.(A,q.S);q.on=false;q.done=true;(G.sets||(G.sets=[])).push(A.n);A.lock=null;tip.textContent='';A.tipLock=false;p.x=T.at+60;p.y=FL;p.vx=p.vy=0;p.st='free';p.inv=1;A.safe=[p.x,p.y];camera(0,true);Snd.music(A.n);await fade(1,.6);G.lock=false;q.busy=false})}}
  function camera(dt,snap){const p=A.p;let a=A.left?A.min:0,b=A.len-VW;if(A.lock){a=A.lock[0];b=Math.max(a,A.lock[1]-VW)}
    const tx=clamp(p.x+p.dir*110-VW/2,a,b),ty=A.vert?clamp(p.y-430,A.top,0):0,k=snap?1:1-Math.exp(-dt*5);A.cam+=(tx-A.cam)*k;A.camY+=(ty-A.camY)*(snap?1:1-Math.exp(-dt*6));if(A.lock)A.cam=clamp(A.cam,Math.min(A.cam,a),b)}
  function platforms(dt){for(const s of A.solids){const ox=s.x,oy=s.y;
      if(s.path){[s.x,s.y]=s.path(A.t)}else if(s.mv){const q=Math.sin(A.t*6.283/s.mv[2]+(s.mv[3]||0));s.x=s.x0+s.mv[0]*q;s.y=s.y0+s.mv[1]*q}
      if(s.crumble){if(s.ct>0){s.ct-=dt;if(s.ct<=0){s.off=true;s.back=3.2;Snd.crash()}}if(s.off&&(s.back-=dt)<=0)s.off=false}
      s.dx=s.x-ox;s.dy=s.y-oy;if(A.p.stand===s&&A.p.on){A.p.x+=s.dx;A.p.y+=s.dy}}}
  function move(p,dx,dy){
    const W=24,h=p.st==='dodge'?80:PH;p.x+=dx;
    for(const s of A.solids)if(!s.one&&!s.off&&p.y>s.y+6&&p.y-h<s.y+s.h&&p.x+W>s.x&&p.x-W<s.x+s.w){if(p.y-s.y<20&&p.vy>=0){p.y=s.y;continue}p.x=dx>0?s.x-W:dx<0?s.x+s.w+W:p.x+W/2<s.x+s.w/2?s.x-W:s.x+s.w+W}
    const oy=p.y;p.y+=dy;p.on=false;
    for(const s of A.solids){if(s.off||p.x+W*.7<s.x||p.x-W*.7>s.x+s.w)continue;
      if(dy>=0&&oy<=s.y+6+Math.max(0,s.dy||0)&&p.y>=s.y&&!(s.one&&p.drop>0)){p.y=s.y;p.vy=0;p.on=true;p.stand=s;if(s.crumble&&!(s.ct>0))s.ct=.55}
      else if(dy<0&&!s.one&&p.y-PH<s.y+s.h&&oy-PH>=s.y+s.h-8){p.y=s.y+s.h+PH;p.vy=0}}}
  function player(dt){const p=A.p,lk=G.lock;p.t+=dt;p.inv-=dt;p.cd-=dt;p.drop-=dt;if(!(p.drop>0))p.drop=0;
    const ax=lk?(p.auto||0):(keys.r?1:0)-(keys.l?1:0);
    const wet=A.water&&p.y>A.water.y+55,sl=wet?.66:1;
    const free=p.st==='free'||p.st==='light',land=p.on;
    if(p.st==='atk'){const D=p.air?.36:[.3,.3,.46][p.combo],a=p.air?.08:[.08,.08,.16][p.combo];
      if(p.t>=a&&p.t<a+.12)swing(p);
      if(p.t>D*.55&&!lk&&take('c')&&p.cd<=0)dodge(p,ax);
      else if(p.t>D*.62&&!p.air&&p.combo<2&&!lk&&take('z',.25)){p.combo++;attack(p,ax)}
      else if(p.t>D){p.st='free';p.chain=p.combo<2&&!p.air?.22:0}
      if(p.on)p.vx*=Math.exp(-dt*9)}
    else if(p.st==='dodge'){p.vx=p.dir*600*sl*clamp(1.5-p.t*2.2,.35,1);if(p.t>.4){p.st='free';p.cd=.34-.2*Math.min(1,up('step'));p.perf=false}}
    else if(p.st==='hurt'){p.vx*=Math.exp(-dt*3);if(p.t>.38)p.st='free'}
    else if(p.st==='down'){p.vx*=Math.exp(-dt*8)}
    if(free){
      const lt=!lk&&keys.x&&p.bat>0&&!p.empty;if(p.bat<=0&&keys.x)p.empty=true;if(!keys.x||p.bat>25)p.empty=false;p.st=lt?'light':'free';
      if(ax&&!(lt&&ax!==p.dir&&A.p.hold))p.dir=ax;
      const v=ax*(lt?190:335)*sl*(p.auto?.6:1)*(p.wrap>0?.55:1);p.vx+=(v-p.vx)*(1-Math.exp(-dt*(p.on?16:8)));
      if(!lk){p.chain=(p.chain||0)-dt;
        if(take('c',.12)&&p.cd<=0)dodge(p,ax);
        else if(take('z')){p.combo=p.chain>0?Math.min(2,(p.combo+1)%3):0;attack(p,ax)}}}
    if(p.st==='light')p.bat=Math.max(0,p.bat-dt*21),p.rest=.7;else if((p.rest=(p.rest||0)-dt)<0)p.bat=Math.min(maxBat(),p.bat+dt*9);
    p.coy=land?.1:p.coy-dt;
    if(!lk&&p.st!=='hurt'&&p.st!=='down'&&p.st!=='dodge'){
      if(keys.dn&&p.on&&p.stand&&p.stand.one){p.drop=.2;p.on=false}
      else if(p.coy>0&&take('j',.12)){p.vy=-915*(wet?.9:1);p.coy=0;p.on=false;p.st=p.st==='atk'?'free':p.st;Snd.jump();for(let i=0;i<4;i++)fx('dust',p.x,p.y,{vx:rnd(-90,90),vy:-40})}}
    if(p.vy<0&&!keys.j&&!lk&&p.st!=='hurt')p.vy+=GR*1.1*dt;p.vy=Math.min(p.vy+GR*dt*(wet?.8:1),950);
    const was=p.on,vy=p.vy,w=(A.wind||0)*(lk?0:1)*(p.st==='dodge'?0:1);move(p,(p.vx+w)*dt,p.vy*dt);if(p.on&&!was&&vy>420){Snd.step(true);for(let i=0;i<5;i++)fx('dust',p.x,p.y,{vx:rnd(-120,120),vy:-50})}
    const a=A.lock?A.lock[0]+30:A.min+40,b=A.lock?A.lock[1]-30:A.len-30;p.x=clamp(p.x,a,b);
    if(p.on&&Math.abs(p.vx)>20){const q=Math.floor(p.ph);p.ph+=Math.abs(p.vx)*dt/44;if(Math.floor(p.ph)!==q&&Math.floor(p.ph)%3===0)Snd.step(true)}
    // 落ちたら、最後に立っていた場所へ
    if(p.on&&p.stand&&!p.stand.crumble&&!p.stand.mv&&p.x>p.stand.x+35&&p.x<p.stand.x+p.stand.w-35&&!A.haz.some(h=>p.x>h.x-90&&p.x<h.x+h.w+90))A.safe=[p.x,p.y];
    if(p.y>A.fall&&p.hp>0&&!lk){if(G.god)G.godFalls=(G.godFalls||0)+1;else p.hp--;Snd.hurt();G.shake=8;if(p.hp<=0)return die();[p.x,p.y]=A.safe||[p.x-200,FL];p.vx=p.vy=0;p.inv=1.5;p.st='free';fx('ring',p.x,p.y-80,{life:.5})}}
  function attack(p,ax){if(ax)p.dir=ax;p.st='atk';p.t=0;p.air=!p.on;p.hits=new Set();if(p.on)p.vx=p.dir*(p.combo===2?330:200);Snd.swing(p.combo===2?.8:.5)}
  function dodge(p,ax){if(ax)p.dir=ax;p.st='dodge';p.t=0;p.perf=false;Snd.dodge()}
  function swing(p){const big=p.combo===2&&!p.air,b={x:p.x+(p.dir>0?-10:-135),y:p.y-(p.air?190:185),w:145+(big?20:0),h:p.air?200:170};if(big&&p.dir<0)b.x-=20;
    const pow=(big?18:10)*(1+.25*up('pow'));
    for(const e of A.en)if(!e.dead&&!p.hits.has(e)&&hit(b,e.hb?e.hb():box(e))){p.hits.add(e);if(dmg(e,pow,{big}))p.bat=Math.min(maxBat(),p.bat+5)}
    for(const s of A.shots)if(!s.mine&&s.refl&&hit(b,{x:s.x-s.r-14,y:s.y-s.r-14,w:s.r*2+28,h:s.r*2+28})){s.mine=true;s.life=3;const t=A.boss&&!A.boss.dead?A.boss:null,a=t?Math.atan2(t.y-t.h*.55-s.y,t.x-s.x):p.dir>0?0:Math.PI;s.vx=Math.cos(a)*880;s.vy=Math.sin(a)*880;s.g=0;Snd.clang();A.stop=.06;G.shake=5;fx('spark',s.x,s.y);p.bat=Math.min(maxBat(),p.bat+8)}}
  const coneHit=(e)=>{const p=A.p,dx=(e.x-p.x)*p.dir,dy=(e.y-e.h*.55)-(p.y-125);return dx>-20&&dx<510+e.w/2&&Math.abs(dy)<e.h*.5+40+dx*.24};
  function world(dt,rt){const p=A.p,pb=pbox();
    for(const e of A.en){e.litNow=false;if(e.dead){e.t+=dt;continue}
      if(!e.boss&&!e.awake){if(Math.abs(e.x-p.x)<900&&Math.abs(e.y-p.y)<800)e.awake=true;else continue}
      if(p.st==='light'&&p.bat>0&&coneHit(e)&&!(e.type==='rain'&&e.guard&&(p.x-e.x)*e.dir>0))light(e,rt);else e.lit=Math.max(0,e.lit-rt*.8);
      e.solid-=dt;e.t+=dt;e.cd=(e.cd||0)-dt;if(e.flash>0)e.flash-=rt;
      if(e.boss){if(e.tick)e.tick(dt);if((e.alpha??1)>.5&&!e.under&&!e.hide&&p.st!=='dodge'&&p.hp>0&&Math.abs(p.y-e.y)<70){const d=p.x-e.x,m=(e.w||120)*.42;if(Math.abs(d)<m)p.x+=Math.sign(d||-e.dir||1)*Math.min(m-Math.abs(d),380*dt)}continue}
      if(e.kx){walk(e,e.kx,dt);e.kx*=Math.exp(-dt*8);if(Math.abs(e.kx)<10)e.kx=0}
      AI[e.type]?.(e,dt,p,p.x-e.x,Math.abs(p.x-e.x));
      if(!e.K.fly){e.vy+=GR*dt;const oy=e.y;e.y+=e.vy*dt;let on=false;for(const s of A.solids)if(!s.off&&e.x>s.x-10&&e.x<s.x+s.w+10&&oy<=s.y+8&&e.y>=s.y){e.y=s.y;e.vy=0;on=true}if(on&&e.air&&e.t>.1)e.air=false;if(e.y>A.fall+200)e.dead=true}}
    A.en=A.en.filter(e=>!e.dead||e.t<.7);
    for(const s of A.shots){s.life-=dt;s.vy+=s.g*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.rot+=dt*9;if(s.home&&!s.mine){const a=Math.atan2(p.y-90-s.y,p.x-s.x);s.vx+=(Math.cos(a)*s.home-s.vx)*dt*1.2;s.vy+=(Math.sin(a)*s.home-s.vy)*dt*1.2}
      const b={x:s.x-s.r,y:s.y-s.r,w:s.r*2,h:s.r*2};
      if(s.mine){for(const e of A.en)if(!e.dead&&hit(b,e.hb?e.hb():box(e))){s.life=0;Snd.crash();if(e.onReflect)e.onReflect(s);dmg(e,s.pow||24,{any:true,big:true,y:s.y});break}}
      else if(hit(b,pb)&&(hurt(s)||p.inv>0&&p.st!=='dodge'&&!s.solid)&&!s.solid){s.life=0;fx('spark',s.x,s.y)}
      if(!s.solid&&s.k!=='orb'&&s.vy>0&&s.y>FLOOR()-6){s.life=0;Snd.shard();for(let i=0;i<4;i++)fx('dust',s.x,s.y,{vx:rnd(-160,160),vy:rnd(-220,-60)});if(s.land)s.land(s)}}
    A.shots=A.shots.filter(s=>s.life>0&&Math.abs(s.x-A.cam-640)<1500);
    for(const z of A.zones){z.t+=dt;if(z.t>=z.tell&&!z.on){z.on=true;if(z.snd!==null)(z.snd||Snd.slam)();G.shake=Math.max(G.shake,6)}if(z.on&&z.t<z.tell+z.life&&hit(z,pb))hurt({x:z.x+z.w/2})}A.zones=A.zones.filter(z=>z.t<z.tell+z.life+.25);
    for(const r of A.rings){r.r+=r.v*dt;const d=Math.hypot(p.x-r.x,p.y-85-r.y);if(Math.abs(d-r.r)<26)hurt(r)}A.rings=A.rings.filter(r=>r.r<1100);
    for(const h of A.haz)if(hit({x:h.x+12,y:h.y-26,w:h.w-24,h:26},{...pb,h:pb.h}))hurt({x:p.x+p.dir});
    for(const i of A.items){if(i.fall){i.v=(i.v||-260)+900*dt;i.y+=i.v*dt;const s=A.solids.find(s=>!s.off&&i.x>s.x&&i.x<s.x+s.w&&i.y>=s.y&&i.y<s.y+40&&i.v>0);if(s){i.y=s.y;i.fall=false}}
      if(Math.abs(i.x-p.x)<52&&i.y>p.y-PH-20&&i.y-50<p.y){i.got=true;
        if(i.k==='hp'){p.hp=Math.min(maxHp(),p.hp+1);text('おにぎり',p.x,p.y-190)}else if(i.k==='bat'){p.bat=maxBat();text('電池',p.x,p.y-190)}
        else{Save.d.diary.push(A.n);Save.put();spawn(()=>say('妻の日記の切れはしだ。',...STAGES[A.n].diary))}Snd.pick()}}A.items=A.items.filter(i=>!i.got&&i.y<1200);
    A.phones.forEach((f,i)=>{if(!f.used&&Math.abs(f.x-p.x)<70&&f.y-p.y<200&&p.y-f.y<30){f.used=true;if(!A.boss)A.cp=i+1;p.hp=maxHp();p.bat=maxBat();if(up('heal'))p.guard=1;Snd.ring(false);Snd.pick();text('灯が戻った',p.x,p.y-190);murmur('「'+f.say[0]+'」',3.4)}
      else if(!f.used&&Math.abs(f.x-p.x)<700&&(f.r=(f.r||0)-rt)<0){f.r=2.6;Snd.ring(true)}});
    if(!A.sp?.on)for(const t of A.tr)if(!t.done&&p.x>t.x){t.done=true;spawn(async()=>{await t.fn(A)})}
    const M=A.mid;if(M&&!M.on&&p.x>M.a+170&&p.x<M.b&&p.on){M.on=true;A.lock=[M.a,M.b];A.shots=[];M.keep=A.en.filter(e=>e.x>M.b);A.en=[];spawn(()=>fight(M))}
    const R_=A.arena;if(R_&&!R_.on&&!A.sp?.on&&p.x>R_.a+170&&p.on){R_.on=true;A.lock=[R_.a,R_.b];A.shots=[];A.en=[];spawn(()=>fight(R_))}
    let t='';for(const q of A.tips)if(p.x>q.x&&p.x<q.x+q.w&&tipOK(q.s,q))t=matchMedia('(pointer:coarse)').matches&&q.m||q.s;if(Save.d.easy&&A.boss?.guide&&!A.boss.dead&&!G.lock)t=A.boss.guide();if(!A.tipLock&&tip.textContent!==t)tip.textContent=t}

  // ---- ボス ----
  async function fight(R_){G.lock=true;A.p.vx=0;Snd.music(null);const b=A.boss=R_.boss(A);Object.assign(b,{boss:true,type:'boss',K:{},mhp:b.hp,st:'idle',t:0,cd:0,solid:0,lit:0,flash:0,alpha:0,mul:b.mul??1,x0:b.x});A.en.push(b);
    if(Save.d.diff!==1)b.hp=b.mhp=Math.round(b.hp*DIF(.75,1,1.3,1.6));
    await tween(1.2,k=>b.alpha=k);if(b.intro)await b.intro(b);
    $('bname').textContent=b.name;$('boss').hidden=false;Snd.music(A.n,true);G.lock=false;
    const ok=f=>until(()=>b.dead||f()).then(()=>{if(b.dead)throw CANCEL;if(b.brk&&!b.down){throw BRK}});
    b.until=ok;b.wait=s=>{const e=A.t+s;return ok(()=>A.t>=e)};
    b.go=(s,f)=>{const a=A.t;return ok(()=>{const k=clamp((A.t-a)/s,0,1);f(k);return k>=1})};
    b.rage=()=>b.hp<b.mhp*.5;b.stun=()=>{if(!b.down)b.brk=true};
    b.onKill=()=>{spawn(()=>bossDown(b,R_))};
    while(1){try{await b.ai(b)}catch(e){if(e!==BRK)throw e;
      b.down=true;b.brk=false;b.touch=false;A.zones=[];A.shots=A.shots.filter(s=>s.mine);b.pose=b.stunPose;const m=b.mul;b.mul=1.5;b.ghostWas=b.ghost;b.ghost=false;Snd.stagger();G.shake=Math.max(G.shake,9);fx('ring',b.x,b.y-b.h*.5,{life:.6});await b.wait(b.stunT||3.2);b.mul=b.base??1;b.ghost=b.ghostWas;b.down=false}}}
  async function bossDown(b,R_){G.lock=true;if(b.guide)tip.textContent='';A.zones=[];A.shots=[];A.rings=[];A.en=A.en.filter(e=>e===b);b.t=-9;b.pose=b.stunPose;Snd.music(null);Snd.scream({vol:.4,len:2,pitch:300});$('boss').hidden=true;A.fear=0;A.p.vx=0;A.wind=0;
    await tween(2.2,k=>{b.alpha=1-k;G.shake=8*(1-k);if(Math.random()<.5)fx('ink',b.x+rnd(-90,90),b.y-rnd(0,b.h),{vx:rnd(-80,80),vy:rnd(-260,-60),life:1})});b.t=9;await wait(.6);if(b.outro)await b.outro(b);
    if(R_.mid){(G.mids||(G.mids=[])).push(A.n);A.en=R_.keep;A.boss=A.lock=A.mid=null;A.tipLock=false;Snd.music(A.n);G.lock=false;return}
    A.clear=true}

  // ---- 画面の数字 ----
  let hs='';
  // 操作の説明：'once'＝はじめて見るときだけ（ふだん）、'all'＝いつも、'off'＝出さない
  function tipOK(k,q){const m=Save.d.tipMode||'once';if(m==='off')return false;if(m==='all')return true;if(q&&q.ok)return true;const d=Save.d.tseen||(Save.d.tseen={});if(d[k])return false;d[k]=1;Save.put();if(q)q.ok=true;return true}
  function hud(on){$('hud').hidden=!on||A?.D.calm;document.body.classList.toggle('act',!!on);if(!on)$('boss').hidden=true;hs=''}
  function hudTick(){const p=A.p,s=p.hp+'/'+maxHp()+p.guard;if(s!==hs){hs=s;$('hp').innerHTML=Array.from({length:maxHp()},(_,i)=>`<i class="${i<p.hp?'':'off'}"></i>`).join('')+(p.guard?'<b></b>':'')}
    $('bat').style.width=p.bat/maxBat()*100+'%';$('bat').style.background=p.empty?'#a8483a':'#d8cf8a';if(A.boss)$('bosshp').style.width=clamp(A.boss.hp/A.boss.mhp,0,1)*100+'%'}

  // ---- 描画 ----
  function draw(){
    const x=R.x,p=A.p,I=R.img,jx=(Math.random()-.5)*G.shake,jy=(Math.random()-.5)*G.shake;x.setTransform(1,0,0,1,0,0);x.fillStyle='#000';x.fillRect(0,0,VW,VH);
    const wantB=I.bgb?(A.vert?A.camY<-2400:A.bgAt?A.cam>A.bgAt-300:A.sp?(A.sp.on||A.sp.done):SET?.[A.n]&&A.cam>SET[A.n].at-700)?1:0:0;A.bgm=clamp((A.bgm||0)+(wantB-(A.bgm||0))*.04,0,1);if(Math.abs(wantB-A.bgm)<.01)A.bgm=wantB;
    for(const [bg,al] of [[I.bg,1],[I.bgb,A.bgm]]){if(!bg||al<=0)continue;x.globalAlpha=al;const bh=A.vert?VH*1.25:VH*1.1,bw=bg.width*bh/bg.height,bx=A.cam*A.bgk+jx*.5-(A.sp?.on?A.sp.X*A.bgk:0),by=A.vert?A.camY*.5:18;
    const f0=Math.floor(bx/bw),r0=A.vert?Math.floor(by/bh):0;
    for(let r=r0;r<=r0+(A.vert?1:0);r++)for(let i=f0;i*bw<bx+VW;i++){x.save();x.translate(i*bw-bx,r*bh-by);if(i&1){x.translate(bw,0);x.scale(-1,1)}if(r&1){x.translate(0,bh);x.scale(1,-1)}x.drawImage(bg,0,0,bw+1,bh+1);x.restore()}}x.globalAlpha=1;
    x.fillStyle=A.haze||'rgba(8,10,12,.34)';x.fillRect(0,0,VW,VH);
    const cx=A.cam+jx,cy=A.camY+jy;if(!A.vert){const g=x.createLinearGradient(0,FL-10,0,FL+110);g.addColorStop(0,'#0000');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,FL-10,VW,200)}   // 穴の底は闇
    x.save();x.translate(-cx,-cy);const on=(a,w)=>a+w>cx-60&&a<cx+VW+60;
    for(const d of A.deco)if(on(d.x-d.h,d.h*2)){R.sprite(d.n,d.x,d.y+3,d.h);x.globalAlpha=1}
    const lf=A.left||A.cam<0&&A.min<0?LEFT[A.n]:null;lf?.back?.(A,A.L,x);
    for(const c of A.cover)if(on(c.x-100,200)){const h=96*I.pd.height/I.pd.width;for(let y=c.y+4;y>0;y-=h-3)x.drawImage(I.pd,c.x-48,y-h,96,h)}
    for(const f of A.phones)if(on(f.x-80,160)){const s=f.used?0:Math.max(0,Math.sin(A.t*50))*((f.r||0)>1.8?3:0);R.sprite('phone',f.x+s,f.y+3,150)}
    A.D.back?.(A,x);if(A.sp?.on)A.sp.T.back?.(A,A.sp.S,x,A.sp.X);
    for(const s of A.solids)if(!s.off&&on(s.x,s.w)){const jit=s.crumble&&s.ct>0?rnd(-2,2):0;
      if(s.k==='g'){const gi=I.pg,h=72,w=gi.width*h/gi.height*.86;x.fillStyle=A.D.under||'#0b0c0d';x.fillRect(s.x,s.y+30,s.w,900);x.save();x.beginPath();x.rect(s.x,s.y-12,s.w,300);x.clip();for(let i=0,a=s.x;a<s.x+s.w;a+=w,i++)if(on(a,w)){x.save();x.translate(a,s.y-4);if(i&1){x.translate(w,0);x.scale(-1,1)}x.drawImage(gi,gi.width*.07,0,gi.width*.86,gi.height,0,0,w+1,h);x.restore()}x.restore();
        const g=x.createLinearGradient(0,s.y+30,0,s.y+150);g.addColorStop(0,'#0000');g.addColorStop(1,'#000c');x.fillStyle=g;x.fillRect(s.x,s.y+30,s.w,700)}
      else if(s.k==='p'){const pi=I.pp,h=clamp(pi.height*s.w/pi.width,26,70);x.drawImage(pi,s.x-6+jit,s.y-5,s.w+12,h)}
      else x.drawImage(I.pb,s.x-4,s.y-5,s.w+8,s.h+9)}
    for(const s of A.stains)if(on(s.x-s.r,s.r*2)){const k=Math.min(1,.35+(A.t-s.t)*1.2),r=s.r*k;x.fillStyle='rgba(84,8,10,.82)';x.beginPath();x.ellipse(s.x,s.y+5,r,Math.min(9,r*.3+1),0,0,7);x.fill();if(r>30){x.beginPath();x.ellipse(s.x+r*(.6-s.q),s.y+9,r*.5,4,0,0,7);x.fill();x.fillStyle='rgba(190,60,60,.35)';x.beginPath();x.ellipse(s.x-r*.2,s.y+3,r*.4,1.6,0,0,7);x.fill()}}
    for(const h of A.haz)if(on(h.x,h.w))x.drawImage(I.ph,h.x-6,h.y-46,h.w+12,52);
    for(const i of A.items)if(on(i.x-40,80))item(x,i);
    for(const e of A.en)if(on(e.x-400,800))enemy(x,e);
    if(!A.hide)dad(x,p);
    for(const z of A.zones)drawZone(x,z);
    for(const s of A.shots)drawShot(x,s);
    for(const r of A.rings){x.strokeStyle='rgba(235,225,255,.75)';x.lineWidth=7;x.beginPath();x.arc(r.x,r.y,r.r,0,7);x.stroke();x.strokeStyle='rgba(190,170,220,.3)';x.lineWidth=26;x.stroke()}
    A.D.front?.(A,x);lf?.front?.(A,A.L,x);if(A.sp?.on)A.sp.T.front?.(A,A.sp.S,x,A.sp.X);if(A.n===7&&typeof STORM!=='undefined')STORM.draw(A,x);
    if(!A.vert&&!A.lock&&!A.left&&I.fg1)for(const f of A.fgs){const k=1.45,im=I['fg'+(f.i+1)];if(!im)continue;const h=VH*.78,w=im.width*h/im.height,X=f.x*k-A.cam*k+A.cam;if(X+w<cx-50||X-w>cx+VW+50)continue;const hide=A.jets.some(j=>Math.abs(j.x-X)<w/2+60)||A.en.some(e=>!e.dead&&Math.abs(e.x-X)<w/2+40)||Math.abs(p.x-X)<w/2+70;f.a=clamp((f.a??.85)+((hide?.3:.85)-(f.a??.85))*.12,0,1);x.globalAlpha=f.a;x.drawImage(im,X-w/2,cy+VH-h+60,w,h);x.globalAlpha=1}
    if(A.water){const w=A.water;x.fillStyle=w.el?'rgba(170,220,230,.4)':'rgba(16,48,52,.62)';x.beginPath();x.moveTo(cx-20,cy+VH+20);for(let i=-20;i<=VW+20;i+=20)x.lineTo(cx+i,w.y+Math.sin((cx+i)*.02+A.t*2.4)*4);x.lineTo(cx+VW+20,cy+VH+20);x.fill()}
    for(const f of A.fx)drawFx(x,f);
    if(A.dark!=null){const g=x.createLinearGradient(0,A.dark-130,0,A.dark+40);g.addColorStop(0,'#0000');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(cx-20,A.dark-130,VW+40,1400);x.fillStyle='#050308';for(let i=0;i<26;i++){const q=cx+i*52,h=60+40*Math.sin(A.t*3+i*1.9);x.beginPath();x.moveTo(q-20,A.dark+20);x.quadraticCurveTo(q+Math.sin(A.t*2+i)*18,A.dark-h,q+20,A.dark+20);x.fill()}}
    x.restore();lf?.late?.(A,A.L,x,cx,cy);
    if(A.flip>0){x.save();x.globalCompositeOperation='copy';const k=1-2*A.flip;x.translate(0,VH/2);x.scale(1,Math.abs(k)<.04?.04:k);x.translate(0,-VH/2);x.drawImage(x.canvas,0,0);x.restore()}
    if(A.cut){const im=R.img[A.cut.img];if(im){const k=1.02+(A.cut.slow?(A.cut.z||0):.3*Math.min(1,(G.t-A.cut.t)/1.2)**2),w=VW*k,h=w*im.height/im.width;x.fillStyle='#000';x.fillRect(0,0,VW,VH);x.drawImage(im,(VW-w)/2+jx,(VH-h)/2+jy,w,h);mark.hidden=true;R.post({t:G.t,amb:.95,fear:.3,fade:G.fade,tint:[1,1,1],lights:[]});return}}   // 一枚絵
    // 光
    const fy=y=>A.flip>.5?VH-y:y,sx=q=>q-cx,L=[{x:sx(p.x),y:fy(p.y-95-cy),r:300,i:.5,c:[1,.95,.82]}];
    if(lf)for(const q of lf.light(A,A.L))L.push({...q,x:sx(q.x),y:fy(q.y-cy)});
    if(A.sp?.on&&A.sp.T.light)for(const q of A.sp.T.light(A,A.sp.S,A.sp.X))if(L.length<11)L.push({...q,x:sx(q.x),y:fy(q.y-cy)});
    if(A.D.lightsX)for(const q of A.D.lightsX(A))L.push({...q,x:sx(q.x),y:fy(q.y-cy)});
    if(A.n===7&&typeof STORM!=='undefined')for(const q of STORM.light(A))L.push({...q,x:sx(q.x),y:fy(q.y-cy)});
    for(const q of A.lights)if(L.length<11&&on(q.x-q.r,q.r*2))L.push({...q,x:sx(q.x),y:fy(q.y-cy),i:q.i*(q.fl?(.85+.15*Math.sin(A.t*19+q.x)):1)});
    for(const s of A.shots)if(L.length<11)L.push({x:sx(s.x),y:fy(s.y-cy),r:110,i:.8,c:s.mine?[1.2,1.1,.7]:s.c||[.9,.85,1.1]});
    for(const z of A.zones)if(L.length<11)L.push({x:sx(z.x+z.w/2),y:fy(z.y+z.h/2-cy),r:Math.max(150,Math.min(330,z.w)),i:.6,c:[1.3,.45,.3]});
    for(const e of A.en)if((e.type==='pud'||e.type==='ceil')&&!e.dead&&L.length<11&&on(e.x-150,300))L.push({x:sx(e.x),y:fy(e.y-(e.type==='pud'?60:130)-cy),r:190,i:.42,c:e.type==='pud'?[1.3,.6,.55]:[1,.95,.9]});
    for(const f of A.phones)if(!f.used&&L.length<12&&on(f.x-200,400))L.push({x:sx(f.x),y:fy(f.y-110-cy),r:190,i:.7,c:[.8,1.1,.75]});
    if(A.boss&&!A.boss.dead&&!(A.boss.vis&&A.boss.trick)&&L.length<12)L.push({x:sx(A.boss.x),y:fy(A.boss.y-A.boss.h*.6-cy),r:330,i:.42*(A.boss.alpha??1),c:[1,.95,1.05]});
    for(const e of A.en)if(e.glow&&!e.dead&&L.length<11)L.push({x:sx(e.x),y:fy(e.y-e.h*.5-cy),r:e.glow,i:.5,c:e.gc||[.8,.95,1.4]});   // 自分で光る敵
    if(A.boss?.vis&&!A.boss.trick&&!A.boss.dead&&L.length<12)L.push({x:sx(A.boss.x),y:fy(A.boss.y-70-cy),r:210,i:.55*(A.boss.alpha??1),c:[1.1,1,.9]});
    if(A.flashL&&A.flashL.t>0&&L.length<12)L.push({x:sx(A.flashL.x),y:fy(A.flashL.y-cy),r:200,i:.8*A.flashL.t/.12,c:[1.2,1.05,.8]});
    const beam=p.st==='light'?[sx(p.x+p.dir*46),fy(p.y-128-cy),p.dir,1.55*(p.bat<20?.7+.3*Math.random():1)]:null;
    R.post({t:G.t,amb:A.amb,fear:G.fear,fade:G.fade,tint:A.tint,lights:L,beam});
    mark.hidden=true}
  function dad(x,p){const mv=Math.abs(p.vx)>30,f=Math.floor(p.ph);let n,o={dir:p.dir,alpha:1},y=p.y;
    if(p.inv>0&&p.st!=='hurt'&&Math.floor(G.t*16)%2&&p.hp>0)o.alpha=.45;
    if(p.under){n='dm5';o.alpha=.8}
    else if(p.st==='down')n='dm7';else if(p.st==='hurt')n='dm6';else if(p.st==='dodge'){n='dm5'}
    else if(p.st==='atk')n=p.air?'da7':p.combo===2?(p.t<.15?'da4':'da5'):p.t<.07?'da1':p.combo?'da3':'da2';
    else if(!p.on)n=p.vy<80?'dm3':'dm4';
    else if(mv&&p.st!=='light')n='dr'+(f%6+1);
    else if(p.st==='light'){n='da6';if(mv)o.sq=1+Math.abs(Math.sin(p.ph*1.6))*.012}
    else{n='dm1';o.sq=1+Math.sin(G.t*2.4)*.007}
    if(p.on){x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(p.x,p.y+2,44,7,0,0,7);x.fill()}
    if(p.st==='dodge')for(const k of [1,2])R.sprite(n,p.x-p.dir*k*34,y+3,DH,{...o,alpha:.18/k+.06});
    R.sprite(n,p.x,y+4,DH,{...o,tone:A.tone});
    if(p.st==='atk'){const t=p.t/(p.air?.3:p.combo===2?.4:.26);if(t>.12&&t<.9){const [a,b]=p.combo===2&&!p.air?[-1.9,.8]:p.combo===1?[.7,-1.1]:[-.9,.6],big=p.combo===2&&!p.air,r=big?124:112,e=Math.min(1,(t-.12)/.3),k=1-t;
      x.save();x.translate(p.x+p.dir*20,p.y-105);x.scale(p.dir,1);x.globalCompositeOperation='lighter';x.lineCap='round';
      const lo=Math.min(a,b),hi=Math.max(a,b),from=a<b?lo:hi-(hi-lo)*e,to=a<b?lo+(hi-lo)*e:hi;
      for(const [w,al,c] of [[34,.16,'#ffd98a'],[16,.35,'#fff0c8'],[5,.95,'#ffffff']]){x.globalAlpha=al*k*1.4;x.strokeStyle=c;x.lineWidth=w*(big?1.25:1);x.beginPath();x.arc(0,0,r,from,to);x.stroke()}
      x.restore()}}}
  // 天井の女の、落ちてくる髪
  function hair(x,e){const k=e.st==='go'?clamp(e.t<.3?e.t/.09:1-(e.t-.3)/.4,0,1):.12+.05*Math.sin(G.t*30);x.strokeStyle='#08070a';x.lineCap='round';const top=e.y-40,len=(FL-top)*k;
    for(let i=0;i<22;i++){const a=(i/21-.5)*76,w=Math.sin(G.t*9+i*1.7)*7*k;x.lineWidth=2+(i*7%5);x.beginPath();x.moveTo(e.x+a*.45,top);x.quadraticCurveTo(e.x+a+w,top+len*.5,e.x+a*.8-w,top+len*(.8+.2*((i*13%10)/10)));x.stroke()}}
  function enemy(x,e){if(e.type==='pud'&&!e.dead){x.fillStyle='rgba(120,12,14,.8)';x.beginPath();x.ellipse(e.x,e.y+3,88+4*Math.sin(G.t*5),9,0,0,7);x.fill();x.strokeStyle='rgba(235,120,105,.6)';x.lineWidth=1.5;x.beginPath();x.ellipse(e.x,e.y+2,60+14*Math.sin(G.t*3),4,0,0,7);x.stroke()}
    if(e.type==='ceil'&&!e.fell&&!e.dead&&e.st!=='idle')hair(x,e);const faint=e.ghost&&e.solid<=0&&!e.dead,n=e.pose;if(!n)return;let al=(e.alpha??1)*(e.dead&&!e.boss?Math.max(0,1-e.t/.5):1)*(faint?(e.trick&&e.vis?.95:e.vis||(e.boss?.74:.5))+.1*Math.sin(G.t*5+e.x):1);
    const j=e.flash>0?rnd(-5,5)+(e.boss?-(A.p.x>e.x?1:-1)*8*e.flash/.14:0):0;if(!e.K.fly&&!e.nosh&&al>.2){x.fillStyle='rgba(0,0,0,.3)';x.beginPath();x.ellipse(e.x,(e.gy??e.y)+2,e.w*.7,8,0,0,7);x.fill()}
    if(e.spin&&e.st==='go'){x.save();x.translate(e.x,e.y);x.scale(Math.cos(e.spin),1);R.sprite(n,0,0,e.h,{alpha:al});x.restore()}
    else{if(e.seen==null&&e.x>A.cam-20&&e.x<A.cam+VW+20&&!e.boss){e.seen=G.t;if(e.ghost)fx('ring',e.x,e.y-e.h*.5,{life:.6})}const ap=e.seen!=null?clamp((G.t-e.seen)/.7,0,1):1,still=!e.dead&&(e.st==='idle'||!e.st||e.boss);
      const sq=still?1+Math.sin(G.t*(e.boss?1.6:2.3)+e.x*.01)*(e.boss?.009:.014):1;
      R.sprite(e.dead&&e.type==='walker'?'wa5':e.dead&&e.type==='wrap'?'wr5':n,e.x+j,e.y+3,e.vh||e.h,{dir:(e.front?1:e.dir)*(e.face||1),alpha:al*(e.ghost?.35+.65*ap:1),sway:(faint?5:e.sway||0)+(e.ghost?14*(1-ap):0),t:G.t,rot:e.rot||0,sq,tone:e.vis&&!e.trick?null:A.tone})}
    if(e.flash>0){x.save();x.globalCompositeOperation='lighter';R.sprite(n,e.x+j,e.y+3,e.vh||e.h,{dir:(e.front?1:e.dir)*(e.face||1),alpha:.4*e.flash/.14});x.restore()}
    if(e.ghost&&e.solid>0&&!e.boss){x.globalAlpha=.8;x.fillStyle='#efe6b0';x.fillRect(e.x-28,e.y-e.h-16,56*clamp(e.solid/4,0,1),3);x.globalAlpha=1}}
  function drawZone(x,z){const k=clamp(z.t/z.tell,0,1);if(!z.on){if(z.pre)z.pre(x,z,k);const a=.16+.34*k*(.6+.4*Math.sin(G.t*22)),g=x.createLinearGradient(0,z.y,0,z.y+z.h);g.addColorStop(0,'rgba(255,96,60,0)');g.addColorStop(1,`rgba(255,96,60,${a})`);x.fillStyle=g;x.fillRect(z.x,z.y,z.w,z.h);x.fillStyle='rgba(255,150,110,.85)';if(z.h>z.w)x.fillRect(z.x+z.w/2*(1-k),z.y+z.h-4,z.w*k,4);else x.fillRect(z.x,z.y+z.h-4,z.w*k,4)}
    else{const a=clamp(1-(z.t-z.tell)/(z.life+.25),0,1);if(z.draw)z.draw(x,z,a);else{const g=x.createLinearGradient(0,z.y,0,z.y+z.h);g.addColorStop(0,'rgba(230,220,235,0)');g.addColorStop(1,`rgba(250,240,230,${.75*a})`);x.fillStyle=g;x.fillRect(z.x,z.y,z.w,z.h)}}}
  function drawShot(x,s){x.save();x.translate(s.x,s.y);
    if(s.img)R.sprite(s.img,0,s.r*1.4,s.r*2.8,{dir:sgn(s.vx),rot:Math.sin(s.rot*.5)*.25});
    else if(s.k==='plate'){x.rotate(s.rot);x.fillStyle='#efe9dc';x.beginPath();x.ellipse(0,0,21,9,0,0,7);x.fill();x.strokeStyle='#6f86a8';x.lineWidth=2;x.beginPath();x.ellipse(0,0,14,5,0,0,7);x.stroke()}
    else if(s.k==='tile'){x.rotate(s.rot);x.fillStyle='#8d979a';x.fillRect(-21,-9,42,18);x.fillStyle='#c3cbcb';x.fillRect(-21,-9,42,5);x.strokeStyle='#394042';x.lineWidth=2;x.strokeRect(-21,-9,42,18)}
    else if(s.k==='shock'){for(let i=0;i<5;i++){x.fillStyle=`rgba(235,225,205,${.75-i*.13})`;x.beginPath();const a=-sgn(s.vx)*i*15,h=46-i*7;x.moveTo(a-9,18);x.quadraticCurveTo(a+sgn(s.vx)*10,-h*.2,a+sgn(s.vx)*6,-h*.75);x.quadraticCurveTo(a+12,-4,a+11,18);x.fill()}}
    else if(s.k==='drop'){x.fillStyle='#15161c';x.strokeStyle='#b7c0d6';x.lineWidth=2.5;x.beginPath();x.moveTo(0,-26);x.quadraticCurveTo(16,6,0,16);x.quadraticCurveTo(-16,6,0,-26);x.fill();x.stroke()}
    else if(s.k==='lamp'){x.rotate(Math.sin(s.rot)*.3);x.fillStyle='#4a4640';x.fillRect(-18,-26,36,30);x.fillStyle='#f5e2a0';x.beginPath();x.ellipse(0,6,22,9,0,0,7);x.fill()}
    else{x.strokeStyle='#efe6ff';x.lineWidth=4;for(let i=0;i<3;i++){x.globalAlpha=.9-i*.28;x.beginPath();x.arc(0,0,s.r-i*7+Math.sin(G.t*20+i)*2,0,7);x.stroke()}x.globalAlpha=.8;x.fillStyle='#1a1422';x.beginPath();x.arc(0,0,8,0,7);x.fill()}
    x.restore()}
  function drawFx(x,f){const k=f.t/f.life;x.globalAlpha=Math.max(0,1-k);
    if(f.k==='ink'){x.fillStyle='#8a1013';const r=(f.r||6)*(1-k*.6),a=Math.atan2(f.vy,f.vx);x.beginPath();x.ellipse(f.x,f.y,r*1.8,r*.7,a,0,7);x.fill()}
    else if(f.k==='hit'){x.save();x.translate(f.x,f.y);x.rotate(f.a);x.globalCompositeOperation='lighter';const s=(f.big?1.4:1)*(.6+k*.8);x.globalAlpha=1-k;x.fillStyle='#fff6dc';for(let i=0;i<8;i++){const L=(i%2?30:70)*s;x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(i*.785-.07)*8,Math.sin(i*.785-.07)*8);x.lineTo(Math.cos(i*.785)*L,Math.sin(i*.785)*L);x.lineTo(Math.cos(i*.785+.07)*8,Math.sin(i*.785+.07)*8);x.fill()}
      const g=x.createRadialGradient(0,0,0,0,0,46*s);g.addColorStop(0,'rgba(255,250,230,.95)');g.addColorStop(1,'rgba(255,220,150,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,46*s,0,7);x.fill();x.restore()}
    else if(f.k==='dust'){x.fillStyle='#b5ad96';x.fillRect(f.x-2.5,f.y-2.5,5,5)}
    else if(f.k==='spark'){x.strokeStyle='#fff3c4';x.lineWidth=3;for(let i=0;i<7;i++){const a=i*.9,r=14+46*k;x.beginPath();x.moveTo(f.x+Math.cos(a)*r*.5,f.y+Math.sin(a)*r*.5);x.lineTo(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r);x.stroke()}}
    else if(f.k==='ring'){x.strokeStyle='#f3ecc4';x.lineWidth=5*(1-k)+1;x.beginPath();x.arc(f.x,f.y,30+110*k,0,7);x.stroke()}
    else if(f.k==='text'){x.font='22px "Hiragino Mincho ProN","Yu Mincho",serif';x.textAlign='center';x.lineWidth=4;x.strokeStyle='#000';x.fillStyle='#fff8d8';x.save();x.translate(f.x,f.y);if(A.flip>.5)x.scale(1,-1);x.strokeText(f.s,0,0);x.fillText(f.s,0,0);x.restore()}
    x.globalAlpha=1}
  function item(x,i){const y=i.y-24+Math.sin(G.t*3+i.x)*4;x.save();x.translate(i.x,y);x.shadowColor='#fff0a8';x.shadowBlur=14;
    if(i.k==='hp'){x.fillStyle='#f4f0e2';x.beginPath();x.moveTo(0,-19);x.quadraticCurveTo(8,-18,20,12);x.quadraticCurveTo(0,19,-20,12);x.quadraticCurveTo(-8,-18,0,-19);x.fill();x.shadowBlur=0;x.fillStyle='#1b2420';x.fillRect(-8,1,16,14)}
    else if(i.k==='bat'){x.fillStyle='#c9a13c';x.fillRect(-9,-15,18,30);x.shadowBlur=0;x.fillStyle='#2c2b2a';x.fillRect(-9,-3,18,18);x.fillStyle='#d9d4c0';x.fillRect(-4,-19,8,5)}
    else{x.rotate(-.12);x.fillStyle='#e6dcb8';x.fillRect(-16,-21,32,42);x.shadowBlur=0;x.strokeStyle='#5b5348';x.lineWidth=1.5;for(let k=-12;k<=12;k+=6){x.beginPath();x.moveTo(k,-16);x.lineTo(k,14-(k+12)%9);x.stroke()}}
    x.restore()}
  return {KIND,AI,walk,stain,tipOK,build,update,draw,hud,fx,text,shot,zone,shock,ring,hurt,strike,dmg,mk,box,hit,camera,pbox,rnd,sgn,kill,maxHp,maxBat,get A(){return A},set A(v){A=v}}
})();

// ==== 面の進行 ====
// 大久保第三団地の案内図：各夜のはじめに「現在地」を見せる（x,y は図の中の割合）
const MAP={2:[.34,.585,'3号棟　404号室'],3:[.34,.63,'3号棟の地下　受水槽'],4:[.79,.47,'駅前通り'],11:[.40,.30,'高架下の自転車置き場'],5:[.10,.56,'団地の隣　古い家々の屋根'],6:[.90,.42,'駅前の劇場'],10:[.55,.13,'駅裏の市民病院'],7:[.51,.52,'給水塔'],8:[.34,.585,'3号棟　403号室']};
async function showMap(n){const m=$('map'),[x,y,t]=MAP[n],seen=ORDER.slice(1,ORDER.indexOf(n)).filter(k=>MAP[k]&&MAP[k][2]!==t);
  m.innerHTML='<img src="map.webp" alt="大久保第三団地の案内図"><p class="ttl">大久保第三団地　案内図</p>'+seen.map(k=>`<i class="dot" style="left:${MAP[k][0]*100}%;top:${MAP[k][1]*100}%"></i>`).join('')+`<i class="dot now" style="left:${x*100}%;top:${y*100}%"></i><span class="lab" style="left:${x*100}%;top:${y*100}%">現在地　${t}</span>`;
  m.hidden=false;await wait(.05);m.classList.add('on');tapped=false;const e=G.t+3.4;await until(()=>G.t>e||tapped);tapped=false;m.classList.remove('on');await wait(.6);m.hidden=true}
// 遊ぶ順番。病院は、あとから足したので内部の番号が10
const ORDER=[1,2,3,4,11,5,6,10,7,8],nth=n=>'一二三四五六七八九十'[ORDER.indexOf(n)];
async function runStage(n,cp=0,retry){
  Snd.bgmLoad(n);   // 曲は、前置きのあいだに読み込んでおく
  const e=epoch,D=STAGES[n];G={...G,name:'act',s:null,act:null,lock:true,fade:0,fear:0,shake:0,cover:null,chase:null,breath:null,slit:null};Snd.quiet(.5);Snd.music(null);bar.hidden=true;mark.hidden=true;$('stage').classList.remove('mid');Act.hud(false);
  tip.textContent='読み込み中……';await R.load('common');await R.load('s'+n);if(e!==epoch)throw CANCEL;tip.textContent='';
  const A=Act.build(n);G.act=A;A.tone={c:R.img.bg?R.avg(R.img.bg):'#222',a:.2};if(cp){const f=A.phones[cp-1];A.cp=cp;A.p.x=f.x;A.p.y=f.y;A.phones.slice(0,cp).forEach(q=>q.used=true);A.tr=A.tr.filter(t=>t.x>f.x);A.en=A.en.filter(q=>A.vert?q.y<f.y-40:q.x>f.x+250);A.safe=[f.x,f.y]}
  A.told=retry||n>2;D.start?.(A);Act.camera(0,true);for(const [k,v] of D.loops||[])Snd.loop(k,v);
  if(!cp&&!retry&&MAP[n])await showMap(n);
  if(!cp&&!retry&&!D.calm)await caption('第'+nth(n)+'夜　'+D.name,1.8);
  Act.hud(true);await fade(1,.8);if(!cp&&!retry&&D.intro)await say(...D.intro);Snd.music(D.calm&&n!==9?null:n,false);G.lock=false;
  await until(()=>A.clear);await wait(.6);await fade(0,1.2);if(D.calm)return endMemory();await clearStage(n)}
async function clearStage(n){
  G.lock=true;Act.hud(false);Snd.music(null);Snd.quiet(.6);const first=n===10?Save.d.hosp!=='seen':n===11?!Save.d.bell:Save.d.clear<n;if(n===10)Save.d.hosp='seen';else if(n===11)Save.d.bell='seen';else Save.d.clear=Math.max(Save.d.clear,n);Save.put();
  if(n===8)return finale();
  G.act=null;G.s=null;await caption('第'+nth(n)+'夜　越えた',1.4);
  if(first){const pool=Object.keys(UPS).filter(k=>!(Save.d.up[k]>=(k==='step'||k==='heal'?1:k==='hp'?3:2)));const k=await pick(pool.sort(()=>Math.random()-.5).slice(0,3));Save.d.up[k]=(Save.d.up[k]||0)+1;Save.put()}
  const nx=()=>n===4?runMemory():n===6?runHospital():runStage(n===10?7:n===11?5:n+1),mk={2:1,5:3,7:4}[n];
  if(first&&mk&&typeof morning!=='undefined')play(()=>morning(mk,nx));else play(nx)}
async function pick(ks){const b=$('pick');b.innerHTML='<p>ひとつ、持っていく</p>';let got=null;for(const k of ks){const q=document.createElement('button');q.innerHTML=`<strong>${UPS[k][0]}</strong><span>${UPS[k][1]}</span>`;q.onclick=()=>{got=k};b.append(q)}b.hidden=false;b.querySelector('button').focus();if(G.auto)got=ks[0];
  try{await until(()=>got)}finally{b.hidden=true}Snd.pick();return got}
