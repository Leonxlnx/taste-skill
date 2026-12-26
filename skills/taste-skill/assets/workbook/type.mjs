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

// Largest size which still fits a run without squeezing it. For longer titles
// measure every *natural* word boundary. CSS is responsible for wrapping.
export function fitting(title, settings, px) {
  const [key,weight,stretch,,tracking,max] = settings
  const read = face(key).measure({weight,stretch,tracking})
  const normal = title.replace(/\s+/gu,' ').trim()
  const run = read(normal)
  if (!run || run<=0) return {size:Math.min(54,max), lines:null, check:true}
  const words = normal.split(' ')
  let width = run
  const size = w=>Math.min(max,Math.floor(.95*px/w))
  if (size(run)>=Math.min(56,max*.74)) return {size:size(run),lines:1}
  for(let i=1;i<words.length;i++) {
    width = Math.min(width,Math.max(read(words.slice(0,i).join(' ')),read(words.slice(i).join(' '))))
  }
  const lines=run===width?1:2
  return {size:Math.min(max,Math.max(32,size(width))),lines,check:size(width)<32}
}

export function typeProof(sheet, title, px=1040, limit=Infinity) {
  const [head,w,stretch,leading,space,max] = sheet.title
  const [body,weight,size,line,ch] = sheet.text
  const [section,sub] = sheet.sub
  const [button,control] = sheet.control
  const families = [...new Set([head,body])].map(face)
  const width = Math.max(300,Math.round(px))
  const fit = fitting(title,sheet.title,width)
  const ceiling = Math.min(fit.size,max,limit)
  const floor = Math.min(ceiling,Math.max(32,Math.min(47,Math.round(ceiling*.54))))
  const fallback = families.some(f=>!f.measure({weight:400})(title))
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
  const slope=Math.max(0,(ceiling-floor)/Math.max(28,width-315))
  const fluid=Math.round(slope*10000)/100
  const start=Math.round((floor-315*slope)*100)/100
  return {
    fit:{...fit,size:ceiling,px:width,fallback},
    fonts:fallback?'':families.map(f=>f.css).join('\n')+'\n',
    license:fallback?'':families.map(f=>f.license).join('\n\n'),
    css:[
      '.wb-page { font-family: '+reading+'; font-size: '+size/16+'rem; line-height: '+line+'; font-weight: '+weight+'; font-synthesis: none; }',
      '.wb-heading { box-sizing: border-box; inline-size: 100%; min-inline-size: 0; container-type: inline-size; }',
      '.wb-title, .wb-chapter, .wb-subhead { text-wrap: balance; overflow-wrap: anywhere; margin-block: 0; }',
      '.wb-title { --wb-proof-tracking: '+space+'; font-family: '+display+'; font-weight: '+w+'; font-stretch: '+stretch+'%; line-height: '+leading+'; letter-spacing: '+space+'em;',
      '  font-size: '+floor/16+'rem; font-size: clamp('+floor/16+'rem, '+start/16+'rem + '+fluid+'cqi, '+ceiling/16+'rem); }',
      '.wb-chapter { --wb-proof-tracking: '+chapterSpace+'; font: inherit; font-family: '+display+'; font-weight: '+w+'; font-stretch: '+stretch+'%; line-height: '+Math.max(1.05,leading)+'; letter-spacing: '+chapterSpace+'em;',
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
