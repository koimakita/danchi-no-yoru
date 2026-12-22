// ==== 2〜8面の中身：地形・話・ボス ====
const {shot:aShot,zone:aZone,shock:aShock,ring:aRing,rnd:aRnd,sgn:aSgn,fx:aFx}=Act;
const CTRL=['← → 移動　　スペース：ジャンプ','◀ ▶ 移動　　「跳」ジャンプ'];
const slamAt=(x,w=170,o={})=>aZone({x:x-w/2,y:0,w,h:FL,tell:.75,life:.25,...o});
// ボスの移動
const bmove=(b,to,s)=>{const a=b.x;b.dir=aSgn(to-a);return b.go(s,k=>b.x=lerp(a,to,k*k*(3-2*k)))};
const face=b=>b.dir=aSgn(Act.A.p.x-b.x);

// 倒れてくる箪笥。k=0（天井ぎわ）→1（床）
const tansu=(c,z,k)=>{const im=R.img.pb,h=im.height*z.w/im.width*1.1,y=lerp(-h,FL-h,k*k*k);c.drawImage(im,z.x,y,z.w,h)};

const STAGES={
2:{name:'隣の部屋',under:'#0d0f0b',loops:[['room',.04],['hum',.03]],
  intro:['玄関を出ると、いつもの団地の廊下だった。……でも、どこか違う。','どの窓も暗い。……声だけが、あちこちから聞こえる。','この声の元を止めれば、あの子はもう呼ばれない。','足もとに懐中電灯と鉄パイプがあった。'],
  diary:['『隣の夫婦げんかが、急に静かになった。「助けて」と聞こえた気がした』','『次の日、誰もその話をしなかった。隣は、空き部屋になった』'],
  build(L){const A=L.A;A.len=12750;A.amb=.5;A.tint=[1.02,1,.86];A.lights=[300,1100,1900,2900,3700,4600,5500,6500,7500,8300,9100,10000,10900,11700,12400].map((x,i)=>({x,y:170,r:430,i:.6,fl:i%3===1}));
    L.g(0,1560);L.g(1720,3050);L.g(3230,4500);L.g(4680,7900);L.g(8080,9300);L.g(9900,12750);
    L.tip(0,480,...CTRL);L.b(560);L.tip(480,330,'スペース長押しで、高く跳ぶ','「跳」を長く押すと、高く跳ぶ');
    L.e('walker',1060);L.tip(810,420,'X 長押し：照らす → 影が実体になったら Z：殴る','「灯」を押し続けて照らす → 実体になったら「殴」');
    L.h(1330,110);L.tip(1250,300,'割れた皿は跳びこえる');
    L.e('walker',2050);L.e('hand',2300);L.tip(1800,420,'C：身をかわす（ぎりぎりなら、時間がゆっくりになる）','「避」身をかわす（ぎりぎりなら、時間がゆっくりになる）');
    L.deco('pe',2500,330);L.p(2560,470,200);L.p(2790,350,180);L.item('diary',2880,350);L.e('hand',2850);
    L.phone(3330,FL,'お父さん？　おばあちゃんが、とまりに来てくれたよ。……でもね、うちの電話が鳴ったの。せんを、ぬいてあるのに。おばあちゃんには、ないしょね');
    L.b(3560);L.b(3650,90,160);L.e('walker',3950);L.e('mask',4150,390);L.h(4240,120);L.e('hand',4400);
    L.p(4480,480,200,{mv:[0,0,1]});L.e('walker',5000);L.e('walker',5230,FL,{dir:1});L.b(5450,90,90);L.p(5600,460,200);L.item('hp',5700,460);L.h(5600,200);L.e('mask',5950,380);L.e('hand',6050);
    L.deco('pe',1900,330);L.deco('pe',5150,330);L.deco('pb',3000,120);
    // 暮らしの痕跡：三輪車、枯れた鉢植え、サンダルと傘立て、回覧板、404号室の郵便受け（内側にチラシがたまっている）
    L.deco('lv4',880,85);L.deco('lv3',2200,85);L.deco('lv5',3460,140);L.deco('lv6',4020,70,FL-150);L.deco('lv1',6560,125);
    L.phone(6420,FL,'となりのおうち、むかし、けんかしてたよね。わたし、聞こえてたよ');
    // 奥の部屋：天井の女、倒れてくる箪笥、抜ける畳
    L.at(6700,()=>murmur('畳が赤い。……まだ乾いていない。',2.8));L.stain(6850,120);L.stain(7060,70);L.deco('bl1',6930,120);L.tip(6700,700,'天井から垂れた髪の下は通らない。離れて照らすと、女が落ちてくる');L.e('ceil',7300,400);
    L.tip(7500,640,'大きな顔の男は、殴ってもあまり効かない。照らすと固まるので、そのすきに殴る');L.at(7450,()=>murmur('ランドセルと学習机。子ども部屋だ。……なのに、いるのは俺より年上の男だ。',3.2));L.deco('mu1',7720,145);L.e('oji',7800);L.at(7720,async()=>{murmur('……座っているのは人か。……いや、もうずっと前に。',2.8);await wait(3);murmur('茶碗が二つ。……あいつは母親と、ここで暮らしていたのか。',3.2)});L.deco('bl4',7480,300);
    for(const x of [8330,8600,8870])L.at(x-190,()=>slamAt(x,150,{tell:.85,pre:tansu,snd:()=>{Snd.crash();const im=R.img.pb;A.deco.push({n:'pb',x,y:FL-3,h:im.height*150/im.width*1.1})},draw(){}}));L.stain(8600,90);L.e('hand',9000);L.e('ceil',9130,400);
    L.phone(9230,FL,'いま、うちのかべのむこうでも、お皿がわれたよ');
    L.p(9340,520,150,{crumble:true});L.p(9540,450,150,{crumble:true});L.p(9730,520,140,{crumble:true});
    L.deco('bl2',9990,130);L.stain(10020,110);L.phone(9900,FL,'となりのおうちにね、おじさんもいたよ。まどから、いつもこっち見てた。……手をふると、かくれちゃうの');L.at(10020,()=>murmur('隣に息子がいたなんて、知らなかった。……知ろうともしなかった。',3));L.e('oji',10180,FL,{said:1});L.e('ceil',10420,400);L.b(10600,90,110);L.h(10740,130);L.p(10720,450,200);L.item('bat',10820,450);L.e('hand',10960);L.e('walker',11060,FL,{dir:1});L.deco('bl3',10540,140);L.item('hp',11130,FL);
    L.phone(11220,FL,'お父さん。となりのひとたちね、もう、しんでるんだって');
    L.arena(11350,12750,A=>({name:'皿の夫婦',x:12350,y:FL,h:300,w:170,hp:330,pose:'b1',stunPose:'b5',dir:-1,hits:0,
      onReflect(){if(++this.hits>=3){this.hits=0;this.stun()}},
      intro:async b=>{await say('四〇四号室。……みんなが空き部屋だと思っていた部屋だ。','「出ていけ！」「そっちこそ！」','二人の声が、ひとつの体から聞こえる。');A.tipLock=true;tip.textContent='飛んでくる皿は、殴って打ち返せる';spawn(async()=>{await wait(6);tip.textContent='';A.tipLock=false})},
      async ai(b){const p=A.p,r=b.rage();face(b);b.pose='b1';await b.wait(r?.45:.75);const q=Math.random();
        if(q<.5||!b.n){b.n=1;for(let i=0;i<(r?5:3);i++){face(b);b.pose='b2';await b.wait(r?.34:.5);b.pose='b3';Snd.swing(.6);const a=Math.abs(p.x-b.x);aShot({x:b.x+b.dir*90,y:b.y-250,vx:b.dir*clamp(a*1.05,260,820),vy:-150,g:560,k:'plate',r:18,refl:true});if(r&&i%2)aShot({x:b.x+b.dir*90,y:b.y-95,vx:b.dir*520,vy:0,k:'plate',r:18,refl:true});await b.wait(.28)}}
        else if(q<.8){b.pose='b4';const x=clamp(p.x,11500,12600);await bmove(b,x-aSgn(x-b.x)*110,.7);b.pose='b4';await b.wait(.35);b.pose='b5';Snd.slam();G.shake=12;Act.strike(b,{x:b.x-150,y:b.y-190,w:300,h:190});aShock(b.x-60,-1);aShock(b.x+60,1);await b.wait(r?.8:1.3)}
        else{b.pose='b1';await bmove(b,p.x<12050?12450:11650,1.1);if(r){for(let i=0;i<4;i++){slamAt(11500+i*330+aRnd(-60,60),130,{draw:(x,z,a)=>{x.fillStyle=`rgba(240,235,222,${a})`;for(let k=0;k<6;k++)x.fillRect(z.x+k*22,z.y+((k*97+z.t*1500)%600),16,7)},snd:Snd.crash});await b.wait(.22)}}}},
      outro:()=>say('急に静かになった。','「……きこえてた、でしょう？」','壁一枚のむこうで、こんなことが起きていた。','……聞こえていた。俺は、テレビの音を上げただけだった。')}))}},

3:{name:'地下の受水槽',under:'#070d0e',loops:[['drone',.06],['wind',.05]],
  intro:['床が抜けて、地下まで落ちてきた。','団地じゅうの飲み水を溜めておく受水槽だ。'],
  diary:['『水道の水が、へんなにおいがする。みんな、管理人に文句を言っている』','『三階の女の人を、ひと月見ていない。そう言ったのは、うちの子だけだった』'],
  start(A){A.water={y:700,lo:700,hi:510,sp:9}},
  tick(A,dt){const w=A.water,q=A.t%w.sp/w.sp;if(!A.bossWater){const up=q>.45&&q<.9;const to=up?w.hi:w.lo;w.y+=clamp(to-w.y,-95*dt,95*dt)}
    const ph=A.t%4.6;for(const z of A.elec){z.on=ph>3.2;z.tell=ph>2.3&&!z.on;if(z.on&&A.p.x>z.a&&A.p.x<z.b&&A.p.y>565)Act.hurt({x:(z.a+z.b)/2})}
    for(const j of A.jets){const q=(A.t+j.o*1.05)%3.2;j.k=q<1.1?1:0;j.tell=q>2.3;if(j.k&&Act.hit({x:j.x-30,y:FL-330,w:60,h:330},Act.pbox()))Act.hurt({x:j.x},{push:260});if(j.k&&!j.was&&Math.abs(A.p.x-j.x)<700)Snd.splash();j.was=j.k}},
  front(A,x){for(const j of A.jets){if(Math.abs(j.x-A.cam-640)>900)continue;x.fillStyle='#2a1a18';x.fillRect(j.x-34,FL-12,68,14);x.fillStyle='#090505';x.fillRect(j.x-24,FL-9,48,6);
      const h=j.k?330:j.tell?26:0;if(!h)continue;if(j.k){const g=x.createLinearGradient(0,FL,0,FL-h);g.addColorStop(0,'rgba(96,10,12,.75)');g.addColorStop(.6,'rgba(96,10,12,.35)');g.addColorStop(1,'rgba(96,10,12,0)');x.fillStyle=g;x.beginPath();x.moveTo(j.x-12,FL-6);x.quadraticCurveTo(j.x-14,FL-h*.5,j.x-46,FL-h);x.lineTo(j.x+46,FL-h);x.quadraticCurveTo(j.x+14,FL-h*.5,j.x+12,FL-6);x.fill()}
      x.lineCap='round';for(let i=0;i<(j.k?85:9);i++){   // 一粒ずつ噴き上がって、外へ落ちる
        const a=(i*.618+A.t*(1.1+i%5*.13))%1,d=((i*37%41)/41-.5)*2,H=h*(j.k?.72+(i*13%29)/29*.4:1.5),y=t=>FL-8-H*4*t*(1-t),X=t=>j.x+d*(8+t*t*(j.k?95:26)),b=Math.max(0,a-.045);
        x.strokeStyle=i%6?`rgba(${100+i%4*22},14,16,.85)`:'rgba(214,105,92,.7)';x.lineWidth=1.5+i%4*1.3;x.beginPath();x.moveTo(X(b),y(b));x.lineTo(X(a),y(a));x.stroke()}}},
  back(A,x){for(const z of A.elec||[]){x.strokeStyle=z.on?'#e6fbff':z.tell?'#8fd3e0':'#31474b';x.lineWidth=z.on?5:2;for(let n=0;n<(z.on?3:1);n++){x.beginPath();for(let a=z.a;a<=z.b;a+=26)x.lineTo(a,592-n*9+(z.on||z.tell?Math.random()*-24:0));x.stroke()}}},
  build(L){const A=L.A;A.len=13100;A.amb=.46;A.tint=[.82,1.02,1.02];A.elec=[{a:2450,b:3150},{a:5150,b:5800},{a:10080,b:10860}];A.lights=[500,1500,2600,3900,5200,6300,7500,8400,9400,10400,11300,12100,12800].map((x,i)=>({x,y:150,r:420,i:.55,c:[.7,1.05,1],fl:i%2===0}));
    L.g(0,1400);L.g(1560,3300);L.g(3480,4700);L.g(4900,7900);L.g(8060,9000);L.g(9900,13100);
    L.tip(150,500,'水につかると、動きが重くなる。満ち引きを見る');L.deco('pd',420,150);L.b(760,100,100);L.e('hand',1050);L.e('walker',1250);
    L.p(1420,480,160);L.b(1750,110,110);L.p(1950,390,180);L.item('bat',2040,390);L.e('walker',2150);
    L.tip(2250,900,'水に電気が流れる。光ったら、足場の上へ');L.p(2430,470,170);L.p(2680,410,170);L.p(2930,470,190);L.e('mask',2800,330);
    L.phone(3600,FL,'水の音がするよ。お父さん、つめたくない？');
    L.e('hand',3950);L.e('hand',4120);L.b(4250,100,110);L.p(4400,350,180);L.p(4640,330,170,{mv:[0,60,4]});L.item('diary',4480,350);L.e('walker',4550);
    L.p(5080,480,150);L.p(5300,400,170);L.p(5560,470,170);L.e('mask',5450,320);L.e('rain',6050);L.tip(5900,450,'傘は正面から通らない。かわして、背後へ');L.e('hand',6250);L.item('hp',6350,FL);
    L.deco('pe',900,430);L.deco('pe',2250,430);L.deco('pe',3850,430);L.deco('pe',6150,430);
    L.phone(6600,FL,'お父さん。うちの蛇口から、赤いおみずが出たよ');
    // 赤い水路：水たまりの顔、破れた管、動く足場、電気
    L.at(6760,()=>murmur('……水じゃない。',2.4));L.stain(6900,110);L.deco('bl3',6860,140);L.tip(6760,640,'水たまりが足もとに来たら、跳ぶかかわす。照らすと、中から顔が出てくる');L.e('pud',7300);L.b(7480,100,100);L.e('pud',7760);
    L.stain(8130,80);for(const [x,o] of [[8260,0],[8440,1],[8620,2]])A.jets.push({x,o});L.tip(8080,420,'噴き出す水は、止んだすきに通りぬける');L.e('hand',8820);
    L.phone(8920,FL,'流しの下から、だれかが、よんでる');
    L.p(9050,500,160,{mv:[0,55,3.6]});L.p(9310,440,160,{mv:[60,0,4]});L.p(9600,480,170,{mv:[0,60,3.4]});L.e('mask',9480,260);
    L.p(10060,470,170);L.p(10310,400,170);L.p(10570,460,190);L.e('pud',10450);L.item('bat',10390,400);
    L.deco('bl2',10980,130);L.stain(11000,120);L.e('rain',11100);L.b(11230,100,100);L.e('pud',11400);L.item('hp',11330,FL);
    L.phone(11520,FL,'おふろのそこから、女の人が、見てるの');
    for(const x of [11880,12220,12560])L.p(x,455,200);
    L.arena(11650,13050,A=>({name:'水底の女',x:12350,y:FL+10,h:330,w:130,hp:360,pose:'b1',stunPose:'b5',dir:-1,ghost:true,lite:0,under:false,
      hb(){return this.under?{x:0,y:-9e3,w:1,h:1}:Act.box(this)},
      onLight(dt){if(this.under&&!this.down){this.lite+=dt;if(this.lite>(Save.d.easy?.5:.7)){this.lite=0;this.under=false;this.stun()}}},   // 引きずり出したら、殴れるように浮かせる
      stunT:Save.d.easy?4.5:3.2,
      guide(){const p=A.p,m=matchMedia('(pointer:coarse)').matches,k=(a,b)=>m?`「${a}」`:b;   // やさしい：いま何をすればいいか
        if(this.down)return `いまのうちに、近づいて${k('殴','Z')}で殴る`;
        if(A.elec.length)return p.y<=565?'足場の上で、電気がやむのを待つ':`電気が来る。${k('跳','スペース')}で足場の上へ`;
        if(this.under)return p.bat<8||p.empty?'電池がたまるまで、影から離れる':`離れて、水の影を${k('灯','X')}で照らしつづける`;
        if(this.act==='arm')return `腕が来る。${k('避','C')}でかわす`;
        if(this.act==='drop')return 'しずくが落ちてくる。止まらずに歩く';
        return ''},
      intro:async()=>{A.bossWater=true;A.elec=[];await Promise.all([tween(1.6,k=>A.water.y=lerp(A.water.y,525,k)),say('水の底に長い髪が広がっている。')]);await say('……ずっとここに沈んでいたのか。');A.tipLock=true;tip.textContent='水に沈んだ影を照らすと、引きずり出せる';if(Save.d.easy)A.tipLock=false;else spawn(async()=>{await wait(6);tip.textContent='';A.tipLock=false})},
      tick(dt){const to=this.down?0:this.under?205:0;this.sink=(this.sink||0)+clamp(to-(this.sink||0),-600*dt,420*dt);this.y=FL+10+(this.sink||0);if(this.under)this.solid=-1},
      async ai(b){const p=A.p,r=b.rage();b.act='';b.under=true;b.lite=0;b.pose='b1';await bmove(b,clamp(p.x+aRnd(-140,140),11780,12920),r?1:1.6);face(b);aZone({x:b.x-70,y:300,w:140,h:300,tell:.6,life:.2,snd:Snd.splash});await b.wait(.6);b.under=false;b.solid=1.5;
        const q=Math.random();
        if(q<.4){b.act='arm';b.pose='b1';await b.wait(.5);face(b);b.pose='b4';Snd.scream({vol:.25,len:.9,pitch:360});b.touch=true;const x0=b.x,x1=clamp(b.x+b.dir*430,11750,12950);await b.go(.5,k=>{b.x=lerp(x0,x1,k);Act.strike(b,{x:b.x+(b.dir>0?0:-210),y:FL-160,w:210,h:130})});await b.wait(r?.7:1.1)}
        else if(q<.75){b.act='drop';b.pose='b3';await b.wait(.6);for(let i=0;i<(r?5:3);i++){aShot({x:p.x+aRnd(-160,160),y:-30,vx:0,vy:160,g:420,k:'drop',r:15});await b.wait(.28)}await b.wait(.8)}
        else{b.pose='b3';Snd.splash();await b.wait(.5);const el={a:11650,b:13050};A.elec=[el];await b.wait(.1);A.t=Math.ceil(A.t/4.6)*4.6+(Save.d.easy?1.2:1.8);b.pose='b1';await b.wait(Save.d.easy?3.5:2.9);A.elec=[]}
        if(r&&A.en.filter(e=>e.type==='hand'&&!e.dead).length<2){const h=Act.mk('hand',b.x<12350?12900:11800,FL,{nod:true,awake:true});A.en.push(h)}
        await b.wait(.5)},
      outro:async()=>{spawn(()=>tween(2,k=>A.water.y=lerp(525,720,k)));A.elec=[];await say('水がひいていく。','「ひと月、だれもさがしに来なかった」','みんな、水の味に文句を言っただけだった。……俺も管理人に電話した。水のことだけで。','底に髪どめが落ちていた。','……妻のだ。いなくなった夜に、つけていた。妻もここを通ったのか。')}}))}},

4:{name:'路上の女',under:'#080b10',loops:[['wind',.12]],
  intro:['階段を上がると、外だった。雨が降っている。','駅へつづく通りだ。ずっと奥で、女が泣いている。'],
  diary:['『通りに毎晩、傘をさして立つ人がいる。みんな、見ないようにして通りすぎる』','『あの人の部屋の押し入れに、小さい子がいるらしい。……誰に言えばいいんだろう』'],
  start(A){A.wail={next:7,st:0}},
  tick(A,dt){const w=A.wail;if(A.boss||A.p.x<1500||A.p.x>12700||A.p.x>5500&&A.p.x<7350){w.st=0;A.fear=0;return}
    w.next-=dt;if(w.st===0&&w.next<0){w.st=1;w.t=0;Snd.wail(1.9)}
    if(w.st===1){w.t+=dt;A.fear=.5*w.t/1.9;if(!A.tipLock)tip.textContent='物かげへ！';if(w.t>1.9){w.st=2;w.x=A.cam+VW+80;G.shake=9;Snd.scream({vol:.4,len:1.4,pitch:340})}}
    if(w.st===2){w.x-=1250*dt;if(Math.abs(w.x-A.p.x)<26&&!A.cover.some(c=>Math.abs(c.x-A.p.x)<62))Act.hurt({x:A.p.x+9},{sure:true});if(w.x<A.cam-100){w.st=0;w.next=6.5;A.fear=0;tip.textContent=''}}},
  front(A,x){x.strokeStyle='rgba(190,205,230,.22)';x.lineWidth=1.5;x.beginPath();for(let i=0;i<70;i++){const a=A.cam+((i*173.3+A.t*90)%1400)-40,b=((i*97.7+A.t*(900+i%5*60))%800)-40;x.moveTo(a,b);x.lineTo(a-5,b+34)}x.stroke();
    if(A.kasa)R.sprite('mk7',A.kasa,FL+5,285);
    const ws=[A.wail&&A.wail.st===2?A.wail.x:null,A.bw].filter(v=>v!=null);for(const q of ws)for(let i=0;i<4;i++){x.strokeStyle=`rgba(230,225,245,${.7-i*.16})`;x.lineWidth=9-i*2;x.beginPath();for(let y=0;y<=620;y+=20)x.lineTo(q+i*26+Math.sin(y*.03+A.t*30)*12,y);x.stroke()}},
  build(L){const A=L.A;A.len=14600;A.amb=.5;A.tint=[.82,.94,1.16];A.lights=[8800,9900,11000,12100,700,1900,3100,4300,6480,7700,12900,14000].map((x,i)=>({x,y:130,r:440,i:.6,c:[.95,1,.85],fl:i===2}));
    L.g(0,2100);L.g(2280,3900);L.g(4080,5430);L.g(5600,14600);
    L.tip(1350,900,'叫びの波は、電柱のかげでやりすごす');for(const x of [1650,2420,2900,3420,4200,4750,5110,5340,7350,7900])L.cover(x);
    L.e('rain',900);L.e('hand',1250);L.b(700,90,90);L.e('walker',1900);L.e('rain',2650);L.h(3080,120);L.p(3180,430,190);L.e('mask',3300,330);
    L.b(3650,100,120);L.phone(3760,FL,'お父さん、そのひとに、こたえちゃだめ');
    L.p(3880,480,170);L.e('walker',4450);L.e('walker',4600,FL,{fast:1.6});L.p(4830,470,170);L.p(5030,350,170);L.item('diary',5110,350);L.h(4900,110);L.p(5420,490,150,{mv:[30,0,3]});
    L.phone(5690,FL,'かさのひとね、おうちに、子どもがいるんだよ');L.deco('pe',6480,215);
    L.mid(5760,7220,A=>({name:'待ちぼうけの女',x:6900,y:FL,h:285,w:90,hp:210,pose:'mk1',stunPose:'mk6',dir:-1,base:.2,mul:.2,lite:0,stunT:3.4,
      onLight(dt){if(this.open&&!this.down){this.lite+=dt;if(this.lite>.6){this.lite=0;A.wind=0;this.stun();murmur('「……見ないで。こんな顔」',2.4)}}},
      intro:async()=>{await say('街灯の下に、女がひとり傘をさして立っている。','「ねえ。……寄っていかない？」','「今夜も、だあれも来ないの」');A.tipLock=true;tip.textContent='手招きには逆らって歩く。ふり向いた顔を照らす';spawn(async()=>{await wait(6);tip.textContent='';A.tipLock=false})},
      async ai(b){const p=A.p,r=b.rage(),face=()=>{b.dir=Math.sign(p.x-b.x)||1};b.open=false;b.mul=.2;b.alpha=1;A.wind=0;face();b.pose='mk1';
        if(r&&!b.said){b.said=true;murmur('「みんな、朝になる前に、帰っちゃうのよ」',3)}
        await b.wait(r?.5:.9);const q=b.n=(b.n||0)+1;
        if(q%3===1){   // 手招き：引き寄せて、抱きしめる
          b.pose='mk2';murmur(['「こっちへおいで」','「寒いでしょう」','「すこしだけでいいの」'][(q/3|0)%3],1.8);Snd.lullaby(true);
          await b.go(r?1.9:2.2,()=>{A.fear=.35;A.wind=Math.sign(b.x-p.x)*(r?330:270)});A.wind=0;A.fear=0;face();b.pose='mk4';const x0=b.x,d=b.dir;let got=false;
          await b.go(.45,k=>{b.x=clamp(x0+d*190*k,A.lock[0]+80,A.lock[1]-80);if(!got&&Math.abs(p.x-b.x)<85&&p.y>FL-150){got=true;Act.hurt(b)}})}
        else if(q%3===2){   // 傘：回して、雨つぶを飛ばす。正面からは効かない
          b.pose='mk3';b.mul=.1;await b.wait(.5);for(let i=0;i<(r?4:3);i++){face();Snd.swing(.3);for(let j=0;j<3;j++)aShot({x:b.x+b.dir*60,y:FL-130,vx:b.dir*(250+j*130),vy:-330+j*70,g:620,k:'drop',r:13});await b.wait(r?.55:.75)}}
        else{   // 灯が消えて、うしろに立っている
          Snd.click();await b.go(.5,k=>{b.alpha=1-k});const s=p.x>(A.lock[0]+A.lock[1])/2?-1:1;b.x=clamp(p.x+s*230,A.lock[0]+90,A.lock[1]-90);face();b.pose='mk4';Snd.heart();await b.go(.55,k=>{b.alpha=k});
          slamAt(b.x+b.dir*130,230,{tell:.5});await b.wait(.75)}
        face();b.dir*=-1;b.pose='mk5';b.open=true;b.mul=1;b.lite=0;await b.wait(r?1.5:2)},
      outro:async b=>{A.wind=0;await say('「……お客さんじゃないのね」','「うちで、あの子が待ってるの。……朝には帰るって言ったのに」');A.kasa=b.x;Snd.quiet(.4);await wait(1);await say('傘だけが残った。','遠くで、また泣き声がする。……同じ声だ。')}}));
    L.e('rain',7550);L.e('hand',7700);L.e('mask',7850,360);L.item('hp',8020,FL);L.deco('pe',480,215);L.deco('pe',2300,215);L.deco('pe',4350,215);L.deco('pe',12750,215);L.deco('pb',1500,110);
    // 延長：駅へつづく商店街。首のない配達員と、水たまりの顔
    L.at(8350,()=>murmur('……雨の中で、誰かが玄関のチャイムを押している。',2.8));for(const x of [8450,9150,9800,10750,11450,12150])L.cover(x);
    L.tip(8500,800,'差し出された箱を照らすと、開く前に閉じる');L.e('dlv',8800);L.e('pud',9050);L.h(9400,120);L.e('dlv',9700);L.stain(9700,80);L.deco('bl3',9950,140);
    L.e('pud',10100);L.e('pud',10380);L.b(10450,90,90);L.phone(10600,FL,'はいたつのひとね、ずっと、ハンコをもらえないの。……だれも、ドアをあけないから');
    L.e('rain',11000);L.e('dlv',11300);L.p(11600,470,180);L.item('hp',11690,470);L.h(11620,170);L.e('pud',11950);L.e('dlv',12400,FL,{dir:1});L.e('hand',12500);
    for(const x of [9000,10250,11200,12300])L.deco('pe',x,215);L.deco('pb',10900,110);
    L.phone(12850,FL,'ないてるの、お母さんじゃないよ。さっきの、かさのひとだよ');L.cover(13330);L.cover(13930);
    L.arena(13080,14560,A=>({name:'泣き崩れる女',x:14400,tick(){const p=A.p;if(p.x>this.x-100){p.x=this.x-100;if(p.vx>0)p.vx=0}},
      y:FL,h:370,w:230,hp:380,pose:'b1',stunPose:'b5',dir:-1,base:.2,mul:.2,lite:0,stunT:3.8,
      onLight(dt){if(this.open&&!this.down){this.lite+=dt;if(this.lite>.65){this.lite=0;this.stun()}}},
      intro:async()=>{await say('「どうして……どうして……」','傘の女だ。……泣いて、泣いて、こんなに大きくなったのか。');A.tipLock=true;tip.textContent='女が顔を上げたときに照らす';spawn(async()=>{await wait(6);tip.textContent='';A.tipLock=false})},
      async ai(b){const p=A.p,r=b.rage();b.open=false;b.mul=.2;b.pose='b1';await b.wait(r?.5:.9);const q=b.n=(b.n||0)+1;
        if(q%3===0){b.pose='b2';Snd.wail(1.7);A.fear=.5;tip.textContent='物かげへ！';A.tipLock=true;await b.go(1.7,()=>{});tip.textContent='';A.tipLock=false;b.pose='b3';b.open=true;b.mul=1;G.shake=12;Snd.scream({vol:.45,len:1.6,pitch:330});
          const d=b.dir;A.bw=b.x;const x0=b.x;await b.go(1.1,k=>{const o=A.bw;A.bw=x0+d*1500*k;if((o-p.x)*(A.bw-p.x)<=0&&!A.cover.some(c=>Math.abs(c.x-p.x)<62))Act.hurt(b,{sure:true})});A.bw=null;A.fear=0;await b.wait(r?1.3:1.9);b.lite=0}
        else if(Math.abs(p.x-b.x)<430){b.pose='b1';slamAt(b.x+b.dir*230,300,{tell:.7});await b.wait(.55);b.pose='b4';await b.wait(.15);aShock(b.x+b.dir*260,b.dir,470);b.open=true;b.mul=.8;await b.wait(r?.9:1.3)}
        else{b.pose='b2';for(let i=0;i<(r?9:6);i++){const x=p.x+aRnd(-210,210);aShot({x,y:-30,vx:0,vy:120,g:430,k:'drop',r:15,land:()=>{if(r)aShock(x,Math.random()<.5?1:-1,260)}});await b.wait(r?.24:.34)}b.pose='b3';b.open=true;b.mul=.9;await b.wait(1.4)}},
      outro:()=>say('泣き声がやんだ。','「あの夜、ここで倒れたの。……みんな、酔っぱらいだと思って、よけて通った」','「あの子に、まだ言ってないの。……『もう、いいよ』って」','あの通りは、俺の帰り道だ。……傘の女を、俺も毎晩よけて通っていた。','……わかった。俺が言いに行く。')}))}},

5:{name:'瓦の海',under:'#120a0a',loops:[['wind',.2]],
  intro:['気がつくと、屋根の上にいた。','見おぼえがある。……あの男が叫んでいた屋根だ。','どこまでも瓦が続いている。'],
  diary:['『屋根の上で、知らない人が「助けて」と叫んだ。みんな、見上げているだけだった』','『返事をしたのは、あの声だけ。その人は、うれしそうに笑った』','……四年前にも、同じことがあったのか。'],
  tick(A,dt){if(A.boss)return;const ph=A.t%8;const on=ph>5&&A.p.x>1500;A.wind=on?(Math.floor(A.t/8)%2?110:-150):0;if(ph>4&&ph<4.1)Snd.gust()},
  front(A,x){if(A.wind||A.t%8>4&&A.p.x>1500&&!A.boss){const d=A.boss?aSgn(A.wind):(Math.floor(A.t/8)%2?1:-1);x.strokeStyle='rgba(230,200,190,.28)';x.lineWidth=2;x.beginPath();for(let i=0;i<24;i++){const a=A.cam+((i*211+A.t*900*d)%1500+1500)%1500-100,b=(i*83)%600;x.moveTo(a,b);x.lineTo(a+d*90,b+6)}x.stroke()}},
  build(L){const A=L.A;A.len=12700;A.amb=.56;A.tint=[1.1,.88,.84];A.fall=900;A.bgk=.22;A.lights=[7600,8700,9700,10600,600,2200,3800,5400,11200,12200].map(x=>({x,y:90,r:520,i:.45,c:[1.25,.6,.5]}));
    L.g(0,1100);L.tip(650,500,'くずれる足場は、すぐ跳び移る');L.p(1180,560,170,{crumble:true});L.p(1420,500,170,{crumble:true});L.g(1660,2300,560);L.tip(1660,600,'風が鳴ったら、押されるのにそなえる');L.e('mask',1950,330);L.e('hand',2100,560);
    L.p(2380,500,170,{crumble:true});L.p(2620,420,170,{crumble:true});L.p(2870,400,180);L.item('bat',2960,400);L.g(3120,3900,520);L.e('walker',3500,520);L.e('hand',3650,520);L.h(3320,120,520);L.b(3760,80,80,520);
    L.p(3990,470,170,{mv:[70,0,4]});L.g(4290,4800,FL);L.phone(4400,FL,'屋根のうえ、さむい？　かぜ、ひかないでね');L.e('rain',4680);
    L.p(4880,520,150,{crumble:true});L.p(5100,430,150,{crumble:true});L.p(5060,250,150);L.item('diary',5130,250);L.p(5330,430,160,{mv:[0,70,3.4]});L.p(5560,500,150,{crumble:true});
    L.g(5780,6500,560);L.e('walker',6050,560,{fast:1.5});L.e('walker',6250,560);L.e('mask',6150,300);L.p(6560,500,160,{crumble:true});L.p(6790,470,160,{mv:[60,0,3]});
    // 延長：瓦の下から、目が見ている
    L.g(7060,7700,560);L.tip(7100,700,'開いた目を照らすと、閉じて殴れる');L.e('eye',7450,560);L.p(7780,500,160,{crumble:true});L.p(8010,430,170);
    L.g(8260,9000,520);L.e('mask',8560,330);L.e('eye',8860,520,{n:3});L.p(9080,470,160,{mv:[60,0,3]});
    L.g(9350,9900);L.phone(9460,FL,'やねの目は、みんな、見てるだけなの。……ずっと、見てるだけ');L.e('eye',9780);L.item('bat',9620,FL);
    L.p(9980,500,150,{crumble:true});L.p(10200,420,150,{crumble:true});L.p(10200,240,140);L.item('hp',10260,240);L.g(10420,11060,560);L.e('walker',10720,560);L.e('eye',10950,560);L.e('mask',10500,300);
    L.deco('pd',7300,200,560);L.deco('pe',8700,260,520);L.deco('pd',9600,200);L.deco('pe',10600,260,560);
    L.g(11060,12700);L.phone(11160,FL,'みんな、下から見てるだけなの。……カメラで、しゃしん、とってるひともいたよ');L.item('hp',5870,560);
    L.deco('pd',300,200);L.deco('pe',850,260);L.deco('pd',1800,200,560);L.deco('pe',3250,260,520);L.deco('pd',4560,200);L.deco('pe',6400,260,560);
    L.arena(11300,12700,A=>({name:'鬼瓦',x:12250,y:FL,h:340,w:230,hp:400,pose:'b1',stunPose:'b5',dir:1,front:true,base:.25,mul:.25,lite:0,crack:0,
      onReflect(){if(this.open)this.stun();else if(++this.crack>=2){this.crack=0;this.stun()}},
      onLight(dt){if(this.open&&!this.down){this.lite+=dt;if(this.lite>.8){this.lite=0;this.stun()}}},
      intro:async()=>{await say('屋根の端の鬼瓦が、こちらを向いた。','「救急車、呼んだ？」「さあ」「誰かが呼ぶだろう」','何十人もの声だ。……下で見上げていた、野次馬の。','……俺の声も混じっている。');A.tipLock=true;tip.textContent='体は硬い。投げてくる瓦を打ち返すか、開いた口を照らす';spawn(async()=>{await wait(7);tip.textContent='';A.tipLock=false})},
      async ai(b){const p=A.p,r=b.rage(),d=()=>aSgn(p.x-b.x);b.open=false;b.mul=.25;b.pose='b1';A.wind=0;await b.wait(r?.5:.8);const q=b.n=(b.n||0)+1;
        if(q%3===1){for(let i=0;i<(r?5:3);i++){b.pose='b3';await b.wait(.42);const a=Math.abs(p.x-b.x);aShot({x:b.x+d()*110,y:b.y-290,vx:d()*clamp(a*1.0,240,800),vy:-170,g:540,k:'tile',r:20,refl:true});Snd.swing(.8);b.pose='b1';await b.wait(.3)}}
        else if(q%3===2){b.pose='b3';const n=r?3:2;for(let i=0;i<n;i++){const x=clamp(p.x,11420,12580);slamAt(x,190,{tell:.65});await b.wait(.4);const x0=b.x,y0=b.y;await b.go(.25,k=>{b.x=lerp(x0,clamp(x,11450,12550),k);b.y=FL-Math.sin(k*3.14)*190});b.y=FL;b.pose='b4';aShock(b.x-90,-1,r?520:430);aShock(b.x+90,1,r?520:430);await b.wait(.6)}}
        else{b.pose='b1';Snd.gust();await b.wait(.5);b.pose='b2';b.open=true;b.lite=0;b.mul=.7;Snd.scream({vol:.35,len:2.2,pitch:150});A.wind=d()*215;
          for(let i=0;i<(r?7:5);i++){aShot({x:b.x+d()*70,y:b.y-200,vx:d()*aRnd(330,470),vy:aRnd(-40,170),k:'orb',r:20,life:3,c:[1.4,.6,.3]});await b.wait(.42)}A.wind=0;await b.wait(.6)}},
      outro:()=>say('鬼瓦が砕けて、屋根の向こうへ落ちていった。','中はからっぽだった。','あの男にいちばん先に返事をしたのは、人じゃなく、あの声だったんだ。','……だから、笑っていたのか。')}))}},

6:{name:'廃劇場',under:'#100807',loops:[['room',.05],['drone',.05]],
  intro:['駅前にあった古い劇場だ。……とっくに取り壊されたはずなのに。','客席には、誰もいない。なのに、拍手が聞こえる。'],
  diary:['『駅前の劇場で、昔、女優が屋上から落ちたそうだ。悲鳴をあげて落ちてくる人を、みんな芝居だと思った』','『下にいた人たちは、拍手をしたという』'],
  start(A){A.spotl=A.spotl||[]},
  tick(A,dt){for(const s of A.spotl){if(s.boss)continue;s.x=s.x0+Math.sin(A.t*s.v+s.x0)*s.a;const in_=Math.abs(A.p.x-s.x)<75&&A.p.y>300;s.h=in_?(s.h||0)+dt:Math.max(0,(s.h||0)-dt*2);if(s.h>.45&&(s.cd=(s.cd||0)-dt)<=0){s.cd=1.1;Snd.click();aShot({x:A.p.x,y:-30,vx:0,vy:60,g:900,k:'lamp',r:22})}else if(s.cd>0)s.cd-=dt}},
  back(A,x){for(const s of A.spotl){const g=x.createLinearGradient(0,0,0,FL);g.addColorStop(0,'rgba(255,240,190,.05)');g.addColorStop(1,`rgba(255,240,190,${.28+.2*Math.min(1,(s.h||0)*2)})`);x.fillStyle=g;x.beginPath();x.moveTo(s.x0-14,-10);x.lineTo(s.x0+14,-10);x.lineTo(s.x+85,FL);x.lineTo(s.x-85,FL);x.fill()}},
  build(L){const A=L.A;A.len=12800;A.amb=.5;A.tint=[1.1,.92,.8];A.spotl=[{x0:7500,a:300,v:1},{x0:9100,a:320,v:1.1},{x0:10250,a:280,v:.9},{x0:1500,a:260,v:.8},{x0:2900,a:300,v:1},{x0:4500,a:280,v:.9},{x0:5900,a:320,v:1.15}];A.lights=[7100,8100,9100,10100,400,1500,2900,4500,5900,11400,12300].map((x,i)=>({x,y:260,r:460,i:.55,c:[1.15,.9,.65]}));
    L.g(0,2050);L.g(2230,3800);L.g(3990,5200);L.g(5390,12800);
    L.tip(350,600,'人形は、照らしている間は動けない');L.e('doll',850);L.tip(1150,700,'照明に長く入ると、上から灯具が落ちてくる');L.b(1250,120,80);L.e('doll',1750);L.p(2000,470,200,{mv:[0,50,3.4]});
    L.e('doll',2600);L.e('mask',2850,330);L.p(2950,460,190);L.p(3190,340,190);L.item('diary',3280,340);L.h(3050,200);L.e('walker',3450);
    L.phone(3650,FL,'はくしゅ、しないであげて。そのひと、ほんとに、いたかったんだよ');L.p(3790,480,180);
    L.e('doll',4250);L.e('doll',4700,FL,{dir:1});L.b(4950,120,80);L.p(5190,470,180,{mv:[40,0,3]});L.item('hp',5480,FL);L.e('rain',5750);L.e('doll',6100);L.e('mask',6250,340);
    for(const x of [250,1100,2350,3350,4100,5050,6500])L.deco('pe',x,560);L.deco('pd',700,210);L.deco('pd',3900-300,210);L.deco('pd',6380,210);
    // 延長：舞台の袖。見えない黒子が、道具を運んでいる
    L.at(6800,()=>murmur('……誰かがすぐそばを通った。足音だけがする。',2.8));L.tip(6900,800,'黒子は、照らしたときだけ見える。見られると、ひれ伏す');
    L.e('kur',7150);L.e('kur',7650);L.b(7900,120,80);L.e('doll',8150);L.h(8350,150);L.e('kur',8600);L.p(8650,460,190,{mv:[0,50,3]});L.item('hp',8740,460);
    L.phone(8950,FL,'くろいひとたちはね、いないことに、されてるの。……でも、ちゃんと、いるよ');L.e('kur',9350);L.e('doll',9550,FL,{dir:1});L.e('mask',9700,330);L.h(9850,160);
    L.e('kur',10150);L.e('kur',10380,FL,{dir:1});L.b(10500,120,80);for(const x of [7400,8800,10000])L.deco('pe',x,560);L.deco('pd',9200,210);
    L.phone(10980,FL,'お父さん、うえ。……うえから、くるよ');
    L.arena(11200,12700,A=>{const X=[11430,11950,12470];const bs={name:'女優',x:11950,y:-500,h:310,w:110,hp:420,pose:'b1',stunPose:'b6',dir:-1,ghost:true,vis:.94,lite:0,
      onLight(dt){if(this.trick&&!this.down){this.lite+=dt;if(this.lite>.35){this.lite=0;this.trick=false;this.stun()}}},
      // 天井から落ちてきて、折れた足で起き上がる
      async fall(b,x,s){b.x=x-140;b.pose='b4';b.rot=1.5;b.nosh=true;await s(.26,k=>b.y=lerp(-160,FL,k*k));b.y=FL;b.x=x;b.rot=0;b.nosh=false;b.pose='bc1';Snd.slam();Snd.crunch();G.shake=16;for(let i=0;i<14;i++)aFx('ink',x+aRnd(-50,50),FL-20,{vx:aRnd(-260,260),vy:aRnd(-420,-80),life:.9,r:aRnd(3,7)});A.stains.push({x,y:FL,r:95,t:A.t,q:.4})},
      // 痙攣：関節がばらばらの向きへ跳ねる
      async fit(b,sec,w){let t=0,k=0;while(t<sec){const d=.05+Math.random()*.13;b.pose='bc'+(1+(k=(k+1+(Math.random()*3|0))%4));b.rot=aRnd(-.07,.07);if(Math.random()<.6)Snd.crunch();G.shake=Math.max(G.shake,2.5);if(Math.random()<.3)aFx('ink',b.x+aRnd(-70,70),FL-aRnd(15,70),{vx:aRnd(-120,120),vy:aRnd(-200,-40),life:.6,r:aRnd(2,5)});await w(d);t+=d;if(Math.random()<.22){const q=.16+Math.random()*.2;await w(q);t+=q}}b.rot=0},
      async rise(b,w){await b.fit(b,.7,w);b.pose='b3';Snd.crunch();await w(.25);b.pose='b1';Snd.crunch();await w(.2)},
      tick(){if(this.down){if((this.ft=(this.ft||0)-G.dt)<0){this.ft=aRnd(.06,.22);this.pose='bc'+(1+(Math.random()*4|0));if(Math.random()<.35)Snd.crunch()}}},
      // 屋上から、悲鳴をあげて落ちてくる → 痙攣 → そのまま戦いへ
      intro:async b=>{b.nosh=true;b.pose='b4';murmur('……上だ。',1.4);Snd.scream({vol:.22,len:2.2,pitch:620,far:1});await wait(1);
        A.cut={img:'cut6',t:G.t};Snd.scream({vol:.6,len:1.9,pitch:700});G.fear=1;await wait(1.15);A.cut=null;Snd.shard();G.shake=10;for(let i=0;i<16;i++)aFx('dust',b.x+aRnd(-90,90),aRnd(0,60),{vx:aRnd(-120,120),vy:aRnd(200,600),life:.8});
        await b.fall(b,b.x,tween);b.pose='bc1';await wait(.7);await b.fit(b,2.4,wait);b.pose='b3';Snd.crunch();await wait(.4);b.pose='b1';Snd.crunch();await wait(.3);
        murmur('「……ようこそ。お席は、あなたの分しかないの」',3.2);A.tipLock=true;tip.textContent='分身にまぎれたら、影の落ちている本物を照らす';spawn(async()=>{await wait(7);tip.textContent='';A.tipLock=false})},
      async ai(b){const p=A.p,r=b.rage();b.trick=false;b.nosh=false;face(b);b.pose='b1';b.rot=0;b.y=FL;b.solid=Math.max(b.solid,0);await b.wait(r?.4:.7);const q=b.n=(b.n||0)+1;
        if(q%4===0){ // 分身
          await b.go(.4,k=>b.alpha=1-k);const s=[...X].sort(()=>Math.random()-.5);b.x=s[0];b.lite=0;b.trick=true;const cl=s.slice(1).map(x=>{const c=Act.mk('walker',x,FL,{type:'clone',K:{},h:310,w:110,hp:999,ghost:false,nod:true,awake:true,nosh:true,arm:true,pose:'b2',onLight(dt){this.lt=(this.lt||0)+dt;if(this.lt>.3&&!this.dead){Act.kill(this);slamAt(this.x,190,{tell:.5})}}});A.en.push(c);return c});
          try{b.pose='b2';await b.go(.4,k=>b.alpha=k);await b.wait(r?2.1:2.8);b.trick=false;for(const c of cl)if(!c.dead){aShot({x:c.x,y:FL-200,vx:0,vy:0,k:'orb',r:22,home:300,life:3});}await b.wait(.3)}finally{cl.forEach(c=>{if(!c.dead){c.dead=true;c.t=0}});b.alpha=1;b.trick=false}}
        else if(q%4===1){for(let n=0;n<(r?2:1);n++){face(b);b.pose='b3';await b.wait(.55);b.pose='b4';Snd.scream({vol:.28,len:.8,pitch:470});const x0=b.x,x1=clamp(b.x+b.dir*620,11280,12620);await b.go(.5,k=>{const q=Math.min(1,Math.ceil(k*7)/7);b.x+=(lerp(x0,x1,q)-b.x)*.45;b.rot=Math.sin(k*44)*.07;Act.strike(b,{x:b.x+(b.dir>0?0:-170),y:FL-215,w:170,h:150})});b.rot=0;b.pose='b1';await b.wait(.35)}b.solid=1.6;await b.wait(r?.7:1.1)}
        else if(q%4===2){for(let i=0;i<(r?4:3);i++){b.pose='b2';face(b);await b.wait(.35);b.pose='b5';for(const a of [-.16,.1,.36])aShot({x:b.x+b.dir*70,y:b.y-200,vx:b.dir*480*Math.cos(a),vy:480*Math.sin(a),k:'plate',r:15,refl:true});Snd.swing(.5);await b.wait(.4)}b.solid=1.2;await b.wait(.6)}
        else if(b.n%8===3){   // 照明の輪の中へ、自分が落ちてくる
          b.pose='b2';await b.go(.35,k=>b.alpha=1-k);const sp={x0:p.x,x:p.x,boss:true,h:0};A.spotl=[sp];b.y=-400;b.nosh=true;
          try{await b.go(r?1.2:1.5,k=>{sp.x+=(p.x-sp.x)*.08;sp.x0=sp.x;sp.h=k*.5});const x=clamp(sp.x,11280,12620);slamAt(x,170,{tell:.5,snd:null,draw(){}});await b.wait(.26);b.alpha=1;await b.fall(b,x,b.go);b.solid=2.4;await b.wait(r?1:1.5);await b.rise(b,b.wait)}finally{A.spotl=[];b.y=FL;b.alpha=1;b.rot=0;b.nosh=false}}
        else{b.pose='b2';const sp={x0:p.x,x:p.x,boss:true,h:0};A.spotl=[sp];try{await b.go(r?1.5:1.9,k=>{sp.x+=(p.x-sp.x)*.07;sp.x0=sp.x;sp.h=k*.5});for(let i=0;i<3;i++){aShot({x:sp.x+(i-1)*95,y:-30-i*30,vx:0,vy:100,g:900,k:'lamp',r:22})}await b.wait(.8)}finally{A.spotl=[]}
          if(r&&A.en.filter(e=>e.type==='doll'&&!e.dead).length<1)A.en.push(Act.mk('doll',p.x<11950?12600:11300,FL,{nod:true,awake:true}));await b.wait(.4)}},
      outro:()=>say('「……いたかったのに」','「みんな、わらって手をたたいたの」','子どものころ、この劇場の話を聞いたことがある。……俺も、作り話だと思って笑った。','……痛かったな。　もう演じなくていい。','拍手がやんだ。幕が、ひとりでに下りた。')};return bs})}},

7:{name:'給水塔',under:'#06080d',loops:[['wind',.16],['drone',.08]],
  intro:['外に出ると、団地の給水塔の下だった。','塔の上に拡声器が見える。声は、あそこから団地じゅうに流れている。','……下から、何か来る。登れ。'],
  diary:['『わかった。あの声は、返事をした人をひとりだけ連れていく』','『あの子のかわりに、私が返事をすればいい。あの子が大きくなるまで、もてばいい』'],
  start(A){A.dark=A.p.y+640},
  tick(A,dt){const p=A.p;if(A.boss||A.lock){A.dark+=Math.max(0,1200-A.dark)*dt;A.fear=0;return}
    if(A.left){A.dark=p.y+640;A.fear=0;return}
    if(p.on&&p.y<=A.roof+20&&!A.arena){A.startBoss();return}
    A.dark-=(G.god?30:Save.d.easy?30:38)*dt;A.dark=Math.min(A.dark,p.y+640);A.fear=clamp(.55-(A.dark-p.y)/700,0,.6);if(p.y>A.dark-10){if(G.god){p.y=A.dark-200;p.vy=-900;G.godFalls=(G.godFalls||0)+1;return}
      Act.hurt({x:p.x},{sure:true});A.dark=p.y+420;const s=A.solids.filter(s=>s.one&&!s.off&&!s.mv&&!s.crumble&&s.y<p.y-20).sort((a,b)=>b.y-a.y)[0];if(s&&p.hp>0){p.x=s.x+s.w/2;p.y=s.y;p.vy=0}}},
  build(L){const A=L.A;A.len=1280;A.vert=true;A.top=-5020;A.fall=1e9;A.amb=.52;A.tint=[.82,.94,1.16];A.p.x=200;A.bgk=.1;
    L.g(0,1280);
    const X=[480,700,500,310,500,730,540,350],kind=i=>i%7===4?'mv':i%5===3?'cr':'';let y=FL,i=0;A.way=[];
    while(y>-6450){y-=118;const x=X[i%8]+((i*37)%5-2)*14,k=kind(i),mid=i===13||i===27||i===41||i===53;
      if(mid){L.p(260,y,760);L.phone(i===13?360:880,y,i===13?'外のスピーカーから、お父さんの声がするよ。……いま、しゃべってるの、お父さん？':i===27?'でんせんに、だれか、ぶらさがってる。……ずっと、まえから':i===41?'うえのほう、まっくら。……でも、お父さんの足音、きこえるよ':'もうすこし。もうすこしで、おうちだよ');if(i===27||i===41||i===53)L.item('hp',500,y)}
      else L.p(x,y,k==='cr'?170:210,k==='mv'?{mv:[90,0,3.4]}:k==='cr'?{crumble:true}:{});
      if(i>5&&i%8===7)L.e('mask',x>600?280:1000,y-30);if(i%9===7)L.item('bat',x+100,y);if(i>8&&i%10===2&&!mid)L.e('hand',x+110,y);if(i>14&&i%12===4&&!mid)L.e('wire',i%2?950:330,y-120,{floor:y,amp:120});if(i>20&&i%14===6&&!mid&&!k)L.e('eye',x+aRnd(-40,40),y,{n:1});i++}
    L.p(40,-1560,150);L.item('diary',110,-1560);L.p(180,-1440,120);
    A.roof=y-120;L.p(220,y-105,900);A.solids[A.solids.length-1].roof=true;A.floorY=A.roof+15;
    for(let q=-200;q>-6800;q-=700)A.lights.push({x:640,y:q,r:560,i:.42,c:[.7,.9,1.2]});A.lights.push({x:640,y:A.roof-300,r:620,i:.6,c:[1.1,.7,.7]});
    const top=A.roof+15;A.top=top-FL;
    A.startBoss=()=>{const r={a:0,b:1280,boss:A=>({name:'百の口',x:640,y:top+5,h:420,w:210,hp:430,pose:'b1',stunPose:'b4',dir:1,front:true,base:.3,mul:.3,lite:0,
      onLight(dt){if(this.open&&!this.down){this.lite+=dt;if(this.lite>.9){this.lite=0;this.stun()}}},
      intro:async()=>{A.solids=A.solids.filter(s=>s.y<=top);A.solids=[{k:'g',x:0,y:top,w:1280,h:1600}];A.solids.push({k:'p',x:60,y:top-135,w:200,h:22,one:true},{k:'p',x:1020,y:top-135,w:200,h:22,one:true});A.p.y=Math.min(A.p.y,top);A.en=A.en.filter(e=>e.boss);await say('『こちらは　だんち　かんり　じむしょ　です』','『まいごの　おしらせを　いたします』','『四〇三号室の　おかあさんが　……　まだ　みつかって　いません』','四年前の放送だ。拡声器のひとつひとつに、口がある。');A.tipLock=true;tip.textContent='音の輪は、かわして突き抜ける。口が開いたら照らす';spawn(async()=>{await wait(7);tip.textContent='';A.tipLock=false})},
      async ai(b){const p=A.p,r=b.rage();b.open=false;b.mul=.3;b.pose='b1';await b.wait(r?.5:.85);const q=b.n=(b.n||0)+1;
        if(q%4===1){b.pose='b2';b.open=true;b.lite=0;b.mul=1;for(let i=0;i<(r?4:3);i++){Snd.horn();aRing(b.x,b.y-190,r?360:300);await b.wait(r?.8:1.05)}await b.wait(.5)}
        else if(q%4===2){for(let i=0;i<(r?6:4);i++){const x=p.x;aZone({x:x-60,y:top-330,w:120,h:330,tell:.62,life:.22});await b.wait(r?.36:.5)}b.pose='b2';b.open=true;b.mul=1;await b.wait(1)}
        else if(q%4===3){const lo=Math.random()<.5;for(let i=0;i<(r?3:2);i++){const low=(i%2===0)===lo;aZone({x:0,y:low?top-85:top-330,w:1280,h:low?85:170,tell:1.05,life:.35,snd:Snd.horn});b.pose='b1';await b.wait(1.05);b.pose='b2';await b.wait(.55)}b.open=true;b.mul=1;await b.wait(.8)}
        else{b.pose='b3';b.open=true;b.lite=0;b.mul=1;Snd.scream({vol:.4,len:2,pitch:380});for(let i=0;i<(r?14:9);i++){const a=i*2.4;aShot({x:b.x,y:b.y-230,vx:Math.cos(a)*260,vy:Math.sin(a)*200+60,k:'orb',r:18,life:5});await b.wait(.16)}
          if(A.en.filter(e=>e.type==='mask'&&!e.dead).length<1)A.en.push(Act.mk('mask',p.x<640?1100:180,top-230,{nod:true,awake:true}));await b.wait(1.3)}},
      outro:()=>say('放送が途切れた。','四年前、毎晩流れていた。いつのまにか、誰も聞かなくなった。','……いちばん先に聞かなくなったのは、俺だった。','最後に一度だけ、知っている声がした。','『……あなた。あの子を、おねがい』')})};A.arena=r}},
  },

8:{name:'さかさの四〇三号室',under:'#0a0710',loops:[['drone',.1],['hum',.03]],
  intro:['四〇三号室。……うちだ。','何もかもが、さかさまだ。……ここが、あの声の出どころか。','助けを呼んでも、誰にも応えてもらえなかった人たちの声だ。……妻の声も、その中にある。'],
  diary:['『これを読むころ、私はもう、声のほうにいます』','『あの子のかわりに、私が返事をします。追ってこないで。あの子を、ひとりにしないで』','……俺たちを捨てたんじゃなかったのか。'],
  start(A){},
  tick(A,dt){if(A.boss)return;const f=A.flips.some(q=>A.p.x>q[0]&&A.p.x<q[1])?1:0;A.flip+=clamp(f-A.flip,-1.6*dt,1.6*dt)},
  build(L){const A=L.A;A.len=12550;A.amb=.5;A.tint=[1.02,.9,1.1];A.flips=[[1450,2650],[4500,5650],[7900,8600],[9500,10300]];A.lights=[300,1300,2400,3500,4700,5800,11100,11900,6900,7900,8900,9900].map((x,i)=>({x,y:200,r:460,i:.55,c:i%2?[1.15,1,.65]:[.85,.8,1.25],fl:i%3===0}));
    L.g(0,1300);L.e('walker',700,FL,{fast:1.5});L.e('hand',950);L.p(1340,500,170,{crumble:true});L.g(1560,2750);L.tip(1400,500,'上も下も、あてにならない');L.b(1780,100,70);L.e('doll',2000);L.e('mask',2250,340);L.h(2400,130);L.e('hand',2650);
    L.p(2810,500,170,{crumble:true});L.p(3040,420,170,{mv:[0,60,3.2]});L.g(3270,4350);L.phone(3400,FL,'お父さん、ドアのまえにいるの？');L.e('rain',3750);L.e('walker',4000);L.e('walker',4150,FL,{dir:1,fast:1.4});
    L.p(4400,490,170,{crumble:true});L.p(4640,420,170);L.g(4880,5900);L.p(4650,250,150);L.item('diary',4720,250);L.p(4850,330,150);L.e('mask',5150,330);L.e('doll',5350);L.e('doll',5600);L.b(5480,100,70);
    L.p(5960,480,170,{mv:[40,0,3]});L.g(6220,12550);L.e('rain',6420);L.e('hand',6600);L.item('hp',6700,FL);for(const x of [250,1150,1700,2500,3600,4200,5000,5750,6300])L.deco('pe',x,330);
    // 延長：天井が床になった廊下
    L.e('ceil',7150,400);L.e('kur',7550);L.b(7800,100,70);L.e('ceil',8150,400);L.e('hand',8350);L.e('kur',8650);
    L.phone(8900,FL,'お母さんの声が、ちかくなってきた。……でも、ほかのこえも、いっぱい');L.p(9050,500,170,{crumble:true});L.h(9050,200);L.p(9300,430,170,{crumble:true});
    L.e('kur',9650);L.e('ceil',9950,400);L.e('walker',10150,FL,{fast:1.5});L.e('kur',10450,FL,{dir:1});L.item('hp',10650,FL);for(const x of [7400,8500,9800,10700])L.deco('pe',x,330);
    L.phone(11020,FL,'お母さんが、ドアをあけてって、いってる');
    L.arena(11250,12550,A=>({name:'呼び声',x:12050,y:FL+30,h:430,w:230,hp:660,minHp:300,pose:'b1',stunPose:'b5',dir:-1,face:1,ghost:true,lite:0,ph:1,
      onLight(dt){if(this.open&&!this.down){this.lite+=dt;if(this.lite>.9){this.lite=0;this.stun()}}},
      intro:async b=>{await say('「おかえりなさい」','妻の声だ。……その奥に、何十人もの声が重なっている。','「おいで。お母さんだよ」','……お前は誰だ。')},
      tick(){const b=this;if(b.ph===1&&b.hp<b.mhp*.66&&!b.down){b.ph=2;b.stun()}else if(b.ph===2&&b.hp<b.mhp*.33&&!b.down){b.ph=3;b.stun()}
        if(b.ph===3&&b.hp<=40&&!b.last){b.hp=40;b.last=true;b.mul=0;b.brk=true;b.arm=true}},
      async ai(b){const p=A.p,X0=11250,X1=12550;b.minHp=[0,b.mhp*.66-1,b.mhp*.33-1,30][b.ph];   // 段階を飛ばさない
        
        if(b.last)return lastLight(A,b);
        if(b.ph>=2&&!b.p2){b.p2=true;Snd.scream({vol:.5,len:2,pitch:260});murmur('「だれも、返事をしてくれなかった。……あの子だけが、してくれた」',3);await b.go(1.1,k=>A.flip=k)}
        if(b.ph>=3&&!b.p3){b.p3=true;murmur('「さみしいでしょう。ここにいれば、みんな一緒」',3);await b.go(1.1,k=>{A.flip=1-k;A.amb=lerp(.5,.2,k);A.lights.forEach(l=>l.i*=.97)})}
        b.open=false;face(b);b.pose='b1';await b.wait([0,.75,.6,.45][b.ph]);const q=b.n=(b.n||0)+1,k=q%(b.ph===1?3:5);
        if(k===0){face(b);b.pose='b3';aZone({x:b.dir>0?b.x:b.x-520,y:FL-150,w:520,h:150,tell:.7,life:.3});await b.wait(.85);b.solid=1.5;b.open=true;b.lite=0;await b.wait(1)}
        else if(k===1){b.pose='b2';for(let i=0;i<b.ph+2;i++){slamAt(p.x,120,{y:FL-200,h:200,tell:.6,draw:(x,z,a)=>{x.globalAlpha=a;for(let j=0;j<3;j++)R.sprite('ha4',z.x+20+j*40,FL+10,150,{rot:-1.4});x.globalAlpha=1}});await b.wait(.5-.05*b.ph)}b.solid=1.2;await b.wait(.7)}
        else if(k===2){face(b);b.pose='b1';await b.wait(.35);b.pose='b4';b.open=true;b.lite=0;Snd.scream({vol:.35,len:1,pitch:300});const x0=b.x,x1=clamp(p.x-b.dir*40,X0+150,X1-150);await b.go(.55,t=>{b.x=lerp(x0,x1,t*t);Act.strike(b,{x:b.x+(b.dir>0?0:-200),y:FL-250,w:200,h:190})});b.solid=1.8;await b.wait(1.2);b.open=false;b.pose='b1';await bmove(b,b.x<11900?12250:11550,.8)}
        else if(k===3){b.pose='b2';for(let i=0;i<4;i++){const d=aSgn(p.x-b.x);aShot({x:b.x+d*130,y:b.y-300,vx:d*clamp(Math.abs(p.x-b.x),260,760),vy:-130,g:540,k:i%2?'tile':'plate',r:19,refl:true});Snd.swing(.6);await b.wait(.36)}await b.wait(.4)}
        else{b.pose='b4';b.open=true;b.lite=0;for(let i=0;i<b.ph;i++){Snd.horn();aRing(b.x,b.y-230,320);await b.wait(.95)}b.solid=1;await b.wait(.4)}},
      outro:()=>say('「……みつけて、くれた」','重なっていた声が、ひとつずつ静かになっていく。','最後に残った声が言った。','「……いってらっしゃい」','妻がいつも、玄関で言っていた言葉だ。','本当に妻だったのかは、わからない。')}))}}
};
// 最終ボスの締め：暗闇で鳴る電話を3つ取り、娘の声をたよりに照らしきる
async function lastLight(A,b){
  A.zones=[];A.shots=[];A.rings=[];b.open=false;b.onLight=()=>{};b.pose='b2';b.mul=0;b.ghost=false;Snd.music(null);Snd.lullaby(true);A.flip=0;G.lock=true;
  await tween(1.4,k=>{A.amb=lerp(A.amb,.09,k);b.alpha=1-k});b.x=11900;
  await say('「もう、つかれたでしょう。……おやすみなさい」');G.lock=false;
  const L=['お父さん、こっち','きこえる？　わたし、ここだよ','まってるから。……かえってきて'],X=[11400,12400,11900];A.lights=[];
  for(let i=0;i<3;i++){const f={x:X[i],y:FL,say:[L[i]]};A.phones.push(f);A.tipLock=true;tip.textContent='鳴っている電話を取れ';let t=A.t;
    await b.until(()=>{if(A.t>t+1.15){t=A.t;slamAt(A.p.x,120,{y:FL-200,h:200,tell:.7,draw:(x,z,a)=>{x.globalAlpha=a;for(let j=0;j<3;j++)R.sprite('ha4',z.x+20+j*40,FL+10,150,{rot:-1.4});x.globalAlpha=1}})}return f.used});await b.wait(.5)}
  await say('……聞こえてるよ。','今度は、目をそらさない。');tip.textContent='照らしつづけろ';b.x=A.p.x<11900?A.p.x+330:A.p.x-330;b.dir=aSgn(A.p.x-b.x);b.pose='b4';Snd.scream({vol:.5,len:2,pitch:240});await b.go(.6,k=>b.alpha=k);
  let hold=0,hb=0;b.onLight=dt=>{hold+=dt};bar.hidden=false;
  await b.until(()=>{A.p.bat=Act.maxBat();const was=b.was??0;if(hold===was)hold=Math.max(0,hold-G.dt*.4);b.was=hold;G.bar=hold/3;bar.firstElementChild.style.width=clamp(G.bar,0,1)*100+'%';b.pose=hold>1.4?'b5':'b4';A.amb=.09+.2*hold;G.shake=2+hold*2;
    const d=A.p.x-b.x;if(Math.abs(d)>150)b.x+=aSgn(d)*(hold>1?18:42)*G.dt;else Act.hurt(b);if((hb-=G.dt)<0){hb=.5;Snd.heart()}return hold>=3});
  bar.hidden=true;tip.textContent='';A.tipLock=false;b.hp=0;Act.kill(b);await b.wait(1)}

