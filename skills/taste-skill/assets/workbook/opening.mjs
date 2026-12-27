// Plan a view at reading distance before deciding which tracks to use.
// Six drawings with different controls under the same title still make
// the same first impression. Only compare readings the evidence supports.
import {opposing,order,silhouette,slots} from './grid.mjs'

const subject = /[mnoqdtl]/
const intro = /[hi]/
const tool = /(?:\b(?:accept|approve|reject|audit|paste|publish|enter|edit|revise|undo|move|select|click|tap|pick|choose|switch|toggle|filter|configure|review|mark|ask|change|type|search|reply|write|resize|correct|answer|test|find|drag|run|try|calculate|compare|apply|build|remove|fix|add|preview|modify|interact|annotate|play|query|sort|adjust|suche\w*|wähl\w*|auswähl\w*|prüf\w*|ändern|bearbeit\w*|wechsel\w*|spiel\w*|probier\w*|test\w*|anpassen|vergleiche?\w*|anwenden|markieren|filter\w*|übernehmen|verwend\w*|korrigier\w*|schreib\w*|streich\w*|verschieb\w*|eingeben|berechnen|erstell\w*)\b|(?:^| )überprüf\w*)/iu
const comparison = /\b(before|after|both|vs|compare|two|different|between|alternate|alongside|together|original|side by side|revisions?|pair|old|versions?|parallel|against|beide|paar|vorher|nachher|zusammen|nebeneinander|verschiedene|zwe[iI]|vergleich\w*|versionen)\b/i

export function reading(row) {
  if(row.paired)return 'sides'
  if(row.back)return 'picture'
  const lines=row.wide.split('/')
  const title=lines.findIndex(s=>intro.test(s))
  const work=lines.findIndex(s=>subject.test(s))
  if(work<0)return 'words'
  if(title<0)return 'inside'
  if(lines.some(s=>/[mnoqd]+[hi]+[mnoqd]+/.test(s)))return 'around'
  if(work===title)return 'mosaic'
  if(work>title)return 'top'
  const after=lines.slice(title+1).some(l=>subject.test(l))
  return after?'across':'below'
}

// Count relationships a reader can see. A new picture count, a mirrored
// split or the opposite reading order of two bands buys no extra vote.
// The operational readings have their own markup in template().
export function relationship(row) {
  const shape=row.reading||reading(row)
  if(shape==='sides')return 'split'
  if(shape==='picture')return 'field'
  if(shape==='edit'||shape==='nest')return 'work'
  if(shape==='top'||shape==='below')return 'stack'
  if(shape==='around')return 'bracket'
  return shape
}

const roles={i:'offer and action',d:'working view',c:'controls',m:'main view',n:'second view'}

// Reframe real views only. One source never turns into two copies.
// These are adaptations of the installed grids, not extra catalog entries.
function edition(base,name,wide,phone) {
  const shape={wide,phone}
  const keys=order(shape).join('')
  const seats=Object.fromEntries([...keys].map(k=>[k,roles[k]??slots[k]]))
  if(name==='edit') {
    seats.i='name the task beside its controls'
    seats.c='actual inputs in the same group as the title'
    seats.d='result connected to those inputs'
  }
  if(name==='nest'){
    seats.i='offer inside the selected record'
    seats.d='one live workspace around that selection'
  }
  return {...base,...shape,order:keys,seats,form:'integrated',paired:opposing(shape),
    shape:(name==='edit'||name==='nest'?name+'/':'')+silhouette(shape),reading:name,rank:base.rank-.08}
}
export function openings(pool,spec,brief) {
  const variants=[]
  const working=spec.source==='ui'||spec.source==='data'
  const live=working&&tool.test(spec.goal)
  const twin=spec.views>=2&&(!working||comparison.test(spec.goal))
  for(const row of pool){
    const read=reading(row)
    variants.push({...row,reading:read})
    if(row.paired||row.back||!subject.test(row.order)||!intro.test(row.order))continue
    const views=row.order.match(/[mnoqd]/g)?.length||0
    if(!views)continue
    // A real operation can be the composition. Reserve the same real
    // control surface on small screens. No caption or extra demo card.
    if(live&&read==='top'&&row.order.includes('c')){
      variants.push(edition(row,'edit','iiiicc/dddddd','i/c/d'))
    }
    if(live&&read==='top'&&!row.order.includes('c')&&(row.order.includes('d')||views===1&&row.order.includes('m'))){
      variants.push(edition(row,'nest','dddddd/iiiiii','d/i'))
    }
    if(twin&&views>=2&&read==='top') {
      // Retain a common axis between two states, not two mock devices.
      const k=working?'d':'m'
      variants.push(edition(row,'across',k+'/i/n',k+'/i/n'))
    }
    if(twin&&views>=2&&read==='below'&&brief.title.length<=52){
      variants.push(edition(row,'around','mmiiiinn','i/m/n'))
    }
    if(read==='top'&&views===1&&!row.order.includes('c')){
      const k=working?'d':'m'
      variants.push(edition(row,'below',k+'/i',k+'/i'))
    }
  }
  return variants
}

