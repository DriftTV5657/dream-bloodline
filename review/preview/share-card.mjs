// Original result-card artwork rendered locally; no external images or fonts.
export const CARD_WIDTH=1200,CARD_HEIGHT=1200;
const gradeRank={G1:3,G2:2,G3:1,JpnI:3,JpnII:2,JpnIII:1,地方重賞:1};
export function cardData(c,db){
 const f=c.foal,s=c.summary,p=f.pedigree;
 const wins=c.races.filter(r=>r.finish===1&&gradeRank[r.grade]).sort((a,b)=>gradeRank[b.grade]-gradeRank[a.grade]);
 const counts=new Map();for(const r of wins){const key=r.grade+' '+(r.displayName||r.name);counts.set(key,(counts.get(key)||0)+1);}
 const titles=[...counts].map(([name,n])=>name+(n>1?' ×'+n:''));
 const name=id=>db.map.get(id)?.name||'不明';
 return {name:f.name,sex:f.sex==='M'?'牡':'牝',sire:name(f.sireId),dam:name(f.damId),starts:s.starts,wins:s.wins,g1:s.gradedWins.G1,g2:s.gradedWins.G2,g3:s.gradedWins.G3,jpn:s.jpnWins||{},world:s.overseasWins||0,affiliation:s.finalAffiliation==='local'?'地方':'中央',age:s.retirementAge,reason:s.retirementReason,growth:f.growth,distance:f.preferredDistance,surface:c.races.at(-1)?.surface==='dirt'?'ダート':'芝',jockey:s.mainJockey||'不明',titles:titles.slice(0,3),extraTitles:Math.max(0,titles.length-3),pedigree:p.known+'/'+p.total,complete:p.complete};
}
export function shareText(d){
 const trim=(s,n)=>Array.from(String(s)).slice(0,n).join('');
 const suffix='\n'+d.starts+'戦'+d.wins+'勝｜G1 '+d.g1+'勝・G2 '+d.g2+'勝・G3 '+d.g3+'勝'+(d.jpn.JpnI?'・JpnI '+d.jpn.JpnI+'勝':'')+'\n'+d.age+'歳引退 / '+d.growth+'\n架空のゲーム戦績（開発版）\n#夢の産駒シミュレーター';
 let n=40,p=30,result;
 do{result=trim(d.name,n)+'（'+d.sex+'）\n父 '+trim(d.sire,p)+' × 母 '+trim(d.dam,p)+suffix;if(n>16)n--;else if(p>4)p--;else n--; }while(Array.from(result).length>140&&n>0);
 return result;
}
export function xIntent(d){const u=new URL('https://twitter.com/intent/tweet');u.searchParams.set('text',shareText(d));return u.href;}
export function cardFilename(d){return 'dream-bloodline-'+String(d.name).replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').trim().slice(0,40)+'.png';}
export function paintCard(canvas,d){
 canvas.width=CARD_WIDTH;canvas.height=CARD_HEIGHT;const g=canvas.getContext('2d');if(!g)throw Error('画像を生成できません');
 const gold=d.g1||d.jpn.JpnI?'#f1d184':d.g2?'#c4d8f1':d.g3?'#9dd6bc':'#c5c9bb';
 const font=(size,weight=500)=>weight+' '+size+'px "Noto Sans JP","Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
 function text(s,x,y,w,size,color='#f7f5eb',weight=500,align='left'){
  s=String(s);g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;g.font=font(size,weight);
  while(size>20&&g.measureText(s).width>w){size-=2;g.font=font(size,weight);}
  if(g.measureText(s).width>w){const chars=Array.from(s);while(chars.length&&g.measureText(chars.join('')+'…').width>w)chars.pop();s=chars.join('')+'…';}
  g.fillText(s,x,y);g.textAlign='left';
 }
 function rect(x,y,w,h,fill,stroke){g.fillStyle=fill;g.fillRect(x,y,w,h);if(stroke){g.strokeStyle=stroke;g.lineWidth=2;g.strokeRect(x,y,w,h);}}
 const bg=g.createLinearGradient(0,0,1200,1200);bg.addColorStop(0,'#123629');bg.addColorStop(.55,'#102320');bg.addColorStop(1,'#131c24');rect(0,0,1200,1200,bg);
 g.save();g.globalAlpha=.08;for(let i=-400;i<1500;i+=88){g.beginPath();g.moveTo(i,0);g.lineTo(i+650,1200);g.strokeStyle=gold;g.lineWidth=2;g.stroke();}g.restore();
 g.strokeStyle=gold;g.lineWidth=3;g.strokeRect(28,28,1144,1144);g.lineWidth=1;g.strokeRect(40,40,1120,1120);
 text('DREAM BLOODLINE  /  CAREER RECORD',600,92,1050,25,gold,700,'center');
 text('夢の産駒シミュレーター',600,143,1050,35,'#e4eee6',700,'center');
 text(d.name,600,238,1050,78,'#fff8e9',800,'center');
 text(d.sex+'  ｜  '+d.growth+'  ｜  '+d.surface+' '+d.distance+'m',600,315,1040,30,'#b9d4c8',600,'center');
 rect(65,360,1070,116,'#0b1d1b',gold);
 text('父  '+d.sire,88,391,1020,34,'#e0ebe3',600);text('母  '+d.dam,88,443,1020,34,'#e0ebe3',600);
 text('生涯戦績',80,522,450,27,gold,700);text(d.starts+'戦 '+d.wins+'勝',80,590,1040,78,'#fff8e9',800);
 for(const [i,k] of ['g1','g2','g3'].entries()){const x=66+i*360;rect(x,658,348,143,'#0b1d1b',gold);text(k.toUpperCase(),x+174,690,300,29,gold,700,'center');text(d[k]+'勝',x+174,753,300,58,'#fff8e9',800,'center');}
 text('主な勝ち鞍',80,843,1040,27,gold,700);
 const titles=d.titles.length?d.titles:['重賞勝利なし'];titles.forEach((t,i)=>text(t,80,886+i*43,d.extraTitles&&i===2?730:1040,31,'#f1efe3',600));
 if(d.extraTitles)text('ほか '+d.extraTitles+'競走',1120,972,300,21,'#b9d4c8',500,'right');
 text(d.age+'歳引退 ｜ '+d.affiliation+' ｜ 海外G1 '+d.world+'勝 ｜ 主戦 '+d.jockey,80,1023,1040,28,'#e0ebe3',500);
 text('JpnI '+(d.jpn.JpnI||0)+'勝 / JpnII '+(d.jpn.JpnII||0)+'勝 / JpnIII '+(d.jpn.JpnIII||0)+'勝 / 地方重賞 '+(d.jpn.地方重賞||0)+'勝',80,1064,1040,24,'#b9d4c8');
 text('架空のゲーム戦績・開発版',600,1127,1050,24,gold,600,'center');
 return canvas;
}
export async function pngBlob(canvas){return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PNG生成失敗')),'image/png'));}
