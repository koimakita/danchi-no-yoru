// ==== 起動 ====
const SCENES=[living,balcony,night,corridor,ending],NAMES=['四〇三号室','隣の部屋','地下の受水槽','路上の女','瓦の海','廃劇場','給水塔','さかさの四〇三号室'];
// スマホの画面の拡大を止める。iPhoneは user-scalable=no を無視するので、指の動きのほうで止める
const VV=window.visualViewport,zoomed=()=>!!VV&&VV.scale>1.01;
for(const t of ['gesturestart','gesturechange','gestureend','dblclick'])document.addEventListener(t,e=>{if(!zoomed())e.preventDefault()},{passive:false});   // もう拡大されているときは、指で戻せるように止めない
for(const t of ['touchstart','touchmove','touchend'])document.addEventListener(t,e=>{   // 題名などのボタンは、一本指なら普通に押せるまま
  if(e.cancelable&&!zoomed()&&(e.touches.length>1||!e.target.closest?.('button')||e.target.closest('#pad')))e.preventDefault()},{passive:false});
// それでも拡大されたら、倍率の指定を入れ直して等倍へ戻す
let unz=0;function unzoom(){if(!zoomed()||unz)return;const m=document.querySelector('meta[name=viewport]'),c=m.content;unz=1;m.content=c.replace('initial-scale=1,','initial-scale=1.0001,');setTimeout(()=>{m.content=c;scrollTo(0,0);unz=0;fit()},120)}
function fit(){const z=zoomed(),d=document.documentElement,iw=z?d.clientWidth:innerWidth,ih=z?d.clientHeight:innerHeight;   // 拡大中の innerWidth は縮んだ値になる
  const c=matchMedia('(pointer:coarse)').matches&&ih>iw;const w=Math.min(iw,ih*VW/VH),st=$('stage').style;st.width=w+'px';st.height=w*VH/VW+'px';st.top=c?'38%':'50%'}
addEventListener('resize',fit);addEventListener('orientationchange',()=>{fit();setTimeout(fit,350)});VV?.addEventListener('resize',()=>{fit();unzoom()});fit();
let last=0,raf=0;
function frame(now){if(!G.run)return;const dt=Math.min(.05,(now-last)/1000);last=now;
  if(!G.pause){for(let i=0;i<(G.speed||1);i++)update(dt);draw()}raf=requestAnimationFrame(frame)}
// 題名画面の曲：ブラウザは一度触るまで音を出せないので、触ったときに鳴らしはじめる（止まっていたら、触るたびに起こし直す）（今は、幕間と最終夜の曲をつないだ仮の曲）
{const go=()=>{if(ui.hidden)return;Snd.init();if(Snd.bgmState()<0)Snd.music('title')};for(const e of ['pointerdown','pointerup','touchend','click','keydown'])addEventListener(e,go,{capture:true})}   // スマホは指を離したとき（pointerup・touchend）でないと音を出せない
function start(fn){Snd.music(null);const o=G||{};cancelAnimationFrame(raf);G={t:o.t||0,run:true,speed:o.speed,auto:o.auto,god:o.god,fails:0};ui.hidden=true;$('pausebtn').hidden=false;tapped=false;Snd.init();last=performance.now();play(fn);raf=requestAnimationFrame(frame)}
const story=(fn,op)=>async()=>{const e=epoch;tip.textContent='読み込み中……';const ld=Promise.all([R.load('story'),R.load('left1')]);if(op){tip.textContent='';await Opening.play()}await ld;if(e!==epoch)throw CANCEL;tip.textContent='';play(fn)};   // op：はじめから遊ぶときは、オープニングを見せる
const stageFn=n=>n===1?story(living):n===9?runMemory:n===10?runHospital:n===11?()=>runStage(11):()=>runStage(n);
// ---- 題名の画面 ----
const ALL_OPEN=true;   // 制作中は、どの面からでも遊べる。完成したら false にして、順番に進まないと開かないようにする
function title(msg){if(Snd.ready())Snd.music('title');Act.hud(false);$('menu').hidden=false;$('pause').hidden=true;$('opts').hidden=true;$('pausebtn').hidden=true;ui.hidden=false;const c=Save.d.clear,b=$('menu');b.innerHTML='';if(msg)$('msg').textContent=msg;
  const add=(t,fn,cl='')=>{const q=document.createElement('button');q.innerHTML=t;q.className=cl;q.onclick=fn;b.append(q);return q};
  const mm=c===4&&!Save.d.memo,bb=c===4&&Save.d.memo&&!Save.d.bell,hh=c===6&&!Save.d.hosp,nx=bb?11:hh?10:c+1;   // 幕間の手前で止めていたら、そこから
  if(mm)add('つづきから<small>幕間</small>',()=>start(runMemory),'main');
  else if(c>0&&c<8)add('つづきから<small>第'+nth(nx)+'夜</small>',()=>start(stageFn(nx)),'main');
  add(c>0?'はじめから':'はじめる',()=>start(story(living,true)),c>0&&c<8?'':'main');
  add('オープニングを見る',()=>start(async()=>{await Opening.play();quitToTitle()}));
  if(c<1&&!ALL_OPEN)add('戦いから始める　第二夜',()=>start(stageFn(2)));
  if(c>0||ALL_OPEN)add('ステージを選ぶ',()=>{b.hidden=true;$('sel').hidden=false;$('sel').querySelector('button:not(:disabled)')?.focus()});
  add('設定',()=>opts(()=>title()));
  const g=$('sel');g.innerHTML='';g.hidden=true;   // 面えらびは「ステージを選ぶ」の先
  if(c>0||ALL_OPEN)for(const n of ORDER){const q=document.createElement('button'),ok=ALL_OPEN||(n===10?c>=6:n===7?c>=7||c===6&&Save.d.hosp:n===11?c>=5||c===4&&Save.d.memo:n===5?c>=5||c===4&&Save.d.bell:n<=c+1);q.disabled=!ok;q.innerHTML=ok?`<small>第${nth(n)}夜${Save.d.diary.includes(n)?'　◆':''}</small>${n===10?'夜間病棟':n===11?'ベルの鳴る道':NAMES[n-1]}`:'<small>　</small>――';q.onclick=()=>start(stageFn(n));g.append(q);if(n===4&&(c>=4||ALL_OPEN)){const m=document.createElement('button');m.innerHTML='<small>幕間</small>押し入れ';m.onclick=()=>start(runMemory);g.append(m)}}
  {const q=document.createElement('button');q.textContent='もどる';q.className='back';q.onclick=()=>{g.hidden=true;b.hidden=false;b.firstChild.focus()};g.append(q)}
  $('log').textContent=c>0?`妻の日記　${Save.d.diary.length}／9${Save.d.left.length?`　　寄り道　${Save.d.left.length}／${Object.keys(LEFT).length+1}`:''}`:''}
