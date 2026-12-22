// 絵のピクセル座標（高さ941）を世界座標として使う。画面には VW×VH の範囲が映る
const VW=1280,VH=720;
// 絵は束（pack/*.js）ごとに読み込む
const ANCHOR={},REL={},PACKS={};
const PACK=(name,img,anchor,rel)=>{PACKS[name]={img,anchor,rel}};
const R=(()=>{
  const cv=document.getElementById('c'),gl=cv.getContext('webgl',{alpha:false});
  const buf=document.createElement('canvas');buf.width=VW;buf.height=VH;const x=buf.getContext('2d');
  cv.width=VW;cv.height=VH;
  const img={};let U={};const ML=12;
  const FS=`precision highp float;uniform sampler2D T;uniform float t,amb,fear,fade;uniform vec3 tint;uniform vec4 L[${ML}];uniform vec3 C[${ML}];uniform vec4 B;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec2 p=vec2(gl_FragCoord.x,${VH}.-gl_FragCoord.y);
   vec2 q=p+fear*5.*vec2(n(p*.012+t*1.7)-.5,n(p*.012-t*1.3+9.)-.5);
   vec2 uv=q/vec2(${VW}.,${VH}.);vec3 c=texture2D(T,uv).rgb;
   float s=fear*.0022;c.r=texture2D(T,uv+vec2(s,0)).r;c.b=texture2D(T,uv-vec2(s,0)).b;
   vec3 li=tint*amb;for(int i=0;i<${ML};i++){float d=distance(p,L[i].xy)/max(L[i].z,1.);li+=C[i]*L[i].w*exp(-d*d*1.6);}
   if(B.w>0.){vec2 d=(p-B.xy)*vec2(B.z,1.);float w=20.+d.x*.27;float e=smoothstep(w,w*.35,abs(d.y))*smoothstep(-6.,40.,d.x)*smoothstep(560.,180.,d.x);li+=vec3(1.1,1.04,.82)*B.w*e;c+=vec3(.05,.047,.035)*e*(.7+.6*n(p*.02+vec2(t*.5,0.)));}
   vec3 o=c*li;
   o+=vec3(.03,.035,.025)*n(p*.005+vec2(t*.06,t*.025))*min(1.,li.g);
   o+=(h(p+fract(t)*91.)-.5)*(.03+fear*.05)*min(1.,li.g+.15);
   vec2 v=p/vec2(${VW}.,${VH}.)-.5;o*=1.-(.8+fear*.9)*dot(v,v);
   gl_FragColor=vec4(o*fade,1.);}`;
  function init(){
    const sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
    const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));
    gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P));gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const a=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    for(const k of ['t','amb','fear','fade','tint','L','C','B'])U[k]=gl.getUniformLocation(P,k);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    gl.viewport(0,0,VW,VH);
  }
  const got={};let cur=null;
  async function load(name){
    if(!PACKS[name])await (got[name]??=new Promise((ok,ng)=>{const s=document.createElement('script');s.src='pack/'+name+'.js';s.onload=ok;s.onerror=()=>{delete got[name];s.remove();ng(Error('絵の読み込みに失敗しました（'+name+'）'))};document.head.append(s)}));
    if(load.done[name])return;const stage=/^s\d+$/.test(name),P=PACKS[name];
    if(stage){load.done[cur]=false;cur=name;if(load.done.story){for(const k in PACKS.story.img)delete img[k];load.done.story=false}}   // 使わない絵は手放す（スマホのメモリ対策）
    await Promise.all(Object.entries(P.img).map(([k,s])=>new Promise((ok,ng)=>{const i=new Image();i.onload=()=>{img[k]=i;ok()};i.onerror=()=>ng(Error(k));i.src=s})));
    Object.assign(ANCHOR,P.anchor);Object.assign(REL,P.rel);load.done[name]=true}
  load.done={};
  // 足元(x,y)を基準に、高さhで描く。元の絵は右向き
  // tone:{c,a} を渡すと、場の色をうすく乗せ、足元を暗くする（背景になじませる）
  const off=document.createElement('canvas'),oc=off.getContext('2d');
  function sprite(name,px,py,h,{dir=1,alpha=1,sway=0,t=0,rot=0,sq=1,tone=null}={}){
    const i=img[name];if(!i||alpha<=0)return;h*=REL[name]||1;const s=h/i.height,w=i.width*s,ax=-w*(ANCHOR[name]??.5);
    const paint=(c,ox,oy)=>{if(!sway)c.drawImage(i,ox,oy,w,h);
      else{const n=48,sh=i.height/n;for(let k=0;k<n;k++){const u=1-k/n;c.drawImage(i,0,k*sh,i.width,sh+.6,ox+Math.sin(t*1.6+u*4)*sway*u,oy+k*h/n,w,h/n+.8)}}};
    x.save();x.globalAlpha=alpha;x.translate(px,py);x.rotate(rot);x.scale(dir,sq);
    if(!tone)paint(x,ax,-h);
    else{const pd=Math.ceil(sway)+2,W=Math.ceil(w)+pd*2,H=Math.ceil(h)+2;if(off.width<W)off.width=W;if(off.height<H)off.height=H;
      oc.globalCompositeOperation='source-over';oc.globalAlpha=1;oc.clearRect(0,0,W,H);paint(oc,pd,1);
      oc.globalCompositeOperation='source-atop';oc.globalAlpha=tone.a;oc.fillStyle=tone.c;oc.fillRect(0,0,W,H);
      oc.globalAlpha=1;const g=oc.createLinearGradient(0,H*.7,0,H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.5)');oc.fillStyle=g;oc.fillRect(0,H*.7,W,H*.3);
      x.drawImage(off,0,0,W,H,ax-pd,-h-1,W,H)}
    x.restore();
  }
  // 絵の平均の色（人物を場になじませる色）
  function avg(i){const c=document.createElement('canvas');c.width=c.height=8;const d=c.getContext('2d');d.drawImage(i,0,0,8,8);const a=d.getImageData(0,0,8,8).data;let r=0,g=0,b=0;for(let k=0;k<a.length;k+=4){r+=a[k];g+=a[k+1];b+=a[k+2]}const n=a.length/4;return `rgb(${r/n|0},${g/n|0},${b/n|0})`}
  // 娘のクレヨン画。kind: 'family'（居間） / 'taken'（廊下で拾う） / 'back'（その裏）
  function drawing(c,kind){
    c.classList.toggle('peep',kind.startsWith('peep'));
    if(kind.startsWith('peep')){const n=+kind[4],W=c.width=720,H=c.height=720,d=c.getContext('2d');d.fillStyle='#000';d.fillRect(0,0,W,H);d.save();d.beginPath();d.arc(360,360,335,0,7);d.clip();
      if(n===5){const e=img.lf_eye,h=760,w=e.width*h/e.height;d.drawImage(e,360-w/2,-20,w,h)}
      else if(n<4){const b=img.bg_corridor;for(let i=0;i<60;i++){const k=i/59,r=(1-k)*335+6,z=1.25-.5*(r/335);d.save();d.beginPath();d.arc(360,360,r,0,7);d.clip();const w=1100*z,h=w*b.height/b.width;d.drawImage(b,360-w/2,360-h/2,w,h);d.restore()}
        d.fillStyle='rgba(0,0,0,.35)';d.fillRect(0,0,W,H);
        const g=img.ghost0,s=n===2?170:n===3?560:0;if(s){d.globalAlpha=n===2?.8:1;const w=g.width*s/g.height;d.drawImage(g,n===2?470:360-w*.42,n===2?330:150,w,s);d.globalAlpha=1}}
      const v=d.createRadialGradient(360,360,120,360,360,335);v.addColorStop(0,'#0000');v.addColorStop(1,'#000');d.fillStyle=v;d.fillRect(0,0,W,H);d.restore();return}
    const W=c.width=900,H=c.height=640,d=c.getContext('2d');let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,j=a=>(rnd()-.5)*a;
    d.fillStyle='#d9d3bb';d.fillRect(0,0,W,H);
    for(let i=0;i<5000;i++){d.fillStyle=rnd()>.5?'#fff2':'#6b604012';d.fillRect(rnd()*W,rnd()*H,1+rnd()*2,1+rnd()*2)}
    const line=(pts,col,w=9)=>{d.lineCap='round';for(let k=0;k<w*1.5;k++){d.strokeStyle=col;d.globalAlpha=.13+rnd()*.3;d.lineWidth=1+rnd()*1.6;const ox=j(w),oy=j(w);d.setLineDash([6+rnd()*26,1+rnd()*5]);d.beginPath();
      pts.forEach(([x,y],i)=>i?d.lineTo(x+ox+j(3),y+oy+j(3)):d.moveTo(x+ox,y+oy));d.stroke()}d.setLineDash([]);d.globalAlpha=1};
    const circ=(x,y,r,col,w=7)=>{const p=[];for(let a=-.2;a<6.5;a+=.25)p.push([x+Math.cos(a)*(r+j(5)),y+Math.sin(a)*(r+j(5))]);line(p,col,w)};
    const fill=(x,y,w,h,col,n=1)=>{for(let k=0;k<n;k++){const p=[];for(let i=0;i<=h/6;i++)p.push([x+(i%2?w:0)+j(10),y+i*6+j(4)]);line(p,col,10)}};
    const K='#1c1a18',R='#a5392f',B='#35558a',Y='#cf9a28',G='#4d7a3c',S='#b9744e';
    if(kind==='back'){ // 子どもとも大人ともつかない手書き。1文字=100×100の線
      const C=[[[[8,30],[62,28]],[[36,8],[36,50],[26,64],[16,54],[26,44],[38,56],[38,78],[52,88],[80,84],[82,66]],[[72,26],[88,42]]],
        [[[10,34],[58,28],[64,40],[56,78],[42,88]],[[38,8],[30,50],[12,86]],[[74,24],[92,50]]],
        [[[40,8],[58,16]],[[18,38],[70,34],[18,88],[42,62],[54,66],[58,86],[86,88]]],
        [[[18,14],[12,50],[18,88],[28,72]],[[46,28],[82,26]],[[44,62],[50,80],[86,80]]],
        [[[14,26],[76,18]],[[16,44],[80,36]],[[40,6],[66,60],[42,56]],[[24,64],[26,84],[52,92],[72,86]]],
        [[[10,28],[58,24]],[[36,8],[14,88]],[[54,46],[86,44]],[[50,72],[58,86],[90,86]]]];
      C.forEach((ch,i)=>{const z=1.15+j(.35),ox=62+i*134+j(22),oy=250+j(80);ch.forEach(st=>{const q=[];st.forEach(([a,b],n)=>{if(n)for(let u=.25;u<1;u+=.25)q.push([st[n-1][0]+(a-st[n-1][0])*u,st[n-1][1]+(b-st[n-1][1])*u]);q.push([a,b])});line(q.map(([a,b])=>[ox+a*z+j(3),oy+b*z+j(3)]),'#4a1712',11)})});return}
    const man=(x,y)=>{circ(x,y,40,S);fill(x-34,y-48,68,24,K);fill(x-36,y+48,72,90,'#8b8b84');line([[x,y+46],[x,y+112]],R,9);fill(x-30,y+146,22,82,K);fill(x+10,y+146,22,82,K);line([[x-38,y+62],[x-86,y+118]],S);line([[x+38,y+62],[x+84,y+118]],S);
      circ(x-14,y-2,3,K,3);circ(x+14,y-2,3,K,3);line([[x-14,y+20],[x,y+17],[x+14,y+20]],R,4)};
    const girl=(x,y)=>{circ(x,y,36,S);fill(x-38,y-42,76,26,K);line([[x-38,y-20],[x-40,y+26]],K,12);line([[x+38,y-20],[x+40,y+26]],K,12);fill(x-32,y+42,64,66,Y);fill(x-26,y+114,18,54,B);fill(x+8,y+114,18,54,B);line([[x-32,y+54],[x-74,y+92]],S);line([[x+32,y+54],[x+78,y+80]],S);
      circ(x-12,y-2,3,K,3);circ(x+12,y-2,3,K,3);line([[x-16,y+13],[x,y+23],[x+16,y+13]],R,5)};
    const mom=(x,y,n)=>{ // 首が長く、足のない人
      line([[x,y],[x-4,y-n*.45],[x+14,y-n*.8],[x+58,y-n]],K,17);const hx=x+84,hy=y-n+8;fill(hx-36,hy-34,72,66,K,2);for(let i=0;i<7;i++)line([[hx-34+i*11,hy+16],[hx-36+i*11+j(8),hy+96+j(30)]],K,5);
      fill(x-44,y,88,120,K,2);line([[x-42,y+12],[x-96,y+92]],K,9);line([[x+42,y+12],[x+96,y+104]],K,9);for(let i=0;i<6;i++)line([[x-40+i*16,y+118],[x-44+i*16+j(22),y+158+j(26)]],K,4)};
    line([[30,570],[300,562],[600,572],[870,560]],G,16);
    if(kind.startsWith('morn')){   // 朝ごとに、お父さんが気づいてあげた人が増えていく
      const k=+kind[4],P='#7a4f8a',W='#3d6f8f';circ(90,90,42,R,9);for(let a=0;a<6.2;a+=.8)line([[90+Math.cos(a)*60,90+Math.sin(a)*60],[90+Math.cos(a)*84,90+Math.sin(a)*84]],R,6);
      man(200,330);girl(370,400);mom(520,400,k>=4?50:220);
      const st=(x,y,z,col)=>{circ(x,y,13*z,S,5);line([[x,y+13*z],[x,y+48*z]],col,7);line([[x-18*z,y+26*z],[x+18*z,y+26*z]],col,6);line([[x,y+48*z],[x-12*z,y+74*z]],K,5);line([[x,y+48*z],[x+12*z,y+74*z]],K,5)};
      const F=[];
      F.push(()=>{circ(300,150,46,S,7);circ(285,145,5,K,4);circ(315,145,5,K,4);line([[288,168],[300,172],[312,168]],R,4);line([[300,196],[300,250]],'#6d6a5a',9);line([[280,214],[320,214]],'#6d6a5a',7);line([[300,250],[288,282]],K,5);line([[300,250],[312,282]],K,5)});   // おとなりのおじさん（大きな頭）
      if(k>=2){F.push(()=>{st(420,140,1.1,W);for(let i=0;i<6;i++)line([[408+i*5,130],[400+i*7+j(6),200+j(10)]],K,3);line([[380,230],[460,226]],W,6)});   // 水のおねえさん
        F.push(()=>{line([[520,130],[560,104],[600,130]],R,9);line([[560,104],[560,150]],K,4);st(560,150,1,P);st(605,180,.7,Y)})}   // 傘のおばさんと女の子
      if(k>=3){F.push(()=>{circ(690,240,20,K,5);circ(750,240,20,K,5);line([[690,240],[720,214],[750,240]],K,5);st(720,150,1,B)});   // 自転車のおじさん
        F.push(()=>{line([[790,170],[830,140],[870,170]],'#6b5b4b',9);st(830,92,.8,K)})}   // 屋根のおじさん
      if(k>=4)F.push(()=>{st(780,330,1.2,R);line([[760,400],[780,370],[800,400]],R,8);for(let a=0;a<6.2;a+=1.25)line([[780,300],[780+Math.cos(a)*26,300+Math.sin(a)*26]],Y,4)});   // 舞台のおねえさん
      F.forEach(f=>f());line([[30,570],[300,562],[600,572],[870,560]],G,16);return}
    if(kind==='family'){circ(90,90,42,R,9);for(let a=0;a<6.2;a+=.8)line([[90+Math.cos(a)*60,90+Math.sin(a)*60],[90+Math.cos(a)*84,90+Math.sin(a)*84]],R,6);man(240,320);girl(430,390);mom(610,390,220)}
    else{fill(20,24,860,70,'#2c3350',2);man(120,320);line([[60,270],[190,560]],K,12);line([[190,270],[55,560]],K,12);girl(560,390);mom(700,390,270)}
  }
  function post(o){
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,buf);
    const L=new Float32Array(ML*4),C=new Float32Array(ML*3);
    o.lights.slice(0,ML).forEach((l,i)=>{L.set([l.x,l.y,l.r,l.i],i*4);C.set(l.c||[1.05,1.05,.75],i*3)});
    gl.uniform1f(U.t,o.t);gl.uniform1f(U.amb,o.amb);gl.uniform1f(U.fear,o.fear);gl.uniform1f(U.fade,o.fade);gl.uniform3fv(U.tint,o.tint);gl.uniform4fv(U.L,L);gl.uniform3fv(U.C,C);gl.uniform4fv(U.B,o.beam||[0,0,0,0]);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  return {load,drawing,init,x,img,sprite,avg,post,ok:!!gl,cv};
})();
