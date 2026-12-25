// ==== オープニング「亡哭」 ====
// 絵をゆっくり動かしてつなぐ短い映像。文字はタイトルだけ。タップで飛ばせる。
// 演出：明るい昼の作り笑い → 叱責で寄りが詰まっていく → 雨で音が満ちる → 電車の轟音の中、一瞬だけ「いる」 → 無音 → 題字
const Opening=(()=>{
  const W=1280,H=720,BAR=62;   // 上下の黒帯（シネマスコープ）
  // 1コマ：絵、長さ、寄りの始めと終わり [中心x, 中心y, 倍率]、ほかに shake（手持ちの揺れ）、cut（前のコマから溶かす秒）
  const SHOTS=[
    {i:'op1',d:6.2,a:[.5,.5,1],b:[.56,.36,1.16],cut:1.6,on:{0:()=>Snd.loop('street',.05,1.5)}},
    {i:'op2',d:4.6,a:[.55,.5,1.02],b:[.6,.38,1.12],on:{2.6:()=>Snd.op.paper()}},
    {i:'op3',d:5.6,a:[.5,.55,1],b:[.4,.48,1.12],cut:.5,on:{.6:'kid',1.8:'kid',2.6:()=>Snd.op.hang(),3:'gripe',3.9:'kid'}},
    {i:'op4',d:3.1,a:[.56,.42,1.05],b:[.62,.32,1.3],shake:3},
    {i:'op3',d:2.5,a:[.34,.4,1.7],b:[.35,.38,1.9]},
    {i:'op4',d:1.7,a:[.63,.27,1.8],b:[.63,.28,2.15],shake:5},
    {i:'op3',d:2.8,a:[.36,.36,2.1],b:[.37,.35,2.25],on:{.9:'ungripe',1.2:()=>Snd.op.busy()}},
    {i:'op5',d:6.2,a:[.62,.5,1.3],b:[.4,.5,1.3],cut:1.8,rain:1,on:{0:()=>{Snd.loop('street',0,2);Snd.loop('rain',.2,4)},2.2:()=>Snd.sfx('thunder',.55,.1)||Snd.op.thunder()}},
    {i:'op6',d:4.6,a:[.5,.5,1.04],b:[.5,.38,1.3],rain:2,train:1,on:{0:()=>{Snd.loop('rain',.08,.4);Snd.loop('rumble',.55,.3)}}},
    {i:'op7',d:.34,a:[.5,.38,1.3],b:[.5,.38,1.31],rain:2,on:{0:()=>{Snd.quiet(.02)}}},
    {i:null,d:.9},
    {i:'title',d:6.4,on:{0:()=>{Snd.sfx('boom',.5,.2)||Snd.op.boom();setTimeout(()=>Snd.heart(),1500)}}}];
  const img={};let cv,x,run=false,skip=false;
  // 粒子（雨）とフィルムの粒
  const drops=[...Array(240)].map(()=>({x:Math.random()*W,y:Math.random()*H,v:900+Math.random()*700,l:14+Math.random()*24}));
  let grain;
  function load(){const ns=['op1','op2','op3','op4','op5','op6','op7'];return Promise.all(ns.map(n=>img[n]?.complete?0:new Promise(r=>{const m=new Image();m.onload=m.onerror=r;m.src='op/'+n+'.webp';img[n]=m})).concat(img.title?[]:[new Promise(r=>{const m=new Image();m.onload=m.onerror=r;m.src='title.webp';img.title=m})]))}
  function frameOf(sh,k,sx=0,sy=0){const m=img[sh.i]?.width?img[sh.i]:sh.i==='op7'?img.op6:null;   // 7枚目がまだ無いときは、電車の絵のまま
    if(!m||!m.width)return;const p=(a,b)=>a+(b-a)*k,cx=p(sh.a[0],sh.b[0]),cy=p(sh.a[1],sh.b[1]),z=p(sh.a[2],sh.b[2]);
    const s=z*Math.max(W/m.width,H/m.height),w=m.width*s,h=m.height*s;let ox=W/2-cx*w,oy=H/2-cy*h;ox=Math.min(0,Math.max(W-w,ox));oy=Math.min(0,Math.max(H-h,oy));x.drawImage(m,ox+sx,oy+sy,w,h)}
  function rain(n,t){x.strokeStyle=n===2?'rgba(190,205,215,.22)':'rgba(200,210,220,.32)';x.lineWidth=n===2?1.2:1.6;x.beginPath();
    for(const d of drops){const y=(d.y+d.v*t*(n===2?.5:1))%H,xx=(d.x-(n===2?0:y*.12)+W)%W;x.moveTo(xx,y);x.lineTo(xx-(n===2?0:d.l*.12),y+d.l*(n===2?1.8:1))}x.stroke()}
  function title(t){const m=img.title;x.fillStyle='#000';x.fillRect(0,0,W,H);if(!m||!m.width)return;
    const h=H*.78,w=m.width*h/m.height,cx=W/2,cy=H/2;
    // 墨がにじんで浮かぶ：大きくぼけた像がしぼんで、字になる
    const k=Math.min(1,t/2.4),e=1-Math.pow(1-k,3),out=t>5?Math.max(0,1-(t-5)/1.3):1;
    for(let i=4;i>=0;i--){const s=1+(1-e)*(.05+i*.035),a=(i?.12:1)*e*out;x.globalAlpha=a;x.drawImage(m,cx-w*s/2+(i?Math.sin(i*3+t)*2:0),cy-h*s/2,w*s,h*s)}x.globalAlpha=1}
  async function play(){
    if(!cv){cv=document.createElement('canvas');cv.id='op';cv.width=W;cv.height=H;$('stage').append(cv);x=cv.getContext('2d');
      const g=document.createElement('canvas');g.width=g.height=256;const q=g.getContext('2d'),d=q.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=26}q.putImageData(d,0,0);grain=x.createPattern(g,'repeat')}
    cv.hidden=false;x.fillStyle='#000';x.fillRect(0,0,W,H);skip=false;run=true;
    const stopTap=e=>{skip=true;e.preventDefault?.()};cv.addEventListener('pointerdown',stopTap);addEventListener('keydown',stopTap);
    await load();let stopG=null,kidsDone=false;const snd=on=>{if(!Snd.on())return;if(on==='kid'){if(!kidsDone){kidsDone=Snd.sfx('kids',.32,.05)}if(!kidsDone)Snd.op.kid()}else if(on==='gripe')stopG=Snd.gripe(.42);else if(on==='ungripe'){stopG?.();stopG=null;Snd.sfx('hang',.75,.1)||Snd.op.hang()}else on()};
    // 電話のコマでは、受話器から漏れる声の大きさを変える（上司の顔のときは近く、お父さんのときは遠く）
    let i=0,t0=performance.now()/1000,prev=null,fired=new Set(),clatter=0;
    await new Promise(done=>{function f(){if(!run)return done();const now=performance.now()/1000;let t=now-t0;
      if(skip){run=false;stopG?.();return done()}
      while(i<SHOTS.length&&t>SHOTS[i].d){t0+=SHOTS[i].d;t-=SHOTS[i].d;prev=SHOTS[i];i++;fired=new Set()}
      if(i>=SHOTS.length){run=false;return done()}
      const sh=SHOTS[i],k=Math.min(1,t/sh.d);
      for(const [at,fn] of Object.entries(sh.on||{}))if(t>=+at&&!fired.has(at)){fired.add(at);snd(fn)}
      if(sh.i==='title')title(t);
      else if(!sh.i){x.fillStyle='#000';x.fillRect(0,0,W,H)}
      else{const sk=sh.shake?[(Math.random()-.5)*sh.shake,(Math.random()-.5)*sh.shake]:[0,0];
        if(sh.train){sk[0]+=Math.sin(t*31)*1.6;sk[1]+=Math.sin(t*23)*1.2}
        frameOf(sh,k,...sk);
        if(sh.cut&&t<sh.cut){x.globalAlpha=1-t/sh.cut;if(prev?.i&&img[prev.i])frameOf(prev,1);else{x.fillStyle='#000';x.fillRect(0,0,W,H)}x.globalAlpha=1}
        if(sh.train){   // 走る電車：窓の外を、ホームの灯りが流れていく
          const ph=(t*1.7)%1;x.fillStyle=`rgba(255,240,200,${.10*Math.max(0,Math.sin(ph*Math.PI))})`;x.fillRect(0,0,W,H);
          const n=Math.floor(t*3.4);if(n>clatter){clatter=n;Snd.on()&&!Snd.has('train')&&Snd.op.rail()}}
        if(sh.rain)rain(sh.rain,t+i);
        if(sh.i==='op7'){x.fillStyle='rgba(120,150,170,.08)';x.fillRect(0,0,W,H)}}
      // 仕上げ：粒、周辺の暗さ、黒帯
      if(sh.i!=='title'&&sh.i){x.save();x.translate(Math.random()*256,Math.random()*256);x.fillStyle=grain;x.fillRect(-256,-256,W+512,H+512);x.restore();
        const v=x.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.95);v.addColorStop(0,'#0000');v.addColorStop(1,'#000a');x.fillStyle=v;x.fillRect(0,0,W,H)}
      x.fillStyle='#000';x.fillRect(0,0,W,BAR);x.fillRect(0,H-BAR,W,BAR);
      requestAnimationFrame(f)}requestAnimationFrame(f)});
    cv.removeEventListener('pointerdown',stopTap);removeEventListener('keydown',stopTap);
    if(Snd.on()){Snd.quiet(.3)}
    x.fillStyle='#000';x.fillRect(0,0,W,H);setTimeout(()=>{if(!run)cv.hidden=true},400)}
  return {play,load,SHOTS}})();
