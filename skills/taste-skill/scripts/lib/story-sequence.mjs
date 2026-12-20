// Layouts for the middle and end of a page. An opening belongs to --start.
// No generated public text. Each row says how a piece of evidence is viewed.
import './help.mjs';
import { pageFinish } from './page-finish.mjs';

export const patterns = {
  offset:['wide','Inset title over a wider view. Align one edge.','.TTTT./.WWWWW','.TTT/WWWW'],
  sweep:['wide','Bleed to both edges. Inset the note below.','WWWWWW/.CCC..','WWWWWW/.CCCC.'],
  plate:['wide','Give one result the whole width.','WWWWWW','W'],
  strand:['wide','Hang the name past the outer edge.','WWWWW./...TTT','WWW./TTTT'],
  inlay:['edge','Tall detail beside title and result.','TT..DD/WWWWDD','TTT/WWW/.DD'],
  margin:['edge','Run a margin note beside the work.','..TTTT/CCWWWW','T/W/C'],
  diagonal:['edge','Small detail high, broad view below.','DD.CCC/.WWWWW','DD../CCCC/WWWW'],
  match:['edge','Join two views of different sizes.','WWDDD./CCDDD.','WWDD/CCCC'],
  facing:['pair','One title over two equal views.','.TTTT./WWWDDD','TT/WD'],
  hinge:['pair','Join views over one short note.','WWWDDD/..CC..','W/D/C'],
  proof:['pair','Stack views on one axis beside the text.','WWWTTT/WWWCCC/DDDCCC','T/W/D/C'],
  interval:['pair','Center a close pair at one scale.','.WWDD.','WW./.DD'],
  lens:['detail','Set a detail and note beside the whole.','WWWDDD/WWWCCC','WWWW/DDDD/CCCC'],
  specimen:['detail','Inset one close view with the note below.','..WWW./..CCC.','WWW./CCC.'],
  footnote:['detail','Small detail above a full spread.','...DD./WWWWWW/..CCC.','..DD/WWWW/CCCC'],
  centerfold:['detail','Center the work. Match the note below.','.WWWW./.CCCC.','W/C'],
  marginNote:['aside','Indent the note under the work.','WWWW../..CCCC','W/C'],
  aside:['aside','Small sample beside a short passage.','WW.CCC','CCC/.WW'],
  contrast:['aside','Balance one result with one passage.','WWWCCC','WWWW/.CCC'],
  voice:['aside','Offset the note below the work.','..WWWW/.CC...','C/W'],
  surface:['work','Center the result over its control.','.WWWW./.AAAA.','W/A'],
  inspector:['work','Group title and action beside the work.','WWW.TT/WWW.AA','T/W/A'],
  bench:['work','Wide demo between title and controls.','TTTT../WWWWWW/AAAAAA','T/W/A'],
  console:['work','Full result. Heading and controls below.','WWWWWW/TTTAAA','W/T/A'],
  gutter:['spread','Face one view with one passage.','TT.WWW/CC.WWW','T/W/C'],
  facingPage:['spread','Set the detail low beside the work.','WWW.../WWW.DD/WWW.CC','WWW/.DD/.CC'],
  step:['spread','Step down from a detail to a large view.','DD.WWW/...WWW/...CCC','DD./WWW/CCC'],
  rise:['spread','Stagger views. Drop the detail lower.','WWWW../WWWWDD/..CCDD','WWW./CCC./..DD'],
  contents:['rows','Title and list span the page.','TTTTTT/LLLLLL','T/L'],
  ledger:['rows','Short title above full rows. Align units.','TTTT../LLLLLL','TTT./LLLL'],
  reading:['rows','One inset list of related facts.','.LLLL.','L'],
  entries:['rows','Title and rows share a narrow measure.','.TTTT./.LLLL.','TTTT/LLLL'],
  shelf:['shelf','Full list above one large selection.','LLLLLL/..WWWW','L/W'],
  index:['shelf','Fit names beside one large view.','WWWWLL','W/L'],
  strip:['shelf','One wide row. Name the choice below.','LLLLLL/CCC...','L/C'],
  stack:['shelf','Preview above the full list.','.WWCCC/LLLLLL','WW./CCC/LLL'],
  close:['finish','Center terms beside the action.','.CCAA.','C/A'],
  receipt:['finish','Stack title, total and action.','.TTTT./.LLLL./.AAAA.','T/L/A'],
  return:['finish','Keep the choice beside the next step.','WW.CCC/WW.AAA','WW./CCC/AAA'],
  signature:['finish','Action below one short passage.','TTTT../CCCC../AAAA..','T/C/A']
};

