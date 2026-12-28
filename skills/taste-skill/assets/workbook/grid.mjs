// Grid strings are data, never CSS from the brief. Only the shipped one-letter
// slots are legal. Repeated tracks set proportions and don't imply variety.
export const slots = {
  i:'heading group', h:'heading', p:'support', a:'action', m:'main work', n:'second view',
  o:'third view', q:'fourth view', d:'working view', c:'controls', l:'collection',
  t:'comparison', f:'form', r:'price or fact'
}
export const footerSlots = {
  ...slots,h:'identity',i:'identity and links',a:'existing destination',p:'credit',l:'navigation'
}
export function order(row) {
  return [...new Set((row.phone+(row.back||'')).replaceAll('/',''))]
}
export function part(row,key) {
  if (!Object.hasOwn(slots,key)) throw Error('Unknown layout part')
  if (row.back===key) return 1
  const lines=row.wide.split('/')
  return (lines.find(line=>line.includes(key))?.split(key).length-1||0)/lines[0].length
}
const compact = rows => rows.filter((s,i)=>s!==rows[i-1])
const transpose = rows => [...rows[0]].map((_,x)=>rows.map(s=>s[x]).join(''))
export function silhouette(row) {
  const clean=transpose(compact(transpose(compact(row.wide.split('/')))))
  // Make both reflections of a layout share a history key.
  const norm=grid=>{
    const names=[]
    return grid.join('/').replace(/[a-z]/g,k=>{
      if(!names.includes(k))names.push(k)
      return names.indexOf(k)
    })
  }
  const mirror=clean.map(s=>[...s].reverse().join(''))
  return (row.back?'*':'')+[norm(clean),norm(mirror),norm(clean.reverse()),norm(mirror.reverse())].sort()[0]
}

export function paired(row) {
  if(row.family==='split')return true
  if(row.back)return false
  let lines=row.wide.split('/')
  let text=/[hip]/, art=/[mnoqd]/
  if(!lines.some(s=>text.test(s)&&art.test(s)))return false
  // A title bracketed by two pictures does not read as a split.
  if(lines.some(s=>/^[mnoqd]+[hip]+[mnoqd]+$/.test(s)))return false
  return !lines.some(s=>/^[mnoqd]+$/.test(s)||/^[hi]+$/.test(s))
}

/**
 * A projected register, form or group of controls can take over one
 * side even when none of the original media occupy a column. Count
 * that as the same composition as a conventional image/text split.
 * A full-width title over a workspace still reads as one surface.
 */
export function opposing(row) {
  if(paired(row))return true
  if(row.back)return false
  const lines=row.wide.split('/')
  if(!lines.some(s=>/[ih]/.test(s))||lines.some(s=>/^[hi]+$/.test(s)))return false
  const side=(line,key,width)=>line.startsWith(key.repeat(width))||line.endsWith(key.repeat(width))
  for(const k of 'fctlra'){
    const n=lines[0].split(k).length-1
    if(!n||n<.29*lines[0].length)continue
    if(lines.every(s=>side(s,k,n))&&lines.some(s=>/[hi]/.test(s)&&s.includes(k)))return true
  }
  return lines.some(s=>/^[hi]+[p]+$|^p+[hi]+$/.test(s))
}

function grid(source) {
  if(!/^[a-z]{1,12}(?:\/[a-z]{1,12}){0,9}$/.test(source))throw Error('Invalid template')
  const rows=source.split('/')
  return 'grid-template-columns: repeat('+rows[0].length+',minmax(0,1fr)); grid-template-areas: '+
    rows.map(line=>'"'+[...line].join(' ')+'"').join(' ')+';'
}

