// ==== 朝の403号室（娘とおばあちゃん） ====
// お父さんは声の向こうに行ったまま。朝は娘を動かす。テレビのニュースが、前の夜にお父さんが気づいてあげた人のことを伝え、娘の絵に一人ずつ描き足される。
const GIRL_NAME='';   // 娘の名前（決まったら入れる。空なら名前で呼ばない）
const gname=()=>GIRL_NAME?GIRL_NAME+'ちゃん':'';
SC.morning={...SC.living,bg:'bg_morning'};
const LM={tv:1270,kitchen:430,draw:900,table:848,door:175};
// k：何回目の朝か（1〜4）
const MORN={
  1:{tv:['『けさ、大久保第三団地の一室で、親子とみられる二人の遺体が見つかりました』','『母親は、数年前に亡くなっていたとみられます。近所の人は「息子さんがいたとは知らなかった」と話しています』'],
     girl:'……おとうさんが、みつけてあげたんだ。',
     gm:['おとなりさんだってねえ。……テレビ、消しなさい。','お父さん、まだ帰ってこないね。会社にも、来ていないんだって。'],
     draw:'おとなりの、おじさん。かいてあげる。'},
  2:{tv:['『団地の受水槽の点検で、ひと月前から行方の分からなかった女性が見つかりました』','『また、駅前通りで亡くなった女性の部屋から、幼い女の子が保護されました。女の子は、押し入れの中で無事でした』'],
     girl:'……よかった。もう、かくれなくていいんだ。',
     gm:['お父さんの会社から、また電話があったよ。','……どこに行ったんだろうねえ。ごはんは、ちゃんと食べてるのかね。'],
     draw:'みずの、おねえさん。かさの、おばさんと、女の子。'},
  3:{tv:['『去年、高架下で起きたひき逃げ事件について、警察は捜査をやり直すことを決めました』','『先日、民家の屋根の上で助けを求めていた男性は、手当てを受けて、話ができるまでに回復しました。近所の人が、毎日お見舞いに来ているということです』'],
     girl:'……あのひと、もう、ひとりじゃないね。',
     gm:['電話の線、だれが抜いたの？','……ちゃんと、つないでおくからね。お父さんから、かかってくるかもしれないから。'],
     draw:'じてんしゃの、おじさん。やねの、おじさん。'},
  4:{tv:['『取り壊された駅前の劇場の跡地で、昔、亡くなった女優をしのぶ会が開かれました』','『市民病院は、夜の看護師を増やすと発表しました』'],
     girl:'……もうすぐ、だね。',
     gm:['きょうは、茶碗を三つ出しておこうかね。','……なんでだろうね。そうしたほうが、いい気がするんだよ。'],
     draw:'ぶたいの、おねえさん。……おかあさんも、もうすこしで、かえってくる。'}};
async function morning(k,next){
  const e=epoch;tip.textContent='読み込み中……';await R.load('story');if(e!==epoch)throw CANCEL;tip.textContent='';
  reset('morning');const s=G.s,M=MORN[k];G.check=()=>morning(k,next);
  G.p={...G.p,who:'girl',x:1060,dir:-1,show:true};G.amb=.78;G.tint=[1.04,1.02,.97];G.lights=[{x:1420,y:420,r:900,i:.7,c:[1,1,.95]}];
  G.gm={pose:'gm_back',x:LM.kitchen,dir:1,h:Math.round(s.h*.8)};
  Snd.loop('room',.03);await caption('朝',1.8);await fade(1,1.4);
  G.lock=false;let tv=false,gm=false,dr=false;
  const a=spot(LM.tv,'テレビを見る',async()=>{drop(a);tv=true;await say(...M.tv,M.girl)},{y:520});
  const b=spot(LM.kitchen+130,'おばあちゃん',async()=>{drop(b);gm=true;G.gm.pose='gm_talk';G.gm.dir=-1;await say(...M.gm.map((t,i)=>i===0&&gname()?gname()+'、'+t:t));G.gm.pose='gm_back';G.gm.dir=1},{y:470});
  const c=spot(LM.draw,'絵を描く',async()=>{drop(c);dr=true;G.p.pose='girl_draw';await wait(.8);await look('morn'+k,M.draw);unlook();G.p.pose=null},{y:585});
  await until(()=>tv&&gm&&dr&&!G.lock);G.lock=true;await wait(.6);
  await say(k===4?'……いってらっしゃい、おとうさん。':'……きょうも、よるが、くる。');
  await fade(0,1.6);G.gm=null;play(next)}