// ---- 一時停止 ----
// 序章・朝の場面・戦いの夜の、どこでも止められる（オープニングと題名の画面では出ない）
function pause(on){if(!G.run||!ui.hidden||(on&&!$('pick').hidden))return;G.pause=on;$('pause').hidden=!on;if(!on)$('opts').hidden=true;$('retry').hidden=!G.act;Snd.duck(on);if(on)$('resume').focus()}
$('pausebtn').onclick=()=>pause(true);$('resume').onclick=()=>pause(false);$('optbtn').onclick=()=>opts(()=>$('optbtn').focus());
// ---- 設定 ----
function opts(back){const b=$('opts');b.innerHTML='<p class="ttl">設定</p>';
  const row=(name,val,note,fn)=>{const q=document.createElement('button');q.innerHTML=`${name}：${val}<small>${note}</small>`;q.onclick=()=>{fn();opts(back);b.querySelectorAll('button')[[...b.children].indexOf(q)-1]?.focus()};b.append(q)};
  row('むずかしさ',['平易','尋常','至難','狂気'][Save.d.diff],['へいい。やさしい。体力が多く、ボスが弱くなり、倒し方の手がかりが出る','じんじょう。ふつう','しなん。むずかしい。体力が少なく、敵もボスも倒れにくく、闇も速い','きょうき。体力は二つ。何もかもが、こちらを殺しにくる'][Save.d.diff],()=>{Save.d.diff=(Save.d.diff+1)%4;Save.d.easy=Save.d.diff===0;Save.put()});
  const M={once:'はじめだけ',all:'いつも',off:'出さない'},nx={once:'all',all:'off',off:'once'};
  row('操作の説明',M[Save.d.tipMode||'once'],'',()=>{Save.d.tipMode=nx[Save.d.tipMode||'once'];Save.put()});
  row('文字',Save.d.kyu?'旧字体':'今の字','',()=>KYU.set(!Save.d.kyu));
  const k=document.createElement('p');k.className='keys';k.innerHTML='操作　移動 ← →　跳ぶ・調べる スペース　殴る Z　照らす X　かわす C<br>スマホは横向きがおすすめです。ゲームパッドも使えます。';
  const c=document.createElement('button');c.textContent='もどる';c.id='optback';c.onclick=()=>{b.hidden=true;back()};b.append(c,k);b.hidden=false;b.querySelector('button').focus()}
$('retry').onclick=()=>{const A=G.act;pause(false);play(()=>runStage(A.n,A.cp,true))};
const quitToTitle=()=>{play(async()=>{});G.run=false;G.act=null;Snd.quiet(.1);Snd.music(null);title()};
$('quit').onclick=()=>{pause(false);quitToTitle()};   // タイトルにもどる
addEventListener('keydown',e=>{if(e.key!=='Escape'&&e.key!=='p')return;if(!$('opts').hidden){$('optback').click();return}pause(!G.pause)});
addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});
G={t:0};
if(!R.ok)$('msg').textContent='このブラウザではWebGLが使えないため、表示できません。';
else try{R.init();title();const q=new URLSearchParams(location.search),n=+q.get('stage'),sc=+q.get('scene');   // ?stage=1〜10、1面の途中は ?scene=1〜5
  if(n>=1&&n<=11||sc)$('menu').firstChild.onclick=()=>start(sc?story(SCENES[clamp(sc,1,5)-1]):stageFn(n))}
catch(e){$('msg').textContent='表示できませんでした：'+(e.message||e);console.error(e)}
addEventListener('unhandledrejection',e=>{if(e.reason!==CANCEL&&e.reason?.message){tip.textContent=e.reason.message}});
