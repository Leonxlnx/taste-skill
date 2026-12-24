// Build a standalone editor and a smaller project module from the same
// local sources. The only application inputs are JSON values and pixels.
// Use static script bytes with a CSP hash. No run-time code generation.
import '../../scripts/lib/help.mjs';
import { readFileSync } from 'node:fs'
import { field } from '../contours/contour.mjs'
import { surface,imprint } from '../../scripts/lib/cast-shape.mjs'
import { density,shape } from './casting.mjs'
import { prepare,view } from './view.mjs'

const read=file=>readFileSync(new URL('./'+file,import.meta.url),'utf8').replace(/\r\n?/g,'\n')
const join=(...items)=>items.map(s=>String(s).replace(/\r\n?/g,'\n')).join('\n')
function wrap(name,keys){
  const block=read(name+'.mjs').replace(/^import .*$/gm,'').replace(/^export /gm,'')
  return 'const {'+keys+'}=(()=>{\n'+block+'\nreturn {'+keys+'}\n})()'
}
export function assembly(){
  const create=join(surface,imprint,field,wrap('shape','blank,pattern,solid'))
  const worker=join(create,density,shape,`
onmessage=({data})=>{
  try{
    const m=shape(data.mask,data.cut,data.high)
    postMessage(m,[m.coord.buffer,m.normal.buffer,m.ao.buffer,m.tri.buffer])
  }catch(error){postMessage({error:error.message})}
}`)
  const core=join(
    create,wrap('booth','surfaces,booth,pigment'),
    wrap('raster','render,fit'),wrap('display','lightbox'),
    wrap('export','exportGLB'),
    wrap('casting','recipe,profiles,faces,bases,axes,canvasOf,letter,cutout,shape,picture,still,artifacts,recover,keep'),
    prepare,'const work='+JSON.stringify(worker),
    'const build=(mask,cut,high)=>prepare(mask,cut,work,shape,high)'
  )
  // Keep the downloadable file independent of the text, original
  // image, working font and settings UI in index.html.
  const source=join(core,view,
    'export function attach(canvas,poster){',
    '  return view(canvas,poster,stencil,start,{picture,recover,prepare:build})',
    '}'
  )
  return {core,source,types:read('solid.d.mts'),component:read('SolidMark.tsx')}
}

export function codeFor(settings,stencil,width,height,source){
  const {depth,tint,cut,turn,lift,lean,light,wire,reveal}=settings
  return source+'\nconst start='+JSON.stringify({depth,tint,cut,turn,lift,lean,light,wire,reveal})+
    '\nconst stencil='+JSON.stringify(stencil)+
    '\nexport const width='+Number(width)+', height='+Number(height)+'\n'
}
export function project(settings,art,assets){
  const {png,stencil,width,height}=art
  const image=atob(png.split(',')[1])
  return {
    'mark.png':Uint8Array.from(image,c=>c.charCodeAt(0)),
    'solid.mjs':codeFor(settings,stencil,width,height,assets.source),
    'solid.d.mts':assets.types,
    'SolidMark.tsx':assets.component,
    'use.md':[
      '# A mark in motion','',
      'Put mark.png in public/ and keep SolidMark.tsx, solid.mjs and solid.d.mts together in your components folder.',
      'Replace the sample alt text with the name or word. Beside the same live text use alt="".','',
      '```tsx',
      'import SolidMark from "./SolidMark"',
      '',
      'export default function Detail({turn}: {turn:number}) {',
      '  return <SolidMark poster="/mark.png" alt="Your mark" width={'+width+'} height={'+height+'} pose={{turn}} />',
      '}',
      '```','',
      'Omit pose to match the poster. Pass the current angle from a control or your page timeline. Angles are in degrees. '+
        'Reduced motion leaves the PNG in place. Keep the surrounding text and controls usable with that still alone.','',
      'In a native module call attach(canvas, img) with the two elements in the same frame. Give the canvas a CSS size. '+
        'Call set({turn, lift, lean, light, depth}) on the returned control. Use destroy() on unmount.','',
      ...(settings.wire?[
        'This mark includes contour lines. Animate pose={{reveal:progress}} from 0 to 1 to go from the drawing to the finish. '+
        'Use the same value to reverse it. Set the desired still in the editor for reduced motion.',''
      ]:[]),
      'The project includes only rendered pixels and code. Check permission for the original artwork before publishing.',''
    ].join('\n')
  }
}
