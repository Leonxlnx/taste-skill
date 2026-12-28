import {paintTools} from '../../scripts/lib/paint-engine.mjs'

const {decode,hex,contrast}=paintTools()
export const canOverlay=palette=>!!palette?.ink&&!!palette.paper&&contrast(palette.ink,palette.paper)>=5

// Lighten never goes below the result over black. Darken never exceeds
// the result over white. Test the final sRGB values, including quantization.
export function backing(ink,paper) {
  const light=contrast(ink,'#000000')<contrast(paper,'#000000')
  const edge=light?0:255
  const rgb=decode(paper)
  let a=99
  for(;a>0;a--) {
    const mixed=hex(rgb.map(c=>edge+(c-edge)*a/100))
    if(contrast(ink,mixed)<5)break
  }
  return {ink,paper,mode:light?'lighten':'darken',alpha:Math.min(1,(a+2)/100)}
}

// Only back=m uses absolute art. Seam already has its own paper inlay.
// layoutCSS validates the id before invoking this helper.
export function coverInk(rows,palette) {
  const ids=[...new Set(rows.filter(r=>r.back==='m').map(r=>r.id))]
  if(!ids.length)return ''
  if(ids.some(id=>!/^[a-z][a-z0-9-]+$/.test(id)))throw Error('Invalid layout id')
  const base='.wb-frame:is('+ids.map(id=>'[data-grid="'+id+'"]').join(',')+')'
  const frame=base+':where(:not([data-wb-lift]))'
  const media=' > [data-slot="m"]'
  const lift=media+' { position: relative; grid-area: -1 / 1 / span 1 / -1; inset: auto; z-index: auto; pointer-events: auto; block-size: clamp(12rem, min(48svh,64cqi), 38rem); }'
  // Select children of the heading and standalone copy separately.
  const lines=':is('+frame+' > .wb-heading > :is(h1,h2,p), '+frame+' > :is(.wb-prose,[data-slot]:not(.wb-heading,.wb-primary,[data-slot="m"],[data-slot="n"],[data-slot="o"],[data-slot="q"])))'
  const css=[
    base+media+' :where(img,video), '+base+' > :is(img,video)[data-slot="m"] { object-position: var(--wb-focus-point, center); }'
  ]
  // Keep the text and work in flow when the brand or its margin for
  // edge softening is unknown. A forced palette needs the same care.
  if(!canOverlay(palette))return [...css,base+lift].join('\n')
  const light=contrast(palette.paper,'#000000')>contrast(palette.ink,'#000000')
  const [ink,shade]=light?[palette.paper,palette.ink]:[palette.ink,palette.paper]
  const normal=backing(ink,shade), reverse=backing(shade,ink)
  const where=side=>rows.filter(r=>r.back==='m'&&(r.anchor||'center')===side).map(row=>'.wb-frame[data-grid="'+row.id+'"]:not([data-wb-lift])').join(', ')
  // Back the *group* with one layer spanning the occupied grid tracks.
  // Local shadows accumulate where copy follows the title on a phone.
  // Anchor the falloff at the start, end or both edges of those tracks.
  const colors=({ink,paper,mode,alpha})=>' { --wb-local-ink: '+ink+'; --wb-local-paper: '+paper+'; --wb-local-alpha: '+alpha+'; --wb-local-blend: '+mode+'; }'
  return [...css,
    base+'[data-wb-lift]'+lift,
    '@media print, (forced-colors: active) { '+base+lift+' }',
    '@media screen and (forced-colors: none) {',
    '  '+frame+media+' { z-index: -2; }',
    '  '+frame+' { overflow: clip; }',
    '  '+frame+' { --wb-reach: clamp(8rem, 39svh, 36rem); --wb-veil: calc(-1 * var(--wb-reach)); --wb-veil-axis: to bottom; --wb-veil-mask: linear-gradient(var(--wb-veil-axis), transparent, #0001 calc(var(--wb-reach)*.2), #0005 calc(var(--wb-reach)*.4), #000b calc(var(--wb-reach)*.6), #000e calc(var(--wb-reach)*.8), #000 var(--wb-reach)); }',
    where('center')?'  '+where('center')+' { --wb-veil-mask: linear-gradient(to bottom, transparent, black var(--wb-reach),black calc(100% - var(--wb-reach)), transparent); }':'',
    where('start')?'  '+where('start')+' { --wb-veil-axis: to top; }':'',
    '  '+frame+colors(normal),
    '  '+frame+'[data-wb-reverse]'+colors(reverse),
    '  '+lines+' { position: relative; color: var(--wb-local-ink); inline-size: fit-content; }',
    '  '+frame+'::before { content: ""; position: absolute; z-index: -1; pointer-events: none; grid-row: 1 / -1; inset: var(--wb-veil) 0; background: var(--wb-local-paper); mask-image: var(--wb-veil-mask); opacity: var(--wb-local-alpha); mix-blend-mode: var(--wb-local-blend); }',
    '  '+frame+' .wb-link:not(.wb-primary) { color: var(--wb-local-ink); }',
    '  '+frame+' .wb-primary:where(:not(:focus-visible,:active)) { box-shadow: 0 0 0 1px var(--wb-paper); }',
    '}'
  ].filter(Boolean).join('\n')
}
