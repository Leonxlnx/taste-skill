// The command, local editor and component use the same geometry.
// No paths, original photo bytes or markup from the project go into
// the exported JavaScript.
import '../../scripts/lib/help.mjs';
import {readFileSync} from 'node:fs'
import {field} from '../contours/contour.mjs'
import {live} from './decal-view.mjs'
const read=file=>readFileSync(new URL('./'+file,import.meta.url),'utf8').replace(/\r\n?/g,'\n')
const local=file=>read(file).replace(/^import .*$/gm,'').replace(/^export /gm,'')
const clean=fn=>String(fn).replace(/\r\n?/g,'\n')

export function workshop(){
  const math=clean(field)+'\n'+local('decal.mjs')
  const core=math+'\n'+local('registration.mjs')
  const source=math+'\n'+clean(live)
  return {core,source,types:read('component/decal.d.mts'),component:read('component/Projection.tsx')}
}

export function printKit({spec,poster,design,scene,width,height,pins,artWidth,artHeight},files){
  const source=files.source+'\nconst spec='+JSON.stringify(spec)+
    '\nexport const width='+width+',height='+height+'\n'+
    'export function attach(poster,scene,canvas,artURL){\n'+
    '  return live(poster,scene,canvas,artURL,spec,proof)\n}\n'
  const bytes=s=>Uint8Array.from(atob(s.split(',')[1]),c=>c.charCodeAt(0))
  const motion=spec.mode==='label'
  return {
    'still.webp':bytes(poster),
    'scene.webp':bytes(scene),
    'decal.png':bytes(design),
    'decal.mjs':source,
    'decal.d.mts':files.types,
    'Projection.tsx':files.component,
    'use.md':[
      '# Art on a photograph','',
      'Keep the photo and artwork credits. Identify proposals. These files contain your images. Share only cleared material.','',
      'For a still, use still.webp ('+width+' × '+height+') with alt text describing the finished work. Keep controls and important text outside the image.',
      '',
      '## React','',
      'Copy the three images into public/. Keep Projection.tsx, decal.mjs and decal.d.mts together under components/.','',
      '```tsx',
      'import Projection from "./Projection"',
      '',
      'export default function Detail('+(motion?'{amount}:{amount:number}':'')+') {',
      '  return <Projection poster="/still.webp" scene="/scene.webp" art="/decal.png"',
      '    alt="Describe the work here"'+(motion?' progress={amount}':'')+' />',
      '}',
      '```','',
      motion?'Use progress from 0 to 1. Connect it to a meaningful control or native scroll. At 1, on load failure and with reduced motion, the final image stays in place.':
        'This print is flat. The still is usually enough. To animate a bent sheet, choose the label mode in the editor.',
      '',
      '## Native module','',
      'Use an isolated, relatively positioned frame with no padding. Put still.webp in it at full width and auto height. '+
        'Then add scene.webp with empty alt text and a canvas with aria-hidden="true", both absolute with inset:0, width:100%, height:100%, visibility:hidden and pointer-events:none.',
      '',
      '```js',
      'import {attach} from "./decal.mjs"',
      'const view = attach(stillImage, sceneImage, canvas, "/decal.png")',
      motion?'view.set(0.65)':'view.set(1)',
      '// Call view.destroy() on unmount.',
      '```','',
      'Serve these files from the same origin. Keep the two photos at the same crop. Crop the entire frame as a unit.',
      '',
      '## CSS placement in the original photo','',
      'To place live content instead, pass these dimensions and corners to the skill’s mount.mjs.',
      '',
      '`panel '+spec.w+'x'+spec.h+' '+artWidth+'x'+artHeight+' '+pins+'`',''
    ].join('\n')
  }
}
