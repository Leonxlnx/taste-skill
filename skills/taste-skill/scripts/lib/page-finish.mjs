// The editor serializes this function. Only fixed library strings enter HTML.
// The real name, addresses, contact details and links belong to the author.
import './help.mjs';

export function pageFinish({kind,seed,steps,custom}){
  if(custom||kind==='dashboard'||steps.length<8||steps.at(-1)?.part!=='finish')return;
  const place=kind==='place',shop=kind==='product',work=kind==='portfolio',app=kind==='software';
  const detail=place?'Visitor details grouped by destination':
    shop?'Help with the order and delivery':
    work?'Availability and how to get in touch':
    app?'Help with access or the next integration':'Where to go after this visit';
  const direction=app?
    'One editor. Keep the active command, response and copy action together. Use native code spacing, quiet syntax colors and no line numbers unless referenced. Then render the output at its destination. Keep the calculator beside the comparison or stack them at the same width.':
    place?
    'Use a single surface for comparing options. Align prices or times. Carry the selected name and picture through the next action. Check gallery controls by touch, keyboard and return.':
    shop?
    'Compare the label with the page type at actual size. Keep distinctive lettering on the pack. Borrow a quieter weight for facts. Sample the package before adding any background color.':
    work?
    'Give the work room. Put credit and role in one sentence. If there is sound, keep playback by the work and give the enquiry the selected project.':
    'Keep one idea together. Pair a claim with the view that proves it.';
  // Let the ending change shape with the material. The last visible surface
  // can carry through the footer, including when a full scene owns the finish.
  const key=((seed^seed>>>16)>>>0)%3;
  const grid=[
    '"identity routes service" "terms terms terms"',
    '"identity identity identity" "service routes terms"',
    '"service routes routes" "identity identity terms"'
  ][key];
  const order=[['identity','routes','service','terms'],['identity','service','routes','terms'],['service','routes','identity','terms']][key];
  const fields={
    identity:['div',work?'A last detail from the work or the signature':'Return to the opening artwork or use the real mark'],
    service:['div',detail],
    routes:['nav','Useful return links grouped by task. Label this navigation in the page language'],
    terms:['div','Verified credits and required links together']
  };
  const block=name=>{
    const [tag,note]=fields[name];
    return '  <'+tag+' class="ts-'+name+'"><!-- '+note+' --></'+tag+'>';
  };
  const tail='<!-- Move outside main. Adapt your existing footer if present. Omit unsupported slots. -->\n'+
    '<footer class="ts-end">\n'+order.map(block).join('\n')+'\n</footer>\n';
  const css=`
.ts-end {
  box-sizing: border-box;
  display: grid;
  align-items: ${key===2?'end':'start'};
  grid-template-columns: ${key===0?'1.4fr 1fr 1fr':key===1?'1fr 1.4fr 1fr':'1fr 1fr 1.1fr'};
  grid-template-areas: ${grid};
  gap: clamp(2rem,4vw,5rem);
  padding: clamp(3rem,7vw,8rem) clamp(1.25rem,4vw,6rem) clamp(2rem,4vw,5rem);
  overflow-wrap: anywhere;
}
.ts-end > * { min-width: 0; }
.ts-end > .ts-identity { grid-area: identity; }
.ts-end > .ts-service { grid-area: service; }
.ts-end > .ts-routes { grid-area: routes; display: flex; flex-wrap: wrap; gap: .6rem 1.5rem; }
.ts-end > .ts-terms { grid-area: terms; }
.ts-end :is(img,svg) { display: block; max-width: 100%; height: auto; }
.ts-end > :empty, .ts-end:not(:has(> :not(:empty))) { display: none; }
.ts-end:is(:has(> :empty),:not(:has(> :nth-child(4)))) { grid-template-areas: none; grid-template-columns: repeat(auto-fit,minmax(min(100%,15rem),1fr)); }
.ts-end:is(:has(> :empty),:not(:has(> :nth-child(4)))) > * { grid-area: auto; }
.ts-end a { color: inherit; text-underline-offset: .22em; }
@media (max-width: 800px) {
  .ts-end { display: flex; flex-direction: column; align-items: stretch; gap: 1.6rem; }
}`;
  return {tail,css,guide:direction+'\n\nFooter\n'+detail+'. Give it a complete composition with the site identity and real return paths. Keep the last material in view. Omit unsupported links, repeated calls to action and empty columns.'};
}
