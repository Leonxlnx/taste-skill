// Public guidance needs to fit the task and survive a replay.
import assert from 'node:assert/strict';
import { style, printStyles } from '../skills/taste-skill/scripts/style.mjs';
import { faces } from '../skills/taste-skill/scripts/face.mjs';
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
// The swatches can stand in for ink when drawing original event artwork.
// Give them up for a supplied palette, identity, photograph or image pool.
for(const [kind,text,subject] of [
  ['site','Concerts, doors and start times','show'],
  ['place','Schrift und Siebdruck, Einlass und Tickets an der Abendkasse','show'],
  ['site','Letterpress and book editions','print'],
  ['portfolio','Siebdruck, Schrift und Magazine','print']
]){
  const art=new Set(),ink=new Set();
  for(let seed=0;seed<128;seed++){
    const d=detailDraw(kind,text,text,{type:true,media:'work'}).pick(seed).detail;
    assert(d.id.startsWith(subject+'-'));
    assert(d.art && d.color);
    art.add(d.art);
    ink.add(d.color.mark);
    assert(palette.has(d.color.mark));
  }
  assert.equal(art.size,4);
  assert.equal(ink.size,16);
  for(const opt of [{type:true},{media:'type'}]){
    const pick=style(kind,text,{story:true,from:'auto',seed:80,...opt}).picks[0];
    assert(pick.detail?.color);
    assert(printStyles({picks:[pick]}).includes(pick.detail.color.mark));
  }
  for(const opt of [{media:'photo'},{media:'work',pool:5},{media:'work',views:4},{image:['stage.jpg']},{media:'data'},{lightForm:()=>1}]){
    assert(!detailDraw(kind,text,text,{type:true,...opt}).pick(42).detail.color);
  }
  for(const word of ['brand','no blue','Logo','Farbe','keep existing','dunkelgrün']){
    assert(!detailDraw(kind,text+' '+word,text,{type:true}).pick(42).detail.color);
  }
}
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

for(const brief of ['Variable type foundry','Display type family','A variable font for posters','Foundry for type families','Typefaces for schools']){
  const options={seed:14,story:true,media:'type',single:true,from:'auto',pace:'showcase'};
  const pick=style('product',brief,options).picks[0];
  assert.match(pick.detail.id,/^print-/);
  assert.match(pick.example,/station names|dance|species|poetry|film|museum/);
  assert(printStyles({picks:[pick]}).includes(pick.example));
  const {id,position,seed}=pick;
  assert(faces.some(([name])=>name===pick.face));
  assert(printStyles({picks:[pick]}).includes('face.mjs '+pick.face));
  const other=style('product',brief,{...options,seed,from:id,at:position}).picks[0];
  assert.equal(other.example,pick.example);
  assert.equal(other.face,pick.face);
}
assert.equal(style('dashboard','Assign shifts',{from:'auto',story:true,seed:1}).picks[0].example,undefined);
assert.equal(style('site','A book fair',{from:'auto',seed:1}).picks[0].example,undefined);
assert.throws(()=>style('product','One subject',{from:'auto',media:'type',single:true,pool:8}),/Drop --pool/);
console.log('ok - examples fit the subject, replay and stay off desks');

const facesSeen=new Set();
for(let seed=0;seed<128;seed++){
  const flags={seed,story:true,media:'type',from:'auto'};
  const pick=style('portfolio','A variable type foundry',flags).picks[0];
  assert(faces.some(([id])=>id===pick.face));
  facesSeen.add(pick.face);
  for(const [kind,subject] of [['site','Open book exhibition'],['dashboard','Schedule a class'],['product','Kitchen equipment']])
    assert(!style(kind,subject,{seed,story:true,from:'auto'}).picks[0].face);
}
assert(facesSeen.size>=8);
console.log('ok -',facesSeen.size,'specimen faces with fixed source IDs');

// A brief can set all the colors and allow no choreography. That still
// leaves the size, edge and picture quality of a software result open.
for(const media of ['ui','data']){
  const frames=new Set();
  for(let seed=0;seed<64;seed++){
    const describe=(text,extra)=>detailDraw('software',text,intent(text),{...flags,media,...extra}).pick(seed);
    const a=describe('Show an API response',{});
    assert(a.detail.color);
    for(const [text,extra] of [
      ['Show an API response in green',{}],
      ['Show an API response',{pace:'calm',scene:'off'}],
      ['Dunkelgrün, JSON aus einer Schnittstelle',{pace:'still',scene:'off'}]
    ]){
      const b=describe(text,extra);
      assert(!b.detail.color);
      assert.equal(b.d%128,a.d%128);
      assert(b.d>>7>0&&b.d>>7<=8,'Keep just the drawing slot when the palette is fixed.');
      assert.equal(b.detail.art,a.detail.art);
      assert.doesNotMatch(b.detail.art,/animate|scroll|rotate|playback|hover|autoplay/i);
      const opts={...flags,media,seed,...extra};
      const {picks}=style('software',text,opts);
      const c=picks[0];
      assert(!c.detail.color);
      const lines=printStyles({picks});
      assert(lines.includes(c.detail.art)&&!lines.includes('If unbranded'));
      const replay=style('software',text,{...opts,from:c.id,seed:c.seed,at:c.position}).picks[0];
      assert.equal(replay.detail.art,c.detail.art);
      frames.add(c.detail.art);
    }
    for(const opt of [{image:['a.png']},{media:'photo'},{type:false},{kinetic:true},{lightForm:()=>1}]){
      assert(!describe('Show an API response',opt).detail.art);
    }
    assert(!describe('Approve photos from a client photo gallery',{}).detail.art);
  }
  assert.equal(frames.size,8);
}
console.log('ok - fixed colors and quiet pages keep all eight software treatments');

// A new detail cannot conceal the same picture. Check rotation
// without asking for a second palette or saving its color ID.
for(const [kind,text,media,slots] of [
  ['software','A green API','ui',8],['software','Map data in teal','data',8],
  ['site','Concerts in blue','work',4]
]){
  const drawer=detailDraw(kind,text,intent(text),{media,type:true});
  const picks=Array.from({length:256},(_,i)=>drawer.pick(i));
  for(let i=0;i<32;i++){
    const prev=picks[i];
    assert(!prev.detail.color);
    const score=drawer.rate([{d:prev.d}]);
    let hits=0,misses=0;
    for(const [j,pick] of picks.entries()){
      assert.equal(pick.d>>7===prev.d>>7,pick.detail.art===prev.detail.art);
      assert(pick.d>>7<=slots);
      if(pick.detail.id===prev.detail.id)continue;
      if(pick.detail.art===prev.detail.art){assert(score(j)>0);hits++;}
      else {assert.equal(score(j),0);misses++;}
    }
    assert(hits&&misses);
  }
}
console.log('ok - artwork rotates independently of the detail on branded sites');
