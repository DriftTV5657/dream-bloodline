// Presentation-only identity. No use of simulation RNG or ability values.
export const COATS=Object.freeze([
 {key:"chestnut",name:"栗毛",coat:"#cf8747",mane:"#884822",muzzle:"#efb37f",asset:0},
 {key:"dark-bay",name:"黒鹿毛",coat:"#69504a",mane:"#302725",muzzle:"#a5897e",asset:1},
 {key:"gray",name:"芦毛",coat:"#aeacaf",mane:"#61595e",muzzle:"#d7d1d3",asset:2},
 {key:"bay",name:"鹿毛",coat:"#a56c4b",mane:"#382925",muzzle:"#d39674",asset:3},
 {key:"bright-bay",name:"明るい鹿毛",coat:"#e6a46b",mane:"#504032",muzzle:"#ffd0a0",asset:4},
 {key:"white",name:"白毛",coat:"#f7f4ec",mane:"#e5e0d5",muzzle:"#f4c8c4"},
 {key:"black",name:"青鹿毛",coat:"#35343c",mane:"#242129",muzzle:"#66616a"},
 {key:"flaxen",name:"尾花栗毛風",coat:"#b96b3d",mane:"#e2b86f",muzzle:"#e6a773"}
].map(Object.freeze));
export const MARKS=Object.freeze(["無印","星","細い流星","太い流星"]);
export const GEARS=Object.freeze(["通常の頭絡","白い鼻革","メンコ","ブリンカー"]);
const cloths=["#b93f43","#28599d","#39834e","#a36b29","#7a4e99"];
function hash(s){let h=2166136261;for(const c of String(s??""))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);return (h^(h>>>16))>>>0;}
export function horseAppearance(id){
 const coatIndex=hash("coat-v2:"+id)%COATS.length,coat=COATS[coatIndex],mark=hash("mark-v2:"+id)%MARKS.length,gear=hash("gear-v2:"+id)%GEARS.length,cloth=hash("cloth-v2:"+id)%cloths.length;
 // Preserve the five original sticker drawings as a subset; other designs use modular vector art.
 const original=coat.asset!==undefined&&hash("art-v2:"+id)%3===0;
 return {coatIndex,coat:coat.key,mark,gear,cloth,original:original?coat.asset:null};
}
export function appearanceLabel(p,available){const c=COATS[p?.coatIndex]??COATS[0];return p?.original!=null&&(!available||available.has(p.original))?c.name+"・元イラスト":c.name+"・"+(MARKS[p?.mark]??MARKS[0])+"・"+(GEARS[p?.gear]??GEARS[0]);}
export function customHorse(p={},number=null){
 const c=COATS[p.coatIndex]??COATS[0],mark=MARKS[p.mark]?p.mark:0,gear=GEARS[p.gear]?p.gear:0,cloth=cloths[p.cloth]??cloths[0];
 const num=Number.isInteger(number)&&number>=1&&number<=20?String(number):"";
 const marks=["",'<path d="M109 35l7 -5 7 7 -8 7Z" fill="#fff9ed" stroke="none"/>','<path d="M116 30Q122 39 119 47L115 62 111 58 115 44Z" fill="#fff9ed" stroke="none"/>','<path d="M104 30Q116 25 128 31L124 45 116 51 118 62 108 68 103 52Z" fill="#fff9ed" stroke="none"/>'];
 const gearArt=gear===1?'<path d="M118 68Q140 60 157 74" fill="none" stroke="#fff7ee" stroke-width="10"/>':gear===2?'<path d="M87 36Q116 18 143 41L148 67 135 70 131 58Q122 44 116 59L112 68 95 64Z" fill="#3b3945"/><ellipse cx="126" cy="54" rx="10" ry="12" fill="'+c.coat+'"/>':gear===3?'<path d="M112 43Q105 49 111 61L119 60 118 44Z" fill="#473d36"/>':"";
 return '<g stroke-linejoin="round" stroke-linecap="round"><g stroke="#fffdf6" stroke-width="12" paint-order="stroke"><path d="M43 61Q19 37 8 53Q12 79 42 82L31 100Q20 112 39 114L56 105 79 111Q96 124 110 107L106 91Q130 90 146 96Q168 94 166 74Q165 60 154 54L147 34Q147 12 132 10L117 26Q105 5 88 6Q78 13 85 33L70 43Q45 43 43 61Z" fill="#fffdf6"/></g><g stroke="#30231f" stroke-width="3.8"><path d="M44 64Q24 42 8 54Q13 75 39 82Q22 85 17 75Q22 93 47 91" fill="'+c.mane+'"/><path d="M52 89Q39 107 28 109L24 104 39 86M88 91Q109 109 119 103L116 96 99 83" fill="'+c.coat+'"/><ellipse cx="68" cy="81" rx="43" ry="29" fill="'+c.coat+'"/><path d="M48 93Q39 113 26 113L19 106 35 91M88 97Q104 115 116 107L119 100 104 91" fill="'+c.coat+'"/><path d="M26 113l-7 -7 7 -7 11 8ZM116 107l3 -7 -9 -5 -7 9Z" fill="#fff9ed"/><path d="M43 55L76 52 88 84 51 91Z" fill="'+cloth+'"/><path d="M48 60L72 57 82 81 55 85Z" fill="none" stroke="#f7e2ac" stroke-width="1.8"/><text x="64" y="77" text-anchor="middle" font-family="system-ui,sans-serif" font-size="20" font-weight="900" fill="#fff" stroke="none">'+num+'</text><path d="M75 52Q63 38 75 25Q75 10 89 15L100 7Q115 18 111 32Q131 13 144 29Q151 44 134 55" fill="'+c.mane+'"/><path d="M88 35Q75 10 85 5Q99 8 105 28M118 31Q128 7 137 10Q143 25 132 42" fill="'+c.coat+'"/><path d="M88 15l11 14M133 19l-7 13" stroke="'+c.muzzle+'" stroke-width="3"/><ellipse cx="117" cy="61" rx="39" ry="37" fill="'+c.coat+'"/>'+marks[mark]+'<path d="M83 30Q98 20 112 28Q105 37 91 38" fill="'+c.mane+'"/><ellipse cx="138" cy="79" rx="24" ry="18" fill="'+c.muzzle+'"/>'+gearArt+'<path d="M88 41Q114 28 139 43M98 40L113 86M115 64Q145 54 158 72" fill="none" stroke="#594237" stroke-width="5.5"/><circle cx="114" cy="86" r="6" fill="#e7cc9d"/><ellipse cx="126" cy="54" rx="5" ry="8" fill="#241c19" stroke="none"/><circle cx="127" cy="51" r="1.8" fill="#fff" stroke="none"/><ellipse cx="145" cy="78" rx="2.5" ry="4" fill="#39251d" stroke="none"/><path d="M117 67l5 -1" stroke="#df937c" stroke-width="3"/></g></g>';
}
export function customSticker(profile,x,y,w,h,number=null){
 const scale=Math.min(w/174,h/128);
 return '<g transform="translate('+(x+(w-174*scale)/2)+' '+(y+(h-128*scale)/2)+') scale('+scale+')">'+customHorse(profile,number)+'</g>';
}
