// ==== 入力 ====
const keys={l:false,r:false,a:false};let tapped=false;
const KM={ArrowLeft:'l',a:'l',A:'l',ArrowRight:'r',d:'r',D:'r',' ':'a',e:'a',E:'a',Enter:'a'};
addEventListener('keydown',e=>{const k=KM[e.key];if(!k||!ui.hidden||!$('pick').hidden||!$('pause').hidden||!$('opts').hidden)return;e.preventDefault();if(k==='a'&&!e.repeat)tapped=true;keys[k]=true});
addEventListener('keyup',e=>{const k=KM[e.key];if(k)keys[k]=false});
addEventListener('blur',()=>{keys.l=keys.r=keys.a=false});
const $=i=>document.getElementById(i),ui=$('ui'),sub=$('sub'),cap=$('cap'),mark=$('mark'),tip=$('tip'),bar=$('bar');
for(const [id,k] of [['bL','l'],['bR','r'],['bA','a']]){const b=$(id);
  b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[k]=true;if(k==='a')tapped=true});
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>keys[k]=false)}
$('stage').addEventListener('pointerdown',e=>{if(ui.hidden&&!e.target.closest('button'))tapped=true});
addEventListener('contextmenu',e=>e.preventDefault());

// ==== 進行のしくみ ====
const CANCEL={};let waiters=[],epoch=0,G;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,k)=>a+(b-a)*k;
const until=f=>new Promise((ok,ng)=>waiters.push({f,ok,ng}));
const wait=s=>{const e=G.t+s;return until(()=>G.t>=e)};
const tween=(s,f)=>{const a=G.t;return until(()=>{const k=clamp((G.t-a)/s,0,1);f(k*k*(3-2*k));return k>=1})};
function spawn(fn){fn().catch(e=>{if(e!==CANCEL){console.error(e);throw e}})}
function play(fn){unlook();{const m=$('map');if(m){m.hidden=true;m.classList.remove('on')}}epoch++;const w=waiters;waiters=[];w.forEach(x=>x.ng(CANCEL));sub.textContent='';tip.textContent='';bar.hidden=true;spawn(fn)}
async function say(...lines){const was=G.lock;G.lock=true;
  for(const s of lines){sub.innerHTML='';const tx=document.createTextNode('');sub.append(tx);const a=G.t;tapped=false;
    await until(()=>{const n=Math.floor((G.t-a)*26);tx.data=s.slice(0,n);if(tapped&&n>3){tapped=false;return true}return n>=s.length});
    tx.data=s;const n=document.createElement('span');n.className='next';n.textContent='▼';sub.append(n);tapped=false;
    await until(()=>tapped||G.auto);tapped=false}
  sub.textContent='';G.lock=was}
const murmur=(s,d=2.6)=>(async()=>{sub.textContent=s;await wait(d);if(sub.textContent===s)sub.textContent=''})().catch(e=>{if(e!==CANCEL)throw e});  // 操作を止めない字幕
async function caption(s,d=2.4){cap.textContent=s;cap.style.opacity=1;await wait(d);cap.style.opacity=0;await wait(.8)}
// 絵を画面いっぱいに見せる
async function look(kind,...lines){R.drawing($('paper'),kind);$('paper').classList.add('on');$('veil').classList.add('on');await wait(.9);await say(...lines)}
const unlook=()=>{$('paper').classList.remove('on');$('veil').classList.remove('on')};
const fade=(to,s=.8)=>{const a=G.fade;return tween(s,k=>G.fade=lerp(a,to,k))};

// ==== 場面の設定（絵のピクセル座標） ====
const W0=1672;
const L1={lamp:[862,300],kitchen:430,girl:1130,table:848,door:1430};          // 居間
const L2={girl:810,man:1170,resc:925,rush:95,ridge:390,h:138,ladder:[602,552],slope:[768,396],siren:[470,640],bars:[[526,11],[592,12],[653,11]]};   // ベランダ（ridge=屋根の上の足もと、h=屋根の上の人の背丈）
const COVER={girl:.95,off:.279};   // 目をおおう絵の中での、娘の背丈の割合と中心からのずれ
const L3={lamp:[834,60],closet:456,futon:1190,win:[1276,385],exit:140,glass:[1042,228,468,302],mullion:[1264,24]};  // 寝室
const CW=1216,CX=278;   // 外廊下は、配管から配管までをくり返す
const SC={
  living:{bg:'bg_living',w:W0,floor:845,h:552,g:366,min:150,max:1560},
  balcony:{bg:'bg_balcony',w:W0,floor:900,h:560,g:371,min:320,max:1300},
  bedroom:{bg:'bg_bedroom',w:W0,floor:885,h:552,g:366,min:120,max:1560},
  corridor:{bg:'bg_corridor',w:CW*7,floor:852,h:520,g:345,min:150,max:CW*7-300,tile:true},
};
function reset(name){
  const s=SC[name];
  G={...G,name,s,act:null,lock:true,fade:0,amb:.35,tint:[1,1,1],fear:0,lights:[],spots:[],props:[],fgs:[],cam:0,camTo:null,hurry:false,shake:0,slit:null,chase:null,breath:null,
    p:{who:'father',x:300,dir:1,v:0,ph:0,show:true,pose:null,stam:1},girl:null,ghost:null,man:null,resc:null,tiles:[],cover:null,near:null};
  mark.hidden=true;Act.hud(false);Snd.music(null);$('stage').classList.toggle('mid',name==='balcony');Snd.quiet(.3);
}
const spot=(x,label,fn,o={})=>{const s={x,label,fn,r:75,y:430,...o};G.spots.push(s);return s};
const drop=s=>{G.spots=G.spots.filter(q=>q!==s)};

