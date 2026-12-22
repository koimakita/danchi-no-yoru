// ==== 幕間「押し入れ」：4面と5面のあいだ ====
// 待ちぼうけの女の、娘の記憶。戦いはない。子どもに見えていたもの（靴・光の線・ラジオ・数える声）だけで描く。
// 行為・声・人影は、絵でも音でも台詞でも出さない
const SONG=[64,67,69,72,69,67,64,62,64,67,64,62,60,62,64,60];
STAGES[9]={name:'押し入れ',under:'#0a0705',calm:true,loops:[['room',.03]],
  intro:['女の傘を持ち上げると、下に小さな戸があった。','……押し入れだ。奥が見えないくらい広い。','俺のほうが小さくなったのか。'],
  start(A){A.m={t:0,sx:120,off:0,ring:0,n:98,ct:0,sg:0,si:0,girl:8330,g:0,still:0,push:0,man:null}},
  caught(A,s){const m=A.m;if(m.cg)return;m.cg=true;spawn(async()=>{G.lock=true;A.p.vx=0;Snd.heart();await fade(0,.35);A.p.x=m.sx;A.p.y=FL;A.p.vx=A.p.vy=0;A.p.st='free';m.man=null;m.still=0;m.hold=1.2;await wait(.5);await fade(1,.5);G.lock=false;m.cg=false;murmur(s,2.4)})},
  // 光の線：ふすまの隙間。[場所, ずれ]
  slit:[[1700,0],[1960,1.1],[2220,2.2],[2480,.5],[2740,1.6],[3000,2.7]],
  slitOn:(A,o)=>{const k=(A.t+o)%3.4;return k<1.5?2:k>2.8?1:0},       // 2=光っている 1=もうすぐ
  song:A=>{const k=A.m.sg;return k<3.4?2:k<4?1:0},                      // 2=歌 1=消えかけ 0=静か
  tick(A,dt){const m=A.m,p=A.p,D=A.D;m.hold=Math.max(0,(m.hold||0)-dt);const tip1=s=>{if(!A.tipLock&&tip.textContent!==s)tip.textContent=s};
    if(m.cg)return;A.fear=0;
    if(p.x>1560&&p.x<3150){m.sx=1500;for(const [x,o] of D.slit)if(D.slitOn(A,o)===2&&Math.abs(p.x-x)<44&&!m.hold)return D.caught(A,'……見つかってはいけない。そんな気がした。')}
    else if(p.x>3300&&p.x<5050){m.sx=3250;const was=D.song(A);m.sg=(m.sg+dt)%6;const s=D.song(A);
      if(s===2){m.nt=(m.nt||0)-dt;if(m.nt<0){m.nt=.42;Snd.note(SONG[m.si++%16],.11)}}if(s===1&&was===2)Snd.note(59,.1,1.1);if(s===0&&was===1){Snd.click();m.ft=0}
      tip1(s===2?'♪　歌が流れている。……進める':s===1?'歌がとぎれる':'しずかに。……動かない');
      if(s===0){A.fear=.18;m.ft+=dt;if(m.ft>.4&&(Math.abs(p.vx)>60||!p.on)&&!m.hold){m.sg=0;return D.caught(A,'「しっ。……音を、たてちゃだめ」')}}}
    else if(p.x>5200&&p.x<6900){m.sx=5150;m.ct-=dt;if(m.ct<0){m.ct=1.45;const K='〇一二三四五六七八九',n=m.n;murmur(n===100?'「ひゃく。……もういいかい」':n<4?`「……${K[n]}」`:`「きゅうじゅう${K[n-90]}」`,1.35);Snd.note(n===100?67:60,.05,.8);if(n===100){m.loop=(m.loop||0)+1;m.n=1}else m.n=n===3?97:n+1;if(m.loop===1&&n===1)m.said=true}
      if(m.said===true){m.said=2;spawn(async()=>{await wait(.9);murmur('百まで数えたのに。……また一からだ。',2.8);m.ct=3})}}
    else if(p.x>7000){m.sx=7050;
      // 革靴の男：姿はほとんど見えない。頭の上を歩く
      if(m.g<2&&p.x>7200&&p.x<8190){const M=m.man||(m.man={x:p.x+260,t:0,y:-420});M.t+=dt;const T=2.1;if(M.t<.1&&!M.a){M.a=true;M.x=clamp(p.x+p.vx*.55,7260,8060)}
        M.y=M.t<1.15?-460:M.t<1.35?lerp(-460,0,(M.t-1.15)/.2):M.t<1.8?0:lerp(0,-460,(M.t-1.8)/.3);
        if(M.t>=1.35&&!M.hit){M.hit=true;Snd.step(true);Snd.slam();G.shake=10;const safe=A.solids.some(s=>s.one&&p.x>s.x-5&&p.x<s.x+s.w+5&&p.y>s.y+30);if(Math.abs(p.x-M.x)<125&&!safe&&!m.hold)return D.caught(A,'大きな足音だ。……この子は、ずっとこれを聞いていたのか。')}
        A.fear=.15;if(M.t>T){M.t=0;M.a=M.hit=false}}else if(m.g<2)m.man=null;
      if(m.g===0&&p.x>m.girl-120){m.still=Math.abs(p.vx)<25?m.still+dt:0;tip1('そばに、いる');
        if(m.still>1.6){m.g=1;spawn(async()=>{await say('女の子が耳をふさいでいる。','「わたし、いない子だから。……しずかに、できるよ」','「……もういいかい」');G.lock=true;await wait(.9);await say('もう、いいよ。','きみは、いる。ちゃんと、ここにいる。','なにもわるくない。','いっしょに出よう。');Snd.lullaby(false);m.g=2;m.man=null;G.lock=false})}}
      if(m.g===2){const go=p.x-70;if(m.girl<go)m.girl=Math.min(go,m.girl+200*dt);
        if(p.x>8770){p.x=8770;if(p.vx>0)p.vx=0;tip1('→ を押しつづけて、内がわから開ける');if(keys.r){if(!(m.kt>0)){m.kt=.5;Snd.knock(1)}m.kt-=dt;m.push+=dt/3}else m.push=Math.max(0,m.push-dt*.5);A.amb=lerp(.3,1.1,clamp(m.push,0,1));
          if(m.push>=1&&!m.end){m.end=true;m.g=3;Snd.door();A.clear=true}}else tip1('')}}
    else if(p.x<1560||p.x<7000)tip1('')},
  back(A,x){const m=A.m,D=A.D,p=A.p;
    // 進むほど増える、知らない靴
    const sh=[[520,90,1],[900,110,1],[980,110,-1],[1240,140,1],[1340,140,1],[1440,150,-1],[3180,130,1],[5120,160,-1],[6980,190,1],[7090,190,-1]];for(const [a,h,d] of sh)R.sprite('m9_shoe',a,FL+4,h,{dir:d});
    if(m.mom!==0&&p.x>5300&&p.x<7100){const to=Math.max(p.x+430,5900);m.mx=Math.max(m.mx||5900,to);const a=clamp((6900-m.mx)/500,0,1);if(a<=0&&!m.gone){m.gone=true;murmur('追うほど、母親の背中が遠くなる。……あの子には、こう見えていたのか。',3)}R.sprite('m9_mom',m.mx,FL-150+Math.sin(A.t)*3,215,{alpha:a*.85})}
    R.sprite(m.g<2?'m9_g1':m.g===2?'m9_g2':'m9_g2',m.girl,FL+4,m.g<2?150:190,{dir:m.g<2?-1:1,sq:1+Math.sin(A.t*(m.g<2?5:2))*.008});
    // 出口のふすま。押すほど、朝の光が入る
    x.drawImage(R.img.m9_door,8800,FL-500,250,504);if(m.push>0){const w=4+110*m.push,g=x.createLinearGradient(8800-60*m.push,0,8800+w+60*m.push,0);g.addColorStop(0,'rgba(255,225,160,0)');g.addColorStop(.5,'rgba(255,240,205,1)');g.addColorStop(1,'rgba(255,225,160,0)');x.fillStyle=g;x.fillRect(8800-60*m.push,FL-500,w+120*m.push,504)}},
  front(A,x){const m=A.m,D=A.D,p=A.p;
    for(const [a,o] of D.slit){const k=D.slitOn(A,o);if(a<A.cam-80||a>A.cam+VW+80)continue;x.fillStyle=k===2?'rgba(255,226,160,.34)':k===1?`rgba(255,226,160,${.06+.1*Math.abs(Math.sin(A.t*16))})`:'rgba(255,226,160,.03)';x.beginPath();x.moveTo(a-7,0);x.lineTo(a+7,0);x.lineTo(a+(k===2?42:12),FL);x.lineTo(a-(k===2?42:12),FL);x.fill();if(k===2){x.fillStyle='rgba(255,244,210,.8)';x.fillRect(a-3,0,6,FL)}}
    if(p.x>3200&&p.x<5200){const s=D.song(A);x.font='34px serif';x.fillStyle=`rgba(255,226,150,${s===2?.85:.3})`;if(s)for(const a of [3420,4150,4900])for(let i=0;i<3;i++){const k=(A.t*.5+i/3)%1;x.globalAlpha=(1-k)*(s===2?1:.4);x.fillText('♪',a+Math.sin(k*6+i)*24,FL-120-k*150)}x.globalAlpha=1;if(!s){x.fillStyle='rgba(0,0,0,.42)';x.fillRect(A.cam-20,-20,VW+40,VH+40)}}
    const M=m.man;if(M){const k=clamp(M.t/1.15,0,1);x.fillStyle=`rgba(0,0,0,${.2+.45*k})`;x.beginPath();x.ellipse(M.x,FL+3,70+75*k,13,0,0,7);x.fill();R.sprite('m9_man',M.x,FL+6+M.y,620)}},
  build(L){const A=L.A;A.len=9050;A.amb=.34;A.tint=[1.1,.98,.82];A.haze='rgba(10,6,3,.3)';
    A.lights=[...[300,1000].map(x=>({x,y:200,r:420,i:.5,c:[1.2,1,.7]})),...STAGES[9].slit.map(([x])=>({x,y:380,r:230,i:.4,c:[1.3,1.1,.7]})),...[3420,4150,4900].map(x=>({x,y:FL-60,r:260,i:.8,c:[1.3,1,.55]})),...[5700,6400].map(x=>({x,y:200,r:400,i:.5,c:[1,.95,1.1]})),...[7200,7900].map(x=>({x,y:260,r:380,i:.4,c:[1,.9,.75]})),{x:8330,y:520,r:270,i:.8,c:[1.25,1.05,.75]},{x:8850,y:350,r:330,i:.6,c:[1.4,1.15,.7]}];
    L.g(0,9050);L.at(430,()=>{Snd.door();return say('玄関に知らない革靴。','「お客さんが来るから、ここにいてね。……朝まで、ぜったい出てきちゃだめよ」')});
    L.at(1180,()=>say('ふすまの向こうで、男の声がする。','「……子ども、いるのか」','「いないわ。……誰も、いない」'));
    L.tip(1480,260,'光の線が消えているあいだに、くぐる');
    for(const x of [3420,4150,4900])L.deco('ph',x,120);L.b(3760,110,90);L.b(4480,120,110);
    L.at(3290,()=>{murmur('母親がラジオの音を大きくした。……この子に聞かせないために。',3.4)});
    L.b(5450,170,110);L.p(5650,420,210);L.p(5900,330,200);L.b(6150,190,130);L.p(6400,400,220);L.b(6680,150,100);for(const x of [5560,6050,6560])L.deco('pe',x,300);
    L.at(5210,()=>say('……この部屋で客をとっていたのか。娘を押し入れに隠して。','毎晩、ちがう靴が来て。この子は全部知っていたんだ。'));
    L.at(7060,()=>say('札を数える音。','「また来るよ」','天井がきしんだ。','……誰かが上を歩いている。机の下なら踏まれない。'));
    L.p(7400,455,190);L.p(7760,455,190);L.p(8080,455,150);L.arena(99999,99999,null)}};
