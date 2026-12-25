// ==== ベルの男（内部の番号は11。幕間のあと、瓦の海の前） ====
// 学校の怪談の「トンカラトン」を元に、要素を入れ替えた独自の怪異。
// ほかの声は「返事をすると連れていかれる」。こいつだけは逆で、「言え」と言われて応えないと斬ってくる
Act.KIND.wrap={h:215,w:75,hp:34,sp:85};
Act.AI.wrap=(e,dt,p,d,ad)=>{const S=Act.sgn;
  if(e.st==='idle'){e.pose=Math.floor(e.ph*2.2)%2?'wr1':'wr2';if(ad<640){e.dir=S(d);Act.walk(e,e.dir*e.K.sp,dt);e.ph+=dt}if(ad<230&&e.cd<=0){e.st='up';e.t=0;Snd.bell(.25)}}
  else if(e.st==='up'){e.pose='wr3';if(e.t>.55){e.st='go';e.t=0;Snd.swing(.5)}}
  else{e.pose='wr4';if(e.t<.3&&!e.hit){const b={x:e.x+(e.dir>0?0:-220),y:e.y-150,w:220,h:90};if(Act.hit(b,Act.pbox())&&Act.hurt(e)){e.hit=true;p.wrap=Math.max(p.wrap||0,2.2)}}if(e.t>.9){e.st='idle';e.cd=1.2;e.hit=false}}};

// 「……言え」：ベルが二度鳴るあいだは、手を止める。言われたら、すぐ応える（殴る＝応える）
async function bellAsk(A,src,W=wait,o={}){const p=A.p;A.ask={st:'bell',t:G.t};tapped=false;let early=false;
  for(let i=0;i<2;i++){Snd.bell(.6);await W(.6);if(tapped)early=true}
  let ok=false;if(!early){A.ask={st:'say',t:G.t};murmur('「……言え」',1.1);Snd.scream({vol:.12,len:.5,pitch:190});tapped=false;const t0=G.t;await W(.05);
    await (o.until||until)(()=>{if(tapped)ok=true;return ok||G.t-t0>(DIF(1.3,.95,.75,.6))})}
  A.ask=null;
  if(ok){murmur('「……ここに、いる」',1.3);Snd.perfect();return true}
  murmur(early?'「……まだ、きいて、いない」':'「…………」',1.3);Snd.slam();Snd.crunch();G.shake=14;
  for(let i=0;i<10;i++)Act.fx('ink',p.x+Act.rnd(-20,20),p.y-Act.rnd(70,140),{vx:Act.rnd(-260,260),vy:Act.rnd(-360,-60),life:.9,r:Act.rnd(3,6)});
  if(!o.free&&Act.hurt(src||{x:p.x+1},{sure:true,push:480}))p.wrap=4.5;else if(o.free)p.wrap=2.5;return false}

