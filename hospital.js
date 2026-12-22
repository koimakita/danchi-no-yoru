// ==== 病院（内部の番号は10。女優の面と給水塔の面のあいだ） ====
// 夜中に何度ボタンを押しても、誰も来なかった患者たち。3体は、形も音も動きも変える：
// 寝台の人＝低い・絶叫・突進／執刀医＝高い・無音・音を聞く／ナースコール＝丸い肉の壁・ブザー・追ってくる
Act.KIND.bed={h:150,w:200,hp:64,sp:330};
Act.AI.bed=(e,dt,p,d,ad)=>{e.nk=true;e.vh=250;e.vis=.95;const S=Act.sgn;
  if(e.st==='idle'){e.pose='be1';e.arm=true;e.dir=e.d0||(e.d0=-1);if(ad<310||e.flash>0||e.woke){e.st='up';e.t=0;Snd.clang();Snd.crunch();G.shake=6}}
  else if(e.st==='up'){e.pose='be2';e.arm=true;e.dir=S(d);if(e.t>.85){e.st='go';e.t=0;Snd.scream({vol:.4,len:1.3,pitch:330})}}
  else if(e.st==='go'){const f=Math.floor(e.t*8);if(f!==e.f){e.f=f;Snd.step(true);if(f%2)Snd.crunch()}e.pose=f%2?'be3':'be4';e.arm=true;
    const ok=Act.walk(e,e.dir*e.K.sp*(e.litNow?.7:1),dt);Act.strike(e,{x:e.x+(e.dir>0?10:-130),y:e.y-90,w:120,h:80},{push:420});
    if(!ok||e.t>2.2||d*e.dir<-280){e.st='rest';e.t=0;Snd.clang();G.shake=5}}
  else{e.pose='be5';e.arm=false;if(e.t>1.9){e.st='up';e.t=.3}}};