// ==== 場面1：夕方の居間 ====
async function living(){
  reset('living');const s=G.s;G.check=living;
  G.p.x=330;G.p.pose='f_smile';G.amb=.5;G.tint=[1.12,.98,.8];G.lights=[{x:L1.lamp[0],y:L1.lamp[1],r:620,i:.85}];
  G.girl={pose:'girl_draw',x:L1.girl,dir:-1,h:212};
  
  Snd.loop('room',.05);Snd.loop('hum',.025);
  await caption('市営住宅　四〇三号室');Snd.door();await fade(1,1.4);
  await say('ただいま。……惣菜、台所に置いとくぞ。','おかえり、お父さん。');
  G.p.pose=null;G.lock=false;tip.textContent='← → で歩く　　スペースで調べる';
  let food=false,pic=false,bowl=false;
  const a=spot(L1.kitchen,'惣菜を出す',async()=>{drop(a);food=true;Snd.step();await say('商店街のコロッケとポテトサラダ。……今日も会社で口をきいたのは、売り上げの話だけだった。')});
  const b=spot(L1.girl-150,'絵を見る',async()=>{pic=true;drop(b);await say('何を描いてるんだ？','うちの家族。');await look('family','俺と、お前と……。','……この首の長い人は？','お母さん。');unlook()},{y:585,r:90,mx:L1.girl-60});
  const c=spot(L1.table-70,'食卓を見る',async()=>{bowl=true;drop(c);await say('茶碗が三つ並んでいる。','妻がいなくなって、四年。うちは、もう二人なのに。')},{y:560});
  // 左の小ネタ：玄関ののぞき穴。のぞくたびに、外の様子が変わる
  let pn=0;const peep=spot(175,'のぞき穴をのぞく',async()=>{pn++;Snd.step();
    if(pn===1)await look('peep1','廊下だ。誰もいない。');
    else if(pn===2){Snd.slap();await look('peep2','……あんな奥に人がいたか？')}
    else if(pn===3){Snd.heart();await look('peep3','……近い。')}
    else if(pn===4){await look('peep4','真っ暗だ。……廊下の電気が切れたのか。');Snd.heart();R.drawing($('paper'),'peep5');G.shake=6;await wait(1.1);R.drawing($('paper'),'peep4');await wait(.25);R.drawing($('paper'),'peep5');await say('……違う。　むこうも、のぞいている。');found(1);unlook();drop(peep);return}
    unlook();peep.label='もう一度、のぞく'},{y:400,r:70});
  await until(()=>food&&pic&&bowl&&!G.lock);drop(peep);tip.textContent='';
  await wait(1.2);G.lock=true;
  Snd.voice('roof_help_1',{vol:.75,cut:750,wet:.6});G.shake=3;G.fear=.4;G.p.dir=1;G.p.pose='f_puzzle';await wait(3.2);
  await say('……なんだ、今の声。隣か？');
  G.girl.pose='girl_stand';G.girl.h=s.g;G.girl.dir=1;
  await say('うん。わかった。');
  await say('……誰に返事したんだ？');
  G.fear=0;
  Snd.voice('roof_help_3',{vol:.75,cut:850,wet:.6});
  spawn(async()=>{G.girl.walk=true;await tween(3.2,k=>G.girl.x=lerp(L1.girl,L1.door+40,k));G.girl=null;Snd.door()});
  G.p.pose='f_alarm';await wait(1.4);G.p.pose=null;G.lock=false;murmur('外だ。隣の家の屋根の上から……');
  let go=false;spot(L1.door,'ベランダに出る',async()=>{go=true});
  await until(()=>go);G.lock=true;await fade(0,.7);play(balcony);
}
// ==== 場面2：ベランダ ====
async function balcony(){
  reset('balcony');G.check=balcony;const B=L2,s=G.s,man=G.man={pose:'m_wave',x:B.man,y:B.ridge,h:B.h};
  G.p.x=335;G.amb=.85;G.tint=[1.08,.92,.88];G.camTo=800;
  const red={x:B.siren[0],y:B.siren[1],r:420,i:0,c:[1.5,.2,.12]};G.lights=[{x:1000,y:250,r:620,i:.35,c:[1.2,.9,.8]},red];G.redLight=red;
  G.girl={pose:'girl_stand',x:B.girl,dir:1,h:s.g};     // 横向きのまま、ずっと屋根を見ている
  Snd.loop('siren',.018);Snd.loop('wind',.07);
  let calm=false;
  // 叫ぶ → かがんで瓦をはがす → 振りかぶる → 投げ下ろす
  spawn(async()=>{for(let i=0;!calm;i++){
    Snd.voice('roof_help_'+[1,3][i%2],{vol:.8,cut:3800});for(let n=0;n<6&&!calm;n++){man.pose=n%2?'m_call':'m_wave';await wait(.52)}if(calm)break;
    man.pose='m_pick';await wait(.75);if(calm)break;man.pose='m_lift';await wait(.5);
    man.pose='m_throw';G.tiles.push({x:man.x-B.h*.3,y:man.y-B.h*.75,vx:-150,vy:-40,r:0,z:1});Snd.step(true);await wait(.85);Snd.crash();G.shake=3;await wait(.25);
    if(i===0&&!calm){man.pose='m_call';Snd.voice('firefighter_2',{vol:.7,cut:3000});await wait(3.4)}}});
  await fade(1,1);G.p.pose='f_alarm';
  await say('すぐ隣の家の屋根に、人がいる。','「Help me!! Somebody help me!!」','助けてくれと叫びながら、瓦を投げている。','下には、もう野次馬が集まっていた。');
  G.p.pose=null;G.p.mood='f_alarm';G.lock=false;tip.textContent='→ 娘のほうへ';
  await until(()=>G.p.x>430);
  tip.textContent='';G.lock=true;G.p.dir=1;G.p.mood=null;G.p.pose='f_puzzle';calm=true;Snd.hush(.6);await wait(.3);man.pose='m_slump';Snd.loop('siren',.008,1);
  // 救急隊員：はしごを登り、腰を落として屋根の端から近づく
  const c=G.resc={pose:'c1',x:B.ladder[0],y:B.ladder[1]+150,h:B.h};let st=0;
  const go=async(x,y,sec,a,b,step)=>{const x0=c.x,y0=c.y,t=G.t;await until(()=>{const k=clamp((G.t-t)/sec,0,1),q=Math.floor((G.t-t)/step);c.x=lerp(x0,x,k);c.y=lerp(y0,y,k);c.pose=q%2?b:a;if(q!==st){st=q;Snd.step()}return k>=1})};
  await go(...B.ladder,2.2,'c1','c2',.37);
  spawn(async()=>{await go(B.slope[0],B.slope[1],1.9,'w1','w2',.32);await go(B.resc,B.ridge,1.5,'w1','w2',.34);c.pose='p1';Snd.voice('firefighter_1',{vol:.8,cut:4200});for(let n=0;c.pose[0]==='p';n++){c.pose=n%2?'p2':'p1';await wait(1.1+n%3*.3)}});
  await say('救急隊員がはしごを登っていく。');await until(()=>c.pose[0]==='p');
  await say('「危ないですよ！　落ち着いて、降りてきてください！」','もう何分も説得が続いている。');G.p.pose='f_alarm';await say('おい、中に入ろう。','……');
  Snd.quiet(1);await wait(1.6);
  // 腰の後ろからナイフを出し、踏み込む
  const mx=man.x,act=u=>{man.pose=u<.75?'k1':u<1.5?'k2':u<2.45?'k3':u<2.75?'k4':'k5';man.x=mx-clamp((u-1.5)/1.1,0,1)**1.3*B.rush;
    if(u>.95&&c.pose[0]==='p')c.pose='s1';if(u>2.2)c.pose='s2';c.x=B.resc-30*clamp((u-1)/1.6,0,1)};
  let u0=G.t,hb=G.t,voiced=false;tapped=false;G.fear=.4;
  await until(()=>{const u=G.t-u0;act(u);if(u>.75&&!voiced){voiced=true;tapped=false;Snd.voice('roof_help_2',{vol:1,cut:5000});sub.textContent='ナイフ——';bar.hidden=false;tip.textContent='スペース：走って、娘の目をおおう'}
    G.bar=1-(u-.75)/1.75;G.fear=.4+.6*clamp(u/2.5,0,1);if(G.t>hb+.55){hb=G.t;Snd.heart()}return voiced&&(tapped||G.bar<=0)});
  bar.hidden=true;tip.textContent='';sub.textContent='';
  if(!tapped&&!G.auto)return over('間に合わなかった。娘は見てしまった。');
  tapped=false;
  // 父親が叫んで走り込む。その間、屋根の動きはゆっくりに見える
  const u1=G.t-u0,t1=G.t;let covered=false;spawn(async()=>{await until(()=>{act(Math.min(2.8,u1+(G.t-t1)*(2.8-u1)/1.25));return covered||G.t-t1>1.25})});
  G.p.pose='f_shout';sub.textContent='見るな！';await wait(.32);G.p.pose=null;
  const h=s.g/COVER.girl,cx=B.girl-COVER.off*h;G.p.dash=true;G.p.auto=1;await until(()=>G.p.x>B.girl-135);G.p.auto=0;G.p.dash=false;sub.textContent='';
  const px=G.p.x;G.cover={x:cx,h,a:0};G.p.pose='f_shout';Snd.step(true);
  await tween(.2,k=>{G.cover.a=k;G.p.x=lerp(px,cx,k);G.p.a=1-k});G.p.show=false;G.p.a=1;G.girl=null;
  await tween(.4,k=>{G.amb=.85-.71*k;G.lights[0].i=.35*(1-k);G.fear=1-k});covered=true;G.man=G.resc=null;
  Snd.crash();await wait(.5);Snd.voice('roof_help_3',{vol:.6,cut:480,wet:.9,rate:.9});await wait(3.4);
  await say('見なくていい。','……お父さん。','あの男のひと、笑っていたよ。');
  await fade(0,1.6);play(night);
}
// ==== 場面3：夜中の部屋 ====
async function night(){
  reset('bedroom');G.check=night;
  G.p.x=640;G.p.pose='n_woke';G.amb=.16;G.tint=[.7,.85,1.2];
  const moon={x:L3.win[0],y:L3.win[1],r:520,i:.75,c:[.6,.78,1.1]},lamp={x:L3.lamp[0],y:L3.lamp[1],r:640,i:0};G.lights=[moon,lamp];
  Snd.loop('room',.04);Snd.loop('wind',.04);
  await caption('午前二時');Snd.knock();await wait(1.6);await fade(1,2);
  await say('……ガラスを叩く音？');G.p.pose=null;G.lock=false;
  let lit=false,fut=false,dia=false;
  const a=spot(L3.lamp[0],'明かりをつける',async()=>{drop(a);lit=true;Snd.click();lamp.i=.95;G.amb=.34;G.tint=[1,1,.95];Snd.loop('hum',.035);await wait(.5);
    const f=spot(L3.futon+60,'娘の布団を見る',async()=>{drop(f);fut=true;G.p.pose='n_shock';await say('いない。……まだ、あたたかい。');G.p.pose=null},{y:600});
    const d=spot(L3.closet+150,'押し入れの日記を読む',async()=>{drop(d);dia=true;G.p.pose='n_shock';await say('妻の日記だ。四年前にいなくなってから、一度も開けなかった。','『また呼ばれた。あの声を聞くと、うれしくなる。……それがこわい』','『今夜、会いに行こうと思う』','そこから先は破り取られている。','……同じだ。娘も、あの声に返事をしていた。');G.p.pose=null},{y:420})});
  await until(()=>lit&&fut&&dia&&!G.lock);
  await wait(1);G.lock=true;Snd.click();lamp.i=.2;await wait(.12);lamp.i=.9;await wait(.7);Snd.click();lamp.i=0;Snd.loop('hum',0,.05);G.amb=.1;G.tint=[.7,.85,1.2];
  await wait(1.2);return hunt(moon);
}
async function hunt(moon){
  G.check=async()=>{reset('bedroom');G.p.x=1330;G.p.dir=-1;G.amb=.1;G.tint=[.7,.85,1.2];const m={x:L3.win[0],y:L3.win[1],r:520,i:.75,c:[.6,.78,1.1]};G.lights=[m];Snd.loop('wind',.04);await fade(1,.8);return hunt(m)};
  G.ghost={pose:'ghost0',x:L3.win[0]-112,y:562,h:305,dir:1,alpha:0,sway:5};Snd.loop('drone',.2,3);
  G.p.dir=G.p.x<L3.win[0]-112?1:-1;G.p.pose='n_shock';G.camTo=L3.win[0]-150;await tween(2.2,k=>{G.ghost.alpha=k;G.fear=.35*k;moon.i=.75+1.15*k;moon.r=520-150*k});Snd.knock();G.p.pose='n_terror';G.shake=3;await wait(1.8);
  G.p.pose=null;G.hurry=true;G.camTo=null;G.lock=false;tip.textContent='押し入れに隠れろ';
  let hid=false;const c=spot(L3.closet,'隠れる',async()=>{hid=true});
  const t0=G.t;await until(()=>{G.fear=.35+.5*clamp((G.t-t0)/8,0,1);return hid||G.t-t0>8});
  if(!hid)return over('窓が開いた。');
  drop(c);G.hurry=false;G.lock=true;tip.textContent='';Snd.door();G.p.show=false;G.p.x=L3.closet;
  G.slit=0;await tween(.6,k=>G.slit=k);G.camTo=L3.closet;
  // 息を止める
  tip.textContent='近づいたら、スペースを押し続けて息を止める';
  G.ghost={pose:'ghost1',x:L3.closet+900,y:G.s.floor+25,h:245,dir:1,alpha:1,sway:2,crawl:true};
  G.breath={v:1,gasp:0,risk:0};bar.hidden=false;Snd.scream({vol:.14,len:2,word:.5,pitch:300});
  const go=(to,v)=>until(()=>{const d=to-G.ghost.x,m=v*G.dt;G.ghost.dir=d<0?1:-1;G.ghost.moving=true;if(Math.abs(d)<=m){G.ghost.x=to;G.ghost.moving=false;return true}G.ghost.x+=Math.sign(d)*m});
  await go(L3.closet+15,190);await wait(1.5);await go(L3.closet-720,200);await wait(2.6);
  murmur('……行ったか？',1.8);await wait(1);
  await go(L3.closet-60,330);await wait(1);Snd.scream({vol:.2,len:1.6,word:.7,pitch:280});murmur('「……　……　……」',1.6);await wait(.9);await go(L3.closet-900,260);
  G.breath=null;bar.hidden=true;tip.textContent='';G.ghost=null;G.fear=0;Snd.loop('drone',.05,2);
  await wait(1.2);await tween(.6,k=>G.slit=1-k);G.slit=null;G.p.show=true;Snd.door();G.camTo=null;
  await say('玄関のほうへ行った。……娘を探さないと。');G.lock=false;
  let out=false;spot(L3.exit,'外へ出る',async()=>{out=true});await until(()=>out);G.lock=true;await fade(0,.7);play(corridor);
}
// ==== 場面4：外廊下 ====
function hallLights(){const a=[];for(let i=0;i<14;i++)a.push({x:(i>>1)*CW+(i%2?950:150),y:140,r:430,i:.95,on:true});return a}
async function corridor(){
  reset('corridor');G.check=corridor;G.p.x=260;G.amb=.2;G.tint=[.8,.95,1.05];G.hall=hallLights();
  G.fgs=[1000,2500,3900,5600,7000].map((x,i)=>({n:['fg4','fg2'][i%2],x,h:[270,400][i%2],k:1.4,y:965}));
  Snd.loop('wind',.09);Snd.loop('hum',.03);await fade(1,1);
  G.p.pose='n_call';murmur('おーい！　……どこだ！',2.4);await wait(1.7);G.p.pose=null;G.hurry=true;G.lock=false;
  const shoe=spot(1500,'落ちている紙を拾う',async()=>{drop(shoe);G.props=[];G.p.pose='n_shock';await look('taken','娘の絵だ。……俺だけが消されている。');Snd.slap();await look('back','裏に、知らない字で……。');unlook();G.p.pose=null},{y:680});G.props.push({type:'paper',x:1500});
  await until(()=>G.p.x>2150&&!G.lock);
  return chase();
}
async function chase(){
  G.check=async()=>{reset('corridor');G.p.x=2200;G.amb=.2;G.tint=[.8,.95,1.05];G.hall=hallLights();G.fgs=[3900,5600,7100].map((x,i)=>({n:['fg2','fg4','fg2'][i],x,h:[400,270,400][i],k:1.4,y:965}));await fade(1,.6);return chase()};
  G.hurry=false;G.lock=true;G.p.pose='n_shock';Snd.loop('hum',0,.1);
  for(const l of G.hall.filter(l=>l.x<G.p.x-250).slice(-3)){l.on=false;Snd.click();await wait(.45)}
  Snd.slap();await wait(.4);Snd.slap();await wait(.5);
  G.p.dir=-1;G.p.pose='n_terror';G.ghost={pose:'ghost1',x:G.p.x-680,y:G.s.floor+22,h:245,dir:-1,alpha:0,sway:2,crawl:true};
  Snd.loop('drone',.3,.4);await tween(.5,k=>{G.ghost.alpha=k;G.fear=.5*k});Snd.scream({vol:.6,len:1.8,pitch:520});G.shake=8;
  sub.textContent='上半身だけが這ってくる。';await wait(1.3);sub.textContent='';
  G.p.pose=null;G.lock=false;G.p.dir=1;G.chase={look:1,hb:0};bar.hidden=false;
  tip.textContent='→ 走る　　息が切れたら ← 振り返る（見ている間、あれは止まる）';
  await until(()=>G.p.x>7150);
  bar.hidden=true;tip.textContent='';G.chase=null;G.lock=true;G.ghost=null;Snd.quiet(.6);G.fear=0;G.hall.forEach(l=>{if(l.x<6900)l.on=false});
  await wait(1.6);play(ending);
}
// ==== 場面5：結末 ====
async function ending(){
  const px=7150;reset('corridor');G.check=ending;G.hall=hallLights().map(l=>({...l,on:l.x>6900&&l.x<7900}));G.p.x=px;G.amb=.16;G.tint=[.8,.9,1.1];G.fade=1;
  G.girl={pose:'girl_back',x:7560,dir:1,h:G.s.g};G.ghost={pose:'ghost0',x:7930,y:G.s.floor-60,h:440,dir:1,alpha:0,sway:5};
  Snd.loop('wind',.06);G.hurry=true;G.lock=false;tip.textContent='';murmur('……いた！',2);
  await until(()=>G.p.x>7330);G.hurry=false;G.lock=true;G.p.dir=1;G.p.pose='n_relief';await say('よかった……。帰ろう。');G.camTo=7640;
  await tween(2.5,k=>{G.ghost.alpha=.95*k;if(k>.3)G.p.pose='n_shock'});Snd.lullaby(true);Snd.loop('drone',.12,2);
  await say('お父さん。お母さん、帰ってきたんだよ。','なんで入れてあげないの？');
  G.p.pose=null;G.p.auto=1;await until(()=>G.p.x>7700);G.p.auto=0;G.p.pose='n_shock';
  await say('四年前、妻に「声が聞こえる」と言われた。','俺は「疲れてるんだ。寝ろ」と答えた。','その夜、妻は出ていった。……俺は、追わなかった。');
  tip.textContent='スペース：娘の代わりに、声のほうへ行く';tapped=false;await until(()=>tapped||G.auto);tapped=false;tip.textContent='';
  G.p.pose='n_brave';await say('……この子は行かせない。','俺が行く。');G.p.dir=-1;G.p.pose='n_bye';await wait(.4);await say('……ごめんな。おやすみ。');G.p.pose=null;G.p.dir=1;
  G.p.auto=1;await until(()=>G.p.x>7860);G.p.auto=0;
  spawn(()=>tween(2.5,k=>{G.ghost.alpha=.95*(1-k)}));await fade(0,2.6);Snd.quiet(1);G.p.show=false;await wait(1.6);Snd.door();await wait(1.6);
  // 翌晩：娘を操作する
  reset('bedroom');G.p={...G.p,who:'girl',x:L3.futon-60,dir:1,show:true};G.amb=.22;G.tint=[.75,.9,1.15];G.lights=[{x:L3.win[0],y:L3.win[1],r:560,i:.95,c:[.65,.82,1.1]}];
  Snd.loop('wind',.04);await caption('翌晩');await fade(1,2);await say('娘はひとりで、窓のそばにいた。');
  Snd.scream({vol:.4,len:1.9,far:1,pitch:190});await wait(2.3);G.lock=false;
  let w=false;spot(L3.win[0]-60,'耳をすます',async()=>{w=true},{y:380});
  spawn(async()=>{for(const word of [.3,.55,.75])if(!w){await wait(3.2);if(!w)Snd.scream({vol:.34,len:1.9,far:1,word,pitch:175})}});
  await until(()=>w);G.lock=true;G.camTo=L3.win[0]-200;G.p.pose='girl_back';await wait(.8);
  Snd.scream({vol:.3,len:2.4,word:1,pitch:120});await wait(2.8);
  await say('あ。');await wait(.6);await say('お父さんだ。');
  Snd.lullaby(false);await wait(1.2);await fade(0,3.4);await wait(2);Snd.quiet(1);
  await clearStage(1);
}
async function over(s){const c=G.check;play(async()=>{G.lock=true;G.breath=G.chase=null;Snd.quiet(.05);Snd.scream({vol:.75,len:1.3,pitch:600});G.shake=14;G.fear=1;await wait(.35);G.fade=0;sub.textContent='';await wait(1.4);await caption(s,2);G.fails=(G.fails||0)+1;play(c)})}

