// Extra layouts for the full story draw. All text here is a direction to
// the maker. Slots keep the document order used on a phone. An embellishment
// must disappear if either picture is replaced by something interactive.
import { patterns as source, pageFiles } from '../../scripts/lib/story-sequence.mjs';
import { scale, opening, transitions } from './weights.mjs';

const entries=[];
const add=(part,id,span,phone,mass,edge,detail,direction,css='',tag='')=>
  entries.push({part,id,span,phone,mass,edge,detail,direction,css,tag});

const desk=rules=>'@media (width > 47.5em) {\n'+rules+'\n}';
const generous='& { margin-block-start:clamp(5rem,10vw,11rem) }';
const compact='& { margin-block-start:clamp(2rem,4vw,5rem) }';
const full='& { padding-inline:0 }';
const solid='.work > :is(img,video,picture):only-child';
const second='.other > :is(img,video,picture):only-child';
const lead='&:has(> '+solid+')';
const both=lead+':has(> '+second+')';
const align='& { align-items:end }';
const inFrame=desk('& { padding-inline:clamp(3rem,9vw,13rem) }');
const level=desk(both+' { align-items:end;column-gap:0 }');
const span=(where,desc,more='')=>desk('& { grid-template-columns:repeat('+where+',minmax(0,1fr));column-gap:min(1.3vw,1.4rem);'+desc+' }'+more);

// Subject scaled across the available stage, reach towards both edges and
// concentration of fine detail all run from 0 to 4. They specify intent,
// never how many pixels, photos, or lines of text the user must supply.
add('wide','projection','WWWWWW/.TTTT.','W/T',4,4,0,
  'Let the outcome fill the width. Name it once underneath.',
  full+'\n& > .heading { padding-inline:var(--side) }');
add('wide','counterform','.TTTTTT./WWWWWWWW','T/W',4,4,2,
  'Lift one shape out of the opening. Show where it lives at full width.',
  span(8,'')+'\n'+desk(lead+' { padding-inline:0 }'));
add('wide','posterRoom','.WWWW.','W',2,0,1,
  'Give one work the space of a poster. Keep its proportions.',
  generous+'\n'+inFrame);
add('wide','finder','TTTTT./WWWWWW','T/W',4,3,3,
  'Show the full setting behind a detail we have already seen. Keep its orientation.',
  desk('& { row-gap:clamp(1.5rem,3vw,3rem) }'));
add('wide','projectionDesk','WWWWWW/..AAAA','W/A',3,4,2,
  'Make a whole example readable. One control below changes what is shown.',
  align);
add('wide','oneLine','WWWWWW/CCCC..','W/C',3,3,1,
  'Show the finished work. One short line can explain what changed.',
  desk('& > .context { font-size:clamp(1.18rem,1.6vw,1.8rem) }'));
add('wide','apron','..CCCC../.WWWWWW.','C/W',2,1,1,
  'Lead into an uninterrupted view with a short line inside the same margins.',
  span(8,'','& > .context { justify-self:center;text-align:center }'));

add('edge','baseLine','WWWWWTTT','W/T',2,2,2,
  'Keep the name level with the bottom edge of the work. Match the next margin.',
  span(8,'align-items:end'));
add('edge','stock','TTTWWWWW/AAAWWWWW','T/W/A',3,2,2,
  'Make one object available to try. Keep the name and control close together.',
  span(8,'align-items:center;','& > .heading { align-self:end } & > .action { align-self:start }'));
add('edge','roll','WWWWWW/..DDDD','W/D',4,4,2,
  'Start with the setting. Move closer from one edge, leaving the subject clear.',
  desk(both+' { padding-inline:0;row-gap:0 } '+both+' > .other { margin-block-start:max(-5vw,-5rem);margin-inline-end:var(--side);isolation:isolate }'),'print');
add('edge','location','CCC...../WWWWWWWW','C/W',4,4,1,
  'Cross from one concise fact to the full extent of the work.',
  span(8,'')+'\n'+desk(lead+' { padding-inline:0 } & > .context { margin-inline:var(--side) }'));
