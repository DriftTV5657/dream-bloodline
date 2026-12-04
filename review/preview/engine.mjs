// Fictional simulation engine, no historical results or legacy data.
export const VERSION='development-v14';
export const V13_VERSION='development-v13';
export const V12_VERSION='development-v12';
export const V11_VERSION='development-v11';
export const V10_VERSION='development-v10';
export const V9_VERSION='development-v9';
export const V8_VERSION='development-v8';
export const V7_VERSION='development-v7';
export const V6_VERSION='development-v6';
export const V5_VERSION='development-v5';
export const LEGACY_VERSION='development-v4';
const validVersion=v=>[VERSION,V13_VERSION,V12_VERSION,V11_VERSION,V10_VERSION,V9_VERSION,V8_VERSION,V7_VERSION,V6_VERSION,V5_VERSION,LEGACY_VERSION].includes(v);
export function rng(seed){let x=2166136261;for(const c of String(seed)){x^=c.codePointAt(0);x=Math.imul(x,16777619);}return ()=>{x+=0x6D2B79F5;let t=x;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const fields=['speed','stamina','power','temperament','durability','turf','dirt','wet'];
export function prepare(reg,profiles){
 if(reg.status!=='development_only_not_for_publication'||profiles.status!=='fictional_draft_not_for_publication')throw Error('Development data required');
 const map=new Map(reg.horses.map(h=>[h.id,h])),p=new Map(profiles.profiles.map(h=>[h.id,h]));
 if(map.size!==reg.horses.length||p.size!==map.size||[...map.keys()].some(id=>!p.has(id)))throw Error('Registry/profile mismatch');
 return {map,p,sires:reg.horses.filter(h=>h.simulationRole==='hypothetical_sire'),dams:reg.horses.filter(h=>h.simulationRole==='hypothetical_dam')};
}
export function pedigree(db,sireId,damId,depth=5){
 if(!Number.isInteger(depth)||depth<1||depth>5)throw Error('Invalid depth');
 const lists=[[],[]];
 function visit(id,g,i,path){
  if(!id||!db.map.has(id)||path.has(id))return;
  lists[i].push({id,g});if(g>=depth)return;
  const h=db.map.get(id),next=new Set([...path,id]);
  visit(h.parents.sire,g+1,i,next);visit(h.parents.dam,g+1,i,next);
 }
 visit(sireId,1,0,new Set());visit(damId,1,1,new Set());
 const crosses=[];
 for(const id of new Set(lists[0].map(x=>x.id))){
  const a=lists[0].filter(x=>x.id===id),b=lists[1].filter(x=>x.id===id);
  if(b.length)crosses.push({id,name:db.map.get(id).name,sire:a.map(x=>x.g),dam:b.map(x=>x.g)});
 }
 const known=lists[0].length+lists[1].length,total=2**(depth+1)-2;
 return {crosses,known,total,complete:known===total,riskPercent:null};
}

const V6_ROUTES=[
 {id:'classic',label:'芝・クラシック',surface:'turf',distance:2400,targets:{3:{4:'春のクラシック',6:'若駒ダービー',10:'秋のクラシック'}}},
 {id:'filly',label:'芝・牝馬三冠',surface:'turf',distance:2000,sex:'F',targets:{3:{4:'春季牝馬クラシック',5:'春季牝馬優駿',10:'秋季牝馬クラシック'}}},
 {id:'sprint',label:'芝・短距離',surface:'turf',distance:1200,targets:{3:{9:'秋季短距離王座'},adult:{3:'春季短距離王座',9:'秋季短距離王座'}}},
 {id:'mile',label:'芝・マイル',surface:'turf',distance:1600,targets:{3:{5:'若駒マイル杯',10:'秋季マイル杯'},adult:{6:'春季マイル王座',10:'秋季マイル杯'}}},
 {id:'middle',label:'芝・古馬中距離',surface:'turf',distance:2000,targets:{adult:{4:'春季中距離王座',6:'初夏グランプリ',11:'秋季チャンピオン杯'}}},
 {id:'spring',label:'芝・古馬春三冠',surface:'turf',distance:2400,targets:{adult:{2:'春季開幕王座',4:'春季長距離杯',6:'初夏グランプリ'}}},
 {id:'autumn',label:'芝・古馬秋三冠',surface:'turf',distance:2400,targets:{adult:{10:'秋季中距離王座',11:'秋季国際杯',12:'冬季グランプリ'}}},
 {id:'long',label:'芝・長距離',surface:'turf',distance:3000,targets:{adult:{4:'春季長距離杯',11:'秋季長距離杯'}}},
 {id:'mare',label:'芝・古馬牝馬',surface:'turf',distance:2000,sex:'F',targets:{adult:{5:'春季女王杯',11:'秋季女王杯'}}},
 {id:'dirt-classic',label:'ダート・3歳三冠',surface:'dirt',distance:2000,targets:{3:{4:'若駒ダート第一冠',6:'若駒ダート優駿',10:'若駒ダート王座'}}},
 {id:'dirt-mile',label:'ダート・マイル',surface:'dirt',distance:1600,targets:{adult:{2:'春季ダート王座',5:'春季ダートマイル杯',10:'秋季ダートマイル杯'}}},
 {id:'dirt-middle',label:'ダート・中距離',surface:'dirt',distance:2000,targets:{adult:{7:'夏季ダート王冠',12:'冬季ダート大賞'}}}
];
const V7_ROUTES=[...V6_ROUTES,
 {id:'dirt-sprint',label:'ダート・交流短距離',surface:'dirt',distance:1200,targets:{adult:{3:'交流スプリント杯',11:'交流短距離王座'}}},
 {id:'dirt-mare',label:'ダート・交流牝馬',surface:'dirt',distance:1800,sex:'F',targets:{adult:{4:'交流牝馬杯',11:'交流牝馬王座'}}},
 {id:'local-sprint',label:'地方・短距離',surface:'dirt',distance:1200,local:true,targets:{adult:{3:'地方短距離杯',8:'地方スプリント王座',11:'交流短距離王座'}}},
 {id:'local-mile',label:'地方・マイル',surface:'dirt',distance:1600,local:true,targets:{adult:{4:'地方マイル杯',9:'地方マイル王座',10:'秋季ダートマイル杯'}}},
 {id:'local-middle',label:'地方・中長距離',surface:'dirt',distance:2000,local:true,targets:{3:{4:'若駒ダート第一冠',6:'若駒ダート優駿',10:'若駒ダート王座'},adult:{5:'地方中距離杯',7:'夏季ダート王冠',12:'冬季ダート大賞'}}},
 {id:'local-mare',label:'地方・牝馬',surface:'dirt',distance:1800,local:true,sex:'F',targets:{adult:{4:'交流牝馬杯',8:'地方女王杯',11:'交流牝馬王座'}}}
];
export const REGIONS=[
 {id:'hokkaido',label:'北海道',tracks:['門別'],distances:[1000,1200,1700,1800,2000]},
 {id:'iwate',label:'岩手',tracks:['盛岡','水沢'],distances:[1200,1400,1600,1800,2000]},
 {id:'south-kanto',label:'南関東',tracks:['浦和','船橋','大井','川崎'],distances:[1200,1400,1600,1800,2000,2100,2400]},
 {id:'kanazawa',label:'金沢',tracks:['金沢'],distances:[1400,1500,1700,1900,2000]},
 {id:'tokai',label:'東海',tracks:['名古屋','笠松'],distances:[1400,1500,1600,1700,1900,2000]},
 {id:'hyogo',label:'兵庫',tracks:['園田','姫路'],distances:[1230,1400,1500,1700,1870,2000]},
 {id:'kochi',label:'高知',tracks:['高知'],distances:[1300,1400,1600,1900,2400]},
 {id:'saga',label:'佐賀',tracks:['佐賀'],distances:[1300,1400,1750,1800,2000]}
];
const V8_ROUTES=[...V7_ROUTES,{id:'south-kanto-classic',label:'地方・南関東3歳路線',surface:'dirt',distance:1800,local:true,region:'south-kanto',targets:{3:{3:'南関東若駒杯',5:'南関東若駒王座',7:'南関東夏季優駿'},adult:{5:'地方中距離杯',12:'冬季ダート大賞'}}},{id:'regional-classic',label:'地方・地区3歳三冠',surface:'dirt',distance:1800,local:true,targets:{3:{4:'地区春季三冠',6:'地区初夏三冠',9:'地区秋季三冠'},adult:{5:'地方中距離杯',12:'冬季ダート大賞'}}}];
const V9_ROUTES=[...V8_ROUTES,
 {id:'world-turf',label:'海外挑戦・芝中長距離',surface:'turf',distance:2400,international:true,targets:{adult:{3:'砂漠国際芝杯',6:'初夏グランプリ',10:'欧州国際大賞'}}},
 {id:'world-mile',label:'海外挑戦・芝短距離／マイル',surface:'turf',distance:1600,international:true,targets:{adult:{3:'砂漠国際マイル',6:'英国国際マイル',12:'香港国際マイル'}}},
 {id:'world-dirt',label:'海外挑戦・ダート',surface:'dirt',distance:2000,international:true,targets:{adult:{3:'砂漠国際ダート杯',7:'夏季ダート王冠',11:'米国国際ダート大賞'}}}
];

// Hand-authored, approximate month-based game programme. Race IDs retain the
// original internal names for achievements. Public facts checked against 2026
// JRA/NAR calendars; no historic results or JBIS data. Not a licensed data feed.
const raceFacts={
 '春季ダート王座':['フェブラリーステークス',2,'東京',1600,4],
 '春季短距離王座':['高松宮記念',3,'中京',1200,4],
 '春季中距離王座':['大阪杯',4,'阪神',2000,4],
 '春季開幕王座':['大阪杯',4,'阪神',2000,4],
 '春季牝馬クラシック':['桜花賞',4,'阪神',1600,3,3,'F'],
 '春のクラシック':['皐月賞',4,'中山',2000,3,3],
 '春季長距離杯':['天皇賞（春）',5,'京都',3200,4],
 '若駒マイル杯':['NHKマイルカップ',5,'東京',1600,3,3],
 '春季女王杯':['ヴィクトリアマイル',5,'東京',1600,4,null,'F'],
 '春季牝馬優駿':['オークス',5,'東京',2400,3,3,'F'],
 '若駒ダービー':['日本ダービー',5,'東京',2400,3,3],
 '春季マイル王座':['安田記念',6,'東京',1600,3],
 '初夏グランプリ':['宝塚記念',6,'阪神',2200,3],
 '秋季短距離王座':['スプリンターズステークス',9,'中山',1200,3],
 '秋季牝馬クラシック':['秋華賞',10,'京都',2000,3,3,'F'],
 '秋のクラシック':['菊花賞',10,'京都',3000,3,3],
 '秋季中距離王座':['天皇賞（秋）',10,'東京',2000,3],
 '秋季チャンピオン杯':['天皇賞（秋）',10,'東京',2000,3],
 '秋季女王杯':['エリザベス女王杯',11,'京都',2200,3,null,'F'],
 '秋季マイル杯':['マイルチャンピオンシップ',11,'京都',1600,3],
 '秋季国際杯':['ジャパンカップ',11,'東京',2400,3],
 '二歳牝馬王座':['阪神ジュベナイルフィリーズ',12,'阪神',1600,2,2,'F'],
 '二歳王者決定戦':['朝日杯フューチュリティステークス',12,'阪神',1600,2,2],
 '冬季グランプリ':['有馬記念',12,'中山',2500,3],
 '若駒ダート第一冠':['羽田盃',4,'大井',1800,3,3],
 '若駒ダート優駿':['東京ダービー',6,'大井',2000,3,3],
 '若駒ダート王座':['ジャパンダートクラシック',10,'大井',2000,3,3],
 '春季ダートマイル杯':['かしわ記念',5,'船橋',1600,4],
 '夏季ダート王冠':['帝王賞',7,'大井',2000,4],
 '秋季ダートマイル杯':['マイルチャンピオンシップ南部杯',10,'盛岡',1600,3],
 '交流短距離王座':['JBCスプリント',11,'金沢',1400,3],
 '交流牝馬王座':['JBCレディスクラシック',11,'金沢',1500,3,null,'F'],
 '二歳ダート王座':['全日本2歳優駿',12,'川崎',1600,2,2],
 '冬季ダート大賞':['東京大賞典',12,'大井',2000,3],
 'JBCクラシック':['JBCクラシック',11,'金沢',2100,3],
 '川崎記念':['川崎記念',4,'川崎',2100,4],
 'チャンピオンズカップ':['チャンピオンズカップ',12,'中京',1800,3],
 'ホープフルステークス':['ホープフルステークス',12,'中山',2000,2,2],
 'さきたま杯':['さきたま杯',6,'浦和',1400,3],
 '砂漠国際芝杯':['ドバイシーマクラシック',3,'メイダン',2410,4],
 '砂漠国際ダート杯':['ドバイワールドカップ',3,'メイダン',2000,4],
 '欧州国際大賞':['凱旋門賞',10,'パリロンシャン',2400,4],
 '米国国際ダート大賞':['ブリーダーズカップクラシック',10,'キーンランド',2000,4],
 '香港国際マイル':['香港マイル',12,'沙田',1600,4],
 '香港国際芝杯':['香港カップ',12,'沙田',2000,4]
};
export const raceLabel=id=>raceFacts[id]?.[0]||id;
const revisedTargets={
 classic:{3:{4:'春のクラシック',5:'若駒ダービー',10:'秋のクラシック'}},
 filly:{3:{4:'春季牝馬クラシック',5:'春季牝馬優駿',10:'秋季牝馬クラシック'}},
 mile:{3:{5:'若駒マイル杯',11:'秋季マイル杯'},adult:{6:'春季マイル王座',11:'秋季マイル杯'}},
 middle:{adult:{4:'春季中距離王座',6:'初夏グランプリ',10:'秋季中距離王座'}},
 spring:{adult:{4:'春季開幕王座',5:'春季長距離杯',6:'初夏グランプリ'}},
 long:{adult:{5:'春季長距離杯',11:'秋季長距離杯'}},
 'dirt-middle':{adult:{4:'川崎記念',7:'夏季ダート王冠',11:'JBCクラシック',12:'冬季ダート大賞'}},
 'dirt-sprint':{adult:{3:'交流スプリント杯',6:'さきたま杯',11:'交流短距離王座'}},
 'world-dirt':{adult:{3:'砂漠国際ダート杯',7:'夏季ダート王冠',10:'米国国際ダート大賞'}},
 'local-middle':{3:{4:'若駒ダート第一冠',6:'若駒ダート優駿',10:'若駒ダート王座'},adult:{5:'地方中距離杯',7:'夏季ダート王冠',11:'JBCクラシック',12:'冬季ダート大賞'}}
};
export const ROUTES=V9_ROUTES.map(r=>({...r,targets:revisedTargets[r.id]||r.targets}));

const routeById=id=>ROUTES.find(x=>x.id===id);
const routeV9=id=>V9_ROUTES.find(x=>x.id===id);
const regionById=id=>REGIONS.find(x=>x.id===id);
export function homeRegion(f){return f.regionChoice&&f.regionChoice!=='auto'?f.regionChoice:REGIONS[Math.floor(rng(f.seed+'|region|'+f.sireId+'|'+f.damId)()*REGIONS.length)].id;}

const localRoute=f=>f.sex==='F'&&f.preferredDistance>=1600&&f.preferredDistance<=2000?'local-mare':f.preferredDistance<=1400?'local-sprint':f.preferredDistance<=1800?'local-mile':'local-middle';
export const LOCAL_JOCKEYS=['藤原 海','篠原 颯','瀬戸 涼','小野寺 樹','相沢 陸','三浦 晴','高瀬 凪','西園 悠'];
export const AFFILIATIONS={central:'中央',local:'地方'};
export function initialAffiliation(f){if(f.startChoice==='central'||f.startChoice==='local')return f.startChoice;return rng(f.seed+'|affiliation|'+f.sireId+'|'+f.damId)()<.12?'local':'central';}
export function availableRoutes(f){const list=f.modelVersion===VERSION?ROUTES:f.modelVersion===V9_VERSION?V9_ROUTES:f.modelVersion===V8_VERSION?V8_ROUTES:V7_ROUTES;return list.filter(x=>(!x.sex||x.sex===f.sex)&&(initialAffiliation(f)!=='local'||x.surface==='dirt')&&(!x.region||x.region===homeRegion(f)));}

function validateRoute(id,sex){if(id!=='auto'&&(!routeV9(id)||routeV9(id).sex&&routeV9(id).sex!==sex))throw Error('Invalid route');}
export function recommendRoute(foal,juvenile){
 const evidence=surface=>{const rs=juvenile.filter(x=>x.surface===surface);return rs.length?rs.reduce((sum,x)=>sum+(1-(x.finish-1)/Math.max(1,x.field-1)),0)/rs.length:null;};
 const score=surface=>foal.stats[surface]*.8+(evidence(surface)??.5)*20;
 if(score('dirt')>score('turf'))return foal.growth!=='晩成'&&foal.preferredDistance>=1800?'dirt-classic':foal.preferredDistance<=1700?'dirt-mile':'dirt-middle';
 if(foal.preferredDistance<=1300)return 'sprint';if(foal.preferredDistance<=1700)return 'mile';if(foal.preferredDistance>=2800)return 'long';
 if(['早熟','早め','遅め'].includes(foal.growth))return foal.sex==='F'&&foal.preferredDistance<=2200?'filly':'classic';
 return foal.preferredDistance>=2300?'autumn':'middle';
}

export function makeFoal(db,sireId,damId,name,seed,version=VERSION,routeChoice='auto',startChoice='central',regionChoice='auto'){
 if(!validVersion(version))throw Error('Unsupported career version');
 if(db.map.get(sireId)?.simulationRole!=='hypothetical_sire'||db.map.get(damId)?.simulationRole!=='hypothetical_dam')throw Error('Invalid pairing');
 const r=rng(seed+'|'+sireId+'|'+damId),a=db.p.get(sireId),b=db.p.get(damId);
 const stats={};for(const k of fields)stats[k]=Math.round(clamp((a[k]+b[k])/2+(r()-.5)*24,25,100));
 if(version!==LEGACY_VERSION){
  const variation=rng(seed+'|talent|'+sireId+'|'+damId),u=variation();
  const shift=u<.14?-18-variation()*12:u>.97?20+variation()*12:u>.85?8+variation()*10:(variation()-.5)*10;
  for(const k of ['speed','stamina','power'])stats[k]=Math.round(clamp(stats[k]+shift,20,100));
 }
 const n=String(name||'').trim().slice(0,40)||'夢の産駒';
 const distance=clamp(Math.round(((a.preferredDistance+b.preferredDistance)/2+(r()-.5)*600)/200)*200,1000,3200);
 return {name:n,sex:r()<.5?'M':'F',sireId,damId,seed:String(seed),stats,preferredDistance:distance,growth:pick(r,[a.growth,b.growth,'早熟','早め','遅め','晩成']),pedigree:pedigree(db,sireId,damId),origin:'fictional_gameplay',...(version!==LEGACY_VERSION?{modelVersion:version}:{}),...([VERSION,V13_VERSION,V12_VERSION,V11_VERSION,V10_VERSION,V9_VERSION,V8_VERSION,V7_VERSION,V6_VERSION].includes(version)?{routeChoice}:{}),...([VERSION,V13_VERSION,V12_VERSION,V11_VERSION,V10_VERSION,V9_VERSION,V8_VERSION,V7_VERSION].includes(version)?{startChoice}:{}),...([VERSION,V13_VERSION,V12_VERSION,V11_VERSION,V10_VERSION,V9_VERSION,V8_VERSION].includes(version)?{regionChoice}:{})};
}

// Fictional jockeys and gameplay-only recommendations; never a real breeding assessment.
export const JOCKEYS=['青葉 悠','白石 蓮','朝倉 誠','桐谷 翼','水瀬 晴','橘 颯太','高峰 陸','藤森 直','早瀬 蒼','神谷 奏','北原 航','森崎 遥'];
export function recommendPair(db,seed,mode='balanced'){
 if(!['balanced','turf','dirt','stamina','speed'].includes(mode))throw Error('Invalid recommendation mode');
 if(!db.sires.length||!db.dams.length)throw Error('No pairing candidates');
 const r=rng('recommend|'+seed),candidates=[],seen=new Set();
 for(let i=0;i<128;i++){
  const a=pick(r,db.sires),b=pick(r,db.dams),key=a.id+'|'+b.id;
  if(seen.has(key))continue;seen.add(key);
  const x=db.p.get(a.id),y=db.p.get(b.id),p=pedigree(db,a.id,b.id);
  const mean=k=>(x[k]+y[k])/2;
  const close=p.crosses.some(z=>Math.min(...z.sire)+Math.min(...z.dam)<=3);
  if(close)continue;
  const base=mode==='balanced'?(mean('speed')+mean('stamina')+mean('power')+mean('durability'))/4:mean(mode);
  const score=base+mean('durability')*.15+p.known/p.total*12-Math.abs(x.preferredDistance-y.preferredDistance)/400;
  candidates.push({sireId:a.id,damId:b.id,score:Math.round(score*10)/10,known:p.known,total:p.total,mode,origin:'fictional_gameplay_recommendation'});
 }
 if(!candidates.length)throw Error('No eligible sampled pair');
 candidates.sort((a,b)=>b.score-a.score);
 return candidates[Math.floor(r()*Math.min(8,candidates.length))];
}

const gradeScore={新馬:0,未勝利:0,'1勝クラス':1,'2勝クラス':2,'3勝クラス':3,OP:4,G3:5,G2:6,G1:7};
// Original fictional calendar: not the official racing programme.
const calendar=[
 {month:1,name:'新春マイル杯',grade:'G3',surface:'turf',distance:1600,min:4},
 {month:2,name:'春季ダート王座',grade:'G1',surface:'dirt',distance:1600,min:4},
 {month:3,name:'春季短距離王座',grade:'G1',surface:'turf',distance:1200,min:4},
 {month:3,name:'若駒前哨戦',grade:'G2',surface:'turf',distance:2000,min:3,max:3},
 {month:4,name:'春季牝馬クラシック',grade:'G1',surface:'turf',distance:1600,min:3,max:3,sex:'F'},
 {month:4,name:'春季中距離王座',grade:'G1',surface:'turf',distance:2000,min:4},
 {month:4,name:'若駒ダート前哨戦',grade:'G3',surface:'dirt',distance:1800,min:3,max:3},
 {month:5,name:'春季牝馬優駿',grade:'G1',surface:'turf',distance:2400,min:3,max:3,sex:'F'},
 {month:5,name:'春季ダートマイル杯',grade:'G1',surface:'dirt',distance:1600,min:4},
 {month:6,name:'春季マイル王座',grade:'G1',surface:'turf',distance:1600,min:3},
 {month:6,name:'若駒ダート優駿',grade:'G1',surface:'dirt',distance:2000,min:3,max:3},
 {month:7,name:'夏季中距離杯',grade:'G3',surface:'turf',distance:2000,min:3},
 {month:8,name:'夏季ダート杯',grade:'G3',surface:'dirt',distance:1700,min:3},
 {month:9,name:'秋季短距離王座',grade:'G1',surface:'turf',distance:1200,min:3},
 {month:9,name:'秋季牝馬トライアル',grade:'G2',surface:'turf',distance:1800,min:3,max:3,sex:'F'},
 {month:10,name:'秋季牝馬クラシック',grade:'G1',surface:'turf',distance:2000,min:3,max:3,sex:'F'},
 {month:10,name:'若駒ダート王座',grade:'G1',surface:'dirt',distance:2000,min:3,max:3},
 {month:10,name:'秋季ダートマイル杯',grade:'G1',surface:'dirt',distance:1600,min:3},
 {month:11,name:'秋季国際杯',grade:'G1',surface:'turf',distance:2400,min:3},
 {month:11,name:'秋季長距離杯',grade:'G2',surface:'turf',distance:2500,min:3},
 {month:11,name:'二歳前哨戦',grade:'G2',surface:'turf',distance:1600,min:2,max:2},
 {month:12,name:'二歳牝馬王座',grade:'G1',surface:'turf',distance:1600,min:2,max:2,sex:'F'},
 {month:12,name:'二歳ダート王座',grade:'G1',surface:'dirt',distance:1600,min:2,max:2},
 {month:2,name:'冬季ダート杯',grade:'G3',surface:'dirt',distance:1800,min:4},
 {month:3,name:'春風スプリント',grade:'G2',surface:'turf',distance:1200,min:4},
 {month:4,name:'春のクラシック',grade:'G1',surface:'turf',distance:2000,min:3,max:3},
 {month:4,name:'春季長距離杯',grade:'G1',surface:'turf',distance:3200,min:4},
 {month:5,name:'若駒マイル杯',grade:'G1',surface:'turf',distance:1600,min:3,max:3},
 {month:5,name:'春季女王杯',grade:'G1',surface:'turf',distance:1600,min:4,sex:'F'},
 {month:6,name:'初夏グランプリ',grade:'G1',surface:'turf',distance:2200,min:3},
 {month:6,name:'若駒ダービー',grade:'G1',surface:'turf',distance:2400,min:3,max:3},
 {month:7,name:'夏季ダート王冠',grade:'G1',surface:'dirt',distance:2000,min:4},
 {month:8,name:'夏の短距離杯',grade:'G3',surface:'turf',distance:1200,min:3},
 {month:9,name:'秋季トライアル',grade:'G2',surface:'turf',distance:2400,min:3},
 {month:10,name:'秋のクラシック',grade:'G1',surface:'turf',distance:3000,min:3,max:3},
 {month:10,name:'秋季マイル杯',grade:'G1',surface:'turf',distance:1600,min:3},
 {month:11,name:'秋季チャンピオン杯',grade:'G1',surface:'turf',distance:2000,min:3},
 {month:11,name:'秋季女王杯',grade:'G1',surface:'turf',distance:2200,min:3,sex:'F'},
 {month:12,name:'冬季グランプリ',grade:'G1',surface:'turf',distance:2500,min:3},
 {month:12,name:'冬季ダート大賞',grade:'G1',surface:'dirt',distance:2000,min:3},
 {month:12,name:'二歳王者決定戦',grade:'G1',surface:'turf',distance:1600,min:2,max:2},
];
function simulateV4(foal){
 const r=rng(foal.seed+'|career|'+foal.sireId+'|'+foal.damId),s=foal.stats;
 let wins=0,level=0,highest=0,last=-100,fatigue=0,restUntil=-100,injuryEvents=0,retire='年齢による引退',lastAge=2;
 const jr=rng(foal.seed+'|jockey|'+foal.sireId+'|'+foal.damId);
 let mainJockey=pick(jr,JOCKEYS),lastJockey=null,permanentChanges=0,temporaryRides=0,consecutiveLosses=0;
 const races=[],debut=foal.growth==='早熟'?6:foal.growth==='早め'?7:foal.growth==='遅め'?9:11;
 const maxAge=foal.sex==='F'?6:7;
 const surface=s.turf>=s.dirt?'turf':'dirt';
 const growthPeak={'早熟':3,'早め':4,'遅め':5,'晩成':6}[foal.growth];
 outer:for(let age=2;age<=maxAge;age++){
  let yearRaces=0;
  for(let month=1;month<=12;month++){
   lastAge=age;fatigue=Math.max(0,fatigue-9);
   const t=age*12+month;
   if(age===2&&month<debut||t-last<2||t<restUntil||yearRaces>=(age===2?4:6))continue;
   if(r()<.16&&races.length)continue;
   const grade=races.length===0?'新馬':wins===0?'未勝利':level<4?['','1勝クラス','2勝クラス','3勝クラス'][level]:highest>=7?'G1':level>=5?'G2':'G3';
   let race=null;
   if(level>=4){
    const eligible=calendar.filter(c=>c.month===month&&age>=c.min&&(!c.max||age<=c.max)&&(!c.sex||c.sex===foal.sex)&&c.surface===surface&&Math.abs(c.distance-foal.preferredDistance)<=800&&gradeScore[c.grade]<=Math.max(level+2,highest)&&gradeScore[c.grade]>=(highest>=7?7:Math.max(4,highest-1)));
    if(eligible.length)race=eligible.sort((a,b)=>Math.abs(a.distance-foal.preferredDistance)-Math.abs(b.distance-foal.preferredDistance))[0];
    else if(highest>=7){if(age===maxAge&&month>=10)break;continue;}
    else if(r()<.4)continue;
   }
   if(!race){
    const g=level>=4?(highest>=6?'G2':highest>=5?'G3':'OP'):grade;
    race={name:g+'競走',grade:g,surface,distance:age===2?Math.min(2000,foal.preferredDistance):foal.preferredDistance};
   }
   const field=12+Math.floor(r()*7),condition=pick(r,['良','良','良','良','良','良','稍重','稍重','重','不良']);
   const ability=s.speed*.42+s.stamina*.23+s.power*.15+s[surface]*.2;
   const perf=ability-Math.abs(age-growthPeak)*3-Math.abs(race.distance-foal.preferredDistance)/100-(condition==='良'?0:(100-s.wet)*.08)-fatigue*.2;
   const difficulty=51+gradeScore[race.grade]*4;
   const odds=clamp(.5+(perf-difficulty)/45,.04,.92);
   const popularity=clamp(1+Math.floor((1-odds)*field),1,field);
   const finish=r()<odds*.6?1:clamp(2+Math.floor(r()*Math.max(1,Math.round((1-odds)*field))),2,field);
   if(finish===1){wins++;highest=Math.max(highest,gradeScore[race.grade]);level=Math.min(7,Math.max(level+1,gradeScore[race.grade]));}
   let jockey=mainJockey,rideReason=races.length?'主戦継続':'新馬からの主戦';
   if(races.length){
    if(consecutiveLosses>=4&&permanentChanges<2&&jr()<.10){
     mainJockey=pick(jr,JOCKEYS.filter(j=>j!==mainJockey&&j!==lastJockey));jockey=mainJockey;permanentChanges++;consecutiveLosses=0;rideReason='主戦変更（成績を考慮）';
    }else if(lastJockey!==mainJockey){rideReason='主戦復帰';}
    else if(jr()<.035){jockey=pick(jr,JOCKEYS.filter(j=>j!==mainJockey));temporaryRides++;rideReason='一時的な代打';}
   }
   consecutiveLosses=finish===1?0:consecutiveLosses+1;lastJockey=jockey;
   races.push({age,month,name:race.name,grade:race.grade,surface:race.surface,distance:race.distance,condition,finish,field,popularity,jockey,mainJockey,rideReason});
   yearRaces++;last=t;fatigue+=18;
   const injuryChance=clamp((100-s.durability)*.00032+fatigue*.00014,.002,.06);
   if(r()<injuryChance){injuryEvents++;if(r()<.24){retire='故障による引退（ゲーム内）';break outer;}restUntil=t+3+Math.floor(r()*4);}
   if(age>=4&&wins===0&&races.length>=12){retire='成績による引退';break outer;}
  }
 }
 const g={G1:0,G2:0,G3:0};for(const x of races)if(x.finish===1&&x.grade in g)g[x.grade]++;
 return {version:LEGACY_VERSION,foal,races,summary:{starts:races.length,wins,gradedWins:g,retirementAge:lastAge,retirementReason:retire,injuryEvents,mainJockey,permanentChanges,temporaryRides},fictional:true};
}

function simulateV5(foal){
 const r=rng(foal.seed+'|career|'+foal.sireId+'|'+foal.damId),s=foal.stats;
 let wins=0,level=0,highest=0,last=-100,fatigue=0,restUntil=-100,injuryEvents=0,retire='年齢による引退',lastAge=2;
 const jr=rng(foal.seed+'|jockey|'+foal.sireId+'|'+foal.damId);
 let mainJockey=pick(jr,JOCKEYS),lastJockey=null,permanentChanges=0,temporaryRides=0,consecutiveLosses=0;
 const races=[],debut=foal.growth==='早熟'?6:foal.growth==='早め'?7:foal.growth==='遅め'?9:11;
 const maxAge=foal.sex==='F'?6:7;
 const surface=s.turf>=s.dirt?'turf':'dirt';
 const route=surface==='turf'&&foal.growth!=='晩成'&&foal.preferredDistance>=1800&&foal.preferredDistance<=2600?(foal.sex==='F'&&foal.preferredDistance<=2200?'filly':'classic'):null;
 const targets=route==='filly'?{4:'春季牝馬クラシック',5:'春季牝馬優駿',10:'秋季牝馬クラシック'}:route==='classic'?{4:'春のクラシック',6:'若駒ダービー',10:'秋のクラシック'}:{};
 const rr=rng(foal.seed+'|race-details|'+foal.sireId+'|'+foal.damId);
 const growthPeak={'早熟':3,'早め':4,'遅め':5,'晩成':6}[foal.growth];
 outer:for(let age=2;age<=maxAge;age++){
  let yearRaces=0;
  for(let month=1;month<=12;month++){
   lastAge=age;fatigue=Math.max(0,fatigue-9);
   const t=age*12+month;
   const target=age===3?targets[month]:null;
   const qualified=age===3&&wins>=2&&route!==null;
   const adjacent=qualified&&target&&t-last===1&&route==='filly'&&month===5&&races.at(-1)?.name==='春季牝馬クラシック';
   if(age===2&&month<debut||(!adjacent&&t-last<2)||t<restUntil||yearRaces>=(age===2?4:6))continue;
   // Skip the month before a planned target, allowing rest and preserving classic eligibility.
   if(qualified&&!target&&targets[month+1])continue;
   if(!target&&r()<.16&&races.length)continue;
   const grade=races.length===0?'新馬':wins===0?'未勝利':level<4?['','1勝クラス','2勝クラス','3勝クラス'][level]:highest>=7?'G1':level>=5?'G2':'G3';
   let race=qualified&&target?calendar.find(x=>x.name===target):null;
   if(!race&&level>=4){
    const eligible=calendar.filter(c=>c.month===month&&age>=c.min&&(!c.max||age<=c.max)&&(!c.sex||c.sex===foal.sex)&&c.surface===surface&&Math.abs(c.distance-foal.preferredDistance)<=800&&gradeScore[c.grade]<=Math.max(level+2,highest)&&gradeScore[c.grade]>=(highest>=7?7:Math.max(4,highest-1)));
    if(eligible.length)race=eligible.sort((a,b)=>Math.abs(a.distance-foal.preferredDistance)-Math.abs(b.distance-foal.preferredDistance))[0];
    else if(highest>=7){if(age===maxAge&&month>=10)break;continue;}
    else if(r()<.4)continue;
   }
   if(!race){
    if(level>=4&&age===2&&month<9)continue;
    const g=level>=4?(highest>=6?'G2':highest>=5?'G3':'OP'):grade;
    race={name:g+'競走',grade:g,surface,distance:age===2?Math.min(2000,foal.preferredDistance):foal.preferredDistance};
   }
   const field=12+Math.floor(r()*7),condition=pick(r,['良','良','良','良','良','良','稍重','稍重','重','不良']);
   const ability=s.speed*.42+s.stamina*.23+s.power*.15+s[surface]*.2;
   const perf=ability-Math.abs(age-growthPeak)*3-Math.abs(race.distance-foal.preferredDistance)/100-(condition==='良'?0:(100-s.wet)*.08)-fatigue*.2;
   const difficulty=55+gradeScore[race.grade]*4;
   const strength=perf-difficulty;
   const odds=clamp(1/(1+Math.exp(-strength/9)),.008,.92);
   const popularity=clamp(Math.round(1+(1-odds)*(field-1)),1,field);
   const finish=r()<odds*.76?1:clamp(2+Math.floor(r()*Math.max(1,Math.round((1-odds*.75)*(field-1)))),2,field);
   const margin=finish===1?Math.round(clamp((strength+12)/11+rr()*2.2,.1,10)*10)/10:Math.round(clamp((finish-1)*(.25+rr()*.65),.1,18)*10)/10;
   const final3f=Math.round(clamp((surface==='turf'?35.9:38.1)+(100-s.speed)*.038+(condition==='良'?0:condition==='稍重'?.4:1.1)+(rr()-.5)*2.6,31,45)*10)/10;
   if(finish===1){wins++;highest=Math.max(highest,gradeScore[race.grade]);level=Math.min(7,Math.max(level+1,gradeScore[race.grade]));}
   let jockey=mainJockey,rideReason=races.length?'主戦継続':'新馬からの主戦';
   if(races.length){
    if(consecutiveLosses>=4&&permanentChanges<2&&jr()<.10){
     mainJockey=pick(jr,JOCKEYS.filter(j=>j!==mainJockey&&j!==lastJockey));jockey=mainJockey;permanentChanges++;consecutiveLosses=0;rideReason='主戦変更（成績を考慮）';
    }else if(lastJockey!==mainJockey){rideReason='主戦復帰';}
    else if(jr()<.035){jockey=pick(jr,JOCKEYS.filter(j=>j!==mainJockey));temporaryRides++;rideReason='一時的な代打';}
   }
   consecutiveLosses=finish===1?0:consecutiveLosses+1;lastJockey=jockey;
   races.push({age,month,name:race.name,grade:race.grade,surface:race.surface,distance:race.distance,condition,finish,field,popularity,jockey,mainJockey,rideReason,margin,final3f});
   yearRaces++;last=t;fatigue+=18;
   const injuryChance=clamp((100-s.durability)*.00032+fatigue*.00014,.002,.06);
   if(r()<injuryChance){injuryEvents++;if(r()<.24){retire='故障による引退（ゲーム内）';break outer;}restUntil=t+3+Math.floor(r()*4);}
   if(wins===0&&((age===3&&month>=9&&races.length>=5)||(age>=4&&races.length>=5))){retire='成績による引退';break outer;}
  }
 }
 const g={G1:0,G2:0,G3:0};for(const x of races)if(x.finish===1&&x.grade in g)g[x.grade]++;
 return {version:V5_VERSION,foal,races,summary:{starts:races.length,wins,gradedWins:g,retirementAge:lastAge,retirementReason:retire,injuryEvents,mainJockey,permanentChanges,temporaryRides},fictional:true};
}


const calendarV6=[...calendar,
 {month:2,name:'春季開幕王座',grade:'G1',surface:'turf',distance:2000,min:4},
 {month:10,name:'秋季中距離王座',grade:'G1',surface:'turf',distance:2000,min:4},
 {month:4,name:'若駒ダート第一冠',grade:'G1',surface:'dirt',distance:1800,min:3,max:3}
];
function simulateV6(foal){
 const r=rng(foal.seed+'|career|'+foal.sireId+'|'+foal.damId),s=foal.stats;
 let wins=0,level=0,highest=0,last=-100,fatigue=0,restUntil=-100,injuryEvents=0,retire='年齢による引退',lastAge=2;
 const jr=rng(foal.seed+'|jockey|'+foal.sireId+'|'+foal.damId);
 let mainJockey=pick(jr,JOCKEYS),lastJockey=null,permanentChanges=0,temporaryRides=0,consecutiveLosses=0;
 const races=[],debut=foal.growth==='早熟'?6:foal.growth==='早め'?7:foal.growth==='遅め'?9:11;
 const maxAge=foal.sex==='F'?6:7;
 const choice=foal.routeChoice||'auto';validateRoute(choice,foal.sex);
 const explore=rng(foal.seed+'|juvenile-surface|'+foal.sireId+'|'+foal.damId);
 const firstSurface=explore()<(s.turf/(s.turf+s.dirt))?'turf':'dirt';
 let surface=firstSurface,route=null,targets={};
 const rr=rng(foal.seed+'|race-details|'+foal.sireId+'|'+foal.damId);
 const growthPeak={'早熟':3,'早め':4,'遅め':5,'晩成':6}[foal.growth];
 outer:for(let age=2;age<=maxAge;age++){
  let yearRaces=0;
  if(age===3){route=routeV9(choice==='auto'?recommendRoute(foal,races):choice);surface=route.surface;}
  targets=age>=3?(route?.targets[age]|| (age>=4?route?.targets.adult:null)||{}):{};
  for(let month=1;month<=12;month++){
   lastAge=age;fatigue=Math.max(0,fatigue-9);
   const t=age*12+month;
   if(age===2)surface=races.length===1&&highest<7?(firstSurface==='turf'?'dirt':'turf'):firstSurface;
   const target=targets[month];
   const qualified=age>=3&&(age===3?wins>=2:level>=4);
   const adjacent=qualified&&target&&t-last===1&&(route?.id==='filly'&&age===3&&month===5&&races.at(-1)?.name==='春季牝馬クラシック'||route?.id==='autumn'&&age>=4&&[11,12].includes(month)&&Object.values(targets).includes(races.at(-1)?.name));
   if(age===2&&month<debut||(!adjacent&&t-last<2)||t<restUntil||yearRaces>=(age===2?4:6))continue;
   // Skip the month before a planned target, allowing rest and preserving classic eligibility.
   if(qualified&&!target&&targets[month+1])continue;
   if(!target&&r()<.16&&races.length)continue;
   const grade=races.length===0?'新馬':wins===0?'未勝利':level<4?['','1勝クラス','2勝クラス','3勝クラス'][level]:highest>=7?'G1':level>=5?'G2':'G3';
   let race=qualified&&target?calendarV6.find(x=>x.name===target&&age>=x.min&&(!x.max||age<=x.max)&&(!x.sex||x.sex===foal.sex)&&x.surface===surface&&(highest<7||x.grade==='G1')):null;
   if(!race&&(level>=4||age===2&&wins>=1)){
    const eligible=calendarV6.filter(c=>c.month===month&&age>=c.min&&(!c.max||age<=c.max)&&(!c.sex||c.sex===foal.sex)&&c.surface===surface&&(!Object.values(V6_ROUTES.filter(x=>['classic','filly','dirt-classic'].includes(x.id)).flatMap(x=>Object.values(x.targets[3]||{}))).includes(c.name)||Object.values(targets).includes(c.name))&&Math.abs(c.distance-(age>=3?route.distance:foal.preferredDistance))<= (age>=3?600:800)&&gradeScore[c.grade]<= (age===2?(wins>=2?7:6):Math.max(level+2,highest))&&gradeScore[c.grade]>=(highest>=7?7:Math.max(4,highest-1)));
    if(eligible.length)race=eligible.sort((a,b)=>Math.abs(a.distance-(route?.distance||foal.preferredDistance))-Math.abs(b.distance-(route?.distance||foal.preferredDistance)))[0];
    else if(highest>=7){if(age===maxAge&&month>=10)break;continue;}
    else if(r()<.4)continue;
   }
   if(!race){
    if(level>=4&&age===2&&month<9)continue;
    const g=level>=4?'OP':grade;
    if(highest>=5&&level>=4)continue;
    race={name:g+'競走',grade:g,surface,distance:age===2?Math.min(2000,foal.preferredDistance):route.distance};
   }
   const field=12+Math.floor(r()*7),condition=pick(r,['良','良','良','良','良','良','稍重','稍重','重','不良']);
   const ability=s.speed*.42+s.stamina*.23+s.power*.15+s[surface]*.2;
   const perf=ability-Math.abs(age-growthPeak)*3-Math.abs(race.distance-foal.preferredDistance)/100-(condition==='良'?0:(100-s.wet)*.08)-fatigue*.2;
   const difficulty=55+gradeScore[race.grade]*4;
   const strength=perf-difficulty;
   const odds=clamp(1/(1+Math.exp(-strength/9)),.008,.92);
   const popularity=clamp(Math.round(1+(1-odds)*(field-1)),1,field);
   const finish=r()<odds*.76?1:clamp(2+Math.floor(r()*Math.max(1,Math.round((1-odds*.75)*(field-1)))),2,field);
   const margin=finish===1?Math.round(clamp((strength+12)/11+rr()*2.2,.1,10)*10)/10:Math.round(clamp((finish-1)*(.25+rr()*.65),.1,18)*10)/10;
   const final3f=Math.round(clamp((surface==='turf'?35.9:38.1)+(100-s.speed)*.038+(condition==='良'?0:condition==='稍重'?.4:1.1)+(rr()-.5)*2.6,31,45)*10)/10;
   if(finish===1){wins++;highest=Math.max(highest,gradeScore[race.grade]);level=Math.min(7,Math.max(level+1,gradeScore[race.grade]));}
   let jockey=mainJockey,rideReason=races.length?'主戦継続':'新馬からの主戦';
   if(races.length){
    if(consecutiveLosses>=4&&permanentChanges<2&&jr()<.10){
     mainJockey=pick(jr,JOCKEYS.filter(j=>j!==mainJockey&&j!==lastJockey));jockey=mainJockey;permanentChanges++;consecutiveLosses=0;rideReason='主戦変更（成績を考慮）';
    }else if(lastJockey!==mainJockey){rideReason='主戦復帰';}
    else if(jr()<.035){jockey=pick(jr,JOCKEYS.filter(j=>j!==mainJockey));temporaryRides++;rideReason='一時的な代打';}
   }
   consecutiveLosses=finish===1?0:consecutiveLosses+1;lastJockey=jockey;
   races.push({age,month,name:race.name,grade:race.grade,surface:race.surface,distance:race.distance,condition,finish,field,popularity,jockey,mainJockey,rideReason,margin,final3f});
   yearRaces++;last=t;fatigue+=18;
   const injuryChance=clamp((100-s.durability)*.00032+fatigue*.00014,.002,.06);
   if(r()<injuryChance){injuryEvents++;if(r()<.24){retire='故障による引退（ゲーム内）';break outer;}restUntil=t+3+Math.floor(r()*4);}
   if(wins===0&&((age===3&&month>=9&&races.length>=5)||(age>=4&&races.length>=5))){retire='成績による引退';break outer;}
  }
 }
 const g={G1:0,G2:0,G3:0};for(const x of races)if(x.finish===1&&x.grade in g)g[x.grade]++;
 return {version:V6_VERSION,foal,races,summary:{starts:races.length,wins,gradedWins:g,retirementAge:lastAge,retirementReason:retire,injuryEvents,mainJockey,permanentChanges,temporaryRides,route:route?.id||null,routeChoice:choice},fictional:true};
}


const rankGrade=g=>({JpnI:7,JpnII:6,JpnIII:5,地方重賞:5,地方A:3,地方B:2,地方C:1}[g]??gradeScore[g]);
const eligibleAffiliation=(r,a)=>r.venue==='exchange'||r.venue==='local'&&a==='local'||r.venue==='central'&&a==='central';
const calendarV7=[...calendarV6.map(r=>{
 if(r.surface==='turf')return {...r,venue:'central'};
 const exchange=['若駒ダート第一冠','若駒ダート優駿','若駒ダート王座','二歳ダート王座','春季ダートマイル杯','秋季ダートマイル杯','夏季ダート王冠','冬季ダート大賞','若駒ダート前哨戦'].includes(r.name);
 return {...r,venue:exchange?'exchange':'central',grade:exchange?(r.name==='冬季ダート大賞'?'G1':r.grade==='G1'?'JpnI':r.grade==='G2'?'JpnII':'JpnIII'):r.grade};
}),
 ...[
 [2,'交流ダート中距離杯','JpnII',2000,4],[9,'交流ダートマイル前哨戦','JpnII',1600,3],[3,'交流スプリント杯','JpnIII',1200,4],[11,'交流短距離王座','JpnI',1200,3],
 [4,'交流牝馬杯','JpnIII',1800,4,'F'],[11,'交流牝馬王座','JpnI',1800,3,'F']
 ].map(([month,name,grade,distance,min,sex])=>({month,name,grade,distance,min,sex,surface:'dirt',venue:'exchange'})),
 ...[
 [3,'地方短距離杯',1200],[8,'地方スプリント王座',1200],[4,'地方マイル杯',1600],[9,'地方マイル王座',1600],[5,'地方中距離杯',2000],[8,'地方女王杯',1800,'F'],[12,'地方若駒杯',1600,null,2]
 ].map(([month,name,distance,sex,min])=>({month,name,grade:'地方重賞',distance,min:min||3,max:min===2?2:undefined,sex,surface:'dirt',venue:'local'}))
];
function simulateV7(foal){
 const r=rng(foal.seed+'|career|'+foal.sireId+'|'+foal.damId),s=foal.stats;
 let wins=0,level=0,highest=0,last=-100,fatigue=0,restUntil=-100,injuryEvents=0,retire='年齢による引退',lastAge=2;
 const jr=rng(foal.seed+'|jockey|'+foal.sireId+'|'+foal.damId);
 let mainJockey=pick(jr,JOCKEYS),lastJockey=null,permanentChanges=0,temporaryRides=0,consecutiveLosses=0;
 const races=[],debut=foal.growth==='早熟'?6:foal.growth==='早め'?7:foal.growth==='遅め'?9:11;
 const maxAge=foal.sex==='F'?6:7;
 const choice=foal.routeChoice||'auto';validateRoute(choice,foal.sex);
 if(!['auto','central','local'].includes(foal.startChoice))throw Error('Invalid affiliation');
 if(choice!=='auto'&&!availableRoutes(foal).some(x=>x.id===choice))throw Error('Invalid route for affiliation');
 let affiliation=initialAffiliation(foal),localWins=0,localStarts=0,centralWins=0,transferred=false,returned=false,transferPending=false;
 const origin=affiliation,transfers=[];
 const tr=rng(foal.seed+'|transfer|'+foal.sireId+'|'+foal.damId);
 const changeAffiliation=(to,age,month,reason)=>{
  transfers.push({age,month,from:affiliation,to,reason});
  affiliation=to;mainJockey=pick(jr,to==='local'?LOCAL_JOCKEYS:JOCKEYS);lastJockey=null;consecutiveLosses=0;
  const elite=highest>=7;level=elite?7:to==='local'?Math.min(3,centralWins):Math.min(3,localWins);highest=elite?7:0;
 };
 if(affiliation==='local')mainJockey=pick(jr,LOCAL_JOCKEYS);

 const explore=rng(foal.seed+'|juvenile-surface|'+foal.sireId+'|'+foal.damId);
 const firstSurface=affiliation==='local'?'dirt':explore()<(s.turf/(s.turf+s.dirt))?'turf':'dirt';
 let surface=firstSurface,route=null,targets={};
 const rr=rng(foal.seed+'|race-details|'+foal.sireId+'|'+foal.damId);
 const growthPeak={'早熟':3,'早め':4,'遅め':5,'晩成':6}[foal.growth];
 outer:for(let age=2;age<=maxAge;age++){
  let yearRaces=0;
  if(age===3){route=routeV9(choice==='auto'?(affiliation==='local'?localRoute(foal):recommendRoute(foal,races)):choice);surface=route.surface;}
  targets=age>=3?(route?.targets[age]|| (age>=4?route?.targets.adult:null)||{}):{};
  for(let month=1;month<=12;month++){
   lastAge=age;fatigue=Math.max(0,fatigue-9);
   const t=age*12+month;
   if(age===2)surface=affiliation==='local'?'dirt':races.length===1&&highest<7?(firstSurface==='turf'?'dirt':'turf'):firstSurface;
   if(age===3&&month===1&&affiliation==='central'&&route?.local){changeAffiliation('local',age,month,'地方路線への転籍');transferred=true;restUntil=Math.max(restUntil,t+1);}
   if(transferPending&&t>=restUntil){changeAffiliation('local',age,month,'中央登録抹消・地方へ転籍');transferred=true;transferPending=false;route=routeV9(localRoute(foal));surface='dirt';targets=route.targets[age]||route.targets.adult||{};}
   if(age>=4&&affiliation==='local'&&localWins>=3&&!returned&&(choice==='auto'||!route?.local)&&s.dirt>=65&&tr()<.08&&t>=restUntil){changeAffiliation('central',age,month,'地方で実績を積み中央へ再登録');returned=true;restUntil=t+1;route=routeV9(foal.preferredDistance<=1700?'dirt-mile':'dirt-middle');targets=route.targets.adult||{};}
   if(affiliation==='local')surface='dirt';
   const target=targets[month];
   const qualified=age>=3&&(age===3?(affiliation==='local'?localWins>=2:centralWins>=2):level>=4);
   const adjacent=qualified&&target&&t-last===1&&(route?.id==='filly'&&age===3&&month===5&&races.at(-1)?.name==='春季牝馬クラシック'||route?.id==='autumn'&&age>=4&&[11,12].includes(month)&&Object.values(targets).includes(races.at(-1)?.name));
   if(age===2&&month<debut||(!adjacent&&t-last<(affiliation==='local'?1:2))||t<restUntil||yearRaces>=(age===2?4:affiliation==='local'?8:6))continue;
   // Skip the month before a planned target, allowing rest and preserving classic eligibility.
   if(qualified&&!target&&targets[month+1])continue;
   if(!target&&r()<.16&&races.length)continue;
   const grade=races.length===0?'新馬':affiliation==='local'?(localWins+Math.min(centralWins,2)===0?'地方C':localWins+Math.min(centralWins,2)<3?'地方B':'地方A'):centralWins===0&&!returned?'未勝利':level<4?['','1勝クラス','2勝クラス','3勝クラス'][level]:highest>=7?'G1':level>=5?'G2':'G3';
   let race=qualified&&target?calendarV7.find(x=>x.name===target&&age>=x.min&&(!x.max||age<=x.max)&&(!x.sex||x.sex===foal.sex)&&x.surface===surface&&eligibleAffiliation(x,affiliation)&&(highest<7||rankGrade(x.grade)===7)):null;
   if(!race&&(level>=4||age===2&&(affiliation==='local'?localWins:centralWins)>=1)){
    const eligible=calendarV7.filter(c=>c.month===month&&age>=c.min&&(!c.max||age<=c.max)&&(!c.sex||c.sex===foal.sex)&&c.surface===surface&&eligibleAffiliation(c,affiliation)&&(!Object.values(V7_ROUTES.filter(x=>['classic','filly','dirt-classic'].includes(x.id)).flatMap(x=>Object.values(x.targets[3]||{}))).includes(c.name)||Object.values(targets).includes(c.name))&&Math.abs(c.distance-(age>=3?route.distance:foal.preferredDistance))<= (age>=3?600:800)&&rankGrade(c.grade)<= (age===2?(wins>=2?7:6):Math.max(level+2,highest))&&rankGrade(c.grade)>=(highest>=7?7:Math.max(4,highest-1)));
    if(eligible.length)race=eligible.sort((a,b)=>Math.abs(a.distance-(route?.distance||foal.preferredDistance))-Math.abs(b.distance-(route?.distance||foal.preferredDistance)))[0];
    else if(highest>=7){if(age===maxAge&&month>=10)break;continue;}
    else if(r()<.4)continue;
   }
   if(!race){
    if(level>=4&&age===2&&month<9)continue;
    const g=affiliation==='local'?grade:level>=4?'OP':grade;
    if(highest>=7||highest>=5&&level>=4&&affiliation==='central')continue;
    race={name:g+'競走',grade:g,venue:affiliation==='local'?'local':'central',surface,distance:age===2?Math.min(2000,foal.preferredDistance):route.distance};
   }
   const field=12+Math.floor(r()*7),condition=pick(r,['良','良','良','良','良','良','稍重','稍重','重','不良']);
   const ability=s.speed*.42+s.stamina*.23+s.power*.15+s[surface]*.2;
   const perf=ability-Math.abs(age-growthPeak)*3-Math.abs(race.distance-foal.preferredDistance)/100-(condition==='良'?0:(100-s.wet)*.08)-fatigue*.2;
   const difficulty=(affiliation==='local'&&race.venue==='local'?46:55)+rankGrade(race.grade)*4;
   const strength=perf-difficulty;
   const odds=clamp(1/(1+Math.exp(-strength/9)),.008,.92);
   const popularity=clamp(Math.round(1+(1-odds)*(field-1)),1,field);
   const finish=r()<odds*.76?1:clamp(2+Math.floor(r()*Math.max(1,Math.round((1-odds*.75)*(field-1)))),2,field);
   const margin=finish===1?Math.round(clamp((strength+12)/11+rr()*2.2,.1,10)*10)/10:Math.round(clamp((finish-1)*(.25+rr()*.65),.1,18)*10)/10;
   const final3f=Math.round(clamp((surface==='turf'?35.9:38.1)+(100-s.speed)*.038+(condition==='良'?0:condition==='稍重'?.4:1.1)+(rr()-.5)*2.6,31,45)*10)/10;
   if(finish===1){wins++;if(affiliation==='local')localWins++;else centralWins++;highest=Math.max(highest,rankGrade(race.grade));level=Math.min(7,Math.max(level+1,rankGrade(race.grade)));}
   let jockey=mainJockey,rideReason=races.length?(lastJockey===null?'転籍後の主戦':'主戦継続'):'新馬からの主戦';
   if(races.length&&lastJockey!==null){
    if(consecutiveLosses>=4&&permanentChanges<2&&jr()<.10){
     mainJockey=pick(jr,(affiliation==='local'?LOCAL_JOCKEYS:JOCKEYS).filter(j=>j!==mainJockey&&j!==lastJockey));jockey=mainJockey;permanentChanges++;consecutiveLosses=0;rideReason='主戦変更（成績を考慮）';
    }else if(lastJockey!==mainJockey){rideReason='主戦復帰';}
    else if(jr()<.035){jockey=pick(jr,(affiliation==='local'?LOCAL_JOCKEYS:JOCKEYS).filter(j=>j!==mainJockey));temporaryRides++;rideReason='一時的な代打';}
   }
   consecutiveLosses=finish===1?0:consecutiveLosses+1;lastJockey=jockey;
   races.push({age,month,name:race.name,grade:race.grade,surface:race.surface,distance:race.distance,condition,finish,field,popularity,jockey,mainJockey,rideReason,margin,final3f,affiliation,venue:race.venue||'central'});
   yearRaces++;if(affiliation==='local')localStarts++;last=t;fatigue+=18;
   const injuryChance=clamp((100-s.durability)*.00032+fatigue*.00014,.002,.06);
   if(r()<injuryChance){injuryEvents++;if(r()<.24){retire='故障による引退（ゲーム内）';break outer;}restUntil=t+3+Math.floor(r()*4);}
   if(affiliation==='central'&&centralWins===0&&age>=3&&month>=9&&races.length>=4&&!transferred&&!returned){
    if(s.durability>=38&&tr()<clamp(.25+s.dirt/140,.4,.85)){transferPending=true;restUntil=Math.max(restUntil,t+2);continue;}
    retire='中央登録抹消・引退（ゲーム内）';break outer;
   }
   if(affiliation==='local'&&localWins===0&&localStarts>=8){retire='地方で成績不振による引退';break outer;}
  }
 }
 const g={G1:0,G2:0,G3:0},j={JpnI:0,JpnII:0,JpnIII:0,地方重賞:0};for(const x of races)if(x.finish===1&&x.grade in j)j[x.grade]++;for(const x of races)if(x.finish===1&&x.grade in g)g[x.grade]++;
 return {version:V7_VERSION,foal,races,summary:{starts:races.length,wins,gradedWins:g,retirementAge:lastAge,retirementReason:retire,injuryEvents,mainJockey,permanentChanges,temporaryRides,route:route?.id||null,routeChoice:choice,originAffiliation:origin,finalAffiliation:affiliation,transfers,jpnWins:j,centralWins,localWins},fictional:true};
}


// Fictional monthly regional programme. Actual venue names are geographic labels;
// dates, distances, entry rules and competition names are game abstractions.
const calendarV8=[...calendarV7.map(r=>({...r,...(r.venue==='exchange'?{track:({
 '若駒ダート第一冠':'大井','若駒ダート優駿':'大井','若駒ダート王座':'大井','二歳ダート王座':'川崎','春季ダートマイル杯':'船橋','秋季ダートマイル杯':'盛岡','夏季ダート王冠':'大井','冬季ダート大賞':'大井','交流スプリント杯':'高知','交流短距離王座':'大井','交流牝馬杯':'船橋','交流牝馬王座':'川崎','交流ダート中距離杯':'佐賀','交流ダートマイル前哨戦':'金沢','若駒ダート前哨戦':'船橋'})[r.name]}:{})})),
 ...REGIONS.flatMap(region=>[
 [4,'地区春季三冠',1600],[6,'地区初夏三冠',1800],[9,'地区秋季三冠',2000]
 ].map(([month,name,distance])=>({month,name,grade:'地方重賞',surface:'dirt',distance,min:3,max:3,venue:'local',region:region.id}))),
 ...[[3,'南関東若駒杯',1600,'大井'],[5,'南関東若駒王座',1800,'大井'],[7,'南関東夏季優駿',2100,'川崎']].map(([month,name,distance,track])=>({month,name,grade:'地方重賞',surface:'dirt',distance,min:3,max:3,venue:'local',region:'south-kanto',track}))
];
const venueRegion=track=>REGIONS.find(x=>x.tracks.includes(track))?.id||null;
const nearestDistance=(region,d)=>region.distances.reduce((a,b)=>Math.abs(a-d)<=Math.abs(b-d)?a:b);
function simulateV8(foal){
 const r=rng(foal.seed+'|career|'+foal.sireId+'|'+foal.damId),s=foal.stats;
 let wins=0,level=0,highest=0,last=-100,fatigue=0,restUntil=-100,injuryEvents=0,retire='年齢による引退',lastAge=2;
 const jr=rng(foal.seed+'|jockey|'+foal.sireId+'|'+foal.damId);
 let mainJockey=pick(jr,JOCKEYS),lastJockey=null,permanentChanges=0,temporaryRides=0,consecutiveLosses=0;
 const races=[],debut=foal.growth==='早熟'?6:foal.growth==='早め'?7:foal.growth==='遅め'?9:11;
 const maxAge=foal.sex==='F'?6:7;
 const choice=foal.routeChoice||'auto';validateRoute(choice,foal.sex);
 if(!['auto','central','local'].includes(foal.startChoice))throw Error('Invalid affiliation');
 if(choice!=='auto'&&!availableRoutes(foal).some(x=>x.id===choice))throw Error('Invalid route for affiliation');
 let affiliation=initialAffiliation(foal),localWins=0,localStarts=0,centralWins=0,transferred=false,returned=false,transferPending=false;
 const origin=affiliation,transfers=[];const home=homeRegion(foal),homeData=regionById(home);if(!homeData)throw Error('Invalid region');
 const trackRng=rng(foal.seed+'|track|'+foal.sireId+'|'+foal.damId);
 const regionalEligible=x=>(!x.region||x.region===home)&&(!['地区春季三冠','地区初夏三冠','地区秋季三冠','南関東若駒杯','南関東若駒王座','南関東夏季優駿'].includes(x.name)||Object.values(targets).includes(x.name));
 let awayStarts=0;
 const tr=rng(foal.seed+'|transfer|'+foal.sireId+'|'+foal.damId);
 const changeAffiliation=(to,age,month,reason)=>{
  transfers.push({age,month,from:affiliation,to,reason,region:to==='local'?home:null});
  affiliation=to;mainJockey=pick(jr,to==='local'?LOCAL_JOCKEYS:JOCKEYS);lastJockey=null;consecutiveLosses=0;
  const elite=highest>=7;level=elite?7:to==='local'?Math.min(3,centralWins):Math.min(3,localWins);highest=elite?7:0;
 };
 if(affiliation==='local')mainJockey=pick(jr,LOCAL_JOCKEYS);

 const explore=rng(foal.seed+'|juvenile-surface|'+foal.sireId+'|'+foal.damId);
 const firstSurface=affiliation==='local'?'dirt':explore()<(s.turf/(s.turf+s.dirt))?'turf':'dirt';
 let surface=firstSurface,route=null,targets={};
 const rr=rng(foal.seed+'|race-details|'+foal.sireId+'|'+foal.damId);
 const growthPeak={'早熟':3,'早め':4,'遅め':5,'晩成':6}[foal.growth];
 outer:for(let age=2;age<=maxAge;age++){
  let yearRaces=0;
  if(age===3){route=routeV9(choice==='auto'?(affiliation==='local'?(foal.growth!=='晩成'&&foal.preferredDistance>=1600&&foal.preferredDistance<=2200?'regional-classic':localRoute(foal)):recommendRoute(foal,races)):choice);surface=route.surface;}
  targets=age>=3?(route?.targets[age]|| (age>=4?route?.targets.adult:null)||{}):{};
  for(let month=1;month<=12;month++){
   lastAge=age;fatigue=Math.max(0,fatigue-9);
   const t=age*12+month;
   if(age===2)surface=affiliation==='local'?'dirt':races.length===1&&highest<7?(firstSurface==='turf'?'dirt':'turf'):firstSurface;
   if(age===3&&month===1&&affiliation==='central'&&route?.local){changeAffiliation('local',age,month,'地方路線への転籍');transferred=true;restUntil=Math.max(restUntil,t+1);}
   if(transferPending&&t>=restUntil){changeAffiliation('local',age,month,'中央登録抹消・地方へ転籍');transferred=true;transferPending=false;route=routeV9(localRoute(foal));surface='dirt';targets=route.targets[age]||route.targets.adult||{};}
   if(age>=4&&affiliation==='local'&&localWins>=3&&!returned&&(choice==='auto'||!route?.local)&&s.dirt>=65&&tr()<.08&&t>=restUntil){changeAffiliation('central',age,month,'地方で実績を積み中央へ再登録');returned=true;restUntil=t+1;route=routeV9(foal.preferredDistance<=1700?'dirt-mile':'dirt-middle');targets=route.targets.adult||{};}
   if(affiliation==='local')surface='dirt';
   const target=targets[month];
   const qualified=age>=3&&(age===3?(affiliation==='local'?localWins>=2:centralWins>=2):level>=4);
   const adjacent=qualified&&target&&t-last===1&&(route?.id==='filly'&&age===3&&month===5&&races.at(-1)?.name==='春季牝馬クラシック'||route?.id==='autumn'&&age>=4&&[11,12].includes(month)&&Object.values(targets).includes(races.at(-1)?.name));
   if(age===2&&month<debut||(!adjacent&&t-last<(affiliation==='local'?1:2))||t<restUntil||yearRaces>=(age===2?4:affiliation==='local'?8:6))continue;
   // Skip the month before a planned target, allowing rest and preserving classic eligibility.
   if(qualified&&!target&&targets[month+1])continue;
   if(!target&&r()<.16&&races.length)continue;
   const grade=races.length===0?'新馬':affiliation==='local'?(localWins+Math.min(centralWins,2)===0?'地方C':localWins+Math.min(centralWins,2)<3?'地方B':'地方A'):centralWins===0&&!returned?'未勝利':level<4?['','1勝クラス','2勝クラス','3勝クラス'][level]:highest>=7?'G1':level>=5?'G2':'G3';
   let race=qualified&&target?calendarV8.find(x=>x.name===target&&age>=x.min&&(!x.max||age<=x.max)&&(!x.sex||x.sex===foal.sex)&&x.surface===surface&&eligibleAffiliation(x,affiliation)&&regionalEligible(x)&&(highest<7||rankGrade(x.grade)===7)):null;
   if(!race&&(level>=4||age===2&&(affiliation==='local'?localWins:centralWins)>=1)){
    const eligible=calendarV8.filter(c=>c.month===month&&age>=c.min&&(!c.max||age<=c.max)&&(!c.sex||c.sex===foal.sex)&&c.surface===surface&&eligibleAffiliation(c,affiliation)&&regionalEligible(c)&&(!Object.values(V8_ROUTES.filter(x=>['classic','filly','dirt-classic'].includes(x.id)).flatMap(x=>Object.values(x.targets[3]||{}))).includes(c.name)||Object.values(targets).includes(c.name))&&Math.abs(c.distance-(age>=3?route.distance:foal.preferredDistance))<= (age>=3?600:800)&&rankGrade(c.grade)<= (age===2?(wins>=2?7:6):Math.max(level+2,highest))&&rankGrade(c.grade)>=(highest>=7?7:Math.max(4,highest-1)));
    if(eligible.length)race=eligible.sort((a,b)=>Math.abs(a.distance-(route?.distance||foal.preferredDistance))-Math.abs(b.distance-(route?.distance||foal.preferredDistance)))[0];
    else if(highest>=7){if(age===maxAge&&month>=10)break;continue;}
    else if(r()<.4)continue;
   }
   if(!race){
    if(level>=4&&age===2&&month<9)continue;
    const g=affiliation==='local'?grade:level>=4?'OP':grade;
    if(highest>=7||highest>=5&&level>=4&&affiliation==='central')continue;
    race={name:g+'競走',grade:g,venue:affiliation==='local'?'local':'central',surface,distance:age===2?Math.min(2000,foal.preferredDistance):route.distance};
   }
   const track=race.track||(race.venue==='local'?pick(trackRng,homeData.tracks):race.venue==='exchange'?'大井':null);
   const region=venueRegion(track),away=affiliation==='local'&&race.venue==='exchange'&&region!==home;
   if(away&&t-last<2)continue;
   if(race.venue==='local')race={...race,distance:nearestDistance(homeData,race.distance)};
   if(away){fatigue+=8;awayStarts++;}
   const field=12+Math.floor(r()*7),condition=pick(r,['良','良','良','良','良','良','稍重','稍重','重','不良']);
   const ability=s.speed*.42+s.stamina*.23+s.power*.15+s[surface]*.2;
   const perf=ability-Math.abs(age-growthPeak)*3-Math.abs(race.distance-foal.preferredDistance)/100-(condition==='良'?0:(100-s.wet)*.08)-fatigue*.2;
   const difficulty=(affiliation==='local'&&race.venue==='local'?46:55)+rankGrade(race.grade)*4;
   const strength=perf-difficulty;
   const odds=clamp(1/(1+Math.exp(-strength/9)),.008,.92);
   const popularity=clamp(Math.round(1+(1-odds)*(field-1)),1,field);
   const finish=r()<odds*.76?1:clamp(2+Math.floor(r()*Math.max(1,Math.round((1-odds*.75)*(field-1)))),2,field);
   const margin=finish===1?Math.round(clamp((strength+12)/11+rr()*2.2,.1,10)*10)/10:Math.round(clamp((finish-1)*(.25+rr()*.65),.1,18)*10)/10;
   const final3f=Math.round(clamp((surface==='turf'?35.9:38.1)+(100-s.speed)*.038+(condition==='良'?0:condition==='稍重'?.4:1.1)+(rr()-.5)*2.6,31,45)*10)/10;
   if(finish===1){wins++;if(affiliation==='local')localWins++;else centralWins++;highest=Math.max(highest,rankGrade(race.grade));level=Math.min(7,Math.max(level+1,rankGrade(race.grade)));}
   let jockey=mainJockey,rideReason=races.length?(lastJockey===null?'転籍後の主戦':'主戦継続'):'新馬からの主戦';
   if(races.length&&lastJockey!==null){
    if(consecutiveLosses>=4&&permanentChanges<2&&jr()<.10){
     mainJockey=pick(jr,(affiliation==='local'?LOCAL_JOCKEYS:JOCKEYS).filter(j=>j!==mainJockey&&j!==lastJockey));jockey=mainJockey;permanentChanges++;consecutiveLosses=0;rideReason='主戦変更（成績を考慮）';
    }else if(lastJockey!==mainJockey){rideReason='主戦復帰';}
    else if(jr()<.035){jockey=pick(jr,(affiliation==='local'?LOCAL_JOCKEYS:JOCKEYS).filter(j=>j!==mainJockey));temporaryRides++;rideReason='一時的な代打';}
   }
   consecutiveLosses=finish===1?0:consecutiveLosses+1;lastJockey=jockey;
   races.push({age,month,name:race.name,grade:race.grade,surface:race.surface,distance:race.distance,condition,finish,field,popularity,jockey,mainJockey,rideReason,margin,final3f,affiliation,venue:race.venue||'central',track,region,homeRegion:affiliation==='local'?home:null,away,displayName:race.venue==='local'&&!race.name.startsWith('南関東')?homeData.label+' '+race.name:race.name});
   yearRaces++;if(affiliation==='local')localStarts++;last=t;fatigue+=18;
   const injuryChance=clamp((100-s.durability)*.00032+fatigue*.00014,.002,.06);
   if(r()<injuryChance){injuryEvents++;if(r()<.24){retire='故障による引退（ゲーム内）';break outer;}restUntil=t+3+Math.floor(r()*4);}
   if(affiliation==='central'&&centralWins===0&&age>=3&&month>=9&&races.length>=4&&!transferred&&!returned){
    if(s.durability>=38&&tr()<clamp(.25+s.dirt/140,.4,.85)){transferPending=true;restUntil=Math.max(restUntil,t+2);continue;}
    retire='中央登録抹消・引退（ゲーム内）';break outer;
   }
   if(affiliation==='local'&&localWins===0&&localStarts>=8){retire='地方で成績不振による引退';break outer;}
  }
 }
 const g={G1:0,G2:0,G3:0},j={JpnI:0,JpnII:0,JpnIII:0,地方重賞:0};for(const x of races)if(x.finish===1&&x.grade in j)j[x.grade]++;for(const x of races)if(x.finish===1&&x.grade in g)g[x.grade]++;
 return {version:V8_VERSION,foal,races,summary:{starts:races.length,wins,gradedWins:g,retirementAge:lastAge,retirementReason:retire,injuryEvents,mainJockey,permanentChanges,temporaryRides,route:route?.id||null,routeChoice:choice,originAffiliation:origin,finalAffiliation:affiliation,transfers,jpnWins:j,centralWins,localWins,homeRegion:home,awayStarts},fictional:true};
}


// Original fictional overseas events, not an official international calendar.
const OVERSEAS_V9=[
 [3,'砂漠国際芝杯','UAE','メイダン','turf',2400],
 [3,'砂漠国際マイル','UAE','メイダン','turf',1600],
 [3,'砂漠国際ダート杯','UAE','メイダン','dirt',2000],
 [6,'英国国際マイル','英国','アスコット','turf',1600],
 [10,'欧州国際大賞','フランス','パリロンシャン','turf',2400],
 [11,'米国国際ダート大賞','米国','米国開催','dirt',2000],
 [12,'香港国際マイル','香港','沙田','turf',1600],
 [12,'香港国際芝杯','香港','沙田','turf',2000]
].map(([month,name,country,track,surface,distance])=>({month,name,country,track,surface,distance,grade:'G1',min:4,venue:'overseas'}));
function simulateV9(foal){
 const r=rng(foal.seed+'|career|'+foal.sireId+'|'+foal.damId),s=foal.stats;
 let wins=0,level=0,highest=0,last=-100,fatigue=0,restUntil=-100,injuryEvents=0,retire='年齢による引退',lastAge=2;
 const jr=rng(foal.seed+'|jockey|'+foal.sireId+'|'+foal.damId);
 let mainJockey=pick(jr,JOCKEYS),lastJockey=null,permanentChanges=0,temporaryRides=0,consecutiveLosses=0;
 const races=[],debut=foal.growth==='早熟'?6:foal.growth==='早め'?7:foal.growth==='遅め'?9:11;
 const maxAge=foal.sex==='F'?6:7;
 const choice=foal.routeChoice||'auto';validateRoute(choice,foal.sex);
 if(!['auto','central','local'].includes(foal.startChoice))throw Error('Invalid affiliation');
 if(choice!=='auto'&&!availableRoutes(foal).some(x=>x.id===choice))throw Error('Invalid route for affiliation');
 let affiliation=initialAffiliation(foal),localWins=0,localStarts=0,centralWins=0,transferred=false,returned=false,transferPending=false;
 const origin=affiliation,transfers=[];const home=homeRegion(foal),homeData=regionById(home);if(!homeData)throw Error('Invalid region');
 const trackRng=rng(foal.seed+'|track|'+foal.sireId+'|'+foal.damId);
 const regionalEligible=x=>(!x.region||x.region===home)&&(!['地区春季三冠','地区初夏三冠','地区秋季三冠','南関東若駒杯','南関東若駒王座','南関東夏季優駿'].includes(x.name)||Object.values(targets).includes(x.name));
 let awayStarts=0,overseasStarts=0,overseasWins=0,domesticTopWins=0,yearOverseas=0;
 const travelRng=rng(foal.seed+'|international|'+foal.sireId+'|'+foal.damId);
 const tr=rng(foal.seed+'|transfer|'+foal.sireId+'|'+foal.damId);
 const changeAffiliation=(to,age,month,reason)=>{
  transfers.push({age,month,from:affiliation,to,reason,region:to==='local'?home:null});
  affiliation=to;mainJockey=pick(jr,to==='local'?LOCAL_JOCKEYS:JOCKEYS);lastJockey=null;consecutiveLosses=0;
  const elite=highest>=7;level=elite?7:to==='local'?Math.min(3,centralWins):Math.min(3,localWins);highest=elite?7:0;
 };
 if(affiliation==='local')mainJockey=pick(jr,LOCAL_JOCKEYS);

 const explore=rng(foal.seed+'|juvenile-surface|'+foal.sireId+'|'+foal.damId);
 const firstSurface=affiliation==='local'?'dirt':explore()<(s.turf/(s.turf+s.dirt))?'turf':'dirt';
 let surface=firstSurface,route=null,targets={};
 const rr=rng(foal.seed+'|race-details|'+foal.sireId+'|'+foal.damId);
 const growthPeak={'早熟':3,'早め':4,'遅め':5,'晩成':6}[foal.growth];
 outer:for(let age=2;age<=maxAge;age++){
  let yearRaces=0;yearOverseas=0;
  if(age===3){route=routeV9(choice==='auto'?(affiliation==='local'?(foal.growth!=='晩成'&&foal.preferredDistance>=1600&&foal.preferredDistance<=2200?'regional-classic':localRoute(foal)):recommendRoute(foal,races)):choice);surface=route.surface;}
  targets=age>=3?(route?.targets[age]|| (age>=4?route?.targets.adult:null)||{}):{};
  for(let month=1;month<=12;month++){
   lastAge=age;fatigue=Math.max(0,fatigue-9);
   const t=age*12+month;
   if(age===2)surface=affiliation==='local'?'dirt':races.length===1&&highest<7?(firstSurface==='turf'?'dirt':'turf'):firstSurface;
   if(age===3&&month===1&&affiliation==='central'&&route?.local){changeAffiliation('local',age,month,'地方路線への転籍');transferred=true;restUntil=Math.max(restUntil,t+1);}
   if(transferPending&&t>=restUntil){changeAffiliation('local',age,month,'中央登録抹消・地方へ転籍');transferred=true;transferPending=false;route=routeV9(localRoute(foal));surface='dirt';targets=route.targets[age]||route.targets.adult||{};}
   if(age>=4&&affiliation==='local'&&localWins>=3&&!returned&&(choice==='auto'||!route?.local)&&s.dirt>=65&&tr()<.08&&t>=restUntil){changeAffiliation('central',age,month,'地方で実績を積み中央へ再登録');returned=true;restUntil=t+1;route=routeV9(foal.preferredDistance<=1700?'dirt-mile':'dirt-middle');targets=route.targets.adult||{};}
   if(affiliation==='local')surface='dirt';
   const overseasEligible=age>=4&&domesticTopWins>=1&&yearOverseas<2&&t-last>=3&&t>=restUntil&&s.durability>=45;
   const internationalRace=overseasEligible?OVERSEAS_V9.filter(x=>x.month===month&&x.surface===surface&&Math.abs(x.distance-foal.preferredDistance)<=600&&(!route?.international||!targets[month]||x.name===targets[month])).sort((a,b)=>Math.abs(a.distance-foal.preferredDistance)-Math.abs(b.distance-foal.preferredDistance))[0]:null;
   const overseasTarget=internationalRace&&(route?.international?targets[month]===internationalRace.name:choice==='auto'&&!targets[month]&&travelRng()<.14);
   const target=targets[month]||(overseasTarget?internationalRace.name:null);
   if(age>=4&&route?.international&&domesticTopWins>=1&&[month+1,month+2].some(m=>OVERSEAS_V9.some(x=>x.name===targets[m]&&x.surface===surface&&Math.abs(x.distance-foal.preferredDistance)<=600)))continue;
   const qualified=age>=3&&(age===3?(affiliation==='local'?localWins>=2:centralWins>=2):level>=4);
   const adjacent=qualified&&target&&t-last===1&&(route?.id==='filly'&&age===3&&month===5&&races.at(-1)?.name==='春季牝馬クラシック'||route?.id==='autumn'&&age>=4&&[11,12].includes(month)&&Object.values(targets).includes(races.at(-1)?.name));
   if(age===2&&month<debut||(!adjacent&&t-last<(affiliation==='local'?1:2))||t<restUntil||yearRaces>=(age===2?4:affiliation==='local'?8:6))continue;
   // Skip the month before a planned target, allowing rest and preserving classic eligibility.
   if(qualified&&!target&&targets[month+1])continue;
   if(!target&&r()<.16&&races.length)continue;
   const grade=races.length===0?'新馬':affiliation==='local'?(localWins+Math.min(centralWins,2)===0?'地方C':localWins+Math.min(centralWins,2)<3?'地方B':'地方A'):centralWins===0&&!returned?'未勝利':level<4?['','1勝クラス','2勝クラス','3勝クラス'][level]:highest>=7?'G1':level>=5?'G2':'G3';
   let race=overseasTarget?internationalRace:qualified&&target?calendarV8.find(x=>x.name===target&&age>=x.min&&(!x.max||age<=x.max)&&(!x.sex||x.sex===foal.sex)&&x.surface===surface&&eligibleAffiliation(x,affiliation)&&regionalEligible(x)&&(highest<7||rankGrade(x.grade)===7)):null;
   if(!race&&(level>=4||age===2&&(affiliation==='local'?localWins:centralWins)>=1)){
    const eligible=calendarV8.filter(c=>c.month===month&&age>=c.min&&(!c.max||age<=c.max)&&(!c.sex||c.sex===foal.sex)&&c.surface===surface&&eligibleAffiliation(c,affiliation)&&regionalEligible(c)&&(!Object.values(V9_ROUTES.filter(x=>['classic','filly','dirt-classic'].includes(x.id)).flatMap(x=>Object.values(x.targets[3]||{}))).includes(c.name)||Object.values(targets).includes(c.name))&&Math.abs(c.distance-(age>=3?route.distance:foal.preferredDistance))<= (age>=3?600:800)&&rankGrade(c.grade)<= (age===2?(wins>=2?7:6):Math.max(level+2,highest))&&rankGrade(c.grade)>=(highest>=7?7:Math.max(4,highest-1)));
    if(eligible.length)race=eligible.sort((a,b)=>Math.abs(a.distance-(route?.distance||foal.preferredDistance))-Math.abs(b.distance-(route?.distance||foal.preferredDistance)))[0];
    else if(highest>=7){if(age===maxAge&&month>=10)break;continue;}
    else if(r()<.4)continue;
   }
   if(!race){
    if(level>=4&&age===2&&month<9)continue;
    const g=affiliation==='local'?grade:level>=4?'OP':grade;
    if(highest>=7||highest>=5&&level>=4&&affiliation==='central')continue;
    race={name:g+'競走',grade:g,venue:affiliation==='local'?'local':'central',surface,distance:age===2?Math.min(2000,foal.preferredDistance):route.distance};
   }
   const track=race.track||(race.venue==='local'?pick(trackRng,homeData.tracks):race.venue==='exchange'?'大井':null);
   const region=venueRegion(track),away=affiliation==='local'&&race.venue==='exchange'&&region!==home;
   if(away&&t-last<2)continue;
   if(race.venue==='local')race={...race,distance:nearestDistance(homeData,race.distance)};
   if(away){fatigue+=8;awayStarts++;}
   const international=race.venue==='overseas';if(international){fatigue+=18;overseasStarts++;yearOverseas++;}
   const field=12+Math.floor(r()*7),condition=pick(r,['良','良','良','良','良','良','稍重','稍重','重','不良']);
   const ability=s.speed*.42+s.stamina*.23+s.power*.15+s[surface]*.2;
   const perf=ability-Math.abs(age-growthPeak)*3-Math.abs(race.distance-foal.preferredDistance)/100-(condition==='良'?0:(100-s.wet)*.08)-fatigue*.2;
   const difficulty=(affiliation==='local'&&race.venue==='local'?46:55)+rankGrade(race.grade)*4+(international?5:0);
   const strength=perf-difficulty;
   const odds=clamp(1/(1+Math.exp(-strength/9)),.008,.92);
   const popularity=clamp(Math.round(1+(1-odds)*(field-1)),1,field);
   const finish=r()<odds*.76?1:clamp(2+Math.floor(r()*Math.max(1,Math.round((1-odds*.75)*(field-1)))),2,field);
   const margin=finish===1?Math.round(clamp((strength+12)/11+rr()*2.2,.1,10)*10)/10:Math.round(clamp((finish-1)*(.25+rr()*.65),.1,18)*10)/10;
   const final3f=Math.round(clamp((surface==='turf'?35.9:38.1)+(100-s.speed)*.038+(condition==='良'?0:condition==='稍重'?.4:1.1)+(rr()-.5)*2.6,31,45)*10)/10;
   if(finish===1){wins++;if(international)overseasWins++;else if(['G1','JpnI'].includes(race.grade))domesticTopWins++;if(affiliation==='local')localWins++;else centralWins++;highest=Math.max(highest,rankGrade(race.grade));level=Math.min(7,Math.max(level+1,rankGrade(race.grade)));}
   let jockey=mainJockey,rideReason=races.length?(lastJockey===null?'転籍後の主戦':'主戦継続'):'新馬からの主戦';
   if(races.length&&lastJockey!==null){
    if(consecutiveLosses>=4&&permanentChanges<2&&jr()<.10){
     mainJockey=pick(jr,(affiliation==='local'?LOCAL_JOCKEYS:JOCKEYS).filter(j=>j!==mainJockey&&j!==lastJockey));jockey=mainJockey;permanentChanges++;consecutiveLosses=0;rideReason='主戦変更（成績を考慮）';
    }else if(lastJockey!==mainJockey){rideReason='主戦復帰';}
    else if(jr()<.035){jockey=pick(jr,(affiliation==='local'?LOCAL_JOCKEYS:JOCKEYS).filter(j=>j!==mainJockey));temporaryRides++;rideReason='一時的な代打';}
   }
   consecutiveLosses=finish===1?0:consecutiveLosses+1;lastJockey=jockey;
   races.push({age,month,name:race.name,grade:race.grade,surface:race.surface,distance:race.distance,condition,finish,field,popularity,jockey,mainJockey,rideReason,margin,final3f,affiliation,venue:race.venue||'central',track,region,country:race.country||'日本',homeRegion:affiliation==='local'?home:null,away,displayName:race.venue==='local'&&!race.name.startsWith('南関東')?homeData.label+' '+race.name:race.name});
   if(international)restUntil=Math.max(restUntil,t+3);
   yearRaces++;if(affiliation==='local')localStarts++;last=t;fatigue+=18;
   const injuryChance=clamp((100-s.durability)*.00032+fatigue*.00014,.002,.06);
   if(r()<injuryChance){injuryEvents++;if(r()<.24){retire='故障による引退（ゲーム内）';break outer;}restUntil=Math.max(restUntil,t+3+Math.floor(r()*4));}
   if(affiliation==='central'&&centralWins===0&&age>=3&&month>=9&&races.length>=4&&!transferred&&!returned){
    if(s.durability>=38&&tr()<clamp(.25+s.dirt/140,.4,.85)){transferPending=true;restUntil=Math.max(restUntil,t+2);continue;}
    retire='中央登録抹消・引退（ゲーム内）';break outer;
   }
   if(affiliation==='local'&&localWins===0&&localStarts>=8){retire='地方で成績不振による引退';break outer;}
  }
 }
 const g={G1:0,G2:0,G3:0},j={JpnI:0,JpnII:0,JpnIII:0,地方重賞:0};for(const x of races)if(x.finish===1&&x.grade in j)j[x.grade]++;for(const x of races)if(x.finish===1&&x.grade in g)g[x.grade]++;
 return {version:V9_VERSION,foal,races,summary:{starts:races.length,wins,gradedWins:g,retirementAge:lastAge,retirementReason:retire,injuryEvents,mainJockey,permanentChanges,temporaryRides,route:route?.id||null,routeChoice:choice,originAffiliation:origin,finalAffiliation:affiliation,transfers,jpnWins:j,centralWins,localWins,homeRegion:home,awayStarts,overseasStarts,overseasWins},fictional:true};
}


export const OVERSEAS=OVERSEAS_V9.map(r=>{const f=raceFacts[r.name];return f?{...r,displayName:f[0],month:f[1],track:f[2],distance:f[3]}:r;});
const programmeAdditions=[
 ['JBCクラシック','JpnI','exchange','dirt'],['川崎記念','JpnI','exchange','dirt'],['チャンピオンズカップ','G1','central','dirt'],['ホープフルステークス','G1','central','turf'],['さきたま杯','JpnI','exchange','dirt']
].map(([name,grade,venue,surface])=>({name,grade,venue,surface}));
export const PROGRAMME=[...calendarV8,...programmeAdditions].map(r=>{
 const f=raceFacts[r.name];if(!f)return r;
 const [displayName,month,track,distance,min,max,sex]=f;
 return {...r,displayName,month,track,distance,min,max:max||undefined,sex:sex||undefined};
});
// Aliases for the same real race cannot create two starts in the same event.
const centralCourses={
 turf:{1000:['新潟'],1200:['中山','中京','小倉','札幌','函館','福島'],1400:['東京','京都','阪神','中京','新潟'],1600:['東京','中山','京都','阪神','中京','新潟'],1800:['東京','中山','京都','阪神','小倉','札幌','函館','福島','新潟'],2000:['東京','中山','京都','阪神','中京','札幌','函館','福島','新潟','小倉'],2200:['中山','京都','阪神','中京','新潟'],2400:['東京','京都','阪神','新潟'],2500:['中山','東京'],2600:['札幌','函館','福島','小倉'],3000:['京都','阪神'],3200:['京都']},
 dirt:{1000:['札幌','函館','小倉'],1150:['福島'],1200:['中山','新潟','京都','阪神','中京'],1400:['東京','京都','阪神','中京'],1600:['東京'],1700:['札幌','函館','福島','小倉'],1800:['中山','新潟','京都','阪神','中京'],1900:['京都','中京'],2000:['阪神'],2100:['東京'],2400:['中山','東京','小倉','札幌']}
};
function centralTrack(surface,distance,r){
 const grid=centralCourses[surface],d=Object.keys(grid).map(Number).sort((a,b)=>Math.abs(a-distance)-Math.abs(b-distance))[0];
 return {distance:d,track:pick(r,grid[d])};
}
function simulateV10(foal){
 const r=rng(foal.seed+'|career|'+foal.sireId+'|'+foal.damId),s=foal.stats;
 let wins=0,level=0,highest=0,last=-100,fatigue=0,restUntil=-100,injuryEvents=0,retire='年齢による引退',lastAge=2;
 const jr=rng(foal.seed+'|jockey|'+foal.sireId+'|'+foal.damId);
 let mainJockey=pick(jr,JOCKEYS),lastJockey=null,permanentChanges=0,temporaryRides=0,consecutiveLosses=0;
 const races=[],debut=foal.growth==='早熟'?6:foal.growth==='早め'?7:foal.growth==='遅め'?9:11;
 const maxAge=foal.sex==='F'?6:7;
 const choice=foal.routeChoice||'auto';validateRoute(choice,foal.sex);
 if(!['auto','central','local'].includes(foal.startChoice))throw Error('Invalid affiliation');
 if(choice!=='auto'&&!availableRoutes(foal).some(x=>x.id===choice))throw Error('Invalid route for affiliation');
 let affiliation=initialAffiliation(foal),localWins=0,localStarts=0,centralWins=0,transferred=false,returned=false,transferPending=false;
 const origin=affiliation,transfers=[];const home=homeRegion(foal),homeData=regionById(home);if(!homeData)throw Error('Invalid region');
 const trackRng=rng(foal.seed+'|track|'+foal.sireId+'|'+foal.damId);
 const regionalEligible=x=>(!x.region||x.region===home)&&(!['地区春季三冠','地区初夏三冠','地区秋季三冠','南関東若駒杯','南関東若駒王座','南関東夏季優駿'].includes(x.name)||Object.values(targets).includes(x.name));
 let awayStarts=0,overseasStarts=0,overseasWins=0,domesticTopWins=0,yearOverseas=0;
 const travelRng=rng(foal.seed+'|international|'+foal.sireId+'|'+foal.damId);
 const tr=rng(foal.seed+'|transfer|'+foal.sireId+'|'+foal.damId);
 const changeAffiliation=(to,age,month,reason)=>{
  transfers.push({age,month,from:affiliation,to,reason,region:to==='local'?home:null});
  affiliation=to;mainJockey=pick(jr,to==='local'?LOCAL_JOCKEYS:JOCKEYS);lastJockey=null;consecutiveLosses=0;
  const elite=highest>=7;level=elite?7:to==='local'?Math.min(3,centralWins):Math.min(3,localWins);highest=elite?7:0;
 };
 if(affiliation==='local')mainJockey=pick(jr,LOCAL_JOCKEYS);

 const explore=rng(foal.seed+'|juvenile-surface|'+foal.sireId+'|'+foal.damId);
 const firstSurface=affiliation==='local'?'dirt':explore()<(s.turf/(s.turf+s.dirt))?'turf':'dirt';
 let surface=firstSurface,route=null,targets={};
 const rr=rng(foal.seed+'|race-details|'+foal.sireId+'|'+foal.damId);
 const growthPeak={'早熟':3,'早め':4,'遅め':5,'晩成':6}[foal.growth];
 outer:for(let age=2;age<=maxAge;age++){
  let yearRaces=0;yearOverseas=0;
  if(age===3){route=routeById(choice==='auto'?(affiliation==='local'?(foal.growth!=='晩成'&&foal.preferredDistance>=1600&&foal.preferredDistance<=2200?'regional-classic':localRoute(foal)):recommendRoute(foal,races)):choice);surface=route.surface;}
  targets=age>=3?(route?.targets[age]|| (age>=4?route?.targets.adult:null)||{}):{};
  for(let month=1;month<=12;month++){
   lastAge=age;fatigue=Math.max(0,fatigue-9);
   const t=age*12+month;
   if(age===2)surface=affiliation==='local'?'dirt':races.length===1&&highest<7?(firstSurface==='turf'?'dirt':'turf'):firstSurface;
   if(age===3&&month===1&&affiliation==='central'&&route?.local){changeAffiliation('local',age,month,'地方路線への転籍');transferred=true;restUntil=Math.max(restUntil,t+1);}
   if(transferPending&&t>=restUntil){changeAffiliation('local',age,month,'中央登録抹消・地方へ転籍');transferred=true;transferPending=false;route=routeById(localRoute(foal));surface='dirt';targets=route.targets[age]||route.targets.adult||{};}
   if(age>=4&&affiliation==='local'&&localWins>=3&&!returned&&(choice==='auto'||!route?.local)&&s.dirt>=65&&tr()<.08&&t>=restUntil){changeAffiliation('central',age,month,'地方で実績を積み中央へ再登録');returned=true;restUntil=t+1;route=routeById(foal.preferredDistance<=1700?'dirt-mile':'dirt-middle');targets=route.targets.adult||{};}
   if(affiliation==='local')surface='dirt';
   const overseasEligible=age>=4&&domesticTopWins>=1&&yearOverseas<2&&t-last>=3&&t>=restUntil&&s.durability>=45;
   const internationalRace=overseasEligible?OVERSEAS.filter(x=>x.month===month&&x.surface===surface&&Math.abs(x.distance-foal.preferredDistance)<=600&&(!route?.international||!targets[month]||x.name===targets[month])).sort((a,b)=>Math.abs(a.distance-foal.preferredDistance)-Math.abs(b.distance-foal.preferredDistance))[0]:null;
   const overseasTarget=internationalRace&&(route?.international?targets[month]===internationalRace.name:choice==='auto'&&!targets[month]&&travelRng()<.14);
   const target=targets[month]||(overseasTarget?internationalRace.name:null);
   if(age>=4&&route?.international&&domesticTopWins>=1&&[month+1,month+2].some(m=>OVERSEAS.some(x=>x.name===targets[m]&&x.surface===surface&&Math.abs(x.distance-foal.preferredDistance)<=600)))continue;
   const qualified=age>=3&&(age===3?((affiliation==='local'?localWins:centralWins)>=2||races.some(x=>x.finish<=3&&rankGrade(x.grade)>=5&&x.surface===surface)):level>=4);
   const adjacent=qualified&&target&&t-last===1&&((route?.id==='filly'&&age===3&&month===5&&races.at(-1)?.name==='春季牝馬クラシック'||route?.id==='classic'&&age===3&&month===5&&races.at(-1)?.name==='春のクラシック'||route?.id==='spring'&&age>=4&&[5,6].includes(month)&&Object.values(targets).includes(races.at(-1)?.name)||route?.id==='dirt-middle'&&age>=4&&month===12&&races.at(-1)?.name==='JBCクラシック')||route?.id==='autumn'&&age>=4&&[11,12].includes(month)&&Object.values(targets).includes(races.at(-1)?.name));
   if(age===2&&month<debut||(!adjacent&&t-last<(affiliation==='local'?1:2))||t<restUntil||yearRaces>=(age===2?4:affiliation==='local'?8:6))continue;
   // Skip the month before a planned target, allowing rest and preserving classic eligibility.
   if(qualified&&!target&&targets[month+1])continue;
   if(!target&&r()<.16&&races.length)continue;
   const grade=races.length===0?'新馬':affiliation==='local'?(localWins+Math.min(centralWins,2)===0?'地方C':localWins+Math.min(centralWins,2)<3?'地方B':'地方A'):centralWins===0&&!returned?'未勝利':level<4?['','1勝クラス','2勝クラス','3勝クラス'][level]:highest>=7?'G1':level>=5?'G2':'G3';
   let race=overseasTarget?internationalRace:qualified&&target?PROGRAMME.find(x=>x.name===target&&age>=x.min&&(!x.max||age<=x.max)&&(!x.sex||x.sex===foal.sex)&&x.surface===surface&&eligibleAffiliation(x,affiliation)&&regionalEligible(x)&&(highest<7||rankGrade(x.grade)===7)):null;
   if(!race&&(level>=4||age<=3&&(affiliation==='local'?localWins:centralWins)>=1)){
    const eligible=PROGRAMME.filter(c=>c.month===month&&age>=c.min&&(!c.max||age<=c.max)&&(!c.sex||c.sex===foal.sex)&&c.surface===surface&&eligibleAffiliation(c,affiliation)&&regionalEligible(c)&&(!Object.values(ROUTES.filter(x=>['classic','filly','dirt-classic'].includes(x.id)).flatMap(x=>Object.values(x.targets[3]||{}))).includes(c.name)||Object.values(targets).includes(c.name))&&Math.abs(c.distance-(age>=3?route.distance:foal.preferredDistance))<= (age>=3?600:800)&&rankGrade(c.grade)<= (age<=3?(wins>=2||races.some(x=>x.finish<=3&&rankGrade(x.grade)>=5)?7:6):Math.max(level+2,highest))&&rankGrade(c.grade)>=(highest>=7?7:Math.max(4,highest-1)));
    if(eligible.length)race=eligible.sort((a,b)=>Math.abs(a.distance-(route?.distance||foal.preferredDistance))-Math.abs(b.distance-(route?.distance||foal.preferredDistance)))[0];
    else if(highest>=7){if(age===maxAge&&month>=10)break;continue;}
    else if(r()<.4)continue;
   }
   if(!race){
    if(age<=3&&level>=4&&month<9)continue;
    const g=affiliation==='local'?grade:level>=4?'OP':grade;
    if(highest>=7||highest>=5&&level>=4&&affiliation==='central')continue;
    race={name:g+'競走',grade:g,venue:affiliation==='local'?'local':'central',surface,distance:age===2?Math.min(2000,foal.preferredDistance):route.distance};
   }
   if(race.venue==='central'&&!race.track)race={...race,...centralTrack(race.surface,race.distance,trackRng)};
   const track=race.track||(race.venue==='local'?pick(trackRng,homeData.tracks):race.venue==='exchange'?'大井':null);
   const region=venueRegion(track),away=affiliation==='local'&&race.venue==='exchange'&&region!==home;
   if(away&&t-last<2)continue;
   if(race.venue==='local')race={...race,distance:nearestDistance(homeData,race.distance)};
   if(away){fatigue+=8;awayStarts++;}
   const international=race.venue==='overseas';if(international){fatigue+=18;overseasStarts++;yearOverseas++;}
   const field=(race.venue==='local'?8:12)+Math.floor(r()*(race.venue==='local'?5:7)),condition=pick(r,['良','良','良','良','良','良','稍重','稍重','重','不良']);
   const ability=s.speed*.42+s.stamina*.23+s.power*.15+s[surface]*.2;
   const perf=ability-Math.abs(age-growthPeak)*3-Math.abs(race.distance-foal.preferredDistance)/100-(condition==='良'?0:(100-s.wet)*.08)-fatigue*.2;
   const difficulty=(affiliation==='local'&&race.venue==='local'?46:55)+rankGrade(race.grade)*4+(international?5:0);
   const strength=perf-difficulty;
   const odds=clamp(1/(1+Math.exp(-strength/9)),.008,.92);
   const popularity=clamp(Math.round(1+(1-odds)*(field-1)),1,field);
   const finish=r()<odds*.76?1:clamp(2+Math.floor(r()*Math.max(1,Math.round((1-odds*.75)*(field-1)))),2,field);
   const margin=finish===1?Math.round(clamp((strength+12)/11+rr()*2.2,.1,10)*10)/10:Math.round(clamp((finish-1)*(.25+rr()*.65),.1,18)*10)/10;
   const final3f=Math.round(clamp((surface==='turf'?35.9:38.1)+(100-s.speed)*.038+(condition==='良'?0:condition==='稍重'?.4:1.1)+(rr()-.5)*2.6,31,45)*10)/10;
   if(finish===1){wins++;if(international)overseasWins++;else if(['G1','JpnI'].includes(race.grade))domesticTopWins++;if(affiliation==='local')localWins++;else centralWins++;highest=Math.max(highest,rankGrade(race.grade));level=Math.min(7,Math.max(level+1,rankGrade(race.grade)));}
   let jockey=mainJockey,rideReason=races.length?(lastJockey===null?'転籍後の主戦':'主戦継続'):'新馬からの主戦';
   if(races.length&&lastJockey!==null){
    if(consecutiveLosses>=4&&permanentChanges<2&&jr()<.10){
     mainJockey=pick(jr,(affiliation==='local'?LOCAL_JOCKEYS:JOCKEYS).filter(j=>j!==mainJockey&&j!==lastJockey));jockey=mainJockey;permanentChanges++;consecutiveLosses=0;rideReason='主戦変更（成績を考慮）';
    }else if(lastJockey!==mainJockey){rideReason='主戦復帰';}
    else if(jr()<.035){jockey=pick(jr,(affiliation==='local'?LOCAL_JOCKEYS:JOCKEYS).filter(j=>j!==mainJockey));temporaryRides++;rideReason='一時的な代打';}
   }
   consecutiveLosses=finish===1?0:consecutiveLosses+1;lastJockey=jockey;
   races.push({age,month,name:race.name,grade:race.grade,surface:race.surface,distance:race.distance,condition,finish,field,popularity,jockey,mainJockey,rideReason,margin,final3f,affiliation,venue:race.venue||'central',track,region,country:race.country||'日本',homeRegion:affiliation==='local'?home:null,away,displayName:race.displayName||(race.venue==='local'&&!race.name.startsWith('南関東')?homeData.label+' '+race.name:race.name)});
   if(international)restUntil=Math.max(restUntil,t+3);
   yearRaces++;if(affiliation==='local')localStarts++;last=t;fatigue+=18;
   const injuryChance=clamp((100-s.durability)*.00032+fatigue*.00014,.002,.06);
   if(r()<injuryChance){injuryEvents++;if(r()<.24){retire='故障による引退（ゲーム内）';break outer;}restUntil=Math.max(restUntil,t+3+Math.floor(r()*4));}
   if(affiliation==='central'&&centralWins===0&&age>=3&&month>=9&&races.length>=4&&!transferred&&!returned){
    if(s.durability>=38&&tr()<clamp(.25+s.dirt/140,.4,.85)){transferPending=true;restUntil=Math.max(restUntil,t+2);continue;}
    retire='中央登録抹消・引退（ゲーム内）';break outer;
   }
   if(affiliation==='local'&&localWins===0&&localStarts>=8){retire='地方で成績不振による引退';break outer;}
  }
 }
 const g={G1:0,G2:0,G3:0},j={JpnI:0,JpnII:0,JpnIII:0,地方重賞:0};for(const x of races)if(x.finish===1&&x.grade in j)j[x.grade]++;for(const x of races)if(x.finish===1&&x.grade in g)g[x.grade]++;
 return {version:V10_VERSION,foal,races,summary:{starts:races.length,wins,gradedWins:g,retirementAge:lastAge,retirementReason:retire,injuryEvents,mainJockey,permanentChanges,temporaryRides,route:route?.id||null,routeChoice:choice,originAffiliation:origin,finalAffiliation:affiliation,transfers,jpnWins:j,centralWins,localWins,homeRegion:home,awayStarts,overseasStarts,overseasWins},fictional:true};
}


// All money amounts are game balance values in units of 10,000 yen, not official prize schedules.
export const TRIALS=[
 ['弥生賞ディープインパクト記念',3,'中山',2000,'G2','turf','春のクラシック',3],
 ['スプリングステークス',3,'中山',1800,'G2','turf','春のクラシック',3],
 ['チューリップ賞',3,'阪神',1600,'G2','turf','春季牝馬クラシック',3,'F'],
 ['フィリーズレビュー',3,'阪神',1400,'G2','turf','春季牝馬クラシック',3,'F'],
 ['青葉賞',4,'東京',2400,'G2','turf','若駒ダービー',2],
 ['フローラステークス',4,'東京',2000,'G2','turf','春季牝馬優駿',2,'F'],
 ['神戸新聞杯',9,'阪神',2400,'G2','turf','秋のクラシック',3],
 ['セントライト記念',9,'中山',2200,'G2','turf','秋のクラシック',3],
 ['ローズステークス',9,'阪神',1800,'G2','turf','秋季牝馬クラシック',3,'F'],
 ['紫苑ステークス',9,'中山',2000,'G2','turf','秋季牝馬クラシック',3,'F'],
 ['京浜盃',3,'大井',1700,'JpnII','dirt','若駒ダート第一冠',2],
 ['雲取賞',2,'大井',1800,'JpnIII','dirt','若駒ダート第一冠',2]
].map(([name,month,track,distance,grade,surface,target,places,sex])=>({name,displayName:name,month,track,distance,grade,surface,min:3,max:3,sex,venue:surface==='turf'?'central':'exchange',trialFor:target,places}));
export const PROGRAMME_V11=[...PROGRAMME,...TRIALS];
const earningsWin={新馬:400,未勝利:400,'1勝クラス':500,'2勝クラス':600,'3勝クラス':900,OP:1200,G3:2000,G2:3000,G1:6000,JpnIII:1200,JpnII:2000,JpnI:3500,地方C:100,地方B:180,地方A:350,地方重賞:700};
export function earnedMoney(grade,finish){const n=earningsWin[grade]||0;return finish===1?n:finish===2&&rankGrade(grade)>=5?Math.round(n*.35):0;}
export function entryDecision(race,{age,money,rights=[],cutoff=0,affiliation='central',sex,surface}){
 if(age<race.min||race.max&&age>race.max||race.sex&&race.sex!==sex||surface&&race.surface!==surface||!eligibleAffiliation(race,affiliation))return 'ineligible';
 if(rights.includes(race.name))return 'priority';
 return money>=cutoff?'earnings':'excluded';
}
const cutoffFor=(race,age)=>race.trialFor?400:rankGrade(race.grade)>=7?(age<=3?1200:2400):rankGrade(race.grade)>=5?(age<=3?400:1200):0;
const cutoffAt=(race,age,seed)=>Math.round(cutoffFor(race,age)*(.75+rng(seed+'|entry|'+age+'|'+race.name)()*.5)/100)*100;
export function classForMoney(money){return money===0?'未勝利':money<=500?'1勝クラス':money<=1000?'2勝クラス':money<=1600?'3勝クラス':'OP';}
export function raceDetails(foal,race,condition,finish,field,margin,rr){
 const style=pick(rng(foal.seed+'|style|'+foal.sireId+'|'+foal.damId),['逃げ','先行','差し','追込']);
 const pace=pick(rr,['スロー','平均','ハイ']);
 const segments=Math.ceil(race.distance/200),lengths=Array.from({length:segments},(_,i)=>i===0?race.distance-(segments-1)*200:200);
 const base=race.surface==='turf'?11.9:12.55;
 const going=condition==='良'?0:condition==='稍重'?.12:condition==='重'?.25:.38;
 const laps=lengths.map((m,i)=>Math.round((base+going+(100-foal.stats.speed)*.017+(i===0?1.15:0)+(i<segments-3?(pace==='ハイ'?-.28:pace==='スロー'?.38:0):(pace==='ハイ'?.22:pace==='スロー'?-.32:0))+(rr()-.5)*.8)*m/200*10));
 const final3f=laps.slice(-3).reduce((a,b)=>a+b,0)/10;
 const total=laps.reduce((a,b)=>a+b,0)/10;
 const start=style==='逃げ'?1:style==='先行'?Math.ceil(field*.3):style==='差し'?Math.ceil(field*.65):Math.ceil(field*.9);
 return {style,pace,positions:[start,Math.max(1,Math.min(field,start+Math.floor(rr()*5)-2)),Math.max(1,Math.min(field,Math.round((start+finish)/2))),finish],lapTimes:laps.map(n=>n/10),lapDistances:lengths,finishTime:total,final3f,marginLabel:margin<=.1?'ハナ':margin<=.2?'アタマ':margin<=.3?'クビ':margin.toFixed(1)+'馬身'};
}
function simulateV11(foal){
 const r=rng(foal.seed+'|career|'+foal.sireId+'|'+foal.damId),s=foal.stats;
 let wins=0,level=0,highest=0,last=-100,fatigue=0,restUntil=-100,injuryEvents=0,retire='年齢による引退',lastAge=2;
 const jr=rng(foal.seed+'|jockey|'+foal.sireId+'|'+foal.damId);
 let mainJockey=pick(jr,JOCKEYS),lastJockey=null,permanentChanges=0,temporaryRides=0,consecutiveLosses=0;
 const races=[],debut=foal.growth==='早熟'?6:foal.growth==='早め'?7:foal.growth==='遅め'?9:11;
 const maxAge=foal.sex==='F'?6:7;
 const choice=foal.routeChoice||'auto';validateRoute(choice,foal.sex);
 if(!['auto','central','local'].includes(foal.startChoice))throw Error('Invalid affiliation');
 if(choice!=='auto'&&!availableRoutes(foal).some(x=>x.id===choice))throw Error('Invalid route for affiliation');
 let affiliation=initialAffiliation(foal),localWins=0,localStarts=0,centralWins=0,transferred=false,returned=false,transferPending=false;
 const origin=affiliation,transfers=[];const home=homeRegion(foal),homeData=regionById(home);if(!homeData)throw Error('Invalid region');
 const trackRng=rng(foal.seed+'|track|'+foal.sireId+'|'+foal.damId);
 const regionalEligible=x=>(!x.region||x.region===home)&&(!['地区春季三冠','地区初夏三冠','地区秋季三冠','南関東若駒杯','南関東若駒王座','南関東夏季優駿'].includes(x.name)||Object.values(targets).includes(x.name));
 let money=0,totalMoney=0,priorityRights=new Set(),entryLog=[];const detailRng=rng(foal.seed+'|laps|'+foal.sireId+'|'+foal.damId);
 let awayStarts=0,overseasStarts=0,overseasWins=0,domesticTopWins=0,yearOverseas=0;
 const travelRng=rng(foal.seed+'|international|'+foal.sireId+'|'+foal.damId);
 const tr=rng(foal.seed+'|transfer|'+foal.sireId+'|'+foal.damId);
 const changeAffiliation=(to,age,month,reason)=>{
  transfers.push({age,month,from:affiliation,to,reason,region:to==='local'?home:null});
  affiliation=to;priorityRights.clear();money=to==='central'?Math.min(1600,localWins*400):Math.min(900,money);mainJockey=pick(jr,to==='local'?LOCAL_JOCKEYS:JOCKEYS);lastJockey=null;consecutiveLosses=0;
  const elite=highest>=7;level=elite?7:to==='local'?Math.min(3,centralWins):Math.min(3,localWins);highest=elite?7:0;
 };
 if(affiliation==='local')mainJockey=pick(jr,LOCAL_JOCKEYS);

 const explore=rng(foal.seed+'|juvenile-surface|'+foal.sireId+'|'+foal.damId);
 const firstSurface=affiliation==='local'?'dirt':explore()<(s.turf/(s.turf+s.dirt))?'turf':'dirt';
 let surface=firstSurface,route=null,targets={};
 const rr=rng(foal.seed+'|race-details|'+foal.sireId+'|'+foal.damId);
 const growthPeak={'早熟':3,'早め':4,'遅め':5,'晩成':6}[foal.growth];
 outer:for(let age=2;age<=maxAge;age++){
  let yearRaces=0;yearOverseas=0;priorityRights.clear();
  if(age===3){route=routeById(choice==='auto'?(affiliation==='local'?(foal.growth!=='晩成'&&foal.preferredDistance>=1600&&foal.preferredDistance<=2200?'regional-classic':localRoute(foal)):recommendRoute(foal,races)):choice);surface=route.surface;}
  targets=age>=3?(route?.targets[age]|| (age>=4?route?.targets.adult:null)||{}):{};
  for(let month=1;month<=12;month++){
   lastAge=age;fatigue=Math.max(0,fatigue-9);
   const t=age*12+month;
   if(age===2)surface=affiliation==='local'?'dirt':races.length===1&&highest<7?(firstSurface==='turf'?'dirt':'turf'):firstSurface;
   if(age===3&&month===1&&affiliation==='central'&&route?.local){changeAffiliation('local',age,month,'地方路線への転籍');transferred=true;restUntil=Math.max(restUntil,t+1);}
   if(transferPending&&t>=restUntil){changeAffiliation('local',age,month,'中央登録抹消・地方へ転籍');transferred=true;transferPending=false;route=routeById(localRoute(foal));surface='dirt';targets=route.targets[age]||route.targets.adult||{};}
   if(age>=4&&affiliation==='local'&&localWins>=3&&!returned&&(choice==='auto'||!route?.local)&&s.dirt>=65&&tr()<.08&&t>=restUntil){changeAffiliation('central',age,month,'地方で実績を積み中央へ再登録');returned=true;restUntil=t+1;route=routeById(foal.preferredDistance<=1700?'dirt-mile':'dirt-middle');targets=route.targets.adult||{};}
   if(affiliation==='local')surface='dirt';
   const overseasEligible=age>=4&&domesticTopWins>=1&&yearOverseas<2&&t-last>=3&&t>=restUntil&&s.durability>=45;
   const internationalRace=overseasEligible?OVERSEAS.filter(x=>x.month===month&&x.surface===surface&&Math.abs(x.distance-foal.preferredDistance)<=600&&(!route?.international||!targets[month]||x.name===targets[month])).sort((a,b)=>Math.abs(a.distance-foal.preferredDistance)-Math.abs(b.distance-foal.preferredDistance))[0]:null;
   const overseasTarget=internationalRace&&(route?.international?targets[month]===internationalRace.name:choice==='auto'&&!targets[month]&&travelRng()<.14);
   const target=targets[month]||(overseasTarget?internationalRace.name:null);
   if(age>=4&&route?.international&&domesticTopWins>=1&&[month+1,month+2].some(m=>OVERSEAS.some(x=>x.name===targets[m]&&x.surface===surface&&Math.abs(x.distance-foal.preferredDistance)<=600)))continue;
   const canEnter=x=>entryDecision(x,{age,money,rights:[...priorityRights],cutoff:cutoffAt(x,age,foal.seed),affiliation,sex:foal.sex,surface});
   const targetRace=target?PROGRAMME_V11.find(x=>x.name===target&&x.month===month):null;
   const qualified=targetRace?['priority','earnings'].includes(canEnter(targetRace)):age>=3&&money>=1200;
   const trial=age===3&&money>=400&&highest<7?TRIALS.find(x=>x.month===month&&Object.values(targets).includes(x.trialFor)&&(!x.sex||x.sex===foal.sex)&&x.surface===surface&&eligibleAffiliation(x,affiliation)&&!priorityRights.has(x.trialFor)):null;
   const adjacent=qualified&&target&&t-last===1&&(races.at(-1)?.trialFor===target||(route?.id==='filly'&&age===3&&month===5&&races.at(-1)?.name==='春季牝馬クラシック'||route?.id==='classic'&&age===3&&month===5&&races.at(-1)?.name==='春のクラシック'||route?.id==='spring'&&age>=4&&[5,6].includes(month)&&Object.values(targets).includes(races.at(-1)?.name)||route?.id==='dirt-middle'&&age>=4&&month===12&&races.at(-1)?.name==='JBCクラシック')||route?.id==='autumn'&&age>=4&&[11,12].includes(month)&&Object.values(targets).includes(races.at(-1)?.name));
   if(age===2&&month<debut||(!adjacent&&t-last<(affiliation==='local'?1:2))||t<restUntil||yearRaces>=(age===2?4:affiliation==='local'?8:6))continue;
   // Skip the month before a planned target, allowing rest and preserving classic eligibility.
   if(!target&&targets[month+1]&&!trial&&money>=400)continue;
   if(age===3&&!target&&!trial&&TRIALS.some(x=>x.month===month+1&&Object.values(targets).includes(x.trialFor)&&x.surface===surface&&(!x.sex||x.sex===foal.sex))&&money>=400)continue;
   if(!target&&!trial&&r()<.16&&races.length)continue;
   const grade=races.length===0?'新馬':affiliation==='local'?(localWins+Math.min(centralWins,2)===0?'地方C':localWins+Math.min(centralWins,2)<3?'地方B':'地方A'):centralWins===0&&!returned?'未勝利':level<4?classForMoney(money):highest>=7?'G1':level>=5?'G2':'G3';
   let race=overseasTarget?internationalRace:qualified&&target?PROGRAMME_V11.find(x=>x.name===target&&age>=x.min&&(!x.max||age<=x.max)&&(!x.sex||x.sex===foal.sex)&&x.surface===surface&&eligibleAffiliation(x,affiliation)&&regionalEligible(x)&&(highest<7||rankGrade(x.grade)===7)):null;
   if(targetRace&&canEnter(targetRace)==='excluded')entryLog.push({age,month,name:targetRace.displayName||targetRace.name,money,cutoff:cutoffAt(targetRace,age,foal.seed),reason:'賞金不足・除外'});
   if(!race&&trial&&['priority','earnings'].includes(canEnter(trial)))race=trial;
   if(!race&&(level>=4||money>=400||priorityRights.size)){
    const eligible=PROGRAMME_V11.filter(c=>['priority','earnings'].includes(canEnter(c))&&(!c.trialFor||Object.values(targets).includes(c.trialFor))&&c.month===month&&age>=c.min&&(!c.max||age<=c.max)&&(!c.sex||c.sex===foal.sex)&&c.surface===surface&&eligibleAffiliation(c,affiliation)&&regionalEligible(c)&&(!Object.values(ROUTES.filter(x=>['classic','filly','dirt-classic'].includes(x.id)).flatMap(x=>Object.values(x.targets[3]||{}))).includes(c.name)||Object.values(targets).includes(c.name))&&Math.abs(c.distance-(age>=3?route.distance:foal.preferredDistance))<= (age>=3?600:800)&&rankGrade(c.grade)>=(highest>=7?7:Math.max(4,highest-1)));
    if(eligible.length)race=eligible.sort((a,b)=>Math.abs(a.distance-(route?.distance||foal.preferredDistance))-Math.abs(b.distance-(route?.distance||foal.preferredDistance)))[0];
    else if(highest>=7){if(age===maxAge&&month>=10)break;continue;}
    else if(r()<.4)continue;
   }
   if(!race){
    if(age<=3&&level>=4&&month<9)continue;
    const g=affiliation==='local'?grade:races.length===0?'新馬':money===0&&returned?'1勝クラス':classForMoney(money);
    if(highest>=7||highest>=5&&level>=4&&affiliation==='central')continue;
    race={name:g+'競走',grade:g,venue:affiliation==='local'?'local':'central',surface,distance:age===2?Math.min(2000,foal.preferredDistance):route.distance};
   }
   if(race.venue==='central'&&!race.track)race={...race,...centralTrack(race.surface,race.distance,trackRng)};
   const track=race.track||(race.venue==='local'?pick(trackRng,homeData.tracks):race.venue==='exchange'?'大井':null);
   const region=venueRegion(track),away=affiliation==='local'&&race.venue==='exchange'&&region!==home;
   if(away&&t-last<2)continue;
   if(race.venue==='local')race={...race,distance:nearestDistance(homeData,race.distance)};
   if(away){fatigue+=8;awayStarts++;}
   const international=race.venue==='overseas';if(international){fatigue+=18;overseasStarts++;yearOverseas++;}
   const field=(race.venue==='local'?8:12)+Math.floor(r()*(race.venue==='local'?5:7)),condition=pick(r,['良','良','良','良','良','良','稍重','稍重','重','不良']);
   const ability=s.speed*.42+s.stamina*.23+s.power*.15+s[surface]*.2;
   const perf=ability-Math.abs(age-growthPeak)*3-Math.abs(race.distance-foal.preferredDistance)/100-(condition==='良'?0:(100-s.wet)*.08)-fatigue*.2;
   const difficulty=(affiliation==='local'&&race.venue==='local'?46:55)+rankGrade(race.grade)*4+(international?5:0);
   const strength=perf-difficulty;
   const odds=clamp(1/(1+Math.exp(-strength/9)),.008,.92);
   const popularity=clamp(Math.round(1+(1-odds)*(field-1)),1,field);
   const finish=r()<odds*.76?1:clamp(2+Math.floor(r()*Math.max(1,Math.round((1-odds*.75)*(field-1)))),2,field);
   const margin=finish===1?Math.round(clamp((strength+12)/8+rr()*3.5,.1,12)*10)/10:Math.round(clamp((finish-1)*(.25+rr()*.65),.1,18)*10)/10;
   const details=raceDetails(foal,race,condition,finish,field,margin,detailRng);
   const entryMoney=money,entryCutoff=race.min&&race.venue!=='overseas'?cutoffAt(race,age,foal.seed):0;
   const entryReason=international?'海外招待':race.min?canEnter(race):'class';
   if(entryReason==='priority')priorityRights.delete(race.name);
   const earned=earnedMoney(race.grade,finish);money+=earned;totalMoney+=earned;
   const priorityEarned=race.trialFor&&finish<=race.places?[race.trialFor]:[];
   if(age===3&&race.name==='春季牝馬クラシック'&&finish<=5)priorityEarned.push('春季牝馬優駿');
   if(age===3&&race.name==='春のクラシック'&&finish<=5)priorityEarned.push('若駒ダービー');priorityEarned.forEach(x=>priorityRights.add(x));
   if(finish===1){wins++;if(international)overseasWins++;else if(['G1','JpnI'].includes(race.grade))domesticTopWins++;if(affiliation==='local')localWins++;else centralWins++;highest=Math.max(highest,rankGrade(race.grade));level=Math.min(7,Math.max(level+1,rankGrade(race.grade)));}
   let jockey=mainJockey,rideReason=races.length?(lastJockey===null?'転籍後の主戦':'主戦継続'):'新馬からの主戦';
   if(races.length&&lastJockey!==null){
    if(consecutiveLosses>=4&&permanentChanges<2&&jr()<.10){
     mainJockey=pick(jr,(affiliation==='local'?LOCAL_JOCKEYS:JOCKEYS).filter(j=>j!==mainJockey&&j!==lastJockey));jockey=mainJockey;permanentChanges++;consecutiveLosses=0;rideReason='主戦変更（成績を考慮）';
    }else if(lastJockey!==mainJockey){rideReason='主戦復帰';}
    else if(jr()<.035){jockey=pick(jr,(affiliation==='local'?LOCAL_JOCKEYS:JOCKEYS).filter(j=>j!==mainJockey));temporaryRides++;rideReason='一時的な代打';}
   }
   consecutiveLosses=finish===1?0:consecutiveLosses+1;lastJockey=jockey;
   races.push({age,month,name:race.name,grade:race.grade,surface:race.surface,distance:race.distance,condition,finish,field,popularity,jockey,mainJockey,rideReason,margin,...details,entryMoney,entryCutoff,entryReason,earnedMoney:earned,priorityEarned,trialFor:race.trialFor||null,affiliation,venue:race.venue||'central',track,region,country:race.country||'日本',homeRegion:affiliation==='local'?home:null,away,displayName:race.displayName||(race.venue==='local'&&!race.name.startsWith('南関東')?homeData.label+' '+race.name:race.name)});
   if(international)restUntil=Math.max(restUntil,t+3);
   yearRaces++;if(affiliation==='local')localStarts++;last=t;fatigue+=18;
   const injuryChance=clamp((100-s.durability)*.00032+fatigue*.00014,.002,.06);
   if(r()<injuryChance){injuryEvents++;if(r()<.24){retire='故障による引退（ゲーム内）';break outer;}restUntil=Math.max(restUntil,t+3+Math.floor(r()*4));}
   if(affiliation==='central'&&centralWins===0&&age>=3&&month>=9&&races.length>=4&&!transferred&&!returned){
    if(s.durability>=38&&tr()<clamp(.25+s.dirt/140,.4,.85)){transferPending=true;restUntil=Math.max(restUntil,t+2);continue;}
    retire='中央登録抹消・引退（ゲーム内）';break outer;
   }
   if(affiliation==='local'&&localWins===0&&localStarts>=8){retire='地方で成績不振による引退';break outer;}
  }
 }
 const g={G1:0,G2:0,G3:0},j={JpnI:0,JpnII:0,JpnIII:0,地方重賞:0};for(const x of races)if(x.finish===1&&x.grade in j)j[x.grade]++;for(const x of races)if(x.finish===1&&x.grade in g)g[x.grade]++;
 return {version:V11_VERSION,foal,races,summary:{starts:races.length,wins,gradedWins:g,retirementAge:lastAge,retirementReason:retire,injuryEvents,mainJockey,permanentChanges,temporaryRides,route:route?.id||null,routeChoice:choice,originAffiliation:origin,finalAffiliation:affiliation,transfers,jpnWins:j,centralWins,localWins,homeRegion:home,awayStarts,overseasStarts,overseasWins,earnings:money,totalEarnings:totalMoney,entryLog},fictional:true};
}


// The pace effect is applied before the result is sampled, not retrofitted to the winner.
export const RUN_STYLES=['逃げ','先行','差し','追込'];
export const PACES=['スロー','平均','ハイ'];
const paceTable={逃げ:[6,0,-8],先行:[3,1,-4],差し:[-3,1,4],追込:[-7,0,7]};
export function runningStyle(foal){return pick(rng(foal.seed+'|style|'+foal.sireId+'|'+foal.damId),RUN_STYLES);}
export function paceImpact(style,pace,stamina=65,distance=2000){
 const value=paceTable[style]?.[PACES.indexOf(pace)];
 if(value===undefined)throw Error('Invalid pace/style');
 const endurance=pace==='ハイ'?clamp((stamina-65)/10,-3,3)*clamp(distance/2000,.6,1.5):0;
 return Math.round((value+endurance)*10)/10;
}
export function racePace(style,field,r){
 // A synthetic field of opponents determines pressure on the lead.
 const leaders=(style==='逃げ'?1:0)+Array.from({length:field-1},()=>r()<.18?1:0).reduce((a,b)=>a+b,0);
 const pressure=leaders/field;
 const draw=r();
 const pace=draw<clamp(.42-pressure,.10,.36)?'スロー':draw>1-clamp(.16+pressure*.8,.18,.56)?'ハイ':'平均';
 return {pace,leaders};
}
export function paceResult(strength,style,pace,stamina,distance,field,winRoll,rankRoll){
 const effect=paceImpact(style,pace,stamina,distance);
 const odds=clamp(1/(1+Math.exp(-(strength+effect)/9)),.008,.92);
 const finish=winRoll<odds*.76?1:clamp(2+Math.floor(rankRoll*Math.max(1,Math.round((1-odds*.75)*(field-1)))),2,field);
 return {effect,odds,finish};
}
export function raceDetailsV12(foal,race,condition,finish,field,margin,rr,style,pace,effect){
 const segments=Math.ceil(race.distance/200),lengths=Array.from({length:segments},(_,i)=>i===0?race.distance-(segments-1)*200:200);
 const base=race.surface==='turf'?11.9:12.55;
 const going=condition==='良'?0:condition==='稍重'?.12:condition==='重'?.25:.38;
 const front=style==='逃げ'||style==='先行';
 const closing=front?(pace==='ハイ'?.38:pace==='スロー'?-.18:0):(pace==='ハイ'?-.32:pace==='スロー'?.14:-.08);
 const laps=lengths.map((m,i)=>Math.round(clamp(base+going+(100-foal.stats.speed)*.017+(i===0?1.15:0)+(i<segments-3?(pace==='ハイ'?-.28:pace==='スロー'?.38:0)+(front?-.09:.10):closing-effect*.018)+(rr()-.5)*.65,10,15)*m/200*10));
 const start=style==='逃げ'?1:style==='先行'?Math.ceil(field*.3):style==='差し'?Math.ceil(field*.65):Math.ceil(field*.9);
 const bound=n=>clamp(Math.round(n),1,field);
 const middle=bound(start+(front?(pace==='ハイ'?0:1):-(pace==='ハイ'?2:0))+(rr()-.5)*3);
 const corner=bound(middle+(finish-middle)*.32+(rr()-.5)*2);
 const positions=[start,middle,corner,finish];
 const narrative=front?(finish===1?'押し切り勝ち':pace==='ハイ'&&finish>corner?'先行勢に厳しい展開':finish>corner?'直線で失速':'粘り込み'):
 (finish===1?'直線一気の差し切り':finish<corner?'末脚を伸ばす':pace==='スロー'?'前残りの展開':'伸び切れず');
 return {style,pace,paceEffect:effect,positions,narrative,lapTimes:laps.map(n=>n/10),lapDistances:lengths,finishTime:laps.reduce((a,b)=>a+b,0)/10,final3f:laps.slice(-3).reduce((a,b)=>a+b,0)/10,marginLabel:margin<=.1?'ハナ':margin<=.2?'アタマ':margin<=.3?'クビ':margin.toFixed(1)+'馬身'};
}
function simulateV12(foal){
 const r=rng(foal.seed+'|career|'+foal.sireId+'|'+foal.damId),s=foal.stats;
 let wins=0,level=0,highest=0,last=-100,fatigue=0,restUntil=-100,injuryEvents=0,retire='年齢による引退',lastAge=2;
 const jr=rng(foal.seed+'|jockey|'+foal.sireId+'|'+foal.damId);
 let mainJockey=pick(jr,JOCKEYS),lastJockey=null,permanentChanges=0,temporaryRides=0,consecutiveLosses=0;
 const races=[],debut=foal.growth==='早熟'?6:foal.growth==='早め'?7:foal.growth==='遅め'?9:11;
 const maxAge=foal.sex==='F'?6:7;
 const choice=foal.routeChoice||'auto';validateRoute(choice,foal.sex);
 if(!['auto','central','local'].includes(foal.startChoice))throw Error('Invalid affiliation');
 if(choice!=='auto'&&!availableRoutes(foal).some(x=>x.id===choice))throw Error('Invalid route for affiliation');
 let affiliation=initialAffiliation(foal),localWins=0,localStarts=0,centralWins=0,transferred=false,returned=false,transferPending=false;
 const origin=affiliation,transfers=[];const home=homeRegion(foal),homeData=regionById(home);if(!homeData)throw Error('Invalid region');
 const trackRng=rng(foal.seed+'|track|'+foal.sireId+'|'+foal.damId);
 const regionalEligible=x=>(!x.region||x.region===home)&&(!['地区春季三冠','地区初夏三冠','地区秋季三冠','南関東若駒杯','南関東若駒王座','南関東夏季優駿'].includes(x.name)||Object.values(targets).includes(x.name));
 let money=0,totalMoney=0,priorityRights=new Set(),entryLog=[];const detailRng=rng(foal.seed+'|laps|'+foal.sireId+'|'+foal.damId),paceRng=rng(foal.seed+'|pace|'+foal.sireId+'|'+foal.damId),style=runningStyle(foal);
 let awayStarts=0,overseasStarts=0,overseasWins=0,domesticTopWins=0,yearOverseas=0;
 const travelRng=rng(foal.seed+'|international|'+foal.sireId+'|'+foal.damId);
 const tr=rng(foal.seed+'|transfer|'+foal.sireId+'|'+foal.damId);
 const changeAffiliation=(to,age,month,reason)=>{
  transfers.push({age,month,from:affiliation,to,reason,region:to==='local'?home:null});
  affiliation=to;priorityRights.clear();money=to==='central'?Math.min(1600,localWins*400):Math.min(900,money);mainJockey=pick(jr,to==='local'?LOCAL_JOCKEYS:JOCKEYS);lastJockey=null;consecutiveLosses=0;
  const elite=highest>=7;level=elite?7:to==='local'?Math.min(3,centralWins):Math.min(3,localWins);highest=elite?7:0;
 };
 if(affiliation==='local')mainJockey=pick(jr,LOCAL_JOCKEYS);

 const explore=rng(foal.seed+'|juvenile-surface|'+foal.sireId+'|'+foal.damId);
 const firstSurface=affiliation==='local'?'dirt':explore()<(s.turf/(s.turf+s.dirt))?'turf':'dirt';
 let surface=firstSurface,route=null,targets={};
 const rr=rng(foal.seed+'|race-details|'+foal.sireId+'|'+foal.damId);
 const growthPeak={'早熟':3,'早め':4,'遅め':5,'晩成':6}[foal.growth];
 outer:for(let age=2;age<=maxAge;age++){
  let yearRaces=0;yearOverseas=0;priorityRights.clear();
  if(age===3){route=routeById(choice==='auto'?(affiliation==='local'?(foal.growth!=='晩成'&&foal.preferredDistance>=1600&&foal.preferredDistance<=2200?'regional-classic':localRoute(foal)):recommendRoute(foal,races)):choice);surface=route.surface;}
  targets=age>=3?(route?.targets[age]|| (age>=4?route?.targets.adult:null)||{}):{};
  for(let month=1;month<=12;month++){
   lastAge=age;fatigue=Math.max(0,fatigue-9);
   const t=age*12+month;
   if(age===2)surface=affiliation==='local'?'dirt':races.length===1&&highest<7?(firstSurface==='turf'?'dirt':'turf'):firstSurface;
   if(age===3&&month===1&&affiliation==='central'&&route?.local){changeAffiliation('local',age,month,'地方路線への転籍');transferred=true;restUntil=Math.max(restUntil,t+1);}
   if(transferPending&&t>=restUntil){changeAffiliation('local',age,month,'中央登録抹消・地方へ転籍');transferred=true;transferPending=false;route=routeById(localRoute(foal));surface='dirt';targets=route.targets[age]||route.targets.adult||{};}
   if(age>=4&&affiliation==='local'&&localWins>=3&&!returned&&(choice==='auto'||!route?.local)&&s.dirt>=65&&tr()<.08&&t>=restUntil){changeAffiliation('central',age,month,'地方で実績を積み中央へ再登録');returned=true;restUntil=t+1;route=routeById(foal.preferredDistance<=1700?'dirt-mile':'dirt-middle');targets=route.targets.adult||{};}
   if(affiliation==='local')surface='dirt';
   const overseasEligible=age>=4&&domesticTopWins>=1&&yearOverseas<2&&t-last>=3&&t>=restUntil&&s.durability>=45;
   const internationalRace=overseasEligible?OVERSEAS.filter(x=>x.month===month&&x.surface===surface&&Math.abs(x.distance-foal.preferredDistance)<=600&&(!route?.international||!targets[month]||x.name===targets[month])).sort((a,b)=>Math.abs(a.distance-foal.preferredDistance)-Math.abs(b.distance-foal.preferredDistance))[0]:null;
   const overseasTarget=internationalRace&&(route?.international?targets[month]===internationalRace.name:choice==='auto'&&!targets[month]&&travelRng()<.14);
   const target=targets[month]||(overseasTarget?internationalRace.name:null);
   if(age>=4&&route?.international&&domesticTopWins>=1&&[month+1,month+2].some(m=>OVERSEAS.some(x=>x.name===targets[m]&&x.surface===surface&&Math.abs(x.distance-foal.preferredDistance)<=600)))continue;
   const canEnter=x=>entryDecision(x,{age,money,rights:[...priorityRights],cutoff:cutoffAt(x,age,foal.seed),affiliation,sex:foal.sex,surface});
   const targetRace=target?PROGRAMME_V11.find(x=>x.name===target&&x.month===month):null;
   const qualified=targetRace?['priority','earnings'].includes(canEnter(targetRace)):age>=3&&money>=1200;
   const trial=age===3&&money>=400&&highest<7?TRIALS.find(x=>x.month===month&&Object.values(targets).includes(x.trialFor)&&(!x.sex||x.sex===foal.sex)&&x.surface===surface&&eligibleAffiliation(x,affiliation)&&!priorityRights.has(x.trialFor)):null;
   const adjacent=qualified&&target&&t-last===1&&(races.at(-1)?.trialFor===target||(route?.id==='filly'&&age===3&&month===5&&races.at(-1)?.name==='春季牝馬クラシック'||route?.id==='classic'&&age===3&&month===5&&races.at(-1)?.name==='春のクラシック'||route?.id==='spring'&&age>=4&&[5,6].includes(month)&&Object.values(targets).includes(races.at(-1)?.name)||route?.id==='dirt-middle'&&age>=4&&month===12&&races.at(-1)?.name==='JBCクラシック')||route?.id==='autumn'&&age>=4&&[11,12].includes(month)&&Object.values(targets).includes(races.at(-1)?.name));
   if(age===2&&month<debut||(!adjacent&&t-last<(affiliation==='local'?1:2))||t<restUntil||yearRaces>=(age===2?4:affiliation==='local'?8:6))continue;
   // Skip the month before a planned target, allowing rest and preserving classic eligibility.
   if(!target&&targets[month+1]&&!trial&&money>=400)continue;
   if(age===3&&!target&&!trial&&TRIALS.some(x=>x.month===month+1&&Object.values(targets).includes(x.trialFor)&&x.surface===surface&&(!x.sex||x.sex===foal.sex))&&money>=400)continue;
   if(!target&&!trial&&r()<.16&&races.length)continue;
   const grade=races.length===0?'新馬':affiliation==='local'?(localWins+Math.min(centralWins,2)===0?'地方C':localWins+Math.min(centralWins,2)<3?'地方B':'地方A'):centralWins===0&&!returned?'未勝利':level<4?classForMoney(money):highest>=7?'G1':level>=5?'G2':'G3';
   let race=overseasTarget?internationalRace:qualified&&target?PROGRAMME_V11.find(x=>x.name===target&&age>=x.min&&(!x.max||age<=x.max)&&(!x.sex||x.sex===foal.sex)&&x.surface===surface&&eligibleAffiliation(x,affiliation)&&regionalEligible(x)&&(highest<7||rankGrade(x.grade)===7)):null;
   if(targetRace&&canEnter(targetRace)==='excluded')entryLog.push({age,month,name:targetRace.displayName||targetRace.name,money,cutoff:cutoffAt(targetRace,age,foal.seed),reason:'賞金不足・除外'});
   if(!race&&trial&&['priority','earnings'].includes(canEnter(trial)))race=trial;
   if(!race&&(level>=4||money>=400||priorityRights.size)){
    const eligible=PROGRAMME_V11.filter(c=>['priority','earnings'].includes(canEnter(c))&&(!c.trialFor||Object.values(targets).includes(c.trialFor))&&c.month===month&&age>=c.min&&(!c.max||age<=c.max)&&(!c.sex||c.sex===foal.sex)&&c.surface===surface&&eligibleAffiliation(c,affiliation)&&regionalEligible(c)&&(!Object.values(ROUTES.filter(x=>['classic','filly','dirt-classic'].includes(x.id)).flatMap(x=>Object.values(x.targets[3]||{}))).includes(c.name)||Object.values(targets).includes(c.name))&&Math.abs(c.distance-(age>=3?route.distance:foal.preferredDistance))<= (age>=3?600:800)&&rankGrade(c.grade)>=(highest>=7?7:Math.max(4,highest-1)));
    if(eligible.length)race=eligible.sort((a,b)=>Math.abs(a.distance-(route?.distance||foal.preferredDistance))-Math.abs(b.distance-(route?.distance||foal.preferredDistance)))[0];
    else if(highest>=7){if(age===maxAge&&month>=10)break;continue;}
    else if(r()<.4)continue;
   }
   if(!race){
    if(age<=3&&level>=4&&month<9)continue;
    const g=affiliation==='local'?grade:races.length===0?'新馬':money===0&&returned?'1勝クラス':classForMoney(money);
    if(highest>=7||highest>=5&&level>=4&&affiliation==='central')continue;
    race={name:g+'競走',grade:g,venue:affiliation==='local'?'local':'central',surface,distance:age===2?Math.min(2000,foal.preferredDistance):route.distance};
   }
   if(race.venue==='central'&&!race.track)race={...race,...centralTrack(race.surface,race.distance,trackRng)};
   const track=race.track||(race.venue==='local'?pick(trackRng,homeData.tracks):race.venue==='exchange'?'大井':null);
   const region=venueRegion(track),away=affiliation==='local'&&race.venue==='exchange'&&region!==home;
   if(away&&t-last<2)continue;
   if(race.venue==='local')race={...race,distance:nearestDistance(homeData,race.distance)};
   if(away){fatigue+=8;awayStarts++;}
   const international=race.venue==='overseas';if(international){fatigue+=18;overseasStarts++;yearOverseas++;}
   const field=(race.venue==='local'?8:12)+Math.floor(r()*(race.venue==='local'?5:7)),condition=pick(r,['良','良','良','良','良','良','稍重','稍重','重','不良']);
   const ability=s.speed*.42+s.stamina*.23+s.power*.15+s[surface]*.2;
   const perf=ability-Math.abs(age-growthPeak)*3-Math.abs(race.distance-foal.preferredDistance)/100-(condition==='良'?0:(100-s.wet)*.08)-fatigue*.2;
   const difficulty=(affiliation==='local'&&race.venue==='local'?46:55)+rankGrade(race.grade)*4+(international?5:0);
   const strength=perf-difficulty;
   const preRaceOdds=clamp(1/(1+Math.exp(-strength/9)),.008,.92);
   const popularity=clamp(Math.round(1+(1-preRaceOdds)*(field-1)),1,field);
   const {pace,leaders}=racePace(style,field,paceRng);
   const {effect,finish}=paceResult(strength,style,pace,s.stamina,race.distance,field,r(),r());
   const margin=finish===1?Math.round(clamp((strength+effect+12)/8+rr()*3.5,.1,12)*10)/10:Math.round(clamp((finish-1)*(.25+rr()*.65),.1,18)*10)/10;
   const details={...raceDetailsV12(foal,race,condition,finish,field,margin,detailRng,style,pace,effect),leaders};
   const entryMoney=money,entryCutoff=race.min&&race.venue!=='overseas'?cutoffAt(race,age,foal.seed):0;
   const entryReason=international?'海外招待':race.min?canEnter(race):'class';
   if(entryReason==='priority')priorityRights.delete(race.name);
   const earned=earnedMoney(race.grade,finish);money+=earned;totalMoney+=earned;
   const priorityEarned=race.trialFor&&finish<=race.places?[race.trialFor]:[];
   if(age===3&&race.name==='春季牝馬クラシック'&&finish<=5)priorityEarned.push('春季牝馬優駿');
   if(age===3&&race.name==='春のクラシック'&&finish<=5)priorityEarned.push('若駒ダービー');priorityEarned.forEach(x=>priorityRights.add(x));
   if(finish===1){wins++;if(international)overseasWins++;else if(['G1','JpnI'].includes(race.grade))domesticTopWins++;if(affiliation==='local')localWins++;else centralWins++;highest=Math.max(highest,rankGrade(race.grade));level=Math.min(7,Math.max(level+1,rankGrade(race.grade)));}
   let jockey=mainJockey,rideReason=races.length?(lastJockey===null?'転籍後の主戦':'主戦継続'):'新馬からの主戦';
   if(races.length&&lastJockey!==null){
    if(consecutiveLosses>=4&&permanentChanges<2&&jr()<.10){
     mainJockey=pick(jr,(affiliation==='local'?LOCAL_JOCKEYS:JOCKEYS).filter(j=>j!==mainJockey&&j!==lastJockey));jockey=mainJockey;permanentChanges++;consecutiveLosses=0;rideReason='主戦変更（成績を考慮）';
    }else if(lastJockey!==mainJockey){rideReason='主戦復帰';}
    else if(jr()<.035){jockey=pick(jr,(affiliation==='local'?LOCAL_JOCKEYS:JOCKEYS).filter(j=>j!==mainJockey));temporaryRides++;rideReason='一時的な代打';}
   }
   consecutiveLosses=finish===1?0:consecutiveLosses+1;lastJockey=jockey;
   races.push({age,month,name:race.name,grade:race.grade,surface:race.surface,distance:race.distance,condition,finish,field,popularity,jockey,mainJockey,rideReason,margin,...details,entryMoney,entryCutoff,entryReason,earnedMoney:earned,priorityEarned,trialFor:race.trialFor||null,affiliation,venue:race.venue||'central',track,region,country:race.country||'日本',homeRegion:affiliation==='local'?home:null,away,displayName:race.displayName||(race.venue==='local'&&!race.name.startsWith('南関東')?homeData.label+' '+race.name:race.name)});
   if(international)restUntil=Math.max(restUntil,t+3);
   yearRaces++;if(affiliation==='local')localStarts++;last=t;fatigue+=18;
   const injuryChance=clamp((100-s.durability)*.00032+fatigue*.00014,.002,.06);
   if(r()<injuryChance){injuryEvents++;if(r()<.24){retire='故障による引退（ゲーム内）';break outer;}restUntil=Math.max(restUntil,t+3+Math.floor(r()*4));}
   if(affiliation==='central'&&centralWins===0&&age>=3&&month>=9&&races.length>=4&&!transferred&&!returned){
    if(s.durability>=38&&tr()<clamp(.25+s.dirt/140,.4,.85)){transferPending=true;restUntil=Math.max(restUntil,t+2);continue;}
    retire='中央登録抹消・引退（ゲーム内）';break outer;
   }
   if(affiliation==='local'&&localWins===0&&localStarts>=8){retire='地方で成績不振による引退';break outer;}
  }
 }
 const g={G1:0,G2:0,G3:0},j={JpnI:0,JpnII:0,JpnIII:0,地方重賞:0};for(const x of races)if(x.finish===1&&x.grade in j)j[x.grade]++;for(const x of races)if(x.finish===1&&x.grade in g)g[x.grade]++;
 return {version:V12_VERSION,foal,races,summary:{starts:races.length,wins,gradedWins:g,retirementAge:lastAge,retirementReason:retire,injuryEvents,mainJockey,permanentChanges,temporaryRides,route:route?.id||null,routeChoice:choice,originAffiliation:origin,finalAffiliation:affiliation,transfers,jpnWins:j,centralWins,localWins,homeRegion:home,awayStarts,overseasStarts,overseasWins,earnings:money,totalEarnings:totalMoney,entryLog,runningStyle:style},fictional:true};
}


// Fictional individual traits and race-day events. Higher temperament means easier handling.
export function individualTraits(foal){
 const r=rng(foal.seed+'|individual|'+foal.sireId+'|'+foal.damId),s=foal.stats;
 return {temperament:s.temperament,gate:Math.round(clamp(45+s.temperament*.4+(r()-.5)*40,20,100)),
  consistency:Math.round(clamp(35+s.temperament*.45+(r()-.5)*35,20,100)),
  distanceTolerance:Math.round(clamp(400+(s.stamina-50)*5+(r()-.5)*300,250,850)),
  temperamentLabel:s.temperament>=80?'穏やか':s.temperament>=60?'標準':s.temperament>=40?'気難しい':'激しい'};
}
export function aptitudeEffect(foal,race,going,traits=individualTraits(foal)){
 const s=foal.stats,delta=Math.abs(race.distance-foal.preferredDistance);
 const distance=-delta/180-Math.max(0,delta-traits.distanceTolerance)/95;
 const surface=(s[race.surface]-Math.max(s.turf,s.dirt))*.13;
 const wetFactor={良:0,稍重:.35,重:.75,不良:1}[going];
 const ground=(s.wet-65)*.15*wetFactor;
 return {distance:Math.round(distance*10)/10,surface:Math.round(surface*10)/10,ground:Math.round(ground*10)/10};
}
export function dayCondition(traits,fatigue,monthsSinceLast,formRoll){
 const recovery=Math.min(2,Math.max(0,monthsSinceLast-2))*.8;
 const swing=4+(100-traits.consistency)*.085;
 const form=Math.round(clamp((formRoll-.5)*2*swing-fatigue*.07+recovery,-10,9)*10)/10;
 return {form,label:form>=5?'絶好調':form>=2?'好調':form>=-2?'普通':form>=-5?'不調':'絶不調'};
}
export function raceIncidents(traits,style,pace,distance,gateRoll,settleRoll){
 const gateChance=clamp(.025+(100-traits.gate)*.0022+(100-traits.temperament)*.0008,.02,.30);
 const settleChance=clamp(.015+(100-traits.temperament)*.0025+(pace==='スロー'?.055:0)+Math.max(0,distance-1800)/16000,.015,.38);
 const delay=gateRoll<gateChance,unsettled=settleRoll<settleChance;
 const gatePenalty=delay?-(style==='逃げ'?7:style==='先行'?5:3):0;
 const settlePenalty=unsettled?-(distance>=2400?7:distance>=1800?5:3):0;
 return {delay,unsettled,gatePenalty,settlePenalty};
}
export function adjustedStrength(base,apt,form,incidents){return base+apt.distance+apt.surface+apt.ground+form+incidents.gatePenalty+incidents.settlePenalty;}
function simulateV13(foal){
 const r=rng(foal.seed+'|career|'+foal.sireId+'|'+foal.damId),s=foal.stats;
 let wins=0,level=0,highest=0,last=-100,fatigue=0,restUntil=-100,injuryEvents=0,retire='年齢による引退',lastAge=2;
 const jr=rng(foal.seed+'|jockey|'+foal.sireId+'|'+foal.damId);
 let mainJockey=pick(jr,JOCKEYS),lastJockey=null,permanentChanges=0,temporaryRides=0,consecutiveLosses=0;
 const races=[],debut=foal.growth==='早熟'?6:foal.growth==='早め'?7:foal.growth==='遅め'?9:11;
 const maxAge=foal.sex==='F'?6:7;
 const choice=foal.routeChoice||'auto';validateRoute(choice,foal.sex);
 if(!['auto','central','local'].includes(foal.startChoice))throw Error('Invalid affiliation');
 if(choice!=='auto'&&!availableRoutes(foal).some(x=>x.id===choice))throw Error('Invalid route for affiliation');
 let affiliation=initialAffiliation(foal),localWins=0,localStarts=0,centralWins=0,transferred=false,returned=false,transferPending=false;
 const origin=affiliation,transfers=[];const home=homeRegion(foal),homeData=regionById(home);if(!homeData)throw Error('Invalid region');
 const trackRng=rng(foal.seed+'|track|'+foal.sireId+'|'+foal.damId);
 const regionalEligible=x=>(!x.region||x.region===home)&&(!['地区春季三冠','地区初夏三冠','地区秋季三冠','南関東若駒杯','南関東若駒王座','南関東夏季優駿'].includes(x.name)||Object.values(targets).includes(x.name));
 let money=0,totalMoney=0,priorityRights=new Set(),entryLog=[];const detailRng=rng(foal.seed+'|laps|'+foal.sireId+'|'+foal.damId),paceRng=rng(foal.seed+'|pace|'+foal.sireId+'|'+foal.damId),style=runningStyle(foal),traits=individualTraits(foal),conditionRng=rng(foal.seed+'|condition|'+foal.sireId+'|'+foal.damId);
 let awayStarts=0,overseasStarts=0,overseasWins=0,domesticTopWins=0,yearOverseas=0;
 const travelRng=rng(foal.seed+'|international|'+foal.sireId+'|'+foal.damId);
 const tr=rng(foal.seed+'|transfer|'+foal.sireId+'|'+foal.damId);
 const changeAffiliation=(to,age,month,reason)=>{
  transfers.push({age,month,from:affiliation,to,reason,region:to==='local'?home:null});
  affiliation=to;priorityRights.clear();money=to==='central'?Math.min(1600,localWins*400):Math.min(900,money);mainJockey=pick(jr,to==='local'?LOCAL_JOCKEYS:JOCKEYS);lastJockey=null;consecutiveLosses=0;
  const elite=highest>=7;level=elite?7:to==='local'?Math.min(3,centralWins):Math.min(3,localWins);highest=elite?7:0;
 };
 if(affiliation==='local')mainJockey=pick(jr,LOCAL_JOCKEYS);

 const explore=rng(foal.seed+'|juvenile-surface|'+foal.sireId+'|'+foal.damId);
 const firstSurface=affiliation==='local'?'dirt':explore()<(s.turf/(s.turf+s.dirt))?'turf':'dirt';
 let surface=firstSurface,route=null,targets={};
 const rr=rng(foal.seed+'|race-details|'+foal.sireId+'|'+foal.damId);
 const growthPeak={'早熟':3,'早め':4,'遅め':5,'晩成':6}[foal.growth];
 outer:for(let age=2;age<=maxAge;age++){
  let yearRaces=0;yearOverseas=0;priorityRights.clear();
  if(age===3){route=routeById(choice==='auto'?(affiliation==='local'?(foal.growth!=='晩成'&&foal.preferredDistance>=1600&&foal.preferredDistance<=2200?'regional-classic':localRoute(foal)):recommendRoute(foal,races)):choice);surface=route.surface;}
  targets=age>=3?(route?.targets[age]|| (age>=4?route?.targets.adult:null)||{}):{};
  for(let month=1;month<=12;month++){
   lastAge=age;fatigue=Math.max(0,fatigue-9);
   const t=age*12+month;
   if(age===2)surface=affiliation==='local'?'dirt':races.length===1&&highest<7?(firstSurface==='turf'?'dirt':'turf'):firstSurface;
   if(age===3&&month===1&&affiliation==='central'&&route?.local){changeAffiliation('local',age,month,'地方路線への転籍');transferred=true;restUntil=Math.max(restUntil,t+1);}
   if(transferPending&&t>=restUntil){changeAffiliation('local',age,month,'中央登録抹消・地方へ転籍');transferred=true;transferPending=false;route=routeById(localRoute(foal));surface='dirt';targets=route.targets[age]||route.targets.adult||{};}
   if(age>=4&&affiliation==='local'&&localWins>=3&&!returned&&(choice==='auto'||!route?.local)&&s.dirt>=65&&tr()<.08&&t>=restUntil){changeAffiliation('central',age,month,'地方で実績を積み中央へ再登録');returned=true;restUntil=t+1;route=routeById(foal.preferredDistance<=1700?'dirt-mile':'dirt-middle');targets=route.targets.adult||{};}
   if(affiliation==='local')surface='dirt';
   const overseasEligible=age>=4&&domesticTopWins>=1&&yearOverseas<2&&t-last>=3&&t>=restUntil&&s.durability>=45;
   const internationalRace=overseasEligible?OVERSEAS.filter(x=>x.month===month&&x.surface===surface&&Math.abs(x.distance-foal.preferredDistance)<=600&&(!route?.international||!targets[month]||x.name===targets[month])).sort((a,b)=>Math.abs(a.distance-foal.preferredDistance)-Math.abs(b.distance-foal.preferredDistance))[0]:null;
   const overseasTarget=internationalRace&&(route?.international?targets[month]===internationalRace.name:choice==='auto'&&!targets[month]&&travelRng()<.14);
   const target=targets[month]||(overseasTarget?internationalRace.name:null);
   if(age>=4&&route?.international&&domesticTopWins>=1&&[month+1,month+2].some(m=>OVERSEAS.some(x=>x.name===targets[m]&&x.surface===surface&&Math.abs(x.distance-foal.preferredDistance)<=600)))continue;
   const canEnter=x=>entryDecision(x,{age,money,rights:[...priorityRights],cutoff:cutoffAt(x,age,foal.seed),affiliation,sex:foal.sex,surface});
   const targetRace=target?PROGRAMME_V11.find(x=>x.name===target&&x.month===month):null;
   const qualified=targetRace?['priority','earnings'].includes(canEnter(targetRace)):age>=3&&money>=1200;
   const trial=age===3&&money>=400&&highest<7?TRIALS.find(x=>x.month===month&&Object.values(targets).includes(x.trialFor)&&(!x.sex||x.sex===foal.sex)&&x.surface===surface&&eligibleAffiliation(x,affiliation)&&!priorityRights.has(x.trialFor)):null;
   const adjacent=qualified&&target&&t-last===1&&(races.at(-1)?.trialFor===target||(route?.id==='filly'&&age===3&&month===5&&races.at(-1)?.name==='春季牝馬クラシック'||route?.id==='classic'&&age===3&&month===5&&races.at(-1)?.name==='春のクラシック'||route?.id==='spring'&&age>=4&&[5,6].includes(month)&&Object.values(targets).includes(races.at(-1)?.name)||route?.id==='dirt-middle'&&age>=4&&month===12&&races.at(-1)?.name==='JBCクラシック')||route?.id==='autumn'&&age>=4&&[11,12].includes(month)&&Object.values(targets).includes(races.at(-1)?.name));
   if(age===2&&month<debut||(!adjacent&&t-last<(affiliation==='local'?1:2))||t<restUntil||yearRaces>=(age===2?4:affiliation==='local'?8:6))continue;
   // Skip the month before a planned target, allowing rest and preserving classic eligibility.
   if(!target&&targets[month+1]&&!trial&&money>=400)continue;
   if(age===3&&!target&&!trial&&TRIALS.some(x=>x.month===month+1&&Object.values(targets).includes(x.trialFor)&&x.surface===surface&&(!x.sex||x.sex===foal.sex))&&money>=400)continue;
   if(!target&&!trial&&r()<.16&&races.length)continue;
   const grade=races.length===0?'新馬':affiliation==='local'?(localWins+Math.min(centralWins,2)===0?'地方C':localWins+Math.min(centralWins,2)<3?'地方B':'地方A'):centralWins===0&&!returned?'未勝利':level<4?classForMoney(money):highest>=7?'G1':level>=5?'G2':'G3';
   let race=overseasTarget?internationalRace:qualified&&target?PROGRAMME_V11.find(x=>x.name===target&&age>=x.min&&(!x.max||age<=x.max)&&(!x.sex||x.sex===foal.sex)&&x.surface===surface&&eligibleAffiliation(x,affiliation)&&regionalEligible(x)&&(highest<7||rankGrade(x.grade)===7)):null;
   if(targetRace&&canEnter(targetRace)==='excluded')entryLog.push({age,month,name:targetRace.displayName||targetRace.name,money,cutoff:cutoffAt(targetRace,age,foal.seed),reason:'賞金不足・除外'});
   if(!race&&trial&&['priority','earnings'].includes(canEnter(trial)))race=trial;
   if(!race&&(level>=4||money>=400||priorityRights.size)){
    const eligible=PROGRAMME_V11.filter(c=>['priority','earnings'].includes(canEnter(c))&&(!c.trialFor||Object.values(targets).includes(c.trialFor))&&c.month===month&&age>=c.min&&(!c.max||age<=c.max)&&(!c.sex||c.sex===foal.sex)&&c.surface===surface&&eligibleAffiliation(c,affiliation)&&regionalEligible(c)&&(!Object.values(ROUTES.filter(x=>['classic','filly','dirt-classic'].includes(x.id)).flatMap(x=>Object.values(x.targets[3]||{}))).includes(c.name)||Object.values(targets).includes(c.name))&&Math.abs(c.distance-(age>=3?route.distance:foal.preferredDistance))<= (age>=3?600:800)&&rankGrade(c.grade)>=(highest>=7?7:Math.max(4,highest-1)));
    if(eligible.length)race=eligible.sort((a,b)=>Math.abs(a.distance-(route?.distance||foal.preferredDistance))-Math.abs(b.distance-(route?.distance||foal.preferredDistance)))[0];
    else if(highest>=7){if(age===maxAge&&month>=10)break;continue;}
    else if(r()<.4)continue;
   }
   if(!race){
    if(age<=3&&level>=4&&month<9)continue;
    const g=affiliation==='local'?grade:races.length===0?'新馬':money===0&&returned?'1勝クラス':classForMoney(money);
    if(highest>=7||highest>=5&&level>=4&&affiliation==='central')continue;
    race={name:g+'競走',grade:g,venue:affiliation==='local'?'local':'central',surface,distance:age===2?Math.min(2000,foal.preferredDistance):route.distance};
   }
   if(race.venue==='central'&&!race.track)race={...race,...centralTrack(race.surface,race.distance,trackRng)};
   const track=race.track||(race.venue==='local'?pick(trackRng,homeData.tracks):race.venue==='exchange'?'大井':null);
   const region=venueRegion(track),away=affiliation==='local'&&race.venue==='exchange'&&region!==home;
   if(away&&t-last<2)continue;
   if(race.venue==='local')race={...race,distance:nearestDistance(homeData,race.distance)};
   if(away){fatigue+=8;awayStarts++;}
   const international=race.venue==='overseas';if(international){fatigue+=18;overseasStarts++;yearOverseas++;}
   const field=(race.venue==='local'?8:12)+Math.floor(r()*(race.venue==='local'?5:7)),condition=pick(r,['良','良','良','良','良','良','稍重','稍重','重','不良']);
   const ability=s.speed*.42+s.stamina*.23+s.power*.15+s[surface]*.2;
   const apt=aptitudeEffect(foal,race,condition,traits),day=dayCondition(traits,fatigue,races.length?t-last:3,conditionRng());
   const perf=ability-Math.abs(age-growthPeak)*3-fatigue*.2;
   const difficulty=(affiliation==='local'&&race.venue==='local'?46:55)+rankGrade(race.grade)*4+(international?5:0);
   const strength=perf-difficulty;
   const expectedStrength=strength+apt.distance+apt.surface+apt.ground+day.form;
   const preRaceOdds=clamp(1/(1+Math.exp(-expectedStrength/9)),.008,.92);
   const popularity=clamp(Math.round(1+(1-preRaceOdds)*(field-1)),1,field);
   const {pace,leaders}=racePace(style,field,paceRng);
   const incidents=raceIncidents(traits,style,pace,race.distance,conditionRng(),conditionRng());
   const finalStrength=adjustedStrength(strength,apt,day.form,incidents);
   const {effect,finish}=paceResult(finalStrength,style,pace,s.stamina,race.distance,field,r(),r());
   const margin=finish===1?Math.round(clamp((finalStrength+effect+12)/8+rr()*3.5,.1,12)*10)/10:Math.round(clamp((finish-1)*(.25+rr()*.65),.1,18)*10)/10;
   const details={...raceDetailsV12(foal,race,condition,finish,field,margin,detailRng,style,pace,effect),leaders,conditionLabel:day.label,formEffect:day.form,aptitude:apt,incidents};
   if(incidents.delay){details.positions[0]=Math.min(field,details.positions[0]+Math.max(2,Math.round(field*.25)));details.positions[1]=Math.min(field,Math.max(details.positions[1],details.positions[0]-2));}
   details.narrative=[incidents.delay?'出遅れ':null,incidents.unsettled?'折り合いを欠く':null,details.narrative].filter(Boolean).join('・');
   const entryMoney=money,entryCutoff=race.min&&race.venue!=='overseas'?cutoffAt(race,age,foal.seed):0;
   const entryReason=international?'海外招待':race.min?canEnter(race):'class';
   if(entryReason==='priority')priorityRights.delete(race.name);
   const earned=earnedMoney(race.grade,finish);money+=earned;totalMoney+=earned;
   const priorityEarned=race.trialFor&&finish<=race.places?[race.trialFor]:[];
   if(age===3&&race.name==='春季牝馬クラシック'&&finish<=5)priorityEarned.push('春季牝馬優駿');
   if(age===3&&race.name==='春のクラシック'&&finish<=5)priorityEarned.push('若駒ダービー');priorityEarned.forEach(x=>priorityRights.add(x));
   if(finish===1){wins++;if(international)overseasWins++;else if(['G1','JpnI'].includes(race.grade))domesticTopWins++;if(affiliation==='local')localWins++;else centralWins++;highest=Math.max(highest,rankGrade(race.grade));level=Math.min(7,Math.max(level+1,rankGrade(race.grade)));}
   let jockey=mainJockey,rideReason=races.length?(lastJockey===null?'転籍後の主戦':'主戦継続'):'新馬からの主戦';
   if(races.length&&lastJockey!==null){
    if(consecutiveLosses>=4&&permanentChanges<2&&jr()<.10){
     mainJockey=pick(jr,(affiliation==='local'?LOCAL_JOCKEYS:JOCKEYS).filter(j=>j!==mainJockey&&j!==lastJockey));jockey=mainJockey;permanentChanges++;consecutiveLosses=0;rideReason='主戦変更（成績を考慮）';
    }else if(lastJockey!==mainJockey){rideReason='主戦復帰';}
    else if(jr()<.035){jockey=pick(jr,(affiliation==='local'?LOCAL_JOCKEYS:JOCKEYS).filter(j=>j!==mainJockey));temporaryRides++;rideReason='一時的な代打';}
   }
   consecutiveLosses=finish===1?0:consecutiveLosses+1;lastJockey=jockey;
   races.push({age,month,name:race.name,grade:race.grade,surface:race.surface,distance:race.distance,condition,finish,field,popularity,jockey,mainJockey,rideReason,margin,...details,entryMoney,entryCutoff,entryReason,earnedMoney:earned,priorityEarned,trialFor:race.trialFor||null,affiliation,venue:race.venue||'central',track,region,country:race.country||'日本',homeRegion:affiliation==='local'?home:null,away,displayName:race.displayName||(race.venue==='local'&&!race.name.startsWith('南関東')?homeData.label+' '+race.name:race.name)});
   if(international)restUntil=Math.max(restUntil,t+3);
   yearRaces++;if(affiliation==='local')localStarts++;last=t;fatigue+=18;
   const injuryChance=clamp((100-s.durability)*.00032+fatigue*.00014,.002,.06);
   if(r()<injuryChance){injuryEvents++;if(r()<.24){retire='故障による引退（ゲーム内）';break outer;}restUntil=Math.max(restUntil,t+3+Math.floor(r()*4));}
   if(affiliation==='central'&&centralWins===0&&age>=3&&month>=9&&races.length>=4&&!transferred&&!returned){
    if(s.durability>=38&&tr()<clamp(.25+s.dirt/140,.4,.85)){transferPending=true;restUntil=Math.max(restUntil,t+2);continue;}
    retire='中央登録抹消・引退（ゲーム内）';break outer;
   }
   if(affiliation==='local'&&localWins===0&&localStarts>=8){retire='地方で成績不振による引退';break outer;}
  }
 }
 const g={G1:0,G2:0,G3:0},j={JpnI:0,JpnII:0,JpnIII:0,地方重賞:0};for(const x of races)if(x.finish===1&&x.grade in j)j[x.grade]++;for(const x of races)if(x.finish===1&&x.grade in g)g[x.grade]++;
 return {version:V13_VERSION,foal,races,summary:{starts:races.length,wins,gradedWins:g,retirementAge:lastAge,retirementReason:retire,injuryEvents,mainJockey,permanentChanges,temporaryRides,route:route?.id||null,routeChoice:choice,originAffiliation:origin,finalAffiliation:affiliation,transfers,jpnWins:j,centralWins,localWins,homeRegion:home,awayStarts,overseasStarts,overseasWins,earnings:money,totalEarnings:totalMoney,entryLog,runningStyle:style,traits},fictional:true};
}


// Age in months, with January of age two = 25. Curves are fictional gameplay adjustments.
export const GROWTH_CURVES={
 '早熟':{peak:39,rise:.34,plateau:6,decline:.42},
 '早め':{peak:51,rise:.31,plateau:10,decline:.34},
 '遅め':{peak:63,rise:.27,plateau:12,decline:.28},
 '晩成':{peak:75,rise:.24,plateau:12,decline:.22}
};
export function growthProfile(foal){
 const curve=GROWTH_CURVES[foal.growth],r=rng(foal.seed+'|growth-profile|'+foal.sireId+'|'+foal.damId);
 return {...curve,peak:curve.peak+Math.floor(r()*7)-3,plateau:curve.plateau+Math.floor(r()*5)-2};
}
export function growthAt(profile,t){
 const diff=t-profile.peak;
 const effect=Math.round(clamp(diff<0?diff*profile.rise:-Math.max(0,diff-profile.plateau)*profile.decline,-24,0)*10)/10;
 return {effect,stage:diff< -6?'成長途上':diff<0?'充実期':diff<=profile.plateau?'全盛期':'衰え'};
}
export function trainingMonth(state,{t,restUntil,injuryUntil,fatigue,monthsSinceRace,preDebut=false}){
 const rehabilitation=t<injuryUntil,rest=t<restUntil;
 const mode=rehabilitation?'療養':rest?'放牧':preDebut?'基礎調教':fatigue>=35?'放牧':monthsSinceRace<=1?'軽めの調教':'通常調教';
 const fitness=Math.round(clamp(state.fitness+({療養:-5,放牧:-2,基礎調教:3,軽めの調教:1,通常調教:4}[mode]),50,100));
 const recovery=rehabilitation?state.recovery:Math.max(0,state.recovery-3);
 const nextFatigue=Math.max(0,fatigue-(mode==='療養'?8:mode==='放牧'?14:mode==='軽めの調教'?3:0));
 return {mode,fitness,recovery,fatigue:nextFatigue,effect:Math.round(((fitness-85)*.16-recovery)*10)/10};
}
function simulateV14(foal){
 const r=rng(foal.seed+'|career|'+foal.sireId+'|'+foal.damId),s=foal.stats;
 let wins=0,level=0,highest=0,last=-100,fatigue=0,restUntil=-100,injuryEvents=0,retire='年齢による引退',lastAge=2;
 const jr=rng(foal.seed+'|jockey|'+foal.sireId+'|'+foal.damId);
 let mainJockey=pick(jr,JOCKEYS),lastJockey=null,permanentChanges=0,temporaryRides=0,consecutiveLosses=0;
 const races=[],debut=foal.growth==='早熟'?6:foal.growth==='早め'?7:foal.growth==='遅め'?9:11;
 const maxAge=foal.sex==='F'?6:7;
 const choice=foal.routeChoice||'auto';validateRoute(choice,foal.sex);
 if(!['auto','central','local'].includes(foal.startChoice))throw Error('Invalid affiliation');
 if(choice!=='auto'&&!availableRoutes(foal).some(x=>x.id===choice))throw Error('Invalid route for affiliation');
 let affiliation=initialAffiliation(foal),localWins=0,localStarts=0,centralWins=0,transferred=false,returned=false,transferPending=false;
 const origin=affiliation,transfers=[];const home=homeRegion(foal),homeData=regionById(home);if(!homeData)throw Error('Invalid region');
 const trackRng=rng(foal.seed+'|track|'+foal.sireId+'|'+foal.damId);
 const regionalEligible=x=>(!x.region||x.region===home)&&(!['地区春季三冠','地区初夏三冠','地区秋季三冠','南関東若駒杯','南関東若駒王座','南関東夏季優駿'].includes(x.name)||Object.values(targets).includes(x.name));
 let money=0,totalMoney=0,priorityRights=new Set(),entryLog=[];const detailRng=rng(foal.seed+'|laps|'+foal.sireId+'|'+foal.damId),paceRng=rng(foal.seed+'|pace|'+foal.sireId+'|'+foal.damId),style=runningStyle(foal),traits=individualTraits(foal),conditionRng=rng(foal.seed+'|condition|'+foal.sireId+'|'+foal.damId);
 let awayStarts=0,overseasStarts=0,overseasWins=0,domesticTopWins=0,yearOverseas=0;
 const travelRng=rng(foal.seed+'|international|'+foal.sireId+'|'+foal.damId);
 const tr=rng(foal.seed+'|transfer|'+foal.sireId+'|'+foal.damId);
 const changeAffiliation=(to,age,month,reason)=>{
  transfers.push({age,month,from:affiliation,to,reason,region:to==='local'?home:null});
  affiliation=to;priorityRights.clear();money=to==='central'?Math.min(1600,localWins*400):Math.min(900,money);mainJockey=pick(jr,to==='local'?LOCAL_JOCKEYS:JOCKEYS);lastJockey=null;consecutiveLosses=0;
  const elite=highest>=7;level=elite?7:to==='local'?Math.min(3,centralWins):Math.min(3,localWins);highest=elite?7:0;
 };
 if(affiliation==='local')mainJockey=pick(jr,LOCAL_JOCKEYS);

 const explore=rng(foal.seed+'|juvenile-surface|'+foal.sireId+'|'+foal.damId);
 const firstSurface=affiliation==='local'?'dirt':explore()<(s.turf/(s.turf+s.dirt))?'turf':'dirt';
 let surface=firstSurface,route=null,targets={};
 const rr=rng(foal.seed+'|race-details|'+foal.sireId+'|'+foal.damId);
 const profile=growthProfile(foal),development=[];let training={fitness:76,recovery:0},injuryUntil=-100,returnPending=false,comebacks=0,injuryLog=[];
 outer:for(let age=2;age<=maxAge;age++){
  let yearRaces=0;yearOverseas=0;priorityRights.clear();
  if(age===3){route=routeById(choice==='auto'?(affiliation==='local'?(foal.growth!=='晩成'&&foal.preferredDistance>=1600&&foal.preferredDistance<=2200?'regional-classic':localRoute(foal)):recommendRoute(foal,races)):choice);surface=route.surface;}
  targets=age>=3?(route?.targets[age]|| (age>=4?route?.targets.adult:null)||{}):{};
  for(let month=1;month<=12;month++){
   lastAge=age;fatigue=Math.max(0,fatigue-9);
   const t=age*12+month;
   const growth=growthAt(profile,t);
   training=trainingMonth(training,{t,restUntil,injuryUntil,fatigue,monthsSinceRace:t-last,preDebut:!races.length});fatigue=training.fatigue;
   const monthRecord={age,month,activity:training.mode,fitness:training.fitness,fatigue,recovery:training.recovery,growth: growth.effect,stage:growth.stage};development.push(monthRecord);
   if(age===2)surface=affiliation==='local'?'dirt':races.length===1&&highest<7?(firstSurface==='turf'?'dirt':'turf'):firstSurface;
   if(age===3&&month===1&&affiliation==='central'&&route?.local){changeAffiliation('local',age,month,'地方路線への転籍');transferred=true;restUntil=Math.max(restUntil,t+1);}
   if(transferPending&&t>=restUntil){changeAffiliation('local',age,month,'中央登録抹消・地方へ転籍');transferred=true;transferPending=false;route=routeById(localRoute(foal));surface='dirt';targets=route.targets[age]||route.targets.adult||{};}
   if(age>=4&&affiliation==='local'&&localWins>=3&&!returned&&(choice==='auto'||!route?.local)&&s.dirt>=65&&tr()<.08&&t>=restUntil){changeAffiliation('central',age,month,'地方で実績を積み中央へ再登録');returned=true;restUntil=t+1;route=routeById(foal.preferredDistance<=1700?'dirt-mile':'dirt-middle');targets=route.targets.adult||{};}
   if(affiliation==='local')surface='dirt';
   const overseasEligible=age>=4&&domesticTopWins>=1&&yearOverseas<2&&t-last>=3&&t>=restUntil&&s.durability>=45;
   const internationalRace=overseasEligible?OVERSEAS.filter(x=>x.month===month&&x.surface===surface&&Math.abs(x.distance-foal.preferredDistance)<=600&&(!route?.international||!targets[month]||x.name===targets[month])).sort((a,b)=>Math.abs(a.distance-foal.preferredDistance)-Math.abs(b.distance-foal.preferredDistance))[0]:null;
   const overseasTarget=internationalRace&&(route?.international?targets[month]===internationalRace.name:choice==='auto'&&!targets[month]&&travelRng()<.14);
   const target=targets[month]||(overseasTarget?internationalRace.name:null);
   if(t<restUntil&&training.mode!=='療養')monthRecord.activity='放牧';
   if(training.mode==='放牧'&&t>=restUntil)continue;
   // A summer break when no race is targeted, rather than interrupting a planned campaign.
   if(age>=3&&month===8&&!target&&t-last<=2&&fatigue>=12&&t>=restUntil){monthRecord.activity='放牧';training.fitness=Math.max(50,training.fitness-4);fatigue=Math.max(0,fatigue-12);monthRecord.fitness=training.fitness;monthRecord.fatigue=fatigue;continue;}
   if(age>=4&&route?.international&&domesticTopWins>=1&&[month+1,month+2].some(m=>OVERSEAS.some(x=>x.name===targets[m]&&x.surface===surface&&Math.abs(x.distance-foal.preferredDistance)<=600)))continue;
   const canEnter=x=>entryDecision(x,{age,money,rights:[...priorityRights],cutoff:cutoffAt(x,age,foal.seed),affiliation,sex:foal.sex,surface});
   const targetRace=target?PROGRAMME_V11.find(x=>x.name===target&&x.month===month):null;
   const qualified=targetRace?['priority','earnings'].includes(canEnter(targetRace)):age>=3&&money>=1200;
   const trial=age===3&&money>=400&&highest<7?TRIALS.find(x=>x.month===month&&Object.values(targets).includes(x.trialFor)&&(!x.sex||x.sex===foal.sex)&&x.surface===surface&&eligibleAffiliation(x,affiliation)&&!priorityRights.has(x.trialFor)):null;
   const adjacent=qualified&&target&&t-last===1&&(races.at(-1)?.trialFor===target||(route?.id==='filly'&&age===3&&month===5&&races.at(-1)?.name==='春季牝馬クラシック'||route?.id==='classic'&&age===3&&month===5&&races.at(-1)?.name==='春のクラシック'||route?.id==='spring'&&age>=4&&[5,6].includes(month)&&Object.values(targets).includes(races.at(-1)?.name)||route?.id==='dirt-middle'&&age>=4&&month===12&&races.at(-1)?.name==='JBCクラシック')||route?.id==='autumn'&&age>=4&&[11,12].includes(month)&&Object.values(targets).includes(races.at(-1)?.name));
   if(age===2&&month<debut||(!adjacent&&t-last<(affiliation==='local'?1:2))||t<restUntil||yearRaces>=(age===2?4:affiliation==='local'?8:6))continue;
   // Skip the month before a planned target, allowing rest and preserving classic eligibility.
   if(!target&&targets[month+1]&&!trial&&money>=400)continue;
   if(age===3&&!target&&!trial&&TRIALS.some(x=>x.month===month+1&&Object.values(targets).includes(x.trialFor)&&x.surface===surface&&(!x.sex||x.sex===foal.sex))&&money>=400)continue;
   if(!target&&!trial&&r()<.16&&races.length)continue;
   const grade=races.length===0?'新馬':affiliation==='local'?(localWins+Math.min(centralWins,2)===0?'地方C':localWins+Math.min(centralWins,2)<3?'地方B':'地方A'):centralWins===0&&!returned?'未勝利':level<4?classForMoney(money):highest>=7?'G1':level>=5?'G2':'G3';
   let race=overseasTarget?internationalRace:qualified&&target?PROGRAMME_V11.find(x=>x.name===target&&age>=x.min&&(!x.max||age<=x.max)&&(!x.sex||x.sex===foal.sex)&&x.surface===surface&&eligibleAffiliation(x,affiliation)&&regionalEligible(x)&&(highest<7||rankGrade(x.grade)===7)):null;
   if(targetRace&&canEnter(targetRace)==='excluded')entryLog.push({age,month,name:targetRace.displayName||targetRace.name,money,cutoff:cutoffAt(targetRace,age,foal.seed),reason:'賞金不足・除外'});
   if(!race&&trial&&['priority','earnings'].includes(canEnter(trial)))race=trial;
   if(!race&&(level>=4||money>=400||priorityRights.size)){
    const eligible=PROGRAMME_V11.filter(c=>['priority','earnings'].includes(canEnter(c))&&(!c.trialFor||Object.values(targets).includes(c.trialFor))&&c.month===month&&age>=c.min&&(!c.max||age<=c.max)&&(!c.sex||c.sex===foal.sex)&&c.surface===surface&&eligibleAffiliation(c,affiliation)&&regionalEligible(c)&&(!Object.values(ROUTES.filter(x=>['classic','filly','dirt-classic'].includes(x.id)).flatMap(x=>Object.values(x.targets[3]||{}))).includes(c.name)||Object.values(targets).includes(c.name))&&Math.abs(c.distance-(age>=3?route.distance:foal.preferredDistance))<= (age>=3?600:800)&&rankGrade(c.grade)>=(highest>=7?7:Math.max(4,highest-1)));
    if(eligible.length)race=eligible.sort((a,b)=>Math.abs(a.distance-(route?.distance||foal.preferredDistance))-Math.abs(b.distance-(route?.distance||foal.preferredDistance)))[0];
    else if(highest>=7){if(age===maxAge&&month>=10)break;continue;}
    else if(r()<.4)continue;
   }
   if(!race){
    if(age<=3&&level>=4&&month<9)continue;
    const g=affiliation==='local'?grade:races.length===0?'新馬':money===0&&returned?'1勝クラス':classForMoney(money);
    if(highest>=7||highest>=5&&level>=4&&affiliation==='central')continue;
    race={name:g+'競走',grade:g,venue:affiliation==='local'?'local':'central',surface,distance:age===2?Math.min(2000,foal.preferredDistance):route.distance};
   }
   if(race.venue==='central'&&!race.track)race={...race,...centralTrack(race.surface,race.distance,trackRng)};
   const track=race.track||(race.venue==='local'?pick(trackRng,homeData.tracks):race.venue==='exchange'?'大井':null);
   const region=venueRegion(track),away=affiliation==='local'&&race.venue==='exchange'&&region!==home;
   if(away&&t-last<2)continue;
   if(race.venue==='local')race={...race,distance:nearestDistance(homeData,race.distance)};
   if(away){fatigue+=8;awayStarts++;}
   const international=race.venue==='overseas';if(international){fatigue+=18;overseasStarts++;yearOverseas++;}
   const field=(race.venue==='local'?8:12)+Math.floor(r()*(race.venue==='local'?5:7)),condition=pick(r,['良','良','良','良','良','良','稍重','稍重','重','不良']);
   const ability=s.speed*.42+s.stamina*.23+s.power*.15+s[surface]*.2;
   const apt=aptitudeEffect(foal,race,condition,traits),day=dayCondition(traits,fatigue,races.length?t-last:3,conditionRng());
   const perf=ability+growth.effect+training.effect-fatigue*.2;
   const difficulty=(affiliation==='local'&&race.venue==='local'?46:55)+rankGrade(race.grade)*4+(international?5:0);
   const strength=perf-difficulty;
   const expectedStrength=strength+apt.distance+apt.surface+apt.ground+day.form;
   const preRaceOdds=clamp(1/(1+Math.exp(-expectedStrength/9)),.008,.92);
   const popularity=clamp(Math.round(1+(1-preRaceOdds)*(field-1)),1,field);
   const {pace,leaders}=racePace(style,field,paceRng);
   const incidents=raceIncidents(traits,style,pace,race.distance,conditionRng(),conditionRng());
   const finalStrength=adjustedStrength(strength,apt,day.form,incidents);
   const {effect,finish}=paceResult(finalStrength,style,pace,s.stamina,race.distance,field,r(),r());
   const margin=finish===1?Math.round(clamp((finalStrength+effect+12)/8+rr()*3.5,.1,12)*10)/10:Math.round(clamp((finish-1)*(.25+rr()*.65),.1,18)*10)/10;
   const returning=returnPending; if(returning){returnPending=false;comebacks++;}
   monthRecord.activity=returning?'復帰戦':'出走';
   const details={...raceDetailsV12(foal,race,condition,finish,field,margin,detailRng,style,pace,effect),leaders,conditionLabel:day.label,formEffect:day.form,aptitude:apt,incidents,growthStage:growth.stage,growthEffect:growth.effect,trainingEffect:training.effect,fitness:training.fitness,recoveryPenalty:training.recovery,returning};
   if(incidents.delay){details.positions[0]=Math.min(field,details.positions[0]+Math.max(2,Math.round(field*.25)));details.positions[1]=Math.min(field,Math.max(details.positions[1],details.positions[0]-2));}
   details.narrative=[returning?'故障明け':null,incidents.delay?'出遅れ':null,incidents.unsettled?'折り合いを欠く':null,details.narrative].filter(Boolean).join('・');
   const entryMoney=money,entryCutoff=race.min&&race.venue!=='overseas'?cutoffAt(race,age,foal.seed):0;
   const entryReason=international?'海外招待':race.min?canEnter(race):'class';
   if(entryReason==='priority')priorityRights.delete(race.name);
   const earned=earnedMoney(race.grade,finish);money+=earned;totalMoney+=earned;
   const priorityEarned=race.trialFor&&finish<=race.places?[race.trialFor]:[];
   if(age===3&&race.name==='春季牝馬クラシック'&&finish<=5)priorityEarned.push('春季牝馬優駿');
   if(age===3&&race.name==='春のクラシック'&&finish<=5)priorityEarned.push('若駒ダービー');priorityEarned.forEach(x=>priorityRights.add(x));
   if(finish===1){wins++;if(international)overseasWins++;else if(['G1','JpnI'].includes(race.grade))domesticTopWins++;if(affiliation==='local')localWins++;else centralWins++;highest=Math.max(highest,rankGrade(race.grade));level=Math.min(7,Math.max(level+1,rankGrade(race.grade)));}
   let jockey=mainJockey,rideReason=races.length?(lastJockey===null?'転籍後の主戦':'主戦継続'):'新馬からの主戦';
   if(races.length&&lastJockey!==null){
    if(consecutiveLosses>=4&&permanentChanges<2&&jr()<.10){
     mainJockey=pick(jr,(affiliation==='local'?LOCAL_JOCKEYS:JOCKEYS).filter(j=>j!==mainJockey&&j!==lastJockey));jockey=mainJockey;permanentChanges++;consecutiveLosses=0;rideReason='主戦変更（成績を考慮）';
    }else if(lastJockey!==mainJockey){rideReason='主戦復帰';}
    else if(jr()<.035){jockey=pick(jr,(affiliation==='local'?LOCAL_JOCKEYS:JOCKEYS).filter(j=>j!==mainJockey));temporaryRides++;rideReason='一時的な代打';}
   }
   consecutiveLosses=finish===1?0:consecutiveLosses+1;lastJockey=jockey;
   races.push({age,month,name:race.name,grade:race.grade,surface:race.surface,distance:race.distance,condition,finish,field,popularity,jockey,mainJockey,rideReason,margin,...details,entryMoney,entryCutoff,entryReason,earnedMoney:earned,priorityEarned,trialFor:race.trialFor||null,affiliation,venue:race.venue||'central',track,region,country:race.country||'日本',homeRegion:affiliation==='local'?home:null,away,displayName:race.displayName||(race.venue==='local'&&!race.name.startsWith('南関東')?homeData.label+' '+race.name:race.name)});
   if(international)restUntil=Math.max(restUntil,t+3);
   yearRaces++;if(affiliation==='local')localStarts++;last=t;fatigue+=18;training.fitness=Math.max(50,training.fitness-4);
   const injuryChance=clamp((100-s.durability)*.00032+fatigue*.00014+training.recovery*.0006,.002,.06);
   if(r()<injuryChance){injuryEvents++;if(r()<.24){injuryLog.push({age,month,severity:'引退につながる故障',returnMonth:null});retire='故障による引退（ゲーム内）';break outer;}const duration=3+Math.floor(r()*4);injuryUntil=t+duration;restUntil=Math.max(restUntil,injuryUntil);training.recovery=8;training.fitness=Math.max(50,training.fitness-8);returnPending=true;injuryLog.push({age,month,severity:duration>=5?'長期療養':'休養が必要な故障',returnMonth:injuryUntil});}
   if(affiliation==='central'&&centralWins===0&&age>=3&&month>=9&&races.length>=4&&!transferred&&!returned){
    if(s.durability>=38&&tr()<clamp(.25+s.dirt/140,.4,.85)){transferPending=true;restUntil=Math.max(restUntil,t+2);continue;}
    retire='中央登録抹消・引退（ゲーム内）';break outer;
   }
   if(affiliation==='local'&&localWins===0&&localStarts>=8){retire='地方で成績不振による引退';break outer;}
   if(age>=4&&growth.stage==='衰え'&&growth.effect<=-7&&consecutiveLosses>=5&&races.slice(-5).every(x=>x.finish>3)&&wins>0&&!transferPending){retire='能力の衰えによる引退';break outer;}
  }
 }
 const g={G1:0,G2:0,G3:0},j={JpnI:0,JpnII:0,JpnIII:0,地方重賞:0};for(const x of races)if(x.finish===1&&x.grade in j)j[x.grade]++;for(const x of races)if(x.finish===1&&x.grade in g)g[x.grade]++;
 return {version:VERSION,foal,races,summary:{starts:races.length,wins,gradedWins:g,retirementAge:lastAge,retirementReason:retire,injuryEvents,mainJockey,permanentChanges,temporaryRides,route:route?.id||null,routeChoice:choice,originAffiliation:origin,finalAffiliation:affiliation,transfers,jpnWins:j,centralWins,localWins,homeRegion:home,awayStarts,overseasStarts,overseasWins,earnings:money,totalEarnings:totalMoney,entryLog,runningStyle:style,traits,growthProfile:profile,development,injuryLog,comebacks},fictional:true};
}

export function simulate(foal){return foal.modelVersion===VERSION?simulateV14(foal):foal.modelVersion===V13_VERSION?simulateV13(foal):foal.modelVersion===V12_VERSION?simulateV12(foal):foal.modelVersion===V11_VERSION?simulateV11(foal):foal.modelVersion===V10_VERSION?simulateV10(foal):foal.modelVersion===V9_VERSION?simulateV9(foal):foal.modelVersion===V8_VERSION?simulateV8(foal):foal.modelVersion===V7_VERSION?simulateV7(foal):foal.modelVersion===V6_VERSION?simulateV6(foal):foal.modelVersion===V5_VERSION?simulateV5(foal):simulateV4(foal);}
export function juvenileReport(foal){const c=simulate({...foal,routeChoice:'auto'}),races=c.races.filter(x=>x.age===2);return {races,retired:c.summary.retirementAge===2,recommended:[VERSION,V13_VERSION,V12_VERSION,V11_VERSION,V10_VERSION,V9_VERSION,V8_VERSION,V7_VERSION].includes(foal.modelVersion)&&initialAffiliation(foal)==='local'?([VERSION,V13_VERSION,V12_VERSION,V11_VERSION,V10_VERSION,V9_VERSION,V8_VERSION].includes(foal.modelVersion)&&foal.growth!=='晩成'&&foal.preferredDistance>=1600&&foal.preferredDistance<=2200?'regional-classic':localRoute(foal)):recommendRoute(foal,races),affiliation:[VERSION,V13_VERSION,V12_VERSION,V11_VERSION,V10_VERSION,V9_VERSION,V8_VERSION,V7_VERSION].includes(foal.modelVersion)?initialAffiliation(foal):'central',region:[VERSION,V13_VERSION,V12_VERSION,V11_VERSION,V10_VERSION,V9_VERSION,V8_VERSION].includes(foal.modelVersion)?homeRegion(foal):null,distance:foal.preferredDistance,growth:foal.growth};}
// Local breeding stable. Save only recipes, reconstruct careers and inherited attributes.
export const STABLE_LIMIT=200;
export const SAVE_KEY='dream-bloodline-dev-stable-v1';
export function emptyStable(){return {schemaVersion:1,engineVersion:VERSION,entries:[]};}
function cloneDB(db){return {map:new Map(db.map),p:new Map(db.p),sires:[...db.sires],dams:[...db.dams]};}
function appendRecipe(db,entry,index,defaultVersion){
 if(!entry||entry.id!=='bred-'+(index+1)||db.map.has(entry.id)||typeof entry.name!=='string'||!entry.name.trim()||entry.name.length>40||typeof entry.seed!=='string'||!entry.seed||entry.seed.length>128||typeof entry.sireId!=='string'||typeof entry.damId!=='string')throw Error('Invalid stable record');
 const f=makeFoal(db,entry.sireId,entry.damId,entry.name,entry.seed,entry.version||defaultVersion,entry.routeChoice||'auto',entry.startChoice||'central',entry.regionChoice||'auto'),career=simulate(f);
 const generation=1+Math.max(db.map.get(f.sireId).generation||0,db.map.get(f.damId).generation||0);
 const horse={id:entry.id,name:f.name,sex:f.sex,birthYear:null,coat:null,parents:{sire:f.sireId,dam:f.damId},provenance:'fictional_offspring',source:{provider:'local_simulation',engineVersion:career.version},generation,simulationRole:f.sex==='M'?'hypothetical_sire':'hypothetical_dam',actualBreedingStatus:'fictional',publicationApproved:false,career:career.summary};
 db.map.set(horse.id,horse);db.p.set(horse.id,{id:horse.id,...f.stats,preferredDistance:f.preferredDistance,growth:f.growth,origin:'fictional_game_balance'});
 (f.sex==='M'?db.sires:db.dams).push(horse);
 return horse;
}
export function restoreStable(base,save){
 if(!save||save.schemaVersion!==1||!validVersion(save.engineVersion)||!Array.isArray(save.entries)||save.entries.length>STABLE_LIMIT)throw Error('Unsupported or damaged stable save');
 const db=cloneDB(base),horses=[],recipes=new Set();
 for(const [i,e] of save.entries.entries()){
  if(!e||typeof e!=='object')throw Error('Invalid stable entry');
  const key=JSON.stringify([e.sireId,e.damId,e.seed]);
  if(recipes.has(key))throw Error('Duplicate career');
  recipes.add(key);horses.push(appendRecipe(db,e,i,save.engineVersion));
 }
 return {db,horses};
}
export function registerRetired(base,save,career){
 if(save.entries.length>=STABLE_LIMIT)throw Error('繁殖登録は最大200頭です');
 if(!validVersion(career?.version)||career.fictional!==true||!career.foal||!career.summary?.retirementReason)throw Error('Completed fictional career required');
 const f=career.foal;
 if(save.entries.some(e=>e.sireId===f.sireId&&e.damId===f.damId&&e.seed===f.seed))throw Error('この産駒は登録済みです');
 const next={schemaVersion:1,engineVersion:VERSION,entries:[...save.entries.map(e=>({...e,version:e.version||save.engineVersion})),{version:career.version,...(f.routeChoice?{routeChoice:f.routeChoice}:{}),...(f.startChoice?{startChoice:f.startChoice}:{}),...(f.regionChoice?{regionChoice:f.regionChoice}:{}),id:'bred-'+(save.entries.length+1),name:f.name,sireId:f.sireId,damId:f.damId,seed:f.seed}]};
 const restored=restoreStable(base,next),horse=restored.horses.at(-1);
 const replay=simulate(makeFoal(restored.db,f.sireId,f.damId,f.name,f.seed,career.version,f.routeChoice||'auto',f.startChoice||'central',f.regionChoice||'auto'));
 if(JSON.stringify(replay)!==JSON.stringify(career))throw Error('Career replay mismatch');
 return {save:next,...restored,horse};
}

// Collection schema is independent of the stable/engine version; no career RNG changes.
export const COLLECTION_KEY='dream-bloodline-dev-collection-v1';
export const COLLECTION_LIMIT=5000;
export const HALL_LIMIT=30;
export const ACHIEVEMENTS=[
 ['first-career','夢の第一歩','初めて産駒の競走生活を完了'],
 ['first-win','はじめての栄光','産駒が初勝利'],
 ['graded','重賞への扉','G1・G2・G3のいずれかに勝利'],
 ['g1','頂点への到達','G1初勝利'],
 ['five-g1','伝説の名馬','一頭でG1を5勝'],
 ['ten-wins','勝利の軌跡','一頭で10勝'],
 ['unbeaten','無敗の輝き','5戦以上して全勝'],
 ['late-bloom','遅咲きの花','晩成タイプでG1勝利'],
 ['long-career','走り続けた証','一頭で25戦以上'],
 ['ten-careers','夢をつなぐ者','10頭の競走生活を完了'],
 ['hundred-careers','百の夢','100頭の競走生活を完了'],
 ['breeder','血統の始まり','初めて繁殖登録'],
 ['second-generation','父母の夢の続きを','第2世代の産駒でG1勝利'],
 ['five-generations','受け継がれる夢','第5世代の産駒を繁殖登録'],
 ['dirt-g1','砂の王者','ダートG1に勝利'],
 ['turf-g1','緑の王者','芝G1に勝利'],
 ['winless','もうひとつの物語','未勝利で引退',true],
 ['comeback','不屈の魂','故障を経験し20戦以上で引退',true],
 ['local-rescue','もう一度、夢を','中央登録抹消後に地方で初勝利'],
 ['local-hero','地方の英雄','地方生え抜きのまま交流G1・JpnI勝利'],
 ['local-upset','無名からの伝説','中央登録抹消後にG1・JpnI勝利',true],
 ['world-win','世界の頂点','海外G1勝利'],
 ['world-turf','世界を駆ける緑','海外芝G1勝利'],
 ['world-dirt','世界の砂王','海外ダートG1勝利'],
 ['triple-spring','春の覇者','同年の古馬春三冠を制覇'],
 ['triple-autumn','秋の覇者','同年の古馬秋三冠を制覇'],
 ['dominant','圧倒的な強さ','重賞で5馬身以上の勝利'],
];
export function emptyCollection(){return {schemaVersion:1,engineVersion:VERSION,records:[]};}
const canonicalAncestry=a=>a.map(e=>[e.id,e.name,e.sireId,e.damId,e.seed,e.version||LEGACY_VERSION,e.routeChoice||'auto',e.startChoice||'central',e.regionChoice||'auto']);
const careerKey=f=>JSON.stringify([f.sireId,f.damId,f.seed]);
const hallCompare=(a,b)=>(b.g1+(b.jpn1||0))-(a.g1+(a.jpn1||0))||b.graded-a.graded||b.wins-a.wins||a.starts-b.starts||a.order-b.order;
export const ADULT_CROWNS={spring:['春季開幕王座','春季長距離杯','初夏グランプリ'],autumn:['秋季中距離王座','秋季国際杯','冬季グランプリ']};
export function careerMilestones(c){
 const drop=c.summary.transfers?.find(t=>t.reason.includes('登録抹消')),after=x=>drop&&x.age*12+x.month>=drop.age*12+drop.month;
 const won=c.races.filter(x=>x.finish===1),top=x=>['G1','JpnI'].includes(x.grade);
 const crown=kind=>[4,5,6,7].some(age=>ADULT_CROWNS[kind].every(name=>won.some(x=>x.age===age&&x.grade==='G1'&&x.name===name)));
 return {localRescue:won.some(x=>after(x)&&x.affiliation==='local'),localHero:c.summary.originAffiliation==='local'&&won.some(x=>x.affiliation==='local'&&x.venue==='exchange'&&top(x)),localUpset:won.some(x=>after(x)&&top(x)),worldWin:won.some(x=>x.venue==='overseas'&&x.grade==='G1'),worldTurf:won.some(x=>x.venue==='overseas'&&x.grade==='G1'&&x.surface==='turf'),worldDirt:won.some(x=>x.venue==='overseas'&&x.grade==='G1'&&x.surface==='dirt'),spring:crown('spring'),autumn:crown('autumn'),dominant:won.some(x=>['G1','G2','G3','JpnI','JpnII','JpnIII','地方重賞'].includes(x.grade)&&x.margin>=5)};
}
function collectionRow(c,db,order){
 const f=c.foal,g=c.summary.gradedWins;
 return {key:careerKey(f),name:f.name,sire:db.map.get(f.sireId).name,dam:db.map.get(f.damId).name,sex:f.sex,starts:c.summary.starts,wins:c.summary.wins,g1:g.G1,jpn1:c.summary.jpnWins?.JpnI||0,graded:g.G1+g.G2+g.G3+Object.values(c.summary.jpnWins||{}).reduce((a,b)=>a+b,0),growth:f.growth,generation:1+Math.max(db.map.get(f.sireId).generation||0,db.map.get(f.damId).generation||0),turfG1:c.races.some(x=>x.finish===1&&x.grade==='G1'&&x.surface==='turf'),dirtG1:c.races.some(x=>x.finish===1&&x.grade==='G1'&&x.surface==='dirt'),comeback:c.summary.injuryEvents>0&&c.summary.starts>=20,...careerMilestones(c),order};
}
export function collectionView(base,stable,collection){
 if(!collection||collection.schemaVersion!==1||!validVersion(collection.engineVersion)||!Array.isArray(collection.records)||collection.records.length>COLLECTION_LIMIT)throw Error('Unsupported collection save');
 // Each recipe retains its own ancestry snapshot so stable backup replacement cannot corrupt history.
 const seen=new Set(),rows=[],cache=new Map();
 for(const [i,e] of collection.records.entries()){
  if(!e||typeof e.name!=='string'||!e.name.trim()||e.name.length>40||typeof e.seed!=='string'||!e.seed||e.seed.length>128||typeof e.sireId!=='string'||typeof e.damId!=='string'||!Array.isArray(e.ancestry)||e.ancestry.length>STABLE_LIMIT)throw Error('Invalid collection recipe');
  const ancestryKey=JSON.stringify(e.ancestry);
  let db=cache.get(ancestryKey);
  if(!db){db=e.ancestry.length?restoreStable(base,{...emptyStable(),engineVersion:LEGACY_VERSION,entries:e.ancestry}).db:base;if(cache.size>=8)cache.delete(cache.keys().next().value);cache.set(ancestryKey,db);}
  const c=simulate(makeFoal(db,e.sireId,e.damId,e.name,e.seed,e.version||collection.engineVersion,e.routeChoice||'auto',e.startChoice||'central',e.regionChoice||'auto'));
  // Different local stable lineages can use the same bred-N IDs.
  const row=collectionRow(c,db,i);row.key=JSON.stringify([e.sireId,e.damId,e.seed,canonicalAncestry(e.ancestry)]);
  if(seen.has(row.key))throw Error('Duplicate collection career');seen.add(row.key);rows.push(row);
 }
 const owned=restoreStable(base,stable).horses;
 const any=fn=>rows.some(fn),unlocked=new Set();
 const checks={'first-career':rows.length>0,'first-win':any(x=>x.wins>0),graded:any(x=>x.graded>0),g1:any(x=>x.g1>0),'five-g1':any(x=>x.g1>=5),'ten-wins':any(x=>x.wins>=10),unbeaten:any(x=>x.starts>=5&&x.wins===x.starts),'late-bloom':any(x=>x.growth==='晩成'&&x.g1>0),'long-career':any(x=>x.starts>=25),'ten-careers':rows.length>=10,'hundred-careers':rows.length>=100,breeder:owned.length>0,'second-generation':any(x=>x.generation>=2&&x.g1>0),'five-generations':owned.some(x=>x.generation>=5),'dirt-g1':any(x=>x.dirtG1),'turf-g1':any(x=>x.turfG1),winless:any(x=>x.wins===0),comeback:any(x=>x.comeback),'local-rescue':any(x=>x.localRescue),'local-hero':any(x=>x.localHero),'local-upset':any(x=>x.localUpset),'world-win':any(x=>x.worldWin),'world-turf':any(x=>x.worldTurf),'world-dirt':any(x=>x.worldDirt),'triple-spring':any(x=>x.spring),'triple-autumn':any(x=>x.autumn),dominant:any(x=>x.dominant)};
 for(const [id] of ACHIEVEMENTS)if(checks[id])unlocked.add(id);
 return {unlocked:[...unlocked],total:ACHIEVEMENTS.length,careers:rows.length,hall:rows.filter(x=>x.g1>0||x.jpn1>0||x.graded>=3||x.wins>=10).sort(hallCompare).slice(0,HALL_LIMIT)};
}
export function recordCareer(base,stable,collection,career){
 if(!validVersion(career?.version)||!career.foal||!career.fictional)throw Error('Invalid career');
 const f=career.foal,db=restoreStable(base,stable).db;
 const replay=simulate(makeFoal(db,f.sireId,f.damId,f.name,f.seed,career.version,f.routeChoice||'auto',f.startChoice||'central',f.regionChoice||'auto'));
 if(JSON.stringify(replay)!==JSON.stringify(career))throw Error('Career replay mismatch');
 const required=Math.max(...[f.sireId,f.damId].map(id=>/^bred-\d+$/.test(id)?Number(id.slice(5)):0));
 const ancestry=stable.entries.slice(0,required).map(e=>({...e,version:e.version||stable.engineVersion}));
 const key=JSON.stringify([f.sireId,f.damId,f.seed,canonicalAncestry(ancestry)]);
 if(collection.records.some(e=>JSON.stringify([e.sireId,e.damId,e.seed,canonicalAncestry(e.ancestry)])===key))return {collection,view:collectionView(base,stable,collection),added:false};
 if(collection.records.length>=COLLECTION_LIMIT)throw Error('競走記録は最大5000頭です');
 const next={...collection,records:[...collection.records,{version:career.version,...(f.routeChoice?{routeChoice:f.routeChoice}:{}),...(f.startChoice?{startChoice:f.startChoice}:{}),...(f.regionChoice?{regionChoice:f.regionChoice}:{}),name:f.name,sireId:f.sireId,damId:f.damId,seed:f.seed,ancestry}]};
 return {collection:next,view:collectionView(base,stable,next),added:true};
}
