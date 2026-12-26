// Layouts for the middle and end of a page. An opening belongs to --start.
// No generated public text. Each row says how a piece of evidence is viewed.
import './help.mjs';
import { renderTiles } from './bento-grid.mjs';
import { pageFinish } from './page-finish.mjs';

export const patterns = {
  bento:['bento','Real views in bento.mjs.','TTTTTT/WWWWWW','T/W'],
  offset:['wide','Align title and wide view.','TTTTTT/WWWWWW','T/W'],
  sweep:['wide','Bleed both edges. Inset the fact.','WWWWWW/.CCCC.','WWWWWW/.CCCC.'],
  plate:['wide','Full width result.','WWWWWW','W'],
  strand:['wide','Name below the view.','.WWWW./.TTTT.','W/T'],
  inlay:['edge','Tall detail beside title and result.','TT..DD/WWWWDD','TTT/WWW/.DD'],
  margin:['edge','Align name with lower edge.','TTWWWW','T/W'],
  diagonal:['edge','Pair detail and fact above the view.','DDDCCC/WWWWWW','DDD/CCC/WWW'],
  match:['edge','Join unequal views.','WWDDDD/CCDDDD','WWDD/CCCC'],
  facing:['pair','Align title with the pair.','TTTT../WWWDDD','TT/WD'],
  hinge:['pair','Compare at one scale.','WWWDDD/..CC..','W/D/C'],
  proof:['pair','State one difference.','TTTTTT/WWWDDD/CCCC..','T/W/D/C'],
  interval:['pair','Center a pair at one scale.','.WWDD.','WW./.DD'],
  lens:['detail','Detail and note beside the whole.','WWWDDD/WWWCCC','WWWW/DDDD/CCCC'],
  specimen:['detail','One detail at reading size.','.WWWW.','W'],
  footnote:['detail','Align the object and detail at the base.','WWWWDD','WWWW/.DDD'],
  centerfold:['detail','Lead with the finding.','.CCCC./.WWWW.','C/W'],
  marginNote:['aside','Inset one fact.','WWWWWW/.CCCC.','W/C'],
  aside:['aside','Small sample beside text.','.WWCC.','CCC/.W.'],
  contrast:['aside','Balance result and text.','WWWCCC','WWWW/.CCC'],
  voice:['aside','Lead into the work.','.CCCC./WWWWWW','C/W'],
  surface:['work','Control below result.','.WWWW./.AAAA.','W/A'],
  inspector:['work','Put control by result.','WWWWTT/WWWWAA','T/A/W'],
  bench:['work','Wide demo between title and controls.','TTTT../WWWWWW/AAAAAA','T/W/A'],
  console:['work','Full result. Heading and controls below.','WWWWWW/TTTAAA','W/T/A'],
  gutter:['spread','Face one view with one passage.','TTWWWW/CCWWWW','T/W/C'],
  facingPage:['spread','Name the detail beside the work.','WWWTTT/WWWDDD','W/T/D'],
  step:['spread','Keep detail and note together.','DDWWWW/CCWWWW','D/W/C'],
  rise:['spread','Join equal frames on the horizon.','WWWDDD','W/D'],
  contents:['rows','Group by spacing.','TTTTTT/LLLLLL','T/L'],
  ledger:['rows','Align related values.','.TTTT./.LLLL.','TTTTT./LLLLLL'],
  reading:['rows','Bring related facts close together.','.LLLL.','L'],
  entries:['rows','Group entries with their action.','.LLLL./.AAAA.','L/A'],
  shelf:['shelf','Change the view on selection.','.LLLL./WWWWWW','L/W'],
  index:['shelf','Choices beside a large view.','WWWWLL','W/L'],
  strip:['shelf','Spread options. Name a difference.','LLLLLL/CCCC..','L/C'],
  stack:['shelf','Preview above related choices.','WWWCCC/LLLLLL','WW./CCC/LLL'],
  close:['finish','Center terms beside the action.','.CCAA.','C/A'],
  receipt:['finish','Stack title, outcome and action.','.TTTT./.LLLL./.AAAA.','T/L/A'],
  return:['finish','Keep choice beside next step.','WWWCCC/WWWAAA','W/C/A'],
  signature:['finish','Action below one short passage.','.TTTT./.CCCC./.AAAA.','T/C/A']
};