add('edge','offCentre','TTT...../WWWWWDDD','T/W/D',3,3,3,
  'The leading example defines the scale. Compare one close detail at its lower corner.',
  span(8,'align-items:end'));
add('edge','interlock','WWWDDD','W/D',3,2,2,
  'Set a full view beside a closer one. Let their margins meet where neither has detail.',
  desk(both+' { padding-inline:clamp(3rem,9vw,13rem);align-items:end;column-gap:0 } '+both+' > .other { position:relative;inset-block-start:clamp(1rem,3.8vw,4.5rem);margin-inline:-6% }'),'print');
add('edge','resolution','.....TTT/WWWWWWWW','T/W',3,3,2,
  'Set the name against the far edge. The work spans the page below.',
  span(8,''));

add('pair','contactPrint','TTTT..../WWWDDDDD','T/W/D',3,3,3,
  'Give the more revealing view more space. Align the horizon across both images.',
  span(8,'align-items:end')+'\n'+level);
add('pair','diptych','WWWDDD/CCCC..','W/D/C',4,4,2,
  'Join two views at the same scale. State the difference below.',
  desk(both+' { padding-inline:0;column-gap:0;align-items:end } & > .context { margin-inline:var(--side) }'));
add('pair','compareScale','WWDDDD','W/D',3,2,1,
  'Use one view as the scale reference. Enlarge the other to show the change.',
  align);
add('pair','reprise','WWWWWW/..DD..','W/D',3,2,2,
  'Repeat one detail at reading size where it resolves a question.',
  desk(both+' { row-gap:0 } '+both+' > .other { margin-block-start:max(-4.5vw,-4rem);isolation:isolate }'),'print');
add('pair','sameMoment','.WWDD.','W/D',1,0,1,
  'Show the same instant at two scales. Preserve the outside space.',
  generous+'\n'+level);
add('pair','uncover','DDDDDD/WWWWWW','D/W',4,4,1,
  'Move from surface detail to the whole. Carry the main shape through the cut.',
  desk(both+' { row-gap:0;padding-inline:0 }'),'photo');
add('pair','difference','CCCC../WWWDDD','C/W/D',2,3,2,
  'State one real difference. Align both views so it is easy to check.',
  desk('& { align-items:start }'));

add('detail','readingRoom','..WWWW..','W',1,0,3,
  'Put the smallest important detail at a comfortable reading size.',
  span(8,'')+'\n'+generous);
add('detail','contextPiece','WWWDDD/WWWCCC','W/D/C',3,2,3,
  'Pull one detail into the foreground. Show both where it came from and why it matters.',
  desk(both+' > .other { margin-block-start:clamp(2rem,5vw,5rem);margin-inline:-4%;isolation:isolate } '+both+' > .context { align-self:start }'),'print');
add('detail','resultFirst','WWWWWW/TTTT..','W/T',4,4,2,
  'Show the part someone will keep. Put the conclusion below it.',
  desk(lead+' { padding-inline:0 } & > .heading { margin-inline:var(--side) }'));
add('detail','closeReading','WWWWWCCC','W/C',2,2,2,
  'Give a real sample enough space to read. Keep its explanation within reach.',
  span(8,'align-items:center'));
add('detail','surround','.WWWW./..CC..','W/C',1,0,2,
  'Center the detail. Use one sentence only if it changes what someone sees.',
  desk('& > .context { justify-self:center;text-align:center }'));
add('detail','zoomOut','..DDD./WWWWWW','D/W',3,3,2,
  'Identify a distinctive feature first. Preserve its direction in the wider view.',
  desk(both+' { row-gap:0 } '+both+' > .other { margin-block-end:max(-4vw,-4rem);isolation:isolate }'),'print');
add('detail','selected','TTTWWW/AAAWWW','T/W/A',2,2,3,
  'Put a control beside its result. Let the displayed detail respond in place.',
  desk('& > .heading { align-self:end } & > .action { align-self:start }'));

add('spread','compareViews','WWWWWDDD','W/D',3,3,2,
  'Match one edge of the setting and one edge of the detail.',
  span(8,'align-items:end'));