// ==== 毎フレームの更新 ====
function update(dt){
  G.dt=dt;G.t+=dt;const p=G.p,s=G.s;
  if(G.act){Act.update(dt);return flush()}
  if(!s)return flush();
  let mv=G.lock?0:(keys.r?1:0)-(keys.l?1:0);if(p.auto)mv=p.auto;
  let sp=p.who==='girl'?135:p.dash?430:G.hurry?300:190;
  const ch=G.chase;
  if(ch){
    if(mv<0){p.dir=-1;mv=0}else if(mv>0)p.dir=1;
    if(mv&&!p.tired){sp=345;p.stam-=dt/4.6;if(p.stam<=0){p.tired=true;Snd.breath()}}else if(mv)sp=205;
    if(!mv||p.tired)p.stam=Math.min(1,p.stam+dt/(mv?6:2.1));if(p.tired&&p.stam>.6)p.tired=false;
    const seen=p.dir<0&&ch.look>0;ch.look=clamp(ch.look+(p.dir<0?-dt/2.6:dt/4),-.05,1);
    const g=G.ghost,v=seen?0:(p.dir<0?430:335);g.x+=v*dt;g.moving=v>0;
    const gap=p.x-g.x;G.bar=p.stam;G.fear=clamp(1.15-gap/800,.25,1);
    for(const l of G.hall)if(l.on&&l.x<g.x+260){l.on=false;Snd.click()}
    if((ch.hb-=dt)<0){ch.hb=clamp(gap/700,.42,1.1);Snd.heart()}
    if(gap<110){over('追いつかれた。');return}
  }
  const ox=p.x;p.x=clamp(p.x+mv*sp*dt,s.min,s.max);const run=(ch&&sp>300)||G.hurry||p.dash;p.run=!!((ch||G.hurry||p.dash)&&mv);p.v=Math.abs(p.x-ox)/Math.max(dt,1e-4);
  if(mv)p.dir=mv;
  if(p.v>1){const o=Math.floor(p.ph);p.ph+=p.v*dt/(run?84:p.who==='girl'?55:46);const q=Math.floor(p.ph);if(q!==o&&(run||q%4===0||(p.who==='girl'&&q%2===0)))Snd.step(run)}else p.ph=0;
  const b=G.breath;
  if(b){const hold=(keys.a||G.autoHold)&&b.gasp<=0;b.v=clamp(b.v+(hold?-dt/6.6:dt/2.4),0,1);
    if(b.v<=0&&b.gasp<=0){b.gasp=1;Snd.breath()}b.gasp-=dt;G.bar=b.v;
    const d=Math.abs(G.ghost.x-p.x),near=d<250;G.fear=clamp(1-d/900,.2,.95);b.risk=near&&!hold?b.risk+dt:0;
    if((b.hb=(b.hb||0)-dt)<0){b.hb=near?.55:1;Snd.heart()}
    if(b.risk>.55){over('息づかいを聞かれた。');return}}
  const g=G.ghost;if(g&&g.crawl&&g.moving!==false){g.ph=(g.ph||0)+dt*2.6;const q=Math.floor(g.ph);if(q!==g.q){g.q=q;g.pose=q%2?'ghost2':'ghost1';Snd.slap()}}
  for(const t of G.tiles){t.x+=t.vx*dt;t.y+=t.vy*dt;t.vy+=300*dt;t.r+=dt*6}G.tiles=G.tiles.filter(t=>t.y<800);
  if(G.redLight&&G.name==='balcony')G.redLight.i=.45*(G.amb/.8)*Math.pow(.5+.5*Math.sin(G.t*3.4),2);
  // 調べる
  const n=G.lock?null:G.spots.filter(q=>Math.abs(q.x-p.x)<q.r).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0]||null;G.near=n;
  if(n&&tapped){tapped=false;G.lock=true;G.near=null;const ep=epoch;spawn(async()=>{await n.fn();if(ep===epoch)G.lock=false})}
  flush();
  const to=clamp((G.camTo??p.x+(ch?p.dir*170:p.dir*60))-VW/2,0,s.w-VW);G.cam=G.snap!==epoch?(G.snap=epoch,to):lerp(G.cam,to,1-Math.exp(-dt*(ch?5:2.6)));
  G.shake*=Math.exp(-dt*4);
}
function flush(){const w=waiters;waiters=[];const e=epoch;for(const q of w){if(e!==epoch){q.ng(CANCEL);continue}if(q.f())q.ok();else waiters.push(q)}if(!waiters.length||!tapped)return;tapped=tapped&&G.lock}

