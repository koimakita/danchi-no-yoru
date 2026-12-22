// ==== 旧字体の表示 ====
// セリフは今の字のまま持っておき、画面に出る直前に旧字体へ置き換える（仮名遣いは変えない）。
// 画面の文字（DOM）と、canvas に描く文字の両方に効く。Save.d.kyu で切り替え。
const KYU=(()=>{
  const N='亜悪圧囲医為壱隠栄営衛駅円塩縁艶応欧殴桜奥横温穏仮価画会壊懐絵拡殻覚学岳楽渇巻陥勧寛関歓観気既帰亀偽戯犠旧拠挙峡挟狭暁区駆勲径茎恵渓経継蛍軽鶏芸撃研県倹剣険圏検献権顕験厳効広恒鉱号国黒済砕斎剤雑参惨桟蚕賛残糸歯児辞湿実写釈寿収従渋獣縦粛処緒叙奨将焼称証乗浄剰畳縄壌嬢譲醸触嘱寝慎真尽図粋酔穂随髄枢数瀬声斉静窃摂専浅戦践銭潜繊禅双争壮荘捜挿巣装総騒増即属続堕対体帯滞台滝択沢担単胆団断弾遅痴虫昼鋳庁徴聴勅鎮逓鉄点転伝灯当党盗稲闘徳独読届弐悩脳廃拝売麦発髪抜蛮秘浜瓶仏払併並辺変舗歩宝豊没翻毎万満黙弥訳薬予余与誉揺様謡来頼乱覧竜両猟緑塁涙励礼隷霊齢恋炉労郎楼録湾黄晩概戻状携頬姫渉缶',
        O='亞惡壓圍醫爲壹隱榮營衞驛圓鹽緣艷應歐毆櫻奧橫溫穩假價畫會壞懷繪擴殼覺學嶽樂渴卷陷勸寬關歡觀氣旣歸龜僞戲犧舊據擧峽挾狹曉區驅勳徑莖惠溪經繼螢輕鷄藝擊硏縣儉劍險圈檢獻權顯驗嚴效廣恆鑛號國黑濟碎齋劑雜參慘棧蠶贊殘絲齒兒辭濕實寫釋壽收從澁獸縱肅處緖敍奬將燒稱證乘淨剩疊繩壤孃讓釀觸囑寢愼眞盡圖粹醉穗隨髓樞數瀨聲齊靜竊攝專淺戰踐錢潛纖禪雙爭壯莊搜插巢裝總騷增卽屬續墮對體帶滯臺瀧擇澤擔單膽團斷彈遲癡蟲晝鑄廳徵聽敕鎭遞鐵點轉傳燈當黨盜稻鬪德獨讀屆貳惱腦廢拜賣麥發髮拔蠻祕濱甁佛拂倂竝邊變舖步寶豐沒飜每萬滿默彌譯藥豫餘與譽搖樣謠來賴亂覽龍兩獵綠壘淚勵禮隸靈齡戀爐勞郞樓錄灣黃晚槪戾狀攜頰姬涉罐';
  const F={},B={};[...N].forEach((c,i)=>{const o=[...O][i];F[c]=o;B[o]=c});
  // 一字では決まらないもの（語で決める）
  const W=[['台風','颱風'],['弁当','辨當'],['弁護','辯護'],['花弁','花瓣'],['弁','辨'],['欠','缺']];
  const fwd=s=>{for(const [a,b] of W)if(s.includes(a))s=s.split(a).join(b);let r='';for(const c of s)r+=F[c]||c;return r};
  const back=s=>{for(const [a,b] of W)if(s.includes(b))s=s.split(b).join(a);let r='';for(const c of s)r+=B[c]||c;return r};
  const on=()=>!!(typeof Save!=='undefined'&&Save.d.kyu);
  const conv=s=>on()&&typeof s==='string'?fwd(s):s;
  // 画面の文字：変わった所だけ置き換える
  const walk=(n,f)=>{if(n.nodeType===3){const t=f(n.data);if(t!==n.data)n.data=t;return}if(n.nodeName==='SCRIPT'||n.nodeName==='STYLE')return;for(const c of n.childNodes)walk(c,f)};
  new MutationObserver(ms=>{if(!on())return;for(const m of ms){if(m.type==='characterData')walk(m.target,fwd);else for(const n of m.addedNodes)walk(n,fwd)}})
    .observe(document.documentElement,{subtree:true,childList:true,characterData:true});
  // canvas に描く文字
  const P=CanvasRenderingContext2D.prototype;for(const k of ['fillText','strokeText','measureText']){const f=P[k];P[k]=function(s,...a){return f.call(this,conv(s),...a)}}
  if(on())walk(document.body,fwd);
  return {conv,set(v){Save.d.kyu=!!v;Save.put();walk(document.body,v?fwd:back);document.title=v?fwd(document.title):back(document.title)},fwd,back};
})();
