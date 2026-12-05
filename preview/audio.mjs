import {eventMotif} from "./event-audio.mjs";
// Original procedural score and sound design, no external recordings or samples.
// All scheduled sound is owned by this mixer, and can be cancelled on skip/pause.
export const MOTIFS=Object.freeze({
 "preview-dark":[[0,44,1.6,"sine"],[.1,70,1.1,"triangle"],[.7,98,.9,"sine"],[1.2,147,.8,"triangle"]],
 entry:[[0,98,.35,"triangle"],[.18,196,.3,"triangle"],[.4,293.66,.5,"sine"],[.55,392,.7,"triangle"]],
 "red-rise":[[0,65,.9,"sine"],[.12,130,.5,"triangle"],[.35,261.63,.5,"triangle"],[.6,392,.8,"triangle"],[.6,523.25,.8,"sine"]],
 "gold-rise":[[0,49,1.1,"sine"],[0,196,.7,"triangle"],[.3,392,.5,"triangle"],[.55,523.25,.7,"triangle"],[.85,659.25,.9,"triangle"],[.85,783.99,.9,"sine"],[.85,1046.5,.9,"sine"]],
 finish:[[0,65,.6,"sine"],[.15,261.63,.5,"triangle"],[.4,392,.7,"triangle"]],
 birth:[[0,523.25,.35,"sine"],[.2,659.25,.42,"sine"],[.42,783.99,.65,"triangle"]],
 "birth-rare":[[0,261.63,.65,"triangle"],[.3,392,.55,"triangle"],[.6,523.25,.8,"triangle"],[.6,659.25,.8,"sine"],[.6,783.99,.8,"sine"]],
 farewell:[[0,392,.65,"sine"],[.35,329.63,.65,"triangle"],[.7,261.63,.8,"sine"],[1.1,392,.85,"sine"],[1.1,523.25,.85,"triangle"]],
 intro:[[0,98,.7,"sine"],[.17,196,.55,"triangle"],[.4,293.66,.7,"triangle"]],
 bloodline:[[0,261.63,.8,"sine"],[.22,329.63,.75,"triangle"],[.44,392,.8,"triangle"],[.66,523.25,.8,"sine"]],
 start:[[0,110,.13,"triangle"],[.12,165,.16,"triangle"],[.25,440,.25,"triangle"],[.42,659.25,.55,"triangle"]],
 gallop:[[0,85,.12,"sine"],[.15,110,.11,"triangle"],[.3,85,.12,"sine"],[.45,110,.11,"triangle"],[.6,85,.12,"sine"],[.75,110,.11,"triangle"]],
 focus:[[0,130.81,.55,"sine"],[.18,196,.6,"triangle"],[.36,261.63,.7,"triangle"]],
 stretch:[[0,146.83,.4,"triangle"],[.18,220,.4,"triangle"],[.36,293.66,.5,"triangle"],[.54,440,.6,"triangle"]],
 heartbeat:[[0,58,.17,"sine"],[.19,48,.18,"sine"],[.68,58,.17,"sine"],[.87,48,.18,"sine"]],
 push:[[0,392,.2,"triangle"],[.22,523.25,.3,"triangle"]],
 win:[[0,392,.28,"triangle"],[.18,523.25,.3,"triangle"],[.36,659.25,.32,"triangle"],[.56,783.99,.7,"triangle"]],
 champion:[[0,261.63,.6,"triangle"],[0,130.81,.7,"sine"],[.25,392,.35,"triangle"],[.5,523.25,.35,"triangle"],[.75,659.25,.45,"triangle"],[1.08,783.99,.75,"triangle"],[1.08,523.25,.75,"sine"],[1.08,1046.5,.75,"sine"]],
 confirmation:[[0,98,.32,"sine"],[.32,196,.3,"triangle"],[.65,392,.3,"triangle"],[.92,659.25,.65,"triangle"]],
 logo:[[0,130.81,.5,"triangle"],[.18,261.63,.45,"triangle"],[.36,392,.45,"triangle"],[.72,523.25,.8,"triangle"],[.72,659.25,.8,"sine"],[.72,783.99,.8,"sine"]],
 finale:[[0,261.63,.5,"triangle"],[.42,329.63,.5,"triangle"],[.84,392,.5,"triangle"],[1.26,523.25,.7,"triangle"],[1.8,659.25,1,"triangle"],[1.8,392,1,"sine"],[1.8,523.25,1,"sine"]],
 charge:[[0,110,.14,"triangle"],[.14,165,.16,"triangle"],[.29,220,.2,"triangle"],[.46,330,.23,"triangle"],[.68,440,.4,"triangle"]],
 defeat:[[0,110,.9,"sine"],[.25,82.41,.85,"triangle"],[.52,65.41,.9,"sine"]],
 close:[[0,174.61,.5,"sine"],[.25,130.81,.6,"triangle"]]
});
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,Number.isFinite(n)?n:0));
export function createMixer(context){
 const nodes=new Map();
 function stop(channel){
  for(const [o,n] of [...nodes])if(!channel||n.channel===channel){try{o.stop();}catch{}try{o.disconnect();n.g.disconnect();}catch{}nodes.delete(o);}
 }
 function note(channel,frequency,offset,duration,level,kind="sine"){
  if(context.state!=="running"||level<=0)return;
  const o=context.createOscillator(),g=context.createGain(),t=context.currentTime+Math.max(0,offset),d=Math.max(.04,duration),peak=clamp(level,0,.075);
  o.type=kind;o.frequency.value=frequency;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(peak,t+Math.min(.035,d*.25));g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g);g.connect(context.destination);nodes.set(o,{g,channel});
  o.onended=()=>{try{o.disconnect();g.disconnect();}catch{}nodes.delete(o);};
  o.start(t);o.stop(t+d+.01);
 }
 function cue(kind,{volume=.65,speed=1,race=null}={}){
  stop("sfx");if(speed>=8)return;
  const notes=eventMotif(race,kind)??MOTIFS[kind]??[],scale=1/clamp(speed,1,4);
  const v=clamp(volume,0,1);
  for(const [at,hz,dur,wave] of notes)note("sfx",hz,at*scale,dur*scale,v*.065,wave);
  const hit=(at,hz,dur,level,wave="triangle")=>note("sfx",hz,at*scale,dur*scale,v*level,wave);
  const dramatic=["preview-dark","intro","focus","stretch","red-rise","gold-rise","charge","champion","logo","finale","push","confirmation"].includes(kind);
  if(dramatic){hit(0,46,.62,.065,"sine");hit(0,92,.22,.037,"triangle");hit(.035,185,.10,.018,"sawtooth");hit(.12,740,.15,.012,"triangle");}
  if(["intro","red-rise","gold-rise","champion","logo","finale"].includes(kind)){
   const major=kind==="champion"||kind==="finale"||kind==="logo"||kind==="gold-rise";
   [0,.16,.32,.55].forEach((at,i)=>{hit(at,major?[196,293.66,392,523.25][i]:[98,146.83,196,261.63][i],.24,.028,"sawtooth");hit(at,55,.16,.042,"sine");});
   if(major){[392,523.25,659.25,783.99].forEach(hz=>hit(.82,hz,1.05,.026,"triangle"));hit(.82,49,1.05,.064,"sine");}
  }
  if(kind==="start"){hit(0,110,.12,.045,"square");hit(.10,55,.28,.06,"sine");hit(.16,740,.16,.018,"sawtooth");}
  if(kind==="gallop"||kind==="stretch"){for(let i=0;i<8;i++){hit(i*.15,65+(i%2)*25,.095,.036,"triangle");hit(i*.15+.035,145,.055,.016,"sawtooth");}}
  if(kind==="heartbeat"){hit(0,40,.18,.07,"sine");hit(.2,48,.18,.06,"sine");hit(.68,40,.18,.07,"sine");hit(.87,48,.18,.06,"sine");}
 }
 // Eight-bar original progression, one beat per tick; bass, soft chord, upper melody.
 const chords=[[130.81,261.63,329.63,392],[110,220,261.63,329.63],[87.31,174.61,261.63,349.23],[98,196,246.94,293.66]];
 const melody=[523.25,392,440,329.63,349.23,440,392,293.66,523.25,659.25,587.33,440,349.23,392,293.66,261.63];
 function beat(index,{volume=.25,intense=false}={}){
  const v=clamp(volume,0,1),ch=chords[Math.floor(index/4)%chords.length],b=index%4;
  if(b===0||b===2)note("bgm",ch[0],0,.48,v*.035);
  if(b===0)ch.slice(1).forEach(hz=>note("bgm",hz,0,.85,v*.014,"sine"));
  note("bgm",melody[index%melody.length],0,intense?.22:.38,v*.026,"triangle");
  if(intense){note("bgm",ch[0]*2,.22,.12,v*.025);note("bgm",49,0,.18,v*.065,"sine");note("bgm",ch[1],.02,.32,v*.026,"sawtooth");note("bgm",ch[2]*2,.23,.15,v*.012,"triangle");}
 }
 return {cue,beat,stop,active:()=>nodes.size};
}
