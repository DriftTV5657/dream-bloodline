// Independent game scheduling policy, not an official eligibility rule.
export function ageAppropriate(h,r){
 if(!h||!r||!Number.isInteger(h.age)||h.age<2)return false;
 if(h.age<(r.programMinAge??r.minAge??2))return false;
 if(h.age!==3)return true;
 if(r.synthetic===true&&["G1","Jpn1"].includes(r.grade))return false;
 if(r.threeYearOldFromMonth!=null&&r.month<r.threeYearOldFromMonth)return false;
 if((h.gradedWins??0)<(r.threeYearOldMinGradedWins??0))return false;
 const mixed=r.minAge===3&&(r.maxAge==null||r.maxAge>3);
 if(mixed&&["G1","Jpn1"].includes(r.grade)){
  return r.month>=9&&(h.gradedWins??0)>=1;
 }
 if(mixed&&["G2","G3","Jpn2","Jpn3"].includes(r.grade)&&r.month<6)return false;
 return true;
}
