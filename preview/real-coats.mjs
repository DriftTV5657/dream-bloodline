// Local review candidates only, not approval for distribution. Checked 2026-12-06.
// Wikipedia colour facts only; upstream independence still requires review.
export const COAT_CANDIDATES=Object.freeze({
  "manual-mejiro-mcqueen-1987": [
    "芦毛",
    "https://en.wikipedia.org/wiki/Mejiro_McQueen"
  ],
  "manual-equinox-2019": [
    "濃色系（Brown）",
    "https://en.wikipedia.org/wiki/Equinox_(horse)"
  ],
  "manual-gold-ship-2009": [
    "芦毛",
    "https://en.wikipedia.org/wiki/Gold_Ship"
  ],
  "manual-almond-eye-2015": [
    "鹿毛",
    "https://en.wikipedia.org/wiki/Almond_Eye"
  ],
  "manual-kitasan-black-2012": [
    "鹿毛",
    "https://en.wikipedia.org/wiki/Kitasan_Black"
  ],
  "manual-vodka-2004": [
    "鹿毛",
    "https://en.wikipedia.org/wiki/Vodka_(horse)"
  ],
  "wiki-en-stay-gold-1994": [
    "黒鹿毛",
    "https://en.wikipedia.org/wiki/Stay_Gold_(horse)"
  ],
  "wiki-en-contrail-2017": [
    "濃色系（Brown）",
    "https://en.wikipedia.org/wiki/Contrail_(horse)"
  ],
  "manual-sodashi-2018": [
    "白毛",
    "https://en.wikipedia.org/wiki/Sodashi"
  ],
  "manual-shirayukihime-1996": [
    "白毛",
    "https://en.wikipedia.org/wiki/Shirayukihime"
  ],
  "manual-buchiko-2012": [
    "白毛",
    "https://en.wikipedia.org/wiki/Shirayukihime"
  ],
  "manual-yukichan-2005": [
    "白毛",
    "https://en.wikipedia.org/wiki/Shirayukihime"
  ],
  "manual-gentildonna-2009": [
    "鹿毛",
    "https://en.wikipedia.org/wiki/Gentildonna"
  ],
  "manual-daiwa-scarlet-2004": [
    "栗毛",
    "https://en.wikipedia.org/wiki/Daiwa_Scarlet"
  ],
  "manual-narita-brian-1991": [
    "黒鹿毛",
    "https://en.wikipedia.org/wiki/Narita_Brian"
  ],
  "manual-rice-shower-1989": [
    "黒鹿毛",
    "https://en.wikipedia.org/wiki/Rice_Shower"
  ],
  "wiki-en-sunday-silence-1986": [
    "濃色系（Black/Brown）",
    "https://en.wikipedia.org/wiki/Sunday_Silence"
  ],
  "manual-kurofune-1998": [
    "芦毛",
    "https://en.wikipedia.org/wiki/Kurofune_(horse)"
  ],
  "manual-tokai-teio-1988": [
    "鹿毛",
    "https://en.wikipedia.org/wiki/Tokai_Teio"
  ],
  "manual-curren-chan-2007": [
    "芦毛",
    "https://en.wikipedia.org/wiki/Curren_Chan"
  ],
  "manual-normcore-2015": [
    "芦毛",
    "https://en.wikipedia.org/wiki/Normcore_(horse)"
  ],
  "manual-chronogenesis-2016": [
    "芦毛",
    "https://en.wikipedia.org/wiki/Chrono_Genesis"
  ],
  "manual-liberty-island-2020": [
    "鹿毛",
    "https://en.wikipedia.org/wiki/Liberty_Island_(horse)"
  ],
  "manual-duramente-2012": [
    "鹿毛",
    "https://en.wikipedia.org/wiki/Duramente"
  ],
  "wikidata-Q139923379": [
    "鹿毛",
    "https://en.wikipedia.org/wiki/Going_to_Sky"
  ]
});
export function realCoat(fact){
 if(!fact)return null;
 if(typeof fact.coat==="string"&&fact.coat.trim())return {coat:fact.coat.trim(),source:fact.source?.fields?.coat?.url??null,candidate:false};
 const c=COAT_CANDIDATES[fact.id];return c?{coat:c[0],source:c[1],candidate:true}:null;
}
export function coatIllustration(coat){
 return ({"栗毛":0,"黒鹿毛":1,"芦毛":2,"鹿毛":3,"栃栗毛":0,"青鹿毛":1,"青毛":1,"濃色系（Brown）":1,"濃色系（Black/Brown）":1,"白毛":2})[coat]??null;
}
export function exactCoatIllustration(coat){return ["栗毛","黒鹿毛","芦毛","鹿毛"].includes(coat);}
