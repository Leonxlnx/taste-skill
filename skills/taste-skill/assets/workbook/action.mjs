// The fit is relative to the selected type. A compact action still has a
// full touch target. Do not prescribe shape in an existing design system.
export function actionCSS(type,motion,dashboard=false){
  if(!type)return ''
  const square=type.voice==='technical'||type.voice==='sharp'
  const printed=type.voice==='printed'
  const [family,weight,width]=type.title
  const hard=square&&width<=95
  const round=!square&&!printed&&['jost','figtree','anybody','familjen','bricolage'].includes(family)
  const radius=hard?'0':printed?'.13em':square?'.35em':round?'2em':'.72em'
  const bevel=printed&&weight>660?'2px':'1px'
  const gap=dashboard?'.5em .875em':square?'.69em 1.13em':round?'.79em 1.4em':'.8em 1.26em'
  const hit='.wb-primary:where(button,a[href],[role="button"])'
  const ready=hit+':where(:not(:disabled, [aria-disabled="true"]))'
  const cues=motion==='still'?'':[
    '@media (prefers-reduced-motion: no-preference) {',
    '  '+ready+' { transition: background-color 140ms, box-shadow 140ms; }',
    '}'
  ].join('\n')
  return [
    hit+' { display:inline-flex; align-items:center; justify-content:center; gap:.625em; max-inline-size:100%; min-block-size:44px;',
    '  min-inline-size:min(100%,44px); border-radius:var(--wb-radius,'+radius+'); padding:var(--wb-padding,'+gap+');',
    '  border-width:'+bevel+'; text-decoration:none; text-align:center; box-sizing:border-box; white-space:normal; overflow-wrap:anywhere; }',
    hit+' > :where(svg,img) { flex-shrink:0; }',
    hit+':where(.wb-compact) { --wb-padding:.45em .875em; }',
    ready+' { cursor:pointer; }',
    hit+':where(:disabled,[aria-disabled="true"]) { cursor:not-allowed; border-style:dashed; }',
    '@media screen and (forced-colors:none) {',
    '  '+hit+':where(:disabled,[aria-disabled="true"]) { background:var(--wb-paper); color:var(--wb-muted); }',
    '  '+ready+':focus-visible { box-shadow:0 0 0 6px var(--wb-paper); outline:3px solid var(--wb-focus); outline-offset:3px; }',
    '  '+ready+':active { box-shadow:inset 0 0 0 2px var(--wb-label); }',
    '  '+ready+':active:focus-visible { box-shadow:inset 0 0 0 2px var(--wb-label),0 0 0 6px var(--wb-paper); }',
    '}',
    '@media (forced-colors:active) {',
    '  '+hit+' { color:ButtonText; background:ButtonFace; border:solid 1px ButtonText; }',
    '  '+hit+':focus-visible { outline:3px solid Highlight; outline-offset:3px; }',
    '}',
    cues,''
  ].join('\n')
}