const HB=[5620,6280,6900];     // もぐりこめるベッド
const HA=9600,HALL=5200;         // ボスの廊下
STAGES[10]={name:'夜間病棟',under:'#070a09',mute:true,loops:[['hum',.05],['room',.04]],
  intro:['劇場の裏口を抜けると、病院の廊下だった。','駅の裏の、古い市民病院だ。夜間受付に、誰もいない。','どこかで、ナースコールが、鳴っている。'],
  diary:['『ひとりで病院に行った。先生は「お疲れですね」と言って、薬だけくれた』','『帰って、あの人にも話した。……同じことを、言われた』'],
  start(A){A.sg={x:7700,dir:-1,st:'off',t:0,al:0};A.or=A.p.x>7400;A.morgue=A.p.x>9300;A.bt=0},
  build(L){const A=L.A;A.len=HA+HALL;A.amb=.4;A.tint=[.9,1.05,.92];A.bgk=.35;A.bgAt=7200;
    A.lights=[...[250,900,1600,2300,3000,3700,4400,5100,5800,6500,7100].map((x,i)=>({x,y:120,r:430,i:.5,c:[.85,1.1,.85],fl:i%3!==0})),...[7700,8300,8900,9400].map(x=>({x,y:120,r:420,i:.42,c:[.7,.9,1.25]})),...Array.from({length:8},(_,i)=>({x:HA+350+i*650,y:120,r:430,i:.42,c:[1.1,.7,.65],fl:true}))];
    L.g(0,3050);L.g(3230,4650);L.g(4830,HA+HALL);
    // 1 呼び出し音だけの廊下
    A.ward=[300,760,1240,1700,2160].map(x=>({x,on:false}));L.deco('pd',520,230);L.deco('pe',980,260);L.deco('be1',1020,250);L.deco('pe',1480,260);L.deco('be1',1500,250);L.deco('pd',1900,230);
    L.at(1300,()=>murmur('……誰も、出ないのか。',2.2));
    L.at(2060,()=>{A.wq=true;return (async()=>{G.lock=true;A.p.vx=0;await wait(1.3);await say('……止まった。','「……きて……くれた……？」');G.lock=false;const e=A.en.find(e=>e.type==='bed');if(e)e.woke=true})()});
    L.tip(2200,700,'跳びこえてかわし、へばったところを殴る');L.e('bed',2480);L.stain(2480,110);
    // 2 寝台の並ぶ病棟。どれが動くかは、近づくまで分からない
    L.phone(2900,FL,'お父さん、そこ、びょういん？　……お母さんも、ひとりで、いったことあるよ');
    L.p(3050,500,170);L.deco('be1',3380,250);L.e('bed',3720);L.item('bat',3420,FL);L.deco('pd',3560,230);L.p(3900,470,170);L.p(4100,340,170);L.item('diary',4185,340);L.deco('be1',4050,250);L.e('hand',4180);L.e('bed',4480);L.stain(4480,90);L.p(4650,500,170);
    // 3 執刀医
    L.phone(4940,FL,'おいしゃさんね、目がないの。……でも、耳は、すごくいいよ');L.deco('bl3',5250,140);L.stain(5300,120);L.deco('pe',5400,260);L.deco('pe',6050,260);L.deco('pd',6620,230);L.item('hp',5100,FL);
    // 4 霊安室
    L.phone(7560,FL,'いま、お父さんの心臓の音、ここまで、きこえたよ');A.bags=Array.from({length:6},(_,i)=>({x:7950+i*200,up:0,br:i===3}));L.stain(8550,130);L.item('hp',9340,FL);
    // 5 ボス
    L.phone(9430,FL,'みんな、ずっと、ボタンおしてるよ。……だれも、こないの');
    A.calls=Array.from({length:7},(_,i)=>({x:HA+720+i*640,k:0,on:true}));for(const x of [HA+1050,HA+2350,HA+3600])L.h(x,120);
    L.arena(HA,HA+HALL,A=>({name:'ナースコール',x:HA-160,y:FL+6,h:440,w:280,hp:420,pose:'nb1',stunPose:'nb4',dir:1,mul:.12,base:.12,stunT:3.4,vis:.96,
      guide(){return this.down?'いまのうちに、殴る':'逃げながら、赤く鳴っているボタンを灯で照らす'},
      intro:async b=>{b.pose='nb1';Snd.loop('drone',.3,.6);for(let i=0;i<5;i++){Snd.call(.16);await wait(.42-.06*i)}G.shake=8;await say('廊下を、肉の壁が、ふさいでいる。','口は、ぜんぶ、テープでふさがれている。','何十本もの手が、いっせいに、ボタンを押した。');
        A.tipLock=true;tip.textContent='逃げながら、赤く鳴っているボタンを照らす。……応えてやる';if(Save.d.easy)A.tipLock=false;else spawn(async()=>{await wait(7);tip.textContent='';A.tipLock=false})},
      async ai(b){const p=A.p,r=b.rage();let sl=A.t+1.8,f=-1;b.mul=.12;
        await b.until(()=>{const dt=G.dt,gap=p.x-b.x;b.dir=1;b.x+=clamp(165+(gap-420)*.7,r?175:150,460)*dt;b.x=Math.max(b.x,HA-160);
          const q=Math.floor(A.t*2.6);if(q!==f){f=q;Snd.slap();if(q%2)G.shake=Math.max(G.shake,3)}b.pose=A.t>sl-.75?'nb3':q%2?'nb2':'nb1';
          if(gap<215)Act.hurt({x:b.x},{push:560});
          if(A.t>sl){sl=A.t+(r?1.7:2.4);const x=p.x+p.vx*.6;slamAt(x,130,{tell:.75,y:FL-230,h:230,draw:(c,z,a)=>{c.globalAlpha=a;for(let j=0;j<3;j++)R.sprite('ha4',z.x+22+j*42,FL+10,160,{rot:-1.4});c.globalAlpha=1}})}
          // 廊下が終わらない：灯りが落ちて、同じ所へ戻る
          if(p.x>HA+HALL-760&&!A.black){A.black=.7;Snd.click();const m=HALL-1500;p.x-=m;b.x-=m;A.cam-=m;A.safe=[p.x,FL];A.zones=[];A.shots=[];A.calls.forEach(c=>{c.on=true;c.k=0});murmur(A.lp?'……まだ、鳴っている。':'廊下が、終わらない。',2.2);A.lp=true}
          return false})},
      outro:async()=>{Snd.loop('drone',0,.5);await say('「……はい。……どうしましたか」','赤い灯が、ひとつずつ、消えていく。','「……やっと……きて、くれた」','床に、古いカルテが落ちていた。','住所の欄に、市営住宅、四〇三号室。……妻の、名前だ。','『異常なし。疲労。経過を見る』','妻は、ここにも、ひとりで来ていたんだ。')}}))},
  tick(A,dt){const p=A.p,D=STAGES[10],s=A.sg;if(A.black>0)A.black-=dt;
    // 呼び出し音：奥の部屋に近いほど、速く、大きい
    if(!A.wq&&p.x<2100){const k=clamp(p.x/2060,0,1);if((A.bt-=dt)<0){A.bt=lerp(1.9,.34,k);Snd.call(.03+.12*k);const n=1+Math.floor(k*4.4);A.ward.forEach((w,i)=>w.on=i>=5-n)}A.fear=.25*k}
    else if(A.ward[0]&&A.wq&&!A.wd){A.wd=true;A.ward.forEach(w=>w.on=false);A.fear=0}
    // 照らして応えるボタン
    if(A.boss){if((A.bt-=dt)<0&&!A.boss.dead){A.bt=.55;if(A.calls.some(c=>c.on))Snd.call(.05)}
      for(const c of A.calls){if(!c.on)continue;const lit=p.st==='light'&&p.bat>0&&(c.x-p.x)*p.dir>-50&&Math.abs(c.x-p.x)<430&&!A.boss.down;c.k=clamp(c.k+(lit?dt*1.5:-dt*.5),0,1);
        if(c.k>=1){c.on=false;Snd.perfect();Act.fx('ring',c.x,385,{life:.6});Act.text('……はい',c.x,300);const b=A.boss;p.bat=Math.min(Act.maxBat(),p.bat+30);b.hp-=62;if(b.hp<=0){b.hp=0;Act.kill(b)}else b.stun()}}
      return}
    D.surgeon(A,dt);
    // 霊安室：息をしている袋のそばで、音をたてない
    if(p.x>7700&&p.x<9250&&!A.morgue){p.bat=Act.maxBat();const b=A.bags[3];if(Math.abs(p.x-b.x)<150&&D.noisy(p)&&p.inv<=0&&!A.sat){Snd.scream({vol:.4,len:.8,pitch:260});b.gr=.5;Act.hurt({x:b.x},{push:300})}b.gr=Math.max(0,(b.gr||0)-dt);
      if(p.x>8250&&!A.br){A.br=true;murmur('……ひとつだけ、息をしている。',2.6)}
      if(p.x>9180){A.morgue=true;spawn(async()=>{G.lock=true;p.vx=0;const a=A.amb;A.amb=.05;Snd.click();await wait(1.1);murmur('……いま、うしろで。',1.6);p.dir=-1;await wait(1.5);A.bags.forEach(b=>b.up=1);A.amb=a;Snd.scream({vol:.55,len:1.6,pitch:210});G.shake=14;G.fear=1;await wait(1.5);A.amb=.05;Snd.click();await wait(.7);A.bags.forEach(b=>b.up=2);A.amb=a;p.dir=1;murmur('……いない。',1.8);G.lock=false})}}},
  noisy:p=>p.on&&Math.abs(p.vx)>215||p.st==='atk'||p.st==='dodge'||!p.on,
  // 執刀医：目がなく、音で探す。灯を押して歩けば、足音がしない
  surgeon(A,dt){const p=A.p,s=A.sg,D=STAGES[10];if(A.or)return;
    if(p.x>7230){A.or=true;s.st='off';spawn(()=>operate(A));return}
    if(p.x<5120)return;p.bat=Act.maxBat();s.t+=dt;
    if(s.st==='off'){s.st='walk';s.x=p.x+900;s.t=0;s.go=p.x+300;Snd.quiet(.4);Snd.loop('room',.03);A.tipLock=true;tip.textContent=matchMedia('(pointer:coarse)').matches?'「灯」を押しながら歩くと、足音がしない':'X を押しながら歩くと、足音がしない';murmur('……医者、か？　目が、ない。',2.8);A.fear=.3;return}
    const n=D.noisy(p),d=p.x-s.x,ad=Math.abs(d);if(n&&ad<1100){s.hear=1.1;s.go=p.x}else s.hear=(s.hear||0)-dt;
    // もぐりこむ場面：呼び出し音で、こちらへ来る
    const bed=HB.find(x=>Math.abs(x-p.x)<95&&p.on),still=Math.abs(p.vx)<20&&p.st==='free';p.under=!!bed&&still;
    if(s.st==='walk'&&!A.pk&&p.x>6080){A.pk=1;s.st='call';s.t=0;Snd.call(.2);murmur('ボタンが鳴った。……来る。',2);tip.textContent='ベッドの下へ。止まって、息を殺す'}
    if(s.st==='call'){if((s.bz=(s.bz||0)-dt)<0){s.bz=.5;Snd.call(.13)}if(s.t>4.2){s.st='rush';s.t=0;s.x=p.x+760;Snd.heart()}A.fear=.45;return}
    if(s.st==='rush'){s.dir=aSgn(d);if(ad>70){s.x+=s.dir*Math.min(420*dt,ad)}else{s.st=p.under?'peer':'grab';s.t=0}A.fear=.6;return}
    if(s.st==='peer'){A.fear=.8;if((s.hb=(s.hb||0)-dt)<0){s.hb=.55;Snd.heart()}tip.textContent='……動くな';if(!p.under){s.st='grab';s.t=0}else if(s.t>3.4){s.st='leave';s.t=0;s.dir=-1;tip.textContent='';murmur('……行った。',2)}return}
    if(s.st==='grab'){if(!s.hit){s.hit=true;Snd.crunch();Snd.slam();G.shake=14;Act.hurt({x:s.x},{sure:true,push:460})}if(s.t>.7){s.hit=false;s.st='leave';s.t=0;s.dir=d>0?-1:1;if(A.pk===1&&!A.pd)A.pk=0}return}
    if(s.st==='leave'){s.x+=s.dir*260*dt;A.fear=.2;if(s.t>1.8){s.st='walk';s.go=p.x;s.t=0;if(A.pk)A.pd=true;tip.textContent=''}return}
    // 見回り
    if(s.hear>0){s.dir=aSgn(s.go-s.x);s.x+=s.dir*Math.min(330*dt,Math.abs(s.go-s.x))}
    else{if(s.t>3.2||Math.abs(s.go-s.x)<20){s.t=0;s.go=p.x+aRnd(-420,520)}s.dir=aSgn(s.go-s.x);s.x+=s.dir*Math.min(85*dt,Math.abs(s.go-s.x))}
    s.x=Math.max(s.x,5000);A.fear=clamp(.7-ad/700,.1,.6);if((s.hb=(s.hb||0)-dt)<0){s.hb=ad<260?.5:1;if(ad<520)Snd.heart()}
    if(ad<105&&n&&p.inv<=0){s.st='grab';s.t=0}},
  back(A,x){const p=A.p,near=q=>q>A.cam-200&&q<A.cam+VW+200;
    const panel=(X,on,k)=>{R.sprite('h_call',X,480,150);if(on){const a=.55+.45*Math.sin(A.t*11),g=x.createRadialGradient(X,385,0,X,385,70);g.addColorStop(0,`rgba(255,40,30,${.85*a})`);g.addColorStop(1,'rgba(255,30,20,0)');x.fillStyle=g;x.beginPath();x.arc(X,385,70,0,7);x.fill()}
      if(k>0){x.strokeStyle='#fff0c0';x.lineWidth=6;x.beginPath();x.arc(X,385,52,-1.57,-1.57+6.283*k);x.stroke()}};
    for(const w of A.ward)if(near(w.x))panel(w.x,w.on,0);
    if(A.pk&&near(6400))panel(6400,A.sg.st==='call',0);
    for(const c of A.calls)if(near(c.x))panel(c.x,c.on&&!!A.boss,c.k);
    for(const b of A.bags)if(near(b.x)){const br=b.br&&b.up!==1?1+Math.sin(A.t*2.4)*.022:1;R.sprite(b.up===1?'h_bag2':'h_bag1',b.x,FL+4,b.up===1?260:150,{sq:br,tone:A.tone});if(b.gr>0)R.sprite('ha4',b.x,FL-60,120,{dir:p.x>b.x?1:-1})}
    const s=A.sg;if(!A.or&&s.st!=='off'&&s.st!=='call'&&near(s.x)){const w=Math.floor(A.t*(s.hear>0||s.st==='rush'||s.st==='leave'?5:2))%2,n=s.st==='peer'||s.st==='grab'?'su4':s.hear<=0&&s.st==='walk'&&Math.abs(s.go-s.x)<25?'su1':w?'su2':'su3';
      R.sprite(n,s.st==='peer'||s.st==='grab'?s.x-s.dir*90:s.x,FL+4,470,{dir:s.dir,rot:s.st==='peer'?s.dir*.17+Math.sin(A.t*1.3)*.02:0})}},
  front(A,x){for(const X of HB)if(X>A.cam-250&&X<A.cam+VW+250)R.sprite('h_bed',X,FL+6,215,{tone:A.tone});
    if(A.black>0){x.fillStyle=`rgba(0,0,0,${clamp(A.black*2.4,0,1)})`;x.fillRect(A.cam-50,-50,VW+100,VH+100)}}};
