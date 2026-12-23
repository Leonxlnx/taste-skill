// Only fixed library strings enter HTML. The author supplies the contents.
import './help.mjs';
import { endLayout } from './end-layout.mjs';

export function pageFinish({kind,steps,custom,ending,motif,still}){
  if(custom||kind==='dashboard'||steps.length<8||steps.at(-1)?.part!=='finish')return;
  const [order,cols,areas,cue,detail,art,from]=endLayout(ending,still);
  const print=motif==='art/lineup/5'&&ending==='imprint';
  const fields={
    destination:'Name the place or project',
    contact:'Direct contact',
    view:'Reuse a wide view. Set --focus on the subject',
    address:'Address, meeting point or contact',
    picture:'Existing portrait or close view',
    when:'Date or chosen time',
    where:'Place and directions',
    hours:'Hours or details in a dl with dt and dd',
    object:'Show the product in view',
    support:'Name in strong with price, or order help',
    routes:'Link named destinations. Label this nav in the page language',
    works:'Two to five real links with pictures and names. Label this nav',
    landmark:'Fill this side with a sign, drawing or view of the approach',
    credits:'Required links and credits',
    identity:'Mark, detail or signature',
    review:'Current view or real result',
    result:'Name the subject. Resume only after a choice',
    next:'Link the real title. Existing image optional',
    mark:'Reuse a drawing or motif from this page',
    guide:'Show the current result beside a direct link'+(still?'':'. For a line draw, use a direct child SVG. Mark its stroke path with data-ts-trace and pathLength="1". Keep labels still')
  };
  const names=order.split(' ');
  const block=name=>{
    const tag=['routes','works'].includes(name)?'nav':name==='address'?'address':'div';
    if(print&&name==='mark')return '  <div data-end="mark" data-ts-print><!-- For existing set controls only. See print.js --></div>';
    return `  <${tag} data-end="${name}"><!-- ${fields[name]} --></${tag}>`;
  };
  const tail='<!-- Outside main. Share one lead and action with the close. Remove unused slots. -->\n'+
    '<footer class="ts-end">\n'+names.map(block).join('\n')+'\n</footer>\n';
  const scope='.ts-end',slot=key=>scope+' > [data-end='+key+']';
  const assigned=names.map(k=>slot(k)+' { grid-area: '+k+'; }').join('\n');
  // Missing small print must not turn a full composition into columns.
  // Remove its row when the other cells span it. Otherwise expand routes.
  const brief=areas.match(/"[^"]+"/g).filter(row=>!row.includes('credits')||
    row.match(/[a-z]+/g).some(k=>k!=='credits'&&!areas.replace(row,'').includes(k))).join(' ').replace('credits','routes');
  // A switched-out choice must not occupy a grid cell or inherit display:flex.
  const hidden='[hidden]:not([hidden="until-found" i])';
  const filled=':not(:empty,'+hidden+')';
  const short=scope+':is('+names.filter(k=>k!=='credits').map(k=>':not(:has(> [data-end='+k+']'+filled+'))').join(',')+')';
  const movement=still||!art?'':`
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
${scope}:where(:not(:has(> [data-end=credits]${filled}))) { grid-template-areas: ${brief}; }
${short} { grid-template-areas: none; grid-template-columns: repeat(auto-fit,minmax(min(100%,16rem),1fr)); }
${short} > [data-end] { grid-area: auto; margin: 0; }
.ts-end > [data-end]:empty, .ts-end:not(:has(> ${filled})) { display: none; }
:is(.ts-end, .ts-end *)${hidden} { display: none !important; }
@media (max-width: 800px) {
  .ts-end { display: flex; flex-direction: column; align-items: stretch; gap: 1.75rem; }
  .ts-end > [data-end] { align-self: stretch; }
}${movement}`;
  const guide=kind==='software'?
    'Teach the first move in place. Put plan limits by the affected control. Save a separate FAQ for explicit requests. For code, one readable editor and Copy by the command.':
    kind==='place'?'Align prices or times. Keep choices on review, return and keyboard edits.':
    kind==='product'?'Match label, type and color at actual size. Keep lettering on the pack.':
    kind==='portfolio'?'Credit roles. Keep the project in the enquiry.':'Keep proof with the claim.';
  return {tail,css,guide:guide+'\n\nFooter\n'+(print?'Use print.html only on the page with real set controls. Link print.css and defer print.js. Add data-ts-set to existing choices.':cue)+' Compose with the last section. One surface, one full-size lead. Keep the final action in just one place. Check contrast and links.'};
}
