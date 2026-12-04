// Original synthesized cues, not recordings or existing compositions.
export const AUDIO_KEY='dream-bloodline-audio-v1';
export const DEFAULT_AUDIO={bgm:0.35,sfx:0.55,voice:0.65};
export function normalizeAudio(x){
 const out={};for(const k of Object.keys(DEFAULT_AUDIO))out[k]=typeof x?.[k]==='number'&&Number.isFinite(x[k])?Math.max(0,Math.min(1,x[k])):DEFAULT_AUDIO[k];return out;
}
const isGraded=r=>['G1','G2','G3','JpnI','JpnII','JpnIII','地方重賞'].includes(r.grade);
export function audioCue(frame,race,foal,speed=1){
 if((!isGraded(race)&&frame.stage!=='retirement')||speed===0||speed===8)return {music:null,effect:null,voice:null};
 const text={preview:race.grade+'、'+(race.displayName||race.name)+'。',gate:race.incidents?.delay?foal.name+'、出遅れました！':'スタートしました！',backstretch:race.positions?race.pace+'ペース、'+foal.name+'は'+race.positions[1]+'番手！'+(race.incidents?.unsettled?'折り合いを欠いています。':''):foal.name+'、勝負の舞台へ。',cutin:race.positions?'最後の直線！ '+foal.name+'、'+race.positions[2]+'番手！':'最後の直線！ '+foal.name+'！',finishline:'ゴールイン！',result:foal.name+'、'+(race.finish===1?'優勝！':race.finish+'着。')+(race.narrative?' '+race.narrative+'。':''),celebration:frame.milestone==='firstG1'?'初のG1制覇！':frame.milestone==='firstGraded'?'初重賞制覇！':'重賞制覇！'};
 Object.assign(text,{crown:frame.crown==='spring'?'古馬春三冠達成！':frame.crown==='autumn'?'古馬秋三冠達成！':frame.crown==='regional'?'地区三冠達成！':frame.crown==='south-kanto'?'南関東三冠達成！':frame.crown==='dirt'?'ダート三冠達成！':frame.crown==='filly'?'牝馬三冠達成！':'クラシック三冠達成！',streak:'G1 '+frame.streak+'連勝！',legend:'G1 通算5勝達成！',retirement:foal.name+'、お疲れさまでした。'});
 Object.assign(text,{dominant:'圧倒的勝利！',hero:frame.kind==='world'?'世界の頂点！':frame.kind==='upset'?'無名からの伝説！':'地方の英雄！'});
 const effects={hero:'crown',dominant:'fanfare',crown:'crown',streak:'streak',legend:'crown',retirement:'farewell',preview:'opening',gate:'gate',backstretch:'hoof',cutin:'sweep',finishline:'finish',push:'ready',result:race.finish===1?'win':'result',celebration:'fanfare'};
 const music=frame.stage==='preview'?'race':['celebration','crown','legend','hero','dominant'].includes(frame.stage)?'victory':frame.stage==='retirement'?'farewell':null;
 return {music:speed<=2?music:null,effect:effects[frame.stage]||null,voice:speed===1?text[frame.stage]||null:speed===2&&['preview','result','celebration','crown','streak','legend','retirement','hero','dominant'].includes(frame.stage)?text[frame.stage]:null};
}
export class RaceAudio{
 constructor(env=globalThis){this.env=env;this.settings={...DEFAULT_AUDIO};this.ctx=null;this.nodes=new Map();this.voiceActive=false;}
 setVolumes(v){this.settings=normalizeAudio(v);for(const [k,g] of Object.entries(this.gains||{}))g.gain.value=this.settings[k]*.65;if(!this.settings.voice)this.stopVoice();}
 async unlock(){try{const C=this.env.AudioContext||this.env.webkitAudioContext;if(!C)return false;if(!this.ctx){this.ctx=new C();this.gains={};for(const k of ['bgm','sfx']){const g=this.ctx.createGain();g.gain.value=this.settings[k]*.65;g.connect(this.ctx.destination);this.gains[k]=g;}}if(this.ctx.state==='suspended')await this.ctx.resume();return this.ctx.state==='running';}catch{return false;}}
 tone(channel,hz,start,duration,amp=.12,type='triangle'){
  if(!this.ctx||this.ctx.state!=='running'||!this.settings[channel])return;
  const o=this.ctx.createOscillator(),g=this.ctx.createGain(),t=this.ctx.currentTime+start;
  o.type=type;o.frequency.value=hz;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  o.connect(g);g.connect(this.gains[channel]);this.nodes.set(o,{channel,g});o.onended=()=>{this.nodes.delete(o);o.disconnect();g.disconnect();};o.start(t);o.stop(t+duration+.02);
 }
 stop(channel){for(const [o,n] of this.nodes){if(!channel||n.channel===channel){try{o.stop();}catch{}this.nodes.delete(o);}}}
 stopVoice(){if(this.voiceActive){try{this.env.speechSynthesis?.cancel();}catch{}this.voiceActive=false;}}
 silence(){this.stop();this.stopVoice();}
 music(kind){this.stop('bgm');const notes=kind==='farewell'?[392,330,294,262,294,330,262]:kind==='victory'?[392,494,587,784,587,659,784]:[196,247,294,247,220,262,330,262,196,247,294,392];notes.forEach((n,i)=>{this.tone('bgm',n,i*.17,.27,.065);this.tone('bgm',n/2,i*.17,.28,.045,'sine');});}
 effect(kind){const seq={crown:[262,330,392,523,659,784],streak:[440,554,660],farewell:[392,330,262],opening:[330,440,660],gate:[120,85],hoof:[90,120,90,120],sweep:[220,330,440,660],finish:[520,390],ready:[440,550],win:[392,523,659],result:[330,262],fanfare:[392,494,587,784,988],achievement:[523,659,784]}[kind]||[];seq.forEach((n,i)=>this.tone('sfx',n,i*.075,.14,.13,kind==='gate'||kind==='hoof'?'sine':'triangle'));}
 speak(text){this.stopVoice();if(!text||!this.settings.voice||!this.env.speechSynthesis||!this.env.SpeechSynthesisUtterance)return;try{const u=new this.env.SpeechSynthesisUtterance(text);u.lang='ja-JP';u.rate=1.15;u.volume=this.settings.voice;const voices=this.env.speechSynthesis.getVoices?.()||[];const ja=voices.find(v=>v.lang?.toLowerCase().startsWith('ja'));if(ja)u.voice=ja;this.voiceActive=true;this.env.speechSynthesis.speak(u);}catch{this.voiceActive=false;}}
 frame(f,race,foal,speed){const cue=audioCue(f,race,foal,speed);this.stop('sfx');this.stopVoice();if(f.stage==='blackout'||speed>=4||!isGraded(race))this.stop('bgm');if(cue.music)this.music(cue.music);if(cue.effect)this.effect(cue.effect);if(cue.voice)this.speak(cue.voice);return cue;}
}
