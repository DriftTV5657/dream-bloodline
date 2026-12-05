// Game scheduling policy: a high-class horse may enter an open race only
// when there is no suitable, eligible graded race in the planning window.
export const isOpenFallbackHorse=h=>h.hasG1Win===true||(h.qualifyingEarnings??0)>=12;
export const isGraded=r=>["G1","G2","G3","Jpn1","Jpn2","Jpn3"].includes(r.grade);
export const isOpen=r=>["OP","L"].includes(r.grade);
export function preferredRacePool(h,races){
 if(!isOpenFallbackHorse(h))return races;
 const graded=races.filter(isGraded);
 if(graded.length)return graded;
 if(h.registry==="NAR"&&!h.hasG1Win){const local=races.filter(r=>r.localStakes||r.localClass==="A");if(local.length)return local;}
 return races.filter(r=>isOpen(r)
  &&r.week-(h.lastRaceWeek??-Infinity)>=(h.hasG1Win?12:7)
  &&r.week-(h.lastOpenFallbackWeek??-Infinity)>=20
  &&(!Number.isFinite(h.optimalDistance)||Math.abs(r.distance-h.optimalDistance)<=600)
  &&(!Number.isFinite(h.traits?.[r.surface])||h.traits[r.surface]>=45));
}
