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
    const cv=ac.createConvolver();cv.buffer=ir;const wet=ac.createGain();wet.gain.value=.5;Snd.rev=cv;cv.connect(wet).connect(out);decode();
  }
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
    if(name==='room'){N('lowpass',420,.4,.5)}
    return g}
  function loop(name,v,time=.6){if(!ac)return;const g=loops[name]||(loops[name]=make(name));g.gain.cancelScheduledValues(ac.currentTime);g.gain.setTargetAtTime(v,ac.currentTime,time/3)}
  const quiet=(t=.1)=>Object.keys(loops).forEach(k=>loop(k,0,t));
  const api={probe:n=>vb[n]?{sec:+vb[n].duration.toFixed(2),peak:+vb[n].getChannelData(0).reduce((a,b)=>Math.max(a,Math.abs(b)),0).toFixed(2)}:null,voice,hush,init,on,step,knock,click,crash,door,slap,scream,lullaby,heart,breath,loop,quiet,state:()=>ac&&ac.state};
  for(const k of ['hush','step','knock','click','crash','door','slap','scream','lullaby','heart','breath']){const f=api[k];api[k]=(...a)=>{if(ac)f(...a)}}
  return api;
})();