async function finale(){
  const all=[2,3,4,5,6,7,8,10,11].every(n=>Save.d.diary.includes(n)),A=G.act;tip.textContent='';
  G.act=null;G.s=null;G.tint=[1,1,1];const ep=epoch;await R.load('end');if(ep!==epoch)throw CANCEL;await wait(.6);sub.textContent='';
  await caption('四〇三号室',1.8);Snd.knock();await wait(1.6);
  await say('「……お父さん？」','「ただいま」って、言って。');
  Snd.door();G.pic=all?'end_home':'end_window';G.fade=0;Snd.loop(all?'room':'wind',.05);await fade(1,2.4);
  if(all){Snd.lullaby(false);await say('ただいま。','……おかえり、お父さん。','朝だった。窓の外では、もう誰も叫んでいない。','妻の日記を、最後まで娘に読んで聞かせた。','茶碗は二つ。','三つ目は洗って、棚のいちばん前に置いた。','いつ帰ってきても、いいように。')}
  else{await say('「ただいま」','……おかえり、お父さん。','娘はうれしそうに茶碗を並べた。');Snd.lullaby(true);await say('ひとつ。ふたつ。……みっつ。','「お父さん。……うしろのひとも、すわって」')}
  await fade(0,2.6);G.pic=null;Save.put();
  await caption(all?'終　「二人の朝」':'終　「三つ目の茶碗」',2.6);if(!all)await caption(`妻の日記　${Save.d.diary.length}／9枚`,2.2);
  Snd.quiet(1);title(all?'全十夜、越えました。遊んでくれて、ありがとう。':'日記を九枚そろえると、別の朝が来ます。');G.run=false;G.done=true}
