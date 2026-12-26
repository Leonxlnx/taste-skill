// Link an actual pair of views to one unclaimed work slot. The optional
// study contains local examples for developers, never the visitor's copy.
import { hash } from '../../scripts/lib/style-random.mjs';

// Each triple names the two React expressions, the registration point and
// the most useful places for it in the chosen reading order.
const jobs = [
  ['Change Proposal Decision Preview','Scope Request Proposal Checks Preview','original revision','Keep the unchanged part in register. End on the current edit.'],
  ['Answer Claim Passage Context','Conflict Scope Passage Context Question','excerpt otherExcerpt','Show the two actual source details. Both citations stay in reach.'],
  ['Moment Impact Take Room','Impact Take Layer Scene Method Room','contact release','Take the frame at contact and the next distinct action. Play their sound on request.'],
  ['Condition Observation Boundary Publication','Observation Method Control Condition','baseline observation','Keep the measured landmark fixed. Put the reading beside its control.'],
  ['Choice Switch Focus Restore','Switch Choice Start History','source destination','Follow the same selection between two real places in the product.'],
  ['Intent Access Consent Recovery','Preview Review Outcome Access','proposed approved','Reveal exactly what the visitor allowed. Keep permission controls visible.']
];

const matched=['frame compare match','full window match','crop compare match','poster pair match','frame edge match'];
const separate=['stack hinge pair','strip grid pair','stack pair','hinge stack pair','strip pair'];

function choose(book) {
  const has=name=>book.steps.some(s=>s.label===name);
  if(book.kind==='site'||book.kind==='software'){
    for(const [keys,spots,roles,hint] of jobs) {
      if(keys.split(' ').filter(has).length<3)continue;
      const overlay=/^(original|contact|baseline|proposed) /.test(roles);
      return [spots,roles,hint,overlay?matched:separate];
    }
  }
  const route=book.series.name;
  if(['archive','album','wall','table','negatives','screening'].includes(route))
    return ['', 'first second third', 'Use three distinct works already on the page. Put the selected work first.', ['wall strip isolate','stack fan poster','contact lift frame','strip grid isolate']];
  if(['postcard','distance','horizon','diptych'].includes(route))
    return ['', 'near far', 'Match a real edge across the two views. Adjust each crop on a phone.', separate];
  if(['assembly','inside','axis','bench'].includes(route)&&book.kind==='product')
    return ['', 'base core cover', 'Use transparent parts at the same scale. Register them to the assembled view.', ['full turn explode result','frame explode turntable full','full explode turn full']];
}

// All expressions use fixed names. No notes or raw brief in generated JSX.
export function stageNote(files,book) {
  if(!book?.series?.show||book.still||book.custom||book.kind==='dashboard'||
     !files['Stage.tsx']||!files['body.html'])return;
  const selection=choose(book);
  if(!selection)return;
  const [where,art,hint,order]=selection;
  const places=where.split(' ');
  const pick=book.steps.map(({label,pattern,linked},i)=>{
    if(!i||!pattern||linked||i===book.steps.length-1||i===book.target&&(book.scene||book.carry))return;
    if(where&&!places.includes(label))return;
    const slot='piece-'+(i+1);
    const start=files['body.html'].split('class="'+slot+'"')[1]?.split('class="piece-')[0];
    if(!start?.includes('class="work"'))return;
    return {slot,priority:where?places.indexOf(label):hash(book.seed+'/'+slot)};
  }).filter(Boolean).sort((a,b)=>a.priority-b.priority)[0];
  if(!pick)return;
  const path=order[hash(book.seed+'/movement')%order.length];
  const example='<Stage path="'+path+'" art={['+art.split(' ').join(', ')+']} />';
  const lines=files['sequence.txt'].split('\n');
  const i=lines.findIndex(l=>l.endsWith(' ('+pick.slot+')'));
  if(i<0||!lines[i+2])return;
  // Replace generic moves here. A visitor never has to play a duplicate demo.
  let end=i+3;
  while(lines[end])end++;
  lines.splice(i+3,end-(i+3),
    'React  In this work slot try '+example,
    hint+' Pass JSX views without controls. Keep the action outside. Use this once or keep a better native interaction.',
    'Copy Stage.tsx, stage.css, stage-run.mjs and its types. Set --ts-ratio to the art. Check both ends and the static grid.');
  files['sequence.txt']=lines.join('\n');
}
