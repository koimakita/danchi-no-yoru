// ==== 左へ行くと出会う小ネタ ====
// クリアの役には立たない。怖いか、可笑しいか、それだけ。世界の x<0 側に置く
const found=n=>{const a=Save.d.left||(Save.d.left=[]);if(!a.includes(n)){a.push(n);Save.put()}};
const still=(L,p,dt)=>L.still=Math.abs(p.vx)<25&&p.on?(L.still||0)+dt:0;   // 立ち止まっている秒数
const once=(L,k,fn)=>{if(!L[k]){L[k]=true;fn()}};
const LEFT={
2:{w:1500,   // テレビ：いまの自分が映る。後ろに、もう一人いる
  init(A){return {x:-980,on:0,g:0}},
  tick(A,L,dt){const p=A.p,d=p.x-L.x,ad=Math.abs(d);if(L.off){L.on=Math.max(0,L.on-dt*5);return}
    L.on=clamp(L.on+(ad<620?dt:-dt),0,1);if(L.on>.1)Snd.loop('static',.05*L.on*clamp(1.4-ad/600,0,1),.2);
    if(ad<330){L.near=(L.near||0)+dt;once(L,'a',()=>murmur('……映っているのは、俺か？',2.6))}
    if(L.near>3.2)L.g=Math.min(1,L.g+dt*.22);
    if(L.g>.45)once(L,'b',()=>{murmur('……後ろに、誰か。',2.4);L.dir=p.dir});
    if(L.g>.45&&p.dir!==L.dir||L.g>=1){L.off=true;found(2);Snd.loop('static',0,.05);Snd.click();Snd.heart();G.fear=.5;spawn(async()=>{await wait(1.5);murmur('振り返っても、誰もいない。',2.6)})}},
  back(A,L,x){const h=300,im=R.img.lf_tv,w=im.width*h/im.height,X=L.x-w/2,Y=FL-h+4;x.drawImage(im,X,Y,w,h);L.rect=[X+w*TVR[0],Y+h*TVR[1],w*TVR[2],h*TVR[3]];if(L.cv)x.drawImage(L.cv,...L.rect)},
  // 画面を描き終えてから、その画面自体を作っておき、次のフレームでテレビの奥（人物より後ろ）に映す
  late(A,L,x,cx,cy){if(!L.rect)return;const [a,b,w,h]=L.rect,X=a-cx,Y=b-cy,c=L.cv||(L.cv=Object.assign(document.createElement('canvas'),{width:320,height:180})),q=c.getContext('2d');
    if(X>VW||X+w<0)return;q.globalAlpha=1;q.fillStyle='#050605';q.fillRect(0,0,320,180);
    if(L.on>0){const p=A.p,sx=clamp(p.x-cx-300,0,VW-600);q.drawImage(x.canvas,sx,290,600,337,0,0,320,180);
      if(L.g>0){const gx=(p.x-cx-sx-p.dir*95)*320/600;q.save();q.globalAlpha=L.g*.95;q.translate(gx,176);const i=R.img.wa1,s=132/i.height;q.scale(p.dir,1);q.filter='none';q.drawImage(i,-i.width*s/2,-132,i.width*s,132);q.restore()}
      q.fillStyle='rgba(120,150,120,.22)';q.fillRect(0,0,320,180);const n=1-L.on*.78;for(let i=0;i<420;i++){q.fillStyle=Math.random()<.5?`rgba(230,235,225,${n*.8})`:`rgba(0,0,0,${n*.8})`;q.fillRect(Math.random()*320,Math.random()*180,5,2)}
      q.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<180;i+=3)q.fillRect(0,i,320,1)}},
  light:(A,L)=>L.on>0?[{x:L.x,y:FL-190,r:330,i:.75*L.on*(.85+.15*Math.random()),c:[.8,1.05,.95]}]:[]},

