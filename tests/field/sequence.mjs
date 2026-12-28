// node tests/field/sequence.mjs [--check]
// Keep the task path and seed fixed. Inspect rendered order separately from
// plan variety. This checks structure in the plans, not finished site quality.
import assert from 'node:assert/strict';
import { featureGrid } from '../../skills/taste-skill/scripts/lib/bento-grid.mjs';
import { route } from '../../skills/taste-skill/scripts/lib/story-routes.mjs';
import { composition, patterns } from '../../skills/taste-skill/scripts/lib/story-sequence.mjs';

// One real task for each distinct path. The source string is only a seed prefix.
const paths={
  product:{use:'consequence',finish:'finish',print:'publication'},
  software:{edit:'time-cost',relay:'handoff',decide:'decision'},
  portfolio:{projects:'built',editRoom:'sequence',time:'reel'},
  place:{visit:'threshold',stay:'stay',event:'calendar',service:'repair',exhibition:'scale'},
  site:{learn:'learning',listen:'audio',make:'process-led',explore:'friction',read:'research'}
};
function profile([,,wide,phone]){
  const order=[...new Set(phone.replace(/[./]/g,''))].join('');
  const start='WD'.includes(order[0])?'image':order[0]==='L'?'records':'text';
  const lines=wide.split('/');
  const side=lines.some(r=>/[WD]/.test(r)&&/[TCEAL]/.test(r));
  const span=s=>Math.max(...lines.map(r=>[...r].filter(c=>c===s).length));
  const size=order.includes('W')?Math.max(span('W'),span('D')):order.includes('L')?'list':'text';
  // Two phone layouts can read the same with different slot names.
  // Count a picture and its detail as one view, and either kind of prose as text.
  const reading=order.replace(/[DW]+/g,'W').replace(/[TC]/g,'T');
  return {wide,phone,start,side,size,order,reading};
}
const shapes=Object.fromEntries(Object.entries(patterns).map(([k,v])=>[k,profile(v)]));
const used=new Set();
let plans=0,leastWide=256,leastPhone=256;
const counts={sideBySide3:0,phoneStart4:0,size3:0,phoneTwins:0,headingSeam:0};
let sameReading=0,largeLists=0;
for(const [kind,tasks] of Object.entries(paths)){
  for(const [name,task] of Object.entries(tasks)){
    const parts=route(kind,task);
    const wide=new Set(),phone=new Set();
    for(let seed=0;seed<256;seed++){
      const rows=composition(parts,'study-'+name,seed).slice(1).map(({pattern})=>{
        used.add(pattern);
        return shapes[pattern];
      });
      // Ignore mirror choices, color and content when counting full plans.
      plans++;
      wide.add(rows.map(r=>r.wide).join('|'));
      phone.add(rows.map(r=>r.phone).join('|'));
      const streak=(n,prop,filter=()=>true)=>rows.some((r,i)=>
        i>=n-1&&filter(r)&&rows.slice(i-n+1,i).every(p=>p[prop]===r[prop]));
      if(streak(3,'side',r=>r.side))counts.sideBySide3++;
      if(streak(4,'start'))counts.phoneStart4++;
      if(streak(3,'size'))counts.size3++;
      if(streak(2,'phone'))counts.phoneTwins++;
      if(streak(2,'reading'))sameReading++;
      if(rows.filter(r=>r.wide.includes('LLLLLL')).length>1)largeLists++;
      if(rows.some((r,i)=>i&&r.order.startsWith('T')&&rows[i-1].order.endsWith('T')))counts.headingSeam++;
    }
    leastWide=Math.min(leastWide,wide.size);
    leastPhone=Math.min(leastPhone,phone.size);
  }
}
// The feature grid is placed after composition. Exercise that real path
// separately so an unavailable optional grid still fails this coverage test.
const gridSizes=new Set();
for(let count=3;count<=8;count++){
  const steps=composition(route('software','handoff'),'study-features',count);
  const brief='Bento with '+count+' features';
  featureGrid({kind:'software',steps,target:1,seed:count},brief,brief);
  const grids=steps.filter(step=>step.tiles);
  assert.equal(grids.length,1);
  const grid=grids[0];
  assert.equal(grid.pattern,'bento');
  assert.equal(new Set(grid.tiles.rows.join('')).size,count);
  gridSizes.add(count);
  used.add(grid.pattern);
}
console.table({plans,gridSizes:gridSizes.size,layouts:used.size,leastWide,leastPhone,...counts,sameReading,largeLists});
if(process.argv.includes('--check')){
  // A run of project spreads used to force three images at half width.
  // A detail could never start with its finding on a phone, regardless of seed.
  const formats=part=>Object.entries(patterns).filter(([,p])=>p[0]===part).map(([id])=>shapes[id]);
  assert(new Set(formats('spread').map(r=>r.size)).size>1,'Every spread uses the same scale');
  const leads=new Set(formats('detail').map(r=>r.start));
  assert(leads.has('image')&&leads.has('text'),'A detail needs both reading orders');
  // Leave headroom for new shapes and intentional repeats.
  assert(leastWide>=200&&leastPhone>=200,'Too few distinct page plans for one task');
  assert.deepEqual(used,new Set(Object.keys(patterns)));
  for(const [k,n] of Object.entries(counts))assert(n<plans/100,k+' repeats across '+n+' plans');
  assert(sameReading<plans/16&&largeLists<plans/100,'Repeated phone order or full-width lists');
}
