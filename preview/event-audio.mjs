import {EVENT_THEMES,themeFor} from "./event-themes.mjs";
// Original procedural fanfares. No samples or existing racing melodies.
// Each event has its own deterministic phrase; palette determines register and rhythm.
const styles={
 spring:[65,.19,"triangle"],gold:[60,.20,"triangle"],autumn:[62,.23,"triangle"],
 sakura:[69,.21,"sine"],rose:[67,.22,"sine"],jade:[64,.18,"triangle"],
 world:[63,.20,"triangle"],winter:[67,.25,"sine"],sand:[57,.17,"triangle"],
 blue:[64,.14,"triangle"],purple:[65,.23,"triangle"],night:[59,.19,"triangle"]
};
const degrees=[0,2,4,7,9,12];
const hz=n=>Math.round(440*2**((n-69)/12)*100)/100;
const ids=Object.keys(EVENT_THEMES);
export function eventMotif(r,kind){
 const theme=themeFor(r);if(!theme||!["intro","champion"].includes(kind))return null;
 const i=ids.indexOf(theme.id),[root,beat,wave]=styles[theme.palette];
 const steps=[0,degrees[i%6],degrees[Math.floor(i/6)%6],degrees[Math.floor(i/36)%6],7,12];
 const notes=steps.map((step,j)=>[j*beat,hz(root+step),j===5?beat*2:beat*.92,wave]);
 if(kind==="intro")return notes;
 // Bass punctuation and a resolving three-note chord are separate quiet voices.
 return [...notes,[0,hz(root-12),beat*2,"sine"],[beat*3,hz(root-5),beat*2,"sine"],[beat*5,hz(root+4),beat*2.4,"sine"],[beat*5,hz(root+7),beat*2.4,"sine"]];
}