3:{w:1700,   // アヒル：近づくと、いっせいにこちらを向く
  init(A){return {d:Array.from({length:9},(_,i)=>({x:-520-i*88-(i*37%30),o:i*1.7,dn:0})),big:0}},
  tick(A,L,dt){const p=A.p;let near=0;for(const q of L.d){q.f=L.look;if(!q.gone&&Math.abs(q.x-p.x)<75&&!(q.q>0)&&Math.abs(p.vx)>60){q.q=1.2;Snd.quack();q.hop=.35}q.q=(q.q||0)-dt;q.hop=Math.max(0,(q.hop||0)-dt);if(!q.gone)near+=Math.abs(q.x-p.x)<420}
    if(p.x<-560){L.t=(L.t||0)+dt;once(L,'a',()=>murmur('……なんで、こんなところにアヒルが。',2.6))}
    if(L.t>3.4&&!L.look){L.look=1;Snd.quiet(.1);Snd.quack();Snd.heart();spawn(async()=>{await wait(1.8);murmur('……いま、いっせいにこっちを見たよな。',2.8)})}
    if(L.t>5.6){const v=L.d.filter(q=>!q.gone).sort((a,b)=>Math.abs(b.x-p.x)-Math.abs(a.x-p.x))[0];if(!L.v&&v){L.v=v;Snd.splash()}if(L.v){L.v.dn+=dt;if(L.v.dn>1.1){L.v.gone=true;L.v=null;L.t=5.3;if(L.d.filter(q=>!q.gone).length<=1&&!L.end){L.end=true;found(3);const z=L.d.find(q=>!q.gone);if(z){z.f3=true;L.t=-1e9;Snd.quack(.5);murmur('「があ」',2)}}}}}},
  front(A,L,x){const Y=Math.min(A.water.y+10,FL+2);for(const q of L.d){if(q.gone)continue;const y=Y+Math.sin(A.t*2+q.o)*3-Math.sin(q.hop/.35*3.14)*26+q.dn*100,h=q.f3?92:54;
      if(q.dn>0){R.sprite('ha4',q.x+6,Y+95-Math.sin(Math.min(1,q.dn/1.1)*3.14)*75,150,{rot:-1.5})}
      R.sprite(q.f3?'lf_d3':q.f?'lf_d2':'lf_d1',q.x,y,h,{dir:q.f?1:A.p.x>q.x?1:-1,rot:q.f?0:Math.sin(A.t*1.7+q.o)*.06})}},
  light:(A,L)=>[{x:-850,y:480,r:420,i:.5,c:[1.1,1,.7]}]},

4:{w:1400,   // 自動販売機：殴ると、しゃべる
  init(A){return {x:-860,n:0}},
  tick(A,L,dt){const p=A.p,ad=Math.abs(p.x-L.x);L.sh=Math.max(0,(L.sh||0)-dt);L.ct=(L.ct||0)-dt;if(ad<260)once(L,'a',()=>{Snd.horn2();murmur('『いらっしゃいませ。……おひとり、ですか』',2.8)});
    if(p.st==='atk'&&p.t<.12&&ad<170&&p.dir===aSgn(L.x-p.x)&&L.ct<=0&&!L.off){L.ct=.45;L.sh=.25;L.n++;Snd.clang();A.can=null;
      const S=['『……いたいです』','『つめたーい　と　あたたかーい　を　えらんでください』','『おつりは　でません。　おかえりも　でません』','『四　四　四　……　もういっぽん！』'];
      if(L.n<=4){murmur(S[L.n-1],2.6);L.can=[{x:L.x-40+L.n*22,y:FL-70,vy:-240,t:0},...(L.can||[])];if(L.n===4){Snd.pick();for(let i=0;i<9;i++)L.can.push({x:L.x+Act.rnd(-70,70),y:FL-70,vy:Act.rnd(-520,-180),vx:Act.rnd(-170,170),t:0})}}
      else{L.off=true;L.dk=0;Snd.click();found(4);G.fear=.7;spawn(async()=>{await wait(1.4);L.face=true;Snd.scream({vol:.16,len:1.6,word:.9,pitch:190});await wait(.9);murmur('『……うりきれ　です』',3)})}}
    for(const c of L.can||[]){if(c.y<FL-9||c.vy<0){c.vy+=1500*dt;c.y+=c.vy*dt;c.x+=(c.vx||30)*dt;c.r=(c.r||0)+dt*9;if(c.y>=FL-9){c.y=FL-9;if(c.vy>160){c.vy*=-.35;Snd.shard()}else c.vy=0}}}},
  back(A,L,x){R.sprite(L.off&&L.face?'lf_v2':'lf_v1',L.x+(L.sh>0?Act.rnd(-5,5):0),FL+4,320);if(L.off&&!L.face){x.fillStyle='rgba(0,0,0,.86)';x.fillRect(L.x-95,FL-320,190,322)}
    for(const c of L.can||[]){x.save();x.translate(c.x,c.y);x.rotate(c.r||1.57);x.fillStyle='#a8483a';x.fillRect(-8,-14,16,28);x.fillStyle='#d9d4c0';x.fillRect(-8,-14,16,4);x.fillRect(-8,10,16,4);x.restore()}},
  light:(A,L)=>[{x:L.x,y:FL-190,r:L.off?190:400,i:L.off?(L.face?.45:0):1,c:L.off?[.7,.8,1]:[1,1.1,1.15]}]},

