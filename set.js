// ==== 各面の見せ場 ====
// 面の途中（at）で暗転して、別の場所（X0 から幅 w）に入る。抜けたら at に戻る。ボスや地形の座標はいじらない。
// 一度抜けたら、やり直しても出ない（G.sets）。絵がないときは、仮の形で描く。
const SP_={
  img:n=>R.img[n],
  spr(n,x,y,h,o={}){if(R.img[n])R.sprite(n,x,y,h,o);else{const c=R.x;c.save();c.globalAlpha=(o.alpha??1)*.8;c.fillStyle=o.fill||'#2a2622';c.fillRect(x-h*.18,y-h,h*.36,h);c.restore()}},
  near:(A,x,r)=>Math.abs(A.p.x-x)<r,
  hurt:(x,o)=>Act.hurt({x},o)};

const SET={
// 2面：ふすまの廊下。通り過ぎたふすまが順に開き、腕が伸びてくる。止まらずに走り抜ける
2:{at:6520,w:3400,name:'ふすまの廊下',
  init(A,X,L,S){L.g(X,X+3400);S.doors=[];for(let x=X+420;x<X+3150;x+=250)S.doors.push({x,o:0});
    L.h(X+1150,100);L.b(X+1700,90,80);L.h(X+2350,110);L.b(X+2750,90,120);
    for(let x=X+300;x<X+3400;x+=700)A.lights.push({x,y:170,r:380,i:.45,fl:true});S.front=X-300},
  start(A,S){murmur('……廊下が、こんなに長かったか？',2.4);spawn(async()=>{await wait(1.2);Snd.slam();G.shake=6;tip.textContent='止まるな。走れ';A.tipLock=true;S.go=true;await wait(3);tip.textContent='';A.tipLock=false})},
  tick(A,S,dt,X){const p=A.p;if(!S.go)return;
    S.front=Math.max(S.front+clamp(200+(A.t-(S.t0??=A.t))*20,200,290)*dt,p.x-420);
    for(const d of S.doors){if(d.x<S.front&&!d.o){d.o=.01;Snd.slam()}if(d.o)d.o=Math.min(1,d.o+dt*2.5)}
    if(p.x<S.front+30&&p.inv<=0){SP_.hurt(S.front-60,{push:520});S.front=p.x-260}
    if(p.x>X+3260)S.done=true},
  back(A,S,x,X){for(const d of S.doors){SP_.spr(d.o>.3?'sp2b':'sp2a',d.x,FL+2,330,{fill:d.o>.3?'#060505':'#7a6a4a'})}},
  front(A,S,x,X){for(const d of S.doors)if(d.o){const k=Math.min(1,d.o*1.4),w=R.img.sp2c?R.img.sp2c.width*90/R.img.sp2c.height:300,reach=w*(.35+.65*k)*(1+.08*Math.sin(A.t*7+d.x));
      x.save();x.beginPath();x.rect(d.x-30,0,reach+30,FL);x.clip();SP_.spr('sp2c',d.x-30-w*(1-reach/w)+w/2,FL-150,90,{fill:'#d8d0c0'});x.restore()}
    // 迫ってくる闇
    const g=x.createLinearGradient(S.front-500,0,S.front+40,0);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(S.front-2000,-100,2040,1000)}},

// 3面：停電と水位。明かりが消え、水がせり上がる。高い足場をつたって、右上の出口へ
3:{at:3750,w:2700,name:'停電',
  init(A,X,L,S){L.g(X,X+700);L.g(X+2400,X+2700,FL-400);
    const P=[[700,520,200],[960,450,180],[1230,380,180],[1520,330,200],[1800,290,180],[2080,250,220],[2300,200,160]];for(const [x,y,w] of P)L.p(X+x,y,w);
    L.b(X+2390,10,400,FL);S.eyes=[];for(let i=0;i<7;i++)S.eyes.push({x:X+500+i*300,ph:i*1.7});S.wy=FL+30},
  start(A,S){S.amb=A.amb;A.amb=.3;Snd.buzzer();murmur('……明かりが、消えた。',2.2);S.w0=A.water;A.water={y:FL+30,el:false};spawn(async()=>{await wait(1.5);A.tipLock=true;tip.textContent='水が来る。高いところへ';await wait(3);tip.textContent='';A.tipLock=false})},
  tick(A,S,dt,X){const p=A.p;A.water.y=Math.max(S.top??=340,A.water.y-dt*(A.water.y>FL-60?16:24));
    if(p.y>A.water.y+150&&p.inv<=0)SP_.hurt(p.x,{push:120});
    if(p.x>X+2420&&p.y<FL-360)S.done=true},
  end(A,S){A.amb=S.amb;A.water=S.w0},
  back(A,S,x,X){SP_.spr('sp3a',X+2440,FL-398,420);for(const e of S.eyes){const y=A.water.y+40+Math.sin(A.t+e.ph)*8,a=.5+.5*Math.sin(A.t*.7+e.ph);if(a>.3)SP_.spr('sp3b',e.x+Math.sin(A.t*.4+e.ph)*60,y,40,{alpha:a,fill:'#cfd8c0'})}},
  light(A,S,X){return S.eyes.slice(0,3).map(e=>({x:e.x,y:A.water.y+20,r:120,i:.35,c:[.7,1,.8]}))}},

// 4面：傘の行列。鈴が鳴ったら止まる。動いていると、振り向かれる
4:{at:5720,w:3300,name:'傘の行列',
  init(A,X,L,S){L.g(X,X+3300);S.m=[];for(let i=0;i<14;i++)S.m.push({x:X+380+i*200+(i%3)*30,k:i%3,ph:i*.6});S.st='walk';S.t=0;S.n=0;
    for(let x=X+300;x<X+3300;x+=800)A.lights.push({x,y:150,r:380,i:.4})},
  start(A,S){murmur('葬式の列だ。……誰の葬式か、誰も知らないみたいだ。',2.6);spawn(async()=>{await wait(1.5);A.tipLock=true;tip.textContent='鈴が鳴ったら、止まる。動けば、気づかれる';await wait(4);tip.textContent='';A.tipLock=false})},
  tick(A,S,dt,X){const p=A.p;S.t+=dt;
    if(S.st==='walk'){for(const m of S.m)m.x+=55*dt;if(S.t>(S.n?3+((S.n*7)%3):4)){S.st='bell';S.t=0;Snd.note(83,.12,1.4)}}
    else if(S.st==='bell'){for(const m of S.m)m.x+=55*dt*(1-S.t/.9);if(S.t>.9){S.st='stop';S.t=0;S.seen=null}}
    else if(S.st==='stop'){const mv=Math.abs(p.vx)>40||!p.on||p.st==='atk';if(mv&&!S.seen&&S.t>.15){S.seen=S.m.reduce((a,m)=>Math.abs(m.x-p.x)<Math.abs(a.x-p.x)?m:a);Snd.scream({vol:.3,len:.8,pitch:520});G.fear=1;SP_.hurt(S.seen.x,{push:380})}
      if(S.t>2.2){S.st='walk';S.t=0;S.n++;S.seen=null}}
    for(const m of S.m)if(m.x>X+3250)m.x-=3000;
    if(p.x>X+3180)S.done=true},
  back(A,S,x,X){for(const m of S.m){const seen=S.seen===m,walk=S.st!=='stop',f=Math.floor(A.t*2.2+m.ph)%2;
      SP_.spr(seen?'sp4d':walk?(f?'sp4a':'sp4b'):'sp4c',m.x,FL+3,250,{dir:1,tone:A.tone,fill:'#111'})}}},

// 5面：屋根の崩落。後ろから屋根が崩れてくる。跳び続ける
5:{at:4500,w:3600,name:'崩れる屋根',
  init(A,X,L,S){const segs=[[0,700],[820,1300],[1440,1800],[1950,2500],[2640,2950],[3100,3600]];S.g=[];for(const [a,b] of segs){L.g(X+a,X+b);S.g.push(A.solids[A.solids.length-1])}
    L.p(X+1330,470,120);L.p(X+2520,450,140);S.front=X-250},
  start(A,S){Snd.crash();G.shake=10;murmur('足もとが、鳴った。',2);spawn(async()=>{await wait(.8);S.go=true;A.tipLock=true;tip.textContent='崩れる。跳び続けろ';await wait(3);tip.textContent='';A.tipLock=false})},
  tick(A,S,dt,X){const p=A.p;if(!S.go)return;S.front=Math.max(S.front+210*dt,p.x-420);
    for(const s of A.solids)if(s.x>=X-10&&!s.off&&s.x<S.front&&s.y>=FL-10){const cut=S.front-s.x;if(cut>s.w){s.off=true}else if(!s.cut0){s.cut0=1}
      if(Math.random()<dt*10)Act.fx('dust',S.front+Act.rnd(-30,0),s.y,{vx:Act.rnd(-60,60),vy:Act.rnd(50,200),life:.9})}
    if(Math.random()<dt*3){Snd.shard?.();G.shake=Math.max(G.shake,3)}
    if(p.x<S.front+20&&p.on&&p.inv<=0){SP_.hurt(S.front-60,{push:520})}
    if(p.y>FL+260){p.x=Math.max(S.front+260,p.x);const s=A.solids.find(q=>!q.off&&q.x<p.x&&q.x+q.w>p.x&&q.y>=FL-10)||A.solids.find(q=>!q.off&&q.x>p.x&&q.y>=FL-10);if(s){p.x=Math.max(p.x,s.x+40);p.y=s.y;p.vy=0}SP_.hurt(p.x,{push:0})}
    if(p.x>X+3480)S.done=true},
  front(A,S,x,X){const g=x.createLinearGradient(S.front-400,0,S.front+30,0);g.addColorStop(0,'rgba(20,4,4,1)');g.addColorStop(1,'rgba(20,4,4,0)');x.fillStyle=g;x.fillRect(S.front-2400,-100,2430,1000);
    for(let i=0;i<8;i++){const q=(A.t*1.3+i*.37)%1;R.img.pb&&x.drawImage(R.img.pb,S.front-40-i*30,FL-20+q*420,40,40)}}},

// 6面：回り舞台。奈落で、回る足場に乗って上へ戻る
6:{at:3720,w:1800,name:'奈落',
  init(A,X,L,S){L.g(X,X+1290);L.g(X+1300,X+1800,FL-380);L.b(X+1290,10,380);S.c=[X+900,330];S.ps=[];
    for(let i=0;i<4;i++){const s=L.p(X+900,330,170);s.path=t=>{const a=t*.55+i*Math.PI/2;return[S.c[0]+Math.cos(a)*250-85,S.c[1]+Math.sin(a)*250]};S.ps.push(s)}},
  start(A,S){S.amb=A.amb;A.amb=.3;murmur('床が抜けた。……舞台の下だ。',2.4);Snd.slam();spawn(async()=>{await wait(1.6);A.tipLock=true;tip.textContent='回る足場に乗って、上の出口へ';await wait(3.5);tip.textContent='';A.tipLock=false})},
  tick(A,S,dt,X){if(A.p.x>X+1340&&A.p.y<FL-340)S.done=true},
  end(A,S){A.amb=S.amb},
  back(A,S,x,X){const [cx,cy]=S.c;x.save();x.translate(cx,cy);x.rotate(A.t*.55);if(R.img.sp6a){const h=640,w=R.img.sp6a.width*h/R.img.sp6a.height;x.globalAlpha=.75;x.drawImage(R.img.sp6a,-w/2,-h/2,w,h)}else{x.strokeStyle='#4a3a28';x.lineWidth=14;x.beginPath();x.arc(0,0,250,0,7);x.stroke()}x.restore();
    x.strokeStyle='rgba(90,70,50,.7)';x.lineWidth=3;for(const s of S.ps){x.beginPath();x.moveTo(cx,cy);x.lineTo(s.x+85,s.y);x.stroke()}},
  front(A,S,x,X){for(const s of S.ps)if(R.img.sp6b){const w=190,h=R.img.sp6b.height*w/R.img.sp6b.width;x.drawImage(R.img.sp6b,s.x-10,s.y-6,w,h)}},
  light(A,S,X){return [{x:S.c[0],y:120,r:500,i:.5,c:[1,.85,.6]}]}},

// 8面：家族写真の廊下。照らした写真だけが、少しずつ戻る。通り抜けると、部屋が回る
8:{at:3500,w:3000,name:'写真の廊下',
  init(A,X,L,S){L.g(X,X+3000);S.ph=[];for(let i=0;i<9;i++)S.ph.push({x:X+380+i*290,y:260+(i%2)*40,k:i%3,lit:0});L.h(X+1200,100);L.h(X+2200,100);
    for(let x=X+200;x<X+3000;x+=650)A.lights.push({x,y:160,r:360,i:.35,c:[1,.9,.6]})},
  start(A,S){murmur('家族の写真だ。……妻の顔が、思い出せない。',2.6);spawn(async()=>{await wait(1.6);A.tipLock=true;tip.textContent='写真を照らす';await wait(3);tip.textContent='';A.tipLock=false})},
  tick(A,S,dt,X){const p=A.p;for(const f of S.ph){if(p.st==='light'&&Math.abs(f.x-(p.x+p.dir*220))<200&&(f.x-p.x)*p.dir>0){if(f.lit<1&&f.lit+dt*.8>=1){Snd.solid();Act.fx('ring',f.x,f.y-60,{life:.5})}f.lit=Math.min(1,f.lit+dt*.8)}}
    S.all=S.ph.filter(f=>f.lit>=1).length;
    if(!S.turn&&p.x>X+2850){S.turn=true;spawn(async()=>{G.lock=true;murmur(S.all>=6?'……そうだ。こんなふうに、笑う人だった。':'……まだ、思い出せない。',2.4);for(let i=0;i<30;i++){A.flip=Math.sin(i/30*Math.PI)*.5;await wait(.03)}A.flip=0;G.lock=false;S.done=true})}},
  back(A,S,x,X){for(const f of S.ph){const n=f.k===2?'sp8c':'sp8'+'ab'[f.k];x.save();SP_.spr(n,f.x,f.y,140,{fill:'#3a2c20'});if(f.lit<1){x.globalAlpha=.55*(1-f.lit);x.fillStyle='#0b0810';x.fillRect(f.x-50,f.y-120,100,100)}x.restore()}}}};