add('spread','cutIn','WWWWWW/CCCDDD','W/D/C',4,4,3,
  'Land the detail on the margin of the larger view. Keep the explanation next to it.',
  desk(both+' { padding-inline:0;row-gap:0 } '+both+' > .other { margin:max(-6vw,-6rem) var(--side) 0;isolation:isolate } & > .context { margin:var(--gap) var(--side) 0;align-self:start }'),'print');
add('spread','centerStage','..TTTT../WWWWWWWW','T/W',4,3,1,
  'Use a single short title. Open the full scene underneath.',
  span(8,'','& > .heading { justify-self:center;text-align:center }'));
add('spread','register','WWWWWW/TTTAAA','W/T/A',3,3,2,
  'Name the outcome by its action under the example.',
  align);
add('spread','companion','CCWWWW','W/C',2,1,1,
  'Place a quiet explanation close to the work. Keep the outside margin.',
  inFrame);
add('spread','specimenWall','DDDWWW','D/W',4,4,3,
  'Bring two related views to the same edge. Join their surfaces without adding a frame.',
  desk(both+' { padding-inline:0;gap:0;align-items:end }'),'photo');

add('aside','shortRead','..CCCC../.WWWWWW.','C/W',2,1,2,
  'Keep the point and the proof on the same axis.',
  span(8,''));
add('aside','exampleFirst','WWWWWW/CCC...','W/C',3,3,1,
  'Let the example speak first. A short note can settle an open question.',
  compact);
add('aside','microView','.WWWCCCC.','C/W',1,0,1,
  'Place a small example in the same reading area as the text.',
  span(9,'align-items:center'));
add('aside','stillPoint','..WWWW../..CCCC..','W/C',1,0,2,
  'Pause at one fact and show how it was measured.',
  span(8,'')+'\n'+generous);

add('work','response','TTTAAA/WWWWWW','T/A/W',4,3,3,
  'One live surface. Keep controls near the title so the result has room to change.',
  align);
add('work','sampleStage','WWWWWW/.AAAA.','W/A',3,3,1,
  'Let the result use the full stage. Group controls in easy reach below it.',
  desk('& > .action { justify-self:center }'));
add('work','switchboard','.TTTTTT./.AAAAAA./WWWWWWWW','T/A/W',4,4,3,
  'Pin down the decision first. Make the effect of each choice large enough to see.',
  span(8,''));
add('work','instrument','WWWAAA','W/A',2,1,2,
  'Keep the tools near the object they change. Use a single state.',
  inFrame);
add('work','tryOne','.WWWW./.AAAA.','W/A',2,1,3,
  'Show one useful task in full. Keep the other tools available on demand.',
  generous);

add('shelf','openIndex','LLLLWWWW','W/L',2,2,2,
  'Keep a full-size selection in view as the list changes.',
  span(8,''));
add('shelf','options','WWWWWW/.LLLL.','W/L',3,3,3,
  'Show what each choice changes. Keep the list grouped below.',
  desk(lead+' { padding-inline:0 }'));
add('shelf','chooseFirst','TTT.../LLLLLL/WWWWWW','T/L/W',4,4,3,
  'Expose the choices together. Give the selection a single large view.',
  desk(lead+' { row-gap:var(--gap) }'));

add('work','runSheet','TTTTT.../WWWWWWWW/AAAAA...','T/W/A',4,4,2,
  'Fit the whole example to the widest part of the task. Anchor the action to the same edge as the title.',
  span(8,''));
add('work','viewfinder','.WWWWWW./..AAAA..','W/A',2,1,1,
  'Keep a short control directly under the working area. Show the difference in place.',
  span(8,'','& > :is(.heading,.context,.action) { justify-self:center }'));
add('work','benchEnd','WWWWWWAAA','W/A',3,2,2,
  'Keep controls together at the end of one large example. Make the current choice clear.',
  span(9,'align-items:end'));
add('work','selectResult','.AAAA./WWWWWW','A/W',3,3,2,
  'Let one short choice change a much larger result just below it.',
  desk('& > .action { justify-self:center }'));
