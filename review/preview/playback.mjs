// Presentation only: no random outcomes, bets, rewards or changes to the career.
const graded=x=>['G1','G2','G3'].includes(x.grade);
export const SPEEDS=[0,1,2,4,8];
export function playbackPlan(career,speed=1){
 if(!SPEEDS.includes(speed)||!Array.isArray(career?.races))throw Error('Invalid playback');
 const scale=n=>speed===0?0:Math.round(n/speed);
 const frames=[];
 let g1=0,gradedWins=0;
 for(const [index,race] of career.races.entries()){
  const win=race.finish===1,firstG1=win&&race.grade==='G1'&&g1===0,firstGraded=win&&graded(race)&&gradedWins===0;
  if(win&&race.grade==='G1')g1++;if(win&&graded(race))gradedWins++;
  const add=(stage,ms,interactive=false,extra={})=>frames.push({index,stage,ms:scale(ms),interactive,...extra});
  if(!graded(race)||speed===0){add('result',260);continue;}
  add('blackout',300);add('preview',1000);add('gate',650);
  if(race.grade==='G1'||race.grade==='G2')add('backstretch',700);
  add('cutin',950);add('finishline',600);
  add('push',2200,true);add('result',win?1500:1000);
  if(win)add('celebration',race.grade==='G1'?1800:1000,false,{milestone:firstG1?'firstG1':firstGraded?'firstGraded':'gradedWin',g1});
 }
 return frames;
}
export function frameText(frame,race,foal){
 const surface=race.surface==='turf'?'芝':'ダート';
 switch(frame.stage){
 case 'blackout':return {title:'',sub:'',note:''};
 case 'preview':return {title:'次回予告',sub:race.grade+' — '+race.name,note:race.age+'歳 '+race.month+'月 / '+surface+race.distance+'m'};
 case 'gate':return {title:'ゲートオープン',sub:'START',note:race.field+'頭立て / '+race.condition+'馬場'};
 case 'backstretch':return {title:'勝負の舞台',sub:foal.name,note:'主戦・騎乗 '+race.jockey+' / '+race.popularity+'番人気'};
 case 'cutin':return {title:'最後の直線へ',sub:foal.name,note:race.jockey+' 騎乗 / '+race.popularity+'番人気'};
 case 'finishline':return {title:'ゴール前',sub:'FINISH',note:'結果発表へ'};
 case 'push':return {title:'運命のゴールへ',sub:'PUSH',note:'ボタンで結果を表示（結果は変わりません）'};
 case 'result':return {title:race.finish===1?'優勝！':race.finish+'着',sub:race.name,note:race.grade+' / '+race.jockey+' / '+race.field+'頭立て'};
 case 'celebration':return {title:frame.milestone==='firstG1'?'初G1制覇！':frame.milestone==='firstGraded'?'初重賞制覇！':race.grade==='G1'?'G1制覇！':'重賞制覇！',sub:foal.name,note:race.grade+' '+race.name+(frame.g1?' / 通算G1 '+frame.g1+'勝':'')};
 default:throw Error('Unknown frame');
 }
}
export async function playCareer(career,{speed=1,display,wait,shouldSkip=()=>false}){
 const frames=playbackPlan(career,speed);
 let shown=0;
 for(const frame of frames){
  if(shouldSkip())break;
  display(frame,career.races[frame.index],career.foal);
  shown++;
  if(frame.ms)await wait(frame.ms,frame.interactive);
 }
 return {shown,skipped:shouldSkip(),career};
}