// ==== 描画 ====
const CY=941-VH;   // 絵の下側を映す
function draw(){
  const x=R.x,s=G.s;x.setTransform(1,0,0,1,0,0);x.fillStyle='#000';x.fillRect(0,0,VW,VH);
  if(G.act)return Act.draw();
  if(!s){const q=G.pic&&R.img[G.pic];if(q){const k=1+.03*Math.sin(G.t*.12),w=VW*k,h=w*q.height/q.width;x.drawImage(q,(VW-w)/2,(VH-h)/2,w,h)}R.post({t:G.t,amb:q?1:0,fear:0,fade:q?G.fade:0,tint:[1,1,1],lights:[]});return}
  const jx=(Math.random()-.5)*G.shake,jy=(Math.random()-.5)*G.shake,cx=G.cam+Math.sin(G.t*.5)*2+jx,cy=CY+Math.sin(G.t*.37)*1.5-2+jy;
  x.translate(-cx,-cy);
  const bg=R.img[s.bg];
  if(s.tile)for(let i=0;i<7;i++){if((i+1)*CW<cx-20||i*CW>cx+VW+20)continue;x.drawImage(bg,CX,0,CW,941,i*CW,0,CW+1,941)}
  else x.drawImage(bg,0,0,W0,941);
  const shadow=(sx,w)=>{x.fillStyle='rgba(0,0,0,.16)';for(const k of [1,.75,.5]){x.beginPath();x.ellipse(sx,s.floor-2,w*k,13*k,0,0,7);x.fill()}};
  if(G.resc){const c=G.resc;R.sprite(c.pose,c.x,c.y,c.h);for(const [b,w] of L2.bars)x.drawImage(bg,b,560,w,292,b,560,w,292);x.drawImage(bg,500,560,240,17,500,560,240,17)}   // 手すりの向こうを登る
  if(G.man){const m=G.man;R.sprite(m.pose,m.x+(/^m_(wave|call)/.test(m.pose)?Math.sin(G.t*9)*1.2:0),m.y,m.h,{sq:1+Math.sin(G.t*3)*.006})}
  for(const t of G.tiles){x.save();x.translate(t.x,t.y);x.rotate(t.r);const z=1+(t.y-250)/260;x.scale(z,z);x.fillStyle='#4d5353';x.fillRect(-6,-2,12,4);x.fillStyle='#6b7270';x.fillRect(-6,-2,12,1.5);x.restore()}
    for(const q of G.props){
    if(q.type==='paper'){const y=s.floor+12;x.fillStyle='#cfcab0';x.beginPath();x.moveTo(q.x-34,y-9);x.lineTo(q.x+26,y-13);x.lineTo(q.x+38,y+5);x.lineTo(q.x-26,y+9);x.fill();x.lineWidth=2.5;[['#7b3a33',-14],['#34506a',4],['#15130f',19]].forEach(([c,d])=>{x.strokeStyle=c;x.beginPath();x.moveTo(q.x+d,y+3);x.lineTo(q.x+d-2,y-(d>15?8:5));x.stroke()})}}
  const gh=()=>{const g=G.ghost;if(g)R.sprite(g.pose,g.x+(G.fear>.6?(Math.random()-.5)*4:0),g.y,g.h,{dir:g.dir,alpha:g.alpha,sway:g.sway,t:G.t})};
  if(G.ghost&&!G.ghost.crawl){
    if(G.name==='bedroom'){const [a,b,w,h]=L3.glass,[m,mw]=L3.mullion;x.save();x.beginPath();x.rect(a,b,w,h);x.clip();gh();x.restore();x.drawImage(bg,m,b,mw,h,m,b,mw,h)}  // 窓の外に立つ
    else gh()}
  if(G.girl){const g=G.girl,w=g.walk;shadow(g.x,60);R.sprite(w?(Math.floor(G.t*4)%2?'girl_w1':'girl_w2'):G.name==='corridor'?'gn_back':g.pose,g.x,s.floor,g.h*(w||g.pose!=='girl_draw'?1:1)*(1+Math.sin(G.t*1.8)*.004),{dir:g.dir})}
  if(G.gm){const g=G.gm;shadow(g.x,62);R.sprite(g.pose,g.x,s.floor,g.h,{dir:g.dir})}
  if(G.cover){shadow(G.cover.x,130);R.sprite('cover',G.cover.x,s.floor,G.cover.h,{alpha:G.cover.a})}
  const p=G.p,nt=G.name==='bedroom'||G.name==='corridor',wear=n=>!nt?n:n.startsWith('girl_')?n.replace('girl_','gn_'):n.startsWith('walk')?'n_'+n:n.replace('father_','n_');
  if(p.show){const mv=p.v>1,f=Math.floor(p.ph);let n,h=s.h,br=1+Math.sin(G.t*1.9)*.005,dir=p.dir;
    if(p.who==='girl'){n=p.pose||(mv?(f%2?'girl_w1':'girl_w2'):'girl_stand');h=s.g;if(mv)br=1+Math.abs(Math.sin(p.ph*Math.PI))*.012}
    else if(p.pose){n=p.pose;if(n==='father_back')dir=1}
    else if(G.chase&&p.dir<0){n='father_back';dir=1}
    else if(mv){n=p.run?(f%2?'father_r1':'father_r2'):'walk'+(f%8);}
    else n=p.mood||'father_idle';
    shadow(p.x,66);R.sprite(wear(n),p.x,s.floor-(p.run?Math.abs(Math.sin(p.ph*Math.PI))*9:0),h,{dir,sq:br,alpha:p.a??1})}
  if(G.ghost&&G.ghost.crawl)gh();
  // 前景：カメラより速く動く
  for(const f of G.fgs){const c=cx+VW/2,fx=c+(f.x-c)*f.k;if(Math.abs(fx-c)<VW){R.sprite(f.n,fx,f.y+(f.n==='fg1'?-60:0),f.h,{sway:f.n==='fg1'||f.n==='fg3'?5:0,t:G.t})}}
  if(G.slit!=null){const c=G.p.x,w=lerp(1300,210,G.slit);for(const [a,b,d] of [[c-w-1500,c-w,1],[c+w,c+w+1500,-1]]){x.fillStyle='#020302';x.fillRect(a,0,b-a,941);const e=d>0?b:a,g=x.createLinearGradient(e,0,e+d*55,0);g.addColorStop(0,'#020302');g.addColorStop(1,'#02030200');x.fillStyle=g;x.fillRect(Math.min(e,e+d*55),0,55,941)}}
  let L=G.lights;
  if(G.name==='corridor')L=G.hall.filter(l=>Math.abs(l.x-cx-VW/2)<VW/2+450).map(l=>({...l,i:l.on?l.i*(.93+.07*Math.sin(G.t*(17+l.x%7))*(l.x%3?.3:1)):0})).concat(G.ghost&&G.ghost.alpha?[{x:G.ghost.x,y:s.floor-190,r:380,i:.95*G.ghost.alpha,c:[.75,.92,1]}]:[],[{x:p.x+p.dir*130,y:s.floor-190,r:330,i:.5,c:[.95,1,.95]}]);
  if(G.slit!=null&&G.ghost)L=L.concat([{x:G.ghost.x,y:s.floor-150,r:430,i:1.5,c:[.8,.95,1]},{x:G.p.x,y:s.floor-250,r:420,i:.55,c:[.7,.85,1]}]);
  R.post({t:G.t,amb:G.amb,fear:G.fear,fade:G.fade,tint:G.tint,lights:L.map(l=>({...l,x:l.x-cx,y:l.y-cy}))});
  const n=G.near;mark.hidden=!n;if(n){mark.textContent=n.label;mark.style.left=clamp(((n.mx??n.x)-cx)/VW*100,9,91)+'%';mark.style.top=(n.y-cy)/VH*100+'%'}
  if(!bar.hidden){bar.firstElementChild.style.width=clamp(G.bar,0,1)*100+'%';bar.firstElementChild.style.background=G.p.tired||(G.breath&&G.breath.gasp>0)?'#a8483a':'#c9c48f'}
  $('bA').textContent=G.breath?'息':n?'調べる':'進む';
}
