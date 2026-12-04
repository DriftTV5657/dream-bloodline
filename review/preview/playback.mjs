// Presentation only: the career is calculated once, before playback.
const graded=x=>['G1','G2','G3'].includes(x.grade);
export function playbackPlan(career,speed=1){
 if(![1,2,4,0].includes(speed)||!Array.isArray(career?.races))throw Error('Invalid playback');
 const scale=n=>speed===0?0:Math.round(n/speed);
 const frames=[];
 for(const [index,race] of career.races.entries()){
  if(!graded(race)||speed===0){frames.push({index,stage:'result',ms:scale(260),interactive:false});continue;}
  frames.push({index,stage:'blackout',ms:scale(300),interactive:false},{index,stage:'preview',ms:scale(850),interactive:false},{index,stage:'cutin',ms:scale(750),interactive:false},{index,stage:'push',ms:scale(2500),interactive:true},{index,stage:'result',ms:scale(1000),interactive:false});
 }
 return frames;
}
export function frameText(frame,race,foal){
 const surface=race.surface==='turf'?'芝':'ダート';
 switch(frame.stage){
 case 'blackout':return {title:'',sub:'',note:''};
 case 'preview':return {title:'次回予告',sub:race.grade+' — '+race.name,note:race.age+'歳 '+race.month+'月 / '+surface+race.distance+'m'};
 case 'cutin':return {title:'最後の直線へ',sub:foal.name,note:race.jockey+' 騎乗 / '+race.popularity+'番人気'};
 case 'push':return {title:'運命のゴールへ',sub:'PUSH',note:'ボタンで結果を表示（結果は変わりません）'};
 case 'result':return {title:race.finish===1?'優勝！':race.finish+'着',sub:race.name,note:race.grade+' / '+race.jockey+' / '+race.field+'頭立て'};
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
