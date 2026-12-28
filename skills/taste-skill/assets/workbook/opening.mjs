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
  if(shape==='contact')return 'mosaic'
  if(shape==='edit'||shape==='nest')return 'work'
  if(shape==='top'||shape==='below')return 'stack'
  if(shape==='around')return 'bracket'
  return shape
}

// An original resolution, an old price or a single version is still one
// thing. Historic draws keep their available rows for exact replay.
const pairCue=/\b(vs\.?|compar(?:e|ing|ison)\w*|both|pair(?:ed)?|alongside|side by side|between|against|before (?:and|vs) after|two (?!days?\b|hours?\b|minutes?\b|people\b)|revisions|versions|parallel|old and new|original and|beide\w*|paar|vorher (?:und|mit) nachher|nebeneinander|verschiedene|zwei (?!tage?\b|stunden?\b|minuten?\b|personen\b)|vergleich\w*|versionen)\b/i

// Sampling a gallery is different from showing a disagreement. A
// bracket or a sequence either side of a title needs a meaningful pair.
export function openingWeight(row,spec) {
  const shape=relationship(row)
  // A single asymmetric collage used to take as many tickets as the
  // whole set of in-picture compositions. Keep it as a rarer choice.
  if(shape==='mosaic')return .38
  if(shape==='frieze')return spec.views>=3?.88:.2
  if(shape==='dock')return .88
  if(shape==='seam')return spec.views===2?.86:.56
  if(shape==='bracket'||shape==='across'){
    const two=pairCue.test(spec.goal)
    if(!two)return shape==='bracket'?.16:.26
    if(spec.views>2)return .55
  }
  return 1
}

// An offer can describe a result while the action supplies the verb.
// Opening a real trace or working on the part is different from opening
// a mailing list, downloading the app or joining a private beta.
const act=/^(?:retry|replay|resume|rotate|simulate|zoom|pan|transpose|compose|solve|sort|inspect|erneut|drehen|vergrößern)\b|^(?:open|see|check|view|explore)\s+(?:an? |the |your )?(?:sample|demo|trace|record|job|report|draft|preview|experiment|example|timeline|log|run|result|model)\b/i
const elsewhere=/\b(?:book a call|register|schedule (?:a )?demo|request (?:a )?(?:demo|access)|purchase|waitlist|waiting list|sign[- ]?up|beta|download|newsletter|mailing list|anmeld\w*|warteliste|herunterladen)\b/i
const staticView=/\b(?:read[- ]only|without (?:any )?(?:edits?|interaction|controls?)|no (?:interaction|controls?)|non[- ]interactive|static (?:image|view|preview|screenshot)|nur ansehen|ohne (?:interaktion|bedienung))\b/i
function active(spec,brief) {
  const action=brief.action||''
  if(staticView.test(spec.goal+' '+action))return false
  return tool.test(spec.goal)||!elsewhere.test(action)&&(tool.test(action)||act.test(action))
}