add('work','traceResult','..AAAAAA/WWWWWWWW/...TTTTT','A/W/T',4,3,2,
  'Begin with the decision. Put a plain-language reading of the result underneath.',
  span(8,''));
add('work','focusTable','WWWTTT./WWWAAA.','W/T/A',2,1,3,
  'Keep an object at working scale. Bring the control close to its name.',
  span(7,'','& > .action { align-self:start } & > .heading { align-self:end }'));
add('shelf','partners','.LLLLLL./.WWWWWW.','L/W',3,1,2,
  'Let the controls and the view share a margin. Show the new selection without shifting either.',
  span(8,''));
add('shelf','fieldBook','WWWWWLLL','W/L',3,2,2,
  'Keep the selection and its result level at the top. Let related choices wrap together.',
  span(8,'align-items:start'));
add('shelf','singleEntry','TTTT..../WWWWWWWW/LLLLLLLL','T/W/L',4,3,2,
  'Use the chosen item as a large preview above the collection. Keep all choices named.',
  span(8,''));
add('detail','callout','WWWWTTTT','W/T',2,2,0,
  'Set the observation at the height of the detail. Keep useful names readable at a glance.',
  span(8,'align-items:center'));
add('spread','proofDesk','..WWWWWW../..CCCAAA..','W/C/A',2,1,2,
  'Pair the finding with the next action under one useful example.',
  span(10,''));
add('wide','mat','..WWWWWWWW../..TTTTTTTT..','W/T',2,1,2,
  'Use one stable outside margin. Keep the name close to the work.',
  span(12,''));
add('pair','onPaper','TTTT..../WWWDDDDD/CCC.....','T/W/D/C',3,3,3,
  'Name the change. Let the two views support it before adding any note.',
  span(8,'align-items:end'));
add('pair','newScale','..WWWW../...DDDDD','W/D',2,2,1,
  'Compare a centered sample and an enlarged result. Line up a landmark across the cut.',
  span(8,''));

// A turn can change the scale of a view without adding new material.
// Large images use their native aspect ratios. Only an explicit pair of
// single photographs may meet along an edge or share the same space.
const caption=desk(lead+' > .context { max-inline-size:25ch;font-size:clamp(1.25rem,2.1vw,2.5rem);line-height:1.22;text-wrap:pretty }');
const phone=rules=>'@media (width <= 47.5em) {\n'+rules+'\n}';
const mobileEdge=phone(lead+' { padding-inline:0 } '+lead+' > :is(.heading,.context,.action) { margin-inline:var(--side) }');
add('edge','waterline','TTTWWWWWW','T/W',3,3,1,
  'Keep a short title low, level with a landmark in the foreground.',
  span(9,'align-items:end;column-gap:var(--side)')+'\n'+mobileEdge);
add('spread','endpaper','TTTTT...../..WWWWWWWW','T/W',3,2,1,
  'Extend a line from the name to the far side of the frame. Show the full view.',
  span(10,'row-gap:clamp(1rem,2vw,2rem)'));
add('wide','windowLight','TTTTTTTTTT/...WWWWWW.','T/W',2,1,1,
  'Set a broad name above a smaller view. Leave more space on the side the subject faces.',
  span(10,'','& > .heading { text-align:center }')+'\n'+phone(lead+' > .work { margin-inline:6% }'));
add('detail','mounted','..WWWWWW','W',2,2,2,
  'Keep a detail near the outer edge. It should answer the question just above it.',
  span(8,'')+'\n'+compact+'\n'+phone(lead+' > .work { margin-inline-start:10% }'));
add('wide','landfall','WWWWWW','W',4,4,0,
  'Return to the wider setting. Use the full image without a caption or a crop.',
  lead+' { padding-inline:0 }');
add('pair','agreement','WWWWWWDDDD','W/D',4,4,1,
  'Line up a horizon or work surface across two related frames. Keep both subjects visible.',
  span(10,'align-items:end;')+'\n'+desk(both+' { padding-inline:0;gap:0 }')+'\n'+phone(both+' { padding-inline:0;gap:0 }'),'photo');
