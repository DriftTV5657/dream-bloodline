// Independent game rules; no historical race or horse data.
export function eligibility(horse, race) {
  if (!horse || !race || !Number.isInteger(horse.age) || !Number.isInteger(race.minAge)) return {eligible:false, reason:"invalid"};
  if (horse.retired || horse.injured || horse.deregistered) return {eligible:false, reason:"unavailable"};
  if (horse.age < race.minAge || (race.maxAge != null && horse.age > race.maxAge)) return {eligible:false, reason:"age"};
  if (race.sex && race.sex !== horse.sex) return {eligible:false, reason:"sex"};
  if (!Array.isArray(race.registries) || !race.registries.includes(horse.registry)) return {eligible:false, reason:"registry"};
  if (!Number.isFinite(horse.qualifyingEarnings) || horse.qualifyingEarnings < 0 || !Number.isFinite(race.minEarnings) || race.minEarnings < 0) return {eligible:false, reason:"invalid"};
  const priority = Array.isArray(horse.priorityEntries) && horse.priorityEntries.some(p => p.raceId === race.id && p.season === race.season);
  if (priority) return {eligible:true, reason:"priority"};
  if (horse.qualifyingEarnings >= race.minEarnings) return {eligible:true, reason:"earnings"};
  return {eligible:false, reason:"earnings"};
}
export function selectField(horses, race) {
  if (!Number.isInteger(race.capacity) || race.capacity < 1) throw new Error("invalid capacity");
  const seen = new Set();
  const ranked=horses.filter(h => {
    if (!h.id || seen.has(h.id) || !eligibility(h,race).eligible) return false;
    seen.add(h.id); return true;
  }).sort((a,b) => Number(eligibility(b,race).reason==="priority") - Number(eligibility(a,race).reason==="priority") || b.qualifyingEarnings-a.qualifyingEarnings || (a.entryBallot??0)-(b.entryBallot??0) || String(a.id).localeCompare(String(b.id)));
  const counts={};return ranked.filter(h=>{const cap=race.registryCaps?.[h.registry]??race.capacity;if((counts[h.registry]??0)>=cap)return false;counts[h.registry]=(counts[h.registry]??0)+1;return true;}).slice(0,race.capacity);
}
export function transferToLocal(horse) {
  if (horse.registry !== "JRA" || !horse.deregistered || horse.retired || horse.injured) throw new Error("transfer unavailable");
  return {...horse, registry:"NAR", deregistered:false, priorityEntries:[],localWins:0,localStakesWins:0};
}

// Ballot is seeded by the career simulator, independent of performance scoring.
export function entryField(horse,entrants,race,rng){
 const ranked=selectField([horse,...entrants].map(h=>({...h,entryBallot:rng()})),race);
 const accepted=ranked.some(h=>h.id===horse.id);
 return {accepted,reason:accepted?eligibility(horse,race).reason:eligibility(horse,race).eligible?"field-full":eligibility(horse,race).reason,field:ranked,registered:entrants.length+1};
}
