// 音はすべてその場で合成する
const Snd=(()=>{
  let ac,out,noise,loops={};
  const on=()=>!!ac;
  function init(){
    if(ac){ac.resume();return}
    ac=new (window.AudioContext||window.webkitAudioContext)();ac.resume();
    const comp=ac.createDynamicsCompressor();comp.connect(ac.destination);
    out=ac.createGain();out.gain.value=.8;out.connect(comp);
    noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    // 団地の廊下のような短い残響
    const len=ac.sampleRate*1.8,ir=ac.createBuffer(2,len,ac.sampleRate);
    for(let c=0;c<2;c++){const b=ir.getChannelData(c);for(let i=0;i<len;i++)b[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2)}
    const cv=ac.createConvolver();cv.buffer=ir;const wet=ac.createGain();wet.gain.value=.5;Snd.rev=cv;cv.connect(wet).connect(out);decode();loadSfx();
  }
  // 作った効果音（sfx/*.mp3、ElevenLabs）。読めるまでは、計算で作る仮の音のまま
  const sb={},SFX=['rain','train','kids','hang','thunder','boom'];
  function loadSfx(){for(const n of SFX)fetch('sfx/'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>new Promise((ok,ng)=>ac.decodeAudioData(b,ok,ng))).then(d=>sb[n]=d).catch(()=>{})}
  function sfx(n,vol=.7,rev=.15){if(!ac||!sb[n])return false;const s=ac.createBufferSource(),v=gain(vol);s.buffer=sb[n];s.connect(v);if(rev){const w=ac.createGain();w.gain.value=rev;v.connect(w).connect(Snd.rev)}s.start();return true}
  // 録音された声（voices.js）。cut:こもり具合（Hz）、低いほど遠い・壁ごし
  const vb={};let last;
  function decode(){for(const k in VOICES)if(!vb[k]){const b=Uint8Array.from(atob(VOICES[k]),c=>c.charCodeAt(0)).buffer;ac.decodeAudioData(b,d=>vb[k]=d,()=>{})}}
  function voice(name,{vol=.8,cut=4200,wet=.35,rate=1}={}){if(!ac||!vb[name])return;
    hush(.08);const s=ac.createBufferSource(),v=gain(vol),w=ac.createGain();w.gain.value=wet;v.connect(w).connect(Snd.rev);s.buffer=vb[name];s.playbackRate.value=rate;
    s.connect(filt('highpass',180,.5,filt('lowpass',cut,.4,v)));s.start();last=v}
  function hush(t=.15){if(last){last.gain.setTargetAtTime(0,ac.currentTime,t/3);last=null}}
  const gain=(v,dest=out)=>{const g=ac.createGain();g.gain.value=v;g.connect(dest);return g};
  const filt=(type,f,q,dest)=>{const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(dest);return b};
  function burst(f,q,g,len,type='bandpass',wet=0,delay=0){if(!ac)return;
    const t=ac.currentTime+delay,v=gain(0);if(wet)v.connect(Snd.rev);
    v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0001,t+len);
    const s=ac.createBufferSource();s.buffer=noise;s.connect(filt(type,f,q,v));s.start(t,Math.random()*2);s.stop(t+len)}
  const step=heavy=>{burst(heavy?150:210,1.2,heavy?.55:.32,.1,'lowpass',0);burst(1800,1,.03,.05)};
  const knock=()=>[0,.38,.76].forEach(d=>{burst(400,9,2.4,.17,'bandpass',1,d);burst(1400,13,.8,.08,'bandpass',1,d)});
  const click=()=>burst(3200,3,.4,.05);
  const crash=()=>{for(let i=0;i<7;i++)burst(1500+Math.random()*3200,6,.7,.14+Math.random()*.2,'bandpass',1,Math.random()*.18)};
  const door=()=>{burst(180,1,.9,.25,'lowpass',1);burst(900,4,.3,.12,'bandpass',1,.08)};
  const slap=()=>burst(700,2,.35,.1,'bandpass',1);
  // 叫び声：のこぎり波＋母音の共鳴。word=0で意味のない叫び、1に近いほど声らしく静か
  function scream({vol=.5,len=1.6,word=0,pitch=430,far=0}={}){if(!ac)return;
    const t=ac.currentTime,v=gain(0);v.connect(Snd.rev);
    v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(vol,t+.08+word*.25);v.gain.setValueAtTime(vol,t+len*.6);v.gain.exponentialRampToValueAtTime(.0001,t+len);
    const bus=filt('lowpass',far?900:5200-word*3000,.3,v);
    const f=[filt('bandpass',780,7,bus),filt('bandpass',1250,9,bus),filt('bandpass',2700,9,bus)];
    const vow=word?[[780,1250],[420,900],[300,2200],[480,1900]]:[[820,1300],[950,1500],[700,1150],[880,1400]];
    vow.forEach(([a,b],i)=>{f[0].frequency.linearRampToValueAtTime(a,t+len*(i+1)/4);f[1].frequency.linearRampToValueAtTime(b,t+len*(i+1)/4)});
    for(const det of word>.6?[0]:[0,19,-31]){const o=ac.createOscillator();o.type='sawtooth';o.detune.value=det;
      o.frequency.setValueAtTime(pitch*.75,t);o.frequency.linearRampToValueAtTime(pitch,t+.18);
      for(let x=.2;x<len;x+=.06)o.frequency.linearRampToValueAtTime(pitch*(1-.3*x/len)*(1+(Math.random()-.5)*(1-word)*.22),t+x);
      f.forEach(n=>o.connect(n));o.start(t);o.stop(t+len)}
    const n=ac.createBufferSource();n.buffer=noise;n.connect(gain(.5*(1-word*.7),f[1]));n.start(t);n.stop(t+len)}
  // 子守唄（この試作用に作った短い旋律）
  function lullaby(wrong){if(!ac)return;const m=[64,67,69,67,64,62,wrong?63:60,62,64];
    m.forEach((k,i)=>{const t=ac.currentTime+i*.52,o=ac.createOscillator(),v=gain(0);v.connect(Snd.rev);o.type='sine';o.frequency.value=440*Math.pow(2,(k-57)/12)*.5;
      v.gain.linearRampToValueAtTime(0,t);v.gain.linearRampToValueAtTime(.12,t+.08);v.gain.linearRampToValueAtTime(0,t+.62);o.connect(v);o.start(t);o.stop(t+.7)})}
  const heart=()=>{burst(70,1,1.1,.14,'lowpass');burst(60,1,.8,.16,'lowpass',0,.2)};
  const breath=()=>burst(1100,.8,.1,.7);
  // 鳴り続ける音：loop(名前, 音量)
  function make(name){
    const g=gain(0);const N=(type,f,q,v)=>{const s=ac.createBufferSource();s.buffer=noise;s.loop=true;s.connect(filt(type,f,q,gain(v,g)));s.start()};
    const O=(type,f,v)=>{const o=ac.createOscillator();o.type=type;o.frequency.value=f;o.connect(gain(v,g));o.start();return o};
    if(name==='hum'){O('triangle',100,.5);O('triangle',200,.3);O('triangle',300,.15)}
    if(name==='wind'){N('lowpass',260,.5,1)}
    if(name==='drone'){O('sawtooth',41,.25);O('sine',43.5,.6);O('sine',61.3,.4);N('bandpass',180,3,.5)}
    if(name==='siren'){const o=O('sine',770,.5),l=ac.createOscillator(),lg=ac.createGain();l.type='square';l.frequency.value=.38;lg.gain.value=95;l.connect(lg).connect(o.frequency);l.start()}
    if(name==='static'){N('highpass',2400,.4,.5);N('bandpass',900,.5,.3)}
    if(name==='room'){N('lowpass',420,.4,.5)}
    const SL={rain:['rain',2],rumble:['train',.5]}[name];if(SL&&sb[SL[0]]){const b=ac.createBufferSource();b.buffer=sb[SL[0]];b.loop=true;b.connect(gain(SL[1],g));b.start();return g}
    if(name==='rain'){N('highpass',1500,.3,.35);N('lowpass',700,.4,.5);N('bandpass',3800,.6,.12)}
    if(name==='street'){N('lowpass',240,.5,.6);N('bandpass',900,.4,.05)}
    if(name==='rumble'){N('lowpass',110,.8,1.2);N('bandpass',520,1,.12)}
    return g}
  function loop(name,v,time=.6){if(!ac)return;const g=loops[name]||(loops[name]=make(name));g.gain.cancelScheduledValues(ac.currentTime);g.gain.setTargetAtTime(v,ac.currentTime,time/3)}
  const quiet=(t=.1)=>Object.keys(loops).forEach(k=>loop(k,0,t));
  // ---- 戦いの音 ----
  const tone=(type,f0,f1,v,len,wet=0,delay=0)=>{const t=ac.currentTime+delay,o=ac.createOscillator(),g=gain(0);if(wet)g.connect(Snd.rev);o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+len);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);o.start(t);o.stop(t+len)};
  const act={
    swing(v=.5){burst(900,1.1,v*.5,.16);burst(2400,1.5,v*.2,.1,'bandpass',0,.03)},
    hit(big){burst(big?150:210,1,big?1.5:1,.16,'lowpass');burst(1300,2,.5,.08);tone('triangle',big?150:210,50,big?.6:.4,.16)},
    clang(){for(const f of [1870,2790,4130])tone('triangle',f,f*.985,.14,.5,1);burst(4200,5,.4,.06)},
    hurt(){tone('sawtooth',210,60,.4,.3);burst(300,1,1.2,.2,'lowpass')},
    jump(){burst(520,1,.16,.1)},dodge(){burst(700,.7,.35,.22)},
    perfect(){for(const [f,d] of [[880,0],[1319,.05],[1760,.1]])tone('sine',f,f,.18,.6,1,d)},
    solid(){tone('sine',330,660,.16,.22,1);burst(3000,4,.12,.12)},
    vanish(){burst(1500,.6,.4,.6,'bandpass',1);tone('sine',420,70,.25,.6,1)},
    slam(){burst(90,1,2,.35,'lowpass');burst(500,1,.6,.18);tone('sine',90,32,.9,.4)},
    bell(v=.4){for(const d of [0,.13]){tone('sine',2350,2340,v*.3,.9,1,d);tone('sine',3530,3520,v*.14,.6,1,d);tone('triangle',1180,1175,v*.08,.5,1,d)}},   // 自転車のベル
    train(){burst(120,.8,.7,3.2,'lowpass');burst(420,1.5,.25,3,'bandpass');for(let i=0;i<10;i++)burst(900,4,.12,.08,'bandpass',0,i*.3)},
    call(v=.1){tone('square',988,988,v*.35,.16,1);tone('square',784,784,v*.35,.2,1,.17)},   // ナースコール
    saw(len=6){act.sawOff();const t=ac.currentTime,g=gain(0),o=ac.createOscillator(),f=filt('bandpass',2600,4,g);o.type='sawtooth';o.frequency.setValueAtTime(90,t);o.frequency.linearRampToValueAtTime(230,t+len);g.gain.linearRampToValueAtTime(.02,t+.5);g.gain.linearRampToValueAtTime(.32,t+len);g.gain.linearRampToValueAtTime(0,t+len+1.2);o.connect(f);o.start(t);o.stop(t+len+1.3);act.sw=g},
    sawOff(){if(act.sw){act.sw.gain.cancelScheduledValues(ac.currentTime);act.sw.gain.setTargetAtTime(0,ac.currentTime,.05);act.sw=null}},
    crunch(){for(let i=0;i<4;i++)burst(1500+i*420,3,.55-i*.08,.035,'bandpass',0,i*.045);burst(240,1,.8,.12,'lowpass')},   // 骨の鳴る音
    stagger(){tone('sawtooth',160,40,.35,.9,1);burst(800,1,.6,.5,'bandpass',1)},
    pick(){tone('sine',660,660,.13,.18,1);tone('sine',990,990,.13,.3,1,.09)},
    ring(on){if(on){for(let i=0;i<9;i++)for(const f of [1480,1870])tone('triangle',f,f,.035,.07,1,i*.07)}else burst(1200,3,.4,.06)},
    shard(){burst(3600,5,.35,.12,'bandpass',1)},splash(){burst(700,.5,.9,.5,'bandpass',1);burst(250,.7,.8,.4,'lowpass')},
    wail(len=1.8){scream({vol:.28,len,word:.5,pitch:250})},gust(){const t=ac.currentTime,g=gain(0),s=ac.createBufferSource();g.gain.linearRampToValueAtTime(0,t);g.gain.linearRampToValueAtTime(.7,t+.9);g.gain.linearRampToValueAtTime(0,t+3.6);s.buffer=noise;s.loop=true;s.connect(filt('bandpass',420,.8,g));s.start();s.stop(t+3.7)},
    note(k,v=.1,len=.7){const f=440*Math.pow(2,(k-69)/12);tone('triangle',f,f*.999,v,len,1);tone('square',f,f,v*.12,len*.6)},
    quack(r=1){for(const d of [0,.13])tone('sawtooth',720*r,430*r,.16,.11,0,d);burst(1500*r,5,.35,.1)},
    meow(r=1){const t=ac.currentTime,o=ac.createOscillator(),g=gain(0),f=filt('bandpass',1300*r,3,g);g.connect(Snd.rev);o.type='sawtooth';o.frequency.setValueAtTime(430*r,t);o.frequency.linearRampToValueAtTime(690*r,t+.16);o.frequency.linearRampToValueAtTime(390*r,t+.62);f.frequency.linearRampToValueAtTime(2100*r,t+.2);f.frequency.linearRampToValueAtTime(800*r,t+.6);g.gain.linearRampToValueAtTime(0,t);g.gain.linearRampToValueAtTime(.38,t+.08);g.gain.linearRampToValueAtTime(0,t+.64);o.connect(f);o.start(t);o.stop(t+.66)},
    applause(len=2){for(let i=0;i<len*55;i++)burst(900+Math.random()*1500,1.6,.16*Math.random(),.05,'bandpass',0,Math.random()*len)},
    buzzer(){tone('square',148,146,.2,1.3);tone('square',151,149,.16,1.3)},horn2(){for(const [f,d] of [[784,0],[988,.16],[1175,.32]])tone('square',f,f,.05,.2,1,d)},
    horn(){for(const f of [392,415])tone('square',f,f*.97,.1,.5,1)}};
  // ---- 曲：都節音階と太鼓を、面ごとに組み替えてその場で鳴らす ----
  let mu=null;const SC=[0,1,5,7,8,12,13,17];
  // 面の曲（bgm/sN.mp3、ElevenLabs）。ボス戦以外はこちら。読み込みは、その面に入ったときに。終わりと始まりを重ねてつなぐ
  const BGM=[2,3,4,5,6,7,8,9,10,11,'title'],bg={},bgp={},BV={9:.4,10:.32,title:.5};
  function bgmLoad(n){return bgp[n]||(bgp[n]=fetch('bgm/'+(n==='title'?'title':'s'+n)+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>new Promise((ok,ng)=>ac.decodeAudioData(b,ok,ng))).then(d=>bg[n]=d).catch(()=>null))}
  function track(me,buf,vol){const X=4;let next=ac.currentTime+.05,first=true;const go=()=>{if(mu!==me)return;
      while(next<ac.currentTime+1.5){const s=ac.createBufferSource(),v=ac.createGain(),t=next,d=buf.duration;s.buffer=buf;s.connect(v).connect(me.g);
        v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(vol,t+(first?2.5:X));v.gain.setValueAtTime(vol,t+d-X);v.gain.linearRampToValueAtTime(0,t+d);s.start(t);s.stop(t+d+.1);(me.src||(me.src=[])).push(s);first=false;next=t+d-X}};
    go();me.id=setInterval(go,500)}
  function music(n,boss){if(!ac)return;if(mu){const m=mu;mu=null;clearInterval(m.id);m.g.gain.setTargetAtTime(0,ac.currentTime,.25);setTimeout(()=>m.src?.forEach(s=>{try{s.stop()}catch(e){}}),1500)}if(!n)return;
    if(!boss&&BGM.includes(n)){const g=gain(1),me=mu={g};const v=BV[n]??.55;if(bg[n])track(me,bg[n],v);else bgmLoad(n).then(b=>{if(b&&mu===me)track(me,b,v)});return}
    const g=gain(0);g.gain.setTargetAtTime(boss?.75:.5,ac.currentTime,.5);const wet=ac.createGain();wet.gain.value=.5;g.connect(wet).connect(Snd.rev);
    let seed=n*97+(boss?31:0);const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
    const root=[0,0,38,36,41,39,37,43,34,0,33,40][n],bpm=(boss?[0,0,124,108,100,132,118,128,122,0,138,126]:[0,0,84,72,76,92,80,104,78,0,60,88])[n],sp=60/bpm/4;
    const mel=Array.from({length:32},()=>rnd()<(boss?.42:.2)?SC[Math.floor(rnd()*SC.length)]:null),bass=Array.from({length:4},()=>[0,0,1,-4][Math.floor(rnd()*4)]);
    const dr=Array.from({length:16},(_,i)=>i%8===0?1:boss?(i%4===2?.6:rnd()<.3?.35:0):(i===10&&rnd()<.6?.5:0));
    const me=mu={g};let step=0,at=ac.currentTime+.15;const hz=k=>440*Math.pow(2,(k-69)/12);
    const O=(type,f,v,t,len,dest)=>{const o=ac.createOscillator(),q=ac.createGain();o.type=type;o.frequency.value=f;q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(q).connect(dest||g);o.start(t);o.stop(t+len);return o};
    const lp=filt('lowpass',boss?520:300,1,g);
    const tick=()=>{if(ac.state!=='running'){at=Math.max(at,ac.currentTime+.1);return}if(at<ac.currentTime-.3)at=ac.currentTime+.05;while(at<ac.currentTime+.3){const b=step%16,bar=Math.floor(step/16);
        const d=dr[b];if(d){const o=O('sine',120,.9*d,at,.32);o.frequency.setValueAtTime(130,at);o.frequency.exponentialRampToValueAtTime(44,at+.2)}
        if(boss&&b%4===2){const s=ac.createBufferSource(),q=ac.createGain();s.buffer=noise;q.gain.setValueAtTime(.16,at);q.gain.exponentialRampToValueAtTime(.0001,at+.05);s.connect(q);q.connect(filt('highpass',5200,.5,g));s.start(at,rnd());s.stop(at+.06)}
        if(b===0||boss&&b%4===0){O('sawtooth',hz(root+bass[bar%4]),boss?.3:.22,at,boss?sp*3.6:sp*15,lp)}
        const m=mel[(step+(bar%4===3?5:0))%32];if(m!=null){const f=hz(root+24+m);O('triangle',f,.17,at,.9);O('sine',f*2.003,.06,at,.5)}
        step++;at+=sp}};me.id=setInterval(tick,90);tick()}
  // ---- オープニングの音 ----
  // 受話器の向こうで、ぐちぐち言う声：電話の帯域にしぼった、言葉にならない早口。stop() で切る
  function gripe(vol=.5){if(!ac)return()=>{};const v=gain(0),band=filt('bandpass',1300,.7,filt('highpass',380,.7,v)),o=ac.createOscillator(),F=[filt('bandpass',700,5,band),filt('bandpass',1200,6,band),filt('bandpass',2500,7,band)];
    o.type='sawtooth';o.frequency.value=125;F.forEach(f=>o.connect(f));o.start();let t=ac.currentTime+.05,end=false;
    const plan=()=>{if(end)return;while(t<ac.currentTime+1.2){const pause=Math.random()<.12,len=pause?.25+Math.random()*.35:.07+Math.random()*.12;
      if(!pause){const p=110+Math.random()*55+(Math.random()<.15?45:0);o.frequency.setValueAtTime(p,t);o.frequency.linearRampToValueAtTime(p*(.85+Math.random()*.2),t+len);
        v.gain.setTargetAtTime(vol*(.6+Math.random()*.4),t,.012);v.gain.setTargetAtTime(vol*.08,t+len*.7,.02);
        const fm=[[700,1200],[400,2200],[600,1000],[300,2400],[500,1700]][Math.floor(Math.random()*5)];F[0].frequency.setValueAtTime(fm[0],t);F[1].frequency.setValueAtTime(fm[1],t)}
      else v.gain.setTargetAtTime(0,t,.03);t+=len}};
    plan();const id=setInterval(plan,400);
    return()=>{end=true;clearInterval(id);v.gain.cancelScheduledValues(ac.currentTime);v.gain.setTargetAtTime(0,ac.currentTime,.02);setTimeout(()=>o.stop(),300)}}
  const opfx={
    busy:()=>{for(let i=0;i<4;i++)tone('sine',400,400,.07,.45,0,.15+i*1)},          // ツー、ツー
    kid:()=>scream({vol:.05,len:.35+Math.random()*.4,word:1,pitch:650+Math.random()*350,far:1}),
    thunder:()=>{burst(70,.7,.9,3.5,'lowpass',1);burst(160,1,.5,1.6,'lowpass',1,.15)},
    rail:()=>{burst(300,2,.5,.09,'bandpass',0);burst(300,2,.45,.09,'bandpass',0,.13)},   // ガタン、ゴトン
    boom:()=>{tone('sine',80,26,1,3.2);burst(60,.8,.9,2.4,'lowpass',1)},
    paper:()=>burst(2600,1.5,.12,.25,'bandpass',1),
    hang:()=>{burst(500,3,.6,.06,'bandpass');burst(1800,4,.25,.05,'bandpass',0,.02)}};
  const duck=on=>{if(out)out.gain.setTargetAtTime(on?.12:.8,ac.currentTime,.1)};
  const api={music,ready:()=>!!ac,bgmState:()=>mu?(mu.src?mu.src.length:0):-1,bgmLoad:n=>ac&&BGM.includes(n)&&bgmLoad(n),duck,gripe,op:opfx,sfx,has:n=>!!sb[n],...act,probe:n=>vb[n]?{sec:+vb[n].duration.toFixed(2),peak:+vb[n].getChannelData(0).reduce((a,b)=>Math.max(a,Math.abs(b)),0).toFixed(2)}:null,voice,hush,init,on,step,knock,click,crash,door,slap,scream,lullaby,heart,breath,loop,quiet,state:()=>ac&&ac.state};
  for(const k of [...Object.keys(act),'hush','step','knock','click','crash','door','slap','scream','lullaby','heart','breath']){const f=api[k];api[k]=(...a)=>{if(ac)f(...a)}}
  return api;
})();
