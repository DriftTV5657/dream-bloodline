import {horseAppearance} from "./horse-appearance.mjs";
import {stickerImage,numberBadge} from "./stickers.mjs";
import {raceLayers,celebrationDecoration} from "./cinema.mjs";
import {eventDecoration} from "./event-themes.mjs";
// Only the approved raster illustrations may depict horses. All other vector art is decoration.
const gate='<g fill="none" stroke="currentColor" stroke-width="3"><path d="M8 38H152V106H8Z"/>'+[0,1,2,3,4,5].map(i=>'<path d="M'+(8+i*28.8)+' 38V106"/>').join("")+'<path d="M8 58H152M8 80H152"/></g>';
const globe='<g fill="none" stroke="currentColor" stroke-width="3"><circle cx="80" cy="66" r="52"/><ellipse cx="80" cy="66" rx="24" ry="52"/><path d="M28 66H132M39 35H121M39 97H121"/></g>';
const crown='<path d="M28 39 55 65 80 30 105 65 132 39 119 95 41 95Z" fill="currentColor"/><path d="M42 103H118" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>';
const trophy='<path d="M51 24H109V51Q109 77 80 82Q51 77 51 51Z M51 34H30Q30 60 54 64 M109 34H130Q130 60 106 64 M80 82V107M53 108H107" fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>';
const wreath='<path d="M80 110Q12 95 20 24M80 110Q148 95 140 24" stroke="currentColor" stroke-width="4" fill="none"/>'+[0,1,2,3,4].map(i=>'<ellipse cx="'+(22+i*6)+'" cy="'+(30+i*14)+'" rx="6" ry="13" transform="rotate(-35 '+(22+i*6)+' '+(30+i*14)+')" fill="currentColor"/><ellipse cx="'+(138-i*6)+'" cy="'+(30+i*14)+'" rx="6" ry="13" transform="rotate(35 '+(138-i*6)+' '+(30+i*14)+')" fill="currentColor"/>').join("");
const wideDefs='<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#0c2033"/><stop offset=".7" stop-color="#537b80"/><stop offset="1" stop-color="#c2b495"/></linearGradient><linearGradient id="turf" x2="0" y2="1"><stop stop-color="#49654b"/><stop offset="1" stop-color="#152e23"/></linearGradient><linearGradient id="sand" x2="0" y2="1"><stop stop-color="#a98a62"/><stop offset="1" stop-color="#493323"/></linearGradient><linearGradient id="coat" x2=".5" y2="1"><stop stop-color="#c59869"/><stop offset=".55" stop-color="#7c5439"/><stop offset="1" stop-color="#493123"/></linearGradient><linearGradient id="metal" x2="0" y2="1"><stop stop-color="#fff2c4"/><stop offset=".4" stop-color="#e2b957"/><stop offset="1" stop-color="#896022"/></linearGradient></defs>';
function track(surface){return '<rect width="640" height="216" fill="url(#sky)"/><circle cx="530" cy="42" r="24" fill="#f0d69a" opacity=".8"/><path d="M0 112 80 88 152 108 250 72 349 112 430 84 640 108V149H0Z" fill="#344b50"/><path d="M0 112H260L280 136H0Z" fill="#c8c9bc"/><path d="M0 121H260M0 128H265" stroke="#34434a" stroke-width="4" stroke-dasharray="6 5"/><path d="M0 144H640V216H0Z" fill="url(#'+(surface==="dirt"?"sand":"turf")+')"/><g class="track-rails" stroke="#eee7d0" fill="none"><path d="M-48 137H720M-48 151H720" stroke-width="3"/>'+Array.from({length:18},(_,i)=>'<path d="M'+(i*48-48)+' 132V160" stroke-width="3"/>').join("")+'</g><g class="track-lines" stroke="#e2d7b0" stroke-opacity=".4" stroke-width="2">'+Array.from({length:12},(_,i)=>'<path d="M'+i*64+' 190l38 -8"/>').join("")+'</g>';}

