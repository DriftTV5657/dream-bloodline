// Separate review-only coat candidates. Original registry bytes and save keys remain intact.
export const COAT_CANDIDATES=Object.freeze({
 "manual-mejiro-mcqueen-1987":["芦毛","https://en.wikipedia.org/wiki/Mejiro_McQueen"],
 "manual-equinox-2019":["濃色系（Brown）","https://en.wikipedia.org/wiki/Equinox_(horse)"],
 "manual-gold-ship-2009":["芦毛","https://en.wikipedia.org/wiki/Gold_Ship"],
 "manual-almond-eye-2015":["鹿毛","https://en.wikipedia.org/wiki/Almond_Eye"],
 "manual-kitasan-black-2012":["鹿毛","https://en.wikipedia.org/wiki/Kitasan_Black"],
 "manual-vodka-2004":["鹿毛","https://en.wikipedia.org/wiki/Vodka_(horse)"],
 "wiki-en-stay-gold-1994":["黒鹿毛","https://en.wikipedia.org/wiki/Stay_Gold_(horse)"],
 "wiki-en-contrail-2017":["濃色系（Brown）","https://en.wikipedia.org/wiki/Contrail_(horse)"]
});
export function realCoat(fact){
 if(!fact)return null;
 if(typeof fact.coat==="string"&&fact.coat.trim())return {coat:fact.coat.trim(),source:fact.source?.fields?.coat?.url??null,candidate:false};
 const c=COAT_CANDIDATES[fact.id];return c?{coat:c[0],source:c[1],candidate:true}:null;
}
export function coatIllustration(coat){
 return ({"栗毛":0,"黒鹿毛":1,"芦毛":2,"鹿毛":3,"栃栗毛":0,"青鹿毛":1,"青毛":1,"濃色系（Brown）":1})[coat]??null;
}
export function exactCoatIllustration(coat){return ["栗毛","黒鹿毛","芦毛","鹿毛"].includes(coat);}
