// Original event-themed decorative art. Game event IDs, not real event logos.
const entries={
 "classic-1":["spring","sunrise","若き才能、最初の頂点"],
 "classic-2":["gold","laurel","世代の頂点へ"],
 "classic-3":["autumn","chrysanthemum","最後の一冠、3000メートル"],
 "filly-1":["sakura","petal","桜舞う、最初の一冠"],
 "filly-2":["rose","rose","樫の女王を目指して"],
 "filly-3":["autumn","maple","秋に咲く、最後の一冠"],
 "spring-1":["spring","city","春の王道、開幕"],
 "spring-2":["jade","sunrise","長距離の頂へ"],
 "spring-3":["jade","jewel","夏のグランプリ"],
 "autumn-1":["autumn","maple","秋の王道、始まる"],
 "autumn-2":["world","orbit","世界の強豪が集う舞台"],
 "autumn-3":["winter","snow","一年の夢、グランプリ"],
 "dirt-1":["sand","sunrise","砂の三冠、第一章"],
 "dirt-2":["gold","sand","砂の世代頂点へ"],
 "dirt-3":["autumn","sand","砂の三冠、最終章"],
 "nhk-mile":["blue","speed","若きマイル王を目指して"],
 "yasuda":["jade","speed","緑の舞台、マイルの頂点"],
 "sprinters":["blue","lightning","一瞬の速さを競う"],
 "mile-championship":["purple","speed","マイルの頂点へ"],
 "queen-elizabeth":["purple","royal","女王の座を目指して"],
 "takamatsunomiya":["spring","lightning","春のスプリント決戦"],
 "victoria-mile":["rose","jewel","春のマイル女王決戦"],
 "kawasaki-kinen":["sand","city","砂の王道路線"],
 "kashiwa":["jade","sand","春のダートマイル"],
 "sakitama":["sand","lightning","砂のスピード決戦"],
 "teio":["gold","royal","砂の帝王を目指して"],
 "nambu":["autumn","maple","秋のダートマイル決戦"],
 "jbc-classic":["gold","sand","砂の祭典、クラシック"],
 "jbc-sprint":["blue","lightning","砂の祭典、スプリント"],
 "jbc-ladies":["rose","jewel","砂の祭典、女王決戦"],
 "tokyo-daishoten":["night","city","年末のダート決戦"],
 "february":["winter","sand","冬のダートマイル"],
 "champions":["gold","sand","ダート王者を目指して"],
 "zen-nippon":["night","star","若き砂の才能"],
 "dubai-turf":["gold","orbit","遥かなる異国の芝"],
 "dubai-dirt":["sand","sunrise","異国の砂の舞台"],
 "europe-mile":["jade","orbit","海を越えたマイル挑戦"],
 "europe-classic":["world","laurel","欧州の大舞台へ"],
 "america-dirt":["sand","star","海を越えた砂の挑戦"],
 "america-turf":["blue","star","海を越えた芝の挑戦"],
 "hongkong-mile":["night","speed","香港のマイル決戦"],
 "hongkong-cup":["night","city","香港の大舞台"],
 "kentucky-derby":["rose","rose","海を越えた三歳馬の夢"],
 "arc":["gold","arch","欧州の頂を目指して"]
};
const palettes={spring:["#28594b","#dbefae"],gold:["#62451f","#ffe0a0"],autumn:["#66362b","#ffc07a"],sakura:["#6b3b53","#ffc5d9"],rose:["#6c314b","#ffbcc8"],jade:["#1e5347","#b5eed1"],world:["#253f6b","#b8deff"],winter:["#293e62","#e4f1ff"],sand:["#61412b","#edc394"],blue:["#25466c","#b8e5ff"],purple:["#453365","#dfc9ff"],night:["#202d4a","#f4d8a0"]};
export const EVENT_THEMES=Object.freeze(Object.fromEntries(Object.entries(entries).map(([id,[palette,motif,line]])=>[id,Object.freeze({id,palette,motif,line})])));
export function themeFor(r){
 if(!r||!["G1","Jpn1"].includes(r.grade)||!Object.hasOwn(EVENT_THEMES,r.eventId))return null;
 return EVENT_THEMES[r.eventId];
}
export function themeClass(r){const t=themeFor(r);return t?"event-theme theme-"+t.palette:"";}
function motifShape(m,c){
 switch(m){
 case "petal":return '<path d="M0 -8Q9 -12 7 -3Q6 4 0 8Q-8 4 -7 -3Q-9 -12 0 -8Z" fill="'+c+'"/>';
 case "maple":return '<path d="M0 -12 4 -5 9 -8 8 -2 13 2 5 5 3 10 0 6 -3 10 -5 5 -13 2 -8 -2 -9 -8 -4 -5Z" fill="'+c+'"/>';
 case "snow":return '<path d="M-9 0H9M-5 -8L5 8M5 -8L-5 8" fill="none" stroke="'+c+'" stroke-width="1.7"/>';
 case "laurel":return '<path d="M-6 8Q0 -10 8 -7Q10 2 -6 8Z" fill="'+c+'"/>';
 case "rose":case "chrysanthemum":return '<g fill="'+c+'">'+Array.from({length:m==="rose"?5:8},(_,i)=>'<ellipse cy="-5" rx="3.2" ry="6" transform="rotate('+i*(m==="rose"?72:45)+')"/>').join("")+'<circle r="3" fill="#fff0ce"/></g>';
 case "speed":case "lightning":return '<path d="M-11 3 1 -8 -2 0 10 -3 -1 9 2 1Z" fill="'+c+'"/>';
 case "jewel":return '<path d="M0 -10 9 -3 0 10 -9 -3Z" fill="'+c+'" stroke="#fff" stroke-opacity=".5"/>';
 case "royal":return '<path d="M-10 -6 -4 1 0 -9 4 1 10 -6 7 8 -7 8Z" fill="'+c+'"/>';
 case "city":return '<path d="M-11 8V-3H-5V-9H1V0H6V-6H11V8Z" fill="'+c+'"/>';
 case "sand":return '<g fill="'+c+'"><circle cx="-7" cy="5" r="2"/><circle cx="0" cy="-4" r="3"/><circle cx="8" cy="3" r="1.8"/></g>';
 case "orbit":return '<ellipse rx="12" ry="5" transform="rotate(-28)" stroke="'+c+'" fill="none" stroke-width="2"/><circle r="3" fill="'+c+'"/>';
 case "arch":return '<path d="M-10 9V-2Q0 -15 10 -2V9M-6 9V-1Q0 -9 6 -1V9" stroke="'+c+'" stroke-width="2" fill="none"/>';
 case "sunrise":return '<path d="M-10 5H10M-7 2A7 7 0 0 1 7 2M0 -12V-8M-10 -7L-7 -4M10 -7L7 -4" stroke="'+c+'" stroke-width="2" fill="none"/>';
 default:return '<path d="M0 -10 3 -3 10 0 3 3 0 10 -3 3 -10 0 -3 -3Z" fill="'+c+'"/>';
 }
}
export function eventDecoration(r,width,height){
 const t=themeFor(r);if(!t)return "";
 const [bg,c]=palettes[t.palette],shape=motifShape(t.motif,c);
 // Positions sit near the outside of the frame. Horse layers are drawn afterwards.
 const pieces=Array.from({length:12},(_,i)=>{
  const x=i%2===0?12+(i*19)%Math.max(15,width*.19):width-12-(i*17)%Math.max(15,width*.19);
  const y=12+(i*31)%Math.max(10,height-24);
  return '<g transform="translate('+Math.round(x)+' '+Math.round(y)+') scale('+(i%3===0?1.15:.8)+')">'+shape+'</g>';
 }).join("");
 return '<g class="event-decoration motif-'+t.motif+'" aria-hidden="true"><rect x="2" y="2" width="'+(width-4)+'" height="'+(height-4)+'" rx="10" fill="'+bg+'" fill-opacity=".22" stroke="'+c+'" stroke-opacity=".55" stroke-width="1.4"/><g class="event-motifs" opacity=".75">'+pieces+'</g></g>';
}