// Draw whole pages. Compare the image span and neighbors at both sizes.
const layouts=Object.create(null);
for(const [id,[part,,wide,phone]] of Object.entries(patterns)) {
  const scale=Math.max(...Array.from(wide.matchAll(/W+|D+/g),m=>m[0].length),0);
  const side=wide.split('/').some(r=>/[WD]/.test(r)&&/[TCAL]/.test(r));
  const order=[...new Set(phone.replace(/[./]/g,''))].join('');
  const lead=order[0].replace(/[WD]/,'W').replace(/[TCA]/,'T');
  (layouts[part]??=[]).push({id,scale,side,lead,order});
}

export function composition(parts,source,seed=0) {
  const basis=source+' '+seed;
  let x=0x811c9dc5;
  for (const c of basis) x=Math.imul(x^c.charCodeAt(0),0x01000193);
  const next=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296};
  let best,score=Infinity;
  for(let i=0;i<32&&score;i++){
    let cost=0,last,second,third;
    const run=parts.map(p=>{
      const options=layouts[p.part];
      if(!options)return {...p};
      const pick=options[Math.floor(next()*options.length)];
      // Check the seam between sections even if their first rows differ.
      if(last?.id===pick.id)cost+=6;
      if(last?.order===pick.order)cost+=24;
      if(/[TLC]/.test(pick.order[0])&&last?.order.endsWith(pick.order[0]))cost+=4;
      if(last?.order.includes('L')&&p.part==='finish'&&pick.order.includes('L'))cost+=2;
      if(second){
        if(pick.side&&last.side&&second.side)cost+=4;
        if(pick.scale===last.scale&&pick.scale===second.scale)cost+=3;
        if(pick.lead===last.lead&&pick.lead===second.lead)cost+=(third?.lead===pick.lead?5:1);
      }
      third=second;second=last;last=pick;
      return {...p,pattern:pick.id,mirror:next()>.5&&!['rows','aside','finish'].includes(p.part)};
    });
    if(cost<score){score=cost;best=run;}
  }
  return best;
}

