#!/usr/bin/env node
/*
  Put artwork on a flat face in a photo. Local preview and export.
    node <skill>/scripts/decal.mjs
    node <skill>/scripts/decal.mjs room.jpg poster.png --mode ink
    node <skill>/scripts/decal.mjs case.webp art.png --mode label --ratio 6:4 \
      --pins "81,240,648,292,644,550,88,478" --render

  Open the printed index.html and drag the four corners into place.
  --render needs both pictures and Chrome or Edge. It also writes
    still.png, a React component and a JavaScript module. See use.md.
  --pins are x,y pairs in the uncropped photo, from top left clockwise.
  --ratio is the real face width:height, such as 420:594. Defaults to a
    visual estimate. Set it if the photo is taken from a steep angle.
  --mode flat (default), ink (multiply) or label (cut edge and curl)
  --size 0.01 to 1, --x and --y 0 to 1 within the available space
  --tilt -180 to 180 rotates the art before projection
  --fill stretches art to the corners and ignores size, x, y and tilt
  For a label, --edge RRGGBB, --border 0 to 0.25 of the short side,
    --open for holes in the paper, --direction -180 to 180,
    --radius 0.012 to 0.4 for the bend.
  --max 320 to 2400 pixels, long side of the photo. Default 1920.
  --json prints paths, output size and corner positions when available.
  Use trusted local stills you may share. Label mockups as proposals.
*/
import './lib/help.mjs';
import {existsSync,realpathSync,readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {parseArgs} from 'node:util'
import {picture,pictureLab,isStill} from './lib/style-picture.mjs'
import {reserve} from './lib/style-folders.mjs'
import {writeNew} from './lib/files.mjs'
import {bundle} from './lib/style-export.mjs'
import {editorHead} from './lib/editor-head.mjs'
import {prepare} from '../assets/prints/registration.mjs'
import {workshop,printKit} from '../assets/prints/decal-kit.mjs'
import {page,mount} from '../assets/prints/decal-studio.mjs'

const decimal=(str,key)=>{
  if(typeof str!=='string'||!/^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(str)||!Number.isFinite(Number(str)))
    throw Error('Use a decimal number for '+key+'.')
  return Number(str)
}

export function options(argv){
  const numeric=['size','x','y','tilt','border','direction','radius','max']
  const args=[...numeric,'mode','edge','pins','ratio']
  const toggles=['open','fill','render','json']
  const {positionals,values:v}=parseArgs({args:argv,allowPositionals:true,options:{
    ...Object.fromEntries(args.map(k=>[k,{type:'string'}])),
    ...Object.fromEntries(toggles.map(k=>[k,{type:'boolean'}]))
  }})
  if(positionals.length>2||positionals.some(p=>!p))throw Error('Provide one photo followed by one artwork file.')
  if(v.render&&positionals.length!==2)throw Error('Supply a photo and artwork to render.')
  if(v.mode!=='label'&&['border','edge','direction','radius','open'].some(k=>v[k]!==undefined))
    throw Error('Use --mode label for a paper edge or a curl.')
  const state={mode:v.mode,open:v.open,fill:v.fill}
  if(v.edge!==undefined)state.edge='#'+v.edge.replace(/^#/,'')
  if(v.ratio!==undefined){
    const pair=v.ratio.split(':').map(n=>decimal(n,'ratio'))
    if(!pair.every(n=>n>0)||pair.length>2)throw Error('Give the width and height, e.g. --ratio 3:2.')
    state.ratio=pair[0]/(pair[1]??1)
  }
  if(v.pins!==undefined){
    const pairs=v.pins.split(',').map(n=>decimal(n.trim(),'pins'))
    if(pairs.length!==8)throw Error('Use four x,y pairs starting at the top left.')
    state.pins=[0,2,4,6].map(i=>pairs.slice(i,i+2))
  }
  for(const name of numeric)if(v[name]!==undefined)state[name]=decimal(v[name],name)
  return {settings:prepare(state),photo:positionals[0],art:positionals[1],render:v.render,json:v.json}
}

function local(path){
  if(path===undefined)return
  const {file,mime}=picture(path)
  const data=readFileSync(file)
  if(!isStill(data,mime))throw Error('Check the local still format.')
  return 'data:image/'+mime+';base64,'+data.toString('base64')
}
const code=fn=>String(fn).replace(/\r\n?/g,'\n')
const safe=data=>JSON.stringify(data).replaceAll('<','\\u003c')

export function editor(input={},photo,art,kit=workshop()){
  for(const src of [photo,art]){
    if(src!=null&&(typeof src!=='string'||src.length>17000000||!/^data:image\/(?:png|jpeg|webp|avif);base64,[A-Za-z0-9+/]+=*$/.test(src)))
      throw Error('Check the local image.')
  }
  const {core,...files}=kit
  const start=';('+code(mount)+')(...'+safe([prepare(input),photo,art,files])+')'
  const script=[core,bundle,printKit,isStill,start].map(code).join('\n')
  if(/<\/script/i.test(script))throw Error('Check the local script.')
  return page(editorHead(script,{image:'blob'}),script)
}

export async function makeProof(tab,input,photo,art,kit=workshop()){
  const settings=prepare(input)
  const result=await tab.call('Runtime.evaluate',{expression:'globalThis.photoPrint=(()=>{'+kit.core+'\nreturn photographs})()\ntrue'})
  if(result.exceptionDetails)throw Error('Could not start the renderer.')
  const product=await tab.evaluate(async values=>{
    try{return await globalThis.photoPrint(...values)}
    catch(e){return {error:e.message}}
  },[settings,photo,art])
  if(!product?.png||!product.design)throw Error(product?.error||'Could not place the print.')
  const files=printKit(product,kit)
  files['still.png']=Buffer.from(product.png.split(',')[1],'base64')
  const {width,height,pins}=product
  return {files,width,height,pins}
}

export async function generate(args){
  const photo=local(args.photo),art=local(args.art)
  const kit=workshop()
  const files={'index.html':editor(args.settings,photo,art,kit)}
  const result={}
  if(args.render){
    const product=await pictureLab(tab=>makeProof(tab,args.settings,photo,art,kit))
    Object.assign(files,product.files)
    const {width,height,pins}=product
    Object.assign(result,{width,height,pins})
  }
  const folder=reserve('.taste-skill/decal')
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
      if(args.render)console.log('still.png · '+result.width+' × '+result.height+' · See use.md for React and JS.')
    }
  }catch(error){console.error('decal: '+error.message);process.exitCode=2}
}
