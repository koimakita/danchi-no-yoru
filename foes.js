// ==== 4〜8面の延長で足した敵 ====
// 首のない配達員（4・5）／瓦の下の目（5・7）／黒子（6・8）／電線の影（7）
(()=>{const K=Act.KIND,AI=Act.AI,S=v=>v<0?-1:1;
// 首のない配達員：近づいて箱を差し出す。箱が開くと、自分の首が飛んでくる。差し出している箱を照らすと、閉じてうずくまる
K.dlv={h:215,w:75,hp:44,sp:95};
AI.dlv=(e,dt,p,d,ad)=>{e.lt=e.litNow&&e.st==='offer'?(e.lt||0)+dt:0;
  if(e.st==='idle'){e.pose=Math.floor(e.ph*2.6)%2?'dv1':'dv2';if(ad<640){e.dir=S(d);if(ad>290)Act.walk(e,e.dir*e.K.sp,dt);e.ph+=dt}if(ad<330&&e.cd<=0){e.st='offer';e.t=0;e.dir=S(d);if(!e.said){e.said=1;murmur('「……おとどけもの、です」',1.6)}}}
  else if(e.st==='offer'){e.pose='dv3';if(e.lt>.45){e.st='rest';e.t=0;Snd.scream({vol:.12,len:.5,pitch:300});return}
    if(e.t>1.05){e.st='open';e.t=0;e.pose='dv4';Snd.scream({vol:.3,len:.9,pitch:560});Snd.splash();for(let i=0;i<7;i++)Act.fx('ink',e.x+e.dir*60,e.y-130,{vx:e.dir*Act.rnd(60,260),vy:Act.rnd(-360,-80),life:.8,r:Act.rnd(3,6)});
      Act.shot({x:e.x+e.dir*70,y:e.y-140,vx:e.dir*360,vy:-60,k:'head',img:'dv6',r:24,refl:true,home:270,life:2.6})}}
  else if(e.st==='open'){e.pose='dv4';if(e.t>1.5){e.st='idle';e.cd=1.6}}
  else{e.pose='dv5';if(e.t>2.2){e.st='idle';e.cd=1}}};
// 瓦の下の目：床に埋まっている。前に立つと開いて、にらんだ先に血の玉を撃つ。開いた目を照らすと、閉じて血を流す（そのとき殴れる）
K.eye={h:70,w:110,hp:26,fly:true};
AI.eye=(e,dt,p,d,ad)=>{e.nk=true;e.lt=e.litNow&&e.st==='open'?(e.lt||0)+dt:0;const shut=e.st==='idle'||e.st==='peek';e.arm=shut;e.vis=.95;e.glow=e.st==='open'?170:0;e.gc=[1.5,.35,.3];
  if(e.st==='idle'){e.pose='ey1';if(ad<560&&Math.abs(p.y-e.y)<260&&e.cd<=0){e.st='peek';e.t=0}}
  else if(e.st==='peek'){e.pose='ey2';if(e.t>.5){e.st='open';e.t=0;e.f=0;Snd.heart()}}
  else if(e.st==='open'){e.pose='ey3';if(e.lt>.4){e.st='hurt';e.t=0;Snd.crunch();for(let i=0;i<8;i++)Act.fx('ink',e.x+Act.rnd(-30,30),e.y-20,{vx:Act.rnd(-200,200),vy:Act.rnd(-380,-120),life:.8,r:Act.rnd(3,6)});return}
    if(e.t>.55&&e.f<(e.n||2)){e.f++;e.t=.15;const a=Math.atan2(p.y-90-(e.y-40),p.x-e.x);Act.shot({x:e.x,y:e.y-40,vx:Math.cos(a)*280,vy:Math.sin(a)*280,k:'orb',r:17,c:[1.4,.3,.25],life:3})}
    if(e.f>=(e.n||2)&&e.t>.6){e.st='idle';e.cd=1.6}}
  else{e.pose='ey4';if(e.t>2.6){e.st='idle';e.cd=1.2}}};
// 黒子：見えない。照らしたときだけ姿が見え、見られると、その場で平伏して動けなくなる
K.kur={h:225,w:70,hp:34,sp:175};
AI.kur=(e,dt,p,d,ad)=>{const seen=e.litNow;e.vis=.95;e.vh=150;e.alpha=clamp((e.alpha??0)+(seen||e.st==='bow'?6:-2.4)*dt,.05,1);
  if(e.st==='bow'){e.pose='ku5';if(e.t>1.5){e.st='idle';e.cd=.8}return}
  if(seen&&e.st!=='go'&&(e.seen=(e.seen||0)+dt)>.3){e.seen=0;e.st='bow';e.t=0;Snd.clang();return}if(!seen)e.seen=0;
  if(e.st==='idle'){e.pose=Math.floor(e.ph*4)%2?'ku1':'ku2';if(ad<700){e.dir=S(d);if(ad>120)Act.walk(e,e.dir*e.K.sp,dt);e.ph+=dt}if(ad<210&&e.cd<=0){e.st='up';e.t=0;if((e.alpha??0)<.4)Snd.swing(.3)}}
  else if(e.st==='up'){e.pose='ku3';if(e.t>.45){e.st='go';e.t=0;Snd.swing(.7)}}
  else{e.pose='ku4';if(e.t<.22){Act.walk(e,e.dir*380,dt);Act.strike(e,{x:e.x+(e.dir>0?0:-200),y:e.y-150,w:200,h:70})}if(e.t>.7){e.st='idle';e.cd=1.1}}};
// 電線の影：電線から逆さにぶら下がって、振り子のように揺れる。照らしつづけると感電して落ち、しばらく動けない
K.wire={h:260,w:80,hp:30,fly:true};
AI.wire=(e,dt,p,d,ad)=>{e.vis=.95;e.glow=e.fell?0:e.lt>.3?320:190;e.lt=e.litNow?(e.lt||0)+dt:Math.max(0,(e.lt||0)-dt*.5);
  if(e.fell){e.arm=false;e.pose='wi4';if(e.t>3){e.dead=true;e.t=0}return}
  e.arm=true;const sw=Math.sin(Act.A.t*1.7+e.x0)*(e.amp??150);e.x=e.x0+sw;e.dir=S(Math.cos(Act.A.t*1.7+e.x0));e.rot=-sw/900;
  if(e.lt>.35){e.pose='wi3';e.zap=(e.zap||0)+dt;if(e.zap>.35){e.fell=true;e.t=0;e.rot=0;e.y=e.floor??e.y+260;e.h=90;e.vh=260;e.w=150;Snd.crash();G.shake=6}return}
  e.pose=Math.abs(sw)>(e.amp??150)*.5?'wi2':'wi1';Act.strike(e,{x:e.x-26,y:e.y-e.h*.75,w:52,h:e.h*.75})};
// 子供部屋のおじさん（隣の部屋）：隣の夫婦の息子。誰にも知られないまま子供部屋にいて、親が死んだあとも、ごはんを待ちつづけた。
// 暗がりに顔だけ浮かび、近づくと出てきて、大きな頭で頭突き。照らすと、にこっと笑ったまま固まり、そのあいだだけ殴れる
K.oji={h:300,w:85,hp:40,sp:70};
AI.oji=(e,dt,p,d,ad)=>{e.vh=300;e.lt=e.litNow&&e.st!=='grin'?(e.lt||0)+dt:0;e.mul=e.st==='grin'?1.6:.3;e.nk=e.st==='grin';
  if(!e.out){e.pose='oj1';e.alpha=.16;if(ad<520&&Math.abs(p.y-e.y)<200){e.out=true;e.st='idle';e.t=0;if(!e.said){e.said=1;murmur('「……おかあさん。ごはん、まだ？」',2.2)}}return}
  e.alpha=Math.min(1,(e.alpha??1)+dt*1.6);
  if(e.lt>.35&&(e.st==='idle'||e.st==='wind')){e.st='grin';e.t=0;e.lt=0;Snd.heart();return}
  if(e.st==='idle'){e.pose=Math.floor(e.ph*2.2)%2?'oj2':'oj3';e.dir=S(d);if(ad>150){Act.walk(e,e.dir*e.K.sp,dt);e.ph+=dt}if(ad<220&&e.cd<=0){e.st='wind';e.t=0}}
  else if(e.st==='wind'){e.pose='oj4';if(e.t>.6){e.st='butt';e.t=0;Snd.swing(.8)}}
  else if(e.st==='butt'){e.pose='oj5';if(e.t<.25){Act.walk(e,e.dir*240,dt);Act.strike(e,{x:e.x+(e.dir>0?10:-200),y:e.y-230,w:190,h:170})}if(e.t>.9){e.st='idle';e.cd=1.3}}
  else{e.pose='oj6';if(e.t>2.2){e.st='idle';e.cd=.6}}};
})();
