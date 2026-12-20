// Only fixed library strings enter HTML. The author supplies the contents.
import './help.mjs';
import { endLayout } from './end-layout.mjs';

export function pageFinish({kind,steps,custom,ending,motif}){
  if(custom||kind==='dashboard'||steps.length<8||steps.at(-1)?.part!=='finish')return;
  const [order,cols,areas,cue,detail,art,from]=endLayout(ending);
  const print=motif==='art/lineup/5'&&ending==='imprint';
  const fields={
    destination:'One real place, project or destination. Lead with the name',
    contact:'A direct way to reach the person behind the work',
    view:'Reuse an existing panorama or drawing. Set --focus to keep the subject in view',
    address:'Actual address, meeting point or contact',
    picture:'Portrait or close view already in the project',
    when:'Actual date, time or chosen day',
    where:'Its place and details',
    hours:'Actual hours or other practical details. Pair dt and dd in a dl',
    object:'A clear view of the current product or its drawing',
    support:'Current product name in strong and its price, or order help',
    routes:'Working return paths. Label this nav in the page language',
    works:'Two to five real links with existing images and names. Label this nav',
    landmark:'Lead with an existing drawing, sign or view of the approach. Let it fill this side',
    credits:'Required links and real credits',
    identity:'A work detail, mark or signature',
    review:'Reflect the current choice. Use its picture, data or working output',
    result:'Name the selection and let people resume or edit it',
    next:'One link with a real title and an optional existing image inside',
    mark:'Reuse the drawing, trace or motif from this page',
    guide:'Reuse a detail of the tool. Link back to the current result or to help'
  };
  const names=order.split(' ');
  const block=name=>{
    const tag=['routes','works'].includes(name)?'nav':name==='address'?'address':'div';
    if(print&&name==='mark')return '  <div data-end="mark" data-ts-print><!-- For existing set controls only. See print.js --></div>';
    return `  <${tag} data-end="${name}"><!-- ${fields[name]} --></${tag}>`;
  };
  const tail='<!-- Outside main. Compose with the last action. Preserve the lead element or design a stronger ending. Omit unsupported slots. -->\n'+
    '<footer class="ts-end">\n'+names.map(block).join('\n')+'\n</footer>\n';
  const scope='.ts-end',slot=key=>scope+' > [data-end='+key+']';
  const assigned=names.map(k=>slot(k)+' { grid-area: '+k+'; }').join('\n');
  // Missing small print must not turn a full composition into columns.
  // Remove its row when the other cells span it. Otherwise expand routes.
  const brief=areas.match(/"[^"]+"/g).filter(row=>!row.includes('credits')||
    row.match(/[a-z]+/g).some(k=>k!=='credits'&&!areas.replace(row,'').includes(k))).join(' ').replace('credits','routes');
  const short=scope+':is('+names.filter(k=>k!=='credits').map(k=>':not(:has(> [data-end='+k+']:not(:empty)))').join(',')+')';
  const movement=!art?'':`
@supports (animation-timeline: view(0px)) {
  @media screen and (prefers-reduced-motion: no-preference) {
    ${slot(art)} > ${art==='works'?'a > img':':is(img,svg,.ts-cut)'} {
      animation: ts-arrive linear both;
      animation-timeline: view(0px);
      animation-range: entry 0% entry 94%;
    }
    @keyframes ts-arrive { from { transform: ${from}; } to { transform: none; } }
  }
}`;
  const css=`
.ts-end {
  --ts-edge: clamp(1.25rem,4vw,6rem);
  --ts-base: clamp(2rem,4vw,5rem);
  display: grid;
  box-sizing: border-box;
  grid-template-columns: ${cols};
  grid-template-areas: ${areas};
  gap: clamp(2rem,5vw,6rem);
  padding: clamp(3rem,7vw,8rem) var(--ts-edge) var(--ts-base);
  align-items: start;
  font-size: max(1rem,1em);
  line-height: 1.45;
  overflow-wrap: anywhere;
}
.ts-end > * { min-width: 0; margin: 0; font-style: normal; }
.ts-end > [data-end=routes], .ts-end > [data-end=credits] { display: flex; flex-wrap: wrap; align-items: start; gap: .45rem 1.4rem; }
.ts-end > [data-end=routes] { flex-direction: column; font-size: clamp(1.1rem,1.5vw,1.6rem); line-height: 1.35; }
.ts-end > [data-end=routes] a { min-height: 1.5rem; }
.ts-end > [data-end] > * { min-width: 0; max-width: 100%; }
.ts-end :where(img,svg) { display: block; max-width: 100%; height: auto; }
.ts-end :is([data-end=identity],[data-end=credits]) :is(img,svg) { width: auto; max-height: 4.5rem; }
.ts-end :is([data-end=destination],[data-end=address],[data-end=result]) {
  font-size: clamp(1.6rem,3.8vw,4.4rem); line-height: 1.1; text-wrap: balance;
}
.ts-end a { color: inherit; text-underline-offset: .22em; }
.ts-end :is([data-end=contact],[data-end=next],[data-end=result],[data-end=guide]) a {
  text-decoration: underline; text-decoration-thickness: .045em; text-underline-offset: .11em;
}
.ts-end a:hover { text-decoration: underline; }
.ts-end a:focus-visible { outline: 2px solid currentColor; outline-offset: .18em; }
${assigned}
${detail.replaceAll('&',scope)}
${scope}:where(:not(:has(> [data-end=credits]:not(:empty)))) { grid-template-areas: ${brief}; }
${short} { grid-template-areas: none; grid-template-columns: repeat(auto-fit,minmax(min(100%,16rem),1fr)); }
${short} > [data-end] { grid-area: auto; margin: 0; }
.ts-end > [data-end]:empty, .ts-end:not(:has(> :not(:empty))) { display: none; }
@media (max-width: 800px) {
  .ts-end { display: flex; flex-direction: column; align-items: stretch; gap: 1.75rem; }
  .ts-end > [data-end] { align-self: stretch; }
}${movement}`;
  const guide=kind==='software'?
    'Keep one editor. Use native code spacing. Put copy by the active command and render the output at its destination. Align calculator and plans.':
    kind==='place'?'Align prices or times. Keep the chosen option through review, return and keyboard edits.':
    kind==='product'?'Match label, type and color at actual size. Keep distinctive lettering on the pack.':
    kind==='portfolio'?'Credit roles in context. Take the project into the enquiry.':'Keep proof with the claim.';
  return {tail,css,guide:guide+'\n\nFooter\n'+(print?'For real set times see print.html. Link print.css and defer print.js. Add data-ts-set to existing choices only.':cue)+' Carry the last surface through. Keep the leading element at full scale. Use existing art. Check contrast and links.'};
}