add('pair','contactSheet','WWWWWWWW/DDD.....','WWWW/DDD.',4,4,2,
  'Place the comparison underneath, lined up with the start of the large image.',
  span(8,'row-gap:clamp(.65rem,1.3vw,1.5rem)')+'\n'+compact);
add('detail','nearAndFar','WWWDDDDDD','W/D',3,3,3,
  'Let a small foreground view cover an unimportant corner. Keep text and controls outside.',
  span(9,'align-items:end;')+'\n'+desk(both+' { column-gap:0 } '+both+' > .work { margin:0 -12% max(-4vw,-3rem);isolation:isolate;z-index:1 }'),'print');
add('aside','shortAccount','WWWWWWWWW../.CCCCCC....','W/C',3,2,1,
  'Keep the words near the view they explain. Set a single short sentence at reading size.',
  span(11,'row-gap:var(--gap);')+'\n'+caption);
add('wide','lastWord','WWWWWWWWWW/.......CCC','W/C',4,4,0,
  'Set a short observation below the outside edge. Keep the main subject clear.',
  span(10,'','& > .context { align-self:start }')+'\n'+mobileEdge);
add('aside','level','WWWWWWCCCC','W/C',3,3,2,
  'Use a larger line near the lower corner when it changes how someone reads the view.',
  span(10,'align-items:end;column-gap:var(--side);')+'\n'+caption+'\n'+mobileEdge);
add('work','showAction','...TTTTTT/WWWWWWWWW/AAA......','T/W/A',4,4,2,
  'Place one clear action by the real result. Leave enough room to operate the control.',
  span(9,'row-gap:var(--gap);','& > .action { align-self:start }'));

// Estimate compatible compositions by the material each view can hold. The transition
// table describes visual weight at successive positions within long pages.
// No actual sequence, submitted brief or author is stored here.
const rhythm=s=>[...new Set(s.replace(/[./]/g,''))].join('').replace(/[TC]/g,'T').replace(/[WD]+/g,'W');
const lane=s=>s.split('/').some(r=>/[WD]/.test(r)&&/[TACL]/.test(r));
const spanOf=s=>Math.max(0,...Array.from(s.matchAll(/W+|D+/g),m=>m[0].length))/s.split('/')[0].length;
const signature=s=>s.split('/').map(r=>r.replace(/[WD]/g,'W').replace(/[TC]/g,'T')).join('/');
function annotate(p){
  const rank=[p.mass,p.edge,p.detail];
  let loss=Infinity;
  for(const [i,state] of scale.entries()){
    const n=(state[0]-rank[0])**2+.65*(state[1]-rank[1])**2+.4*(state[2]-rank[2])**2;
    if(n<loss){loss=n;p.state=i}
  }
  p.order=rhythm(p.phone);
  p.shape=signature(p.span);
  p.side=lane(p.span);
  p.area=spanOf(p.span);
  p.profile=describe(p.span);
  return p;
}
entries.forEach(annotate);
export const formats=Object.fromEntries(entries.map(p=>[p.id,[p.part,p.direction,p.span,p.phone,p.css]]));
const cells=new Map();
for(const entry of entries){
  if(!cells.has(entry.part))cells.set(entry.part,[]);
  cells.get(entry.part).push(entry);
}
// Mulberry32 for repeatable layout exploration. Adjacent integer seeds
// should not lock the first few frames to the same edge of the page.
const from=seed=>()=>{
 let x=seed=(seed+0x6d2b79f5)|0;
 x=Math.imul(x^x>>>15,x|1);
 x^=x+Math.imul(x^x>>>7,x|61);
 return ((x^x>>>14)>>>0)/4294967296;
};
const estimate=(step,k,width,depth,detail)=>annotate({id:step.pattern||'lead',span:k,phone:k,mass:width,edge:depth,detail});
const choice=(step,i,book,bank,options)=>{
 const section=cells.get(step.part);
 const still=book.still||book.calm;
 const [,,span,phone]=bank[step.pattern]||[];
 const active=!!(section&&span&&!step.linked&&(!book.scene||i!==book.target));
 const art=options.media==='photo'||options.media==='work';
 if(!i)return [estimate(step,'W',art?4:3,art?4:2,2)];
 if(!span||step.linked||(book.scene&&i===book.target))return [estimate(step,'W',4,4,1)];
 const mass=spanOf(span);
 const existing=annotate({id:step.pattern,span,phone,mass:mass*3+.4,edge:span.startsWith('.')?1:mass>.93?4:2,detail:/[LDA]/.test(span)?3:2,original:true});
 if(!active)return [existing];
 const multi=art&&(options.views??options.pool??2)>1;
 const plain=book.kind==='software'||['ui','data','model','type'].includes(options.media);
 const candidates=section.filter(p=>{
   if(p.tag&&!multi)return false;
   if(p.tag==='print'&&still)return false;
   if(p.id==='reprise'&&plain)return false;
   if(options.views===1&&p.phone.includes('D')&&!phone.includes('D'))return false;
   if(plain&&['instrument','focusTable','benchEnd'].includes(p.id))return false;
   if(p.id==='traceResult'&&!['ui','data','model'].includes(options.media))return false;
   if(plain&&step.part==='wide'&&p.id==='posterRoom')return false;
   if(p.id==='projectionDesk'&&step.part==='wide'&&!['Use','Trial','Result'].includes(step.label))return false;
   return true
 });
 return [existing,...candidates]
};
function repeat(a,b,c,photo){
 if(!a)return 0;
 let n=(b.id===a.id?5:0)+(a.shape===b.shape?2:0)+(a.order===b.order?4.5:0);
 if(a.order.endsWith('T')&&b.order.startsWith('T'))n+=6;
 if(a.side&&b.side)n+=.48;
 if(a.tag&&b.tag)n+=3;
 if(photo&&b.tag==='print')n+=3;
 if(c){
   if(b.side&&a.side&&c.side)n+=6;
   if(a.state===b.state&&c.state===a.state)n+=2;
   if(Math.max(a.area,b.area,c.area)-Math.min(a.area,b.area,c.area)<.22)n+=5;
   if([a,b,c].every(x=>x.phone.includes('C')))n+=3;
   if([a,b,c].every(x=>x.order.startsWith('T')))n+=3;
 }
 return n;
}