5:{w:1700,   // 猫の集会：ひとり、顔がちがう
  init(A){return {c:[[-470,1],[-620,3],[-770,2],[-930,5],[-1080,4],[-1300,6]].map(([x,k])=>({x,k}))}},
  tick(A,L,dt){const p=A.p;for(const c of L.c){const ad=Math.abs(p.x-c.x);if(c.k<6&&ad<150&&!(c.m>0)){c.m=4;Snd.meow(.8+c.k*.13)}c.m=(c.m||0)-dt;
      if(c.k<6&&p.st==='atk'&&ad<140&&!c.run){c.run=1;Snd.meow(1.5)}if(c.run){c.x-=520*dt;c.y=Math.abs(Math.sin(A.t*14))*-24}}
    if(p.x<-420)once(L,'a',()=>murmur('猫の集会だ。',2));
    const z=L.c[5];if(Math.abs(p.x-z.x)<190&&!L.b){L.b=true;found(5);spawn(async()=>{await wait(.7);murmur('「……なんだ。人間か」',2.4);await wait(3);murmur('「娘さんなら、先週からずっと、窓の外を見てるよ」',3.2);await wait(3.8);murmur('「ほら、行った行った。こっちは会議中だ」',3)})}},
  back(A,L,x){for(const c of L.c)R.sprite('lf_c'+c.k,c.x,FL+5+(c.y||0),c.k===6?128:c.k===3?66:96,{dir:c.run?-1:c.k===6?1:A.p.x>c.x?1:-1,sq:1+Math.sin(A.t*2+c.k)*.012})},
  light:(A,L)=>[{x:-780,y:420,r:560,i:.6,c:[1.1,.95,.8]},{x:-1300,y:500,r:240,i:.5,c:[1,.95,.85]}]},

6:{w:1800,   // 客席：芸（殴る）を見せると、拍手が起きる
  init(A){return {s:Array.from({length:9},(_,i)=>({x:-420-i*140})),n:0,clap:0}},
  tick(A,L,dt){const p=A.p;L.clap-=dt;if(p.x<-400)once(L,'a',()=>murmur('客席だ。……全員、こっちを見ている。',2.6));
    if(p.x<-360&&p.st==='atk'&&p.combo===2&&p.t<dt*1.5&&!L.end){L.n++;L.clap=1.6+L.n*.5;Snd.applause(L.clap);murmur(['「……ほう」','「いいぞ！」','「ブラボー！」'][Math.min(2,L.n-1)],1.8);
      if(L.n>=3){L.end=true;found(6);spawn(async()=>{await wait(3.2);Snd.click();L.dark=true;await wait(1.5);Snd.click();L.dark=false;L.empty=true;await wait(1.1);murmur('誰もいない。……最初から、誰も。',3)})}}
    else if(p.x<-360&&still(L,p,dt)>5&&!L.end)once(L,'b',()=>murmur('「……つまらんな」「なにか、やらないのか」',3))},
  back(A,L,x){if(L.dark)return;for(const s of L.s){const d=A.p.x-s.x,k=L.empty?5:L.clap>0?(Math.floor(A.t*9+s.x)%2?4:2):Math.abs(d)<60?2:d<0?1:3;R.sprite('lf_a'+k,s.x,FL+4,205)}},
  light:(A,L)=>L.dark?[]:[{x:-700,y:430,r:520,i:.65,c:[1.15,.95,.7]},{x:-1300,y:430,r:520,i:.6,c:[1.15,.95,.7]}]},