// Draw whole pages. Compare the image span and neighbors at both sizes.
const layouts=Object.create(null);
for(const [id,[part,,wide,phone]] of Object.entries(patterns)) {
  const scale=Math.max(...Array.from(wide.matchAll(/W+|D+/g),m=>m[0].length),0);
  const side=wide.split('/').some(r=>/[WD]/.test(r)&&/[TCAL]/.test(r));
  const order=[...new Set(phone.replace(/[./]/g,''))].join('');
  const rhythm=order.replace(/[WD]+/g,'W').replace(/[TC]/g,'T');
  (layouts[part]??=[]).push({id,scale,side,lead:rhythm[0],order,rhythm,full:wide.includes('LLLLLL')});
}

export function composition(parts,source,seed=0) {
  const basis=source+' '+seed;
  let x=0x811c9dc5;
  for (const c of basis) x=Math.imul(x^c.charCodeAt(0),0x01000193);
  const next=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296};
  let best,score=Infinity;
  // Compare complete runs so a change of scale works with the next phone lead too.
  for(let i=0;i<48&&score;i++){
    let cost=0,last,second,third,full=false;
    const seen=new Set();
    const run=parts.map(p=>{
      const options=layouts[p.part];
      if(!options)return {...p};
      const pick=options[Math.floor(next()*options.length)];
      // Check the seam between sections even if their first rows differ.
      if(seen.has(pick.id))cost+=4;
      seen.add(pick.id);
      if(full&&pick.full)cost+=24;
      full||=pick.full;
      if(last?.rhythm===pick.rhythm)cost+=24;
      if(last?.id===pick.id)cost+=6;
      if(last?.order===pick.order)cost+=24;
      if(last?.rhythm.endsWith('T')&&pick.lead==='T')cost+=20;
      if(last?.order.endsWith('T')&&pick.order[0]==='T')cost+=9;
      if(pick.lead==='L'&&last?.order.endsWith('L'))cost+=4;
      if(last?.order.includes('L')&&p.part==='finish'&&pick.order.includes('L'))cost+=6;
      if(second){
        if([pick,last,second].every(p=>p.order.includes('C')))cost+=24;
        if(pick.side&&last.side&&second.side)cost+=24;
        if(pick.scale===last.scale&&pick.scale===second.scale)cost+=22;
        if(pick.lead===last.lead&&pick.lead===second.lead)cost+=(third?.lead===pick.lead?24:1);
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
    'Keep controls and focus in place.':
    'Private. Keep this order unless specified. Group terms with choices.';
  const group=steps.filter(s=>s.linked);
  const paired=(!joined||joined.group)&&book.chapter&&group.length>1&&steps.indexOf(group.at(-1))-steps.indexOf(group[0])===group.length-1;
  const words=[intro,'',book.turn,
    book.calm?'Only animate replies to input. Skip the transition files.':book.still?'Keep the page still. Skip the transition files.':
    book.scene?'Try '+book.scene+' in “'+steps[book.target].label+'”. See scene.html. Use your own art.':
    book.carry?'See carry.html. In carry-template.html mark text and actions with data-carry-keep. Keep a still.':
    book.ink?'Animate the drawing.':
    paired&&steps[book.target]?.linked?'Use chapter.html here. Keep transition.html as an alternative.':
    'Try the '+book.move+' in “'+steps[book.target].label+'”. Pivot on the subject. Keep a still.',''];
  if(book.action)words.push('Adapt the action to the brief. '+book.action,'');
  const route=book.series;
  const art=steps.filter(s=>!['rows','aside','finish'].includes(s.part)&&!['Rights','Terms','Access','Day','Arrival','Plan','Price','Fees','Rates'].includes(s.label));
  const hosts=art.length?art:steps;
  if(route)words.push('Follow '+route.thread+' through the site. Keep the chosen subject. '+
    (route.show?'Connect changes. Hold results. See stage.html. Use Stage.tsx or stage-run.mjs + stage.css for short runs. Build real actions.':'Use only where helpful.')+' Skip conflicts and redundant demos.','');
  if(book.views)words.push(book.views+' views including the opening. Reuse a detail or show results.','');
  if(joined){
    words.push('Use body.html once. '+joined.head,'');
    if(book.seam)words.push(book.light,'');
    if(joined.light>0)words.push('Light on '+(joined.light===joined.to?'piece-'+(joined.light+1):
      'pieces '+(joined.light+1)+' and '+(joined.to+1))+'. '+book.light.split(' Use surface-')[0]+' Check contrast.','');
  }else if(book.light)words.push(book.light,'');
  if(paired){
    const count=steps.length-group.length+1;
    if(!book.custom&&count<8)words.push(count+' sections with this sequence. Honor shorter briefs. For eight, answer open questions or separate these views. Skip filler.','');
    words.push('Join '+group.map(s=>s.label).join(' + ')+' on one surface. '+book.thread,
      joined?.group?'See chapter.html.':'See chapter.html. Replace their grids with chapter-template.html outside .ts-flow. Link chapter.css and defer chapter.js.','');
  }
  const slots={
    T:['heading','h2','One fact or name'],
    C:['context','p','Only if it changes the choice'],
    W:['work','div','Actual example or result'],
    D:['other','div','Only a real difference'],
    L:['records','div','Group links in nav or values in a table. Use gaps, skip ruled rows'],
    A:['action','div','The control or next step and any conditions']
  };
  const page=kind==='dashboard'?'Update one surface in place.':'After opening. Trim slots and grid.';
  const body=['<!-- '+page+' -->'];
  const styles=[],pieces=[],preview=[];
  if(book.ground){styles.push(book.ground.css);words.push(book.ground.hint,'')}
  const root='.ts-flow';
  const narrow=[],tight=[];
  if(kind!=='dashboard') {
    body.push('<div class="ts-flow">');
    styles.push(`.ts-flow {
  --side: clamp(min(1.25rem, 5vw), 4vw, 6rem);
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
:where(.ts-flow > * > :is(.work, .other) > :is(img, video):only-child, .ts-flow > * > :is(.work, .other) > picture:only-child > img) { inline-size: 100%; }
:where(.ts-flow > * > .action > :is(button, a)) {
  display: inline-block;
  align-content: center;
  box-sizing: border-box;
  min-block-size: 2.75rem;
  max-inline-size: 100%;
  font: inherit;
}
.ts-flow > * > .context { max-inline-size: 42ch; font-size: clamp(1rem, 1.35vw, 1.5rem); line-height: 1.45; }
.ts-flow > * > .heading {
  font-size: clamp(1.5rem, 2.85vw, 3.6rem);
  line-height: 1.05;
  text-wrap: balance;
  hyphens: auto;
}`);
    if(steps.some(s=>patterns[s.pattern]?.[2]?.includes('L')))styles.push(`
:where(.ts-flow > * > .records > nav) {
  display: grid;
  place-items: start;
  grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr));
  gap: .75rem var(--gap);
  font-size: clamp(1.125rem, 1.8vw, 2rem);
}
:where(.ts-flow > * > .records:has(> table)) { overflow-x: auto; }
:where(.ts-flow > * > .records > table) {
  overflow-wrap: normal;
  hyphens: auto;
  border-collapse: collapse;
  inline-size: 100%;
  font-variant-numeric: tabular-nums;
}
:where(.ts-flow > * > .records > table > * > tr > :is(th,td)) {
  text-align: start;
  vertical-align: baseline;
  padding: .65em 0;
}
:where(.ts-flow > * > .records > table > * > tr > :not(:first-child)) {
  padding-inline-start: clamp(.35rem, 1.75vw, 2.5rem);
}`);
    for(const [name] of Object.values(slots)) styles.push(root+' > * > .'+name+' { grid-area: '+name+'; }');
  }
  const areas=s=>s.split('/').map(row=>'"'+[...row].map(c=>c==='.'?c:slots[c][0]).join(' ')+'"').join(' ');
  for(const [i,step] of steps.entries()){
    // Assign in the current reading order, including after edits.
    const at=hosts.indexOf(step),size=route?.cues.length/hosts.length;
    const changes=at<0?[]:route?.cues.slice(Math.round(at*size),Math.round((at+1)*size))||[];
    const notes=changes.length?[changes.join(' '),'']:[''];
    if(!step.pattern){
      words.push(step.label,step.proof,...notes);
      continue;
    }
    if(!Object.hasOwn(patterns,step.pattern)) throw Error('Unknown section layout.');
    const [part,guide,grid,small,css]=patterns[step.pattern];
    const end=!joined&&i===book.target&&(book.closing||book.inset);
    const advice=end?end+' Replace this grid with scene-template.html outside .ts-flow.':guide;
    const wide=step.mirror?grid.split('/').map(r=>[...r].reverse().join('')).join('/'):grid;
    const cls='piece-'+(i+1);
    const placement=joined?.use[i];
    const order=[...new Set(small.replace(/[./]/g,''))];
    // Match the reading order. Omit grids replaced by scenes.
    const line=placement||end?'':cls+'  '+order.map(k=>slots[k][0]).join(' + ');
    words.push(step.label+' ('+cls+')',step.proof,placement||advice,...notes);
    if(placement)continue;
    if(line)preview.push(line);
    const tiles=step.pattern==='bento'&&renderTiles(step.tiles,[],step.mirror,false,String(i));
    if(tiles)styles.push(tiles.css);
    const start=body.length;
    const tag=order.includes('T')?'section':'div';
    body.push('  <!-- '+advice+' -->','  <'+tag+' class="'+cls+'">');
    for(const slot of order) {
      const [name,element,hint]=slots[slot];
      const note=!end&&book.scene&&i===book.target&&slot==='W'?'Insert scene-template.html':hint;
      const inside=tiles&&slot==='W'?'\n'+tiles.html.trimEnd().replace(/^/gm,'      ')+'\n    ':'<!-- '+note+' -->';
      body.push('    <'+element+' class="'+name+'">'+inside+'</'+element+'>');
    }
    body.push('  </'+tag+'>','');
    if(joined)pieces[i]=body.slice(start,-1).join('\n');
    const space=part==='finish'?'clamp(5rem, 10vw, 11rem)':
      part==='detail'||part==='aside'?'clamp(3.5rem, 6vw, 7rem)':'clamp(4.5rem, 8vw, 9rem)';
    const extras=step.pattern==='sweep'?'\n  padding-inline: 0;':
      ['margin','footnote'].includes(step.pattern)?'\n  align-items: end;':
      part==='rows'||part==='work'?'\n  align-items: start;':'';
    styles.push(root+' > .'+cls+' {\n  margin-block-start: '+space+';\n  grid-template-areas: '+areas(wide)+';'+extras+'\n}');
    if(css)styles.push(css.replaceAll('&',root+' > .'+cls));
    if(step.pattern==='rise'){
      const photo=name=>':has(> .'+name+' > :is(img,picture):only-child)';
      styles.push(root+' > .'+cls+photo('work')+photo('other')+' { padding-inline: 0; gap: 0; align-items: end; }');
    }
    // The image spans two tracks. Keep a short title, note or action near its partner.
    const meet={inspector:'TA',gutter:'TC',return:'CA',lens:'DC',match:'WC',facingPage:'TD',step:'DC'}[step.pattern];
    if(meet){
      const on=root+' > .'+cls+' > .';
      tight.push('  '+on+slots[meet[0]][0]+' { margin-block-start: auto; }','  '+on+slots[meet[1]][0]+' { margin-block-end: auto; }');
    }
    const cols=small.split('/')[0].length;
    narrow.push('  '+root+' > .'+cls+' { grid-template-columns: repeat('+cols+', minmax(0, 1fr)); grid-template-areas: '+areas(small)+'; }');
  }
  const end=pageFinish(book);
  if(kind!=='dashboard') {
    body.push('</div>');
    if(end){body.push(end.tail);styles.push(end.css);words.push(end.guide)}
    if(tight.length)styles.push('@media (width > 47.5em) {',...tight,'}');
    styles.push('@media (max-width: 47.5em) {',...narrow,'}');
  }
  return {preview,...(joined&&{pieces,tail:end?.tail}),text:words.join('\n'),html:body.join('\n')+'\n',css:styles.join('\n')+'\n'};
}
