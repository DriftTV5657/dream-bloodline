// Presentation only: no random outcomes, bets, rewards or changes to the career.
const graded=x=>['G1','G2','G3','JpnI','JpnII','JpnIII','地方重賞'].includes(x.grade);
const triples={
 classic:['春のクラシック','若駒ダービー','秋のクラシック'],
 filly:['春季牝馬クラシック','春季牝馬優駿','秋季牝馬クラシック']
};
export const SPEEDS=[0,1,2,4,8];
export function playbackPlan(career,speed=1){
 if(!SPEEDS.includes(speed)||!Array.isArray(career?.races))throw Error('Invalid playback');
 const scale=n=>speed===0?0:Math.round(n/speed);
 const frames=[];
 let g1=0,gradedWins=0,streak=0;const classicWins=new Set(),dirtWins=new Set(),regionalWins=new Map(),adultWins=new Map(),completed=new Set();let localHero=false,upset=false,world=false;const drop=career.summary?.transfers?.find(t=>t.reason.includes('登録抹消'));
 for(const [index,race] of career.races.entries()){
  const win=race.finish===1,firstG1=win&&race.grade==='G1'&&g1===0,firstGraded=win&&graded(race)&&gradedWins===0;
  if(win&&race.grade==='G1'){g1++;streak++;if(race.age===3)classicWins.add(race.name);}else streak=0;
  if(win&&graded(race))gradedWins++;
  if(win&&race.grade==='JpnI'&&race.age===3)dirtWins.add(race.name);
  const crowns=Object.entries(triples).filter(([k,names])=>!completed.has(k)&&names.every(n=>classicWins.has(n))&&(k!=='filly'||career.foal.sex==='F')).map(([k])=>k);
  if(!completed.has('dirt')&&['若駒ダート第一冠','若駒ダート優駿','若駒ダート王座'].every(n=>dirtWins.has(n)))crowns.push('dirt');
  if(win&&race.age===3&&race.grade==='地方重賞'&&race.region){const won=regionalWins.get(race.region)||new Set();won.add(race.name);regionalWins.set(race.region,won);for(const [kind,names] of [['regional',['地区春季三冠','地区初夏三冠','地区秋季三冠']],['south-kanto',['南関東若駒杯','南関東若駒王座','南関東夏季優駿']]])if(!completed.has(kind)&&names.every(n=>won.has(n))&&(kind!=='south-kanto'||race.region==='south-kanto'))crowns.push(kind);}
  if(win&&race.age>=4&&race.grade==='G1'&&race.venue!=='overseas'){
   const won=adultWins.get(race.age)||new Set();won.add(race.name);adultWins.set(race.age,won);
   for(const [kind,names] of [['spring',['春季開幕王座','春季長距離杯','初夏グランプリ']],['autumn',['秋季中距離王座','秋季国際杯','冬季グランプリ']]])if(!completed.has(kind)&&names.every(n=>won.has(n)))crowns.push(kind);
  }
  crowns.forEach(k=>completed.add(k));
  const add=(stage,ms,interactive=false,extra={})=>frames.push({index,stage,ms:scale(ms),interactive,...extra});
  if(!graded(race)||speed===0){add('result',260);continue;}
  add('blackout',300);add('preview',1000);add('gate',650);
  if(['G1','G2','JpnI','JpnII'].includes(race.grade))add('backstretch',700);
  add('cutin',950);add('finishline',600);
  add('push',2200,true);add('result',win?1500:1000);
  if(win)add('celebration',['G1','JpnI'].includes(race.grade)?1800:1000,false,{milestone:firstG1?'firstG1':firstGraded?'firstGraded':'gradedWin',g1});
  for(const crown of crowns)add('crown',2200,false,{crown});
  if(win&&race.margin>=5)add('dominant',1800,false,{margin:race.margin});
  if(win&&['G1','JpnI'].includes(race.grade)){
   if(!localHero&&career.summary?.originAffiliation==='local'&&race.affiliation==='local'&&race.venue==='exchange'){localHero=true;add('hero',2200,false,{kind:'local'});}
   if(!upset&&drop&&race.age*12+race.month>=drop.age*12+drop.month){upset=true;add('hero',2200,false,{kind:'upset'});}
   if(!world&&race.venue==='overseas'){world=true;add('hero',2200,false,{kind:'world'});}
  }
  if(streak>=2)add('streak',1600,false,{streak});
  if(win&&race.grade==='G1'&&g1===5)add('legend',2200,false,{g1});
 }
 if(speed!==0&&career.races.length)frames.push({index:career.races.length-1,stage:'retirement',ms:scale(2200),interactive:false,summary:career.summary});
 return frames;
}
export function frameText(frame,race,foal){
 const surface=race.surface==='turf'?'芝':'ダート';
 switch(frame.stage){
 case 'blackout':return {title:'',sub:'',note:''};
 case 'preview':return {title:'次回予告',sub:race.grade+' — '+(race.displayName||race.name),note:race.age+'歳 '+race.month+'月 / '+(race.track?(race.venue==='overseas'?race.country+'・':'')+race.track+(race.away?'（遠征）':'')+' / ':'')+surface+race.distance+'m'+(race.conditionLabel?' / '+race.conditionLabel:'')};
 case 'gate':return {title:race.incidents?.delay?'出遅れ！':'ゲートオープン',sub:'START',note:race.field+'頭立て / '+race.condition+'馬場'+(race.style?' / '+race.style:'')};
 case 'backstretch':return {title:'勝負の舞台',sub:foal.name,note:race.positions?race.pace+'ペース / 道中 '+race.positions[1]+'番手'+(race.incidents?.unsettled?' / 折り合いを欠く':''):'主戦・騎乗 '+race.jockey+' / '+race.popularity+'番人気'};
 case 'cutin':return {title:'最後の直線へ',sub:foal.name,note:race.positions?'4角付近 '+race.positions[2]+'番手 / '+race.style:race.jockey+' 騎乗 / '+race.popularity+'番人気'};
 case 'finishline':return {title:'ゴール前',sub:'FINISH',note:'結果発表へ'};
 case 'push':return {title:'運命のゴールへ',sub:'PUSH',note:'ボタンで結果を表示（結果は変わりません）'};
 case 'result':return {title:race.finish===1?'優勝！':race.finish+'着',sub:race.displayName||race.name,note:race.grade+' / '+race.jockey+' / '+race.field+'頭立て'+(race.narrative?' / '+race.narrative+' / '+race.marginLabel:'')};
 case 'celebration':return {title:frame.milestone==='firstG1'?'初G1制覇！':frame.milestone==='firstGraded'?'初重賞制覇！':['G1','JpnI'].includes(race.grade)?race.grade+'制覇！':'重賞制覇！',sub:foal.name,note:race.grade+' '+race.name+(frame.g1?' / 通算G1 '+frame.g1+'勝':'')};
 case 'crown':return {title:frame.crown==='spring'?'古馬春三冠達成！':frame.crown==='autumn'?'古馬秋三冠達成！':frame.crown==='regional'?'地区三冠達成！':frame.crown==='south-kanto'?'南関東三冠達成！':frame.crown==='dirt'?'ダート三冠達成！':frame.crown==='filly'?'牝馬三冠達成！':'クラシック三冠達成！',sub:foal.name,note:'架空番組の対象三冠競走をすべて制覇'};
 case 'dominant':return {title:'圧倒的勝利！！',sub:foal.name,note:frame.margin.toFixed(1)+'馬身差で重賞制覇'};
 case 'hero':return {title:frame.kind==='world'?'世界の頂点！！':frame.kind==='upset'?'無名からの伝説！！':'地方の英雄！！',sub:foal.name,note:race.grade+' '+(race.displayName||race.name)};
 case 'streak':return {title:'G1 '+frame.streak+'連勝！',sub:foal.name,note:'連続出走したG1で勝利'};
 case 'legend':return {title:'G1 通算5勝達成！',sub:foal.name,note:'競走生活の節目'};
 case 'retirement':return {title:'お疲れさま、ありがとう。',sub:foal.name,note:frame.summary.retirementAge+'歳引退 / '+frame.summary.starts+'戦'+frame.summary.wins+'勝 / '+frame.summary.retirementReason};
 default:throw Error('Unknown frame');
 }
}
export async function playCareer(career,{speed=1,startIndex=0,display,wait,shouldSkip=()=>false}){
 const frames=playbackPlan(career,speed).filter(f=>f.index>=startIndex);
 let shown=0;
 for(const frame of frames){
  if(shouldSkip())break;
  display(frame,career.races[frame.index],career.foal);
  shown++;
  if(frame.ms)await wait(frame.ms,frame.interactive);
 }
 return {shown,skipped:shouldSkip(),career};
}