7:{w:1300,   // エレベーター：楽ができると思ったら
  init(A){return {x:-820,st:0,t:0}},
  tick(A,L,dt){const p=A.p,ad=Math.abs(p.x-L.x);L.t+=dt;if(ad<330)once(L,'a',()=>murmur('エレベーター……？　これで、上まで行けるんじゃ。',2.8));
    if(L.st===0&&ad<90&&still(L,p,dt)>.7){L.st=1;L.t=0;Snd.pick()}
    if(L.st===1&&L.t>1.6){L.st=2;L.t=0;Snd.door();Snd.pick()}
    if(L.st===2&&L.t>1.5){once(L,'b',()=>murmur('……。',1.4));if(L.t>3.2){L.st=3;L.t=0;Snd.buzzer();murmur('『ブーーッ。　定員オーバーです』',2.4)}}
    if(L.st===3&&L.t>2.6){L.st=4;L.t=0;found(7);murmur('「……すみません」「すみません」「次ので」',2.6)}
    if(L.st===4&&L.t>2.4){L.st=5;L.t=0;Snd.door();spawn(async()=>{await wait(1.2);murmur('……階段で行こう。',2.2)})}
    if(L.st===5&&ad>700){L.st=6}if(L.st===6&&ad<90&&still(L,p,dt)>.7){L.st=7;L.t=0;Snd.door()}if(L.st===7&&L.t>.6)once(L,'c',()=>murmur('空だ。……乗らないほうがいい気がする。',3))},
  back(A,L,x){const k=L.st>=2&&L.st<=4?3:L.st===7?2:1;R.sprite('lf_e'+k,L.x+(L.st===3?Act.rnd(-1.5,1.5):0),FL+4,330)},
  light:(A,L)=>[{x:L.x,y:FL-180,r:380,i:L.st===3?(Math.floor(L.t*6)%2?1:.4):.85,c:L.st===3?[1.4,.5,.4]:[1.15,1,.7]}]},

8:{w:1500,   // 鏡：映った自分が、ついてこなくなる
  init(A){return {x:-900,h:[],st:0,t:0}},
  tick(A,L,dt){const p=A.p,ad=Math.abs(p.x-L.x);L.t+=dt;
    L.h.push({x:p.x,y:p.y,dir:p.dir,st:p.st,pt:p.t,on:p.on,vx:p.vx,vy:p.vy,ph:p.ph,air:p.air,combo:p.combo});const lag=L.st?30:1;while(L.h.length>lag)L.h.shift();
    if(ad<150)L.in=(L.in||0)+dt;
    if(L.st===0&&L.in>2.5){L.st=1;L.t=0;murmur('……いま、少し遅れなかったか。',2.6)}
    if(L.st===1&&L.in>7&&ad<130&&still(L,p,dt)>1){L.st=2;L.t=0;L.mx=p.x;Snd.loop('drone',.2,1);G.fear=.3;L.dir=p.dir}
    if(L.st===2&&L.t>1.6){L.st=3;L.t=0;L.dir=L.dir||1;murmur('……おい。どこへ行く。',2.6)}
    if(L.st===3){L.mx-=150*dt;if(L.mx<L.x-260){L.st=4;L.t=0;found(8);Snd.loop('drone',.1,1);spawn(async()=>{await wait(1.6);murmur('鏡の中には、もう誰もいない。',3)})}}},
  back(A,L,x){const h=440,im=R.img.lf_mirror,w=im.width*h/im.height,X=L.x-w/2,Y=FL-h+6;x.drawImage(im,X,Y,w,h);if(L.st===4)return;
    const q=L.h[0];if(!q)return;x.save();x.beginPath();x.rect(X+w*MIR[0],Y+h*MIR[1],w*MIR[2],h*MIR[3]);x.clip();let n,dir=-q.dir,mx=L.x+(q.x-L.x)*.92,y=q.y-26;
    const mv=Math.abs(q.vx)>30;n=q.st==='atk'?(q.pt<.1?'da1':'da2'):q.st==='light'?'da6':q.st==='dodge'?'dm5':!q.on?(q.vy<80?'dm3':'dm4'):mv?'dr'+(Math.floor(q.ph)%6+1):'dm1';dir=q.dir;
    if(L.st===2){mx=L.x+(L.mx-L.x)*.92;n=L.t>.8?'dm2':'dm1';dir=L.t>.8?-L.dir:L.dir}if(L.st===3){mx=L.mx;n='dr'+(Math.floor(A.t*5)%6+1);dir=-1;y=FL-26}
    R.sprite(n,mx,y,190,{dir,alpha:.62});x.restore()},
  light:(A,L)=>[{x:L.x,y:FL-220,r:400,i:.7,c:[.85,.9,1.2]}]},
