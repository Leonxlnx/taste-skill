// Public surfaces for an open identity. A sampled photograph supplies two
// complete pairs. Otherwise the author supplies one color from the subject.
// Keep both sides legible even with black, white or a missing pigment.
import './help.mjs';

// Signed percentages mix ink with white (+) or black (-). A fraction
// requests a stronger hue at a fixed lightness instead. Its sign still
// determines text color. Zero is plain white.
const paths={
  paper:['Leave white around the work. Pull one colored detail out at full scale.',0,14],
  shadow:['Keep a deep shadow across pages. Let light come from the subject.',-17,-30],
  wash:['Carry one visible tint out of the work. Lose the edge as the scale changes.',31,0],
  field:['Open and close in one strong color. Keep the reading surface quiet.',.78,0],
  edge:['Carry the edge of a picture or letter across the join. Let the next surface go quiet.',15,35],
  reverse:['Start with colored type on white. Enlarge that ink shape into the closing surface.',0,-.44]
};

export function ground({paint, palette, artSet, notes, summary=''},kind){
  if(typeof paint!=='string'||!Object.hasOwn(paths,paint)||artSet||notes||kind==='dashboard')return;
  if(/\b(?:existing (?:brand|identity|palette)|brand (?:colou?rs?|guide\w*|palette)|monochrom\w*|branding|dark mode|light mode|corporate design|markenfarbe\w*|farbschema|hausfarbe\w*|bestehende\w* (?:marke|design|farben))\b/i.test(summary))return;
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
    '/* Optional. Put data-ts-ground on body.'+(opening?' From the lead image.':' Set --ts-dye to one opaque sRGB color from the work.'),
    '   Use data-ts-ground="turn" at a change of scale. Check type, controls and overlays. */',
    '@media screen and (forced-colors:none) {',
    '  :where([data-ts-ground] a:any-link) { color: inherit; }',
    ...(opening?[]:[block('',plain(base),ink(base)),block('="turn"',plain(turn),ink(turn)),
      '@supports (color: '+(vivid?'oklch(from red .5 c h)':'color-mix(in srgb, red, blue)')+') {']),
    block('',paper,text),block('="turn"',next,other),
    ...(opening?[]:['}']),'}'
  ].join('\n');
  return {hint:'If colors are open, '+hint[0].toLowerCase()+hint.slice(1)+(opening?'':' Set --ts-dye from the work.')+' See data-ts-ground in body.css.',css};
}
