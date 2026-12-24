#!/usr/bin/env node
/*
  Turn one word or a transparent mark into a reusable 3D object.
    node <skill>/scripts/solid.mjs "Ola" --ink 2868F1 --render
    node <skill>/scripts/solid.mjs "R" --finish silver --cut press
    node <skill>/scripts/solid.mjs "Forma" --wire 214BE9 --reveal 0.6
    node <skill>/scripts/solid.mjs --mask emblem.png --turn=-24 --render

  --render saves mark.png, mark.glb and a React and JS starter. It
  needs Chrome or Edge. Without it, open the printed index.html and
  save from the local editor. Nothing uploads.
  --mask uses the alpha of your own transparent PNG. Supply it instead
  of text. Use bold strokes. Omit it to use up to 12 Latin letters.
  --face anybody (default), bricolage or anton
  --cut cast (default), press, foil or record
  --finish silver (default), gold, vermilion, midnight, pearl, violet,
           lemon or prism. Or use --ink RRGGBB for your own enamel.
  --wire RRGGBB draws fine cross sections on the surface in the editor,
    PNG and JS. --reveal 0 to 1 sets how much of the finish is visible.
    The GLB always carries just the material.
  --turn and --light in degrees (-180 to 180)
  --lift and --lean in degrees (-65 to 65)
  --depth 0.4 to 2.2, --size 256 to 2400 pixels on the long side
  --json prints paths and dimensions. Run inside your project.
*/
import './lib/help.mjs';
import { existsSync,realpathSync,readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { pathToFileURL } from 'node:url'
import { reserve } from './lib/style-folders.mjs'
import { writeNew } from './lib/files.mjs'
import { editorHead } from './lib/editor-head.mjs'
import { bundle } from './lib/style-export.mjs'
import { pictureLab,picture,isStill } from './lib/style-picture.mjs'
import { castFonts } from './lib/cast-source.mjs'
import { recipe,axes } from '../assets/solid/casting.mjs'
import { surfaces } from '../assets/solid/booth.mjs'
import { assembly,codeFor,project } from '../assets/solid/assembly.mjs'
import { page,edit } from '../assets/solid/studio.mjs'

const faces=()=>castFonts().map(face=>face.font)
const safe=data=>JSON.stringify(data).replaceAll('<','\\u003c')
const source=fn=>String(fn).replace(/\r\n?/g,'\n')

export function editor(input={},upload,kit=assembly()){
  const settings=recipe(input)
  if(upload!=null&&(typeof upload!=='string'||!/^data:image\/png;base64,[a-zA-Z0-9+/]+=*$/.test(upload)||upload.length>17000000))
    throw Error('Use a transparent PNG.')
  const assets={fonts:faces(),notices:castFonts().map(f=>f.notice).join('\n\n'),...kit}
  delete assets.core
  const script=[kit.core,codeFor,project,bundle,';('+source(edit)+')(...'+safe([settings,upload,assets])+')'].map(source).join('\n')
  if(/<\/script/i.test(script))throw Error('Check the local script source.')
  const head=editorHead(script,{font:true,image:'blob',worker:true})
  return page(head,script)
}

export async function makeProof(tab,input,upload,kit=assembly()){
  const settings=recipe(input)
  const init=await tab.call('Runtime.evaluate',{expression:'globalThis.formMark=(()=>{'+kit.core+'\nreturn artifacts})()\ntrue'})
  if(init.exceptionDetails)throw Error('The lettering tools could not start.')
  const art=await tab.evaluate(async values=>{
    try{return await globalThis.formMark(...values)}
    catch(error){return {error:error.message}}
  },[settings,faces(),upload])
  if(!art?.png||!art?.glb||!art?.stencil)throw Error(art?.error||'Could not form the mark.')
  const files=project(settings,art,kit)
  files['mark.glb']=Buffer.from(art.glb.split(',')[1],'base64')
  return {files,width:art.width,height:art.height}
}

function loadPNG(path){
  const {file,mime}=picture(path)
  if(mime!=='png')throw Error('Use a transparent PNG.')
  const data=readFileSync(file)
  if(!isStill(data,'png')||data.length<33||data.readUInt32BE(16)*data.readUInt32BE(20)>16000000)
    throw Error('Use a transparent PNG below 16 megapixels.')
  return 'data:image/png;base64,'+data.toString('base64')
}

export function options(argv){
  const strings=['mask','face','cut','ink','finish','size','wire','reveal',...Object.keys(axes)]
  const {positionals,values:v}=parseArgs({args:argv,allowPositionals:true,options:{
    ...Object.fromEntries(strings.map(k=>[k,{type:'string'}])),render:{type:'boolean'},json:{type:'boolean'}
  }})
  if(positionals.length>1||positionals.length&&v.mask!==undefined)
    throw Error('Give one word or one transparent mark.')
  if(v.ink!==undefined&&v.finish!==undefined)throw Error('Choose a finish or an ink.')
  const finish=v.finish===undefined?1:surfaces.findIndex(x=>x.toLowerCase()===v.finish)
  const tint=v.ink===undefined?finish:'#'+v.ink.replace(/^#/,'')
  const input={text:positionals[0],face:v.face,cut:v.cut,tint}
  if(v.wire!==undefined)input.wire='#'+v.wire.replace(/^#/,'')
  for(const key of ['size','reveal',...Object.keys(axes)])if(v[key]!==undefined){
    if(!/^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(v[key]))throw Error('Give a number for '+key+'.')
    input[key]=Number(v[key])
  }
  return {settings:recipe(input),mask:v.mask,render:v.render,json:v.json}
}

export async function generate(args){
  const {settings,mask,render}=args
  const upload=mask===undefined?undefined:loadPNG(mask)
  const kit=assembly()
  const files={'index.html':editor(settings,upload,kit)}
  const result={}
  if(render){
    const art=await pictureLab(tab=>makeProof(tab,settings,upload,kit))
    Object.assign(files,art.files)
    result.width=art.width;result.height=art.height
  }
  const folder=reserve('.taste-skill/solid')
  for(const [name,bytes] of Object.entries(files))writeNew(folder+'/'+name,bytes)
  return {folder,files:Object.keys(files),...result}
}

if(import.meta.main??(process.argv[1]&&existsSync(process.argv[1])&&pathToFileURL(realpathSync(process.argv[1])).href===import.meta.url)){
  try{
    const args=options(process.argv.slice(2))
    const result=await generate(args)
    if(args.json)console.log(JSON.stringify(result))
    else{
      console.log(result.folder+'/index.html')
      if(args.render)console.log('mark.png · '+result.width+' × '+result.height+' · mark.glb · See use.md for React and JS.')
    }
  }catch(error){console.error('solid: '+error.message);process.exitCode=2}
}