11:{w:1500,   // 落ちている新聞：立ち止まって読むと、日付がきょうになり、記事が自分のことになる
  init(A){return {x:-900,rd:0,ph:0}},
  tick(A,L,dt){const p=A.p,ad=Math.abs(p.x-L.x),st=still(L,p,dt);
    if(L.fly){const f=L.fly;f.t+=dt;f.vy+=(Math.sin(f.t*5)*260-60)*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.r+=dt*4;return}
    if(ad<300)once(L,'a',()=>murmur('足もとに、新聞が落ちている。',2.4));
    if(!(ad<130&&st>.5)){if(L.rd>0){L.rd=0;L.ph=0;newsOff()}return}
    if(L.rd===0){newsOn(0);murmur('……古い新聞だ。',2.4)}
    L.rd+=dt;
    if(L.rd>3.2&&L.ph===0){L.ph=1;newsOn(1);Snd.click();G.shake=3;murmur('……日付が、きょうになっている。',2.6)}
    if(L.rd>6.4&&L.ph===1){L.ph=2;murmur('……灰茶色の背広に、赤いネクタイ。',2.8)}
    if(L.rd>9.6){newsOff();found(11);L.fly={x:L.x,y:FL-6,vx:-330,vy:-300,r:0,t:0};Snd.loop('wind',.32,.3);Snd.op.paper();G.fear=.5;
      spawn(async()=>{await wait(1.6);Snd.loop('wind',0,1.6);murmur('……俺は、ここにいる。',2.4);await wait(2.8);murmur('……ここに、いるよな。',2.6)})}},
  back(A,L,x){const f=L.fly,X=f?f.x:L.x,Y=f?f.y:FL+3;if(f&&f.t>4)return;x.save();x.translate(X,Y);x.rotate(f?Math.sin(f.r)*.8:-.06);x.scale(1,f?Math.max(.25,Math.abs(Math.cos(f.r*.7))):.32);
    x.fillStyle='#bdb59c';x.fillRect(-70,-48,140,96);x.fillStyle='#a69f87';x.fillRect(-2,-48,3,96);x.fillStyle='rgba(60,55,45,.55)';
    for(let i=0;i<9;i++)x.fillRect(52-i*14,-40,6,i===1?60:76);x.fillRect(-66,-40,30,30);x.restore()},
  light:(A,L)=>[{x:L.x+40,y:FL-300,r:380,i:.62*(Math.random()<.04?.3:1),c:[1.05,.95,.75]}]},