const BL={a:10100,b:11600};
STAGES[11]={name:'ベルの鳴る道',under:'#0d0a08',loops:[['wind',.1],['hum',.03]],
  intro:['押し入れを出ると、団地の裏の自転車置き場だった。','錆びた自転車が、何十台も放り出されている。','……どこかで、自転車のベルが鳴った。'],
  diary:['『高架の下で、自転車の人がはねられた。車は止まらなかった。通りかかった人も、誰も』','『あの人は、朝まで「誰か」と呼んでいたらしい。……誰も、返事をしなかった』'],
  start(A){A.rider=null;A.rt=6},
  tick(A,dt){const p=A.p;if(p.wrap>0)p.wrap-=dt;
    // 高架の上を電車が通る。そのあいだ、ほかの音は聞こえない
    if(p.x>3200&&p.x<9800&&(A.tr_=(A.tr_||14)-dt)<0){A.tr_=17;Snd.train();G.shake=Math.max(G.shake,4);A.trainT=3}if(A.trainT>0){A.trainT-=dt;G.shake=Math.max(G.shake,2.5)}
    // 追いかけてくる：うしろから来て、止まり、「言え」と言う
    if(p.x>6900&&p.x<9700&&!A.boss&&!A.rider&&!G.lock&&(A.rt-=dt)<0){A.rt=9.5;const r=A.rider={x:A.cam-200,st:'come',dir:1,pose:'bm2'};Snd.bell(.35);
      spawn(async()=>{try{await until(()=>{r.x+=720*G.dt;return r.x>p.x-200||G.lock});if(G.lock)return;r.st='ask';r.pose='bm5';r.dir=1;
        await bellAsk(A,{x:r.x},wait);r.st='go';r.pose='bm2';await until(()=>{r.x+=820*G.dt;return r.x>A.cam+VW+250})}finally{A.rider=null}})}},
  back(A,x){const r=A.rider||A.show;if(r)R.sprite(r.pose,r.x,FL+6,360,{dir:r.dir,rot:r.pose==='bm5'?Math.sin(A.t*2)*.02:0})},
  front(A,x){const p=A.p;
    if(p.wrap>0){x.save();x.globalAlpha=clamp(p.wrap,0,1)*.85;x.strokeStyle='#cdbf98';x.lineCap='round';for(let i=0;i<6;i++){x.lineWidth=9;x.beginPath();const y=p.y-30-i*24;x.moveTo(p.x-30,y+((i*7)%5)*3);x.lineTo(p.x+30,y-10+((i*5)%4)*4);x.stroke()}x.restore()}
    const q=A.ask;if(q){const k=G.t-q.t,X=p.x,Y=p.y-230;x.save();
      if(q.st==='bell'){const a=.35+.3*Math.abs(Math.sin(k*5.2));x.strokeStyle=`rgba(220,210,190,${a})`;x.lineWidth=4;x.beginPath();x.arc(X,Y,26+8*Math.sin(k*10),0,7);x.stroke()}
      else{const w=DIF(1.3,.95,.75,.6),f=clamp(1-k/w,0,1);x.strokeStyle='rgba(255,236,170,.95)';x.lineWidth=6;x.beginPath();x.arc(X,Y,22+50*f,0,7);x.stroke();x.fillStyle='rgba(255,236,170,.9)';x.font='bold 30px serif';x.textAlign='center';x.fillText(matchMedia('(pointer:coarse)').matches?'殴':'Z',X,Y+10)}x.restore()}},
  build(L){const A=L.A;A.len=BL.b;A.amb=.48;A.tint=[1.08,.95,.85];A.bgAt=3300;
    A.lights=[300,1200,2100,3000,4100,5200,6300,7400,8500,9500,10400,11200].map((x,i)=>({x,y:150,r:440,i:.55,c:i<4?[.95,1.05,.85]:[1.2,.85,.65],fl:i%4===1}));
    L.g(0,2400);L.g(2560,5600);L.g(5760,BL.b);
    // 1 自転車置き場
    for(const x of [350,700,1050,1600,1950,2300])L.deco(x%700?'b11a':'b11b',x,x%700?190:120);
    L.tip(400,700,'新聞に巻かれた人に抱きつかれると、しばらく体が重くなる');L.e('wrap',1000);L.at(1500,()=>{Snd.bell(.18);murmur('……ベルの音。遠くから、近づいてくる。',2.6)});
    L.e('wrap',1750);L.e('hand',2000);L.h(2440,120);L.p(2600,470,190);L.item('bat',2690,470);L.e('wrap',3000);L.b(3150,90,90);
    L.phone(3350,FL,'おいでって言う声には、こたえちゃだめ。でも、たすけてって声は、ちがうの。……こたえてあげて');
    // 2 高架の下：最初に出会う
    L.deco('b11c',3700,120);L.stain(3720,60);
    L.at(4250,()=>(async()=>{G.lock=true;A.p.vx=0;const r=A.show={x:A.cam+VW+250,dir:-1,pose:'bm2'};Snd.bell(.5);await until(()=>{r.x-=700*G.dt;return r.x<A.p.x+300});r.pose='bm5';Snd.slam();
      A.cut={img:'cut11',t:G.t};G.fear=1;Snd.bell(.7);await wait(1.2);A.cut=null;
      await say('顔のない男が、自転車ごとこちらをのぞきこんだ。','声に返事をしたら、連れていかれる。……そう思っていた。','……でも、こいつは呼んでいるんじゃない。待っているんだ。');
      A.tipLock=true;tip.textContent=!Act.tipOK('bell1')?'':matchMedia('(pointer:coarse)').matches?'ベルが鳴るあいだは押さない。「言え」と言われたら、すぐ「殴」で応える':'ベルが鳴るあいだは押さない。「言え」と言われたら、すぐ Z で応える';
      for(let n=0;n<4;n++){if(await bellAsk(A,r,wait,{free:true}))break;await wait(.8)}
      tip.textContent='';A.tipLock=false;await say('男はしばらく、じっとこちらを見ていた。','それから、ベルを一度だけ鳴らして、走っていった。');r.pose='bm2';r.dir=1;await until(()=>{r.x+=800*G.dt;return r.x>A.cam+VW+250});A.show=null;G.lock=false})());
    L.e('wrap',4700);L.e('walker',4950);L.p(5050,470,180);L.p(5280,350,180);L.item('diary',5360,350);L.h(5600,160);L.e('wrap',5900);L.e('dlv',6200);L.deco('b11c',6050,120);
    L.phone(6500,FL,'あのひと、ずっと、「だれか」って、よんでたんだよ。……だれも、こたえなかったの');
    // 3 追ってくる道。供えられた花
    L.at(6900,()=>murmur('……うしろから、ベルが来る。',2.2));L.tip(6900,900,'うしろからベル。止まって、応える準備を');
    L.e('wrap',7250);L.b(7500,90,90);L.e('wrap',7800,FL,{dir:1});L.deco('b11c',7700,120);L.h(8050,140);L.e('hand',8300);L.p(8400,460,180);L.item('hp',8490,460);
    L.e('wrap',8800);L.e('dlv',9150);L.deco('b11d',9300,190);L.e('wrap',9500,FL,{dir:1});L.stain(9000,90);
    L.phone(9850,FL,'あのひと、だれにも、なまえを、よんでもらえなかったんだって');
    L.arena(BL.a,BL.b,A=>({name:'ベルの男',x:11300,y:FL+6,h:360,w:200,hp:420,pose:'bm1',stunPose:'bm6',dir:-1,base:.3,mul:.3,stunT:3.4,
      guide(){return this.down?'いまのうちに、殴る':this.asking?'ベルの間は押さない。「言え」で、すぐ応える':'突進は跳んでかわす。ベルが鳴ったら、手を止める'},
      intro:async b=>{b.pose='bm5';Snd.bell(.6);await wait(.6);Snd.bell(.6);await say('高架の下に、花が供えてあった。','ベルの男が、刃を引きずって戻ってきた。','「……言え」「……言え」「……言え」','新聞に巻かれた人たちが、紙の下で、いっせいに口を動かしている。','あの夜、止まらなかった車の人。見ていただけの人。……返事をしなかった人たちだ。');
        A.tipLock=true;tip.textContent=Act.tipOK('bell2')?'ベルが二度鳴ったら手を止め、「言え」で応える。応えられたら、ひるむ':'';if(Save.d.easy)A.tipLock=false;else spawn(async()=>{await wait(7);tip.textContent='';A.tipLock=false})},
      async ai(b){const p=A.p,r=b.rage(),face=()=>b.dir=Act.sgn(p.x-b.x);b.mul=.3;b.pose='bm1';face();await b.wait(r?.45:.75);const q=b.n=(b.n||0)+1;
        if(q%4===1){   // 突進：端から端まで
          b.pose='bm2';Snd.bell(.4);await b.wait(.35);const x0=b.x,x1=b.dir>0?BL.b-140:BL.a+140;let hit=false;
          await b.go(r?.85:1.05,k=>{b.x=lerp(x0,x1,k*k);if(!hit&&Math.abs(p.x-b.x)<95&&p.y>FL-120)hit=Act.hurt(b,{push:520})});b.pose='bm1';await b.wait(.4)}
        else if(q%4===2){   // 刃：振りかぶって、たたきつける
          for(let i=0;i<(r?2:1);i++){face();b.pose='bm3';const x=b.x+b.dir*170;slamAt(x,260,{tell:.6});await b.wait(.6);b.pose='bm4';Snd.slam();aShock(x,b.dir,r?520:440);for(let j=0;j<5;j++)aFx('ink',x+aRnd(-60,60),FL-20,{vx:aRnd(-200,200),vy:aRnd(-300,-80),life:.7,r:aRnd(3,6)});await b.wait(.55)}}
        else if(q%4===3){   // 「言え」
          face();b.pose='bm5';b.asking=true;let ok;try{ok=await bellAsk(A,b,b.wait,{until:b.until})}finally{b.asking=false}
          if(ok){b.stun();await b.wait(.1)}else await b.wait(.6)}
        else{   // 新聞の紙吹雪と、巻かれた人
          b.pose='bm1';for(let i=0;i<(r?7:5);i++){const d=Act.sgn(p.x-b.x);aShot({x:b.x+d*60,y:FL-260,vx:d*aRnd(260,420),vy:aRnd(-160,60),k:'orb',r:16,life:3,c:[1.2,1.1,.75]});await b.wait(.3)}
          if(A.en.filter(e=>e.type==='wrap'&&!e.dead).length<(r?2:1))A.en.push(Act.mk('wrap',p.x<10850?11450:10250,FL,{nod:true,awake:true}));await b.wait(.5)}},
      outro:async()=>{await say('「……ここに、いる」','もう一度、そう言った。','男は自転車から崩れ落ちた。新聞の中には、錆びたベルがひとつ残っていただけだった。','巻かれていた新聞は、どれも同じ日付だった。','小さな記事だ。……「男性、ひき逃げされ死亡。身元は不明」','あの夜、俺も高架の下を車で通った。……何かが倒れていた気がした。止まらなかった。','あの夜、誰かが「ここにいる」と言っていれば。……それだけで、よかったのかもしれない。')}}))}};