const advice={
  top:'Use one short introduction above the work. Keep its description and action with the title. Nothing in the opposite corner.',
  below:'Let the work fill the width immediately under navigation. Put a compact heading and action directly at its foot, visible within the same screen. No headline above the work.',
  across:'Put the offer between two stages of the same subject. Match their shared edge. Use close views that show exactly what changed. On phones keep one useful view before the offer.',
  around:'Give each outer view a different job. Connect the two at a common height with the short offer between them. Check all three at a glance. No repeated thumbnails.',
  edit:'Put the title and a populated control on the same input line. Run the operation on the work touching that line. Keep the offer clear when the value changes. Skip the separate introduction.',
  nest:'Begin inside the product. The title belongs to a selected item among real neighbours. Change that item in place. Keep the surrounding work in view and avoid a second title or a separate pitch.',
  picture:'Compose inside the real picture. Leave the subject visible. Sample the quiet area for contrast and choose a new focal point on narrow screens.',
  mosaic:'Place unequal pieces of the work against the words on the same baseline. Make the largest view carry the offer. Crop for different details.',
  sides:'Use this one division for the whole page. Keep the two sides close in optical weight and the main action next to its effect.',
  words:'Typeset a specific offer as the composition. Give the visitor an immediately useful action at the same scale.',
  inside:'Open inside the work. Keep its most important operation in reach.'
}
export const stageNote=row=>advice[row.reading]

// CSS only for the selected composition. The grid retains source order
// on phones. No hidden overflow, viewport lock or transform over controls.
export function stageCSS(row) {
  const key=row.reading
  if(!key||!Object.hasOwn(advice,key))return ''
  const frame='.wb-cover .wb-frame[data-opening="'+key+'"]'
  const group=frame+' > :is([data-slot="i"],[data-slot="h"])'
  const work=frame+' > :is([data-slot="m"],[data-slot="d"],[data-slot="n"])'
  const css=[
    group+' { min-inline-size: 0; inline-size: 100%; box-sizing: border-box; }',
    group+' > p { max-inline-size: 50ch; text-wrap: pretty; }'
  ]
  if(key==='picture'||key==='sides'||key==='words')return css.join('\n')
  if(key==='nest'||key==='edit'){
    const desk=frame+' > .wb-work'
    // Only collapse the tracks when the controls really are nested. A host
    // that renders separate cells still needs the named grid areas.
    css.push(frame+':has(> .wb-work) { grid-template: auto / minmax(0,1fr); --wb-space: clamp(1rem, 3svh, 2.5rem); --wb-gap: 0px; }',
      desk+' { grid-area: 1 / 1; display: grid; grid-template-columns: minmax(0,1fr); align-items: center; inline-size: 100%; }',
      desk+' > * { min-inline-size: 0; max-inline-size: 100%; box-sizing: border-box; }',
      desk+' > .wb-task { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: flex-start; gap: .75rem 1.15rem; }',
      desk+' > .wb-task > .wb-heading { min-inline-size: min(100%, 16rem); flex: 0 1 var(--wb-line, 42rem); }',
      desk+' > .wb-task > :is(.wb-value,[data-slot="c"]) { display: flex; align-items: center; flex-wrap: wrap; gap: .75rem; min-inline-size: 0; max-inline-size: 100%; }')
    if(key==='nest')css.push(desk+' > .wb-task { padding-block: clamp(.85rem, 2.8cqi, 2.25rem); }',
      desk+' > .wb-task > .wb-heading { flex-basis: var(--wb-line, 34rem); }')
    return css.join('\n')
  }
  if(key==='top'){
    css.push(frame+' { padding-block-start: var(--wb-inset, clamp(1.25rem, 3.5svh, 4rem)); }')
  }else if(key==='below'||key==='across'){
    css.push(frame+' { --wb-space: clamp(1rem, 2.4svh, 2rem); --wb-gap: clamp(.85rem, 2.5svh, 2rem); max-inline-size: none; }')
    if(key!=='across'){
      css.push(work+' { inline-size: 100%; box-sizing: border-box; }',
        work+' > :where(img:only-child,video:only-child) { display: block; inline-size: 100%; block-size: clamp(12rem, min(55svh, 60cqi), 56rem); object-fit: cover; object-position: var(--wb-focus-point, center); }')
    }
    if(key==='across')css.push(work+' > :where(img:only-child,video:only-child) { display: block; inline-size: 100%; block-size: clamp(9rem, min(29svh, 46cqi), 28rem); object-fit: cover; object-position: var(--wb-focus-point, center); }')
  }else if(key==='around'){
    css.push('@container wb (min-width: 62rem) { '+group+' { text-align: center; } '+group+' > p { margin-inline: auto; } }')
  }
  return css.join('\n')
}
