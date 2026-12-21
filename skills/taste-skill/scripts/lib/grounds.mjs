// Public surfaces for an open identity. A sampled photograph supplies two
// complete pairs. Otherwise the author supplies one color from the subject.
// Keep both sides legible even with black, white or a missing pigment.
import './help.mjs';
import { roles } from './paint-roles.mjs';

// Signed percentages mix ink with white (+) or black (-). A fraction
// requests a stronger hue at a fixed lightness instead. Its sign still
// determines text color. Zero is plain white.
const paths={
  paper:['Surround the work with white. Enlarge one colored detail.',0,14],
  shadow:['Let each project bring its own light to one deep shadow.',-17,-30],
  wash:['Match the light around the photo. Keep text on a steady surface.',13,4],
  field:['Keep a bold color inside the work. Echo it in a control.',10,0],
  edge:['Extend one picture across the join. End its tint with it.',19,0],
  reverse:['Take the closing surface from the deepest shadow in the work.',0,-.44]
};

export function ground({paint, palette, artSet, notes, summary=''},kind){
  if(typeof paint!=='string'||!Object.hasOwn(paths,paint)||artSet||notes||kind==='dashboard')return;
  if(/#[\da-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(|\b(?:existing (?:brand|identity)|brand guide\w*|(?:brand|our|existing|keep|original) colou?rs?|colou?r scheme|palette|monochrom\w*|branding|dark mode|light mode|corporate design|(?:marken|haus)farbe\w*|farb(?:schema|palette)|bestehende\w* (?:marke|design|farben))\b/i.test(summary))return;
  if(/\b(?:black|white|navy|blue|red|green|schwarz|weiß|weiss|blau|rot|grün)(?: (?:and|on|und|auf|&) |[-/]w(?:hite|eiss|eiß))/i.test(summary))return;
  const [hint,base,turn]=paths[paint];
  const source='var(--ts-dye, #777)';
  const vivid=[base,turn].some(n=>n%1);
  const mix=n=>!n?'white':vivid?'oklch(from '+source+' '+Math.abs(n)+' c h)':
    'color-mix(in srgb, '+source+' '+Math.abs(n)+'%, '+(n>0?'white':'black')+')';
  const ink=n=>n<0?'white':'#101010';
  const opening=!!palette;
  const {paper,ink:text,next,other}=opening?palette.colors:{
    paper:mix(base),ink:paint==='reverse'?mix(turn):ink(base),next:mix(turn),other:ink(turn)
  };
  if(opening&&![paper,text,next,other].every(c=>typeof c==='string'&&/^#[a-f\d]{6}$/i.test(c)))
    throw Error('Use measured colors.');
  const block=(k,bg,fg)=>'  :where([data-ts-ground'+k+']) { background-color: '+bg+'; color: '+fg+'; }';
  const plain=n=>n<0?'black':'white';
  const css=[
    '/* Optional. Put data-ts-ground on the scene.'+(opening?' From the lead.':' Set --ts-dye to one opaque sRGB color from the work.'),
    '   Try data-ts-ground="turn" on the next surface. Check type and controls. */',
    '@media screen and (forced-colors:none) {',
    '  :where([data-ts-ground] a:any-link) { color: inherit; }',
    ...(opening?[]:[block('',plain(base),ink(base)),block('="turn"',plain(turn),ink(turn)),
      '@supports (color: '+(vivid?'oklch(from red .5 c h)':'color-mix(in srgb, red, blue)')+') {']),
    block('',paper,text),block('="turn"',next,other),
    ...(opening?[]:['}']),'}'
  ].join('\n');
  return {hint:(opening?roles[paint]:'If free to choose, set --ts-dye from the work. '+hint)+' See data-ts-ground in body.css.',css};
}
