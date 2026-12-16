// Layouts for the middle and end of a page. An opening belongs to --start.
// No generated public text. Each row says how a piece of evidence is viewed.
import './help.mjs';

export const patterns = {
  sweep:['wide','Full width, with a short note beneath one edge.','WWWWWW/.CC...','W/C'],
  offset:['wide','Take the example nearly to the edge. Step its title in.','.TT.../.WWWWW','.T/WW'],
  plate:['wide','One complete plate with room to see all four edges.','.WWWW.','W'],
  inlay:['edge','Use an inset example beside a larger answer at its point of use.','TT..DD/WWWWDD','T/W/D'],
  margin:['edge','Keep the main step and its result on one baseline.','..TTTT/CCWWWW','T/W/C'],
  facing:['pair','Compare at equal scale with one shared heading.','.TTTT./WWWDDD','TT/WD'],
  hinge:['pair','Match the shared edge and align both captions to it.','WWWDDD/.CCEE.','W/C/D/E'],
  proof:['pair','Lead with the reference. Stack the two views around a common axis.','WWW.TT/WWWCCC/DDDCCC','T/W/D/C'],
  lens:['detail','Keep the whole in a small inset beside one large detail.','WWWW.D/WWWW.C','WW/DC'],
  specimen:['detail','Bring the detail to reading size. Allow its caption to sit very close.','..WWW./..CCC.','W/C'],
  marginNote:['aside','Start one short answer deep inside the page.','..TTT./..CCC.','T/C'],
  aside:['aside','Align a piece of evidence with the middle of a short answer.','WW.CCC','C/W'],
  contrast:['aside','Match a small heading to a single larger fact.','.T.CCC','T/C'],
  surface:['work','Use the available width. Put the control directly under the working result.','.WWWW./.AAA..','W/A'],
  inspector:['work','Put the action beside the preview and below it on a phone.','WWW.TT/WWW.AA','T/W/A'],
  bench:['work','Show a whole working area, then one tight action row.','TTT.../WWWWWW/...AAA','T/W/A'],
  gutter:['spread','Let the large work occupy one leaf and the account of it the other.','TT.WWW/CC.WWW','T/W/C'],
  facingPage:['spread','Align the foot of the smaller work with its larger neighbor.','WWW.../WWW.DD/WWW.CC','W/D/C'],
  step:['spread','Start at the top corner and end at the opposite lower edge.','DD.WWW/...WWW/...CCC','D/W/C'],
  contents:['rows','Give names and values a common baseline. Keep the title outside the list.','TT.LLL','T/L'],
  ledger:['rows','Use the full width for comparison with a short heading above.','.TT.../LLLLLL','T/L'],
  reading:['rows','Keep names close to their facts in a reading column.','.LLLL.','L'],
  shelf:['shelf','A single ordered group with a selected example below.','LLLLLL/..WWWW','L/W'],
  index:['shelf','Use one lead selection and a quieter list by name.','WWWWLL','W/L'],
  strip:['shelf','Hold a single baseline for the range and name the active item below.','LLLLLL/CCC...','L/C'],
  close:['finish','Give the final action breathing room beside its conditions.','.CCC.A','C/A'],
  receipt:['finish','Keep the review and the action in the same column.','TT.LLL/...AAA','T/L/A'],
  return:['finish','Refer back to the chosen item as the next step comes into view.','WW.CCC/WW.AAA','W/C/A']
};

export function composition(parts,source,seed=0) {
  const basis=source+' '+seed;
  let x=0x811c9dc5;
  for (const c of basis) x=Math.imul(x^c.charCodeAt(0),0x01000193);
  const next=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296};
  let previous='';
  return parts.map(p=>{
    const options=Object.keys(patterns).filter(key=>patterns[key][0]===p.part);
    if(!options.length) return {...p};
    const preferred=options.filter(key=>!previous||!patterns[key][2].startsWith(previous));
    const set=preferred.length?preferred:options;
    const pattern=set[Math.floor(next()*set.length)];
    const mirror=next()>.5;
    previous=patterns[pattern][2].split('/')[0];
    return {...p,pattern,mirror};
  });
}

// Serialized into the editor too. Notes are only written to plain text.
// HTML and CSS are built entirely from the library's named patterns.
export function pageFiles(book,patterns) {
  const {kind,steps}=book;
  const intro=kind==='dashboard'?
    'Check these states on the same task surface. Keep controls and focus in context.':
    'Use these as editing notes. Replace unsupported steps with real evidence. Keep these notes off the page.';
  const words=[intro,'',book.turn,
    book.carry?'Move one picture between sections. See carry.html. Fill carry-template.html with your own art. Mark text and actions with data-carry-keep. If space runs out, keep the stills.':
    'Try the '+book.move+' transition in “'+book.steps[book.target].label+'”. Set the pivot on the subject and keep a complete still.',''];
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
  const styles=[];
  const root='.ts-flow';
  const narrow=[];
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
    const [part,advice,grid,small]=patterns[step.pattern];
    const wide=step.mirror?grid.split('/').map(r=>[...r].reverse().join('')).join('/'):grid;
    const cls='piece-'+(i+1);
    words.push(step.label+' ('+cls+')',step.proof,advice,'');
    const order=[...new Set(small.replace(/[./]/g,''))];
    const tag=order.includes('T')?'section':'div';
    body.push('  <!-- '+advice+' -->','  <'+tag+' class="'+cls+'">');
    for(const slot of order) {
      const [name,element,note]=slots[slot];
      body.push('    <'+element+' class="'+name+'"><!-- '+note+' --></'+element+'>');
    }
    body.push('  </'+tag+'>','');
    const space=part==='aside'||part==='finish'?'clamp(4rem, 11vw, 13rem)':
      part==='detail'||part==='rows'?'clamp(2rem, 4vw, 5rem)':'clamp(3rem, 7vw, 8rem)';
    const extras=step.pattern==='sweep'?'\n  padding-inline: 0;':
      step.pattern==='facingPage'?'\n  align-items: end;':
      part==='rows'||part==='work'?'\n  align-items: start;':'';
    styles.push(root+' > .'+cls+' {\n  margin-block-start: '+space+';\n  grid-template-areas: '+areas(wide)+';'+extras+'\n}');
    const cols=small.split('/')[0].length;
    narrow.push('  '+root+' > .'+cls+' { grid-template-columns: repeat('+cols+', minmax(0, 1fr)); grid-template-areas: '+areas(small)+'; }');
  }
  if(kind!=='dashboard') {
    body.push('</div>');
    styles.push('@media (max-width: 760px) {',...narrow,'}');
  }
  return {text:words.join('\n'),html:body.join('\n')+'\n',css:styles.join('\n')+'\n'};
}
