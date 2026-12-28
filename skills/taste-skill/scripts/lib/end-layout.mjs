// The art comes from the current page. No titles or filenames from the
// prompt enter the editor or its exports. Only endLayout is serialized.
import './help.mjs';
import { hash } from './style-random.mjs';

export function selectEnding(book,{summary,media,drawn}={}){
  const {kind,id,seed,steps,custom,closing,views}=book;
  if(custom||kind==='dashboard'||steps.length<8||steps.at(-1)?.part!=='finish')return;
  const has=(...labels)=>steps.some(p=>labels.includes(p.label));
  const event=has('Timetable','Tickets','Lessons','Programme','Attend');
  const visit=kind==='place'||has('Departure','Visit')||event;
  const outing=visit&&has('Day')&&has('Work','Collection','Activity','Stalls');
  const purchase=kind==='product'||has('Copies','Pack');
  const studio=kind==='portfolio';
  const listening=has('Playback','Listen');
  const picture=!closing&&!listening&&['photo','work','film'].includes(media);
  const local=[],common=[];
  // A poster does not imply a landscape. A collection needs actual views.
  if(picture){
    if(!event&&(visit||studio||kind==='site'))local.push('panorama');
    if(studio||(visit&&!event))local.push('postcard');
    if(views>=3&&(studio||purchase||has('Collection','Selection')||event))local.push('selection');
  }
  if(media==='model'||(purchase&&(picture||has('Pack','Copies','Object'))))local.push('object');
  if(event||outing||has('Departure','Time'))local.push('date');
  if(visit)local.push('visit');
  if(studio||has('Contact','Enquiry','Commission','Service'))local.push('address');
  else if(has('Arrival'))common.push('address');
  if(kind==='software'||has('Usage'))local.push('guide');
  if(!closing&&(media==='work'||listening||has('Trace')))local.push('imprint');
  if(steps.some(p=>p.part==='work'))common.push('return');
  if((!visit&&!purchase)||has('Collection','Range','Serving','Spread'))common.push('next');
  if(!closing&&!local.includes('imprint')&&(purchase||studio||kind==='software'||kind==='site'))common.push('imprint');
  if(!picture||local.length+common.length<5)common.push('directory');
  // Give routes specific to the material more chances than a general
  // index. Draw without replacement within a sheet. The effective seed
  // still reproduces the first result on its own.
  const pool=book.seam?['directory',...local.concat(common).filter(k=>['date','address','next'].includes(k))]:[...local,...common,...local];
  if(outing&&!book.seam)pool.push('date','visit','return');
  const fresh=pool.filter(key=>!drawn?.has('end/'+key));
  const options=fresh.length?fresh:pool;
  const pick=book.motif==='art/lineup/5'&&!drawn?.has('end/imprint')?'imprint':
    options[(hash('end/'+id+'/'+book.task)+((seed^seed>>>16)>>>0))%options.length];
  if(summary)drawn?.add('end/'+pick);
  return pick;
}