// Give rows that actually look alike a similar signature even if their
// names, margins or grid subdivisions differ. Mirroring alone is cheap.
function describe(span){
 const rows=span.split('/'),cols=rows[0].length;
 const weights=rows.map(row=>{
  const width=ch=>row.split(ch).length-1;
  const w=width('W'),d=width('D');
  return [Math.max(w,d)/cols,(w+d)/cols];
 });
 return [
  Math.max(...weights.map(v=>v[0])),
  weights.some(v=>v[1]>v[0])?2:span.includes('D')?1:0,
  +lane(span),
  +/^[^/]*[WD]/.test(span),
  +/^[^/]*[WD]/.test(rows.at(-1)),
  +/[TC]/.test(span)
 ];
}
function proximity(p,q){
 const [width,pair,side,first,last,words]=p;
 const [w,b,s,f,l,t]=q;
 return Math.max(0,1-2.25*Math.abs(width-w)-.58*(pair!==b)-.33*(side!==s)-.26*(first!==f)-.26*(last!==l)-.13*(words!==t));
}

// Remember only geometry within a single draw. Compare beginnings,
// middles and endings even when the candidate lengths are different.
function likeness(proposal,earlier){
 let loss=0;
 for(let j=0;j<earlier.length;j++){
  const prior=earlier[j];
  let prev=0,total=0;
  for(let i=0;i<proposal.length;i++){
    const c=proposal[i],q=prior[Math.round(i*(prior.length-1)/Math.max(1,proposal.length-1))];
    const score=proximity(c,q);
    total+=score*(i===0?5.5:2)+prev*score*3;
    prev=score;
  }
  loss+=total/(1+.38*j);
 }
 return loss;
}