10:{w:1500,   // 診察室のカーテン：影が診察をしている。照らすと止まって、こちらを向く
  init(A){return {x:-900,st:0,t:0,turn:0,near:0,lamp:1,cl:0,ph:0}},
  tick(A,L,dt){const p=A.p,ad=Math.abs(p.x-L.x),lit=p.st==='light'&&p.dir===aSgn(L.x-p.x)&&ad<600;L.t+=dt;
    if(L.st!==1&&L.st!==3)L.ph+=dt;
    if(ad<520)once(L,'a',()=>murmur('「……はい、息を吸って。……吐いて」',2.8));
    if(L.st===0&&lit){L.st=1;L.t=0;Snd.click()}
    else if(L.st===1){if(L.t>.5)L.turn=Math.min(1,L.turn+dt*1.6);if(L.turn>=1)once(L,'b',()=>{Snd.heart();murmur('……こっちを、見ている。',2.4)});
      if(!lit&&L.t>.8){L.st=2;L.t=0;spawn(async()=>{await wait(.7);murmur('「……お疲れですね」',2.6)})}}
    else if(L.st===2){L.turn=Math.max(0,L.turn-dt*1.4);if(lit&&L.t>1.4){L.st=3;L.t=0;L.turn=1;L.cl=1;Snd.slap();G.shake=5;G.fear=.6;found(10);murmur('……近い。',2)}}
    else if(L.st===3&&!lit&&L.t>.6){L.st=4;L.t=0;Snd.click();L.lamp=0;spawn(async()=>{await wait(1.2);murmur('……診察は、終わったらしい。',2.6)})}},
  back(A,L,x){const X=L.x,top=FL-380,W=390,H=350,l=X-W/2,b=L.lamp?1:.3;
    x.fillStyle='#2b2a26';x.fillRect(l-16,top-9,W+32,6);
    x.save();x.beginPath();x.moveTo(l,top);x.lineTo(l+W,top);for(let k=0;k<=24;k++)x.lineTo(l+W-k*W/24,top+H+Math.sin(k*1.9)*5);x.closePath();x.clip();
    const g=x.createRadialGradient(X,top+H*.5,20,X,top+H*.5,W*.72);g.addColorStop(0,`rgb(${214*b|0},${210*b|0},${178*b|0})`);g.addColorStop(1,`rgb(${118*b|0},${120*b|0},${96*b|0})`);x.fillStyle=g;x.fillRect(l,top,W,H+10);
    for(let k=0;k<W;k+=3){const v=Math.sin(k*.11)+Math.sin(k*.047)*.6;x.fillStyle=v>0?`rgba(255,250,225,${v*.05})`:`rgba(20,25,15,${-v*.1})`;x.fillRect(l+k,top,3,H+10)}
    x.fillStyle='rgba(90,70,40,.12)';x.beginPath();x.ellipse(l+W*.72,top+H*.82,40,22,0,0,7);x.ellipse(l+W*.2,top+H*.3,18,30,0,0,7);x.fill();
    if(L.lamp){const s=1+L.cl*.3,ph=L.ph,tn=L.turn,br=Math.sin(ph*1.6)*2.5,ar=L.st===1||L.st===3?0:Math.sin(ph*1.6)*9;
      const sc=L.sc||(L.sc=Object.assign(document.createElement('canvas'),{width:440,height:420})),q=sc.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,440,420);q.translate(220,404);
      q.fillStyle=q.strokeStyle='#10130e';q.lineCap=q.lineJoin='round';
      const ln=(w,...a)=>{q.lineWidth=w;q.beginPath();q.moveTo(a[0],a[1]);for(let k=2;k<a.length;k+=2)q.lineTo(a[k],a[k+1]);q.stroke()};
      const head=(hx,hy,r,face,tilt)=>{q.save();q.translate(hx,hy);q.rotate(tilt*tn);q.beginPath();q.ellipse(0,0,r*(.9+tn*.12),r*1.12,0,0,7);q.fill();
        if(tn<.9){q.beginPath();q.moveTo(face*r*.7,-r*.2);q.lineTo(face*r*(1.2-tn*.4),r*.12);q.lineTo(face*r*.7,r*.4);q.fill()}
        if(tn>.6){q.globalCompositeOperation='destination-out';q.globalAlpha=Math.min(1,(tn-.6)*2);q.fillRect(-r*.42,-r*.05,r*.22,r*.1);q.fillRect(r*.2,-r*.05,r*.22,r*.1);q.globalAlpha=1;q.globalCompositeOperation='source-over'}q.restore()};
      // 患者：丸椅子に、背を丸めて座っている
      ln(7,-112,-2,-108,-70);ln(7,-52,-2,-56,-70);ln(12,-118,-72,-46,-72);
      ln(26,-84,-84,-34,-86,-38,-6);ln(22,-90,-82,-40,-82,-46,-6);
      ln(50,-86,-92,-74+br*.3,-182-br);ln(15,-70,-176-br,-52,-128,-38,-98);
      ln(16,-72,-190-br,-64,-204-br);head(-60,-222-br,21,1,-.5);
      // 医者：白衣で、患者のほうへ身をかがめている
      ln(22,80,-128,72,-4);ln(22,92,-128,98,-4);
      q.beginPath();q.moveTo(52,-150);q.lineTo(40,-58);q.lineTo(122,-58);q.lineTo(104,-150);q.fill();
      ln(56,80,-140,70,-246);ln(17,66,-250,60,-266);head(56,-288,23,-1,.75);
      ln(15,58,-236,22,-198+ar*.4,-40,-168+ar);ln(14,96,-236,104,-170,100,-120);
      q.lineWidth=2.5;q.beginPath();q.moveTo(54,-262);q.quadraticCurveTo(30,-200,-36,-166+ar);q.stroke();
      x.globalAlpha=L.cl?.86:.72;x.filter=`blur(${L.cl?1.6:3.5}px)`;x.drawImage(sc,X-220*s,FL-26-404*s,440*s,420*s);x.filter='none';x.globalAlpha=1}
    x.restore()},
  light:(A,L)=>L.lamp?[{x:L.x,y:FL-200,r:420,i:.85,c:[1,1.05,.9]}]:[]}
};
let TVR=[.12,.07,.65,.46],MIR=[.1,.045,.78,.79];   // テレビの画面・鏡の面が、絵の中のどこか（割合）

