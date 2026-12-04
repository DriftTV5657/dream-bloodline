// Independent game rules; no historical race or horse data.
export function eligibility(horse, race) {
  if (!horse || !race || !Number.isInteger(horse.age) || !Number.isInteger(race.minAge)) return {eligible:false, reason:"invalid"};
  if (horse.retired || horse.injured) return {eligible:false, reason:"unavailable"};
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
  return horses.filter(h => {
    if (!h.id || seen.has(h.id) || !eligibility(h,race).eligible) return false;
    seen.add(h.id); return true;
  }).sort((a,b) => Number(eligibility(b,race).reason==="priority") - Number(eligibility(a,race).reason==="priority") || b.qualifyingEarnings-a.qualifyingEarnings || String(a.id).localeCompare(String(b.id))).slice(0,race.capacity);
}
export function transferToLocal(horse) {
  if (horse.registry !== "JRA" || !horse.deregistered || horse.retired || horse.injured) throw new Error("transfer unavailable");
  return {...horse, registry:"NAR", deregistered:false, priorityEntries:[]};
}