function select(decisions,seed,cuts){
 const prior=cuts?.get(seed);
 const earlier=prior?.earlier||(!cuts?[]:[...cuts.values()].slice(-4).reverse().map(v=>v.result));
 // If the photographer has supplied real proportions, let those determine
 // the crop. Only vary the first flexible arrangement of an unmeasured set.
 const flexible=earlier.length?decisions.find(row=>row.length>1):null;
 const head=flexible&&!flexible.some(p=>p.proportion!==undefined)?flexible:null;
 const openingCost=head&&new Map(head.map(p=>{
    const near=earlier.reduce((n,view)=>n+Math.max(0,(proximity(p.profile,view[0])-.78)/.22),0);
    return [p,2.4*Math.min(near,1.5)];
 }));
 const random=from(seed^0x9e3779b9);
 // One preference per task stays fixed across alternatives. Otherwise
 // one mathematically easy grid can win for every possible seed.
 const preference=decisions.map(row=>row[Math.floor(random()*row.length)]);
 let best,least=Infinity;
 for(let draw=0;draw<16;draw++){
   const selected=[],seen=new Set();
   let prints=0,cost=0;
   for(const [i,options] of decisions.entries()){
     const phase=Math.round(i*(transitions.length-1)/(decisions.length-1));
     const last=selected.at(-1),prior=selected.at(-2);
     const probability=last?transitions[phase][last.state]:opening;
     let value=-Infinity,chosen,expense;
     for(const p of options){
       const rule=repeat(last,p,prior,prints)+(seen.has(p.id)?4:0)+(p.proportion||0)+(options===head?openingCost.get(p):0);
       const fit=Math.log(Math.max(.02,probability[p.state]/1024));
       const priorWork=p===preference[i] ? 1.55 : p.original ? .42 : 0;
       const chance=fit*.47-rule*.95+priorWork-Math.log(-Math.log(.0001+.9998*random()));
       if(chance>value){chosen=p;value=chance;expense=rule-fit*.18-priorWork*.65}
     }
     if(chosen.tag==='print')prints++;
     if(options.length>1||i>1)cost+=expense;
     seen.add(chosen.id);
     selected.push(chosen)
   }
   const newPicks=selected.filter(p=>!p.original&&Object.hasOwn(formats,p.id));
   const budget=decisions.filter(o=>o.length>1).length;
   if(newPicks.length<Math.min(2,budget))cost+=3;
   if(!selected.some(p=>p.mass>=3&&p.edge>=3&&p.area>.73&&p.phone.includes('W')&&p.id!=='lead'))cost+=1.2;
   if(earlier.length){
     const study=selected.filter((_,i)=>decisions[i].length>1).map(p=>p.profile);
     if(study.length)cost+=likeness(study,earlier);
   }
   cost+=random()*2.2;
   if(cost<least){least=cost;best=selected}
 }
 if(cuts&&!prior){
   const result=best.filter((_,i)=>decisions[i].length>1).map(p=>p.profile);
   if(result.length)cuts.set(seed,{result,earlier});
 }
 return best;
}

// Compare whole runs of the visitor's actual task. A specialised chapter,
// a chosen scene, the words, and an existing order are always preserved.
// History asks the same question as the finished export.
export function pages(book,bank,options={}){
 if(book.custom||book.kind==='dashboard'||book.steps.length<4)return;
 const table=bank||source;
 const decisions=book.steps.map((p,i)=>choice(p,i,book,table,options));
 if(!decisions.some(q=>q.length>1))return;
 const best=select(decisions,book.seed,options.cuts);
 const extra={};
 for(const [i,p]of best.entries()){
   if(!Object.hasOwn(formats,p.id)||book.steps[i].linked)continue;
   extra[p.id]=formats[p.id];
   book.steps[i].pattern=p.id;
 }
 return {...table,...extra}
}

// An author who already has the photographs and words should not need
// extra images, headings, or miniature descriptions to fit a layout.
// The whole sequence is planned with an exact lock on reading order.
const names={T:'heading',W:'work',D:'other',C:'context'};
const table={...source,...formats};
const byId=new Map(entries.map(row=>[row.id,row]));
const available=new Map();
for(const [id,[part,,span,phone]] of Object.entries(table)){
 if(part==='bento'||part==='finish'||!/^[TWCD./]+$/.test(phone)||!phone.includes('W'))continue;
 const letters=[...new Set(phone.replace(/[./]/g,''))];
 const order=letters.map(k=>names[k]).join(' ');
 if(!available.has(order))available.set(order,[]);
 const mass=spanOf(span);
 available.get(order).push(byId.get(id)||
   annotate({id,part,span,phone,mass:mass*3+.4,edge:span.startsWith('.')?1:mass>.93?4:2,detail:letters.length>2?3:2,original:true}));
}

