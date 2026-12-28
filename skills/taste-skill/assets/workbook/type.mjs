// The shipped WOFF2 data is the width authority. Never install a brand font,
// open a network request or silently substitute another decorative family.
import { localFace } from '../identity/fit.mjs'
import { pigment } from '../../scripts/lib/pigment.mjs'

export const faces = {
  public:'Public Sans', instrument:'Instrument Sans', figtree:'Figtree', familjen:'Familjen Grotesk',
  anybody:'Anybody', jost:'Jost', bricolage:'Bricolage Grotesque', anton:'Anton',
  newsreader:'Newsreader', tenor:'Tenor Sans', hubot:'Hubot Sans', mona:'Mona Sans',
  recursive:'Recursive', fraunces:'Fraunces'
}
const pool = new Map()
function face(key) {
  if (!Object.hasOwn(faces,key)) throw Error('Unknown workbook face')
  if (!pool.has(key)) pool.set(key,localFace(faces[key]))
  return pool.get(key)
}

// Match the upright display axes used to measure the bundled faces.
const axes = {
  fraunces:{opsz:88,SOFT:7,WONK:0},
  recursive:{slnt:0,CRSV:0,CASL:0,MONO:0}
}
const phone=284 // 320px with the default 1.125rem gutters at 16px

// Keep both advances even when a wide title sits on one line. The narrow
// wrapper needs the best natural two-line break, not a desktop percentage.
function spans(title,[key,weight,stretch,,tracking]) {
  const read=face(key).measure({weight,stretch,tracking,axes:axes[key]})
  const normal=title.replace(/[ \t\r\n\f]+/g,' ').trim()
  const one=read(normal)
  if(!(one>0))return
  const words=normal.split(' '), space=read(' ')
  let two=one, left=0
  for(let i=0;i<words.length-1;i++){
    left+=read(words[i])+(i?space:0)
    two=Math.min(two,Math.max(left,one-left-space))
  }
  return {one,two}
}

// Apply only to workbook draws. Keep the chosen family, reading text and ID.
// The same sheet and words give the same cut when replayed.
export function titleStudy(sheet,title) {
  if(!sheet)return sheet
  const {voice}=sheet
  const [key,weight,width,leading,space,max]=sheet.title
  const regular=voice==='quiet'||voice==='printed'&&['bricolage','familjen'].includes(key)
  const w=regular?Math.min(weight,Math.max(400,sheet.text[1])):weight
  const tracking=(voice==='sharp'||key==='recursive')&&/\p{Ll}/u.test(title)?space:0
  const settings=[key,w,width,leading,tracking,max]
  if(['mona','hubot','anybody'].includes(key)){
    // At 320px the default frame leaves 284px. Use actual width axes,
    // only opening out a short title if it can carry a display size.
    const room=phone*.95
    const measure=stretch=>spans(title,[key,w,stretch,leading,tracking,max])?.two
    if(measure(width)*32>room)settings[2]=88
    else if(voice!=='technical'&&measure(112)*Math.min(max,47)<=room)settings[2]=112
  }
  return {...sheet,title:settings}
}

function choose(span,max,px) {
  if(!span)return {size:Math.min(54,max),lines:null,check:true}
  const size=em=>Math.min(max,Math.floor(.95*px/em))
  const min=Math.min(32,max)
  if(size(span.one)>=Math.max(min,Math.min(56,max*.74)))return {size:size(span.one),lines:1}
  const fit=size(span.two)
  if(fit<min)return {size:min,lines:null,check:true}
  return {size:fit,lines:span.one===span.two?1:2,check:false}
}
export function fitting(title,settings,px) {
  return choose(spans(title,settings),settings[5],px)
}