// 7面（縦の面）は、場所を移らずに、登っている途中で雷が来る
const STORM={y0:-1400,y1:-3400,
  tick(A,dt){const p=A.p,S=A.storm||(A.storm={t:3,st:'wait',f:[]});if(!A.vert||p.y>this.y0+FL||p.y<this.y1+FL||A.boss)return;
    S.t-=dt;if(S.st==='wait'&&S.t<=0){S.st='warn';S.t=.9;Snd.gust?.();murmur('……空が、光る。',1)}
    else if(S.st==='warn'&&S.t<=0){S.st='flash';S.t=1.3;S.fl=1;G.shake=8;Snd.slam();S.f=[0,1,2,3].map(i=>({x:clamp(p.x+(i-1.5)*230+Act.rnd(-40,40),120,1160),y:p.y-80-Act.rnd(0,260),k:i%3}))}
    else if(S.st==='flash'){S.fl=Math.max(0,S.fl-dt*3);if(Math.abs(p.vx)>40&&!S.got){S.got=true;const f=S.f[0];G.fear=1;Snd.scream({vol:.3,len:.7,pitch:600});Act.hurt({x:f.x},{push:150})}if(S.t<=0){S.st='wait';S.t=3.5+Math.random()*2;S.got=false;S.f=[]}}},
  draw(A,x){const S=A.storm;if(!S||S.st!=='flash')return;const a=clamp(S.t/1.3,0,1);for(const f of S.f)SP_.spr('sp7'+'abc'[f.k],f.x,f.y+200,260,{alpha:a*.9,fill:'#000'})},
  light(A){const S=A.storm;return S&&S.fl>0?[{x:A.p.x,y:A.p.y-500,r:1400,i:2.2*S.fl,c:[.85,.9,1.2]}]:[]}};