// 入口：内容を知らせて、飛ばせるようにする
async function runMemory(){const e=epoch;G={...G,name:'memo',s:null,act:null,lock:true,fade:0,pic:null};Act.hud(false);Snd.music(null);
  const q=await ask('幕間「押し入れ」','この先では、子どものつらい記憶を、たとえ話のかたちで扱います。飛ばしても、物語は最後まで遊べます。',['見る','飛ばす']);if(e!==epoch)throw CANCEL;
  if(q===1){Save.d.memo=Save.d.memo||'skip';Save.put();play(()=>morning(2,()=>runStage(11)));return}
  play(()=>runStage(9))}
async function endMemory(){Act.hud(false);Snd.quiet(.5);Save.d.memo='seen';Save.put();G.act=null;G.s=null;G.pic='m9_end';G.fade=0;G.lock=true;Snd.lullaby(false);await fade(1,2.4);
  await say('「もう、いいよ」','ふすまが開いて、朝になっていた。','母親が帰ってきていた。……本当は、二度と帰ってこなかった朝なのに。','「いないなんて言って、ごめんね」','冷めたごはんを、ふたりで食べた。','あの子が本当に見つけられたのは、三日あと。……ちゃんと、生きていた。');
  await fade(0,2);G.pic=null;await caption('母親が本当に待っていたのは、あの子のいる朝だった',2.6);play(()=>morning(2,()=>runStage(11)))}
async function ask(t,s,o){const b=$('pick');b.innerHTML='';const h=document.createElement('p');h.textContent=t;const d=document.createElement('p');d.className='note';d.textContent=s;b.append(h,d);let got=null;o.forEach((l,i)=>{const q=document.createElement('button');q.innerHTML='<strong></strong>';q.firstChild.textContent=l;q.onclick=()=>{got=i};b.append(q)});b.hidden=false;b.querySelector('button').focus();if(G.auto)got=0;
  try{await until(()=>got!=null)}finally{b.hidden=true}return got}