// Serialized into the editor too. Notes are only written to plain text.
// HTML and CSS are built entirely from the library's named patterns.
export function pageFiles(book,patterns,joined) {
  const {kind,steps}=book;
  const intro=kind==='dashboard'?
    'Same task. Keep controls and focus in place.':
    'Private. Keep the changes of scale. Group terms with choices. Skip filler.';
  const words=[intro,'',book.turn,
    book.scene?'Try '+book.scene+' in “'+steps[book.target].label+'”. See scene.html. Use your own art.':
    book.carry?'See carry.html. Fill carry-template.html. Mark text and actions with data-carry-keep. Keep stills for tight spaces.':
    book.ink?'Use the drawing for motion.':
    'Try the '+book.move+' in “'+steps[book.target].label+'”. Pivot on the subject. Keep a still.',''];
  if(book.views)words.push(book.views+' total views including the opening. Use results or drawings elsewhere.','');
  if(joined){
    words.push('Use the assembled body.html once. '+joined.head,'');
    if(book.seam)words.push(book.light,'');
    if(joined.light>0)words.push('Light on '+(joined.light===joined.to?'piece-'+(joined.light+1):
      'pieces '+(joined.light+1)+' and '+(joined.to+1))+'. '+book.light.split(' Use surface-')[0]+' Check contrast.','');
  }else if(book.light)words.push(book.light,'');
  const group=steps.filter(s=>s.linked);
  if((!joined||joined.group)&&book.chapter&&group.length>1&&steps.indexOf(group.at(-1))-steps.indexOf(group[0])===group.length-1){
    words.push('Join '+group.map(s=>s.label).join(' + ')+' on one surface. '+book.thread,
      joined?.group?'Linked. See chapter.html.':'See chapter.html. Replace their grids with chapter-template.html outside .ts-flow. Link chapter.css and defer chapter.js.','');
  }
  const slots={
    T:['heading','h2','Only if needed'],
    C:['context','p','Only what the work cannot show'],
    W:['work','div','Working example or result'],
    D:['other','div','Only a real difference'],
    L:['records','div','List or table in reading order'],
    A:['action','div','The control or next step and any conditions']
  };
  const page=kind==='dashboard'?'One working surface. Change the state in place.':'After the opening. Remove unused slots and adjust the areas to fit.';
  const body=['<!-- '+page+' -->'];
  const styles=[],pieces=[];
  const root='.ts-flow';
  const narrow=[],tight=[];
  if(kind!=='dashboard') {
    body.push('<div class="ts-flow">');
    styles.push(`.ts-flow {
  --side: clamp(1.25rem, 4vw, 6rem);
  --gap: clamp(1rem, 1.8vw, 2.25rem);
}
:is(.ts-flow, .ts-flow *)[hidden]:not([hidden="until-found" i]) { display: none !important; }
.ts-flow > * {
  box-sizing: border-box;
  display: grid;
  padding-inline: var(--side);
  gap: var(--gap);
  align-items: center;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  overflow-wrap: anywhere;
}
.ts-flow > * > * { min-inline-size: 0; margin: 0; }
:where(.ts-flow :is(img, svg, video, canvas)) { display: block; max-inline-size: 100%; block-size: auto; object-fit: contain; }
.ts-flow > * > .context { max-inline-size: 45ch; line-height: 1.45; }
.ts-flow > * > .heading {
  font-size: clamp(1.5rem, 2.85vw, 3.6rem);
  line-height: 1.05;
  text-wrap: balance;
}`);
    for(const [name] of Object.values(slots)) styles.push(root+' > * > .'+name+' { grid-area: '+name+'; }');
  }
  const areas=s=>s.split('/').map(row=>'"'+[...row].map(c=>c==='.'?c:slots[c][0]).join(' ')+'"').join(' ');
  for(const [i,step] of steps.entries()){
    if(!step.pattern){
      words.push(step.label,step.proof,'');
      continue;
    }
    if(!Object.hasOwn(patterns,step.pattern)) throw Error('Unknown section layout.');
    const [part,guide,grid,small]=patterns[step.pattern];
    const end=!joined&&i===book.target&&(book.closing||book.inset);
    const advice=end?end+' Replace this grid with scene-template.html outside .ts-flow.':guide;
    const wide=step.mirror?grid.split('/').map(r=>[...r].reverse().join('')).join('/'):grid;
    const cls='piece-'+(i+1);
    const placement=joined?.use[i];
    words.push(step.label+' ('+cls+')',step.proof,placement||advice,'');
    if(placement)continue;
    const start=body.length;
    const order=[...new Set(small.replace(/[./]/g,''))];
    const tag=order.includes('T')?'section':'div';
    body.push('  <!-- '+advice+' -->','  <'+tag+' class="'+cls+'">');
    for(const slot of order) {
      const [name,element,hint]=slots[slot];
      const note=!end&&book.scene&&i===book.target&&slot==='W'?'Insert scene-template.html':hint;
      body.push('    <'+element+' class="'+name+'"><!-- '+note+' --></'+element+'>');
    }
    body.push('  </'+tag+'>','');
    if(joined)pieces[i]=body.slice(start,-1).join('\n');
    const space=part==='aside'||part==='finish'?'clamp(3rem, 6vw, 7rem)':
      part==='detail'||part==='rows'?'clamp(2rem, 4vw, 5rem)':'clamp(2.5rem, 5vw, 7rem)';
    const extras=step.pattern==='sweep'?'\n  padding-inline: 0;':
      step.pattern==='facingPage'?'\n  align-items: end;':
      part==='rows'||part==='work'?'\n  align-items: start;':'';
    styles.push(root+' > .'+cls+' {\n  margin-block-start: '+space+';\n  grid-template-areas: '+areas(wide)+';'+extras+'\n}');
    // The image spans two tracks. Keep a short title, note or action near its partner.
    const meet={inspector:'TA',gutter:'TC',return:'CA',lens:'DC',proof:'TC',match:'WC'}[step.pattern];
    if(meet){
      const on=root+' > .'+cls+' > .';
      tight.push('  '+on+slots[meet[0]][0]+' { align-self: end; }','  '+on+slots[meet[1]][0]+' { align-self: start; }');
    }
    const cols=small.split('/')[0].length;
    narrow.push('  '+root+' > .'+cls+' { grid-template-columns: repeat('+cols+', minmax(0, 1fr)); grid-template-areas: '+areas(small)+'; }');
  }
  const end=pageFinish(book);
  if(kind!=='dashboard') {
    body.push('</div>');
    if(end){body.push(end.tail);styles.push(end.css);words.push(end.guide)}
    if(tight.length)styles.push('@media (width > 760px) {',...tight,'}');
    styles.push('@media (max-width: 760px) {',...narrow,'}');
  }
  return {...(joined&&{pieces,tail:end?.tail}),text:words.join('\n'),html:body.join('\n')+'\n',css:styles.join('\n')+'\n'};
}
