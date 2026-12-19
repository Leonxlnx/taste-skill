// Layouts for the middle and end of a page. An opening belongs to --start.
// No generated public text. Each row says how a piece of evidence is viewed.
import './help.mjs';

export const patterns = {
  offset:['wide','Inset the title.','.TTT../.WWWWW','.TTT/WWWW'],
  sweep:['wide','Full bleed with inset caption.','WWWWWW/.CCC..','WWWWWW/.CCCC.'],
  plate:['wide','Keep all four edges.','.WWWW.','W'],
  strand:['wide','Let the name overhang.','WWWWW./...TTT','WWW./TTTT'],
  inlay:['edge','Place a study beside its result.','TT..DD/WWWWDD','TTT/WWW/.DD'],
  margin:['edge','Put the note at the edge.','..TTTT/CCWWWW','T/W/C'],
  diagonal:['edge','Cross the page from small to large.','DD.CCC/.WWWWW','DD../CCCC/WWWW'],
  match:['edge','Let the views touch.','WWDDD./CCDDD.','WWDD/CCCC'],
  facing:['pair','Use one scale and heading.','.TTTT./WWWDDD','TT/WD'],
  hinge:['pair','Caption each side at the seam.','WWWDDD/.CCEE.','W/C/D/E'],
  proof:['pair','Compare on one axis.','WWWTTT/WWWCCC/DDDCCC','T/W/D/C'],
  interval:['pair','Space two equal views apart.','WW..DD/CC..EE','WWW./CCC./.DDD/.EEE'],
  lens:['detail','Include the whole for scale.','WWWWDD/WWWWCC','WWWW/DDD./CCCC'],
  specimen:['detail','Line up detail and caption.','..WWW./..CCC.','WWW./CCC.'],
  footnote:['detail','Enlarge a detail below its source.','...DD./WWWWWW/..CCC.','..DD/WWWW/CCCC'],
  centerfold:['detail','Enlarge for reading. Put the fact below.','.WWWW./..CCCC','W/C'],
  marginNote:['aside','Inset one answer.','..TTT./..CCC.','TTTT/CCC.'],
  aside:['aside','Show a small example.','WW.CCC','CCC/.WW'],
  contrast:['aside','Pair a heading with one fact.','TTT.CC','T/C'],
  voice:['aside','Offset the answer under its heading.','TTTTT./...CCC','TTTT/.CCC'],
  surface:['work','Put the control below the result.','.WWWW./.AAA..','W/A'],
  inspector:['work','Move the action below on mobile.','WWW.TT/WWW.AA','T/W/A'],
  bench:['work','Use full width. Inset the action.','TTT.../WWWWWW/...AAA','TTTT/WWWW/.AAA'],
  console:['work','Put title and action below.','WWWWW./TTT.AA','W/T/A'],
  gutter:['spread','Face the work with its story.','TT.WWW/CC.WWW','T/W/C'],
  facingPage:['spread','Align the bottom edges.','WWW.../WWW.DD/WWW.CC','WWW/.DD/.CC'],
  step:['spread','Move from corner to corner.','DD.WWW/...WWW/...CCC','DD./WWW/CCC'],
  rise:['spread','Stagger prints. Caption the larger.','WWWW../WWWWDD/..CCDD','WWW./CCC./..DD'],
  contents:['rows','Leave the heading beside the list.','TT.LLL','T/L'],
  ledger:['rows','Use full width for comparison.','.TTT../LLLLLL','TTT./LLLL'],
  reading:['rows','Keep names and facts together.','.LLLL.','L'],
  entries:['rows','Start the list under the last word.','TTTT../..LLLL','TTTT/LLLL'],
  shelf:['shelf','Show the set, then the choice.','LLLLLL/..WWWW','L/W'],
  index:['shelf','Keep names by the selection.','WWWWLL','W/L'],
  strip:['shelf','Name the selection below.','LLLLLL/CCC...','L/C'],
  stack:['shelf','Preview a choice above the set.','.WWCCC/LLLLLL','WW./CCC/LLL'],
  close:['finish','Keep terms by the action.','CCC.AA','C/A'],
  receipt:['finish','Stack review and action.','TT.LLL/...AAA','T/L/A'],
  return:['finish','Keep the chosen item in view.','WW.CCC/WW.AAA','WW./CCC/AAA'],
  signature:['finish','Keep the last heading and action close.','.TTTTT/.CCC../.AAA..','T/C/A']
};

