// Public guidance needs to fit the task and survive a replay.
import assert from 'node:assert/strict';
import { style, printStyles } from '../skills/taste-skill/scripts/style.mjs';
import { detailDraw } from '../skills/taste-skill/scripts/lib/finish-note.mjs';
import { colorCSS } from '../skills/taste-skill/scripts/lib/paint-css.mjs';
import { direct, intent } from '../skills/taste-skill/scripts/direct.mjs';

const flags={media:'ui',from:'auto',story:true,type:true,seed:42};
const seen=new Set(),palette=new Set(),cues=new Set();
function y(color){
  const rgb=color.slice(1).match(/../g).map(s=>parseInt(s,16)/255);
  return rgb.reduce((s,n,i)=>s+[.2126,.7152,.0722][i]*(n<=.04045?n/12.92:((n+.055)/1.055)**2.4),0);
}
function ratio(a,b){
  const x=y(a)+.05,z=y(b)+.05;
  return Math.max(x,z)/Math.min(x,z);
}

for(const [kind,text,subject]of [
  ['software','Audio drum loops and tempo','listen'],
  ['software','Bildauswahl für Kunden und Fotografen','review'],
  ['software','A new API for web requests','request'],
  ['software','Draw on a team whiteboard','tool'],
  ['dashboard','Konzert, Schichten und Einsatzplanung','desk'],
  ['site','Kinoprogramm und Konzerte','show'],
  ['site','Café mit Rösterei','table'],
  ['place','Räume und Anreise','visit'],
  ['product','Lamp in three sizes','object'],
  ['site','Books and editions','print'],
  ['portfolio','Interiors and signage','work'],
  ['site','School','page']
]){
  const drawer=detailDraw(kind,text,intent(text),flags);
  const own=new Set();
  for(let seed=0;seed<256;seed++){
    const {d,detail}=drawer.pick(seed);
    assert(detail.id.startsWith(subject+'-'),text+' '+detail.id);
    assert(d>0&&d<2176);
    assert(drawer.rate([{d}])(seed)>0);
    assert.equal(drawer.rate([]),undefined);
    assert.equal(drawer.rate([{d},{},{},{},{}]),undefined);
    assert(detail.cue.length<150);
    own.add(d%128);
    cues.add(detail.cue);
    const c=detail.color;
    if(kind!=='software'||subject==='review'){
      assert(!c);
      continue;
    }
    assert(ratio(c.paper,c.ink)>=10&&ratio(c.paper,c.mark)>=5&&ratio(c.next,c.other)>=5);
    assert(colorCSS(c,'.ts-tone').includes('--mark: '+c.mark));
    palette.add(c.mark);
  }
  assert(own.size>=5);
  for(const n of own){assert(!seen.has(n));seen.add(n);}
}
assert.equal(seen.size,cues.size);
assert.equal(palette.size,16);
const input='Try a request with an API';
for(const term of ['blue','dark mode','preserve existing styling','Theme','No color changes','No red',
  'Corporate identity','keep brand','Monochrom','ohne grün','Hellgrau','Schwarz und Weiß','Farbton',
  'Redesign mit Fotos','#045','hsl(80 0% 40%)','oklch(90 0.1 24)','rgb(43 21 2)','B35C20']){
  const note=detailDraw('software',input+' '+term,input,flags).pick(1);
  assert(!note.detail.color,term);
}
for(const opt of [{image:['a.png']},{scene:'off'},{media:'photo'},{media:'work'},{type:false},
  {invent:true},{kinetic:true},{lightForm:()=>1}]){
  assert(!detailDraw('software',input,input,{...flags,...opt}).pick(42).detail.color);
}
assert(!style('software',input,{...flags,story:false}).picks[0].detail);
const note=style('software','Whiteboard, no music and no API. PrivateCompany32',{...flags}).picks[0].detail;
assert(note.id.startsWith('tool-'));
assert(!JSON.stringify(note).includes('PrivateCompany'));
const tones=new Set(),heavy=new Set();
for(let i=0;i<24;i++){
  const opts={...flags,count:5,seed:Math.imul(i+1,0x9e3779b9)>>>0};
  const {picks}=style('software',input,opts);
  const single=style('software',input,{...opts,count:1}).picks[0];
  assert.deepEqual(picks[0],single);
  assert(new Set(picks.map(r=>r.detail.id)).size>=4);
  for(const item of picks){
    const same=style('software',input,{...flags,from:item.id,seed:item.seed,at:item.position});
    assert.deepEqual(same.picks,[item]);
    const out=printStyles(same);
    assert(out.includes(item.detail.cue));
    const withFiles=printStyles({picks:[{...item,start:{folder:'test',cue:''}}]});
    for(const word of ['paper','ink','active state',item.detail.art,...Object.values(item.detail.color)]){
      assert(out.includes(word)&&withFiles.includes(word));
    }
    assert(withFiles.includes('.ts-tone'));
    assert(!item.type.display);
    assert(item.type.menu>=400&&item.type.menu<=500);
    heavy.add(item.type.title);
    tones.add(item.detail.color.mark);
  }
}
assert(tones.size>=14&&heavy.size>=8);
for(const kind of ['software','dashboard']){
  const input='Monitor open tasks';
  const base=direct(kind,input,flags).type;
  assert.equal(base.tracking,0);
  if(kind==='dashboard')assert.deepEqual(style(kind,input,flags).picks[0].type,base);
}
console.log('ok -',seen.size,'local details,',palette.size,'contrast pairs, software title range and replay');