// Each HTML wrapper is a query container. A small preview or embedded
// component therefore responds to actual room, even on a large desktop.
export function layoutCSS(rows) {
  const rules = [
    '.wb-region { box-sizing: border-box; inline-size: 100%; min-inline-size: 0; container: wb / inline-size; }',
    '.wb-frame { margin-inline: auto; max-inline-size: var(--wb-width, 88rem); display: grid; align-items: center; position: relative; isolation: isolate; min-inline-size: 0;',
    '  gap: var(--wb-gap, clamp(1.25rem, 3cqi, 3.75rem)); box-sizing: border-box; padding-block: var(--wb-space, clamp(3rem, 7cqi, 8rem)); padding-inline: var(--wb-gutter, clamp(1.125rem, 5cqi, 6rem)); }',
    // Preserve this guard when a project transfers the chosen layout
    // to its own grid. Aspect ratio plus min-height can expand a 1fr track.
    ':where([data-grid^="book-"]) > * { min-inline-size: 0; }',
    '.wb-frame > [data-slot] { min-inline-size: 0; max-inline-size: 100%; margin: 0; overflow-wrap: anywhere; }',
    '.wb-frame :where(img,video,svg,canvas) { max-inline-size: 100%; }',
    '.wb-frame :is(button,input,select,textarea) { box-sizing: border-box; min-inline-size: 0; max-inline-size: 100%; }',
    '.wb-frame :is(button,a) { touch-action: manipulation; }',
    '.wb-frame > [data-slot="t"] { overflow: auto; }',
    '.wb-frame > [data-slot="a"] { justify-self: start; }',
    '.wb-cover { display: grid; grid-template-rows: auto 1fr; min-block-size: 100svh; }',
    '.wb-cover > .wb-region { display: grid; }',
    '.wb-cover .wb-frame { inline-size: 100%; align-content: center; }',
    ...(rows.some(r=>r.inline)?['.wb-frame > .wb-detail { grid-column: 1 / -1; margin: 0; min-inline-size: 0; }']:[]),
    '.wb-next { margin-block-start: var(--wb-gap, 1.5rem); }'
  ]
  const wide=[]
  for(const key of Object.keys(slots))rules.push('.wb-frame > [data-slot="'+key+'"] { grid-area: '+key+'; }')
  for(const row of new Map(rows.map(r=>[r.id,r])).values()){
    if(!/^[a-z][a-z0-9-]+$/.test(row.id)||!['start','center','end'].includes(row.anchor||'center'))throw Error('Invalid layout id')
    const css='.wb-frame[data-grid="'+row.id+'"]'
    let extra=row.anchor?' align-content: '+row.anchor+';':''
    if(row.back)extra+=' max-inline-size: none;'
    rules.push(css+' { '+grid(row.phone)+extra+' }')
    if(row.back){
      rules.push(css+' > [data-slot="m"] { position: absolute; grid-area: auto; inset: 0; z-index: -1; overflow: clip; pointer-events: none; }')
      rules.push(css+' > [data-slot="m"] :where(img,video), '+css+' > :is(img,video)[data-slot="m"] { display: block; inline-size: 100%; block-size: 100%; object-fit: cover; }')
    }
    wide.push('  '+css+' { '+grid(row.wide)+' }')
  }
  return [...rules,'@container wb (min-width: 62rem) {',...wide,'}',''].join('\n')
}

// Deliberately empty regions. Actual copy belongs to the project. Supplying
// complete sections of placeholder text is an invitation to ship them.
export function template(row,level='',extras=[]) {
  const names=!level&&row.role==='end'?footerSlots:slots
  const tags={m:'figure',n:'figure',o:'figure',q:'figure',p:'p'}
  const keys=order(row)
  const nested=level==='title'&&keys.includes('d')&&keys.includes('i')&&
    ((row.reading==='nest'&&keys.length===2)||(row.reading==='edit'&&keys.length===3&&keys.includes('c')))
  const cells=nested?workspace(row.reading):keys.map(s=>{
    const k=tags[s]||'div'
    if(level&&/[hi]/.test(s)) {
      const first=level==='title'
      const tag=first?'h1':'h2'
      const title='<'+tag+' class="wb-'+(first?'title':level==='short'?'subhead':'chapter')+'"><!-- '+slots.h+' --></'+tag+'>'
      return '    <div data-slot="'+s+'" class="wb-heading">'+title+(first&&row.action===s?'<!-- Place the main action beside the title -->':s==='i'?'<!-- group related copy or action here -->':'')+'</div>'
    }
    const prose=level&&s==='p'?' class="wb-prose"':''
    const opening=level==='title'&&['dock','frieze'].includes(row.reading)
    const note=opening&&row.seats?.[s]?row.seats[s]:level&&s==='a'?'use wb-control for a button or wb-link for navigation':names[s]
    return '    <'+k+' data-slot="'+s+'"'+prose+'><!-- '+note+' --></'+k+'>'
  })
  return ['<section class="wb-region">','  <div class="wb-frame" data-grid="'+row.id+'"'+(row.reading&&/^[a-z]+$/.test(row.reading)?' data-opening="'+row.reading+'"':'')+'>',...cells,...extras,'  </div>','</section>'].join('\n')
}

// This task must have real material. The heading and the operable value
// share one focus group. Keep evidence in flow even at high text zoom.
function workspace(name) {
  const nest=name==='nest'
  return [
    '    <div data-slot="d" class="wb-work">',
    ...(nest?['      <div class="wb-context"><!-- Real items before this selection, in the same view --></div>']:[]),
    '      <div class="wb-task" role="group" aria-labelledby="wb-task-title">',
    '        <div data-slot="i" id="wb-task-title" class="wb-heading"><h1 class="wb-title"><!-- heading --></h1></div>',
    nest?'        <div class="wb-value"><!-- Put the selected value and its real action here --></div>':
      '        <div data-slot="c"><!-- Present the populated inputs with their labels --></div>',
    '      </div>',
    nest?'      <div class="wb-context"><!-- Remaining work around that item, changing in place --></div>':
      '      <div class="wb-result"><!-- Show the result of the current inputs here --></div>',
    '    </div>'
  ]
}
