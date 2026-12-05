// Cinematic decoration only. Approved horse images are never edited, flipped or recolored.
const safeSurface=surface=>surface==="dirt"?"dirt":"turf";
export function raceLayers(surface,art){
 const dirt=safeSurface(surface)==="dirt",fast=art==="stretch";
 const moving=art==="gallop"||fast;
 if(!moving)return {behind:"",front:""};
 // Decorative particles live behind the stickers; never overlay facial features.
 const particles=Array.from({length:18},(_,i)=>{
  const x=24+(i*83)%595,y=174+(i*11)%28;
  return dirt?'<circle cx="'+x+'" cy="'+y+'" r="'+(1+i%3)+'" fill="#d7bc8e" opacity=".6"/>':'<path d="M'+x+' '+y+'l-6 -3 3 6Z" fill="#b6d19b" opacity=".65"/>';
 }).join("");
 const streaks=Array.from({length:12},(_,i)=>{
  const y=15+i*14,x=(i*97)%540;
  return '<path d="M'+x+' '+y+'h'+(fast?88:46)+'" stroke="#fff4d5" stroke-width="'+(i%3===0?2:1)+'" opacity="'+(fast?.27:.14)+'"/>';
 }).join("");
 return {behind:'<g class="cinema-streaks">'+streaks+'</g><g class="cinema-particles '+(dirt?"sand-particles":"grass-particles")+'">'+particles+'</g>',front:'<path d="M0 207H640" stroke="#f1d8a0" stroke-opacity=".35" stroke-width="2"/>'};
}
export function celebrationDecoration(art){
 const allowed=["first","trophy","legend","awakening","three-crowns","crowns","world-victory","world"];
 if(!allowed.includes(art))return "";
 const stars=Array.from({length:10},(_,i)=>{
  const x=10+(i*53)%298,y=9+(i*37)%140,r=2+i%3;
  return '<path class="celebration-star" d="M'+x+' '+(y-r)+'l1 '+(r-1)+' '+(r-1)+' 1 -'+(r-1)+' 1 -1 '+(r-1)+' -1 -'+(r-1)+' -'+(r-1)+' -1 '+(r-1)+' -1Z"/>';
 }).join("");
 const rings=art==="world"||art==="world-victory"?'<ellipse class="world-orbit" cx="78" cy="78" rx="68" ry="28" transform="rotate(-25 78 78)" fill="none" stroke="#b8e7ee" stroke-width="1.5" stroke-dasharray="8 5"/>':"";
 return '<g class="celebration-sparks" fill="'+(art==="legend"?"#e7d7ff":"#ffe1a0")+'">'+stars+'</g>'+rings;
}
export function motionClasses(speed,paused=false){
 const n=[1,2,4,8].includes(speed)?speed:1;
 return "motion-x"+n+(paused?" motion-paused":"");
}
