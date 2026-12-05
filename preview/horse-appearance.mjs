// MASTER v1: the five approved source illustrations only. Never redraw or recolor.
import {appearanceIndex} from "./stickers.mjs";
export const MASTER_NAMES=Object.freeze(["栗毛・王冠","黒鹿毛・桜","芦毛・波","鹿毛・紅葉","メンコ馬・星"]);
export function horseAppearance(id){return Object.freeze({original:appearanceIndex(id)});}
export function appearanceLabel(p,available){const i=Number.isInteger(p?.original)&&p.original>=0&&p.original<5?p.original:0;return MASTER_NAMES[i]+(available&&!available.has(i)?"（素材未導入）":"");}