export function typeProof(sheet, title, px=1040, limit=Infinity) {
  const [head,w,stretch,leading,space,max] = sheet.title
  const [body,weight,size,line,ch] = sheet.text
  const [section,sub] = sheet.sub
  const [button,control] = sheet.control
  const families = [...new Set([head,body])].map(face)
  const width = Math.max(1,Math.round(px))
  const span = spans(title,sheet.title)
  const fit = choose(span,max,width)
  const ceiling = Math.min(fit.size,max,limit)
  const floor = Math.min(ceiling,32)
  const fallback = !span||families.some(f=>!f.measure({weight:400})(title))
  const display = fallback?'system-ui, sans-serif':'"'+faces[head]+'", '+(/^(newsreader|fraunces)$/.test(head)?'Georgia, serif':'sans-serif')
  const reading = fallback?'system-ui, sans-serif':'"'+faces[body]+'", sans-serif'
  const accent = .35*space
  // Secondary titles stay in the same family. Scale to the space
  // in the actual chapter, including when it sits inside a narrow grid.
  const chapter = Math.max(26,Math.min(Math.round(ceiling*.82),Math.max(sub,Math.round(max*.59))))
  const chapterSpace = Number((space*.75).toFixed(3))
  const small = Math.min(chapter,Math.round(sub*.94),32)
  const scale = Math.round((chapter-small)/8*100)/100
  const bottom = Number(((small-scale*2.88)/16).toFixed(3))
  // Use container units on the title's immediate wrapper. A long word may
  // wrap under zoom. It must not be hidden, truncated or locked to a line.
  const target=Math.min(ceiling,Math.max(floor,Math.min(47,Math.round(ceiling*.54))))
  const start=Math.max(0,target-(ceiling-target)*315/Math.max(1,width-315))
  const fluid=Number((start/16).toFixed(4))+'rem + '+Number((100*(ceiling-start)/width).toFixed(3))+'cqi'
  let preferred=fluid
  if(fallback){fit.lines=null;fit.check=true}
  else {
    if(span.one*ceiling<=width*.95)fit.lines=1
    const em=fit.lines===1&&span.one*floor<=phone?span.one:span.two
    preferred='min('+fluid+', '+Number((95/em).toFixed(3))+'cqi)'
    if(span.two*floor>phone)fit.check=true
  }
  const variation=!fallback&&axes[head]?'font-variation-settings: '+Object.entries(axes[head]).map(([a,b])=>'"'+a+'" '+b).join(', ')+'; ':''
  return {
    fit:{...fit,size:ceiling,px:width,fallback},
    fonts:fallback?'':families.map(f=>f.css).join('\n')+'\n',
    license:fallback?'':families.map(f=>f.license).join('\n\n'),
    css:[
      '.wb-page { font-family: '+reading+'; font-size: '+size/16+'rem; line-height: '+line+'; font-weight: '+weight+'; font-synthesis: none; }',
      '.wb-heading { box-sizing: border-box; inline-size: 100%; min-inline-size: 0; container-type: inline-size; }',
      '.wb-title, .wb-chapter, .wb-subhead { font-style: normal; text-wrap: balance; overflow-wrap: anywhere; margin-block: 0; }',
      '.wb-title { --wb-proof-tracking: '+space+'; '+variation+'font-family: '+display+'; font-weight: '+w+'; font-stretch: '+stretch+'%; line-height: '+leading+'; letter-spacing: '+space+'em;',
      '  font-size: '+floor/16+'rem; font-size: clamp('+floor/16+'rem, '+preferred+', '+ceiling/16+'rem); }',
      '.wb-chapter { --wb-proof-tracking: '+chapterSpace+'; font: inherit; font-style: normal; '+variation+'font-family: '+display+'; font-weight: '+w+'; font-stretch: '+stretch+'%; line-height: '+Math.max(1.05,leading)+'; letter-spacing: '+chapterSpace+'em;',
      '  font-size: '+small/16+'rem; font-size: clamp('+small/16+'rem, '+bottom+'rem + '+scale+'cqi, '+chapter/16+'rem); }',
      '.wb-subhead { font-family: '+reading+'; font-weight: '+section+'; font-size: clamp('+Math.min(sub,27)/16+'rem, 1.15rem + 1.7vw, '+sub/16+'rem); line-height: 1.14; letter-spacing: '+Number(accent.toFixed(3))+'em; }',
      '.wb-prose { max-inline-size: '+ch+'ch; text-wrap: pretty; overflow-wrap: anywhere; }',
      '.wb-control { font-family: '+reading+'; font-size: '+control/16+'rem; font-weight: '+button+'; line-height: 1.28; overflow-wrap: anywhere; min-inline-size: 0; max-inline-size: 100%; }',
      ''
    ].join('\n')
  }
}

// When there is no brand color, make a print proof. Never use a seed to
// invent an accent. One ground across the book, including the last action.
export function ground({paper,ink,accent,dark}={}) {
  const {base} = pigment({paper,ink,accent,dark})
  const colors = Object.entries(base).map(([k,v])=>'    --wb-'+k+': '+v+';')
  const css = [
    '@media screen and (forced-colors: none) {',
    '  .wb-page {',...colors,
    '    background: var(--wb-paper); color: var(--wb-ink);',
    '  }',
    '  .wb-link { color: var(--wb-link); text-decoration: underline; text-underline-offset: .14em; }',
    '  .wb-primary { color: var(--wb-label); background: var(--wb-action); border: 1px solid var(--wb-edge); }',
    '  @media (hover: hover) { .wb-primary:where(:not(:disabled,[aria-disabled="true"])):hover { background: var(--wb-hover); } }',
    '  .wb-primary:where(:not(:disabled,[aria-disabled="true"])):active { background: var(--wb-active); }',
    '  :where(.wb-page) :focus-visible { outline: 3px solid var(--wb-focus); outline-offset: 4px; }',
    '}',''
  ].join('\n')
  return {base,css}
}
