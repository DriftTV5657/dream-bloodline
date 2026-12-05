// Illustrative individual sectional estimates, not separately simulated race leader laps.
export function estimateSectionals(r){
 const d=r.distance,t=Math.round(r.time*100),last=Math.round(r.last3F*100);
 if(!Number.isInteger(d)||d<800||d>4000||!Number.isFinite(t)||!Number.isFinite(last)||last<=0||t<=last)return [];
 const split=(meters,total)=>{const lengths=[];while(meters>0){const n=Math.min(200,meters);lengths.push(n);meters-=n;}const sum=lengths.reduce((a,b)=>a+b,0);let cumulative=0,prior=0;return lengths.map(n=>{cumulative+=n;const next=Math.round(total*cumulative/sum);const result={distance:n,seconds:(next-prior)/100};prior=next;return result;});};
 return [...split(d-600,t-last),...split(600,last)];
}
// Rank-only model for illustrative odds; not observed or independently simulated market prices.
export function estimateOdds(rank,field){
 if(!Number.isInteger(rank)||!Number.isInteger(field)||field<2||field>20||rank<1||rank>field)return null;
 const weights=Array.from({length:field},(_,i)=>Math.exp(-i*.37));return Math.max(1.1,Math.round(.8*weights.reduce((a,b)=>a+b,0)/weights[rank-1]*10)/10);
}
