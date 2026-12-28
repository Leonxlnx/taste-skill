// Whole-page exposure, not a table of brand colors. At the opening, middle
// and close each row stores the mean OKLab L, dark and light area, colored
// area and most common tone (%). Eight centers fit from 340 reviewed pages.
// See README for the sampling, limits and interpretation.
import { display, pigment, cssFor } from '../../scripts/lib/pigment.mjs';
import { hash } from '../../scripts/lib/style-random.mjs';

const centers=[
  [23, 85, 2, 9, 49, 25, 82, 3, 7, 53, 26, 82, 4, 10, 58],
  [47, 45, 16, 35, 31, 62, 29, 36, 29, 42, 52, 38, 16, 60, 50],
  [52, 35, 15, 14, 24, 70, 21, 46, 8, 45, 55, 40, 28, 5, 45],
  [60, 23, 22, 22, 29, 76, 15, 57, 10, 53, 90, 3, 84, 5, 72],
  [39, 55, 9, 10, 36, 53, 44, 30, 7, 50, 25, 87, 4, 1, 67],
  [86, 8, 76, 3, 64, 77, 18, 63, 6, 59, 37, 71, 15, 10, 61],
  [90, 4, 83, 5, 66, 85, 8, 75, 7, 66, 93, 1, 89, 3, 80],
  [74, 6, 37, 45, 53, 78, 11, 56, 26, 58, 68, 9, 29, 79, 59]
];
const profiles=[
  'Keep a dark ground. Let the changing part of the work supply almost all the light.',
  'Carry a small color in the opening work through the example. Give it most of the closing surface.',
  'Use texture at the start and end. Leave a quiet, lighter reading surface inside.',
  'Open inside a colored subject. Pull out onto light paper that clears as you read.',
  'Frame a light comparison with a darker opening and a dark close.',
  'Start in light. Change to dark once, where the visitor moves from reading to doing.',
  'Keep light on the paper throughout. Let the shape of the work carry the change.',
  'Lead and end in the same bright ink. Leave quiet room to read between them.'
];

// Match the material first. Then vary a fit across three proofs so that
// one project can compare unlike lighting with the same words.
const ranges={
  software:[6,5,0,2,4,3], citation:[2,6,5,3,4,1], revision:[5,6,0,1,4,7],
  sync:[4,0,3,1,2,7], product:[2,3,1,6,5,7,0],
  type:[7,1,5,6,0,4], image:[2,3,1,4,0,6]
};
const orders=['spread','cover','imprint'];
const angular=deg=>deg*Math.PI/180;
function hueAt(deg) {
  const x=Math.cos(angular(deg)),y=Math.sin(angular(deg));
  return (l,c)=>display(l,c*x,c*y);
}

export function code(value) {
  const m=typeof value==='string' && /^([a-z]+)-(0|[1-9]\d{0,9})$/.exec(value);
  if (!m || !Object.hasOwn(ranges,m[1]) || Number(m[2])>4294967295) {
    throw Error('Copy the --studio value from style.mjs, for example product-7.');
  }
  return m;
}

// The same draw must reach the layout and the files, even when the
// three proofs are listed in a different order for different titles.
export function firstProof(value) {
  code(value);
  return orders[hash(value+' / first')%orders.length];
}

export function studio(value) {
  const [,kind]=code(value);
  const a=hash(value+' / hue');
  const deck=ranges[kind].map(i=>({i,n:hash(value+' / frame / '+i)})).sort((a,b)=>a.n-b.n);
  // Prefer one all-light or all-dark envelope at a time.
  // Reserve another proof for a stronger change inside the page.
  const second=deck.find(({i})=>Math.abs(centers[i][5]-centers[deck[0].i][5])>=22) || deck[1];
  const third=deck.find(({i})=>i!==second.i&&i!==deck[0].i&&
    (!(i===6||i===0)||![deck[0].i,second.i].some(n=>n===0||n===6)))||
    deck.find(v=>v!==second&&v!==deck[0]);
  const fits=[deck[0],second,third];
  return Object.fromEntries(orders.map((key,j)=>{
    const {i,n}=fits[j], row=centers[i];
    const [exposure,shadow,white,chroma,mass,mid,,,,,last,,,lastChroma]=row;
    const hue=(a%360 + [0,113,239][j] + n%18)%360;
    const local=hueAt(hue);
    const neutral=hueAt(hue+((n>>7)&1?28:-26));
    const mineral=hueAt(hue+((n>>3)&1?154:-158));
    const cast=.004+(n%13)/1000;
    const low=neutral(.16+exposure*.001,cast);
    const high=neutral(.988-(100-white)*.00035,cast*.58);
    const bright=local(.70+chroma*.003,.19);
    const depth=local(.29+(n%9)*.01,.077);
    const highlight=local(.53+n%8*.016,.204);
    const openingDark=shadow>=40;
    const colorField=chroma>40;
    // Where both values move equally far, reserve the alternate for the reading passage.
    const midTurn=colorField || (lastChroma<45 && Math.abs(mid-exposure)>=Math.abs(last-exposure));
    const turn=midTurn?'inside':'close';
    // The distributions describe complete frames, including images and type.
    // These are starting inks. No sampled page supplies a hue or a hex value.
    let paper=openingDark?low:high, ink=openingDark?high:low;
    let accent=openingDark?bright:highlight;
    let alt=openingDark?mineral(.265,cast*1.35):neutral(.916,cast*1.3);
    if(colorField){
      paper=bright; alt=high; ink=low; accent=mineral(.205,.04);
    }else if(lastChroma>45){
      alt=local(.72+lastChroma*.0013,.17);
      accent=high;
    }else if(openingDark&&mid>45){
      alt=high;
    }else if(!openingDark&&last<44){
      alt=low;
    }else if(!openingDark&&chroma>12){
      paper=local(.937,Math.min(.045,chroma*.0016));
      alt=high;
      ink=depth;
    }
    const relief=openingDark&&mass>45||white>70;
    if(relief && (n>>>12)%4===1) accent=ink;
    const alternateDark=alt===low || (openingDark&&alt!==high&&lastChroma<45);
    const altInk=alternateDark?high:low;
    const altAccent=alternateDark&&!openingDark?bright:
      !alternateDark&&openingDark?low:accent;
    return [key,{paper,ink,alt,accent,altInk,altAccent,turn,move:profiles[i],frame:i}];
  }));
}

// Derive secondary labels and controls against the surface they sit on.
export function pair({paper,ink,alt,accent,altInk,altAccent}) {
  const {base}=pigment({paper,ink,accent});
  const {base:alternate}=pigment({paper:alt,ink:altInk,accent:altAccent});
  return {base,alternate,css:cssFor(base,alternate)};
}