// A control inside a working view or adjacent to the heading still needs
// an explicit home after fitting removes a standalone action slot.
export function actionSeat(row) {
  if(row.role!=='hero')return row
  const key=row.reading==='nest'?'d':row.reading==='dock'?'c':[...'facih'].find(s=>row.order.includes(s))
  if(!key)return row
  const seats={...row.seats}
  if(key==='h'||key==='i')seats[key]='title with the next action'
  else if(key==='c'||key==='d')seats[key]+=' with the next action'
  return {...row,seats,action:key}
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
  if(name==='dock'){
    seats.d='the current artifact or result at working scale'
    seats.i='a short offer attached to the live view'
    seats.c='the control that changes the artifact'
  }
  if(name==='nest'){
    seats.i='offer inside the selected record'
    seats.d='one live workspace around that selection'
  }
  return {...base,...shape,order:keys,seats,form:'integrated',paired:opposing(shape),
    shape:(['edit','nest','dock'].includes(name)?name+'/':'')+silhouette(shape),reading:name,rank:base.rank-.08}
}
export function openings(pool,spec,brief) {
  const variants=[]
  const series=spec.views>=3&&(spec.source==='photo'||spec.source==='work')&&brief.title.length<=56
  const join=(spec.source==='photo'||spec.source==='work')&&spec.views>1&&brief.title.length<=42
  const working=spec.source==='ui'||spec.source==='data'
  const inspect=spec.source==='model'
  const live=(working||inspect)&&active(spec,brief)
  const twin=spec.views>=2&&(!working||comparison.test(spec.goal))
  for(const row of pool){
    const read=reading(row)
    variants.push({...row,reading:read})
    if(row.paired||row.back||!subject.test(row.order)||!intro.test(row.order))continue
    const views=row.order.match(/[mnoqd]/g)?.length||0
    if(!views)continue
    // A real operation can be the composition. Reserve the same real
    // control surface on small screens. No caption or extra demo card.
    if(live&&read==='top'&&(row.order.includes('c')||inspect&&views===1)){
      variants.push(edition(row,'edit','iiiicc/dddddd','i/c/d'))
    }
    // Keep an object the visitor can actually operate at the scale of
    // the page. A caption below a screenshot isn't a working surface.
    if(live&&read==='top'&&views===1&&brief.title.length<=52){
      variants.push(edition(row,'dock','dddddd/iiiicc','i/d/c'))
    }
    if(live&&!inspect&&read==='top'&&!row.order.includes('c')&&(row.order.includes('d')||views===1&&row.order.includes('m'))){
      variants.push(edition(row,'nest','dddddd/iiiiii','d/i'))
    }
    // A spread has three real sources with different jobs. The largest
    // sheet touches both an upright and a detail. Keep them distinct
    // when the page reflows. Never generate extra copies for symmetry.
    if(series&&views>=2&&read==='top'&&!row.order.includes('c')){
      const cut=edition(row,'contact','mmmmmmnn/iiiioonn','ii/mm/no')
      cut.removed=Math.max(0,row.removed-1)
      cut.seats.m='wide establishing view'
      cut.seats.n='upright second subject'
      cut.seats.o='close detail from a third work'
      variants.push(cut)
      // A sequence of exposures instead of three different-sized cards.
      // Let the middle view hold at least half the available width.
      if(brief.title.length<=44){
        const triptych=edition(row,'frieze','mmnnnnoo/iiiiiiii','ii/nn/mo')
        triptych.removed=cut.removed
        triptych.seats.n='the defining frame, visible first on phones'
        triptych.seats.m='a view leading into the center'
        triptych.seats.o='a third view leading out'
        variants.push(triptych)
      }
    }
    // Two genuine views can meet at a common edge. The introduction
    // straddles the joint, leaving a broad field at both outer corners.
    if(join&&views===2&&read==='top'&&!row.order.includes('c')){
      const seam=edition(row,'seam','mmmnnn/iiiiii','iii/mmm/nnn')
      seam.seats.m='first view with a quiet inner corner'
      seam.seats.n='companion view at the same scale'
      variants.push(seam)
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
  return variants.map(actionSeat)
}

const advice={
  frieze:'Read the pictures as one continuous scene. Run three different frames to the edges at a common height with no gaps. Match one horizon, direction of light or gesture across the joins. Give the middle frame the most room. Set the offer underneath. On phones start with the offer and the key frame.',
  dock:'Let the visitor operate the page itself. Open right on the result at working scale, edge to edge, with the short title and its real control meeting the lower edge. Keep that control attached while the result changes. No app window, inset card or separate pitch. On phones lead with the title.',
  top:'Use one short introduction above the work. Keep its description and action with the title. Nothing in the opposite corner.',
  below:'Let the work fill the width immediately under navigation. Put a compact heading and action directly at its foot, visible within the same screen. No headline above the work.',
  across:'Put the offer between two stages of the same subject. Match their shared edge. Use close views that show exactly what changed. On phones keep one useful view before the offer.',
  around:'Give each outer view a different job. Connect the two at a common height with the short offer between them. Check all three at a glance. No repeated thumbnails.',
  seam:'Meet two pictures at a shared edge. Set a short title and action across the seam. Reserve the inner corners of the pictures for it. Remove the overlap if it covers the work. On phones start with the offer.',
  contact:'Set three different works like a spread. Put the title in the space under the wide shot. Let the upright cross both rows. Keep the third crop close. Choose all three focal points again on phones.',
  edit:'Put the title and a populated control on the same input line. Run the operation on the work touching that line. Keep the offer clear when the value changes. Skip the separate introduction.',
  nest:'Begin inside the product. The title belongs to a selected item among real neighbours. Change that item in place. Keep the surrounding work in view and avoid a second title or a separate pitch.',
  picture:'Compose inside the real picture. Leave the subject visible. Sample the quiet area for contrast and choose a new focal point on narrow screens.',
  mosaic:'Place unequal pieces of the work against the words on the same baseline. Make the largest view carry the offer. Crop for different details.',
  sides:'Use this one division for the whole page. Keep the two sides close in optical weight and the main action next to its effect.',
  words:'Typeset a specific offer as the composition. Give the visitor an immediately useful action at the same scale.',
  inside:'Open inside the work. Keep its most important operation in reach.'
}
export function stageNote(row) {
  const base=advice[row.reading]
  if(!base||!['top','below','around','across','mosaic'].includes(row.reading))return base
  const phone=row.phone.replaceAll('/','')
  const first=phone.search(intro)
  const work=phone.search(subject)
  if(work<0||first<0)return base
  if(work>first&&(row.reading==='across'||row.reading==='below'))
    return base.replace('On phones keep one useful view before the offer.','On phones lead with the title.').replace('No headline above the work.','On phones lead with the title.')
  if(work<first&&(row.reading==='top'||row.reading==='around'))return base+' On phones lead with the work.'
  return base
}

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
  if(key==='dock'){
    const stage=frame+' > [data-slot="d"]'
    const tools=frame+' > [data-slot="c"]'
    css.push(frame+' { max-inline-size: none; --wb-gap: 0px; --wb-space: 0px; --wb-gutter: 0px; align-content: stretch; grid-template-rows: auto 1fr auto; }',
      stage+' { display: grid; align-self: stretch; min-block-size: min(45svh, 28rem); }',
      stage+' > * { box-sizing: border-box; min-inline-size: 0; max-inline-size: 100%; }',
      group+', '+tools+' { padding: clamp(1.125rem, 3cqi, 3.5rem); box-sizing: border-box; }',
      tools+' { display: flex; flex-wrap: wrap; align-items: center; gap: .75rem; }',
      '@container wb (min-width: 62rem) { '+frame+' { grid-template-rows: 1fr auto; } '+tools+' { justify-content: flex-end; } }')
    return css.join('\n')
  }
  if(key==='frieze'){
    const leaf=frame+' > :is([data-slot="m"],[data-slot="n"],[data-slot="o"])'
    const photo=leaf+' > :is(img:only-child,video:only-child)'
    css.push(frame+' { max-inline-size: none; --wb-gap: 0px; --wb-space: 0px; --wb-gutter: 0px; align-content: stretch; grid-template-rows: auto minmax(13rem, 2fr) minmax(8rem, 1fr); }',
      group+' { padding: clamp(1.125rem, 3cqi, 3.5rem); }',
      leaf+' { position: relative; align-self: stretch; }',
      photo+' { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: var(--wb-fit, cover); object-position: var(--wb-focus-point, center); }',
      '@container wb (min-width: 62rem) { '+frame+' { grid-template-rows: minmax(17rem, 1fr) auto; } '+group+' { display: flex; flex-wrap: wrap; align-items: center; column-gap: 1.5rem; row-gap: 1rem; } '+group+' > * { min-inline-size: 0; max-inline-size: 100%; } }')
    return css.join('\n')
  }
  if(key==='seam'){
    const leaf=frame+' > :is([data-slot="m"],[data-slot="n"])'
    const photo=leaf+' > :is(img:only-child,video:only-child)'
    css.push(frame+' { max-inline-size: none; --wb-gap: 0px; --wb-space: 0px; --wb-gutter: 0px; }',
      leaf+' { position: relative; align-self: stretch; min-block-size: clamp(13rem, 61cqi, 25rem); }',
      photo+' { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: var(--wb-fit, cover); object-position: var(--wb-focus-point, center); }',
      group+' { padding: clamp(1.25rem, 3cqi, 3.25rem); margin-inline: auto; text-align: center; }',
      group+' > p { margin-inline: auto; }',
      '@container wb (min-width: 62rem) { '+leaf+' { min-block-size: clamp(19rem, min(58svh, 42cqi), 50rem); } '+
        group+' { max-inline-size: min(60%, 52rem); position: relative; z-index: 1; background: var(--wb-paper, Canvas); color: var(--wb-ink, CanvasText); margin-block-start: calc(-1 * var(--wb-inlay, min(8svh, 5rem))); } }')
    return css.join('\n')
  }
  if(key==='contact'){
    const leaf=frame+' > :is([data-slot="m"],[data-slot="n"],[data-slot="o"])'
    const photo=leaf+' > :is(img:only-child,video:only-child)'
    css.push(frame+' { --wb-space: clamp(1.25rem, 3svh, 2.5rem); --wb-gap: clamp(.6rem, 1.15cqi, 1.75rem); max-inline-size: none; }',
      group+' { padding-block: .75rem; align-self: center; }',
      leaf+' { position: relative; align-self: stretch; min-block-size: clamp(9rem, 43cqi, 19rem); }',
      photo+' { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: var(--wb-fit, cover); object-position: var(--wb-focus-point, center); }',
      frame+' > [data-slot="m"] { min-block-size: clamp(12rem, 64cqi, 29rem); }',
      '@container wb (min-width: 62rem) { '+frame+' { grid-template-rows: minmax(clamp(12rem, min(44cqi, 51svh), 38rem), auto) minmax(12rem, auto); } '+leaf+' { min-block-size: 0; } }')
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