STAGES[10].lightsX=A=>{const L=[],s=A.sg;if(!A.or&&s.st!=='off'&&s.st!=='call')L.push({x:s.x,y:260,r:300,i:.5,c:[.8,.95,1.2]});for(const e of A.en)if(e.type==='bed'&&!e.dead&&e.st!=='idle')L.push({x:e.x,y:FL-90,r:210,i:.45,c:[1.1,1,.85]});for(const w of [...A.ward.filter(w=>w.on),...(A.boss?A.calls.filter(c=>c.on):[])])if(Math.abs(w.x-A.p.x)<800)L.push({x:w.x,y:385,r:220,i:.5+.3*Math.sin(A.t*11),c:[1.6,.25,.2]});return L.slice(0,5)};

// 手術台：連打して、ベルトを引きちぎる
async function operate(A){const p=A.p;G.lock=true;p.vx=0;A.fear=0;A.tipLock=true;tip.textContent='';Snd.slam();G.shake=14;Snd.crunch();await fade(0,.12);await wait(1.5);
  A.cut={img:'cut10',t:G.t,slow:true};Snd.loop('hum',.09);await fade(1,1.4);await say('……体が、動かない。','「……お疲れ、ですね」');
  for(let ok=false;!ok;){let v=.12,k=0,sw=0;bar.hidden=false;tip.textContent='連打して、ベルトを引きちぎれ';tapped=false;Snd.saw(6.5);
    await until(()=>{const dt=G.dt;if(tapped){tapped=false;v+=.062;G.shake=Math.max(G.shake,5);Snd.clang()}v=Math.max(0,v-.09*dt);k+=dt/7.5;A.cut.z=k*.55;G.fear=.3+.7*k;if((sw-=dt)<0){sw=.5-.25*k;Snd.heart()}bar.firstElementChild.style.width=clamp(v,0,1)*100+'%';G.shake=Math.max(G.shake,k*5);ok=v>=1;return ok||k>=1});
    bar.hidden=true;tip.textContent='';Snd.sawOff();
    if(!ok){Snd.hurt();Snd.crunch();G.fade=0;p.hp=Math.max(1,p.hp-2);await wait(.9);G.fade=1;murmur('……まだ、動く。もう一度だ。',1.6);await wait(1)}}
  Snd.crash();G.shake=16;await fade(0,.2);A.cut=null;p.x=7480;p.y=FL;p.vx=p.vy=0;p.dir=1;A.safe=[p.x,p.y];A.sg.st='off';p.under=false;Act.camera(0,true);Snd.loop('hum',.04);A.stains.push({x:7480,y:FL,r:70,t:-9,q:.4,keep:true});
  await wait(1);await fade(1,1.2);await say('……地下だ。','並んでいるのは、ぜんぶ、遺体袋か。');A.tipLock=false;G.lock=false}
// 入口：内容を知らせて、飛ばせるようにする
async function runHospital(){const e=epoch;G={...G,name:'memo',s:null,act:null,lock:true,fade:0,pic:null};Act.hud(false);Snd.music(null);Snd.quiet(.3);
  const q=await ask('第'+nth(10)+'夜「夜間病棟」','この面には、手術や遺体、体の変形など、とくにきつい表現があります。飛ばしても、物語は最後まで遊べます。日記の一枚も、受け取れます。',['入る','飛ばす']);if(e!==epoch)throw CANCEL;
  if(q===1){Save.d.hosp=Save.d.hosp||'skip';if(!Save.d.diary.includes(10))Save.d.diary.push(10);Save.put();play(()=>runStage(7));return}
  play(()=>runStage(10))}
