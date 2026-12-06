import {breed,TRAITS,mixSeed} from "../engine/genetics.mjs";
import {simulateCareer} from "../engine/career.mjs?v=venue01";
import {castCareer} from "./jockey-casting.mjs?v=local02";
export const SPEEDS=Object.freeze([1,2,4,8]);
export const ROUTE_LABELS=Object.freeze({auto:"おまかせ",classic:"クラシック三冠（牡・牝）",mile:"マイル",sprint:"短距離",older:"古馬中長距離",olderSpring:"古馬春",olderAutumn:"古馬秋",filly:"牝馬路線（牝馬三冠・古馬牝馬）",dirtClassic:"ダート三冠",dirt:"ダート",local:"地方移籍",overseas:"海外挑戦"});
const make=(id,name,sex,values,growthType,optimalDistance)=>({id,name,sex,traits:Object.fromEntries(TRAITS.map((t,i)=>[t,values[i]])),growthType,optimalDistance});
export const FIXTURES=Object.freeze([
 make("demo-s1","試験牡馬・蒼", "M",[78,83,76,78,75,90,35],"earlyNormal",2400),
 make("demo-s2","試験牡馬・疾","M",[88,48,81,72,70,85,45],"early",1200),
 make("demo-s3","試験牡馬・砂","M",[78,73,88,82,65,35,93],"lateNormal",1900),
 make("demo-s4","試験牡馬・野","M",[40,48,48,66,50,63,55],"late",2000),
 make("demo-d1","試験牝馬・光","F",[85,79,80,76,78,89,42],"earlyNormal",2000),
 make("demo-d2","試験牝馬・風","F",[82,42,76,75,77,88,36],"early",1400),
 make("demo-d3","試験牝馬・月","F",[75,78,84,84,72,36,92],"lateNormal",2000),
 make("demo-d4","試験牝馬・花","F",[43,47,50,64,60,56,66],"late",1800)
]);
export const isMajor=r=>["G1","G2","G3","Jpn1","Jpn2","Jpn3","LOCAL"].includes(r.grade);
const nameMap={"dubai-turf":"ドバイターフ","dubai-dirt":"ドバイワールドカップ","europe-mile":"クイーンアンステークス","europe-classic":"凱旋門賞","america-dirt":"ブリーダーズカップクラシック","america-turf":"ブリーダーズカップターフ","hongkong-mile":"香港マイル","hongkong-cup":"香港カップ","classic-1":"皐月賞","classic-2":"日本ダービー","classic-3":"菊花賞","filly-1":"桜花賞","filly-2":"オークス","filly-3":"秋華賞","spring-1":"大阪杯","spring-2":"天皇賞（春）","spring-3":"宝塚記念","autumn-1":"天皇賞（秋）","autumn-2":"ジャパンカップ","autumn-3":"有馬記念","nhk-mile":"NHKマイルC","yasuda":"安田記念","sprinters":"スプリンターズS","mile-championship":"マイルCS","queen-elizabeth":"エリザベス女王杯","takamatsunomiya":"高松宮記念","victoria-mile":"ヴィクトリアマイル","uae-derby":"UAEダービー","kentucky-derby":"ケンタッキーダービー",arc:"凱旋門賞",yayoi:"弥生賞","spring-stakes":"スプリングS",aoba:"青葉賞",kobe:"神戸新聞杯","st-lite":"セントライト記念",tulip:"チューリップ賞","fillies-review":"フィリーズレビュー",flora:"フローラS",rose:"ローズS",shion:"紫苑S",nzt:"NZT","churchill-downs":"チャーチルダウンズC",cattleya:"カトレアS","zen-nippon":"全日本2歳優駿",hyacinth:"ヒヤシンスS",fukuryu:"伏竜S"};
export function raceLabel(r){return r.raceName??r.name??nameMap[r.eventId]??({DEBUT:"新馬戦",MAIDEN:"未勝利戦",WIN:"条件戦",OP:"オープン",L:"リステッド",A:"A級",B:"B級",C:"C級"}[r.grade]??(["G1","G2","G3","Jpn1","Jpn2","Jpn3","LOCAL"].includes(r.grade)?"旧版の仮想重賞":(r.eventId??r.grade)));}
export function createRun(sire,dam,{seed,name,lookup=()=>null,id="preview-"+seed.toString(16)}){
 if(typeof name!=="string"||!name.trim()||name.trim().length>24)throw Error("産駒名は1～24文字");
 const foal={...breed(sire,dam,{seed,lookup}),id,name:name.trim()};
 return {foal,sire,dam,seed,career:castCareer(simulateCareer(foal),seed),route:"auto"};
}
export function chooseRunRoute(run,route){
 if(!Object.hasOwn(ROUTE_LABELS,route)||route==="filly"&&run.foal.sex!=="F")throw Error("選択できない路線");
 const career=castCareer(simulateCareer(run.foal,{route}),run.seed);
 const prefix=c=>c.history.filter(r=>r.age===2);
 if(JSON.stringify(prefix(run.career))!==JSON.stringify(prefix(career)))throw Error("2歳戦績が一致しません");
 return {...run,route,career};
}
export function timeline(run){
 const events=run.career.events.filter(e=>["local-transfer","injury","spell-start","spell-end","entry-excluded","priority-earned","retirement"].includes(e.type)).map(e=>({...e,kind:"event"}));
 const races=run.career.history.map(r=>({...r,kind:"race"}));
 const route=run.career.events.some(e=>e.type==="route")?[{week:51,kind:"route"}]:[];
 return [...races,...events,...route].sort((a,b)=>a.week-b.week||(a.kind==="race"?0:a.kind==="route"?2:1)-(b.kind==="race"?0:b.kind==="route"?2:1));
}
export function resultText(run){const c=run.career;return run.foal.name+"｜"+c.starts+"戦"+c.wins+"勝｜G1・Jpn1 "+c.g1Wins+"勝｜"+c.retirementAge+"歳引退";}
export function nextSeed(seed){return mixSeed((seed+1)>>>0);}