const star='<path d="M80 14 94 49 132 51 103 75 113 113 80 92 47 113 57 75 28 51 66 49Z" fill="currentColor"/>';
const crownSet='<g transform="translate(-10 20) scale(.55)"><g class="crown-one">'+crown+'</g></g><g transform="translate(34 -4) scale(.58)"><g class="crown-two">'+crown+'</g></g><g transform="translate(82 20) scale(.55)"><g class="crown-three">'+crown+'</g></g>';
const logo='<g class="giant-logo" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="900"><path d="M10 32 80 9 150 32 139 102 80 122 21 102Z" fill="#271f14" stroke="#f2d48d" stroke-width="3"/><text x="80" y="61" font-size="25" fill="#745020" stroke="#745020" stroke-width="4">DREAM</text><text x="80" y="58" font-size="25" fill="#fff0b9">DREAM</text><text x="80" y="87" font-size="17" fill="#fff0b9">BLOODLINE</text></g>';
const decorations={"victory-logo":logo,confirmed:wreath+trophy,"crown-finale":crownSet,first:wreath+trophy,trophy:wreath+trophy,legend:star,awakening:'<path d="M36 25 124 107M124 25 36 107" stroke="currentColor" stroke-width="5"/>'+star,"three-crowns":crownSet,crowns:crownSet,"world-victory":globe,world:globe};
function index(p){return Number.isInteger(p?.original)&&p.original>=0&&p.original<5?p.original:0;}
function wrap(w,h,body){return '<svg viewBox="0 0 '+w+' '+h+'" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';}
function draw(p,x,y,w,h,available){
 const unknown=p?.original===null;const img=unknown?"":stickerImage(index(p),x,y,w,h,available);
 // Explicit missing-material placeholder: never silently replace the approved horse.
 return img||'<g class="missing-horse"><rect x="'+(x+2)+'" y="'+(y+2)+'" width="'+(w-4)+'" height="'+(h-4)+'" rx="9" fill="#26372e" stroke="#bcad8e" stroke-dasharray="4 3"/><text x="'+(x+w/2)+'" y="'+(y+h/2)+'" fill="#f2ead9" font-size="12" text-anchor="middle">'+(unknown?"毛色未確認・素材なし":"素材未導入")+'</text></g>';
}
export function horsePortrait(profile,available){return wrap(174,128,draw(profile,0,0,174,128,available));}
export function sceneMarkup(art,{surface="turf",appearance=0,available,number,sireAppearance=0,damAppearance=1,profile,sireProfile,damProfile,race=null}={}){
 const p=profile??{original:appearance},other={original:(index(p)+1)%5},third={original:(index(p)+2)%5};
 const d=(p,x,y,w,h)=>draw(p,x,y,w,h,available);
 if(["gate","gallop","stretch","portrait","finish"].includes(art)){
 const body=art==="gate"?'<g transform="translate(90 47) scale(3 .95)">'+gate+'</g>'+d(other,70,65,150,130)+d(p,245,58,150,140)+d(third,420,65,150,130):art==="finish"?'<path d="M485 15V205" stroke="#eae7dc" stroke-width="7"/>'+d(p,230,30,220,175):art==="portrait"?d(p,192,5,256,200):'<g class="runner-far">'+d(other,16,70,165,132)+'</g><g class="runner-main">'+d(p,210,30,220,174)+'</g><g class="runner-far">'+d(third,446,70,165,132)+'</g>';
 const layer=raceLayers(surface,art);
 return wrap(640,216,wideDefs+track(surface)+eventDecoration(race,640,216)+layer.behind+body+layer.front+numberBadge(number,280,4)+'<path d="M0 211H640" stroke="#d4b472" stroke-width="5"/>');
 }
 if(art==="photo")return wrap(320,160,'<path d="M160 4V156" stroke="#f3f1e5" stroke-width="2" stroke-dasharray="4 3"/>'+d(p,2,20,154,135)+d(other,164,20,154,135)+numberBadge(number,40,0));
 if(art==="pedigree")return wrap(320,132,d(sireProfile??{original:sireAppearance},0,0,155,132)+d(damProfile??{original:damAppearance},165,0,155,132));
 if(["pasture","stable","training"].includes(art)){
 const bg=art==="pasture"?'<rect width="320" height="160" rx="8" fill="#88a9b6"/><circle cx="260" cy="31" r="17" fill="#f4dd96"/><path d="M0 95Q65 40 135 96T320 80V160H0Z" fill="#71935a"/><path d="M0 123Q105 92 320 123V160H0Z" fill="#486b43"/><path d="M0 110H320M0 119H320M30 101V132M90 101V132M230 101V132M290 101V132" stroke="#e5e4d1" stroke-width="3"/>':art==="stable"?'<rect width="320" height="160" rx="8" fill="#9e7950"/><path d="M0 35L160 0 320 35V52L160 20 0 52Z" fill="#594230"/><path d="M0 150H320V160H0Z" fill="#b9a180"/><rect x="12" y="48" width="74" height="102" fill="#42382b"/><rect x="234" y="48" width="74" height="102" fill="#42382b"/><path d="M12 80H86M234 80H308M25 50V80M48 50V80M71 50V80M247 50V80M270 50V80M293 50V80" stroke="#e3c697" stroke-width="3"/>':'<rect width="320" height="160" rx="8" fill="#6d9298"/><path d="M0 80Q80 52 160 80T320 70V160H0Z" fill="#567b55"/><path d="M0 121L320 108V160H0Z" fill="#a28a68"/><path d="M0 104L320 91M0 116L320 103" stroke="#f0ead4" stroke-width="3"/><path d="M18 143H58M245 130H288" stroke="#e5d5b1" stroke-width="3" stroke-dasharray="9 5"/>';
 return wrap(320,160,bg+d(p,72,12,176,145));
 }
 if(art==="birth")return wrap(320,160,'<g class="birth-halo" fill="none" stroke="#e9d99a"><ellipse cx="160" cy="80" rx="75" ry="67" opacity=".35"/><ellipse cx="160" cy="80" rx="90" ry="73" opacity=".18"/></g><g class="birth-stars" fill="#ffe9ad">\x3ccircle cx="45" cy="35" r="3"/><circle cx="270" cy="58" r="4"/><circle cx="62" cy="125" r="2"/><circle cx="249" cy="119" r="3"/></g>'+d(p,65,0,190,160));
 if(art==="crest")return wrap(174,128,eventDecoration(race,174,128)+d(p,12,5,150,118));
 if(Object.hasOwn(decorations,art))return wrap(320,160,eventDecoration(race,320,160)+celebrationDecoration(art)+'<g transform="translate(0 16) scale(.95)">'+decorations[art]+'</g>'+d(p,146,0,170,160));
 return "";
}