// 新聞の紙面（縦書き）を #paper に描いて出す。ph 0：古い記事、1：きょうの日付の記事
const NEWS=[{d:'昭和四十六年三月二日　火曜日',h:'駅前に高架完成',s:'踏切なくなる',b:'一日、駅前の高架が完成し、開通式が行われた。長く渋滞の続いた踏切がなくなり、近所の人たちは「これで安心して渡れる」と喜んでいる。'},
  {d:'昭和五十年十月十四日　火曜日',h:'高架下で男性倒れる',s:'身元わからず',b:'十三日夜、駅前の高架の下で、三十代くらいの男性が倒れているのが見つかった。灰茶色の背広に赤いネクタイをしめ、茶色の革のかばんを抱えていた。呼びかけに答えず、警察で身元を調べている。'}];
function newsOn(ph){const c=$('paper'),W=c.width=760,H=c.height=540,d=c.getContext('2d'),N=NEWS[ph];c.classList.remove('peep');
  d.fillStyle='#d6ccb0';d.fillRect(0,0,W,H);for(let i=0;i<900;i++){d.fillStyle=`rgba(${Math.random()<.5?'90,70,40':'255,250,235'},${Math.random()*.08})`;d.fillRect(Math.random()*W,Math.random()*H,2+Math.random()*7,1+Math.random()*3)}
  const g=d.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,W*.62);g.addColorStop(0,'#0000');g.addColorStop(1,'rgba(90,60,25,.45)');d.fillStyle=g;d.fillRect(0,0,W,H);
  const vt=(t,x,y,z,col,lim=1e4)=>{d.font=`${z}px "Hiragino Mincho ProN","Yu Mincho",serif`;d.fillStyle=col;d.textAlign='center';d.textBaseline='top';let cx=x,cy=y;for(const ch of t){if(cy>lim){cy=y;cx-=z*1.5}const pu='、。'.includes(ch);d.fillText(ch,cx+(pu?z*.6:0),cy-(pu?z*.55:0));cy+=z*1.08}return cx};
  d.fillStyle='#2a241a';d.fillRect(712,20,2,500);vt(N.d,736,30,15,'#3b3426');
  vt(N.h,668,40,50,'#14110c');vt(N.s,600,70,32,'#1d1912');
  d.fillRect(560,20,1,500);const ex=vt(N.b,536,40,19,'#2b2519',500);
  d.fillRect(ex-26,20,1,500);d.fillStyle="rgba(50,44,32,.2)";for(let x=ex-50;x>24;x-=22)for(let y=40;y<500;y+=15)if((x*13+y*3)%23>1)d.fillRect(x-6,y,12,12);
  c.classList.add('on');$('veil').classList.add('on')}
const newsOff=()=>{$('paper').classList.remove('on');$('veil').classList.remove('on')};