export function endLayout(name,still=false){
  const motion=rules=>still?'':`@supports (animation-timeline: view(0px)) {
  @media screen and (prefers-reduced-motion: no-preference) and (forced-colors:none) {
${rules}
  }
}`;
  // Read in this order on a phone. Each grid moves whole groups only.
  const layouts={
    panorama:[
      'destination routes credits view',
      '4fr 2fr 1.7fr','"destination routes credits" "view view view"',
      'Pull back from a detail. Run the full scene edge to edge under the links. Leave the picture clear to the bottom.',
      `& [data-end=view]:where(:has(img,svg)) { margin: 0 calc(-1 * var(--ts-edge)) calc(-1 * var(--ts-base)); overflow: clip; }
& [data-end=view] :is(img,svg) { width: 100%; height: clamp(16rem,31vw,36rem); object-fit: cover; object-position: var(--focus,50% 56%); }`,
      'view','scale(1.12) translateY(3%)'
    ],
    postcard:[
      'picture address routes credits',
      '1.1fr 1fr','"picture address" "picture routes" "picture credits"',
      'Set a vertical crop beside the way there. Let the address or map link open the route.',
      `& [data-end=picture] { align-self: stretch; }
& [data-end=picture] :is(img,svg) { width: 100%; height: clamp(18rem,36vw,41rem); object-fit: cover; object-position: var(--focus,center); }
& [data-end=address] { align-self: end; }
& [data-end=routes] { font-size: clamp(1.25rem,2.1vw,2.1rem); }
& [data-end=credits] { align-self: end; }`,
      'picture','translateY(4%) scale(.96)'
    ],
    selection:[
      'works contact routes credits',
      '2fr 1fr 1fr','"works works works" "contact routes credits"',
      'Make a picture index of real work. Let each frame open its own project or selection. Give the first twice the width.',
      `& [data-end=works] { display: flex; flex-wrap: wrap; gap: .75rem; }
& [data-end=works] a { flex: 1 1 min(100%,11rem); font-size: clamp(1rem,1.4vw,1.5rem); }
& [data-end=works] a:first-child { flex-grow: 2; }
& [data-end=works] img { width: 100%; height: clamp(10rem,21vw,25rem); object-fit: cover; object-position: var(--focus,center); margin-bottom: .65rem; }
& [data-end=contact] { font-size: clamp(1.65rem,3vw,3rem); line-height: 1.1; }
@media (max-width: 800px) {
  & [data-end=works] a { flex-basis: 40%; }
  & [data-end=works] a:first-child:nth-last-child(odd) { flex-basis: 100%; }
}`,
      'works','translateY(-3%) scale(.95)'
    ],
    object:[
      'object support routes credits',
      '1fr 1.25fr 1fr','"support object routes" "credits credits credits"',
      'Between the price and links, stand the selected product at display size. Match the finish. Try aperture.mjs with mask.css.',
      `& [data-end=object] { --size: clamp(17rem,34vw,36rem); align-self: center; text-align: center; }
& [data-end=object] > :is(img,svg) { width: 100%; height: var(--size); object-fit: contain; }
& [data-end=object] > .ts-cut { width: min(100%,calc(var(--size) * var(--ts-cut-ratio,.8))); margin: auto; }
& [data-end=support], & [data-end=routes] { align-self: center; font-size: clamp(1.25rem,2.1vw,2.75rem); line-height: 1.2; }
& [data-end=support] strong { display: block; font-size: 1.5em; font-weight: inherit; margin-bottom: .15em; }
& [data-end=credits] { justify-self: center; }`,
      'object','translateY(5%) scale(.9)'
    ],
    date:[
      'when where routes credits',
      '1.35fr 1fr','"when where" "routes credits"',
      'Make the chosen date or time the largest type. Pair it with the place. Update both with the schedule.',
      `& [data-end=when] { font-size: clamp(2.4rem,7vw,7.5rem); font-variant-numeric: tabular-nums; line-height: 1; text-wrap: balance; }
& [data-end=where] { align-self: center; font-size: clamp(1.45rem,3vw,3.8rem); line-height: 1.15; }
& [data-end=where] :is(svg,img) { width: 2.25em; margin-bottom: .4em; }
& [data-end=routes] { flex-direction: row; }`,
      'where','rotate(-24deg) scale(.8)'
    ],
    visit:[
      'address hours landmark routes credits',
      '1.2fr 1.25fr','"landmark address" "landmark hours" "landmark routes" "credits credits"',
      'Show the exact entrance at the scale of a sign. Place directions and times beside it once.',
      `& [data-end=hours] { font-size: clamp(1.125rem,1.8vw,2rem); font-variant-numeric: tabular-nums; }
& [data-end=hours] dl { margin: 0; display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: .45em 1em; }
& [data-end=hours] dd { margin: 0; }
& [data-end=routes] { flex-direction: row; }
& [data-end=landmark] { align-self: center; }
& [data-end=landmark] :is(svg,img) { width: 100%; max-height: min(60svh,32rem); object-fit: contain; }
& [data-end=credits] { justify-content: flex-end; }`,
      'landmark','translateX(-4%) scale(.96)'
    ],
    address:[
      'contact identity routes credits',
      '1.5fr 1fr 1fr','"contact contact contact" "identity routes credits"',
      'Set a working contact link across the top. Pair a detail from the work with the enquiry below.',
      `& [data-end=contact] { font-size: clamp(2.3rem,6.6vw,7.5rem); line-height: 1.06; text-wrap: balance; }
& [data-end=contact] a { text-decoration-thickness: .045em; text-underline-offset: .12em; }
& [data-end=identity] { display: flex; align-items: center; gap: .5em; font-size: clamp(1.3rem,2vw,2.5rem); }
& [data-end=identity] :is(img,svg) { max-height: 2.8em; max-width: 38%; object-fit: contain; }`
    ],
    return:[
      'review result routes credits',
      '2.1fr 1fr','"review review" "result routes" "credits credits"',
      'Give the preview a full row. After a choice, put the actual result there. Link straight back to edit it.',
      `& [data-end=review] :is(img,svg) { width: 100%; height: clamp(14rem,31vw,30rem); object-fit: cover; object-position: var(--focus,center); }
& [data-end=result] output { font: inherit; }
& [data-end=routes] { align-self: center; }
& [data-end=credits] { justify-content: flex-end; }`
    ],
    next:[
      'next routes credits',
      '2fr 1fr','"next next" "routes credits"',
      'Use the next work as a large link. For a shared cover put img[data-ts-via] inside. Match the destination. See via.js if present.',
      `& [data-end=next] { font-size: clamp(2.25rem,6.5vw,7.5rem); line-height: 1.04; text-wrap: balance; }
& [data-end=next] a { display: flex; align-items: center; gap: .6em; }
& [data-end=next] a:has(> img[data-ts-via]) { display:grid; grid-template-columns: minmax(0,1.3fr) minmax(0,1fr); grid-auto-flow:column; gap:3vw; }
& [data-end=next] a > img[data-ts-via] { width:100%; height:auto; aspect-ratio:auto; max-height:56svh; object-fit:contain; }
@media (max-width:800px) {
  & [data-end=next] a:has(> img[data-ts-via]) { grid-template-columns: minmax(0,1fr) auto; grid-auto-flow:row; }
  & [data-end=next] a > img[data-ts-via] { grid-column:1/-1; }
}
${motion(`    & [data-end=next] a:not(:focus-visible) > img[data-ts-via] {
      transform-origin: right;
      animation: ts-into cubic-bezier(.42,0,.15,1) both;
      animation-timeline: view(0px);
      animation-range: entry 0% entry 96%;
    }
    @keyframes ts-into {
      from { clip-path: inset(0 6% 0 52%); transform: perspective(70vw) rotateY(-27deg); }
      to { clip-path: inset(0); transform: none; }
    }`)}
& [data-end=next] img { width: min(32%,5em); height: min(36svh,4em); object-fit: contain; }
& [data-end=routes] { flex-direction: row; }`
    ],
    imprint:[
      'destination routes mark credits',
      '1.8fr 1fr','"destination routes" "mark mark" "credits credits"',
      'Extend a motif from the work below the links. Let it meet the bottom edge. No motif? Let the links carry it.',
      `& [data-end=mark] :is(svg,img) { width: 100%; max-height: 38svh; object-fit: contain; color: inherit; }
& [data-end=credits] { justify-content: space-between; }`,
      'mark','translateY(6%) scale(.97)'
    ],
    guide:[
      'guide routes credits',
      '2fr 1fr','"guide guide" "routes credits"',
      'Give half the width to the working result. Update it with the demo. Attach the next action here.',
      `& [data-end=guide] { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(100%,21rem),1fr)); gap: var(--ts-edge); align-items: center; font-size: clamp(2rem,4vw,5rem); line-height: 1.08; text-wrap: balance; }
& [data-end=routes] { flex-direction: row; }
& [data-end=guide] > :is(img,svg) { width: 100%; max-height: 54svh; object-fit: contain; }
${motion(`    & [data-end=guide] > svg { view-timeline: --ts-guide; view-timeline-inset: 0px; }
    & [data-end=guide] > svg path[data-ts-trace][pathLength="1"] {
      stroke-dasharray: 1;
      animation: ts-route cubic-bezier(.36,0,.2,1) both;
      animation-timeline: --ts-guide;
      animation-range: entry 0% entry 90%;
    }
    @keyframes ts-route { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }`)}`
    ],
    directory:[
      'routes identity credits',
      '2fr 1fr','"routes identity" "routes credits"',
      'Make the main destinations the largest type. Group links by task. Skip the section index.',
      `& [data-end=routes] { font-size: clamp(1.6rem,4vw,4.5rem); line-height: 1.1; gap: .35em; }
& [data-end=identity] { font-size: clamp(1.4rem,2.5vw,3rem); }
& [data-end=identity] :is(img,svg) { max-height: clamp(6rem,14vw,12rem); margin-bottom: .35em; }
& [data-end=routes] a:is(:hover,:focus-visible) { text-decoration-thickness: .045em; text-underline-offset: .11em; }
& [data-end=credits] { align-self: end; }`
    ]
  };
  return Object.hasOwn(layouts,name)?layouts[name]:layouts.directory;
}
