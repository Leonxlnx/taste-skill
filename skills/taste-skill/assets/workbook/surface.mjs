// Derive one palette from a real local subject. Never pick an unrelated
// hue or cycle between background colors simply because a seed changed.
import {paintTools} from '../../scripts/lib/paint-engine.mjs'

const paint=paintTools()
const stats=color=>{
  const [L,a,b]=paint.lab(paint.decode(color))
  return {L,C:Math.hypot(a,b)}
}
export function parchment(color) {
  if(!color)return false
  const [r,g,b]=paint.decode(color)
  const {L,C}=stats(color)
  return L>.855 && C>=.008 && C<=.09 && r>=g-1 && g>b && r-b>=9
}

export function sampleColors(samples,kind,dark) {
  if(!Array.isArray(samples)||!samples.length)throw Error('Use an image with visible pixels.')
  const swatch=mode=>paint.palette(samples,mode)
  const border=swatch('edge'), vivid=swatch('field')
  const edge=samples.find(p=>p.color===border.source)
  const field=samples.find(p=>p.color===vivid.source)
  const {L,C}=stats(edge.color)
  const app=['software','dashboard'].includes(kind)
  const near=parchment(edge.color)
  // Prefer a stable outer surface when the picture itself can extend
  // to the page edge. Keep shadows and highlights out of dense controls.
  const continuous=edge.edge>=.44&&edge.share>=.12&&!near&&(L<.45||L>.8)
  const poster=!app&&stats(field.color).C>.11&&field.share>=.11&&field.reach>=.25
  const key=dark===true?'shadow':dark===false?'paper':
    continuous&&(!app||C<.07)?'edge':
    poster?'field':L<.48||samples.reduce((n,c)=>n+c.share*stats(c.color).L,0)<.49?'shadow':'paper'
  const result=swatch(key)
  const {paper,ink:nearInk,mark}=result.colors
  // Small repeated controls on a screen can be more informative than
  // a grey majority. Reject isolated pixels and keep their original hue.
  const detail=samples.filter(p=>p.share>=.006&&p.reach>=.10&&stats(p.color).C>.045)
      .sort((a,b)=>stats(b.color).C*Math.sqrt(b.share)-stats(a.color).C*Math.sqrt(a.share))[0]
  const neutral=stats(field.color).C<.035
  const hit=app&&neutral&&detail?detail.color:field.color
  const ink=paint.contrast(paper,nearInk)<12?paint.ink(paper,nearInk,12):nearInk
  // Keep the true source color for accents where contrast allows. The
  // pigment pass owns label, link, edge, hover and active contrast.
  const accent=neutral&&!detail?ink:paint.contrast(paper,hit)>=3.1?hit:
    hit===field.color?mark:paint.ink(paper,hit,4.7,.24)
  return {colors:{paper,ink,accent},basis:{sample:result.source,role:key,accent:hit}}
}

export async function fromPicture(brief,name) {
  if(brief.swatch||brief.brand||['paper','ink','accent'].some(k=>brief.colors[k]))
    throw Error('Keep the supplied brand or colors. Use --image only to derive a new palette.')
  if(typeof name!=='string'||!name||/^[/\\]{2}|:(?![/\\])|:\/\//.test(name))
    throw Error('Name one local photo or screen for --image.')
  const {picture,pictureLab}=await import('../../scripts/lib/style-picture.mjs')
  const {inspectPaint}=await import('../../scripts/lib/paint-source.mjs')
  const {file}=picture(name)
  const samples=await pictureLab(async(tab,read)=>(await inspectPaint(tab,read,file)).samples)
  return {...brief,...sampleColors(samples,brief.kind,brief.colors.dark)}
}