export const photoOrders=Object.freeze(Array.from(available.keys()).sort());

// Fit the photographs already in hand. A portrait that fills the page
// width may take several screens to read. A landscape in the same slot
// as its upright partner can turn into an accidental thumbnail.
function measure(p,ratios){
 const cols=p.span.split('/');
 const first=cols[0].length;
 const heights=[];
 let cost=0;
 for(const [letter,ratio]of ratios){
   const width=Math.max(...cols.map(row=>row.split(letter).length-1))/first;
   const height=width/Math.max(.01,ratio);
   const small=ratios.length===1 ? .17 : .093;
   cost+=Math.min(3.2,Math.max(0,height-.75)*7.5)+Math.max(0,small-width*height)*58;
   heights.push(height);
 }
 if(heights.length===2&&cols.some(row=>row.includes('W')&&row.includes('D'))){
   const difference=Math.max(...heights)/Math.max(.001,Math.min(...heights));
   cost+=Math.min(6,Math.max(0,difference-1.54)*3);
 }
 return {...p,proportion:cost}
}

function place(rows,options,cuts){
 const {seed=Math.floor(Math.random()*4294967296),overlap=false}=options;
 if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw RangeError('Expected an unsigned 32-bit seed.');
 if(!Array.isArray(rows)||!rows.length||rows.length>40)throw RangeError('Give 1 to 40 groups of photographs.');
 if(typeof overlap!=='boolean')throw TypeError('Expected a boolean overlap option.');
 const supplied=options.ratios;
 if(supplied!==undefined&&!Array.isArray(supplied))throw TypeError('Expected ratios in picture order.');
 let used=0;
 const decisions=[[estimate({},'W',4,4,2)]];
 for(const [index,name]of rows.entries()){
   const choices=available.get(name)?.filter(row=>overlap||row.tag!=='print');
   if(!choices?.length)throw RangeError('Check group '+(index+1)+'. Choose a supported order from photoOrders.');
   if(!supplied){decisions.push(choices);continue}
   const sizes=name.split(' ').filter(k=>k==='work'||k==='other').map(slot=>{
     const ratio=supplied[used++];
     if(!Number.isFinite(ratio)||ratio<=0)throw RangeError('Give width divided by height for picture '+used+'.');
     return [slot==='work'?'W':'D',ratio]
   });
   decisions.push(choices.map(p=>measure(p,sizes)));
 }
 if(supplied&&used!==supplied.length)throw RangeError('Expected '+used+' ratios.');
 const rng=from(seed^0x250fa3b1);
 const steps=select(decisions,seed,cuts).slice(1).map(({part,id},i)=>({
   part,pattern:id,mirror:rng()<.5,label:'Group '+(i+1),proof:rows[i]
 }));
 const groups=steps.map(({pattern,mirror},i)=>({
   className:'piece-'+(i+1),slots:rows[i].split(' '),layout:pattern,mirror
 }));
 const {html,css}=pageFiles({kind:'portfolio',custom:true,still:true,steps},table);
 return {seed,groups,html,css};
}

export function photoSequence(rows,options={}){
 return place(rows,options);
}

// The first answer is identical to photoSequence. Each of the remaining
// alternatives sees up to four previous results from this call only.
export function photoEditions(rows,options={}){
 const {count=5}=options;
 if(!Number.isInteger(count)||count<1||count>16)throw RangeError('Choose 1 to 16 editions.');
 const cuts=new Map();
 const first=place(rows,options,cuts);
 const results=[first];
 for(let i=1;i<count;i++)results.push(place(rows,{...options,seed:(first.seed+i)>>>0},cuts));
 return results;
}