// Draw whole pages. Compare the image span and neighbors at both sizes.
const layouts=Object.create(null);
for(const [id,[part,,wide,phone]] of Object.entries(patterns)) {
  const scale=Math.max(...Array.from(wide.matchAll(/W+|D+/g),m=>m[0].length),0);
  const side=wide.split('/').some(r=>/[WD]/.test(r)&&/[TCEAL]/.test(r));
  const order=[...new Set(phone.replace(/[./]/g,''))].join('');
  const lead=order[0].replace(/[WD]/,'W').replace(/[TCEA]/,'T');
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
      if(last?.order===pick.order)cost+=3;
      if(/[TLC]/.test(pick.order[0])&&last?.order.endsWith(pick.order[0]))cost+=4;
      if(last?.order.includes('L')&&p.part==='finish'&&pick.order.includes('L'))cost+=2;
      if(second){
        if(pick.side&&last.side&&second.side)cost+=4;
        if(pick.scale===last.scale&&pick.scale===second.scale)cost+=3;
        if(pick.lead===last.lead&&pick.lead===second.lead)cost+=(third?.lead===pick.lead?5:1);
      }
      third=second;second=last;last=pick;
      return {...p,pattern:pick.id,mirror:next()>.5};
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
    'Check these states on the same task surface. Keep controls and focus in context.':
    'Use these as editing notes. Replace unsupported steps with real evidence. Keep these notes off the page.';
  const words=[intro,'',book.turn,
    book.scene?'Try '+book.scene+' in “'+steps[book.target].label+'”. Preview scene.html. Use your own work.':
    book.carry?'Move one picture between sections. See carry.html. Fill carry-template.html with your own art. Mark text and actions with data-carry-keep. If space runs out, keep the stills.':
    'Try the '+book.move+' transition in “'+book.steps[book.target].label+'”. Set the pivot on the subject and keep a complete still.',''];
  if(joined){
    words.push('Use the assembled body.html once. '+joined.head,'');
    if(joined.light>0)words.push('Light on '+(joined.light===joined.to?'piece-'+(joined.light+1):
      'pieces '+(joined.light+1)+' and '+(joined.to+1))+'. '+book.light.split(' Use surface-')[0]+' Check contrast.','');
  }else if(book.light)words.push(book.light,'');
  const group=steps.filter(s=>s.linked);
  if((!joined||joined.group)&&book.chapter&&group.length>1&&steps.indexOf(group.at(-1))-steps.indexOf(group[0])===group.length-1){
    words.push('Join '+group.map(s=>s.label).join(' + ')+' on one surface. '+book.thread,
      joined?.group?'Preview chapter.html. The sections are already linked.':'See chapter.html. Replace their grids with chapter-template.html outside .ts-flow. Link chapter.css and defer chapter.js.','');
  }
  const slots={
    T:['heading','h2','Name this part in ordinary words if it needs a heading'],
    C:['context','p','One useful fact or a caption'],
    E:['second','p','Matching caption for the second view'],
    W:['work','div','The real example or result'],
    D:['other','div','The second example or full view'],
    L:['records','div','Actual series, list or table in reading order'],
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
.ts-flow > * > :is(.context, .second) { max-inline-size: 45ch; line-height: 1.45; }
.ts-flow > * > .heading {
  font-size: clamp(1.5rem, 3.2vw, 4rem);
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
    const space=part==='aside'||part==='finish'?'clamp(4rem, 11vw, 13rem)':
      part==='detail'||part==='rows'?'clamp(2rem, 4vw, 5rem)':'clamp(3rem, 7vw, 8rem)';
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
  if(kind!=='dashboard') {
    body.push('</div>');
    if(tight.length)styles.push('@media (width > 760px) {',...tight,'}');
    styles.push('@media (max-width: 760px) {',...narrow,'}');
  }
  return {...(joined&&{pieces}),text:words.join('\n'),html:body.join('\n')+'\n',css:styles.join('\n')+'\n'};
}
